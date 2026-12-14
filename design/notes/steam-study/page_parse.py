"""Features from the saved store pages (same fields as the store details API), checked against the API where both exist."""
import gzip, re, json, os, html as H
D = "/home/claude/steam2"

def strip(s): return re.sub(r"\s+", " ", H.unescape(re.sub(r"<[^>]+>", " ", s))).strip()
def parse(a):
    fn = f"{D}/pages/{a}.html.gz"
    if not os.path.exists(fn): return None
    t = gzip.open(fn, "rt", errors="ignore").read()
    if "apphub_AppName" not in t: return {"appid": a, "page_ok": False}
    r = {"appid": a, "page_ok": True}
    lt = re.search(r'game_language_options"(.*?)</table>', t, re.S)
    L = [strip(x) for x in re.findall(r'<td style="width: 94px; text-align: (?:start|left)" class="ellipsis">(.*?)</td>', lt.group(1), re.S)] if lt else []
    r["langs"] = L
    r["cats"] = [strip(x) for x in re.findall(r'class="game_area_details_specs_ctn".*?<div class="label">(.*?)</div>', t, re.S)]
    g = re.search(r'<b>Genre:</b>(.*?)</span>', t, re.S)
    r["genres"] = [strip(x) for x in re.findall(r'<a [^>]*>(.*?)</a>', g.group(1))] if g else []
    r["n_screens"] = len(set(re.findall(r'ss_([0-9a-f]{40})\.1920x1080', t)))
    r["n_movies"] = len(set(re.findall(r'trailerstats\\?/\d+\\?/(\d+)', t)))
    r["demo"] = bool(re.search(r'Download [^<]{0,120}Demo', t))
    r["website"] = "Visit the website" in t
    m = re.search(r'game_description_snippet">(.*?)</div>', t, re.S); r["short_len"] = len(strip(m.group(1))) if m else 0
    i = t.find('id="game_area_description"')
    if i >= 0:
        j = min([k for k in (t.find(x, i) for x in ('id="game_area_content_descriptors"', 'class="sys_req"', 'game_page_autocollapse_fade', 'id="aboutThisGame"_end')) if k > 0] or [i + 60000])
        txt = strip(t[i:j]).replace("About This Game", "", 1)
        r["about_words"] = len(txt.split())
    else: r["about_words"] = 0
    dv = re.search(r'id="developers_list">(.*?)</div>', t, re.S)
    r["devs"] = [strip(x) for x in re.findall(r'<a [^>]*>(.*?)</a>', dv.group(1))] if dv else []
    pb = re.search(r'Publisher:</div>\s*<div class="summary column">(.*?)</div>', t, re.S)
    r["pubs"] = [strip(x) for x in re.findall(r'<a [^>]*>(.*?)</a>', pb.group(1))] if pb else []
    m = re.search(r'<div class="date">(.*?)</div>', t); r["date"] = strip(m.group(1)) if m else ""
    r["n_dlc"] = len(set(re.findall(r'id="dlc_row_(\d+)"', t)))
    r["full_controller"] = "bFullXboxControllerSupport&quot;:true" in t
    r["any_controller"] = r["full_controller"] or "bPartialXboxControllerSupport&quot;:true" in t
    return r

if __name__ == "__main__":
    sample = json.load(open(f"{D}/e_sample.json"))
    out = [p for p in (parse(a) for a in sample) if p]
    json.dump(out, open(f"{D}/page_feats.json", "w"))
    ok = [p for p in out if p["page_ok"]]
    print("pages parsed", len(out), "ok", len(ok))
    det = {}
    for l in open(f"{D}/e_details.jsonl"):
        r = json.loads(l)
        if r.get("ok") and r.get("data"): det[r["appid"]] = r["data"]
    import re as _re
    def langs(html):
        if not html: return []
        txt = _re.sub(r"<br>.*", "", html)
        return [p.replace("*", "").strip() for p in _re.sub(r"<[^>]+>", "", txt).split(",") if p.strip()]
    agree = {k: [0, 0] for k in ["n_langs", "zh", "cloud", "ach", "fullc", "mp", "screens", "movies", "demo", "website", "indie", "ea", "dev", "pub"]}
    bad = []
    for p in ok:
        d = det.get(p["appid"])
        if not d: continue
        cats = {c["description"] for c in d.get("categories") or []}; gen = {g["description"] for g in d.get("genres") or []}
        L = langs(d.get("supported_languages"))
        pc = set(p["cats"])
        tests = {"n_langs": (len(L), len(p["langs"])), "zh": ("Simplified Chinese" in L, "Simplified Chinese" in p["langs"]),
                 "cloud": ("Steam Cloud" in cats, "Steam Cloud" in pc), "ach": ("Steam Achievements" in cats, "Steam Achievements" in pc),
                 "fullc": ("Full controller support" in cats, p["full_controller"]), "mp": (bool(cats & {"Multi-player", "Online PvP", "Co-op", "Online Co-op"}), bool(pc & {"Multi-player", "Online PvP", "Co-op", "Online Co-op"})),
                 "screens": (len(d.get("screenshots") or []), p["n_screens"]), "movies": (len(d.get("movies") or []), p["n_movies"]),
                 "demo": (bool(d.get("demos")), p["demo"]), "website": (bool(d.get("website")), p["website"]),
                 "indie": ("Indie" in gen, "Indie" in p["genres"]), "ea": ("Early Access" in gen, "Early Access" in p["genres"]),
                 "dev": ((d.get("developers") or [""])[0], (p["devs"] or [""])[0]), "pub": ((d.get("publishers") or [""])[0], (p["pubs"] or [""])[0])}
        for k, (x, y) in tests.items():
            agree[k][1] += 1; agree[k][0] += int(x == y)
            if x != y and len(bad) < 12 and k in ("n_langs", "movies", "screens", "dev"): bad.append((p["appid"], k, x, y))
    for k, (a_, n) in agree.items(): print(f"{k:8s} {a_}/{n} = {100*a_/max(n,1):.1f}%")
    print(bad)
