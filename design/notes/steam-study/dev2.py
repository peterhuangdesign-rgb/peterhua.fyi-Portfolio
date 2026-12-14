"""Developer catalogs for sampled games whose store details have not arrived: names from the store page."""
import json, time, sys
sys.path.insert(0, "/home/claude/steam2")
from enrich2 import t_dev, write, D
done = set()
for fn in (f"{D}/e_dev.jsonl", f"{D}/e_dev2.jsonl"):
    try:
        for l in open(fn):
            r = json.loads(l)
            if not r.get("failed"): done.add(r["dev"])
    except FileNotFoundError: pass
pf = json.load(open(f"{D}/page_feats.json"))
names = []
for p in pf:
    if p.get("page_ok") and p.get("devs"):
        n = p["devs"][0].replace("\xa0", " ").strip()
        if n and n not in done and n not in names: names.append(n)
print("to fetch", len(names), flush=True)
import threading
def w(part):
    for n in part:
        rec = t_dev(n); write(f"{D}/e_dev2.jsonl", rec); time.sleep(0.4)
ts = [threading.Thread(target=w, args=(names[i::3],)) for i in range(3)]
[t.start() for t in ts]; [t.join() for t in ts]
print("dev2 done", flush=True)
