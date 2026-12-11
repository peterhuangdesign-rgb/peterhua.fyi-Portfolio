"""Write design/notes/COPY.md: every line of site text (from raw3.json, extracted from the branch) + the 11 Dec changelog."""
import json, re, html
REPO = "/home/claude/peterhua.fyi-portfolio"
raw = json.load(open("/home/claude/copy/raw3.json")); ch = json.load(open("/home/claude/copy/changes.json"))
app = open(f"{REPO}/site/app.js").read()
story = re.findall(r'\{s:"([^"]+)"', app[app.index("const STORY"):app.index("];", app.index("const STORY"))])
clean = lambda s: re.sub(r"\s+", " ", html.unescape(s or "")).strip()
cell = lambda s: clean(s).replace("|", "\\|")
PAGES = [("chrome", "Rail and bottom bar"), ("home", "Home"), ("research", "Research"),
         ("connection", "Technology and Well-being (with Wayfarer)"), ("resilience", "Personality, resilience, and life satisfaction"),
         ("career-faith", "Career within spirituality and religion"), ("design", "Design"), ("glenergy", "Glenergy"),
         ("profile", "Profile"), ("resume", "Résumé"), ("contact", "Contact"), ("fun", "Side Projects"),
         ("indie", "What 40 indie hits and 40 misses look like"), ("heuristics", "Heuristic evaluation for games")]
ADAPT = {"GP-05": "Adapted to 80 games (Key finding)", "GP-14": "Adapted to 80 games (lesson 1)", "GP-15": "Adapted to 80 games (lesson 2; Peter's last sentence kept word for word)",
         "GP-16": "Adapted to 80 games (lesson 3)", "GP-17": "Adapted to 80 games (lesson 4; “Detail draws the eye first.” kept)", "GP-18": "Kept, now says “Among hits” (lesson 5)",
         "GP-19": "Adapted to 80 games (lesson 6)", "FN-03": "Adapted to 40 + 40; “visuals presentation that indicates” → “visual presentation that indicate”",
         "HM-13": "Home only; Profile “Next” line unchanged"}
out = ["# Portfolio copy",
       "",
       "Every line of text on peterhua.fyi, page by page, plus what changed and why. Generated 11 Dec 2026 from branch `copy-edits-and-merge` with `/home/claude/copy/extract3.py` (Playwright walks each route) and `gen_copymd.py`. Chart labels, tooltips, data tables and the indie Detail card are drawn from data and left out. Regenerate after any copy change.",
       "",
       "## How Peter edits (follow these when writing new copy)",
       "",
       "Taken from his edits in the “Portfolio copy review” doc, 11 Dec 2026.",
       "",
       "- Plain factual statements. No slogan-style bold leads (“There is no winning look.”, “Warm beats cool.”) and no advice to the reader (“Pick a look…”).",
       "- No marketing words or jargon: “capsule” became “potential purchase”; “ubiquitous” went.",
       "- Join clauses with a colon, not an em dash (“Play first: Get familiar…”).",
       "- Precise verbs: players “perceive” a game, not “receive” it.",
       "- Add the specific: “2 psychology professors”, “haptics and audio”, “130 sessions” (not “about 130”).",
       "- Title case for disciplines and named methods: Applied Psychology, Research and Design, Well-being, Game Psychology, Pixel Art, Haptic Feedback, Agile Methodologies.",
       "- Frame games work around how players perceive, review or purchase a game.",
       "- Wording that felt disjointed and was cut: stacked qualifiers, two-part slogans, sentences that tell the reader what to conclude.",
       "",
       "## Changelog, 11 Dec 2026",
       "",
       "### Structure",
       "",
       "- **Fun → Side Projects:** rail and bottom-bar label, page title, tab title, back links on the indie and heuristics pages.",
       "- **Wayfarer merged into the Technology and Well-being paper** (`connection`). The page runs: paper sections → **Connection** (how the interview findings became Wayfarer: a four-step line and a findings → design-decisions map) → the Wayfarer part (title with the 1st-place mark, Prompt, key finding, stats, hero, meta) → Wayfarer's Problem, Purpose, Process, Testing, Solution, Future, Gallery, with their original wording. `#wayfarer` still works: it opens the paper and scrolls to the Wayfarer part. Home now shows two cards (the paper and Glenergy); the Design list still shows Wayfarer.",
       "- **Indie study:** 40 games that flopped or didn’t land were added beside the 40 hits. New sections Comparison and Styles; Trends, Looks, Detail, Play and Method rebuilt for both groups; the old Reception chart (hits only) moved into Method’s data tables.",
       "",
       "### Copy edits from the review doc",
       "",
       "| ID | Before | After | Status |", "|---|---|---|---|"]
for r in ch:
    after = clean(r["edit"]) or clean(r["cur"])
    if r["id"] == "HM-13": after = clean(r["edit"]) or after
    out.append(f"| {r['id']} | {cell(r['orig'] or '(new line)')} | {cell(after)} | {ADAPT.get(r['id'], 'Applied')} |")
out += ["", "## Current text", "", "### Story (`#story`, opened from Profile)", ""] + [f"{i+1}. {s}" for i, s in enumerate(story)]
for key, title in PAGES:
    rows = raw.get(key, [])
    out += ["", f"### {title} (`#{key}`)" if key != "chrome" else f"### {title}", ""]
    out += [f"- {clean(x['t'])}" for x in rows]
open(f"{REPO}/design/notes/COPY.md", "w").write("\n".join(out) + "\n")
print(len(out))
