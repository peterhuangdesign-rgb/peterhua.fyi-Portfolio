"""Check the Indie Games log (site/games.js) against the study pages: every section heading on a page has a
line in LOG, and LOG names no section the page doesn't have. Run from the repo root: python3 design/notes/games-log/check.py"""
import json, re, sys
src = open("site/games.js", encoding="utf-8").read()
log = {}
for k, add in re.findall(r'k:"(\w+)",add:\[([^\]]*)\]', src):
    log.setdefault(k, []).extend(re.findall(r'"([^"]+)"', add))
pages = {
    "sells": [s["h"] for s in json.load(open("media/sells/case.json", encoding="utf-8"))["sections"]],
    "tga": [s["h"] for s in json.load(open("media/tga/case.json", encoding="utf-8"))["sections"]],
    "indie": re.findall(r'c-h">([^<$]+)<', open("site/indie.js", encoding="utf-8").read()),
}
ok = True
for k, heads in pages.items():
    missing = [h for h in heads if h not in log.get(k, [])]
    extra = [h for h in log.get(k, []) if h not in heads]
    dup = sorted({h for h in log.get(k, []) if log[k].count(h) > 1})
    print(f"{k}: {len(heads)} sections on the page, {len(log.get(k, []))} in the log", "" if not (missing or extra or dup) else f"| missing {missing} extra {extra} twice {dup}")
    ok &= not (missing or extra or dup)
sys.exit(0 if ok else 1)
