# peterhua.fyi: start here

Peter Huang's UX research and design portfolio. The live site is the repo root, served by GitHub Pages from `main`. Updated 15 Dec 2026.

> This file replaces the root `CLAUDE.md`, which some sessions can't edit. Until Peter copies it over, this file wins wherever the two disagree.

## Read before any change

1. **This file**: rules and workflow.
2. **`DESIGN.md`**: tokens, components, content model, page templates, inventory (live, retired, never built), recipes.
3. **`DECISIONS.md`**: what Peter decided and rejected. Don't undo a line there without asking him.
4. As needed: `design/notes/COPY.md` (every line of site text, Peter's edits), `design/notes/indie-study/` and `design/notes/steam-study/` (data and method), `design/system.html` (components rendered live).

If the code and these files disagree, the code is the truth: fix the file in the same change.

## Owner and reader

- **Peter Huang.** B.S. Applied Psychology (NYU, May 2026), minor in Integrated Design & Media (HCI/UX). No Philosophy minor anywhere. GPA 3.57 overall / 3.73 major: Home shows 3.57 only; the résumé page and PDF show both.
- **Positioning:** researcher first, designer second; open to research and design roles. No copy promises human factors or a master's.
- **Contact:** peterhuangdesign@gmail.com · linkedin.com/in/peterhuaux · Orange County, California.
- **Résumé:** `media/resume-human-factors.pdf`, built from `RESUME` by `design/notes/build-resume-pdf.js`. Change `RESUME`, rebuild the PDF.
- **Reader:** a hiring researcher or design lead with about 90 seconds: what Peter studies, how, and one proof of outcome.

## Rules

1. **Truth.** Content comes from Peter's Portfolio Master File and his messages. Never invent quotes, results, numbers, dates or methods; leave `[quote]` or `[ key finding ]` for him. One number everywhere (case, Home, résumé, PDF, LinkedIn).
2. **Minimal text.** One title, at most one line under it. Section headings are one capitalized word. No explainer text ("Read left to right…") in any design.
3. **Peter's voice.** Plain facts; no slogans, advice or marketing words; colons, not em dashes; title case for disciplines. Flag conflicts in his text; don't silently fix them.
4. **Look.** One theme: Land, white, on every device (no dark mode, no picker). Square corners, sans-serif only (Darker Grotesque + Albert Sans), no AI tropes (purple gradients, icon grids, glass, glow, emoji, stat triplets, "Learn more").
5. **Access.** AA contrast, visible focus, 44px targets, keyboard and touch parity, a reduced-motion still frame for every effect, complete at rest.
6. **Charts** meet the standard in `DESIGN.md` §7: real data, one axis, tooltip on every mark, Show data table.
7. **Confidential:** Chorvivo (DoDance) is never a project page. Don't link Situation Aware, the field notes or the unlisted apps under `fun/` (oversight, speakeasy, iceberg) until Peter asks.

## Workflow

1. Change only what Peter asks for, in his words.
2. Branch from `main`. Push a `backup/before-<change>` branch first (tags are refused by the proxy). Fetch first: other chats push to `main` too.
3. Content first, then visuals. Use the components and tokens in `DESIGN.md`; add a new one only when none fits, and document it.
4. Test: 375 / 768 / 1440, reduced motion, keyboard only. No sideways scroll, no console errors, no lorem. Screenshots: Playwright with `/usr/bin/google-chrome --use-gl=swiftshader`. Grade visual changes with `.claude/skills/design-grade/`.
5. **Keep the docs current in the same commit:** a decision → `DECISIONS.md`; a token, component or page pattern → `DESIGN.md` and `design/system.html`; site text → regenerate `design/notes/COPY.md` (`design/notes/extract3.py`, then `gen_copymd.py`); workflow → this file.
6. Pushing to `main` puts it live within minutes. Push to `main` only after Peter's go-ahead for that change. Commits end with the session's attribution lines.
7. Outside data: shell with allowed domains first, then URLs Peter pastes into WebFetch. Firecrawl is out of credits.

## Where things live

```
index.html, home/          the site (hash routes) and the /home redirect
blog/, sells/              shareable entry pages with their own preview tags; they forward to #blog/<slug> and #sells
site/app.js                router, pages, FEATURED, PAIRS, STORY, FUNART
site/app.css               Land tokens, layout, rail, Home, profile, side projects, data stories, data pages
site/indie.js, heuristics.js  data-story pages (#indie, #heuristics)
site/datapage.js           JSON-driven data pages: #sells and blog posts
site/blog.js               blog list (POSTS) and post routing
shared/core.js             content (DATA, DATA.stone, RESUME, PROFILE, CONTACT), case renderer, charts (VIZ), codebook, background
shared/core.css            base tokens, shared components, charts
media/                     fonts, logo, photos, case images, PDFs, data (indie/, sells/, blog/)
fun/<name>/                hosted side-project apps (own design systems); stone is linked, others unlisted
thrive/                    Thrive tool (see below)
design/system.html         living component reference (unlisted, noindex)
design/notes/              COPY.md, indie-study/, steam-study/, résumé PDF build, field notes, HANDOFF (history)
design/concepts.html, archive/  motion concepts and retired directions (reference only)
```

## Thrive (`/thrive/`)

Peter's customer-insights tool. Linked from Side Projects only, `noindex`, card copy names no team or client. Own design system (Fraunces / IBM Plex); only the no-explainer rule applies.

- **Everything in `thrive/data/` is encrypted** (AES-256-GCM, key from the team passphrase via PBKDF2-SHA256, 600k iterations, salt in `data/meta.json`). The repo is public: never commit plaintext transcripts, quotes or the passphrase anywhere, including commit messages.
- Add transcripts on the page (fine-grained GitHub token, kept in that browser) or with `THRIVE_PASS=… python3 thrive/tools/vault.py add file.txt --title … --who … --date …`.
- Analysis happens in chat: `vault.py dump` → code verbatim excerpts against the codebook → `vault.py publish analysis.json` (refuses non-verbatim excerpts) → commit. Shape: `{project, codebook:[{id,name,definition,include,exclude}], interviews:{<id>:{title,who,date,words,summary,excerpts:[{t,th,s}]}}, synthesis:{md,quotes:{Q1:{i,x}}}, notes}`.

## Field notes

A scheduled task ("Portfolio field notes", Sundays 5:38pm Pacific) writes `design/notes/field-notes.md` on a `field-notes/YYYY-MM-DD` branch from `design/notes/sources.md` and messages Peter. It never touches `main` or site files.
