import json, numpy as np
from scipy.stats import spearmanr, kruskal
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from datetime import datetime

rng = np.random.default_rng(7)
G = json.load(open("games.json")); M = json.load(open("metrics.json")); C = json.load(open("coding.json"))
FEATS = ["luminance", "contrast", "dark_share", "colorfulness", "saturation", "edge_density",
         "palette_breadth", "detail_concentration", "edge_band_ratio"]

rows = []
for g in G:
    shots = M[str(g["appid"])]
    r = {k: float(np.mean([s[k] for s in shots])) for k in FEATS}
    r.update(appid=g["appid"], name=g["name"].replace("®", "").replace(": Farewell Edition", "").replace(" - The Final Cut", "").replace(": Sunset Edition", "").replace(": Treasure Trove", ""),
             dev=g["dev"][0], year=datetime.strptime(g["release"], "%b %d, %Y").year, price=g["price"],
             meta=g["meta"], reviews=g["total"], pos_pct=100 * g["pos"] / g["total"], score_desc=g["score_desc"],
             n_shots=len(shots), main_shot=shots[0]["shot"], palette=shots[0]["palette"],
             tile_map=shots[0]["tile_map"], zoom_boxes=[z["box"] for z in shots[0]["zoom"]], **C[str(g["appid"])])
    rows.append(r)

# Valheim's Steam date is its 2026 1.0 release; it was playable in early access from Feb 2021.
for r in rows:
    if r["appid"] == 892970: r["year_note"] = "1.0 in 2026; early access since 2021"


def boot_rho(x, y, n=4000):
    x, y = np.asarray(x), np.asarray(y); idx = rng.integers(0, len(x), (n, len(x)))
    b = [spearmanr(x[i], y[i])[0] for i in idx]
    return float(np.nanpercentile(b, 2.5)), float(np.nanpercentile(b, 97.5))


pos = [r["pos_pct"] for r in rows]; logrev = [np.log10(r["reviews"]) for r in rows]
corr = []
for k in FEATS:
    x = [r[k] for r in rows]
    for target, y in (("pos_pct", pos), ("log_reviews", logrev)):
        rho, p = spearmanr(x, y); lo, hi = boot_rho(x, y)
        corr.append(dict(feature=k, target=target, rho=round(float(rho), 3), p=round(float(p), 4), lo=round(lo, 3), hi=round(hi, 3)))

# Visual families: k-means on standardized whole-frame look
X = StandardScaler().fit_transform([[r[k] for k in ["luminance", "contrast", "dark_share", "colorfulness", "edge_density", "palette_breadth"]] for r in rows])
best = None
for k in (3, 4, 5):
    km = KMeans(k, n_init=50, random_state=0).fit(X)
    from sklearn.metrics import silhouette_score
    s = silhouette_score(X, km.labels_)
    print("k", k, "silhouette", round(s, 3))
    if best is None or s > best[0]: best = (s, k, km)
_, K, km = best
for r, l in zip(rows, km.labels_): r["cluster"] = int(l)

# Group comparisons on reception
def groups(key, target):
    vals = {}
    for r in rows: vals.setdefault(r[key], []).append(r[target])
    H, p = kruskal(*vals.values()) if len(vals) > 1 else (0, 1)
    return dict(key=key, target=target, p=round(float(p), 3),
                groups={g: dict(n=len(v), median=round(float(np.median(v)), 2)) for g, v in vals.items()})

tests = [groups(k, t) for k in ("art", "hud", "zoom", "view", "cluster") for t in ("pos_pct",)]
tests += [groups(k, "reviews") for k in ("art", "hud", "zoom")]

json.dump(dict(rows=rows, corr=corr, tests=tests, k=K), open("analysis.json", "w"), indent=1)

print("\nSpearman (95% bootstrap CI)")
for c in corr: print(f"{c['feature']:22} {c['target']:12} rho={c['rho']:+.2f} [{c['lo']:+.2f},{c['hi']:+.2f}] p={c['p']}")
print()
for t in tests: print(t)
print("\nclusters")
for c in range(K):
    mem = [r for r in rows if r["cluster"] == c]
    means = {k: round(float(np.mean([r[k] for r in mem])), 2) for k in ["luminance", "contrast", "dark_share", "colorfulness", "edge_density", "palette_breadth"]}
    print(c, len(mem), means, [r["name"] for r in mem])
