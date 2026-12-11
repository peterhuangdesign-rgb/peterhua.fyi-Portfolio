"""Download the first 4 store screenshots of each selected game from Steam's image CDN."""
import json, os, sys, time, urllib.request
H = os.path.dirname(os.path.abspath(__file__))
sel = json.load(open(os.path.join(H, "selection.json")))["selected"]
for a in sel["reception"] + sel["reach"]:
    d = json.load(open(os.path.join(H, "raw", "appdetails", f"{a}.json")))["data"]
    for k, s in enumerate(d["screenshots"][:4]):
        url = s["path_full"].split("?")[0]
        p = os.path.join(H, "shots", f"{a}_{k}.jpg")
        if not os.path.exists(p):
            urllib.request.urlretrieve(url, p); time.sleep(0.2)
        if os.path.getsize(p) < 10000:
            print("small", p, os.path.getsize(p), file=sys.stderr)
print("ok")
