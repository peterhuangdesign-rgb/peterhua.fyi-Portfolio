"""Detail pull for a simple random sample of the census.
Frame: every game row in the store search released Jan 1, 2019 to Dec 14, 2025 (a year or more on sale).
Sample: md5(appid) mod 10000 < RATE (2%), so selection is random and independent of listing order,
and the sample can be drawn while the census is still running.
Per game: store appdetails, store page (saved gzipped), Steam Deck compatibility, SteamSpy appdetails,
and the developer's catalog from store search (one request per developer)."""
import json, os, re, gzip, hashlib, subprocess, time, threading, queue, urllib.parse
from datetime import date, datetime

D = "/home/claude/steam2"
RATE = 200
LO, HI = date(2019, 1, 1), date(2025, 12, 14)
CK = "birthtime=0; lastagecheckage=1-0-1990; wants_mature_content=1; mature_content=1"
os.makedirs(f"{D}/pages", exist_ok=True)

def pick(appid): return int(hashlib.md5(str(appid).encode()).hexdigest(), 16) % 10000 < RATE
def pdate(s):
    for f in ("%b %d, %Y", "%d %b, %Y", "%B %d, %Y"):
        try: return datetime.strptime(s.strip(), f).date()
        except Exception: pass
    return None

def curl(url, cookie=False, timeout=45):
    cmd = ["curl", "-s", "-L", "--max-time", str(timeout), "-w", "\n%{http_code}"]
    if cookie: cmd += ["-H", f"Cookie: {CK}"]
    r = subprocess.run(cmd + [url], capture_output=True, text=True, errors="ignore").stdout
    if "\n" not in r: return "", "000"
    b, c = r.rsplit("\n", 1); return b, c

def done_ids(fn, key="appid"):
    s = set()
    if os.path.exists(fn):
        for l in open(fn):
            try:
                r = json.loads(l)
                if not r.get("failed"): s.add(r[key])
            except Exception: pass
    return s

lock = threading.Lock()
def write(fn, rec):
    with lock:
        with open(fn, "a") as f: f.write(json.dumps(rec) + "\n")

def get_json(url, tries=5, wait=15):
    for k in range(tries):
        b, c = curl(url)
        if c == "200":
            try: return json.loads(b)
            except Exception: return {}
        time.sleep(wait * (k + 1) if c in ("429", "403", "000") or c.startswith("5") else 3)
    return None

# ---- tasks ----
def t_details(a):
    j = get_json(f"https://store.steampowered.com/api/appdetails?appids={a}&cc=us&l=english")
    if j is None: return {"appid": a, "failed": True}
    x = j.get(str(a)) or {}
    return {"appid": a, "ok": x.get("success", False), "data": x.get("data")}

def t_page(a):
    for k in range(4):
        b, c = curl(f"https://store.steampowered.com/app/{a}/?l=english&cc=us", cookie=True)
        if c == "200":
            with gzip.open(f"{D}/pages/{a}.html.gz", "wt") as f: f.write(b)
            return {"appid": a, "len": len(b), "odd": "apphub_AppName" not in b}
        time.sleep(15 * (k + 1))
    return {"appid": a, "failed": True}

def t_deck(a):
    j = get_json(f"https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID={a}&l=english", tries=4)
    if j is None: return {"appid": a, "failed": True}
    r = (j.get("results") or {})
    return {"appid": a, "deck": r.get("resolved_category")}

def t_spy(a):
    j = get_json(f"https://steamspy.com/api.php?request=appdetails&appid={a}", tries=5, wait=8)
    if j is None: return {"appid": a, "failed": True}
    return {"appid": a, "data": j}

SR = re.compile(r'data-ds-appid="(\d+)".*?search_released responsive_secondrow">\s*(.*?)\s*</div>', re.S)
def t_dev(name):
    q = urllib.parse.quote(name)
    j = get_json(f"https://store.steampowered.com/search/results/?query&start=0&count=100&developer={q}&category1=998&infinite=1&cc=us&l=english", tries=5)
    if j is None: return {"dev": name, "failed": True}
    h = j.get("results_html", "")
    games = [[int(i), s] for i, s in SR.findall(h)]
    return {"dev": name, "total": j.get("total_count"), "games": games}

FILES = {"details": f"{D}/e_details.jsonl", "page": f"{D}/e_pages.jsonl", "deck": f"{D}/e_deck.jsonl",
         "spy": f"{D}/e_spy.jsonl", "dev": f"{D}/e_dev.jsonl"}
FUN = {"details": t_details, "page": t_page, "deck": t_deck, "spy": t_spy, "dev": t_dev}
Q = {k: queue.Queue() for k in FILES}
seen = {k: done_ids(v, "dev" if k == "dev" else "appid") for k, v in FILES.items()}
queued = {k: set() for k in FILES}
state = {"census_done": False}

def enqueue(kind, key):
    if key in seen[kind] or key in queued[kind]: return
    queued[kind].add(key)
    Q[kind].put(key)

def scan_census():
    """Select sample ids from census pages as they arrive."""
    pos = 0; sel = set()
    while True:
        fn = f"{D}/census_pages.jsonl"
        if os.path.exists(fn):
            with open(fn) as f:
                f.seek(pos)
                for l in f:
                    try: j = json.loads(l)
                    except Exception: continue
                    for r in j.get("rows", []):
                        if r["kind"] != "app" or not pick(r["id"]): continue
                        d = pdate(r.get("released", ""))
                        if d and LO <= d <= HI and r["id"] not in sel:
                            sel.add(r["id"])
                            for k in ("details", "page", "deck"): enqueue(k, r["id"])
                            enqueue("spy", r["id"])
                pos = f.tell()
        with open(f"{D}/e_sample.json", "w") as f: json.dump(sorted(sel), f)
        if "census done" in open(f"{D}/census.log").read():
            state["census_done"] = True
            if pos >= os.path.getsize(fn): return
        time.sleep(20)

def worker(kind, gap):
    while True:
        try: key = Q[kind].get(timeout=30)
        except queue.Empty:
            if state["census_done"] and Q[kind].empty() and (kind != "dev" or Q["details"].empty()): return
            continue
        rec = FUN[kind](key); write(FILES[kind], rec)
        if not rec.get("failed"):
            seen[kind].add(key)
            if kind == "details" and rec.get("ok") and rec.get("data"):
                devs = rec["data"].get("developers") or []
                if devs: enqueue("dev", devs[0])
        time.sleep(gap)

if __name__ == "__main__":
    plan = [("details", 0.9), ("page", 0.5), ("page", 0.5), ("deck", 0.4), ("dev", 0.5), ("spy", 1.0)]
    th = [threading.Thread(target=scan_census)] + [threading.Thread(target=worker, args=p) for p in plan]
    [t.start() for t in th]; [t.join() for t in th]
    print("enrich done", flush=True)
