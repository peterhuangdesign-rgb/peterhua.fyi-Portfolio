"""Hits vs games that didn't land.
Hits: the 40 rows already on the site (measured by look.py, Dec 10 2026).
Misses: games.json-style records in misses.json, measured here with the identical look.py (verified to reproduce
the hits' stored tile maps, palettes and detail boxes exactly).
Writes analysis2.json."""
import json, numpy as np
from scipy.stats import spearmanr, mannwhitneyu
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(7)
H = json.load(open("/home/claude/peterhua.fyi-portfolio/media/indie/games.json"))["rows"]
MIS = json.load(open("misses.json"))            # rows with the same fields as H, plus group
FEATS = [("luminance", "luminance", 1), ("contrast", "contrast", 1), ("dark_pct", "dark_share", 100),
         ("colorfulness", "colorfulness", 1), ("saturation_pct", "saturation", 100), ("edge_pct", "edge_density", 100),
         ("palette_breadth", "palette_breadth", 1), ("detail_concentration_pct", "detail_concentration", 100),
         ("edge_band_ratio", "edge_band_ratio", 1)]
LABEL = {"luminance": "Brightness", "contrast": "Contrast", "dark_pct": "Dark pixels", "colorfulness": "Colorfulness",
         "saturation_pct": "Saturation", "edge_pct": "Edge detail", "palette_breadth": "Palette breadth",
         "detail_concentration_pct": "Detail concentration", "edge_band_ratio": "Detail at screen edges"}
for r in H:
    r["group"] = "Hit"; sp = json.load(open(f"raw/spy/{r['appid']}.json"))
    r["spy_reviews"] = sp["positive"] + sp["negative"]; r["spy_pos_pct"] = 100 * sp["positive"] / r["spy_reviews"]
for r in MIS: r["spy_reviews"], r["spy_pos_pct"] = r["reviews"], r["pos_pct"]
rows = H + MIS
hits = [r for r in rows if r["group"] == "Hit"]; miss = [r for r in rows if r["group"] != "Hit"]


def auc(a, b):
    """P(random a > random b) + 0.5 P(tie): the common-language effect size."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    gt = (a[:, None] > b[None, :]).mean(); eq = (a[:, None] == b[None, :]).mean()
    return float(gt + .5 * eq)


def boot_auc(a, b, n=4000):
    a, b = np.asarray(a, float), np.asarray(b, float)
    ia = rng.integers(0, len(a), (n, len(a))); ib = rng.integers(0, len(b), (n, len(b)))
    v = [auc(a[i], b[j]) for i, j in zip(ia, ib)]
    return float(np.percentile(v, 2.5)), float(np.percentile(v, 97.5))


def boot_rho(x, y, n=4000):
    x, y = np.asarray(x), np.asarray(y); idx = rng.integers(0, len(x), (n, len(x)))
    b = [spearmanr(x[i], y[i])[0] for i in idx]
    return float(np.nanpercentile(b, 2.5)), float(np.nanpercentile(b, 97.5))


comp = []
for k, _, _ in FEATS:
    a = [r[k] for r in hits]
    for gname, grp in (("All misses", miss), ("Didn't land", [r for r in miss if r["group"] == "Didn't land"]),
                       ("Flopped", [r for r in miss if r["group"] == "Flopped"])):
        b = [r[k] for r in grp]
        if not b: continue
        lo, hi = boot_auc(a, b); p = mannwhitneyu(a, b, alternative="two-sided").pvalue
        comp.append(dict(feature=k, label=LABEL[k], vs=gname, n_hit=len(a), n_miss=len(b),
                         med_hit=round(float(np.median(a)), 2), med_miss=round(float(np.median(b)), 2),
                         auc=round(auc(a, b), 3), lo=round(lo, 3), hi=round(hi, 3), p=round(float(p), 4)))

# across all 80: reach (log reviews, a rough purchase proxy) and reception (% positive)
corr = []
# one source for all 80 here: SteamSpy positive/negative, pulled Dec 11 2026
pos = [r["spy_pos_pct"] for r in rows]; logrev = [np.log10(r["spy_reviews"]) for r in rows]
for k, _, _ in FEATS:
    x = [r[k] for r in rows]
    for target, y in (("pos_pct", pos), ("log_reviews", logrev)):
        rho, p = spearmanr(x, y); lo, hi = boot_rho(x, y)
        corr.append(dict(feature=k, label=LABEL[k], target=target, rho=round(float(rho), 3), p=round(float(p), 4), lo=round(lo, 3), hi=round(hi, 3)))

# visual families: refit exactly as analyze.py on the 40 hits, then place each miss at its nearest family centre
FK = ["luminance", "contrast", "dark_pct", "colorfulness", "edge_pct", "palette_breadth"]
sc = StandardScaler().fit([[r[k] for k in FK] for r in hits])
km = KMeans(4, n_init=50, random_state=0).fit(sc.transform([[r[k] for k in FK] for r in hits]))
name_of = {}
for lab in range(4):
    fam = [r["family"] for r, l in zip(hits, km.labels_) if l == lab]
    name_of[lab] = max(set(fam), key=fam.count)
agree = np.mean([name_of[l] == r["family"] for r, l in zip(hits, km.labels_)])
for r in miss:
    r["family"] = name_of[int(km.predict(sc.transform([[r[k] for k in FK]]))[0])]

# coded categories by group
def share(key):
    out = {}
    for g in ("Hit", "Didn't land", "Flopped"):
        G = [r for r in rows if r["group"] == g]; c = {}
        for r in G: c[r[key]] = c.get(r[key], 0) + 1
        out[g] = {k: v for k, v in sorted(c.items(), key=lambda t: -t[1])}
    return out
cats = {k: share(k) for k in ("art", "view", "hud", "zoom_target", "family")}

json.dump(dict(comp=comp, corr=corr, cats=cats, family_refit_agreement=round(float(agree), 3),
               misses=[{k: v for k, v in r.items()} for r in miss]), open("analysis2.json", "w"), indent=1, ensure_ascii=False)

print("family refit agreement with stored hit families:", round(float(agree), 3))
print("\nHits vs misses: P(hit > miss), 95% bootstrap interval")
for c in comp: print(f"{c['label']:24} {c['vs']:12} hit {c['med_hit']:>7} miss {c['med_miss']:>7}  AUC {c['auc']:.2f} [{c['lo']:.2f},{c['hi']:.2f}] p={c['p']}")
print("\nAll 80, Spearman")
for c in corr: print(f"{c['label']:24} {c['target']:12} rho={c['rho']:+.2f} [{c['lo']:+.2f},{c['hi']:+.2f}] p={c['p']}")
for k, v in cats.items(): print(k, v)
