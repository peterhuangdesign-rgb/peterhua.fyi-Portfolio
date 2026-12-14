"""Simple random sample (2% of the 2019-2025 census frame, md5 rule) with store details, store page,
Steam Deck status, SteamSpy totals and the developer's catalog. Builds sample.csv and sample.json."""
import json, re, gzip, os, math, collections
from datetime import datetime, date
import numpy as np, pandas as pd
from statsmodels.stats.proportion import proportion_confint
import statsmodels.formula.api as smf

D = "/home/claude/steam2"
def jl(fn, key="appid"):
    out = {}
    if os.path.exists(fn):
        for l in open(fn):
            try:
                r = json.loads(l)
                if not r.get("failed"): out[r[key]] = r
            except Exception: pass
    return out
det, pgs, deck, spy, dev = jl(f"{D}/e_details.jsonl"), jl(f"{D}/e_pages.jsonl"), jl(f"{D}/e_deck.jsonl"), jl(f"{D}/e_spy.jsonl"), jl(f"{D}/e_dev.jsonl", "dev")
sample = json.load(open(f"{D}/e_sample.json"))
cen = pd.read_csv(f"{D}/census_cohort.csv").set_index("appid")

def pdate(s):
    try: return date.fromisoformat(str(s).strip()[:10])
    except Exception: pass
    for f in ("%b %d, %Y", "%d %b, %Y", "%B %d, %Y"):
        try: return datetime.strptime(s.strip(), f).date()
        except Exception: pass
    return None
def langs(html):
    if not html: return [], []
    txt = re.sub(r"<br>.*", "", html)
    parts = [p.strip() for p in re.sub(r"<[^>]+>", "", txt).split(",") if p.strip()]
    return [p.replace("*", "").strip() for p in parts], [p.replace("*", "").strip() for p in parts if "*" in p]

def page_feats(a):
    fn = f"{D}/pages/{a}.html.gz"
    if not os.path.exists(fn): return None
    t = gzip.open(fn, "rt", errors="ignore").read()
    if "apphub_AppName" not in t: return {"page_ok": False}
    r = {"page_ok": True}
    m = re.search(r'itemprop="reviewCount" content="(\d+)"', t); r["page_reviews"] = int(m.group(1)) if m else 0
    tips = re.findall(r'(\d+)% of the ([\d,]+) user reviews (for this game|in your language)', t)
    allg = [x for x in tips if x[2] == "for this game"]
    r["page_pos"] = int(allg[0][0]) / 100 if allg else (int(tips[0][0]) / 100 if tips else None)
    r["page_all"] = max([int(x[1].replace(",", "")) for x in allg], default=0)
    r["ai"] = "AI Generated Content Disclosure" in t
    am = re.search(r'AI Generated Content Disclosure</h2>(.*?)</div>', t, re.S)
    r["ai_text"] = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", am.group(1))).strip()[:400] if am else ""
    r["ai_live"] = bool(am) and bool(re.search(r"during gameplay|live|real[- ]time|generated (?:at|in) runtime|players can generate", r["ai_text"], re.I))
    r["tags20"] = [x.strip() for x in re.findall(r'class="app_tag"[^>]*>\s*([^<]+?)\s*<', t)][:20]
    r["ea_header"] = "early_access_header" in t
    return r

pfe = {p["appid"]: p for p in json.load(open(f"{D}/page_feats.json")) if p.get("page_ok")}
for fn in (f"{D}/e_dev2.jsonl",):
    for k, v in jl(fn, "dev").items(): dev.setdefault(k, v)
GEN_A = {"Action", "Adventure", "Casual", "RPG", "Strategy", "Simulation", "Sports", "Racing", "Indie", "Early Access"}
rows = []
for a in sample:
    p = pfe.get(a)
    if not p or a not in cen.index: continue
    cr = cen.loc[a]
    dt = pdate(cr["date"]) if isinstance(cr["date"], str) else None
    if not dt: continue
    pf = page_feats(a) or {}
    if not pf.get("page_ok"): continue
    sp = (spy.get(a) or {}).get("data") or {}
    pos, neg = int(sp.get("positive") or 0), int(sp.get("negative") or 0)
    L = p["langs"]; cats = set(p["cats"]); gen = set(p["genres"])
    free = bool(cr["free"]); price = 0.0 if free else (float(cr["price"]) if not pd.isna(cr["price"]) else float("nan"))
    devs = [x.replace("\xa0", " ").strip() for x in p["devs"] if x.strip()]; pubs = [x.replace("\xa0", " ").strip() for x in p["pubs"] if x.strip()]
    prior = total_dev = None
    if devs and devs[0] in dev and dev[devs[0]].get("games") is not None:
        G = dev[devs[0]]["games"]; total_dev = dev[devs[0]].get("total")
        ds = [pdate(x[1]) for x in G if int(x[0]) != a]
        prior = sum(1 for x in ds if x and x < dt)
    dk = deck.get(a, {}).get("deck")
    rows.append(dict(
        appid=a, name=cr["name"], store_url=f"https://store.steampowered.com/app/{a}", date=dt.isoformat(), year=dt.year,
        age_days=(date(2026, 12, 14) - dt).days,
        spy_reviews=pos + neg, page_reviews=pf.get("page_reviews", 0), page_all=pf.get("page_all", 0),
        census_reviews=cr["reviews"], census_lang=bool(cr["rev_lang"]),
        pos_share=pf.get("page_pos") if pf.get("page_pos") is not None else (pos / (pos + neg) if pos + neg else None),
        owners=sp.get("owners"), median_play=sp.get("median_forever"),
        price=price, is_free=free,
        indie="Indie" in gen, early_access="Early Access" in gen,
        g_action="Action" in gen, g_adventure="Adventure" in gen, g_casual="Casual" in gen, g_rpg="RPG" in gen,
        g_strategy="Strategy" in gen, g_sim="Simulation" in gen, g_sports=bool(gen & {"Sports", "Racing"}),
        single="Single-player" in cats, multi=bool(cats & {"Multi-player", "Online PvP", "PvP", "LAN PvP", "Shared/Split Screen PvP", "MMO", "Cross-Platform Multiplayer"}),
        coop=bool(cats & {"Co-op", "Online Co-op", "LAN Co-op", "Shared/Split Screen Co-op"}),
        achievements="Steam Achievements" in cats, cloud="Steam Cloud" in cats, trading_cards="Steam Trading Cards" in cats,
        workshop="Steam Workshop" in cats, full_controller=bool(p["full_controller"]), any_controller=bool(p["any_controller"]),
        n_langs=max(1, len(L)), zh="Simplified Chinese" in L, ja="Japanese" in L, ko="Korean" in L,
        ru="Russian" in L, de="German" in L, fr="French" in L, es=bool({"Spanish - Spain", "Spanish - Latin America"} & set(L)), ptbr="Portuguese - Brazil" in L,
        mac=bool(cr["mac"]), linux=bool(cr["linux"]),
        n_screens=p["n_screens"], n_movies=p["n_movies"], short_len=p["short_len"], about_words=p["about_words"],
        website=bool(p["website"]), n_dlc=p["n_dlc"], demo=bool(p["demo"]),
        publisher=bool(pubs) and not set(pubs) <= set(devs),
        ai=pf.get("ai", False), ai_live=pf.get("ai_live", False), ai_text=pf.get("ai_text", ""),
        deck=dk, dev_name=devs[0] if devs else "", dev_prior=prior, dev_total=total_dev,
        tags=";".join(pf.get("tags20", [])),
    ))
df = pd.DataFrame(rows)
df["reviews"] = df[["spy_reviews", "page_reviews", "page_all"]].max(axis=1)
df["success"] = df["reviews"] >= 500
df["fail"] = df["reviews"] < 10
df["lr"] = np.log10(df["reviews"] + 1)
df["est_gross"] = df["reviews"] * 30 * df["price"]
df.to_csv(f"{D}/sample.csv", index=False)
print("sample drawn", len(sample), "usable", len(df), "with dev", df["dev_prior"].notna().sum(), "with deck", df["deck"].notna().sum())

def wilson(k, n):
    if n == 0: return (None, None)
    lo, hi = proportion_confint(k, n, method="wilson"); return (round(lo * 100, 1), round(hi * 100, 1))
def rate(sub, col="success"):
    n = int(len(sub)); k = int(sub[col].sum()); lo, hi = wilson(k, n)
    return {"n": n, "k": k, "pct": round(100 * k / n, 1) if n else None, "lo": lo, "hi": hi}

out = {"drawn": len(sample), "n": int(len(df)), "fail": rate(df, "fail"), "success": rate(df), "median_reviews": float(df["reviews"].median())}
paid = df[~df["is_free"] & (df["price"] > 0)].copy()
out["no_price"] = int(df["price"].isna().sum())
out["paid_n"] = int(len(paid))

# check: census tooltip semantics against SteamSpy all-language totals
chk = df[df["census_reviews"].notna()]
out["check"] = {"rows": int(len(chk)), "lang_rows": int(chk["census_lang"].sum()),
                "lang_min_total": float(chk.loc[chk["census_lang"], "reviews"].min()) if chk["census_lang"].any() else None,
                "succ_agree": round(100 * ((chk["census_reviews"] >= 500) == chk["success"]).mean(), 2),
                "fail_agree": round(100 * (df["census_reviews"].isna() == df["fail"]).mean(), 2)}

# factors: success and fail rates with vs without
F = [("Price $10 or more", paid["price"] >= 10, paid), ("5+ languages", df["n_langs"] >= 5, df), ("Simplified Chinese", df["zh"], df),
     ("2+ trailers", df["n_movies"] >= 2, df), ("Full controller support", df["full_controller"], df), ("Steam Cloud", df["cloud"], df),
     ("Achievements", df["achievements"], df), ("Mac or Linux build", df["mac"] | df["linux"], df),
     ("Developer's earlier games", df["dev_prior"] >= 1, df[df["dev_prior"].notna()]), ("Multiplayer or co-op", df["multi"] | df["coop"], df),
     ("Demo", df["demo"], df), ("Early Access", df["early_access"], df), ("Outside publisher", df["publisher"], df),
     ("Indie label", df["indie"], df), ("AI disclosure", df["ai"], df), ("Website", df["website"], df),
     ("300+ words on the store page", df["about_words"] >= 300, df), ("8+ screenshots", df["n_screens"] >= 8, df),
     ("Casual genre", df["g_casual"], df), ("Japanese", df["ja"], df)]
fac = []
for lab, mask, base in F:
    m = mask.reindex(base.index).fillna(False).astype(bool)
    w, wo = base[m], base[~m]
    fac.append({"label": lab, "with": rate(w), "without": rate(wo), "fail_with": rate(w, "fail"), "fail_without": rate(wo, "fail"),
                "share": round(100 * m.mean(), 1)})
out["factors"] = fac

# OLS on log10(reviews + 1), paid games, robust (HC3) SEs; log2 predictors read per doubling
P = paid.copy()
P["l2price"] = np.log2(P["price"].clip(lower=0.5)); P["l2lang"] = np.log2(P["n_langs"]); P["l2shots"] = np.log2(P["n_screens"] + 1)
P["l2words"] = np.log2(P["about_words"] + 1); P["trailers2"] = P["n_movies"] >= 2; P["maclin"] = P["mac"] | P["linux"]
P["mpcoop"] = P["multi"] | P["coop"]; P["prior"] = P["dev_prior"].fillna(0) >= 1; P["yr"] = P["year"].astype(str)
for c in ["zh", "cloud", "achievements", "full_controller", "demo", "early_access", "publisher", "ai", "g_casual", "g_strategy", "g_sim", "g_action", "g_rpg", "g_adventure", "indie", "trailers2", "maclin", "mpcoop", "prior"]:
    P[c] = P[c].astype(int)
form = "lr ~ l2price + l2lang + zh + trailers2 + l2shots + l2words + cloud + achievements + full_controller + maclin + mpcoop + demo + early_access + publisher + prior + ai + indie + g_casual + g_strategy + g_sim + g_action + g_rpg + g_adventure + C(yr)"
mod = smf.ols(form, data=P).fit(cov_type="HC3")
lab = {"l2price": "Price (per doubling)", "l2lang": "Languages (per doubling)", "zh": "Simplified Chinese", "trailers2": "2+ trailers",
       "l2shots": "Screenshots (per doubling)", "l2words": "Store text (per doubling)", "cloud": "Steam Cloud", "achievements": "Achievements",
       "full_controller": "Full controller support", "maclin": "Mac or Linux build", "mpcoop": "Multiplayer or co-op", "demo": "Demo",
       "early_access": "Early Access", "publisher": "Outside publisher", "prior": "Developer's earlier games", "ai": "AI disclosure", "indie": "Indie label",
       "g_casual": "Casual genre", "g_strategy": "Strategy genre", "g_sim": "Simulation genre", "g_action": "Action genre", "g_rpg": "RPG genre", "g_adventure": "Adventure genre"}
ci = mod.conf_int()
out["ols"] = {"n": int(mod.nobs), "r2": round(float(mod.rsquared), 3), "terms": [
    {"key": k, "label": lab[k], "ratio": round(10 ** mod.params[k], 3), "lo": round(10 ** ci.loc[k, 0], 3), "hi": round(10 ** ci.loc[k, 1], 3), "p": float(mod.pvalues[k])}
    for k in lab]}

# classifiers: success, pre-launch features only (no reviews, owners, Deck status, trading cards)
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.metrics import roc_auc_score
from sklearn.inspection import permutation_importance
X = pd.DataFrame({"Price": np.log2(df["price"].clip(lower=0.5)), "Free": df["is_free"].astype(int), "Languages": np.log2(df["n_langs"]),
                  "Simplified Chinese": df["zh"].astype(int), "Trailers": df["n_movies"], "Screenshots": df["n_screens"], "Store text": np.log2(df["about_words"] + 1),
                  "Short description": df["short_len"], "Steam Cloud": df["cloud"].astype(int), "Achievements": df["achievements"].astype(int),
                  "Full controller support": df["full_controller"].astype(int), "Mac or Linux": (df["mac"] | df["linux"]).astype(int),
                  "Multiplayer or co-op": (df["multi"] | df["coop"]).astype(int), "Demo": df["demo"].astype(int), "Early Access": df["early_access"].astype(int),
                  "Outside publisher": df["publisher"].astype(int), "Developer's earlier games": np.log2(df["dev_prior"].fillna(0) + 1),
                  "AI disclosure": df["ai"].astype(int), "Indie label": df["indie"].astype(int), "Casual": df["g_casual"].astype(int),
                  "Strategy": df["g_strategy"].astype(int), "Simulation": df["g_sim"].astype(int), "Action": df["g_action"].astype(int),
                  "RPG": df["g_rpg"].astype(int), "Adventure": df["g_adventure"].astype(int), "Website": df["website"].astype(int)})
y = df["success"].astype(int).values
skf = StratifiedKFold(5, shuffle=True, random_state=7)
lr = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000, C=0.5))
gb = HistGradientBoostingClassifier(max_depth=3, learning_rate=0.05, max_iter=300, random_state=7)
p_lr = cross_val_predict(lr, X, y, cv=skf, method="predict_proba")[:, 1]
p_gb = cross_val_predict(gb, X, y, cv=skf, method="predict_proba")[:, 1]
def top_decile(p):
    k = max(1, int(len(p) * .1)); idx = np.argsort(-p)[:k]; return round(100 * y[idx].mean(), 1)
tr, te = (df["year"] <= 2023).values, (df["year"] >= 2024).values
assert tr.sum() > 100 and te.sum() > 100
lr.fit(X[tr], y[tr]); gb.fit(X[tr], y[tr])
pt_lr, pt_gb = lr.predict_proba(X[te])[:, 1], gb.predict_proba(X[te])[:, 1]
yt = y[te]
def top_decile_t(p):
    k = max(1, int(len(p) * .1)); idx = np.argsort(-p)[:k]; return round(100 * yt[idx].mean(), 1)
imp = permutation_importance(lr, X[te], yt, scoring="roc_auc", n_repeats=20, random_state=7)
out["ml"] = {"auc_lr": round(roc_auc_score(y, p_lr), 3), "auc_gb": round(roc_auc_score(y, p_gb), 3),
             "top_lr": top_decile(p_lr), "top_gb": top_decile(p_gb), "base": round(100 * y.mean(), 1),
             "time_auc_lr": round(roc_auc_score(yt, pt_lr), 3), "time_auc_gb": round(roc_auc_score(yt, pt_gb), 3),
             "time_top_lr": top_decile_t(pt_lr), "time_base": round(100 * yt.mean(), 1), "time_n_train": int(tr.sum()), "time_n_test": int(te.sum()),
             "importance": sorted([[c, round(float(v), 4)] for c, v in zip(X.columns, imp.importances_mean)], key=lambda x: -x[1])[:12]}

# AI disclosure by release year, and outcomes
out["ai_year"] = [{"year": int(yv), "n": int(len(g)), "pct": round(100 * g["ai"].mean(), 1)} for yv, g in df.groupby("year")]
recent = df[df["year"] >= 2024]
out["ai_recent"] = {"with": rate(recent[recent["ai"]]), "without": rate(recent[~recent["ai"]]),
                    "fail_with": rate(recent[recent["ai"]], "fail"), "fail_without": rate(recent[~recent["ai"]], "fail")}
out["ai_live_n"] = int(df["ai_live"].sum()); out["ai_n"] = int(df["ai"].sum())

# developer experience
def dband(v):
    if v is None or (isinstance(v, float) and math.isnan(v)): return None
    return "First game" if v == 0 else "1 earlier game" if v == 1 else "2 to 4 earlier" if v <= 4 else "5 to 19 earlier" if v <= 19 else "20+ earlier"
df["dband"] = df["dev_prior"].map(dband)
out["dev"] = [{"band": b, **rate(df[df["dband"] == b]), "fail": rate(df[df["dband"] == b], "fail")} for b in ["First game", "1 earlier game", "2 to 4 earlier", "5 to 19 earlier", "20+ earlier"]]
out["dev_first_share"] = round(100 * (df["dev_prior"] == 0).mean(), 1)

# Steam Deck status (Valve tests games, popular ones first: descriptive only)
dn = {0: "Untested", 1: "Unsupported", 2: "Playable", 3: "Verified"}
out["deck"] = [{"band": dn[k], **rate(df[df["deck"] == k])} for k in [3, 2, 1, 0]]

# languages: success by count band; and which languages
def lband(n): return "1" if n == 1 else "2 to 4" if n <= 4 else "5 to 9" if n <= 9 else "10+"
df["lband"] = df["n_langs"].map(lband)
out["langs"] = [{"band": b, **rate(df[df["lband"] == b]), "fail": rate(df[df["lband"] == b], "fail")} for b in ["1", "2 to 4", "5 to 9", "10+"]]
out["lang_share"] = {k: round(100 * df[k].mean(), 1) for k in ["zh", "ja", "ko", "ru", "de", "fr", "es", "ptbr"]}
out["trailers"] = [{"band": b, **rate(df[m])} for b, m in [("0", df["n_movies"] == 0), ("1", df["n_movies"] == 1), ("2", df["n_movies"] == 2), ("3+", df["n_movies"] >= 3)]]

# revenue concentration (paid games; reviews x 30 x list price)
g = np.sort(paid["est_gross"].values)[::-1]; tot = g.sum(); nP = len(g)
out["revenue"] = {"top1": round(100 * g[:max(1, nP // 100)].sum() / tot, 1), "top1_k": max(1, nP // 100), "top10": round(100 * g[:max(1, nP // 10)].sum() / tot, 1),
                  "bottom50": round(100 * g[nP // 2:].sum() / tot, 2), "median": round(float(np.median(g)), 0),
                  "under1k": round(100 * (g < 1000).mean(), 1), "over100k": round(100 * (g >= 100000).mean(), 1), "n": int(nP),
                  "curve": [[round(100 * (i + 1) / nP, 2), round(100 * g[:i + 1].sum() / tot, 2)] for i in sorted(set([0, 1, 2, 4, 9, 19, 29, 49, 99] + list(range(0, nP, max(1, nP // 50))) + [nP - 1])) if i < nP]}
json.dump(out, open(f"{D}/sample.json", "w"), indent=1, default=float)
print(json.dumps({k: out[k] for k in ["n", "fail", "success", "check", "ml", "revenue", "dev", "deck", "ai_recent", "ai_year", "langs", "trailers"]}, indent=1, default=float))
for f_ in fac: print(f"{f_['label']:32s} share {f_['share']:5.1f}  succ {f_['with']['pct']:5.1f} vs {f_['without']['pct']:5.1f}  fail {f_['fail_with']['pct']:5.1f} vs {f_['fail_without']['pct']:5.1f}")
for t in out["ols"]["terms"]: print(f"{t['label']:30s} x{t['ratio']:.2f} [{t['lo']:.2f},{t['hi']:.2f}] p={t['p']:.3g}")
print("R2", out["ols"]["r2"], "n", out["ols"]["n"])
