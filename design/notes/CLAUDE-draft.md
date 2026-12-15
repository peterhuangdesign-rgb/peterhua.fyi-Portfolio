# Portfolio Lab — Peter Huang

UX research + design portfolio for peterhua.fyi. The live site is the repo root, served by GitHub Pages from `main`. Design explorations and notes live in `design/`. Read this whole file before touching a page. Rewritten 10 Dec 2026 from `design/notes/HANDOFF.md` and the code, updated 11 Dec 2026; where they disagree, the code and this file win. Every line of site text, and the 11 Dec changelog, is in `design/notes/COPY.md`.

## Who it's for

- **Owner:** Peter Huang. B.S. Applied Psychology (NYU, May 2026), minor in Integrated Design & Media (HCI/UX). No Philosophy minor, anywhere.
- **Positioning:** researcher first, designer second. Open to research and design roles; not committed to human factors or a master's yet, so no copy should promise either.
- **Contact:** peterhuangdesign@gmail.com · linkedin.com/in/peterhuaux · Orange County, California.
- **Résumé:** the site uses `media/resume-human-factors.pdf`, built from `RESUME` by `design/notes/build-resume-pdf.js`. Any change to `RESUME` means rebuilding the PDF. GPA 3.57 overall / 3.73 major: Home shows no GPA (Peter, 15 Dec); the résumé page and PDF show both.
- **Reader:** a hiring researcher or design lead with ~90 seconds. They need: what Peter studies, how he studies it, one proof of outcome. Everything else is optional depth.

## Content (source of truth is Peter's Portfolio Master File — sync from there, never invent)

| Item | Where | Notes |
|---|---|---|
| Technology and Well-being: independent interview study | Research, featured 1st | 7 interviews, ages 19–24, Oct–Nov 2025; paper PDF hosted; interactive codebook. Since 11 Dec it also holds Wayfarer: paper → Connection section → Wayfarer part |
| Personality, resilience, and life satisfaction | Research, featured 3rd | RM2, Aug 2025, n = 52 + 1 interview. Resilience results left out until the scoring is re-checked |
| Career within spirituality and religion | Research | Cultures of Psychology, Apr 2025, one participant |
| Wayfarer | Inside the Technology and Well-being page; still listed on Design | 1st place, CU Design-a-thon 2026 (Cornell); two-day sprint, 71 participants; first-place mark beside its part title. `DATA.design` keeps an alias entry (`alias:"connection"`), so `#wayfarer` opens the paper at `#part-wayfarer` |
| Glenergy | Design, featured 2nd | Team of 3, four-week sprint, Fall 2025; dark-patterns study |
| Chorvivo | Profile/résumé only | Founding Designer, Sep 2026 – present. Confidential: never a project page |
| Designity, DOROT, Nordoff-Robbins, NOVA | Résumé page | Same data as Profile (`RESUME.experience`) |
| Side projects | Side Projects page (`#fun`, `DATA.fun`; renamed from Fun 11 Dec; grouped 15 Dec) | **Indie Games:** What sells a game on Steam (→ `#sells`, 14 Dec), Game Psychology (→ `#indie`), What 75 Game Awards trailers did on YouTube (→ `#tga`, 15 Dec). **Tools:** Heuristic evaluation for games (→ `#heuristics`), Thrive, Stone journal. **Music:** Game soundtrack. Blog removed 15 Dec. Earlier list: Heuristic evaluation for games (→ `#heuristics`), Thrive (→ `thrive/`), Stone journal (→ `fun/stone/`, added 14 Dec), Game soundtrack. Idle and Glass study were removed (10 Dec); Agent oversight and Open questions were removed (12 Dec); Speakeasy and Iceberg were removed (14 Dec). The oversight, Speakeasy and Iceberg files still sit unlinked under `fun/` and still load by direct URL |

Never fabricate participant or judge quotes, results, numbers, dates or methods. Leave `[quote]` / `[ key finding ]` slots for Peter. Flag conflicts; don't silently fix Peter's text.

## Hard rules (every direction)

1. **Text is minimal.** One title, at most one line under it. No kicker/eyebrow above a title *and* subtitle below it. No welcome copy, no instructions longer than three words.
2. **Square corners.** `border-radius: 0` on buttons, inputs, media, panels. No pill buttons. (Chart bars keep their small 4px top radius.)
3. **All sans-serif.** Display: Darker Grotesque; body: Albert Sans (self-hosted). Banned as display: Inter, Roboto, Arial, Helvetica, Open Sans, Lato, Space Grotesk, Clash Display, Raleway, system-ui.
4. **No AI tropes:** purple/blue gradients, 3-up icon feature grids, centered everything, glass panels, glow-on-black, emoji, stat triplets, "Get started / Learn more", marketing verbs ("unlock", "elevate", "seamless").
5. **Motion has a job.** One authored motion idea per direction. `transform`/`opacity` only for DOM. Every effect has a `prefers-reduced-motion` still frame. Cap DPR at 1.5; pause rendering when the tab is hidden.
6. **Complete at rest.** The first still frame shows name, role, and the project list. Animation enhances; it never gates reading.
7. **Keyboard + touch parity.** Every hover interaction has a click/tap and Enter equivalent. Focus rings visible. Targets ≥ 44px.
8. **Contrast AA** for all readable text, including text over the background.
9. **No explainer text.** Never add "how to read this" lines to any design ("Read left to right…", "Filled squares mark…", "Each square is…"). Titles, labels and the design carry the meaning. (Peter, 9 Nov 2026; applies to every design.)
10. **Section headings are one capitalized word:** "Problem", not "The problem".
11. **Charts:** the 9 Nov 2026 charts (`VIZ` in `shared/core.js`, styles at the end of `shared/core.css`) are the minimum standard. Real data only; validated colours (`--pos` / `--neg`, both themes); hover and keyboard tooltip on every mark; data table behind "Show data"; one axis; no explainer captions. Keep looking into newer forms, never below this.
12. **One number, everywhere.** A figure (sample size, ages, sprint length, GPA, dates) must match across the case page, Home, résumé page, PDF and LinkedIn. State which comparison a number comes from.
13. **Say what was tested.** Each case opens with its aim, then the key finding. Where a claim outruns its sample, say so in one line (Glenergy: "Five users in early testing: a signal to test at scale, not a proven effect."). Peter removed the Technology study's note on 10 Dec; don't re-add it.
14. **Write like Peter edits** (from his review-doc edits, 11 Dec): plain facts; no slogan bold leads, no advice to the reader, no marketing words or jargon ("capsule" → "potential purchase"); colons, not em dashes; title case for disciplines and named methods (Applied Psychology, Research and Design, Well-being, Game Psychology, Pixel Art, Haptic Feedback); add the specific number or detail. Full list in `design/notes/COPY.md`.

## The site now

- **Entry:** every visit opens on `#home`. The scroll story (`#story`, copy in `STORY` in `site/app.js`) is optional, opened from "Read my mission" on Profile.
- **Rail (desktop) / bottom bar (phones, five columns):** p-over-h logo lockup with "Peter Huang" and "UX RESEARCH / HUMAN FACTORS", then Research · Design · Profile · Contact · Side Projects, the section's sub-list, Résumé and Email, and the theme swatch.
- **Logo:** "p over h" (Peter / Huang, psychology / human factors). The bar appears only in the logo, spans exactly the outer edges of p and h, equidistant between them. The animated logo on Profile cycles the only allowed pairs: peter / huang → psychology / human factors → prototype / hypothesis → product / heuristics (`PAIRS` in `site/app.js`), weight 500, Pause button, still under reduced motion.
- **Home:** "Hello! I'm Peter Huang." → "I'm a UX researcher trained in psychology and human-computer interaction at NYU. I'm curious about how we design safer systems and more effective experiences." → fact row: Education (NYU, B.S. Applied Psychology / Minor: Integrated Design & Media (HCI)) · Now (Founding Designer at Chorvivo) · Next (Open to Research and Design roles; Profile's Path still says "research and design") → Résumé / Email → smiling photo. Then "Projects": always three featured items in `FEATURED` (`site/app.js`: the Technology and Well-being paper with Wayfarer, Glenergy, and the Personality, resilience, and life satisfaction paper, whose card image `media/resilience-card.webp` is rendered from the case page's own Measures and Result charts). Peter, 12 Dec: Home always shows three projects, each with its context line and one image, then "All research" / "All design".
- **Context line:** every project, job and résumé entry has one lowercase line under its title, parts joined by " / " (`ctx`, rendered by `ctxHTML`).
- **Case pages** (`caseHTML` in `shared/core.js`): title → context line → **Aim** (the case's opening question or prompt, lifted from the first `quote` section so it isn't repeated) → **Key finding** → lede → meta row → one-word sections.
- **Interactive codebook** (Technology study, Themes section; `codebookHTML` / `wireCodebook`, data in `codebook` on that section): codes grouped by theme as tabs (arrow keys, Home/End), a panel with definition, verbatim Appendix B quotes and the participants the paper names (quoted / raised it), and a "Words counted across all 7 interviews" bar chart linked to the selected code (bars select codes; tooltips; Show data). All figures come from the paper's Results section.
- **Profile (10 Dec):** animated logo → portrait and About → **Path** (static diagram from `PROFILE.path`, built with the process-line component: Psychology → Observation → Behavioral data → Usability testing → Design + research → Next, open to research and design roles; the last box dashed) → **Values** (Peter's why text, Substack button; no mission button) → **Photos** (photos of Peter and his photography together in two justified rows, `PHOTO_ROWS`, uncropped, one lightbox) → **Interests**. The story route (`#story`) still exists but nothing links to it. Music hidden (`SHOW_MUSIC=false`). Education, work, strengths and skills live on the Résumé page.
- **Contact:** label/value rows share one vertical centre (`.kv`, 60px rows).
- **Wayfarer merge (11 Dec):** `caseHTML` renders a `connect` block (`connectHTML`, class `c-rd`: findings → design decisions, stacked on phones) and a `part` block (`partHTML`: `section.c-part#part-<id>` with its own title, award mark, Prompt, key finding, stats, hero and meta); sections after a part use h3. Connection copy: "Wayfarer took this research further: a design that acted on its findings…". Wayfarer's own sections keep their original wording.
- **Side Projects (`#fun`, 10 Dec; renamed 11 Dec):** one card per side project: a line drawing (`FUNART`, ink with one earth accent, lines fade in on view, still under reduced motion), title, context line, one line, and an open button. Apps are static copies of Peter's claude.ai artifacts under `fun/<name>/`, each with its own design system (portfolio rules don't apply inside them). Stone journal (`fun/stone/`, drawing `cairn`) is a static copy of the "Stone journal prototype" artifact with its sample data; refresh the copy when the artifact changes. Left off on purpose: Thrive (unlisted), Spookee (discontinued), Muskie, Chorvivo/DoDance, client and personal tools.
- **Side Projects groups (15 Dec, Peter):** `FUN_GROUPS` in `site/app.js` (cards matched by title; any card not listed still shows after the groups). **Indie Games** = research and data on video games. Its facts row, chart (lanes type: one lane per study, a filled square per section added, an outlined square per data collection, a dashed Today line) and dated Log are built from `site/games.js` (`STUDIES`, `LOG`). **To add work:** one `LOG` line with the time it went up (Pacific), the study and the section headings exactly as on the page, then run `python3 design/notes/games-log/check.py`. Dates for 10–14 Dec are the commit times of each page; data dates come from each study's Method.
- **Data pages (`site/datapage.js`):** `#sells` (14 Dec) and `#tga` (15 Dec) render one JSON each (`media/sells/case.json`, `media/tga/case.json`), built by `design/notes/<study>/build_site.py`; numbers are never typed in. Chart types: bars, pairs, dumbbell, forest, stack, cols, share, scatter (15 Dec: log axes, fitted line, labels left of highlighted dots on wide screens). Formats: x, n, n1, n3, pct0, pct, m/k (10.7M, 123K). Share links `/sells/`, `/tga/`. Chart type `lanes` (15 Dec) draws the Indie Games progress chart through `DataPage.chart`.
- **Fun buttons:** each card's button is pinned to the card foot (`.fun-go`, `margin-top:auto`), same width, so buttons in a row sit on one line.
- **1st-place mark (`awardHTML`):** square one cap-height tall on the title baseline, ribbons hang like descenders; sized in `em` so it matches whatever title it sits beside. On Home, Design and the case title (no tab stop inside a link).
- **Indie study (`#indie`, `site/indie.js`, `media/indie/games.json`, 11 Dec):** "What 40 indie hits and 40 misses look like". 40 hits plus 40 misses drawn at random from SteamSpy's Indie list (20 didn't land: under 70% positive; 20 flopped: 10–199 reviews). Sections: Lessons (nine, numbers computed from the rows), Comparison (chance a hit scores higher than a miss, per measure, toggle All misses / Didn't land / Flopped), Styles (share of each group by art, view, HUD, most detailed area), Trends (average-frame colors per group, brightness by genre for hits, four visual families with hits' and misses' palettes), Looks (shelf per group, shared scale), Detail (any of the 80; screenshot hotlinked from Steam's image server, never copied), Play (one hit, one miss: which is the hit?), Method (with all 80 rows and the hits-only Spearman table). How it was run, the scripts, and how to get Steam data without Firecrawl: `design/notes/indie-study/README.md`.
- **Heuristics page (`#heuristics`, `site/heuristics.js`, 11 Dec 2026):** a games-user-research method intro built on Pinelle, Wong & Stach (CHI 2008). Intro, Origin, Problems (Table 1), Heuristics (12 problem categories → 10 heuristics, pick one to see its check-for and first-test result), Approach, Results (Table 3), Template (download `media/heuristics/game-heuristic-evaluation-template.md`, from Peter's Claude Doc "Game heuristic evaluation template"), Limits, Sources. Every number is from the paper; labels are paraphrased; one short quote only (the usability definition). Update the .md when Peter changes the doc.
- **Résumé page (`#resume`):** Education, Experience, Research, Strengths, Skills, from `RESUME`, same renderers as the PDF build.
- **Themes:** Land (mist ground `#FCFCFA`, ink `#15181A`, earth bar `#7A5636`) and Sea (`#0D3640` ground, `#F5FCFA` letters, aqua bar `#9FE0D2`). One square swatch in the rail toggles them, saved per visitor. Background: the fog and contour texture is drawn once per page, theme or resize, faded toward the page colour (`S.still` in `Fog`); no cursor lens, drift or wipe.
- **Code:** content in `shared/core.js` (`DATA`, `RESUME`, `PROFILE`, `CONTACT`, `THEMES`, `VIZ`, codebook, case renderer), router and pages in `site/app.js`, styles in `site/app.css` and `shared/core.css`.

## Field notes (behind the scenes)

- `design/notes/sources.md`: the sources the weekly run reads (First of Kind and what its guests follow, AI/product podcasts and newsletters, SF/NYC conferences, startup hiring signals, research and human factors). Edit it to change what gets read.
- `design/notes/field-notes.md`: dated findings and suggestions, newest first.
- A scheduled task ("Portfolio field notes", Sundays 5:38pm Pacific) adds an edition on a `field-notes/YYYY-MM-DD` branch and messages Peter. It never touches `main` or any site file; suggestions become changes only when Peter says so.
- Never link the field notes, sources or Situation Aware (Peter's Substack blog) from the site until Peter asks.

## Reference

- **Motion concepts** (`design/concepts.html`, low-fi, awaiting a pick): line puzzle, soft town, bike ride, story, affinity board, darkroom, piano roll.
- **What award-winning portfolios do:** one interaction idea executed everywhere; the index is the experience; work first, words last; motion paced to reading; craft visible in the build. Peter's edge: showing method and evidence inside the same frame.
- **Rejected (don't redo):** see `design/notes/HANDOFF.md` §6 (logo rounds, slash p/h, bar as a site-wide device, 3-card featured row, bento grid, terminal layout).

## Tooling

- **Design grading:** `.claude/skills/design-grade/` (trimmed from gstack `design-review`, MIT). Run after any visual change; regrade until every page is A.
- **Screenshots:** headless Chrome via Playwright (`/usr/bin/google-chrome`, `--use-gl=swiftshader`); set `localStorage['ph-theme']` to `land` or `sea`.
- **Figma MCP:** view-only seat; can't read layer data.

## File map

```
index.html            the website (peterhua.fyi). Hash routes: #home #research #design #profile #contact #resume #story + project ids
home/index.html       redirects /home → /#home
site/app.js           router, pages, FEATURED, PAIRS, STORY, FUNART, theme toggle
site/indie.js         the indie-games piece (#indie)
fun/                  hosted side-project apps (stone is linked; speakeasy, iceberg, oversight are unlinked)
site/app.css          layout, rail, home, case openings (aim, key finding), profile, themes
shared/core.js        content (DATA, RESUME, PROFILE, CONTACT), case renderer, charts (VIZ), codebook, background
shared/core.css       tokens, shared components, charts, codebook
media/                fonts, signature/logo, photos, case images, paper PDF, résumé PDF, indie/games.json
design/notes/         HANDOFF, COPY.md (all site text + changelog; extract3.py + gen_copymd.py rebuild it), field notes, sources, résumé PDF build, grade and nav reports
design/notes/indie-study/  indie hits-vs-misses method, scripts, selection log, hand coding
design/notes/steam-study/  Steam census build (build_site.py → media/sells/case.json)
design/notes/tga-study/    Game Awards trailers build (build_site.py: media/tga/uploads.csv → media/tga/case.json)
site/datapage.js      data pages (#sells, #tga) and DataPage.chart for charts outside them
site/games.js         Indie Games: studies and the dated log (Side Projects)
design/notes/games-log/  check.py: the log matches every study page's sections
tga/ sells/           share links that forward to the hash routes
design/concepts.html  motion concepts (reference only)
design/archive/       retired directions (may not render)
.claude/skills/design-grade/  grading rubric
thrive/               Thrive tool (peterhua.fyi/thrive/): linked from Side Projects only
```

## Thrive (peterhua.fyi/thrive/, linked from Side Projects)

Peter's customer-insights tool for the DoDance team (Nov 30, 2026). Linked from the Side Projects page only, at Peter's request (10 Dec 2026); never from Research, Design or Home. Card copy names no team or client. Keep `noindex`. Its own design system (Thrive green notebook: Fraunces / IBM Plex), so the portfolio's hard rules above do not apply to it, except rule 9 (no explainer text).

- **Everything in `thrive/data/` is encrypted.** The repo is public. Transcripts (`data/t/*.enc`) and the analysis (`data/analysis.enc`) are AES-256-GCM with a key derived from the team passphrase (PBKDF2-SHA256, 600k iterations, salt in `data/meta.json`). Never commit plaintext transcripts, quotes or the passphrase anywhere in this repo, including commit messages.
- **Adding transcripts:** on the page (needs a fine-grained GitHub token with contents write on this repo, stored only in that browser), or in chat: `THRIVE_PASS=… python3 thrive/tools/vault.py add file.txt --title … --who … --date …`.
- **Analysis happens in chat with Claude, not on the page.** Workflow: `vault.py dump /tmp/dump.json` → read every transcript → code verbatim excerpts against the codebook (ids `t1…`), sentiment −1/0/1, per-interview `summary`, project `synthesis` with `[Q1]` citations mapped to `{i: transcript id, x: excerpt index}`, optional `notes` → `vault.py publish analysis.json` (refuses non-verbatim excerpts) → commit and push. The page computes all counts from the coding.
- Analysis JSON: `{project, codebook:[{id,name,definition,include,exclude}], interviews:{<id>:{title,who,date,words,summary,excerpts:[{t,th:[ids],s}]}}, synthesis:{md,quotes:{Q1:{i,x}}}, notes}`.

## Working agreement

- Change only what Peter asks for. Use Peter's words. Flag, don't fix, conflicts in his text.
- Back up first: push a `backup/before-…` branch from `main` (tags are refused by the proxy).
- Content first, then visuals. Work on a branch; test at 375 / 768 / 1440, both themes, reduced motion on, keyboard only; no sideways scroll, no console errors, no lorem ipsum. Regrade after every visual change.
- Outside data: prefer the shell with allowed domains, then pasted URLs in WebFetch; Firecrawl is out of credits (see `design/notes/indie-study/README.md`).
- Pushing to `main` updates the live site within a few minutes. Merge only after Peter's go-ahead for that change.
