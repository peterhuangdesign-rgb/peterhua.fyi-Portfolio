# What 75 Game Awards trailers did on YouTube (`#tga`)

The page renders `media/tga/case.json` with `site/datapage.js`. Every number on it is computed by `build_site.py` from `media/tga/uploads.csv`; never type a number into the JSON.

```
python3 design/notes/tga-study/build_site.py   # from the repo root; needs scipy
```

## Data

`media/tga/uploads.csv`: one row per trailer upload (147) of 75 reveals at The Game Awards 2026 (Dec 10), on The Game Awards, IGN and GameSpot YouTube channels. Award clips and the musical performances are left out.

| Column | From |
|---|---|
| views_dec11, views_dec14 | TGA 2026 trailer views sheet (claude.ai artifact K3923ms4ajXi4ZgPk4hjX8), about 10:18 AM and 10:21 AM PT |
| views_dec15, likes_dec15, comments_dec15, replay_peak_s, length_s | ScrapeCreators `youtube/video` through Firecrawl, Dec 15 about 10:15 to 10:25 AM PT |
| comments_rounded | 1 when YouTube showed the comment count rounded (above 1,000) |

Nekome: Nazi Hunter on IGN (uUbcP9oRxz0) could not be reached after Dec 11, so 146 uploads have all three counts.

## Method

- Traction = residual of a least-squares fit of log Dec 15 views on log Dec 11 views; "pulled ahead" = more than 1.6× the prediction.
- Channel growth: medians with bootstrap 95% intervals (4,000 resamples, seed 7); IGN vs official channel paired by reveal, Wilcoxon signed-rank.
- Likes per 1,000 views on Dec 15; Spearman against the residual, overall and per channel.
- Replay peak = start of the most replayed segment, as a share of trailer length (69 uploads had a heatmap).

## Next

Cheer loudness from the broadcast audio, the Dec 17 snapshot (a scheduled task runs it), Reddit posts per reveal before Reddit's public API closes in March 2027, then the cheer model. The full plan is in the Claude Doc "TGA 2026 trailer traction: side project plan".
