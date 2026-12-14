"""Build the portfolio's data files from census.json and sample.json:
   media/sells/case.json (Side Projects > What sells a game on Steam),
   media/blog/what-sells-an-indie-game.json (Blog post), media/sells/steam-sample.csv (the detailed sample).
Every number in the copy is filled from the analysis here, so the text and the charts always agree."""
import json, math, csv
import pandas as pd

D = "/home/claude/steam2"; R = "/home/claude/peterhua.fyi-portfolio"
C = json.load(open(f"{D}/census.json")); S = json.load(open(f"{D}/sample.json"))
smp = pd.read_csv(f"{D}/sample.csv")
N = lambda v: f"{int(round(v)):,}"
def P(v):
    r = round(float(v), 1); return (f"{r:.0f}" if r == int(r) else f"{r:.1f}") + "%"
def X(v): return f"×{v:.2f}".rstrip("0").rstrip(".") if v < 10 else f"×{v:.0f}"
def ci(r): return f"95% CI {P(r['lo'])} to {P(r['hi'])}"
by_year = {b["year"]: b for b in C["by_year"]}
cohort, listed = C["cohort_n"], C["listed"]
fail, succ = C["cohort_fail"]["pct"], C["cohort_success"]["pct"]
band = {b["band"]: b for b in C["bands"]}
nov26 = dict(C["months_2026"])[11]
fac = {f["label"]: f for f in S["factors"]}
ols = {t["key"]: t for t in S["ols"]["terms"]}
price = {p["band"]: p for p in C["price"]}
devb = {d["band"]: d for d in S["dev"]}
tags = [t for t in C["tags"] if t["tag"] not in ("Hentai", "Sexual Content", "Nudity", "NSFW", "Mature")]
spec = [t for t in tags if not t["generic"]]
top8, bot8 = spec[:8], spec[-8:]
ml, rev = S["ml"], S["revenue"]
air = S["ai_recent"]; ai_year = {a["year"]: a for a in S["ai_year"]}

# ---------------- charts ----------------
def tbl(cap, cols, rows, num): return {"cap": cap, "cols": cols, "rows": rows, "num": num}
charts = {}
yrs = [y for y in range(2019, 2026)]
K5 = [["b0", "Under 10 reviews", "v-neg"], ["b10", "10 to 49", "v-neg t"], ["b50", "50 to 499", "v-rest"], ["b500", "500 to 4,999", "v-pos t"], ["b5k", "5,000+", "v-pos"]]
K = [["lo", "Under 10 reviews", "v-neg"], ["mid", "10 to 499", "v-rest"], ["hi", "500+", "v-pos"]]
rows = []
for y in yrs:
    b = by_year[y]; tot = b["n"]; cnt = {"lo": b["b0"], "mid": b["b10"] + b["b50"], "hi": b["b500"] + b["b5k"]}
    vals = {k: 100 * cnt[k] / tot for k, _, _ in K}
    rows.append({"label": str(y), "sub": f"{N(tot)} games", "vals": vals,
                 "tips": {k: f"{y} · {l}: {N(cnt[k])} of {N(tot)} games ({P(vals[k])})" for k, l, _ in K}})
charts["years"] = {"type": "stack", "title": "Reviews by release year, share of games", "keys": K, "rows": rows,
                   "table": tbl("Games by release year and review count", ["Year", "Games", "Under 10", "10 to 49", "50 to 499", "500 to 4,999", "5,000+"],
                                [[str(y), N(by_year[y]["n"])] + [P(100 * by_year[y][k] / by_year[y]["n"]) for k, _, _ in K5] for y in yrs], [1, 2, 3, 4, 5, 6])}
vol = [b for b in C["by_year"] if 2014 <= b["year"] <= 2026]
charts["volume"] = {"type": "cols", "title": "Games released per year, still listed on Steam", "f": "n", "max": 32000,
                    "rows": [{"label": str(b["year"]), "v": b["n"], "show": b["year"] in (2014, 2019, 2025, 2026),
                              "cls": "v-pos t" if b["year"] == 2026 else "v-pos", "tip": f"{b['year']}: {N(b['n'])} games" + (" (to Dec 14)" if b["year"] == 2026 else "")} for b in vol],
                    "table": tbl("Games released per year and still listed (2026 to Dec 14)", ["Year", "Games", "Under 10 reviews", "500+ reviews"],
                                 [[str(b["year"]), N(b["n"]), P(b["fail"]["pct"]), P(b["success"]["pct"])] for b in vol], [1, 2, 3])}
segs = [("Top 1%", rev["top1"], "v-pos"), ("Next 9%", rev["top10"] - rev["top1"], "v-pos t"), ("Other 90%", 100 - rev["top10"], "v-rest")]
charts["revenue"] = {"type": "share", "title": "Share of estimated revenue, paid games", "segs": [
    {"label": f"{l} of games", "v": max(v, 0.4), "big": P(v) if v >= 0.1 else "<0.1%", "cls": c, "tip": f"{l} of paid games: {P(v) if v >= .1 else 'under 0.1%'} of estimated revenue"} for l, v, c in segs],
    "table": tbl("Estimated revenue by group of paid games (reviews × 30 × list price)", ["Group", "Share of revenue"], [[l, P(v) if v >= .1 else f"{v:.2f}%"] for l, v, c in segs], [1])}

# factors (sample): share reaching 500 reviews, with and without
order = ["Price $10 or more", "5+ languages", "Simplified Chinese", "2+ trailers", "Full controller support", "Steam Cloud", "Achievements",
         "Mac or Linux build", "Developer's earlier games", "Multiplayer or co-op", "Outside publisher", "Demo", "Early Access", "Indie label", "AI disclosure", "Casual genre"]
def drow(lab, f):
    a, b = f["without"], f["with"]
    return {"label": lab, "a": {"v": a["pct"], "tip": f"{lab}, without: {P(a['pct'])} of {N(a['n'])} reached 500 reviews ({ci(a)})"},
            "b": {"v": b["pct"], "tip": f"{lab}, with: {P(b['pct'])} of {N(b['n'])} reached 500 reviews ({ci(b)})"}}
mx = max(max(fac[k]["with"]["pct"], fac[k]["without"]["pct"]) for k in order)
charts["factors"] = {"type": "dumbbell", "title": f"Share reaching 500 reviews, without and with: sample of {N(S['n'])} games", "f": "pct", "max": 10 * math.ceil(mx / 10 + .001), "lw": 210,
                     "rows": [drow(k, fac[k]) for k in order],
                     "table": tbl("Share reaching 500 reviews and share under 10, with and without each trait (sample)", ["Trait", "Games with", "Reached 500, with", "Reached 500, without", "Under 10, with", "Under 10, without"],
                                  [[k, N(fac[k]["with"]["n"]), P(fac[k]["with"]["pct"]), P(fac[k]["without"]["pct"]), P(fac[k]["fail_with"]["pct"]), P(fac[k]["fail_without"]["pct"])] for k in order], [1, 2, 3, 4, 5])}
fo = ["zh", "trailers2", "l2price", "l2lang", "prior", "cloud", "full_controller", "achievements", "maclin", "mpcoop", "l2shots", "l2words", "demo", "early_access", "publisher", "indie", "ai", "g_casual", "g_strategy", "g_sim"]
charts["model"] = {"type": "forest", "title": "Change in review count, other factors equal", "min": 0.25, "max": 4, "ticks": [0.25, 0.5, 1, 2, 4], "lw": 210,
                   "rows": [{"label": ols[k]["label"], "v": ols[k]["ratio"], "lo": ols[k]["lo"], "hi": ols[k]["hi"], "p": ols[k]["p"],
                             "tip": f"{ols[k]['label']}: {X(ols[k]['ratio'])} reviews (95% CI {X(ols[k]['lo'])} to {X(ols[k]['hi'])}), p {'< .001' if ols[k]['p'] < .001 else '= ' + f'{ols[k][chr(112)]:.3f}'.lstrip('0')}"} for k in fo],
                   "table": tbl(f"Regression on log reviews, paid games (n = {S['ols']['n']}, R² = {S['ols']['r2']}), year and genre held equal", ["Factor", "Ratio", "95% CI", "p"],
                                [[ols[k]["label"], X(ols[k]["ratio"]), f"{X(ols[k]['lo'])} to {X(ols[k]['hi'])}", "< .001" if ols[k]["p"] < .001 else f"{ols[k]['p']:.3f}".lstrip("0")] for k in fo], [1, 2, 3])}
pb = ["Free", "Under $5", "$5 to $9.99", "$10 to $19.99", "$20 to $39.99", "$40+"]
charts["price"] = {"type": "pairs", "title": "Price: reached 500 reviews and never reached 10", "f": "pct", "max": 70, "nt": 7, "lw": 130, "sub": True,
                   "series": [["s", "Reached 500", "v-pos"], ["f", "Under 10", "v-neg"]],
                   "rows": [{"label": b, "sub": f"{N(price[b]['n'])} games", "vals": {
                       "s": {"v": price[b]["pct"], "lo": price[b]["lo"], "hi": price[b]["hi"], "tip": f"{b}: {P(price[b]['pct'])} of {N(price[b]['n'])} reached 500 reviews"},
                       "f": {"v": price[b]["fail"]["pct"], "lo": price[b]["fail"]["lo"], "hi": price[b]["fail"]["hi"], "tip": f"{b}: {P(price[b]['fail']['pct'])} never reached 10 reviews"}}} for b in pb],
                   "table": tbl("Price band (current list price), games released 2019 to 2025", ["Price", "Games", "Reached 500", "95% CI", "Under 10"],
                                [[b, N(price[b]["n"]), P(price[b]["pct"]), f"{P(price[b]['lo'])} to {P(price[b]['hi'])}", P(price[b]["fail"]["pct"])] for b in pb], [1, 2, 3, 4])}
trow = lambda t: {"label": t["tag"], "sub": f"{N(t['n'])} games", "v": t["pct"], "lo": t["lo"], "hi": t["hi"], "cls": "v-pos" if t["pct"] >= succ else "v-neg",
                  "tip": f"{t['tag']}: {P(t['pct'])} of {N(t['n'])} games reached 500 reviews; {P(t['fail'])} never reached 10"}
charts["tags"] = {"type": "bars", "title": "Share reaching 500 reviews by user tag, highest and lowest", "f": "pct", "max": 30, "nt": 6, "lw": 170, "sub": True,
                  "ref": {"v": succ, "label": f"All games {P(succ)}"}, "rows": [trow(t) for t in top8 + bot8],
                  "table": tbl(f"All {len(tags)} tags with 400+ games (adult-content tags left out)", ["Tag", "Games", "Reached 500", "95% CI", "Under 10"],
                               [[t["tag"], N(t["n"]), P(t["pct"]), f"{P(t['lo'])} to {P(t['hi'])}", P(t["fail"])] for t in tags], [1, 2, 3, 4])}
db = ["First game", "1 earlier game", "2 to 4 earlier", "5 to 19 earlier", "20+ earlier"]
charts["dev"] = {"type": "pairs", "title": "Developer's earlier games on Steam", "f": "pct", "max": 70, "nt": 7, "lw": 130, "sub": True,
                 "series": [["s", "Reached 500", "v-pos"], ["f", "Under 10", "v-neg"]],
                 "rows": [{"label": b, "sub": f"{N(devb[b]['n'])} games", "vals": {
                     "s": {"v": devb[b]["pct"], "lo": devb[b]["lo"], "hi": devb[b]["hi"], "tip": f"{b}: {P(devb[b]['pct'])} of {N(devb[b]['n'])} reached 500 reviews"},
                     "f": {"v": devb[b]["fail"]["pct"], "lo": devb[b]["fail"]["lo"], "hi": devb[b]["fail"]["hi"], "tip": f"{b}: {P(devb[b]['fail']['pct'])} never reached 10 reviews"}}} for b in db],
                 "table": tbl("Games by the developer's earlier releases on Steam (sample)", ["Developer history", "Games", "Reached 500", "Under 10"],
                              [[b, N(devb[b]["n"]), P(devb[b]["pct"]), P(devb[b]["fail"]["pct"])] for b in db], [1, 2, 3])}
sc = C["score"]
charts["score"] = {"type": "bars", "title": "Games with 50+ reviews: share reaching 500, by % positive", "f": "pct", "max": 40, "nt": 4, "lw": 120,
                   "rows": [{"label": s["band"], "v": s["pct"], "lo": s["lo"], "hi": s["hi"], "tip": f"{s['band']} positive: {P(s['pct'])} of {N(s['n'])} reached 500 reviews; {P(s['big']['pct'])} reached 5,000"} for s in sc],
                   "table": tbl("Games released 2019 to 2025 with 50+ reviews, by review score", ["Score", "Games", "Reached 500", "Reached 5,000"],
                                [[s["band"], N(s["n"]), P(s["pct"]), P(s["big"]["pct"])] for s in sc], [1, 2, 3])}
wd = C["weekday"]
charts["weekday"] = {"type": "bars", "title": "Share reaching 500 reviews by release day", "f": "pct", "max": 15, "nt": 3, "lw": 110, "ref": {"v": succ, "label": f"All {P(succ)}"},
                     "rows": [{"label": w["day"], "sub": None, "v": w["pct"], "lo": w["lo"], "hi": w["hi"], "cls": "v-pos" if w["pct"] >= succ else "v-neg",
                               "tip": f"{w['day']}: {P(w['pct'])} of {N(w['n'])} games reached 500 reviews"} for w in wd],
                     "table": tbl("Release day, games released 2019 to 2025", ["Day", "Games", "Reached 500"], [[w["day"], N(w["n"]), P(w["pct"])] for w in wd], [1, 2])}
ay = [a for a in S["ai_year"] if 2019 <= a["year"] <= 2025]
charts["ai_year"] = {"type": "cols", "title": "Share of games with an AI disclosure, by release year", "f": "pct", "max": 40,
                     "rows": [{"label": str(a["year"]), "v": a["pct"], "show": True, "cls": "v-pos", "tip": f"{a['year']}: {P(a['pct'])} of {N(a['n'])} sampled games disclose generative AI"} for a in ay],
                     "table": tbl("AI Generated Content Disclosure on the store page, by release year (sample)", ["Year", "Games", "With a disclosure"], [[str(a["year"]), N(a["n"]), P(a["pct"])] for a in ay], [1, 2])}
imp = ml["importance"][:10]; im = max(v for _, v in imp)
charts["importance"] = {"type": "bars", "title": "What the model leans on: drop in AUC when a measure is shuffled", "f": "n3", "tf": "n3", "max": round(im * 1.25, 3), "nt": 4, "lw": 190,
                        "rows": [{"label": k, "v": v, "tip": f"{k}: AUC drops {v:.3f} when shuffled"} for k, v in imp],
                        "table": tbl("Permutation importance, gradient boosting (AUC drop, 10 repeats)", ["Measure", "AUC drop"], [[k, f"{v:.3f}"] for k, v in imp], [1])}

# ---------------- ten measures (blog) ----------------
ten = []  # (label, with-rate, without-rate, source note)
def addm(lab, w, wo, src): ten.append((lab, w, wo, src))
addm("Price $10 or more", C["price_ge10"], C["price_lt10"], "all games")
addm("Simplified Chinese", fac["Simplified Chinese"]["with"], fac["Simplified Chinese"]["without"], "sample")
addm("5+ languages", fac["5+ languages"]["with"], fac["5+ languages"]["without"], "sample")
addm("2+ trailers", fac["2+ trailers"]["with"], fac["2+ trailers"]["without"], "sample")
addm("Developer's earlier games", fac["Developer's earlier games"]["with"], fac["Developer's earlier games"]["without"], "sample")
addm("Steam Cloud", fac["Steam Cloud"]["with"], fac["Steam Cloud"]["without"], "sample")
addm("Full controller support", fac["Full controller support"]["with"], fac["Full controller support"]["without"], "sample")
addm("80%+ positive reviews", C["pos80"], C["pos_lt80"], "all games with 10+ reviews")
addm("Mac or Linux build", C["mac_linux"], C["win_only"], "all games")
addm("Multiplayer or co-op", fac["Multiplayer or co-op"]["with"], fac["Multiplayer or co-op"]["without"], "sample")
mt = max(max(w["pct"], wo["pct"]) for _, w, wo, _ in ten)
charts["ten"] = {"type": "dumbbell", "title": "Share reaching 500 reviews, without and with: all games or the sample", "f": "pct", "max": 10 * math.ceil(mt / 10 + .001), "lw": 200,
                 "rows": [{"label": l, "a": {"v": wo["pct"], "tip": f"{l}, without: {P(wo['pct'])} of {N(wo['n'])} ({s})"}, "b": {"v": w["pct"], "tip": f"{l}, with: {P(w['pct'])} of {N(w['n'])} ({s})"}} for l, w, wo, s in ten],
                 "table": tbl("Ten measures: share reaching 500 reviews, with and without", ["Measure", "Data", "With", "Games with", "Without", "Games without"],
                              [[l, s, P(w["pct"]), N(w["n"]), P(wo["pct"]), N(wo["n"])] for l, w, wo, s in ten], [2, 3, 4, 5])}
json.dump({"charts": charts, "ten": ten}, open(f"{D}/site_charts.json", "w"), indent=1, default=str)
print("charts ok", list(charts))

# ---------------- copy ----------------
yr = by_year
fy = lambda y: yr[y]["fail"]["pct"]
cs = C["creator"]; crt = {c["bucket"]: c for c in cs}
wdn = {w["day"]: w for w in C["weekday"]}
mid_k = sum(wdn[d]["k"] for d in ("Tuesday", "Wednesday", "Thursday")); mid_n = sum(wdn[d]["n"] for d in ("Tuesday", "Wednesday", "Thursday"))
we_k = sum(wdn[d]["k"] for d in ("Saturday", "Sunday")); we_n = sum(wdn[d]["n"] for d in ("Saturday", "Sunday"))
mo = [m["pct"] for m in C["month"]]
tg = {t["tag"]: t for t in C["tags"]}
sc = {s["band"]: s for s in C["score"]}
ly = {l["band"]: l for l in S["langs"]}; trl = {t["band"]: t for t in S["trailers"]}
dk = {d["band"]: d for d in S["deck"]}
first = devb["First game"]
midd = [devb[b] for b in ("1 earlier game", "2 to 4 earlier", "5 to 19 earlier")]
mid_pct = round(100 * sum(d["k"] for d in midd) / sum(d["n"] for d in midd), 1)
def xo(k): return X(ols[k]["ratio"])
def xt(k):
    v = ols[k]["ratio"]; return (f"{v:.2f}".rstrip("0").rstrip(".")) + " times"
def pv(k):
    p = ols[k]["p"]; return "< .001" if p < .001 else ("= " + f"{p:.3f}".lstrip("0"))
f = fac
lowest, highest = tags[-1], tags[0]
spec_hi = [t for t in tags if not t["generic"]][0]
ai24, ai25 = ai_year.get(2024, {}).get("pct"), ai_year.get(2025, {}).get("pct")
n_s = S["n"]; drawn = S["drawn"]
api_n = 0
for _l in open(f"{D}/e_details.jsonl"):
    _r = json.loads(_l)
    if _r.get("ok") and _r.get("data") and _r["appid"] in set(smp["appid"]): api_n += 1
CASE_URL, POST_URL, CSV_URL = "#sells", "#blog/what-sells-an-indie-game", "media/sells/steam-sample.csv"

SRC = {
 "steam": ["Steam store search, Games (data source)", "https://store.steampowered.com/search/?category1=998"],
 "spy": ["SteamSpy API (data source)", "https://steamspy.com/api.php"],
 "gol19k": ["GamingOnLinux (Dec 2025): over 19,000 games released on Steam in 2025, nearly half under 10 reviews", "https://www.gamingonlinux.com/2025/12/over-19000-games-have-released-on-steam-in-2025-with-nearly-half-seeing-fewer-than-10-reviews"],
 "kotaku26": ["Kotaku (Oct 2026): 2026 passes 2025 in Steam releases", "https://kotaku.com/steam-valve-slop-ai-genai-vibe-coding-pc-game-releases-2000746749"],
 "nextfest": ["GamingOnLinux (Oct 2026): Steam Next Fest October 2026 lists 7,164 demos", "https://www.gamingonlinux.com/2026/10/steam-next-fest-oct-2026-is-live-with-thousands-of-demos/"],
 "epic_yir": ["Epic Games Store: 2025 Year in Review", "https://store.epicgames.com/news/epic-games-store-2025-year-in-review"],
 "epic_fee": ["Epic Games Store: 0% store fee on the first $1,000,000 per app per year", "https://store.epicgames.com/news/new-epic-games-store-webshops-and-revenue-share-update"],
 "eshop": ["Nintendo World Report: the Switch eShop 2025 in review", "https://www.nintendoworldreport.com/editorial/73863/another-record-year-the-switch-eshop-2025-in-review"],
 "eshop_rank": ["TechRadar: eShop charts now rank by revenue over 72 hours", "https://www.techradar.com/gaming/nintendo-has-made-some-much-needed-changes-to-the-switch-eshop-ahead-of-the-switch-2-launch"],
 "itch": ["PC Gamer (Nov 2026): new game pages per day on itch.io doubled", "https://www.pcgamer.com/gaming-industry/game-development/its-not-just-steam-new-game-pages-created-per-day-on-itch-io-has-doubled-in-the-last-two-months-with-ai-slop-the-likely-culprit/"],
 "mobile": ["PocketGamer.biz: Sensor Tower State of Gaming 2026, $82bn mobile in-app revenue", "https://www.pocketgamer.biz/over-95000-mobile-games-were-downloaded-every-minute-in-2025"],
 "st_pdf": ["Sensor Tower: State of Gaming 2026 (Steam premium revenue $11.7B)", "https://investgame.net/wp-content/uploads/2026/02/2026-02-26-sensor_tower__state_of_gaming_2026__en_wp.pdf"],
 "premium": ["GameDev.net: paid mobile releases up 77% in 2025 (AppMagic)", "https://gamedev.net/news/4367/"],
 "ai_form": ["PC Gamer (Jan 2026): Steam's AI disclosure covers content players consume", "https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/"],
 "ai_half": ["Dexerto (Nov 2026): 49.9% of October 2026 Steam releases disclosed AI", "https://dexerto.com/gaming/almost-half-of-all-new-steam-games-use-ai-now-3423933"],
 "gdc": ["GamingOnLinux (Nov 2026): GDC survey, 40% of developers use generative AI", "https://www.gamingonlinux.com/2026/11/gdc-november-2026-survey-shows-40-percent-of-developers-using-generative-ai/"],
 "gdc55": ["GamesRadar: GDC survey, 55% say generative AI has a negative impact", "https://www.gamesradar.com/games/more-game-devs-are-using-gen-ai-compared-to-last-year-but-survey-finds-most-still-think-it-has-a-negative-impact-on-the-industry/"],
 "clone404": ["404 Media: AI made cloning games easier than ever", "https://404media.co/ai-made-cloning-games-easier-than-ever"],
 "holmer": ["Kotaku: people are using AI to clone games before indie developers release them", "https://kotaku.com/people-are-using-ai-to-quickly-clone-games-before-the-indie-devs-can-release-them-2000716336"],
 "moon": ["Game Developer: Moonlighter developer delays public playtest over AI cloning", "https://www.gamedeveloper.com/programming/moonlighter-developer-delays-public-playtest-of-next-game-over-concerns-of-ai-cloning"],
 "htmag": ["How To Market A Game (Oct 2026): AI cloners are here, are indie devs cooked?", "https://howtomarketagame.com/2026/10/28/ai-cloners-are-here-are-indie-devs-cooked/"],
 "tetris": ["Tetris Holding, LLC v. Xio Interactive, Inc., 863 F. Supp. 2d 394 (D.N.J. 2012)", "https://docs.justia.com/cases/federal/district-courts/new-jersey/njdce/3:2009cv06115/235418/61"],
 "thaler": ["Thaler v. Perlmutter (D.C. Cir. 2025): human authorship required", "https://www.skadden.com/insights/publications/2025/03/appellate-court-affirms-human-authorship"],
 "indie": ["Earlier study: what 40 indie hits and 40 misses look like", "#indie"],
}

case = {"head": {
  "t": "What sells a game on Steam", "ctx": ["Game Psychology", "Steam data"],
  "aim": "Which Steam games reach players, and how do they differ from the games that never get ten reviews?",
  "finding": f"{P(fail)} of the {N(cohort)} games released on Steam from 2019 to 2025 never reached 10 reviews; {P(succ)} reached 500. The games that reached players were more often priced at $10 or more, available in Simplified Chinese, shown with more trailers, and shipped with Steam Cloud and achievements. A demo, Early Access or the Indie label made no measurable difference.",
  "meta": [["Listed games", N(listed)], ["Released 2019 to 2025", N(cohort)], ["Detailed sample", N(n_s)], ["Pulled", "Dec 14, 2026"], ["Source", "Steam store, SteamSpy"]]},
 "charts": charts, "sections": [
  {"h": "Problem", "parts": [
    {"p": f"Steam lists {N(listed)} games. {N(yr[2025]['n'])} came out in 2025 and {N(yr[2026]['n'])} in 2026 so far, {N(nov26)} of them in November. Steam does not publish sales, so most advice on what sells comes from a handful of well-known hits."},
    {"p": "This study counts every listed game instead: how many reach players, how many never do, and what the two groups do differently, from price and languages to the developer's history."}]},
  {"h": "Process", "parts": [{"steps": [
    f"Pulled every game in Steam's store listing on Dec 14, 2026: {N(listed)} games, each with price, release date, review summary, platforms and top 7 user tags",
    f"Kept the {N(cohort)} released from Jan 1, 2019 to Dec 14, 2025, so every game had at least a year on sale",
    f"Drew a 2% random sample ({N(n_s)} games) and read each store page, Steam Deck status, SteamSpy totals and the developer's other games",
    "Counted 500+ reviews as reaching players and under 10 as not; Steam shows no review score below 10",
    "Compared rates with 95% intervals, then fit a regression and two prediction models"]}]},
  {"h": "Outcomes", "parts": [
    {"chart": "years"},
    {"p": f"The share that never reached 10 reviews rose from {P(fy(2019))} of 2019 releases to {P(fy(2025))} of 2025 releases, while releases almost tripled ({N(yr[2019]['n'])} to {N(yr[2025]['n'])}). Newer games have had less time on sale, so part of that rise is time."},
    {"chart": "revenue"},
    {"p": f"Revenue is more concentrated still. Estimated from reviews (about 30 sales per review) and list price, the top 1% of paid games in the sample ({rev['top1_k']} games) took {P(rev['top1'])} of revenue and the top 10% took {P(rev['top10'])}. The bottom half took {rev['bottom50']:.2f}%. The median paid game grossed about ${N(rev['median'])}, and {P(rev['under1k'])} grossed under $1,000."}]},
  {"h": "Factors", "parts": [
    {"p": "Traits travel together: games with Simplified Chinese also tend to cost more and show more trailers. The regression below holds them equal."},
    {"chart": "factors"},
    {"chart": "model"},
    {"p": f"With year and genre held equal (paid games, n = {N(S['ols']['n'])}, R² = {S['ols']['r2']}), Simplified Chinese went with {xt('zh')} the reviews, an outside publisher {xt('publisher')}, achievements {xt('achievements')}, Steam Cloud {xt('cloud')}, 2+ trailers {xt('trailers2')} and each doubling of price {xt('l2price')}. A demo ({xo('demo')}), Early Access ({xo('early_access')}), the Indie label ({xo('indie')}) and an AI disclosure ({xo('ai')}) showed no clear effect."},
    {"note": "These are associations, not causes: publishers sign games they expect to sell, and games that sell add languages and features after launch."}]},
  {"h": "Price", "parts": [
    {"chart": "price"},
    {"p": f"Half of the paid games released from 2019 to 2025 cost ${C['price_median_paid']:.2f} or less. Under $5, {P(C['price_lt5_fail']['pct'])} never reached 10 reviews and {P(C['price_lt5']['pct'])} reached 500. At $20 to $39.99, {P(price['$20 to $39.99']['pct'])} reached 500. Price also stands in for scope: a $3 game is usually a small one."}]},
  {"h": "Positioning", "parts": [
    {"chart": "tags"},
    {"p": f"Across {len(tags)} user tags with 400+ games each, the share reaching 500 reviews runs from {P(lowest['pct'])} ({lowest['tag']}) to {P(highest['pct'])} ({highest['tag']}). Multiplayer, co-op, open world and building tags sit near the top. Arcade, platformer and puzzle tags, which hold thousands of games each, sit near the bottom: {N(tg['Arcade']['n'])} arcade games reached 500 reviews {P(tg['Arcade']['pct'])} of the time."},
    {"note": "Adult-content tags are left out of the chart and table."}]},
  {"h": "Experience", "parts": [
    {"chart": "dev"},
    {"p": f"{P(S['dev_first_share'])} of sampled games were their developer's first on Steam. First games reached 500 reviews {P(first['pct'])} of the time; games from developers with 1 to 19 earlier releases, {P(mid_pct)}. Developers with 20+ releases stall under 10 reviews as often as first-timers ({P(devb['20+ earlier']['fail']['pct'])}), which fits studios that release many small games. Held equal, earlier games went with {xt('prior')} the reviews (p {pv('prior')})."},
    {"p": f"Across all {N(cohort)} games, those with no developer or publisher page on Steam reached 500 reviews {P(crt['No creator page']['pct'])} of the time; those whose page lists 20+ games, {P(crt['20+']['pct'])}."}]},
  {"h": "Quality", "parts": [
    {"chart": "score"},
    {"p": f"Among games with 50+ reviews, those 90% positive or higher reached 500 reviews {P(sc['90%+']['pct'])} of the time and {P(sc['90%+']['big']['pct'])} reached 5,000; under 70% positive, {P(sc['Under 70%']['pct'])} and {P(sc['Under 70%']['big']['pct'])}. Score and review count correlate weakly (ρ = {C['score_rho']['rho']:.2f} across {N(C['score_rho']['n'])} games)."}]},
  {"h": "Timing", "parts": [
    {"chart": "weekday"},
    {"p": f"Games released Tuesday to Thursday reached 500 reviews {P(100*mid_k/mid_n)} of the time; Saturday and Sunday releases, {P(100*we_k/we_n)}. Weekend releases are cheaper and less often from studios with a Steam page, so the day partly stands in for who is releasing. Release month mattered less: {P(min(mo))} to {P(max(mo))}."}]},
  {"h": "AI", "parts": [
    {"chart": "ai_year"},
    {"p": f"Steam asks developers to disclose generative AI content that players see or hear. In the sample, {P(ai24)} of 2024 releases and {P(ai25)} of 2025 releases carry a disclosure. Among 2024 and 2025 releases, games with one never reached 10 reviews {P(air['fail_with']['pct'])} of the time, against {P(air['fail_without']['pct'])} without; {P(air['with']['pct'])} and {P(air['without']['pct'])} reached 500. Held equal, the effect is not clear ({xo('ai')}, 95% CI {X(ols['ai']['lo'])} to {X(ols['ai']['hi'])})."}]},
  {"h": "Prediction", "parts": [
    {"p": f"A logistic regression on store-page features alone (no reviews, sales or Steam Deck status) ranks games with an AUC of {ml['auc_lr']:.2f} in 5-fold cross-validation. Trained on 2019 to 2023 releases and tested on 2024 and 2025, it scores {ml['time_auc_lr']:.2f}, and its top 10% of picks reached 500 reviews {P(ml['time_top_lr'])} of the time against {P(ml['time_base'])} overall."},
    {"chart": "importance"}]},
  {"h": "Applications", "parts": [{"items": [
    ["Indie studios", "Most measures here are set during development: price and scope, languages, trailers and screenshots, Steam Cloud, achievements and controller support. Each can be checked against the games a project will sit next to on Steam before launch."],
    ["Larger studios", "Studios with a track record already clear most of these bars. For them the data shows where Steam is crowded (arcade, platformer and puzzle tags) and how much of the revenue sits with a few games."],
    ["Publishers", "A model built only from store-page features ranks 2024 and 2025 releases well above chance, which makes it a way to screen pitches alongside a team's own judgment."]]}]},
  {"h": "Limitations", "parts": [
    {"p": "Steam does not publish sales. Reviews stand in for them at roughly 30 sales per review; the ratio varies by genre, price and year."},
    {"p": "The listing holds only games still for sale. Delisted games are missing, which flatters older years."},
    {"p": "Store pages are read as they are today. Prices, languages, trailers and features change after launch, and games that sell add more of them, so some of these links run both ways."},
    {"p": f"Search rows show an English-only review count for some games reviewed mostly in other languages. Checked against SteamSpy on the sample, the census places {P(S['check']['succ_agree'])} of games on the same side of 500 reviews."},
    {"p": "Steam Deck status is set by Valve, which tests popular games first, so it is left out of the models. Wishlists, followers and marketing spend are not public and are not in the data."}]},
  {"h": "Next", "parts": [{"items": [
    ["Pre-launch score", "Score games before they release from their store pages, then check the score against their first month, with a time split like the one above."],
    ["Hype to sales", "Track followers, wishlists and trailer views weekly before launch and model first-month reviews from them as a time series."],
    ["Store-page vision", "Image models on capsule art and screenshots, with text models on the description, to measure what a shopper perceives in the first few seconds."]]}]},
  {"h": "Method", "parts": [
    {"p": f"Census: every row of Steam's store search for Games, sorted by release date, 100 rows per request, pulled Dec 14, 2026 ({N(listed)} games). Rows without a review summary have fewer than 10 reviews. Prices are current list prices."},
    {"p": f"Sample: games from the 2019 to 2025 frame whose app ID falls in the lowest 2% of an MD5 hash, {N(drawn)} drawn and {N(n_s)} usable. Store pages were read for languages, Steam features, controller support, trailers, screenshots, demo, developer, publisher and the AI disclosure; on the {N(api_n)} games also checked against Steam's API, fields matched 94% to 100% of the time. Reviews are the larger of the page's count and SteamSpy's all-language total. Each developer's earlier games come from Steam's search by developer name."},
    {"p": "Rates use Wilson 95% intervals. The regression is ordinary least squares on log reviews with robust (HC3) errors; the prediction models are scikit-learn logistic regression and gradient boosting. Analysis built with Claude."},
    {"links": [["Download the sample (CSV)", CSV_URL], ["Read the blog post", POST_URL], ["Earlier study: 40 hits and 40 misses", "#indie"]]}]},
  {"h": "Sources", "parts": [{"sources": [SRC[k] for k in ("steam", "spy", "gol19k", "kotaku26", "ai_form", "ai_half")]}]}
]}

# ---------------- blog post ----------------
b = {k: band[k] for k in band}
r100 = [round(b["Under 10"]["pct"]), round(b["10 to 49"]["pct"]), round(b["50 to 499"]["pct"])]
r100.append(100 - sum(r100))
post = {"head": {
  "t": "What sells an indie game on Steam: 10 measures", "ctx": ["Game Psychology", "Data essay"],
  "lede": f"I pulled every game listed on Steam on December 14, 2026: {N(listed)} of them. Of the {N(cohort)} released from 2019 to 2025, {P(fail)} never reached 10 reviews. Below are 10 measures a studio can track while a game is still in development, each drawn from how the games that reached players differ from the ones that didn't. All of them can be tracked with a spreadsheet and Steam's public store pages, with or without AI tools.",
  "meta": [["Published", "Dec 14, 2026"], ["Data", f"{N(listed)} Steam games"], ["Read", "9 min"]]},
 "charts": {k: charts[k] for k in ("volume", "ten", "ai_year")}, "sections": [
  {"h": "Odds", "parts": [
    {"p": f"Out of every 100 games released on Steam from 2019 to 2025, {r100[0]} never reached 10 reviews, {r100[1]} reached 10 to 49, {r100[2]} reached 50 to 499, and {r100[3]} reached 500 or more. A review stands in for roughly 30 sales, so 500 reviews is about 15,000 copies."},
    {"chart": "volume"},
    {"p": f"The field keeps growing: {N(yr[2025]['n'])} games still listed came out in 2025, and {N(yr[2026]['n'])} in 2026 so far, {N(nov26)} of them in November alone. Steam's October 2026 Next Fest listed 7,164 demos. {P(fy(2025))} of 2025's releases have not reached 10 reviews."},
    {"p": f"Revenue is more concentrated than reviews. In a random sample of {N(rev['n'])} paid games, the top 1% took {P(rev['top1'])} of estimated revenue and the bottom half took {rev['bottom50']:.2f}%."}]},
  {"h": "Measures", "parts": [
    {"items": [
      ["Price", f"Paid games under $5 reached 500 reviews {P(C['price_lt5']['pct'])} of the time, and {P(C['price_lt5_fail']['pct'])} never reached 10. At $10 or more, {P(C['price_ge10']['pct'])} reached 500; at $20 to $39.99, {P(price['$20 to $39.99']['pct'])}. Half of the paid games released from 2019 to 2025 cost ${C['price_median_paid']:.2f} or less.", "Price against the median of the 20 closest games by tag."],
      ["Simplified Chinese", f"Games with Simplified Chinese reached 500 reviews {P(f['Simplified Chinese']['with']['pct'])} of the time, against {P(f['Simplified Chinese']['without']['pct'])} without. With price, genre and features held equal, it went with {xt('zh')} the reviews, the largest single effect in the model.", "Languages supported by the 20 closest games by tag."],
      ["Languages", f"One-language games reached 500 reviews {P(ly['1']['pct'])} of the time, and {P(ly['1']['fail']['pct'])} never reached 10; games in 5 to 9 languages reached 500 {P(ly['5 to 9']['pct'])} of the time. Most of this runs through Chinese: once it is held equal, each doubling of languages adds little ({xo('l2lang')}).", "Languages with full interface and subtitles, not only a translated store page."],
      ["Trailers and screenshots", f"Games with 2+ trailers reached 500 reviews {P(f['2+ trailers']['with']['pct'])} of the time, against {P(f['2+ trailers']['without']['pct'])} with 0 or 1; with 3 or more, {P(trl['3+']['pct'])}. Each doubling of screenshots went with {xt('l2shots')} the reviews.", "Trailers and screenshots against the 20 closest games by tag."],
      ["Steam features", f"Games with Steam Cloud reached 500 reviews {P(f['Steam Cloud']['with']['pct'])} of the time, against {P(f['Steam Cloud']['without']['pct'])} without; with achievements, {P(f['Achievements']['with']['pct'])} against {P(f['Achievements']['without']['pct'])}. Held equal, they went with {xt('cloud')} and {xt('achievements')} the reviews. Both mark a finished game as much as they cause sales.", "Cloud saves and achievements in the launch build."],
      ["Controller support", f"Games with full controller support reached 500 reviews {P(f['Full controller support']['with']['pct'])} of the time, against {P(f['Full controller support']['without']['pct'])} without. Held equal, the effect is smaller and less certain ({xo('full_controller')}, p {pv('full_controller')}).", "Every menu working on a gamepad."],
      ["Tags", f"Across {len(tags)} user tags with 400+ games, the share reaching 500 reviews runs from {P(lowest['pct'])} ({lowest['tag']}) to {P(highest['pct'])} ({highest['tag']}). Open World ({P(tg['Open World']['pct'])}) and Colony Sim ({P(tg['Colony Sim']['pct'])}) sit near the top; 2D Platformer ({P(tg['2D Platformer']['pct'])} of {N(tg['2D Platformer']['n'])} games) and Arcade ({P(tg['Arcade']['pct'])} of {N(tg['Arcade']['n'])}) near the bottom. Multiplayer and co-op tags rank high, though in the sample model the effect fades once price and features are held equal ({xo('mpcoop')}).", "The success rate of the tags a game will carry, before the design is locked."],
      ["Review score", f"Among games with 50+ reviews, those 90% positive or higher reached 500 reviews {P(sc['90%+']['pct'])} of the time; under 70%, {P(sc['Under 70%']['pct'])}. Score and reach correlate weakly (ρ = {C['score_rho']['rho']:.2f}). Steam shows a score once a game has 10 reviews, so the first players set it.", "Playtest sentiment and crash reports before launch."],
      ["Release day", f"Games released Tuesday to Thursday reached 500 reviews {P(100*mid_k/mid_n)} of the time; on Saturday or Sunday, {P(100*we_k/we_n)}. Weekend releases are cheaper and less often from studios with a Steam page, so the day partly stands in for who is releasing. Month mattered less ({P(min(mo))} to {P(max(mo))}).", "The release day and the other games launching that week."],
      ["Track record", f"{P(S['dev_first_share'])} of games were their developer's first on Steam; those reached 500 reviews {P(first['pct'])} of the time, against {P(mid_pct)} for developers with 1 to 19 earlier games. An outside publisher went with {xt('publisher')} the reviews, other factors equal, though publishers choose games they expect to sell.", "What each release teaches about the next one."]]},
    {"chart": "ten"},
    {"p": f"Also measured, with no clear effect once the others were held equal: a demo ({xo('demo')}), Early Access ({xo('early_access')}), the Indie label ({xo('indie')}) and a Mac or Linux build ({xo('maclin')})."},
    {"links": [["Full analysis", CASE_URL]]}]},
  {"h": "Platforms", "parts": [
    {"p": f"This data is from Steam, where paid games earned $11.7 billion in 2025. Other stores trade reach, fees and crowding differently:"},
    {"items": [
      ["Epic Games Store", "No store fee on a game's first $1 million a year since June 2025, then 12%. More than 6,000 games; players spent $400 million on third-party games there in 2025, up 57%."],
      ["Nintendo eShop", "3,057 releases in North America across Switch and Switch 2 in 2025. The charts now rank games by revenue over 72 hours, which moves very cheap games down."],
      ["itch.io", "New game pages per day doubled, from about 3,000 in August 2026 to over 6,000 by the end of October, while downloads and purchases did not."],
      ["Mobile", "Games made $82 billion from in-app purchases in 2025, almost all of it free to play. Paid mobile releases rose 77% in 2025, to just under 750."]]},
    {"note": "These figures come from each store or from industry trackers, not from this study's data."}]},
  {"h": "AI", "parts": [
    {"p": f"Steam asks developers to disclose generative AI content that players see or hear; since January 2026, coding tools do not count. In the sample, {P(ai24)} of 2024 releases and {P(ai25)} of 2025 releases carry a disclosure. An independent count of 63,600 releases found 49.9% in October 2026."},
    {"chart": "ai_year"},
    {"p": f"Among 2024 and 2025 releases, games with a disclosure never reached 10 reviews {P(air['fail_with']['pct'])} of the time, against {P(air['fail_without']['pct'])} without, and reached 500 at about the same rate ({P(air['with']['pct'])} and {P(air['without']['pct'])}). Developers are split: in GDC's November 2026 survey, 40% use generative AI at work and 55% say it is hurting the industry."},
    {"p": "The newer risk is copying. In March 2026, Freya Holmér posted a 50-second video of a prototype and counted up to four AI-made versions in mobile stores within days. Digital Sun, the studio behind Moonlighter, scaled back a public playtest over the same concern. Practices studios use:"},
    {"items": [
      ["Keyed playtests", "Steam Playtest and key-based builds limit who can download a build. A public demo reaches more players but hands out the files."],
      ["Media instead of builds", "Video, GIFs and screenshots show a game without giving away code or assets that can be decompiled."],
      ["Private source and art", "No public repositories or asset folders before launch; press builds carry a watermark or a build per key."],
      ["Dated records", "Commits, art files and builds with dates show who made what first if a copy appears."],
      ["What copyright covers", "Code, art, music and text, but not mechanics or ideas (Tetris Holding v. Xio, 2012), and only the human-made parts of AI-assisted work (Thaler v. Perlmutter, 2025)."],
      ["Takedowns", "Steam, the App Store and Google Play accept copyright complaints against copies that reuse a game's code, art or name."]]},
    {"p": f"There is a case against hiding. Chris Zukowski, who writes How To Market A Game, argues that demos are still the best way to raise a game's visibility and that cloners target a narrow set of games: ideas that have already gone viral, with generic art. In this sample, games with a demo reached 500 reviews {P(f['Demo']['with']['pct'])} of the time, against {P(f['Demo']['without']['pct'])} without, and never reached 10 {P(f['Demo']['fail_with']['pct'])} of the time, against {P(f['Demo']['fail_without']['pct'])}."},
    {"note": "This is not legal advice. An IP attorney can say what applies to a specific game."}]},
  {"h": "Method", "parts": [
    {"p": f"Census: all {N(listed)} games in Steam's store search on Dec 14, 2026, with review summary, price, release date, platforms and top tags. Sample: a 2% random draw ({N(n_s)} games) of the {N(cohort)} released from 2019 to 2025, with store pages, Steam Deck status, SteamSpy totals and each developer's other games. Rates carry 95% intervals; effects come from a regression on log reviews with year and genre held equal. Analysis built with Claude."},
    {"links": [["Full analysis", CASE_URL], ["Download the sample (CSV)", CSV_URL]]}]},
  {"h": "Sources", "parts": [{"sources": [SRC[k] for k in ("steam", "spy", "gol19k", "kotaku26", "nextfest", "st_pdf", "epic_fee", "epic_yir", "eshop", "eshop_rank", "itch", "mobile", "premium", "ai_form", "ai_half", "gdc", "gdc55", "clone404", "holmer", "moon", "htmag", "tetris", "thaler")]}]}
]}

def curly(o):
    if isinstance(o, str):
        return o if o.startswith(("http", "#", "media/")) else o.replace("'", "\u2019")
    if isinstance(o, list): return [curly(x) for x in o]
    if isinstance(o, dict): return {k: curly(v) for k, v in o.items()}
    return o
case, post = curly(case), curly(post)
import os
os.makedirs(f"{R}/media/sells", exist_ok=True); os.makedirs(f"{R}/media/blog", exist_ok=True)
json.dump(case, open(f"{R}/media/sells/case.json", "w"), ensure_ascii=False, separators=(",", ":"))
json.dump(post, open(f"{R}/media/blog/what-sells-an-indie-game.json", "w"), ensure_ascii=False, separators=(",", ":"))
cols = ["appid", "name", "store_url", "date", "price", "is_free", "reviews", "pos_share", "n_langs", "zh", "n_movies", "n_screens", "cloud", "achievements",
        "full_controller", "multi", "coop", "demo", "early_access", "indie", "publisher", "ai", "deck", "dev_name", "dev_prior", "mac", "linux", "tags"]
out = smp[cols].copy(); out["pos_share"] = out["pos_share"].round(3); out["tags"] = out["tags"].fillna("").map(lambda t: ";".join(t.split(";")[:8]))
out.to_csv(f"{R}/media/sells/steam-sample.csv", index=False, quoting=csv.QUOTE_MINIMAL)
print("wrote case.json", os.path.getsize(f"{R}/media/sells/case.json"), "post", os.path.getsize(f"{R}/media/blog/what-sells-an-indie-game.json"), "csv", os.path.getsize(f"{R}/media/sells/steam-sample.csv"))
