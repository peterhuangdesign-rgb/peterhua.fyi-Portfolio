# What sells a game on Steam (Side Projects › Indie Games › `#sells`)

The blog post built from this study was removed with the Blog on 15 Dec 2026 (Peter); `build_site.py` no longer writes it. It is in git history on `backup/before-indie-games`.

Pulled Dec 14, 2026. Scripts ran in a cloud workspace at `/home/claude/steam2`; raw data is not in the repo (store pages alone are several hundred MB).

| Step | Script | Output |
|---|---|---|
| Census of Steam's store search (Games, 100 rows per request, sorted by release date) | `census.py` | `census_pages.jsonl` (134,077 games) |
| 2% random sample of games released 2019 to 2025 (md5(appid) mod 10000 < 200): store page, store API, Steam Deck status, SteamSpy, developer catalog | `enrich2.py`, `dev2.py`, `spy2.py` | `e_*.jsonl`, `pages/*.html.gz` |
| Features from store pages (checked against the store API) | `page_parse.py` | `page_feats.json` |
| Census tables (years, price, tags, weekday, score, creator pages) | `census_analysis.py` | `census.json` |
| Sample tables, regression (OLS on log reviews, HC3 errors), prediction models (5-fold CV and a 2019–2023 → 2024–2025 time split) | `sample_analysis.py` | `sample.json`, `sample.csv` |
| Page copy and charts, every number filled from the two JSON files | `build_site.py` | `media/sells/case.json`, `media/sells/steam-sample.csv` |
| Headless check of the routes (files served by request interception, no server) | `check_site.py` | screenshots |

Outcome: 500+ reviews = reached players; under 10 = did not (Steam shows no review score below 10). Reviews stand in for sales (about 30 per review).

Pages render with `site/datapage.js` (one JSON per page: header, then sections of paragraphs, charts, steps, items, notes, links, sources). Share links `/sells/` and `/blog/<slug>/` carry their own preview tags and forward to the hash routes.

Copy follows `design/notes/COPY.md` → "How Peter edits": plain statements, colons not dashes, specifics, no slogans. Never type numbers into the JSON by hand; rebuild with `build_site.py`.
