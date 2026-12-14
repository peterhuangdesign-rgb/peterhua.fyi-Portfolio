# Design system: peterhua.fyi

Tokens, components, content model and page templates for the portfolio. Covers what is on the site now, what was removed (and why), and how to add what comes next.

- **The code is the source of truth.** Tokens live in `site/app.css` (theme blocks, lines 1–12) and `shared/core.css` (base, charts). Components live in `shared/core.js` (cases, charts, résumé, profile) and `site/app.js` (pages, cards). If this file and the code disagree, fix this file.
- **Read with:** `design/notes/CLAUDE-draft.md` (rules and workflow, replaces the root `CLAUDE.md`) and `DECISIONS.md`.
- **Living reference:** `design/system.html` renders the real components from the real CSS and data, in both themes. Open it after any token or component change.
- **Out of scope:** `thrive/` and the apps under `fun/<name>/` keep their own design systems. Only rule 9 (no explainer text) applies there.

## 1. Principles

1. **Researcher first.** Show what was asked, how it was studied and what came of it, before any decoration.
2. **Work first, words last.** One title, at most one line under it. The project carries the page.
3. **Complete at rest.** The first still frame is readable. Motion only clarifies or confirms.
4. **One system, two grounds.** Every token has a Land and a Sea value; nothing is designed for one theme only.
5. **Real data only.** Every number, quote and chart traces to Peter's work or a cited source.

## 2. Tokens

### Colour

Themes set CSS variables on `html[data-theme]`. Contrast is against each theme's ground (WCAG).

| Token | Land | Sea | Role | Contrast L / S |
|---|---|---|---|---|
| `--mist` | `#FCFCFA` | `#0D3640` | Page ground, button fill | — |
| `--ink` | `#15181A` | `#F5FCFA` | Text, borders, filled buttons | 17.4 / 12.5 |
| `--graphite` | `#585E62` | `#DDEFEC` | Secondary text, labels, context lines | 6.4 / 10.9 |
| `--lichen` | `#5F6E2E` | `#9FE0D2` | Focus ring, selection | 5.4 / 8.7 |
| `--earth` | `#7A5636` | `#9FE0D2` | One accent: list numbers, line-drawing accent | 6.4 / 8.7 |
| `--bar` | `#7A5636` | `#9FE0D2` | Logo bar only | — |
| `--fog` | `#DADDD7` | `#1A5E68` | Background texture | — |
| `--rule` | `#15181A33` | `#EEF8F630` | Hairline dividers | — |
| `--t0…t3`, `--glyph` | | | Story tiles and diagram glyphs | — |

### Chart colour

Validated for colour-vision deficiency and for 3:1 against both grounds. Not for small text (they sit near 4.1–4.3:1).

| Token | Land | Sea | Use |
|---|---|---|---|
| `--pos` | `#00839C` | `#18A39B` | Main series, "higher", hits |
| `--neg` | `#BA5F1A` | `#CC7E38` | Contrast series, "lower", misses |
| `--rest` | `#DADDD7` | `#2C5A63` | Track or remainder |
| `--grid` | `#15181A14` | `#F5FCFA1C` | Grid lines |

### Type

Self-hosted from `media/fonts/` (OFL, latin subset), preloaded in `index.html`.

- **Display:** Darker Grotesque 300 / 500 / 600 (`--display`).
- **Body:** Albert Sans 400 / 500 (`--body`), 16px / 1.5.
- **Banned as display:** Inter, Roboto, Arial, Helvetica, Open Sans, Lato, Space Grotesk, Clash Display, Raleway, system-ui.

| Role | Class | Spec |
|---|---|---|
| Page title | `.ph1` | Display 300, clamp(56px, 7vw, 112px) / .88 |
| Home greeting | `.greet` | Display, clamp(48px, 5vw, 84px) |
| Case title | `.c-t` (`.long` over 24 chars) | Display 500, clamp(48px, 6vw, 84px); long clamp(36px, 4.2vw, 58px) |
| Part title | `.c-part-t` | Display 500, clamp(44px, 5.4vw, 76px) |
| Card title | `.fw-t`, `.work h2` | Display 500, clamp(32px, 3.6vw, 52px) |
| Side-project title | `.fun-t` | Display 500, clamp(30px, 3vw, 40px) |
| Key finding | `.c-find` | Display 400, clamp(22px, 2.2vw, 28px) / 1.2 |
| Quote | `.c-quote` | Display 400, clamp(24px, 2.4vw, 32px) |
| Section heading | `.c-h` | Display 500, 24px |
| Aim | `.c-aim` | Body 18px / 1.45 |
| Context line | `.ctx` | Body 500, 14–16px, lowercase, graphite |
| Label | `.label`, `dt` | Body 500, 12px caps, tracking .14em, graphite |
| Chart title | `.v-t` | Body 14px, graphite |

Minimum text size 12px. Curly apostrophes and quotes. Measure: body ≤ 62ch, aim ≤ 52ch, finding ≤ 44ch.

### Space and layout

- **Scale:** 4px steps (4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 72).
- **Gutters:** `--gut` / `--gutR` = max(20px, safe-area inset).
- **Rail:** `--rail` = min(30vw, 360px), fixed left. Phones: top bar plus a five-column bottom bar.
- **Main column:** up to 1040px, right of the rail.
- **Case sections:** 200px heading column + body; one column under 560px.
- **Breakpoints:** 560 (one column), 640, 700 (sheet), 860 (rail to top bar). Test at 375, 768 and 1440.

### Shape, lines, depth

- Radius 0 everywhere (`*{border-radius:0}`). Only chart bars keep a 4px top radius.
- Borders 1px `--ink` on buttons, images and panels; `--rule` hairlines between sections.
- No shadows, glass, glow or gradients on UI.

### Motion

- **Easing:** `cubic-bezier(.2,.7,.2,1)`. Durations: .22s (hover), .35–.45s (card shifts), .55s (page in), .6s (sheet).
- **DOM:** `transform` and `opacity` only.
- **Reduced motion:** every effect has a still frame (`Presence.reduce`).
- **Background:** the fog and contour texture (`Fog`) is drawn once per page, theme or resize and faded toward the ground. No cursor lens, drift or wipe.

### Focus and targets

- Focus ring: 2px `--lichen`, offset 3px, on every focusable element.
- Targets ≥ 44px. Every hover action has a click, tap and Enter equivalent.
- Chart marks are focusable and show their tooltip on focus. Case charts give each mark a tab stop; the data-story pages use one tab stop per mark set and arrow keys (`roving` in `site/indie.js`).

## 3. Brand

- **Logo "p over h":** Peter / Huang and psychology / human factors. Darker Grotesque 500 outlines; viewBox `42 555 402 1328`; bar `x=42 y=1200 w=402 h=50`. The bar spans exactly the outer edges of p and h, sits equidistant between them, and appears only in the logo.
- **Rail lockup:** mark, 1px divider, "Peter Huang" (display 600), "UX RESEARCH / HUMAN FACTORS" (12px caps).
- **Favicon:** 64×64 ink tile, mist glyphs, bar `#C9A57E`; cache-busted with `?v=`.
- **Animated logo (Profile):** pairs in `PAIRS`, the only allowed ones: peter / huang → psychology / human factors → prototype / hypothesis → product / heuristics. Weight 500, 2.8s per pair, Pause button, still under reduced motion. A new h-word can be no wider than "human factors".
- **1st-place mark (`awardHTML`):** a square one cap-height tall on the title baseline, with ribbons that hang like descenders; sized in `em`. No tab stop inside a link.

## 4. Components

| Component | Code | Use and rules |
|---|---|---|
| Button | `.btn` | 44px min height, 1px ink border, 12px caps; hover and pressed fill ink. Labels: verbs, at most three words. |
| Open arrow | `ARR` in `site/app.js` | The square arrow box on cards. Never "Learn more" or inline arrows after titles. |
| Résumé + Email pair | `ctaPair()` | Same pair everywhere it appears. |
| Segmented toggle | `.ind-seg` + `seg()` | Buttons with `aria-pressed`; one choice at a time. |
| Theme swatch | rail | One square showing the theme it switches to; accessible name "Switch to Sea theme". |
| Context line | `ctxHTML(ctx)` → `.ctx` | Under every title: lowercase parts joined by " / ", e.g. ux research / research paper. No dates or fields. |
| Aim | `.c-aim` | The case's opening question or prompt, taken from the first `quote` block so it isn't repeated. |
| Key finding | `.c-find` | One or two sentences, between rules. Comes straight after the aim. |
| Lede | `.c-lede` | Optional, graphite, ≤ 56ch. |
| Meta row | `.c-meta` | Label/value pairs (Role, Timeline, Team, Tools). |
| Stats | `.c-stats` | Short figure + label pairs, real numbers only. |
| Section | `.c-sec` + `.c-h` | One capitalized word ("Problem"). h3 inside a part. |
| Quote / pull | `.c-quote`, `.c-pull` | Verbatim only; never invented. Leave `[quote]` for Peter. |
| Steps | `steps` → `.c-flow` | Numbered process line; horizontal when every step is ≤ 44 chars. |
| Items | `items` → `.c-items` | Title + one line each. |
| Split | `split` → `.c-div` | Two lists with a divider (before / after). |
| Chips | `chips` → `.c-chips` | Short option lists. |
| Note | `.c-note` | One factual caveat (e.g. what a sample can't show). Never "how to read this". |
| Figure | `figHTML` → `.cf` | Bordered image, opens in `Lightbox`; alt text describes content. |
| Hero / figs / pair / gallery | `hero`, `figs`, `pair`, `gallery` | Image layouts inside cases. |
| Paper card | `paper` | Cover + link to the hosted PDF. |
| Table | `.c-tbl` | Caption, `scope="col"`, numbers right-aligned (`.n`). |
| Show data | `details.c-data` | Every chart has its data table here. |
| Tooltip | `[data-tip]` | Hover and focus; same text as `aria-label`. |
| Codebook | `codebookHTML` / `wireCodebook` | Themes as tabs, definition, verbatim quotes, linked word-count bars. |
| Theme tree | `treeHTML` | Theme → codes, when there is no codebook. |
| Connection map | `connectHTML` → `.c-rd` | Findings → design decisions, three columns; stacks on phones. |
| Part | `partHTML` → `.c-part#part-<id>` | A second project inside a case (Wayfarer in the Technology paper): own title, award, aim (`aimLabel`), finding, stats, hero, meta. |
| Home card | `featBlocks()` → `.fw` | Title, context line, one image (frame 1414/920, cropped from the top). Exactly three. |
| List card | `workBlock()` → `.work` | Research and Design lists: title, context line, line, optional image. |
| Side-project card | `.fun-c` + `FUNART[art]` | Line drawing (ink + one earth accent), title, context line, one line, open button pinned to the foot. |
| Fact row | `.hi-facts` | Home: Education · Now · Next. |
| Path diagram | `PROFILE.path` | Static process line on Profile; last box dashed. |
| Photo rows | `PHOTO_ROWS` | Justified, uncropped, one lightbox. |
| Slide-over sheet | `.sheet` | Right panel, 640px max, slides 24px. |
| Lightbox | `Lightbox` | Keyboard arrows, Escape, focus returns to the opener. |

## 5. Content model

All site content is data in `shared/core.js` (`DATA`, `RESUME`, `PROFILE`, `CONTACT`) and `site/app.js` (`FEATURED`, `PAIRS`, `STORY`, `FUNART`). Pages render from it; never hand-write content into templates.

**Project** (`DATA.research[]`, `DATA.design[]`):

```
{ id, kind: "research"|"design", t, short, tag, ctx: [..], award?, alias?,
  line, finding, lede?, stats?: [[figure,label]], hero?: {src,alt,w,h}, meta: [[label,value]],
  body: [block] }
```

`alias: "<id>"` makes an entry open another case at `#part-<its id>` (Wayfarer → connection).

**Blocks** (`body[]`, rendered in this order inside a section):

| Key | Renders |
|---|---|
| `h` | Section heading (one word) |
| `quote` | Big quote; the first block's quote becomes the Aim |
| `pre` / `viz` | Chart from `VIZ` before / after the text |
| `p`, `p2` | Paragraphs before / after the lists |
| `pivot`, `note`, `after` | Emphasis line; caveats |
| `items`, `steps`, `split`, `chips`, `pull` | Lists, process, before/after, chips, pull quotes |
| `connect` | `{rows: [[finding, sub, decision, sub]]}` → connection map |
| `part` | Starts a part (all later sections use h3) |
| `table` | `{cap, cols, rows, num}`; behind Show data when a chart sits above it |
| `effect`, `dots`, `of`, `map`, `themes`, `codebook`, `dataset` | Inputs for charts and the codebook |
| `paper`, `links` | PDF card; outbound buttons (↗, new tab) |
| `figs`, `figs2`, `pair`, `gallery` | Images |

**Other shapes**

- `DATA.fun[]`: `{t, ctx, art, open?: [label, href], line}`; `art` is a `FUNART` key.
- `FEATURED[]` (Home): `{id, kind, format, year, img, w, h, alt, line}`; always three entries.
- `RESUME`: `contact, education, experience, research, strengths, skills`, shared by the résumé page and the PDF build.
- `PROFILE`: `about, memory, why, path, substack`.
- `CONTACT`: `email, linkedin, linkedinLabel, resume, city`.
- Data stories keep their own files: `media/indie/games.json` (indie), `site/heuristics.js` (heuristics).

## 6. Page templates

| Route | Template |
|---|---|
| `#home` | Greeting → mission line → fact row → Résumé/Email → photo → "Projects": three `.fw` cards → All research / All design |
| `#research`, `#design` | `.ph1` title, then `.work` cards. No text under the title. |
| `#<project id>` | Case: title (+award) → context line → Aim → Key finding → lede → stats → hero → meta → sections → optional part |
| `#profile` | Animated logo → portrait + About → Path → Values (Substack link) → Photos → Interests |
| `#resume` | Download / Open PDF / Email → Education, Experience, Research, Strengths, Skills |
| `#contact` | Heading, one line, email with Résumé / Email / Copy email, then LinkedIn and Based in |
| `#fun` (Side Projects) | Grid of side-project cards |
| `#indie`, `#heuristics` | Data stories: case opening (aim, key finding, meta), then one-word sections with charts and Show data |
| `#story` | Optional scroll story (`STORY`); nothing links to it now |

## 7. Charts

Minimum standard (set 9 Nov 2026, the case charts). Real data only; one axis; `--pos` / `--neg` in both themes; a tooltip on every mark by hover and keyboard; a data table behind Show data; a plain title (`.v-t`) and no explainer caption. Keep looking for newer forms that meet this bar.

| Chart | Where | Built with |
|---|---|---|
| `screen` | Technology paper | Bars + mean line |
| `alpha` | Resilience paper | Reliability bars with a .70 threshold |
| `effect` | Resilience paper | Variance split + r on its full −1…+1 scale |
| `map` | Career-faith paper | Concept map |
| `dots` | Glenergy | Proportion of n as squares |
| Codebook bars | Technology paper | Word counts linked to codes |
| Indie charts | `site/indie.js` | Interval plot, grouped bars, palette shelf, detail map, beeswarm |
| Heuristics | `site/heuristics.js` | Category → heuristic map, tables |

New chart: add a function to `VIZ` (use `sv`, `tx`, `hbar`, `vbar`, `tipA`), reference it with `viz:"name"` on a block, and give the block a `table` for Show data.

## 8. Imagery

- Pictures of the work: paper pages, real screens, real charts (e.g. `media/resilience-card.webp`, rendered from the case's own charts). No stock photos, no empty or striped placeholders, no AI imagery.
- Photos of Peter: real, uncropped in Photos; the smiling photo on Home.
- Outside images (Steam screenshots) are hotlinked from the owner's server with credit, never copied into the repo.
- Every image has `width`/`height` and alt text that says what it shows.

## 9. Copy

Peter's rules, from his own edits: plain facts; no slogan bold leads, no advice to the reader, no marketing words or jargon; colons, not em dashes; title case for disciplines and named methods (Applied Psychology, Research and Design, Well-being, Game Psychology); add the specific number or detail. Section headings are one word. Every line on the site is in `design/notes/COPY.md`.

## 10. Inventory

**Live**

| Item | Where | Notes |
|---|---|---|
| Technology and Well-being (+ Wayfarer) | Research, Home 1st | 7 interviews; codebook; Connection; Wayfarer part (1st place, CU Design-a-thon 2026) |
| Glenergy | Design, Home 2nd | Team of 3; dark-patterns study |
| Personality, resilience, and life satisfaction | Research, Home 3rd | Mixed methods, n = 52 + interview; resilience results held back until the scoring is re-checked |
| Career within spirituality and religion | Research | One participant |
| Wayfarer | Design list (alias) | Opens inside the Technology page |
| Side Projects | `#fun` | Game Psychology (`#indie`), Heuristic evaluation for games (`#heuristics`), Thrive, Speakeasy, Iceberg, Game soundtrack |
| Profile, Résumé, Contact | | Chorvivo appears here only (confidential) |

**Retired** (don't bring back without Peter asking)

| Item | When | Why |
|---|---|---|
| Wayfarer as its own page and Home card | 11 Dec 2026 | Merged into the paper that informed it |
| "Fun" label | 11 Dec 2026 | Renamed Side Projects |
| Agent oversight, Open questions cards | 12 Dec 2026 | Peter removed them; `fun/oversight/` remains unlinked |
| Idle, Glass study cards | 10 Dec 2026 | Peter removed them |
| Spookee | Nov 2026 | Game discontinued |
| First-visit story intro | Oct 2026 | Slowed recruiters; story is optional |
| Sky theme | Oct 2026 | Two themes only; old values map to Land |
| Teal section on Profile | Before Nov 2026 | Dropped |
| Featured cards side by side, bento grid, terminal layout | Oct 2026 | Read as a template or the wrong audience |
| Nordoff-Robbins and DOROT on Research | Oct–Nov 2026 | Moved to Profile, then the Résumé page |

**Named but never built:** "Student Outcomes amidst AI" (mixed methods) and "Ethnographic Study on Pilipino Culture" appeared in the first content table and were never on the site. Ask Peter before adding them.

## 11. Recipes

- **Add a research paper or design case:** add an object to `DATA.research` or `DATA.design` (shape in §5) with Peter's text from his Master File. Open with a `quote` block (it becomes the Aim), set `finding`, and use one-word section headings. Add charts through `VIZ`. Regenerate `design/notes/COPY.md`.
- **Change Home:** edit `FEATURED` in `site/app.js`. Keep exactly three; each needs a real image at about 1414×920.
- **Add a side project:** add `{t, ctx, art, open, line}` to `DATA.fun` and a line drawing to `FUNART`; host the app under `fun/<name>/`.
- **Add a data story:** a page module like `site/indie.js` (export `html` and `mount`), a route in `PAGES`, data in `media/<name>/`, and method notes in `design/notes/<name>/`.
- **Change a token:** change both themes in `site/app.css`, recheck contrast (§2), update §2 and `design/system.html`.
- **Retire something:** remove it from the data, move it to Retired in §10 with the date and reason, and log it in `DECISIONS.md`.
