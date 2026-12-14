"""SteamSpy totals for sampled games still missing them, one request per second."""
import json, time, subprocess
D = "/home/claude/steam2"
done = set()
for l in open(f"{D}/e_spy.jsonl"):
    try:
        r = json.loads(l)
        if not r.get("failed"): done.add(r["appid"])
    except Exception: pass
todo = [a for a in json.load(open(f"{D}/e_sample.json")) if a not in done]
print("to fetch", len(todo), flush=True)
out = open(f"{D}/e_spy.jsonl", "a")
for a in todo:
    rec = {"appid": a, "failed": True}
    for k in range(3):
        b = subprocess.run(["curl", "-s", "--max-time", "20", f"https://steamspy.com/api.php?request=appdetails&appid={a}"], capture_output=True, text=True).stdout
        try: rec = {"appid": a, "data": json.loads(b)}; break
        except Exception: time.sleep(4)
    out.write(json.dumps(rec) + "\n"); out.flush(); time.sleep(1.0)
print("spy2 done", flush=True)
