# Field notes

Weekly notes on AI, product, design and research, and what they could mean for peterhua.fyi.
Behind the scenes: never link from the site. Newest edition first. Sources: `sources.md`.

Rules for every edition:
- Paraphrase. Quotes under 15 words, one per source, with the source named.
- Each finding says which lane it helps: research, design, human factors, or all.
- Suggestions are suggestions. Nothing here changes the site until Peter says so; never write site copy in Peter's voice.
- A suggestion that would break a hard rule in `CLAUDE.md` is marked as a conflict instead of proposed.

---

## 20 Dec 2026

Read (published after 13 Dec, full transcripts unless noted): First of Kind, Jordan Singer, "Lil Empire" (posted around 15 Dec); Dive Club, Alex Cornell, "The Prototype That Became Muse" (16 Dec); NN/g videos "UX Context Design" (17 Dec) and "Segments, Cohorts, and Funnels" (14 Dec), and the NN/g UX Podcast with Tanner Kohler, "Find the Sludge" (around 18 Dec); Lenny's Podcast with Gemini's head of post-training (around 15 Dec, skimmed for taste, design and users); Latent Space, "How Harbor Became the Standard for AI Agent Evals" (around 15 Dec, skimmed); South Park Commons, Aesona founders on "individual alignment" (around 16 Dec, skimmed); AI Engineer talks by Alex Lebedev (PostHog), Patrick Debois (Tessl), and Stephen and Cassandra Chin (all around 14–15 Dec, skimmed for review and trust); Figma on Figma, "Community Riffs with Code Layers" (around 16 Dec); YC, DoorDash co-founder Andy Fang (around 15 Dec, skimmed); startup.jobs UX researcher listings (14–17 Dec). Captions are automatic: names may be misspelled, and dates from "N days ago" labels are approximate.
Nothing new: Dwarkesh (newest is two weeks old), FDA (human factors guidance still the May 2026 final), HFES (no new symposium or newsletter items found), Config (only Figma's channel videos above). Every, Import AI, The Pragmatic Engineer and Stratechery: no new items found by search this week. The December HN "Who is hiring?" thread and the Mean CEO December trends post came out before the cutoff (1 Dec and 6 Dec) and were covered in the first edition. No terms-acceptance blocks this week.

### Findings

1. **Review is the new bottleneck.** Jordan Singer (Mainframe; First of Kind) says agents now produce more than people can check: "reviewing the work that they're doing is truly becoming the bottleneck." His company is building around that last step: what changed, and can you trust it enough to approve. At AI Engineer, Stephen and Cassandra Chin showed agent-written pull requests that overstate what they did, and a pipeline that checks each claim against evidence. *Human factors, research.*
2. **Agents invent the states nobody designed.** Singer says that even with the spec in hand, agents make up modals, empty states and "disconnected" states on their own, and those are the poorly designed parts he ends up fixing. Designers still own the last 10%: the edge cases. *Design.*
3. **Looks alone didn't keep users.** Singer's team spent close to a year on Cobot, an agent app with a nostalgic, skeuomorphic look. The look got people in, but the models and harness underneath decided whether they stayed, and they didn't. His lesson as a design founder: care about design without letting it crowd out talking to customers. *All lanes.*
4. **The next reader of research may be an AI.** NN/g's "UX Context Design" argues that when PMs and engineers generate designs with AI tools, research has to reach the model, not just people: "the reader of your research is an AI." The proposed form is a plain text file (a "ux.md" beside Google's design.md). It holds findings written as constraints, a glossary of users' own words, and "world models" such as a nurse interrupted mid-task. NN/g calls it a hypothesis to test. *Research, human factors.*
5. **Averages hide the users you're failing.** NN/g's "Segments, Cohorts, and Funnels" tells of an e-commerce client whose discount-ad cohort looked like its best customers on first visit. Followed over time, they bought once and left, and after the discount some cost money to acquire. The point: break a headline number down by who users are and how they arrived. *Research.*
6. **Decision difficulty is the decision plus the person.** Tanner Kohler (NN/g UX Podcast) watched people choose cars, fridges and more, and sorts "sludge" into two groups. One is the decision's structure: number of options, how alike they look, how many attributes, how many choices in a row. The other is the person: experience, how much is at stake, time pressure, how clear their criteria are. He also argues that whether a design feels deceptive depends on the user's mental model, not just a list of dark patterns. *Research, human factors; close to Peter's psychology training.*
7. **Overwhelmed people stop judging.** Aesona's founders (South Park Commons) say that when an agent produces more than people can read, they auto-accept, which in effect says their own taste and judgment don't matter. Human factors would call it automation complacency, the other side of the "earned autonomy" talk in the last edition. *Human factors.*
8. **Turning taste into criteria is research work.** Gemini's head of post-training (Lenny's Podcast) says the job is converting subjective "feel" into measurable targets while still hearing experts and harsh critics. Google designers make example artifacts for the model to learn from. On Latent Space, the Harbor episode described tasks checked by several reviewers, one with domain expertise, and turning "I like A over B" into a written rubric. PostHog's Alex Lebedev (AI Engineer) built his code-review benchmark from 33 real past incidents. *Research.*
9. **Onboarding is the cleanest thing to test.** Alex Cornell (Meta, Dive Club) says every onboarding tester is a genuine first-time user, so testing gives the same signal as a real new user. Muse's chat-led onboarding came from asking how a capable human assistant would introduce itself and earn trust over time. His first question for agents was always "what is my agent doing?", which led to a status line and an activity view. He also set simple design rules early, so others could apply them once the team grew. *Design, research, human factors.*
10. **Research listings are steady, requirements unseen.** startup.jobs added four UX researcher roles on 14–17 Dec: Lokal (Bengaluru), Serko (Seattle), TOPdesk (Budapest) and GoTo (Hungary, six-month contract). As before, the listing pages show no requirements. An undated Heartflow "Staff Human Factors Engineer" listing shows the regulated bar plainly: 8+ years, owning summative validation for FDA submissions, IEC 62366-1, task analysis and use-FMEA. It's far above entry level, but it shows what the human factors lane builds toward. *Human factors, research.*

### Suggestions for peterhua.fyi

- [ ] In one research case, consider stating two or three key findings as plain constraints a team (or a tool) could act on, next to the evidence for each (finding 4). Needs Peter's facts and wording.
- [ ] In one design case, show the states beyond the main path that Peter designed: empty, error, offline, first-run (findings 2, 9). Only if they exist in his work. Needs Peter's facts.
- [ ] In a data story (#indie or #sells), check whether one headline figure hides a split by segment or cohort that the data already supports (finding 5). Any chart must meet `DESIGN.md` §7. Needs Peter's decision; no new numbers without his data.
- [ ] Extended from last edition: for each research case, add one line on how findings were checked, including whether a second person coded or reviewed and whether a rubric or codebook decided the calls (findings 1, 8). Needs Peter's facts.
- [ ] Extended from last edition: the human factors piece on trust calibration and earned autonomy could also cover automation complacency and the "what is my agent doing" question (findings 1, 7, 9). Situation Aware first, not the site.
- [ ] If a case involved a choice or sign-up flow, consider naming which user characteristics the research found mattered (experience, stakes, time pressure) rather than only the screens (finding 6). Needs Peter's facts.
- [ ] Carried over, corrected: where a design case shipped (Glenergy), say what happened after: who used it and whether anything was measured; if nothing was measured, say so. Chorvivo was named here last week, but it is confidential and never a project page (`CLAUDE.md` rule 7), so it's dropped. Needs Peter's facts.
- [ ] Carried over: in one design case, show the research finding that shaped a specific design decision, side by side. Needs Peter's facts.
- [ ] Carried over: for each design case, name what was tested and with how many people (Wayfarer's moderated test has no count yet). Needs Peter's facts.
- [ ] Carried over: add one research case from paid work (DOROT or Designity): question, method, finding, what changed. Needs Peter's facts.
- [ ] Carried over: post the codebook as a short piece on Situation Aware once Peter is ready. Not on the site yet.
- [ ] Carried over: consider an AI-related research artifact (e.g. the Concord-based project) from the research side.
- Conflict: showing test counts or reviewer counts as a row of big numbers ("5 users · 3 rounds · 2 coders") would be a stat triplet (`CLAUDE.md` rule 4). Put counts in the Method text instead.
- Conflict (restated from last edition with the current rule number): a narrated walkthrough or "how to read this" note beside a chart is explainer text (`CLAUDE.md` rule 2). Keep checking notes inside the case's Method section.

### Source changes

- Dive Club: the `@diveclub` handle resolves to an unrelated channel. Use the show's YouTube playlist `PL2DbLR8bHWVsTmjhN08Mdtbo4LGHctoIc` with `youtube-com` `videos/playlist_videos`, or dive.club's home page.
- South Park Commons and Latent Space: YouTube handles `@southparkcommons` and `@LatentSpacePod` work with `videos/channel_videos`; worth listing in sections 1 and 2.
- NN/g: `nngroup.com/articles/` lists items with dates and was the most useful page this week; it also links the podcast. Repeating last edition's suggestion to name it in section 5.
- Hacker News: `hnhiring.com/<month>-<year>` indexes the monthly thread; the next one (January 2027) posts around 1 Jan.
- Product Hunt "Startup Roles": search found threads only up to September 2026. It may have stopped; check before relying on it.
- Human factors listings: individual startup.jobs listings (e.g. Heartflow) show requirements where the role pages don't. Consider adding a human factors search to section 4 or 5.

---

## 13 Dec 2026

Read (published after 10 Dec): Jeff Patton on Lenny's Podcast (13 Dec, full transcript); NN/g, "AI for UX: Getting Started with 6 Core Proficiencies" (Tanner Kohler, 11 Dec); AI Engineer talks by Luke Alvoeiro (Factory) and Lucas Meijer (both posted 11–12 Dec, full transcripts); Figma's "Build with full context using Code Layers and Specs" demo (posted around 10–11 Dec); startup.jobs UX researcher listings (10–11 Dec). Captions are automatic: names may be misspelled.
Nothing new: First of Kind (newest is still the Kuyda episode, read last edition), Dive Club, South Park Commons, Dwarkesh, Latent Space, Every, Import AI, HFES, FDA (the human factors guidance was last finalised in May 2026). No terms-acceptance blocks this week.

### Findings

1. **Building is not the hard part.** Jeff Patton (User Story Mapping author, Lenny's Podcast) says AI lets teams "do dumb things faster." He judges a team by two habits: talking with users at least weekly, and checking whether a release actually helped them. He also tells output, outcome (the user's benefit) and impact (the business's benefit) apart. *Research; all lanes.*
2. **Mixed methods, framed as clinical practice.** Patton compares good product work to doctors' SOAP notes: gather subjective and objective data, assess, treat, then follow up. Relying on an AI voice-of-the-customer summary alone is malpractice in his telling, because the model doesn't feel a user's struggle the way an observer does. *Research, human factors.*
3. **Hire for motivation, not tools.** Patton looks for people who care about the work, lead without authority, collaborate well, and show they have taught themselves new skills before. He says tool skills go stale fast anyway. *All lanes.*
4. **Journey maps show today; story maps imagine tomorrow.** Patton separates the two and says AI agents now show up as actors in a map, with their own steps and concerns. *Design, research.*
5. **Checking AI's work is a core skill.** NN/g (Tanner Kohler) lists six AI proficiencies for UX work and puts verification at the centre: spot-check quotes and numbers against the original transcripts or data, keep humans on synthesis, and earn reduced review over time. *Research.*
6. **Autonomy is earned in levels.** Luke Alvoeiro (Factory, AI Engineer) describes agent work moving from a human checkpoint at every stage up to full auto-merge, one level at a time, as people watch the work. The bar is the "regret-free merge rate," compared side by side for agent and human changes, as with letting self-driving cars on the road. This is levels of automation and trust calibration, classic human factors. *Human factors.*
7. **"Cognitive ergonomics" for AI operators.** Lucas Meijer (AI Engineer) designs his agent tools around his own mental bandwidth: decisions written as statements he can accept or reject, agents that open their work at the exact screen to check, and a fixed design catalog so agents stop inventing UI. He also has agents test a product as a naive user and report findings as narrated video. *Human factors, design.*
8. **Research context on the design canvas.** Figma's Code Layers and Specs demo shows a usability-test meta-analysis summarised into a spec, linked to the PRD and code prototypes, then handed to an agent. The findings that shaped the design (one-handed typing, slow connections) stay visible next to it. It's Figma demoing its own product. *Design, research.*
9. **Research hiring is thin but present.** startup.jobs listed three Lead UX Researcher roles (Austin, SF, NYC) and a Staff UX Researcher at Coder on 10–11 Dec. Pollen posted a combined Senior UX Researcher / Designer role. The listing pages don't show requirements, so this week gives no new evidence on what hires are asked to show. *Research.*

### Suggestions for peterhua.fyi

- [ ] For each research case, add one line on how the findings were checked (e.g. quotes matched to transcripts, a second coder, numbers rerun) (findings 2, 5). Needs Peter's facts.
- [ ] Where a design case shipped (Chorvivo, Glenergy), say what happened after: who used it and whether anything was measured. If nothing was measured, say so (finding 1, and last edition's "landing"). Needs Peter's facts.
- [ ] Human factors lane: consider a short piece on trust calibration and earned autonomy in AI agents, read against the human factors literature (findings 6, 7). Could be the AI-related research artifact carried over below; Situation Aware first, not the site.
- [ ] In one design case, show the research finding that shaped a specific design decision, side by side (finding 8). Needs Peter's facts.
- [ ] Carried over: for each design case, name what was tested and with how many people (Wayfarer's moderated test has no count yet). Needs Peter's facts.
- [ ] Carried over: add one research case from paid work (DOROT or Designity): question, method, finding, what changed. Needs Peter's facts.
- [ ] Carried over: post the codebook as a short piece on Situation Aware once Peter is ready. Not on the site yet.
- [ ] Carried over: consider an AI-related research artifact (e.g. the Concord-based project) from the research side.
- Conflict: a narrated walkthrough or "how this was checked" note beside charts would be explainer text (CLAUDE.md rule 9). Keep checking notes inside the case's Method section as content, not as reading instructions.

### Source changes

- Dive Club: a web search for the show returns scuba podcasts. List episodes from podwise.ai/podcasts/2291 or podscan.fm/podcasts/dive-club instead.
- The Pragmatic Engineer: the 2026 sitemap shows no dates. Use the newsletter home page.
- startup.jobs: `startup.jobs/roles/ux-researcher` shows dates but not requirements. Open individual listings, or add Wellfound's UX researcher role page.
- Consider adding NN/g's articles page (dated, weekly) explicitly to section 5. It currently says only "Nielsen Norman Group".

---

## 10 Dec 2026 (first edition)

Read: 15 First of Kind episodes (Seasons 2–3, Feb–Dec 2026, automatic captions); Config 2026 and AI Engineer coverage; December startup hiring threads and trend posts; the HFES Health Care Symposium program; and a teardown of David Lafond's portfolio (MIT M.Arch, now "product builder").

### Findings

1. **"Landing" beats shipping.** Guillermo Rauch (Vercel, First of Kind S3): land work by setting a business outcome at the start and judging against it. *All lanes.*
2. **Trust is earned by showing why.** Katie Dill (Stripe): transparency about why a product recommends something; quality and craft build trust. She borrows architecture's *parti*, one core idea held through the details. *Research, human factors.*
3. **Interview, prototype, assume you're wrong.** Sam Stephenson (Granola) interviewed people, built small prototypes, and expected each to fail so they'd learn fast. *Research, design.*
4. **Psychology codified into AI products.** Eugenia Kuyda (Replika, Wabi) built an internal guide to what makes a good conversation from therapists and coaches; Carl Rogers' *On Becoming a Person* shaped her most. *Research; matches Peter's technology and connection work.*
5. **Portfolios hide speed; work trials don't.** Dylan Babbs (Profound) hires through paid work trials. His three skills: understand the business, judge visual quality, build. Posting real work on X travels further than a portfolio site. *All lanes.*
6. **Code as the shared material.** Ryo Lu (Cursor) and Karri Saarinen (Linear): the real feel of software shows only once built. Config 2026 put code layers, motion and shaders on Figma's canvas. *Design.*
7. **Range can be the reason to hire.** Everett Katigbak was hired because his broad portfolio didn't fit the role's shape. *All lanes.*
8. **Seniors decide precisely; juniors make more.** Diego Zaks (Ramp): seniority shows as precision of decisions; juniors at Ramp run real work early. *All lanes.*
9. **Startups hire on proof of work.** December trend posts and hiring threads: rising demand for design engineers, AI engineers and product builders; narrower titles (e.g. "UX designer") falling; "we care about what you've built." *Design; research roles at frontier AI companies ask for strong qual and quant.*
10. **Human factors is moving into AI.** The HFES Health Care Symposium (NYC, March 2026) ran tracks on AI/ML, LLM clinical decision support and wearable health apps, and a workshop on AI and the future of usability testing. *Human factors.*

### Suggestions for peterhua.fyi

- [x] Lead each case with its aim, then the key finding (done 10 Dec).
- [x] Mark untested directions as untested (done 10 Dec: Technology study, Glenergy).
- [x] One working, interactive piece from real data (done 10 Dec: the codebook).
- [ ] For each design case, name what was tested and with how many people (Wayfarer's moderated test has no count yet). Needs Peter's facts.
- [ ] Add one research case from paid work (DOROT or Designity): question, method, finding, what changed. Needs Peter's facts.
- [ ] Post the codebook as a short piece on Situation Aware once Peter is ready (finding 5). Not on the site yet.
- [ ] Consider an AI-related research artifact (e.g. the Concord-based project) to meet finding 9 and 10 from the research side.
