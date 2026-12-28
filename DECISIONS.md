# Decisions

What was decided for peterhua.fyi and why, newest first. One line each. Add a line whenever Peter decides something that a later chat could undo by mistake. Older detail: `design/notes/HANDOFF.md` (Oct–Nov 2026).

| Date | Decision | Why / note |
|---|---|---|
| 2026-12-28 | Home: "Next" removed from the fact row | Peter |
| 2026-12-28 | Quotes: no Pause button; they still hold while hovered or focused | Peter. Note: WCAG 2.2.2 asks for a way to pause content that changes on its own for more than 5 s |
| 2026-12-28 | Quotes in the rail above Résumé / Email (on phones, on Home above the same buttons), taking turns: "If I had asked people what they wanted, they would have said faster horses." (Henry Ford) and "Making the Impossible Inevitable" (Anonymous) | Peter asked for plain "Henry Ford" and darker, lighter-lined, simpler styling |
| 2026-12-28 | The Game Awards page is titled "The Game Awards: Engagement" | Peter |
| 2026-12-28 | Side Projects: the Game Awards trailers data page (`#tga`) published from `feature/indie-games`; that branch's map, Indie Games / Tools / Music grouping and Music player were not taken | Peter: publish the Game Awards page, remove the music player |
| 2026-12-15 | Home: no GPA in the fact row (résumé page and PDF keep 3.57 / 3.73); Next reads "Master’s and Research" | Peter. Supersedes the 10 Dec "no copy promises a master’s" line for Home |
| 2026-12-15 | Blog removed for good: rail and bottom-bar item, `#blog` routes, `site/blog.js`, `/blog/` pages and the post data; the Steam page no longer links to it. Don't bring it back | Peter: "remove the blog, this is a final decision." Old `#blog` links fall through to Home |
| 2026-12-15 | Stone journal drawing stays the river balance (`cairn`) from Peter's stone photo; the six-option exploration was not used | Peter: "just keep the one before" |
| 2026-12-15 | One theme: Land, white, on every device and page; Sea, the theme picker and a device-following Night theme (live about 15 minutes) removed | Peter: "the theme should just be white from now on, keep it white across all cases" |
| 2026-12-15 | Chart colours are validated on Land only | Follows from one theme |
| 2026-12-15 | Stone journal gets a case page (`#stone`) ending on the prototype with an onboarding tour | Side-project case; facts from the prototype's spec and test log |
| 2026-12-14 | Side Projects: Stone journal added; Speakeasy and Iceberg removed (files unlisted under `fun/`) | Peter |
| 2026-12-14 | (Superseded 15 Dec: blog removed) Blog section added to the rail; first post "What sells an indie game on Steam: 10 measures"; Side Projects gets the Steam census page (`#sells`) | Data pages are JSON built by script (`design/notes/steam-study/`), rendered by `site/datapage.js` |
| 2026-12-14 | Docs split into an entry file (`design/notes/CLAUDE-draft.md` until Peter copies it to the root `CLAUDE.md`, which this environment can't edit), `DESIGN.md` (system), `DECISIONS.md` (this log), `design/notes/COPY.md` (all text); `design/system.html` shows the components live | One entry file for every chat; details where they belong |
| 2026-12-12 | Home always shows three projects; the third is the resilience paper (mixed methods) | Peter. Card image is drawn from the case's own charts |
| 2026-12-12 | Agent oversight and Open questions removed from Side Projects | Peter. `fun/oversight/` stays, unlinked |
| 2026-12-11 | Wayfarer merged into the Technology and Well-being paper: paper → Connection → Wayfarer part; `#wayfarer` opens it there | The design acted on the paper's findings; Wayfarer's wording kept |
| 2026-12-11 | "Fun" renamed "Side Projects" | Peter |
| 2026-12-11 | Indie study compares 40 hits with 40 misses (seeded random draw: 20 didn't land, 20 flopped) | Peter asked for an equal number of misses; method in `design/notes/indie-study/` |
| 2026-12-11 | Copy follows Peter's edits: plain facts, no slogans or advice, colons not em dashes, title case for disciplines | From his review-doc edits; see `DESIGN.md` §9 |
| 2026-12-11 | Steam and SteamSpy data come from the shell (allowed domains) or pasted URLs; Firecrawl is out of credits | Works without approvals; raw responses cached |
| 2026-12-11 | Heuristic evaluation for games page added under Side Projects | Method intro with a downloadable template |
| 2026-12-10 | Side Projects page: one line drawing per card; Thrive linked from here only; Idle and Glass study removed | Peter |
| 2026-12-10 | Positioning: open to research and design roles; no copy promises human factors or a master's | Peter hasn't committed to either |
| 2026-12-10 | Case pages open with Aim, then Key finding | A skimmer sees what was asked and what came of it |
| 2026-12-10 | A claim that outruns its sample gets one plain caveat line (Glenergy); the Technology study's note was removed by Peter | Say what was tested; don't re-add the removed note |
| 2026-12-10 | Technology paper gets an interactive codebook from its appendix | Shows method, not just results |
| 2026-12-10 | Every visit opens on Home; the scroll story is optional and unlinked | Recruiter speed |
| 2026-11-30 | Thrive lives at `/thrive/`, unlisted, `noindex`, data encrypted | Customer-insights tool; repo is public |
| 2026-11-09 | Chart standard set by the case charts; no explainer text in any design | Peter |
| 2026-11-09 | Section headings in display 24px with more air between sections | Reviewer feedback |
| 2026-10-25 | Background drawn once per page (still); no cursor lens, drift or wipe | Calm, readable, cheap on battery |
| 2026-10-25 | Animated logo pairs fixed to four; all weight 500 | Others read as corny or changed weight mid-loop |
| 2026-10-24 | Context line (lowercase, " / ") under every title; square arrow box replaces "Open case" | One pattern for every card and entry |
| 2026-10-24 | Home cards show title, context line and one picture; no dates or descriptions | Scan speed |
| 2026-10 | Logo "p over h" with a horizontal bar, logo only | A slash read as "or"; the bar as a site-wide device was reverted |
| 2026-10 | Two themes, Land and Sea; Sky removed | Superseded 15 Dec: Land only |
| 2026-10 | Chorvivo stays on Profile and the résumé only, as Founding Designer | Confidential |
| 2026-10 | The line "I check the context before I apply the rule." never appears | Peter |

## Rejected (don't redo)

Fused or slashed logos, "peterhua" wordmarks; featured projects as cards side by side; bento grid; terminal layout; ink line-drawing headshot; full-screen logo hero; first-visit intro; scroll-scrubbed story drawing; uppercase kicker above titles; inline "→" and "Open case" text buttons; left-border callouts; empty striped placeholders; numbered "What guides me?"; paper title page as a Home picture; light (300) rolling words in the logo; "Head of design" for Chorvivo; separate Profile copies of résumé data.
