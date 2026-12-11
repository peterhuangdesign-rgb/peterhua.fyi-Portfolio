"""Walk each stratum in its seeded order, fetch Steam store details directly, and keep the
first 20 eligible games. Raw responses are cached in raw/appdetails/<appid>.json.

Eligibility (same for both strata):
  store page exists; type "game"; not free; not a tool (no software genres);
  released 2012-01-01 .. 2025-06-30 (Steam's release date, not coming soon);
  no adult-only content descriptors (3, 4); at least 4 store screenshots.
"""
import json, os, sys, time, datetime, urllib.request

H = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(H, "raw", "appdetails")
os.makedirs(RAW, exist_ok=True)
SOFTWARE = {"Game Development", "Utilities", "Software Training", "Design & Illustration", "Animation & Modeling",
            "Video Production", "Audio Production", "Photo Editing", "Web Publishing", "Education", "Accounting"}
LO, HI = datetime.date(2012, 1, 1), datetime.date(2025, 6, 30)
FILTERS = "basic,developers,publishers,release_date,price_overview,genres,screenshots,content_descriptors"


def get(appid):
    p = os.path.join(RAW, f"{appid}.json")
    if os.path.exists(p):
        return json.load(open(p))
    url = f"https://store.steampowered.com/api/appdetails?appids={appid}&cc=us&l=english&filters={FILTERS}"
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=30) as r:
                d = json.loads(r.read())[str(appid)]
            json.dump(d, open(p, "w"))
            time.sleep(1.2)
            return d
        except Exception as e:
            print("  retry", appid, e, file=sys.stderr)
            time.sleep(10 * (attempt + 1))
    raise SystemExit(f"failed {appid}")


def parse_date(s):
    for fmt in ("%b %d, %Y", "%d %b, %Y", "%B %d, %Y", "%d %B, %Y"):
        try:
            return datetime.datetime.strptime(s.strip(), fmt).date()
        except ValueError:
            pass
    return None


def verdict(d):
    if not d.get("success"):
        return "no store page"
    x = d["data"]
    if x.get("type") != "game":
        return f"type {x.get('type')}"
    if x.get("is_free"):
        return "free"
    genres = {g["description"] for g in x.get("genres", [])}
    if genres & SOFTWARE:
        return "software: " + ", ".join(sorted(genres & SOFTWARE))
    rd = x.get("release_date", {})
    if rd.get("coming_soon"):
        return "coming soon: " + rd.get("date", "")
    dt = parse_date(rd.get("date", ""))
    if dt is None:
        return "no date: " + rd.get("date", "")
    if not LO <= dt <= HI:
        return "released " + rd["date"]
    ids = set(x.get("content_descriptors", {}).get("ids") or [])
    if ids & {3, 4}:
        return "adult content"
    if len(x.get("screenshots", [])) < 4:
        return f"{len(x.get('screenshots', []))} screenshots"
    return "OK"


if __name__ == "__main__":
    fs = json.load(open(os.path.join(H, "frame_strata.json")))
    out, log = {}, {}
    for stratum, rule in (("reception", lambda g: True), ("reach", lambda g: g["pct"] >= 70)):
        keep, log[stratum] = [], []
        for g in fs[stratum]:
            if not rule(g):
                continue
            v = verdict(get(g["appid"]))
            log[stratum].append({"appid": g["appid"], "name": g["name"], "verdict": v})
            print(stratum, g["appid"], g["name"][:30], "->", v)
            if v == "OK":
                keep.append(g["appid"])
            if len(keep) == 20:
                break
        out[stratum] = keep
    json.dump({"selected": out, "log": log}, open(os.path.join(H, "selection.json"), "w"), ensure_ascii=False, indent=1)
    print({k: len(v) for k, v in out.items()})
