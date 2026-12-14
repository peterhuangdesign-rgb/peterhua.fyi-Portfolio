"""Census of every game listed in the Steam store search (category1=998, Games).
Each search page returns 100 rows with appid, title, release date, price, discount,
review summary (percent positive and count), platforms, top user-tag ids and creator ids.
Writes one JSON line per page to census_pages.jsonl; safe to re-run (skips done offsets)."""
import json, re, subprocess, time, threading, queue, html as H, sys

D = "/home/claude/steam2"
URL = ("https://store.steampowered.com/search/results/?query&start={}&count=100"
       "&category1=998&sort_by=Released_DESC&infinite=1&cc=us&l=english")

def curl(url):
    r = subprocess.run(["curl", "-s", "--max-time", "45", "-w", "\n%{http_code}", url],
                       capture_output=True, text=True, errors="ignore").stdout
    body, code = r.rsplit("\n", 1) if "\n" in r else (r, "000")
    return body, code

ROW = re.compile(r'<a href="https://store\.steampowered\.com/(app|sub|bundle)/(\d+)/[^"]*"(.*?)</a>', re.S)
def parse_rows(h):
    out = []
    for kind, idn, body in ROW.findall(h):
        r = {"kind": kind, "id": int(idn)}
        m = re.search(r'data-ds-tagids="\[([^\]]*)\]"', body); r["tags"] = [int(x) for x in m.group(1).split(",") if x.strip()] if m else []
        m = re.search(r'data-ds-crtrids="\[([^\]]*)\]"', body); r["crtr"] = [int(x) for x in m.group(1).split(",") if x.strip()] if m else []
        m = re.search(r'<span class="title">(.*?)</span>', body, re.S); r["name"] = H.unescape(m.group(1).strip()) if m else ""
        r["plat"] = sorted(set(re.findall(r'platform_img (win|mac|linux)', body)))
        m = re.search(r'search_released responsive_secondrow">\s*(.*?)\s*</div>', body, re.S); r["released"] = H.unescape(m.group(1).strip()) if m else ""
        m = re.search(r'data-tooltip-html="([^"]+)"', body)
        if m:
            tt = H.unescape(H.unescape(m.group(1)))
            r["rev_label"] = tt.split("<br>")[0]
            mm = re.search(r'(\d+)% of the ([\d,]+) user reviews', tt)
            if mm: r["pos"] = int(mm.group(1)); r["reviews"] = int(mm.group(2).replace(",", ""))
            r["rev_lang"] = "in your language" in tt
        m = re.search(r'data-price-final="(\d+)"', body); r["price_final"] = int(m.group(1)) / 100 if m else None
        m = re.search(r'data-discount="(\d+)"', body); r["discount"] = int(m.group(1)) if m else 0
        m = re.search(r'discount_original_price">\$([\d,.]+)', body); r["price_orig"] = float(m.group(1).replace(",", "")) if m else r["price_final"]
        m = re.search(r'discount_final_price[^>]*>\s*([^<]+?)\s*<', body); r["price_text"] = m.group(1) if m else ""
        out.append(r)
    return out

def main(nw=2, gap=0.3):
    b, c = curl(URL.format(0)); total = json.loads(b)["total_count"]
    offs = list(range(0, total + 200, 100))
    done = set()
    try:
        for l in open(f"{D}/census_pages.jsonl"):
            try: done.add(json.loads(l)["start"])
            except Exception: pass
    except FileNotFoundError: pass
    q = queue.Queue(); [q.put(o) for o in offs if o not in done]
    out = open(f"{D}/census_pages.jsonl", "a"); lock = threading.Lock()
    print("total", total, "todo", q.qsize(), flush=True)
    def w():
        while True:
            try: s = q.get_nowait()
            except queue.Empty: return
            rec = None
            for k in range(8):
                b, c = curl(URL.format(s))
                try:
                    j = json.loads(b)
                    if c == "200" and j.get("success") in (1, True):
                        rec = {"start": s, "total": j.get("total_count"), "rows": parse_rows(j["results_html"])}; break
                except Exception: pass
                time.sleep(min(60, 5 * (k + 1)))
            if rec is None: rec = {"start": s, "failed": True, "rows": []}
            with lock:
                out.write(json.dumps(rec) + "\n"); out.flush()
            time.sleep(gap)
    ts = [threading.Thread(target=w) for _ in range(nw)]
    [t.start() for t in ts]; [t.join() for t in ts]
    print("census done", flush=True)

if __name__ == "__main__":
    main()
