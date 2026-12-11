"""Write media/indie/games.json for the page: 40 hits + 40 misses, hit-vs-miss comparisons, coded-category tests."""
import json, numpy as np
from scipy.stats import chi2_contingency
P = "/home/claude/peterhua.fyi-portfolio/media/indie/games.json"
G = json.load(open(P)); A = json.load(open("analysis2.json")); M = json.load(open("misses.json"))
fam = {r["appid"]: r["family"] for r in A["misses"]}
for r in M: r["family"] = fam[r["appid"]]
for r in G["rows"]:
    r["group"] = "Hit"; r["n_store_shots"] = len(json.load(open(f"raw/appdetails_hits/{r['appid']}.json"))["data"]["screenshots"])
for r in M: r["n_store_shots"] = len(json.load(open(f"raw/appdetails/{r['appid']}.json"))["data"]["screenshots"])
rows = G["rows"] + M
rng = np.random.default_rng(7)

def perm_chi2(key, n=10000):
    cats = sorted({r[key] for r in rows}); lab = np.array([r[key] for r in rows]); grp = np.array([r["group"] == "Hit" for r in rows])
    def stat(g):
        t = np.array([[np.sum((lab == c) & g) for c in cats], [np.sum((lab == c) & ~g) for c in cats]])
        return chi2_contingency(t, correction=False)[0], t
    s0, t0 = stat(grp); hits = sum(stat(rng.permutation(grp))[0] >= s0 - 1e-9 for _ in range(n))
    return dict(key=key, cats=cats, hit=t0[0].tolist(), miss=t0[1].tolist(), chi2=round(float(s0), 2), p=round((hits + 1) / (n + 1), 4))

tests = [perm_chi2(k) for k in ("art", "view", "hud", "zoom_target")]
order = np.argsort([t["p"] for t in tests]); m = len(tests); run = 0
for rank, i in enumerate(order):  # Holm adjustment across the four coded-category tests
    run = max(run, min(1, (m - rank) * tests[i]["p"])); tests[i]["p_holm"] = round(run, 4)
for t in tests: print(t)

G["misses"] = M; G["comp"] = A["comp"]; G["cat_tests"] = tests
G["meta2"] = {
  "pulled": "Hits Dec 10, 2026; misses Dec 11, 2026",
  "frame": "drawn at random from SteamSpy’s Indie genre list (1,355 games, pulled Dec 11, 2026), shuffled with a fixed seed (11) and taken in order.",
  "strata": "Didn't land: under 70% positive with at least 50 reviews. Flopped: 10 to 199 reviews, 70% positive or more. Hits on the page were left out.",
  "eligible": "Paid; a game, not a tool; released Jan 1, 2012 to Jun 30, 2025 by Steam's date, so every game had time to sell; no adult-only content; at least four store screenshots. The first 20 eligible games in each stratum were kept.",
  "skipped": "Skipped on the way: 41 released after Jun 30, 2025 (38 of them in Nov 2026) and 1 game-making tool (SHMUP Creator).",
  "reviews": "Reviews for hits are Steam’s own all-time totals; for misses, SteamSpy’s positive and negative counts (Dec 11). On the 40 hits the two sources rank games almost identically (ρ = 0.996 for counts, 0.999 for % positive); SteamSpy counts run about 13% lower.",
  "shots": "First four store screenshots per game, measured with the same code as the hits. Left out: EreaDrone #2 (feature card), Island of Penance #4 (duplicate of #1), Pro Strategy Football 2021 #2 (title screen), Dino Hazard #1 (key art), Programmer Dungeon Knightress #3 (roadmap card).",
  "coding": "Art, view, HUD and the most detailed area were hand-coded by Claude from the screenshots, with the hits' categories. Coding was not blind to group.",
  "compare": "P(hit > miss): the chance a randomly chosen hit scores higher than a randomly chosen miss (0.5 = no difference). 95% intervals from 4,000 bootstrap resamples (seed 7); p from Mann-Whitney U. 27 comparisons, so one or two p < .05 are expected by chance.",
  "cats": "Coded categories compared with a chi-square permutation test (10,000 shuffles of the hit/miss label, seed 7), Holm-adjusted across the four codes.",
  "limits": "Hits are a list of well-known successes; misses are a random draw. Steam's Indie label also covers larger studios' 3D games (ARK: Survival Ascended, The Texas Chain Saw Massacre), so art style also stands in for budget and genre. Steam does not publish sales; review count stands in for purchases."}
json.dump(G, open(P, "w"), ensure_ascii=False, separators=(",", ":"))
print(len(G["rows"]), len(G["misses"]))
