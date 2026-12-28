"""Build media/tga/case.json (the #tga page) from media/tga/uploads.csv.
Every number on the page is computed here from the CSV; nothing is typed by hand.
Run: python3 design/notes/tga-study/build_site.py  (from the repo root)"""
import csv, json, math, os, random, statistics as st
from scipy import stats

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
SRC = os.path.join(ROOT, "media", "tga", "uploads.csv")
OUT = os.path.join(ROOT, "media", "tga", "case.json")

rows = list(csv.DictReader(open(SRC, encoding="utf-8")))
num = lambda v: float(v) if v not in ("", None) else None
for r in rows:
    for k in ("length_s", "views_dec11", "views_dec14", "views_dec15", "likes_dec15", "comments_dec15", "comments_rounded", "replay_peak_s"):
        r[k] = num(r[k])

n_uploads = len(rows)
n_reveals = len({r["reveal"] for r in rows})
full = [r for r in rows if r["views_dec14"] and r["views_dec15"]]
n_full = len(full)
missing = [r for r in rows if not (r["views_dec14"] and r["views_dec15"])]

def n0(v): return f"{round(v):,}"
def pc(v, d=0): return f"{v*100:.{d}f}%"
def cr(v): return f"{v:.2f}".replace("0.", ".", 1)
def mshort(v): return f"{v/1e6:.1f}M" if v >= 1e6 else f"{round(v/1e3):,}K"
def med(xs): return st.median(xs)
def boot_med(xs, reps=4000, seed=7):
    rnd = random.Random(seed); n = len(xs); ms = sorted(med([xs[rnd.randrange(n)] for _ in range(n)]) for _ in range(reps))
    return ms[int(.025 * reps)], ms[int(.975 * reps) - 1]
def short(s): return s.split(" (")[0]

# ---------- views: day one against Dec 15 ----------
lx = [math.log10(r["views_dec11"]) for r in full]
ly = [math.log10(r["views_dec15"]) for r in full]
fit = stats.linregress(lx, ly)
r_log = stats.pearsonr(lx, ly)[0]
for r, x, y in zip(full, lx, ly):
    r["res"] = y - (fit.intercept + fit.slope * x)
    r["growth"] = r["views_dec15"] / r["views_dec11"] - 1
CUT = math.log10(1.6)  # ended above 1.6x the views Dec 11 predicts
ahead = sorted([r for r in full if r["res"] > CUT], key=lambda r: -r["res"])
per_day_early = med([(r["views_dec14"] / r["views_dec11"]) ** (1 / 3) - 1 for r in full])
per_day_late = med([r["views_dec15"] / r["views_dec14"] - 1 for r in full])

# ---------- reveals ----------
rev = {}
for r in full:
    d = rev.setdefault(r["reveal"], {"n": 0, "v11": 0, "v14": 0, "v15": 0, "kind": r["kind"]})
    d["n"] += 1; d["v11"] += r["views_dec11"]; d["v14"] += r["views_dec14"]; d["v15"] += r["views_dec15"]
rv = sorted(rev.items(), key=lambda kv: -kv[1]["v15"])
tot15 = sum(d["v15"] for _, d in rv)
rho_rev = stats.spearmanr([d["v11"] for _, d in rv], [d["v15"] for _, d in rv])[0]
top10_share = sum(d["v15"] for _, d in rv[:10]) / tot15
top = rv[0]

# ---------- channels ----------
CH = ["IGN", "The Game Awards", "GameSpot"]
by = {c: [r for r in full if r["channel"] == c] for c in CH}
share = {c: sum(r["views_dec15"] for r in by[c]) / tot15 for c in CH}
gmed = {c: med([r["growth"] for r in by[c]]) for c in CH}
gci = {c: boot_med([r["growth"] for r in by[c]]) for c in CH}
pairs = []
for name in rev:
    a = [r for r in by["IGN"] if r["reveal"] == name]; b = [r for r in by["The Game Awards"] if r["reveal"] == name]
    if len(a) == 1 and len(b) == 1: pairs.append((a[0]["growth"], b[0]["growth"]))
w_p = stats.wilcoxon([a for a, _ in pairs], [b for _, b in pairs]).pvalue
pair_rho = stats.spearmanr([a for a, _ in pairs], [b for _, b in pairs])[0]

# ---------- likes ----------
for r in full: r["lr"] = r["likes_dec15"] / r["views_dec15"] * 1000
lr_all = med([r["lr"] for r in full])
lmed = {c: med([r["lr"] for r in by[c]]) for c in CH}
lci = {c: boot_med([r["lr"] for r in by[c]]) for c in CH}
rho_lr = stats.spearmanr([r["lr"] for r in full], [r["res"] for r in full])
rho_lr_tga = stats.spearmanr([r["lr"] for r in by["The Game Awards"]], [r["res"] for r in by["The Game Awards"]])
lowest = min(full, key=lambda r: r["lr"])
biggest = max(full, key=lambda r: r["res"])
assert lowest is biggest, "page copy assumes the biggest jump has the lowest like rate"
cf = biggest
cf_rank = sorted(full, key=lambda r: r["lr"]).index(cf) + 1
second_low = sorted(full, key=lambda r: r["lr"])[1]

# ---------- replays ----------
rp = [r for r in full if r["replay_peak_s"] is not None]
pos = [min(r["replay_peak_s"] / r["length_s"], 0.999) for r in rp]
bins = [0] * 10
for p in pos: bins[int(p * 10)] += 1
late = sum(1 for p in pos if p >= 0.7)
pos_med = med(pos)

no_off = sorted({r["reveal"] for r in rows} - {r["reveal"] for r in rows if r["channel"] == "The Game Awards"})

# ---------- page ----------
def tip_up(r): return f'{r["reveal"]} · {r["channel"]}: {n0(r["views_dec11"])} views on Dec 11, {n0(r["views_dec15"])} on Dec 15 ({"+" if r["growth"]>=0 else ""}{pc(r["growth"])})'
charts = {}
charts["reveals"] = {"type": "bars", "title": "Views by Dec 15, top 12 reveals, all tracked uploads", "f": "m", "tf": "m", "max": math.ceil(top[1]["v15"] / 2e6) * 2e6, "lw": 230, "sub": True, "nt": 4,
    "rows": [{"label": short(k), "sub": f'{d["n"]} upload{"s" if d["n"]>1 else ""} · +{pc(d["v15"]/d["v11"]-1)} since Dec 11', "v": d["v15"], "cls": "v-pos",
              "tip": f'{k}: {n0(d["v15"])} views on Dec 15 across {d["n"]} upload{"s" if d["n"]>1 else ""}, {n0(d["v11"])} on Dec 11'} for i, (k, d) in enumerate(rv[:12])],
    "table": {"cap": f"All {len(rv)} reveals, views summed across tracked uploads", "cols": ["Reveal", "Kind", "Uploads", "Dec 11", "Dec 14", "Dec 15"], "num": [2, 3, 4, 5],
              "rows": [[k, d["kind"], str(d["n"]), n0(d["v11"]), n0(d["v14"]), n0(d["v15"])] for k, d in rv]}}
lo_t, hi_t = 1e4, 1e7
charts["views"] = {"type": "scatter", "title": "Views on Dec 11 against Dec 15, one dot per upload", "x": {"label": "Dec 11, 12 to 18 hours after upload", "log": True, "min": lo_t, "max": hi_t, "ticks": [1e4, 1e5, 1e6, 1e7], "f": "k"},
    "y": {"label": "Dec 15", "log": True, "min": lo_t, "max": hi_t, "ticks": [1e4, 1e5, 1e6, 1e7], "f": "k"},
    "fit": {"a": fit.intercept, "b": fit.slope, "label": "Predicted from Dec 11"}, "hotLabel": f"{len(ahead)} uploads above 1.6× their prediction",
    "pts": [{"x": r["views_dec11"], "y": r["views_dec15"], "tip": tip_up(r), "hot": r["res"] > CUT, "label": f'{short(r["reveal"]).split(":")[0]} · {"Official" if r["channel"]=="The Game Awards" else r["channel"]}' if r["res"] > CUT else None,
             "rank": ahead.index(r) if r["res"] > CUT else None} for r in sorted(full, key=lambda r: r["res"])],
    "table": {"cap": f"{n_full} trailer uploads with all three counts", "cols": ["Reveal", "Channel", "Dec 11", "Dec 14", "Dec 15", "Above prediction"], "num": [2, 3, 4, 5],
              "rows": [[r["reveal"], r["channel"], n0(r["views_dec11"]), n0(r["views_dec14"]), n0(r["views_dec15"]), f'×{10**r["res"]:.2f}'] for r in sorted(full, key=lambda r: -r["res"])]}}
charts["share"] = {"type": "share", "title": "Share of Dec 15 views by channel", "segs": [
    {"v": share[c] * 100, "cls": ["v-pos", "v-pos t", "dp-ns"][i], "big": pc(share[c]), "label": f'{c}, {len(by[c])} uploads', "tip": f'{c}: {pc(share[c],1)} of {n0(tot15)} views across {len(by[c])} uploads'} for i, c in enumerate(CH)]}
gmax = math.ceil(max(gci[c][1] for c in CH) * 5) / 5
charts["growth"] = {"type": "bars", "title": "Median growth from Dec 11 to Dec 15, with 95% interval", "f": "pct0", "tf": "pct0", "max": gmax * 100, "lw": 170, "sub": True, "nt": 4,
    "rows": [{"label": c, "sub": f"{len(by[c])} uploads", "v": gmed[c] * 100, "lo": gci[c][0] * 100, "hi": gci[c][1] * 100, "cls": "v-pos" if c == "IGN" else "v-pos t",
              "tip": f'{c}: median +{pc(gmed[c])} from Dec 11 to Dec 15 (95% interval {pc(gci[c][0])} to {pc(gci[c][1])}, {len(by[c])} uploads)'} for c in CH]}
lmax = math.ceil(max(max(lci[c][1] for c in CH), cf["lr"]) / 5) * 5
charts["likes"] = {"type": "bars", "title": "Likes per 1,000 views on Dec 15", "f": "n1", "tf": "n", "max": lmax, "lw": 170, "sub": True, "nt": 4,
    "rows": [{"label": c, "sub": f"median of {len(by[c])} uploads", "v": lmed[c], "lo": lci[c][0], "hi": lci[c][1], "cls": "v-pos t",
              "tip": f'{c}: median {lmed[c]:.1f} likes per 1,000 views (95% interval {lci[c][0]:.1f} to {lci[c][1]:.1f}, {len(by[c])} uploads)'} for c in sorted(CH, key=lambda c: -lmed[c])]
    + [{"label": f'{short(cf["reveal"])} · {cf["channel"]}', "sub": "1 upload, largest jump", "v": cf["lr"], "cls": "v-neg",
        "tip": f'{cf["reveal"]} · {cf["channel"]}: {n0(cf["likes_dec15"])} likes on {n0(cf["views_dec15"])} views, {cf["lr"]:.1f} per 1,000'}],
    "table": {"cap": f"{n_full} trailer uploads, Dec 15", "cols": ["Reveal", "Channel", "Views", "Likes", "Likes per 1,000", "Comments"], "num": [2, 3, 4, 5],
              "rows": [[r["reveal"], r["channel"], n0(r["views_dec15"]), n0(r["likes_dec15"]), f'{r["lr"]:.1f}', n0(r["comments_dec15"]) + ("*" if r["comments_rounded"] else "")] for r in sorted(full, key=lambda r: r["lr"])]}}
charts["replays"] = {"type": "cols", "title": "Where the most replayed moment falls, by tenth of the trailer", "f": "n", "max": math.ceil(max(bins) / 4) * 4,
    "rows": [{"label": f"{i*10}–{i*10+10}%", "v": b, "show": True, "cls": "v-pos" if i >= 7 else "v-pos t", "tip": f"{b} of {len(rp)} uploads peak between {i*10}% and {i*10+10}% of the trailer"} for i, b in enumerate(bins)],
    "table": {"cap": f"{len(rp)} uploads with a replay heatmap", "cols": ["Reveal", "Channel", "Length (s)", "Peak at (s)", "Share of length"], "num": [2, 3, 4],
              "rows": [[r["reveal"], r["channel"], str(int(r["length_s"])), f'{r["replay_peak_s"]:.1f}', pc(min(r["replay_peak_s"] / r["length_s"], 1))] for r in sorted(rp, key=lambda r: r["replay_peak_s"] / r["length_s"])]}}

title = f"What {n_reveals} Game Awards trailers did on YouTube"
head = {"t": title, "ctx": ["Game Psychology", "YouTube data"],
    "aim": "Does the room’s reaction to a reveal predict how much it is watched, liked and discussed online in the week after?",
    "finding": f"Day-one views set the order: views on Dec 15 track views 12 to 18 hours after upload at r = {cr(r_log)}, and growth slowed from a median {pc(per_day_early,1)} a day to {pc(per_day_late,1)} by the fifth day. The largest jump, {short(cf['reveal'])} on {cf['channel']} (+{pc(cf['growth'])}), drew the fewest likes per view of all {n_full} uploads.",
    "meta": [["Reveals", str(n_reveals)], ["Uploads", str(n_uploads)], ["Snapshots", "Dec 11, 14, 15"], ["Source", "YouTube"]]}
sections = [
 {"h": "Problem", "parts": [
   {"p": "The Game Awards shows dozens of new trailers in one night, in front of a live audience. Studios and fans read the room’s cheer as a sign of interest, and read YouTube views the same way."},
   {"p": "View counts mix attention with ad spend and channel size. This study tracks every trailer upload across three channels to separate early size, later growth, and signs of real interest."}]},
 {"h": "Process", "parts": [{"steps": [
   f"Listed every trailer upload on The Game Awards, IGN and GameSpot channels: {n_uploads} uploads of {n_reveals} reveals",
   "Counted views 12 to 18 hours after upload (Dec 11), then on Dec 14 and Dec 15",
   "Added likes, comments and YouTube’s replay heatmap on Dec 15",
   "Fit Dec 15 views against Dec 11 views; growth above the line counts as traction",
   "Compared growth and likes by channel"]}]},
 {"h": "Reveals", "parts": [{"chart": "reveals"},
   {"p": f"{top[0]} drew {pc(top[1]['v15']/tot15)} of all {n0(tot15)} tracked views. The top 10 reveals drew {pc(top10_share)}; the other {len(rv)-10} shared the rest."}]},
 {"h": "Views", "parts": [{"chart": "views"},
   {"p": f"Uploads kept their day-one order: r = {cr(r_log)} on a log scale, and the reveal ranking held at Spearman {cr(rho_rev)}. Growth slowed from a median {pc(per_day_early,1)} a day over Dec 11 to 14 to {pc(per_day_late,1)} on Dec 15."},
   {"p": f"{len(ahead)} uploads ended more than 1.6 times above what their Dec 11 count predicts. {sum(1 for r in ahead if r['channel']=='IGN')} of them are IGN uploads."}]},
 {"h": "Channels", "parts": [{"chart": "share"}, {"chart": "growth"},
   {"p": f"IGN carried {pc(share['IGN'])} of the views. Across the {len(pairs)} reveals on both IGN and the official channel, the IGN upload grew more (Wilcoxon p {'< .001' if w_p < .001 else '= ' + f'{w_p:.3f}'.replace('0.', '.')}), and the two growth rates barely agree (Spearman {cr(pair_rho)}). Growth reflects the channel as much as the game."}]},
 {"h": "Likes", "parts": [{"chart": "likes"},
   {"p": f"IGN viewers liked less: a median {lmed['IGN']:.1f} likes per 1,000 views, against {lmed['The Game Awards']:.1f} on the official channel and {lmed['GameSpot']:.1f} on GameSpot."},
   {"p": f"Across all {n_full} uploads, likes per view did not track growth above the line (Spearman {cr(rho_lr.statistic)}). On the official channel they did (Spearman {cr(rho_lr_tga.statistic)}, p = {f'{rho_lr_tga.pvalue:.3f}'.lstrip('0')}): uploads that kept growing there were also liked more."},
   {"p": f"{short(cf['reveal'])} on {cf['channel']} is the exception: the largest jump, from {n0(cf['views_dec11'])} to {n0(cf['views_dec15'])} views, with the lowest like rate of all {n_full} uploads. Ad views count in a video’s public view count, so bought views would look like this. The counts alone cannot prove it."}]},
 {"h": "Replays", "parts": [{"chart": "replays"},
   {"p": f"{len(rp)} uploads had a replay heatmap on Dec 15. In {late} of them the most replayed moment sits in the last 30% of the trailer; the median peak falls {pc(pos_med)} of the way through."}]},
 {"h": "Limitations", "parts": [
   {"p": "Publishers’ own channels, reposts, Twitch, X and TikTok are not counted, so totals undercount every reveal."},
   {"p": f"{len(no_off)} of the {n_reveals} reveals have no upload on the official channel; {sum(1 for v in no_off if {x['channel'] for x in rows if x['reveal']==v}=={'IGN'})} of those rely on IGN alone."},
   {"p": f"Snapshots are three points in five days. Like rates were taken once, on Dec 15. " + "; ".join(f"{m['reveal']} on {m['channel']}" for m in missing) + " could not be reached after Dec 11."}]},
 {"h": "Next", "parts": [{"items": [
   ["Room", "Measure the cheer in the seconds after each trailer ends, against the quiet before it, from the broadcast audio."],
   ["Week", "Count views again on Dec 17, seven days after the show."],
   ["Talk", "Count Reddit posts, scores and comments per reveal before Reddit’s public API closes in March 2027."],
   ["Model", "Test whether cheer predicts day-one views beyond franchise size, and growth beyond day-one views."]]}]},
 {"h": "Method", "parts": [
   {"p": "Dec 11 and Dec 14 view counts come from the TGA 2026 trailer views sheet, taken about 10:18 AM and 10:21 AM Pacific. Dec 15 views, likes, comments and replay heatmaps came from each video’s page through the ScrapeCreators YouTube provider, about 10:20 AM Pacific."},
   {"p": f"Only trailer uploads are counted; award clips and musical performances are left out. YouTube shows comment counts above 1,000 rounded (marked * in the data). Intervals are bootstrap 95% intervals of the median (4,000 resamples). The fit is least squares on log views: slope {fit.slope:.2f}."},
   {"links": [["Download the data (CSV)", "media/tga/uploads.csv"]]}]},
 {"h": "Sources", "parts": [{"sources": [
   ["Szabo, G. and Huberman, B. A. (2010). Predicting the popularity of online content.", "https://arxiv.org/abs/0811.0405"],
   ["Google Ads Help. About YouTube ads and view metrics.", "https://support.google.com/google-ads/answer/2375431?hl=en"],
   ["Reddit Help. Changelog, December 10, 2026.", "https://support.reddithelp.com/hc/en-us/articles/56522817019156-Changelog-December-10-2026"]]}]}]

json.dump({"head": head, "sections": sections, "charts": charts}, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=0, default=lambda o: o.item())
print("wrote", OUT)
print(json.dumps({"title": title, "finding": head["finding"], "n_full": n_full, "missing": [m["reveal"] + " / " + m["channel"] for m in missing], "ahead": [(r["reveal"], r["channel"]) for r in ahead],
                  "share": {c: round(share[c], 3) for c in CH}, "gmed": gmed, "pairs": len(pairs), "w_p": w_p, "pair_rho": pair_rho, "lmed": lmed, "rho_lr": rho_lr.statistic, "rho_lr_tga": (rho_lr_tga.statistic, rho_lr_tga.pvalue),
                  "cf_rank": cf_rank, "second_low": (second_low["reveal"], second_low["channel"], round(second_low["lr"], 2)), "late": late, "rp": len(rp), "pos_med": pos_med}, indent=1, default=float))
