# Indie hits and misses: how the study was run

Page: `#indie` (`site/indie.js`), data: `media/indie/games.json`. Hits pulled 10 Dec 2026, misses 11 Dec 2026.

## Question

Does the way an indie game looks relate to how players perceive it, and is there a pattern in the visual presentation that goes with a higher purchase rate? Steam doesn't publish sales, so review count stands in for purchases.

## Samples

- **Hits (40):** well-known indie successes, chosen by hand. Steam's all-time review totals (all languages), first four store screenshots. Title cards left out: Cuphead #1, Return of the Obra Dinn #1 and #3, Papers, Please #1, Undertale #1.
- **Misses (40):** a random draw from SteamSpy's Indie genre list (1,355 games, `frame_strata.json`), shuffled with `random.Random(11)` after sorting by appid. Hits were taken out first.
  - **Didn't land (20):** paid, at least 50 reviews, under 70% positive.
  - **Flopped (20):** paid, 10 to 199 reviews, 70% positive or more.
  - **Eligible:** a game (not a tool), released Jan 1, 2012 to Jun 30, 2025 by Steam's date, no adult-only descriptors (3, 4), at least four store screenshots. The first 20 eligible games in each stratum's order were kept (`fetch_meta.py`; the log of every game checked is in `selection.json`).
  - Skipped on the way: 41 released after Jun 30, 2025 (38 in Nov 2026; SteamSpy's list leans to new releases) and SHMUP Creator (a tool).
- **Reviews for misses** come from SteamSpy (positive + negative, 11 Dec). On the 40 hits, SteamSpy and Steam rank games almost the same (ρ = 0.996 for counts, 0.999 for % positive); SteamSpy counts are about 13% lower.
- **Shots left out for misses** (1-based): EreaDrone #2 (feature card), Island of Penance #4 (same image as #1), Pro Strategy Football 2021 #2 (title screen), Dino Hazard #1 (key art), Programmer Dungeon Knightress #3 (roadmap card).

## Measures

`look_lib.py` is the hits' `look.py` with its main block switched off. Re-running it on 8 hits' main shots reproduced their stored tile maps, palettes and zoom boxes exactly (cv2 5.0.0, scikit-learn 1.9.1, scipy 1.18.1). Per screenshot: brightness (LAB L), contrast, dark pixels (L < 20), colorfulness (Hasler), saturation, edge detail (Canny 60/160), palette breadth, detail concentration, detail at screen edges; averaged per game. The main shot gives the palette, the 8×8 detail map and the two most-detailed boxes.

Art, view, HUD and the most detailed area were hand-coded by Claude (`coding_misses.json`) with the hits' categories. Coding was not blind to group.

## Analysis (`analyze2.py`, `build_page_data.py`)

- Hits vs misses per measure: chance a random hit scores higher than a random miss (AUC), 95% bootstrap interval (4,000 resamples, seed 7), Mann-Whitney p. 27 comparisons (9 measures × all misses / didn't land / flopped).
- Coded categories: chi-square permutation test (10,000 shuffles of the hit/miss label, seed 7), Holm-adjusted across the four codes.
- Visual families: k-means (4) refit on the hits as before (agreement with the stored families: 100%); each miss placed at its nearest family centre.

## Results (11 Dec 2026)

- No visual measure clearly separates hits from misses. Closest: games that didn't land put relatively more detail at the screen edges (0.35, interval 0.21 to 0.49, p = .057) and are less colorful (0.64, 0.49 to 0.78, p = .076).
- Art style differs: 3D is 10 of 40 hits and 23 of 40 misses (14 of 20 that didn't land); Pixel Art 17 of 40 hits, 6 of 40 misses. p = .004, Holm .018.
- View: Side 16 of 40 hits, 5 of 40 misses; across all six views p = .058 (Holm .17). HUD p = .11. Most detailed area p = .44.
- Store pages: median 11 screenshots in both groups; median price $16.24 (hits) and $14.99 (misses).

## Limits

Hits are a hand-picked list, misses a random draw, so the groups differ in more than looks. Steam's Indie label includes larger studios' 3D games (ARK: Survival Ascended, The Texas Chain Saw Massacre), so art style also stands in for budget and genre. Hits' store pages are current, so screenshots may have changed after the game succeeded. Review counts are a proxy for purchases.

## Getting the data without Firecrawl

What worked on 11 Dec 2026, in order of preference:

1. **Shell, direct.** Once `store.steampowered.com` and `steamspy.com` are on the session's allowed domains, `curl`/`urllib` reach them from the shell: `store.steampowered.com/api/appdetails?appids=<id>&cc=us&l=english&filters=basic,developers,release_date,price_overview,genres,screenshots,content_descriptors` and `steamspy.com/api.php?request=appdetails&appid=<id>`. Space requests ~1.2 s (Steam allows about 200 per 5 minutes). Cache raw JSON per appid (`raw/appdetails/<id>.json`) so re-runs cost nothing. `store.steampowered.com/appreviews/<id>?json=1` redirected to the store home page through the proxy, so review totals came from SteamSpy.
2. **Steam's image CDN** (`shared.akamai.steamstatic.com`) is reachable from the shell even without the allowlist. Take each screenshot's `path_full` from appdetails; newer games have a hash folder in the path (`apps/<id>/<hash>/ss_<hash>.1920x1080.jpg`). A wrong path gives a 404 or a file under 10 KB.
3. **WebFetch with pasted URLs.** URLs Peter pastes in chat fetch without approval prompts; new URLs each need approval, and one pending approval blocks every other fetch. WebFetch answers through a small model, so verify anything it returns (one duplicate screenshot was reported correctly but looked like an error; one record came back garbled).
4. **Allowed domains** are set at claude.ai → Settings → Capabilities and apply to new sessions.

Re-run: `python3 fetch_meta.py && python3 fetch_shots2.py && python3 measure_misses.py && python3 build_misses.py && python3 analyze2.py && python3 build_page_data.py` (paths inside are absolute to `/home/claude/indie2` and the repo; `build_page_data.py` expects the hits-only `games.json` from git as its starting point).
