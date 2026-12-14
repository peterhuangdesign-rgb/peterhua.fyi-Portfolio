"""Census of Steam's game listing (store search, Games, pulled Dec 14, 2026).
Outcome: the search row's review summary. Steam shows a summary only once a game has 10+ reviews,
so a row without one has 0-9 reviews ("fail"). Success = 500+ reviews. Rows marked 'in your language'
show the English-only count (Steam does this only for games with a large review base); they are counted
as successes when that English count is 500+, and checked against SteamSpy totals in the sample.
Writes census.json (summary tables) and census_rows.csv (one row per game)."""
import json, re, math, collections
from datetime import date, datetime
import numpy as np, pandas as pd
from statsmodels.stats.proportion import proportion_confint

D = "/home/claude/steam2"
PULLED = date(2026, 12, 14)
tagname = {t["tagid"]: t["name"] for t in json.load(open(f"{D}/tags.json"))}

def pdate(s):
    for f in ("%b %d, %Y", "%d %b, %Y", "%B %d, %Y"):
        try: return datetime.strptime(s.strip(), f).date()
        except Exception: pass
    return None

rows, seen = [], set()
for l in open(f"{D}/census_pages.jsonl"):
    j = json.loads(l)
    for r in j["rows"]:
        if r["kind"] != "app" or r["id"] in seen: continue
        seen.add(r["id"]); rows.append(r)

recs = []
for r in rows:
    d = pdate(r.get("released", ""))
    pt = (r.get("price_text") or "").lower()
    free = "free" in pt or (r.get("price_final") == 0 and not r.get("discount"))
    recs.append({
        "appid": r["id"], "name": r["name"], "date": d, "year": d.year if d else None,
        "reviews": r.get("reviews"), "pos": r.get("pos"), "rev_lang": bool(r.get("rev_lang")),
        "free": free, "price": None if free else r.get("price_orig"),
        "mac": "mac" in r["plat"], "linux": "linux" in r["plat"],
        "tags": r["tags"], "crtr": r["crtr"], "label": r.get("rev_label"),
    })
df = pd.DataFrame(recs)
df["scored"] = df["reviews"].notna()            # 10+ reviews
df["fail"] = ~df["scored"]                      # 0-9 reviews
df["success"] = df["scored"] & (df["reviews"] >= 500)
df["weekday"] = df["date"].map(lambda d: d.weekday() if d else None)
df["month"] = df["date"].map(lambda d: d.month if d else None)
print("listed games", len(df), "with dates", df["date"].notna().sum())

def wilson(k, n):
    if n == 0: return (None, None)
    lo, hi = proportion_confint(k, n, method="wilson"); return (round(lo * 100, 1), round(hi * 100, 1))
def rate(sub, col="success"):
    n = int(len(sub)); k = int(sub[col].sum()); lo, hi = wilson(k, n)
    return {"n": n, "k": k, "pct": round(100 * k / n, 1) if n else None, "lo": lo, "hi": hi}

out = {"pulled": "Dec 14, 2026", "listed": int(len(df))}

# releases per year (all listed games), with fail/success shares
by_year = []
for y in range(2008, 2027):
    s = df[df["year"] == y]
    if len(s) == 0: continue
    by_year.append({"year": y, "n": int(len(s)), "fail": rate(s, "fail"), "success": rate(s),
                    "b10": int(((s["reviews"] >= 10) & (s["reviews"] < 50)).sum()),
                    "b50": int(((s["reviews"] >= 50) & (s["reviews"] < 500)).sum()),
                    "b500": int(((s["reviews"] >= 500) & (s["reviews"] < 5000)).sum()),
                    "b5k": int((s["reviews"] >= 5000).sum()), "b0": int(s["fail"].sum())})
out["by_year"] = by_year
m26 = df[df["year"] == 2026].groupby("month").size()
out["months_2026"] = [[int(m), int(n)] for m, n in m26.items()]
m25 = df[df["year"] == 2025].groupby("month").size()
out["months_2025"] = [[int(m), int(n)] for m, n in m25.items()]

# cohort: released 2019-01-01 .. 2025-12-14 (a year or more on sale)
C = df[df["date"].notna() & (df["date"] >= date(2019, 1, 1)) & (df["date"] <= date(2025, 12, 14))].copy()
out["cohort_n"] = int(len(C))
out["cohort_fail"] = rate(C, "fail"); out["cohort_success"] = rate(C)
bands = [("Under 10", C["fail"]), ("10 to 49", (C["reviews"] >= 10) & (C["reviews"] < 50)),
         ("50 to 499", (C["reviews"] >= 50) & (C["reviews"] < 500)), ("500 to 4,999", (C["reviews"] >= 500) & (C["reviews"] < 5000)),
         ("5,000+", C["reviews"] >= 5000)]
out["bands"] = [{"band": b, "n": int(m.sum()), "pct": round(100 * m.mean(), 1)} for b, m in bands]

# price bands (current list price; paid only), plus free
def pband(p, free):
    if free: return "Free"
    if p is None or (isinstance(p, float) and math.isnan(p)): return None
    return "Under $5" if p < 5 else "$5 to $9.99" if p < 10 else "$10 to $19.99" if p < 20 else "$20 to $39.99" if p < 40 else "$40+"
C["pband"] = [pband(p, f) for p, f in zip(C["price"], C["free"])]
order = ["Free", "Under $5", "$5 to $9.99", "$10 to $19.99", "$20 to $39.99", "$40+"]
out["price"] = [{"band": b, **rate(C[C["pband"] == b]), "fail": rate(C[C["pband"] == b], "fail")} for b in order]
paid = C[~C["free"] & C["price"].notna()]
out["price_ge10"] = rate(paid[paid["price"] >= 10]); out["price_lt10"] = rate(paid[paid["price"] < 10])
out["price_lt5"] = rate(paid[paid["price"] < 5]); out["price_lt5_fail"] = rate(paid[paid["price"] < 5], "fail")
out["paid_n"] = int(len(paid)); out["free_n"] = int(C["free"].sum())
out["price_median_paid"] = float(paid["price"].median())
out["share_under5"] = round(100 * (paid["price"] < 5).mean(), 1)

# platforms
macl = C["mac"] | C["linux"]
out["mac_linux"] = rate(C[macl]); out["win_only"] = rate(C[~macl])
out["mac_linux_share"] = round(100 * macl.mean(), 1)

# weekday and month of release
wd = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
out["weekday"] = [{"day": wd[i], **rate(C[C["weekday"] == i])} for i in range(7)]
mn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
out["month"] = [{"month": mn[i - 1], **rate(C[C["month"] == i])} for i in range(1, 13)]

# tags: success rate by user tag (top-7 tags shown in search rows), cohort, n >= 400
generic = {"Indie", "Singleplayer", "2D", "3D", "Casual", "Action", "Adventure", "Simulation", "Strategy", "RPG", "Early Access", "Free to Play"}
tc = collections.defaultdict(lambda: [0, 0, 0])
for tags, s, f in zip(C["tags"], C["success"], C["fail"]):
    for t in set(tags):
        tc[t][0] += 1; tc[t][1] += int(s); tc[t][2] += int(f)
T = []
for t, (n, k, f) in tc.items():
    if n < 400: continue
    lo, hi = wilson(k, n); flo, fhi = wilson(f, n)
    T.append({"tag": tagname.get(t, str(t)), "n": n, "k": k, "pct": round(100 * k / n, 1), "lo": lo, "hi": hi,
              "fail": round(100 * f / n, 1), "generic": tagname.get(t, "") in generic})
T.sort(key=lambda x: -x["pct"])
out["tags"] = T
out["tags_tested"] = len(T)
genre = [x for x in T if x["tag"] in ("Casual", "Action", "Adventure", "Simulation", "Strategy", "RPG", "Puzzle", "Platformer", "Horror", "Sports", "Racing", "Visual Novel", "Shooter", "Roguelike", "Survival")]
out["genre_tags"] = genre

# review score: among games with 50+ reviews, share reaching 500+ and 5,000+ by % positive band
S = C[C["reviews"] >= 50].copy()
S["sband"] = pd.cut(S["pos"], [0, 69.999, 79.999, 89.999, 100], labels=["Under 70%", "70 to 79%", "80 to 89%", "90%+"])
out["score"] = [{"band": str(b), **rate(S[S["sband"] == b]), "big": rate(S[S["sband"] == b].assign(big=S["reviews"] >= 5000), "big")} for b in ["Under 70%", "70 to 79%", "80 to 89%", "90%+"]]
from scipy.stats import spearmanr
rho, p = spearmanr(S["pos"], S["reviews"]); out["score_rho"] = {"rho": round(float(rho), 3), "p": float(p), "n": int(len(S))}
sc = C[C["scored"]]
out["pos80"] = rate(sc[sc["pos"] >= 80]); out["pos_lt80"] = rate(sc[sc["pos"] < 80])

# creator pages: games per creator id across the whole listing (developer or publisher pages)
cc = collections.Counter(c for cs in df["crtr"] for c in set(cs))
C["crtr_games"] = [max([cc[c] for c in cs]) if cs else 0 for cs in C["crtr"]]
cb = [("No creator page", C["crtr_games"] == 0), ("1 game", C["crtr_games"] == 1), ("2 to 4", C["crtr_games"].between(2, 4)),
      ("5 to 19", C["crtr_games"].between(5, 19)), ("20+", C["crtr_games"] >= 20)]
out["creator"] = [{"bucket": b, **rate(C[m]), "fail": rate(C[m], "fail")} for b, m in cb]

json.dump(out, open(f"{D}/census.json", "w"), indent=1, default=str)
C2 = C.drop(columns=["tags", "crtr"]).copy(); C2["tags"] = [";".join(tagname.get(t, str(t)) for t in ts) for ts in C["tags"]]
C2.to_csv(f"{D}/census_cohort.csv", index=False)
print(json.dumps({k: out[k] for k in ["listed", "cohort_n", "cohort_fail", "cohort_success", "bands", "price_ge10", "price_lt5", "price_lt5_fail", "mac_linux", "win_only", "pos80", "pos_lt80", "score_rho"]}, indent=1))
print("by_year", [(b["year"], b["n"], b["fail"]["pct"], b["success"]["pct"]) for b in by_year])
print("price", [(p["band"], p["n"], p["pct"], p["fail"]["pct"]) for p in out["price"]])
print("weekday", [(w["day"], w["n"], w["pct"]) for w in out["weekday"]])
print("month", [(w["month"], w["n"], w["pct"]) for w in out["month"]])
print("score", [(s["band"], s["n"], s["pct"], s["big"]["pct"]) for s in out["score"]])
print("creator", [(s["bucket"], s["n"], s["pct"], s["fail"]["pct"]) for s in out["creator"]])
print("tags top", [(t["tag"], t["n"], t["pct"]) for t in T[:15]])
print("tags bottom", [(t["tag"], t["n"], t["pct"]) for t in T[-15:]])
print("months 2026", out["months_2026"])
