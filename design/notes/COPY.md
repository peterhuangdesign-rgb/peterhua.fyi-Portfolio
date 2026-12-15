# Portfolio copy

Every line of text on peterhua.fyi, page by page, plus what changed and why. Generated 11 Dec 2026 from branch `copy-edits-and-merge` with `/home/claude/copy/extract3.py` (Playwright walks each route) and `gen_copymd.py`. Chart labels, tooltips, data tables and the indie Detail card are drawn from data and left out. Regenerate after any copy change. Rail, Side Projects and the three Steam-study pages re-extracted 14 Dec 2026 with the same walker (`design/notes/steam-study/`); other pages are as of 11 Dec.

## How Peter edits (follow these when writing new copy)

Taken from his edits in the “Portfolio copy review” doc, 11 Dec 2026.

- Plain factual statements. No slogan-style bold leads (“There is no winning look.”, “Warm beats cool.”) and no advice to the reader (“Pick a look…”).
- No marketing words or jargon: “capsule” became “potential purchase”; “ubiquitous” went.
- Join clauses with a colon, not an em dash (“Play first: Get familiar…”).
- Precise verbs: players “perceive” a game, not “receive” it.
- Add the specific: “2 psychology professors”, “haptics and audio”, “130 sessions” (not “about 130”).
- Title case for disciplines and named methods: Applied Psychology, Research and Design, Well-being, Game Psychology, Pixel Art, Haptic Feedback, Agile Methodologies.
- Frame games work around how players perceive, review or purchase a game.
- Wording that felt disjointed and was cut: stacked qualifiers, two-part slogans, sentences that tell the reader what to conclude.

## Changelog, 15 Dec 2026

- **Themes:** the Sea theme and the swatch picker are gone (Peter, 15 Dec). The site follows the device's light or dark setting: Land for light, Night (a dark Land, no teal) for dark. The rail foot now reads "Follows your device’s light or dark setting" (hidden on phones).
- **Side Projects:** the Stone journal drawing is redrawn from Peter's stone-balance photo: a round stone on a boulder, a slab balanced on its corner (earth accent), a half-disc on the slab's corner, river lines behind.
- **Stone journal case (`#stone`):** the Side Projects card now opens a case page (`DATA.stone` in `shared/core.js`, `PAGES.stone` in `site/app.js`) in the case structure: Aim, Key finding, hero, meta row, then Problem, Constraints, Direction, Gate, Testing, Product, Onboarding, Limits, Prototype. It ends on "Open the prototype" → `fun/stone/?tour=1`. All text is new and drafted from the prototype's spec and test log and its research doc; Peter to edit. Images in `media/stone/` are rendered from the prototype and the design canvas boards with the real fonts.
- **Stone journal prototype:** a first-visit onboarding tour (welcome, then Check in, Home, Today, Wall, Places, Feelings, Research, Search and Settings, done), forced by `?tour`, replayed from Settings. Synced to the claude.ai artifact and to `fun/stone/`.

## Changelog, 14 Dec 2026

- **Blog:** new rail and bottom-bar item (sixth), `#blog` lists posts; first post `#blog/what-sells-an-indie-game` (Odds, Measures, Platforms, AI, Method, Sources). Share links `/blog/` and `/blog/what-sells-an-indie-game/`.
- **Side Projects:** new first card, What sells a game on Steam (`#sells`, share link `/sells/`): a census of 134,077 listed games and a 2% sample of 1,573. Copy and every number are built from the data by `design/notes/steam-study/build_site.py`.
- **Side Projects:** Speakeasy and Iceberg cards removed (Peter, 14 Dec); their files stay unlinked under `fun/`. New card Stone journal (`fun/stone/`, a static copy of the "Stone journal prototype" artifact; line drawing `cairn`), placed where they were, before Game soundtrack. Card line is new copy: the 30 check-ins / 14 days gate is `CRIT` in the prototype.

## Changelog, 11 Dec 2026

### Structure

- **Fun → Side Projects:** rail and bottom-bar label, page title, tab title, back links on the indie and heuristics pages.
- **Wayfarer merged into the Technology and Well-being paper** (`connection`). The page runs: paper sections → **Connection** (how the interview findings became Wayfarer: a four-step line and a findings → design-decisions map) → the Wayfarer part (title with the 1st-place mark, Prompt, key finding, stats, hero, meta) → Wayfarer's Problem, Purpose, Process, Testing, Solution, Future, Gallery, with their original wording. `#wayfarer` still works: it opens the paper and scrolls to the Wayfarer part. Home now shows two cards (the paper and Glenergy); the Design list still shows Wayfarer.
- **Indie study:** 40 games that flopped or didn’t land were added beside the 40 hits. New sections Comparison and Styles; Trends, Looks, Detail, Play and Method rebuilt for both groups; the old Reception chart (hits only) moved into Method’s data tables.

### Copy edits from the review doc

| ID | Before | After | Status |
|---|---|---|---|
| UI-01 | Peter Huang UX research / human factors, home | Peter Huang | Applied |
| UI-01b | (new line) | UX research / human factors | Applied |
| UI-06 | Fun | Side Projects | Applied |
| ST-03 | I studied applied psychology at NYU, fascinated by how people think. | I studied Applied Psychology at NYU, building a foundation in statistics on top of experience in non-profits and clinics. | Applied |
| ST-04 | At Nordoff-Robbins, I coded about 130 music therapy sessions and learned to observe behavior closely. | At Nordoff-Robbins, I coded 130 music therapy sessions and learned to observe behavior closely. | Applied |
| HM-02 | I’m a UX researcher trained in psychology and human-computer interaction at NYU. I’m curious about how we design safer systems and more effective experiences.I’m a UX researcher trained in psychology and human-computer interaction at NYU. I’m curious about how we design safer systems and more effective experiences.I’m a UX researcher trained in psychology and human-computer interaction at NYU. I’m curious about how we design safer systems and more effective experiences. | I’m a UX researcher trained in psychology and human-computer interaction at NYU. I’m curious about how we design safer systems and more effective experiences. | Applied |
| HM-09 | Open to research and design roles | Open to Research and Design roles | Applied |
| HM-10 | Technology and well-being: an independent interview study | Technology and Well-being: independent interview study | Applied |
| RS-01 | How Gen Z’s ubiquitous use of technology relates to mental health and well-being. The themes are technology, social connection, and life satisfaction. | How Gen Z’s use of technology relates to mental health and well-being. The themes are technology, social connection, and life satisfaction. | Applied |
| CN-14 | Gen Z’s ubiquitous technology use relates to negative consequences in mental health and well-being. Exploring how we can bolster mental health in this era is key to improving life satisfaction and purpose. | Gen Z’s ubiquitous technology use relates to negative consequences in mental health and well-being. Exploring how we can bolster mental health in this era is key to improving life satisfaction and purpose. | Applied |
| CN-16 | I chose to conduct user interviews because these topics are nuanced and difficult to capture through data. Quantitative data collected relates to hours of use; qualitative methods are key here to explore the underlying dynamics of technology use. | I chose to conduct user interviews because these topics are nuanced and difficult to capture through just quantitative data. Quantitative data collected relates to hours of use; qualitative methods are key here to explore the underlying dynamics of technology use. | Applied |
| CN-23 | Presented preliminary findings to a psychology class for critique and feedback | Presented preliminary findings to 2 psychology professors and presented to a psychology class for critique and feedback | Applied |
| CN-63 | An ethical scrolling mechanism | A scrolling accountability habit tracker | Applied |
| CN-64 | A social connectivity app | A program or intervention for individuals to bolster well-being | Applied |
| DS-01 | An app designed to accompany you on your walk. Asynchronous social connection and easy access to journaling. | An app designed to accompany you on your walk through haptics and audio. Asynchronous social connection and easy access to journaling. | Applied |
| WF-24 | Frictionless capture | Frictionless capture and Haptic Feedback | Applied |
| WF-25 | A home-screen widget and Apple Watch integration that allows users to record ambient audio or voice memos in two taps, bypassing the keyboard entirely to keep their eyes on the city. | A home-screen widget and Apple Watch integration that allows users to record ambient audio or voice memos in two taps, bypassing the keyboard entirely to keep their eyes on the city. Users also receive information about their environment through haptic and audio feedback. | Applied |
| PF-17 | As technology leaps further and further, our humanity is questioned again and again: What defines a human? What are the ideals we strive for? What makes us feel truly alive? My professional aspiration is to enhance the human experience with technology through observation, discussion, and analysis. | As technology evolves, we begin to ask: What defines a human? What are the ideals we strive for? What makes us feel truly alive? My professional aspiration is to enhance the human experience with technology through observation, discussion, and analysis. | Applied |
| RE-04 | B.S. Applied Psychology — · GPA 3.57 overall / 3.73 major | B.S. Applied Psychology · GPA 3.57 overall / 3.73 major | Applied |
| RE-10 | NowChorvivo | Chorvivo | Applied |
| RE-51 | With a founder and engineer at Chorvivo, licensed therapists at Nordoff-Robbins, and stakeholders at Designity | Agile Methodologies and Cross-functional communication | Applied |
| FN-01 | Game psychology | Game Psychology | Applied |
| FN-03 | Why games hold us: the psychology and human factors behind them. First study: what 40 indie hits look like, and whether it matters to players. | What do 40 successful indie games look like on Steam? Are there any patterns in the visuals presentation that indicates higher purchase rate? | Adapted to 40 + 40; “visuals presentation that indicates” → “visual presentation that indicate” |
| FN-07 | A starting structure for inspecting a game's usability with Pinelle, Wong and Stach's ten heuristics: how they were built, how to apply them, and a template to copy. | A guideline for heuristic evaluation for video games. Using Pinelle, Wong and Stach's ten heuristics, a template for UX Research and GUR was built. | Applied |
| FN-10 | Code interview transcripts against a shared codebook; every count is computed from the coding. Data stays encrypted behind a passphrase. | Code interview transcripts against a shared codebook; every count is computed from the coding. | Applied |
| FN-13 | Startup / In progress | visual exploration / In progress | Applied |
| FN-14 | A little room for two: seven small questions a night, and a wall that glows where you overlap. | A daily game, designed for couples in long-distance relationships. | Applied |
| FN-18 | Two people trade voice memos; the themes that keep coming up surface in one shared picture. | Themed analysis, voice journaling, a concept app for audio processing. | Applied |
| FN-24 | Writing and mixing music for a friend’s indie game. | Writing and mixing music for a friend’s TTRPG indie game. | Applied |
| GP-04 | Does the way an indie game looks relate to how players receive it? | Does the way an indie game looks relate to how players perceive it? | Applied |
| GP-05 | Indie hits look nothing alike, and none of nine visual measures shows a clear link with how players review them. | Indie games look nothing alike in visual style on the front page of Steam. Visual measures show little correlation to how players review or purchase them. | Adapted to 80 games (Key finding) |
| GP-14 | There is no winning look. — Across 40 hits, brightness runs from 8 to 62 out of 100, and none of nine visual measures tracks reviews. Pick a look for your game’s identity, not a formula. | Across 40 hits, brightness runs from 8 to 62 out of 100, and none of nine visual measures tracks reviews. | Adapted to 80 games (lesson 1) |
| GP-15 | Most hits live in the dark. — Median brightness is 28.5 of 100; 23 of 40 sit below 30, and near-black fills 32% of the average frame. A bright capsule is the minority in a row of dark ones. | Median brightness is 28.5 of 100; 23 of 40 sit below 30, and black fills 32% of the frame. Brightness is less of an indicator of game success: as long as the players can understand what's happening in the game, brightness doesn't matter. | Adapted to 80 games (lesson 2; Peter's last sentence kept word for word) |
| GP-16 | Warm beats cool. — Reds, oranges and browns cover 20% of the average frame, blues and teals 11%. Warm light against shadow is the common grade. | Reds, oranges and browns cover 20% of the average frame, blues and teals 11%. | Adapted to 80 games (lesson 3) |
| GP-17 | Put the action where the detail is. — In 18 of 40 first screenshots the busiest region shows characters in action; only 4 lead with interface. Detail draws the eye first, so give it the moment you want remembered. 33 of 40 keep the HUD light or absent. | In 18 of 40 first screenshots, the busiest region shows characters in action; only 4 lead with interface. Detail draws the eye first. 33 of 40 keep the HUD light or absent. | Adapted to 80 games (lesson 4; “Detail draws the eye first.” kept) |
| GP-18 | Genre sets the light. — Casual games run brightest (median 38, 4 games) and strategy darkest (22, 6 games); action sits at 27. Small groups, but a capsule far off its genre’s light will read as a different kind of game. | Casual games run brightest (median 38, 4 games) and strategy darkest (22, 6 games); action sits at 27. | Kept, now says “Among hits” (lesson 5) |
| GP-19 | Pixel art is not a penalty. — It is the most common style here (17 of 40), with a median of 97.0% positive against 96.0% for painted 2D and 96.3% for 3D. | Pixel Art is the most common style here (17 of 40), with a median of 97.0% positive against 96.0% for painted 2D and 96.3% for 3D. | Adapted to 80 games (lesson 6) |
| GP-20 | Your first four screenshots are the sample. — These measures come from each game’s first four store screenshots, the ones Steam shows when a shopper hovers a capsule. Every game here is a hit, so the next test is hits against games that didn’t land. | These measures come from each game’s first four store screenshots, the ones Steam shows when a shopper hovers a potential purchase. | Applied |
| HE-19 | Merged into 12 problem categories — 40 | Merged into 12 problem categories | Applied |
| HE-20 | Technical: bugs, audio, video — 6 | Technical: bugs, audio, video | Applied |
| HE-21 | Engagement — 2 | Engagement | Applied |
| HE-22 | Found by one coder only — 2 | Found by one coder only | Applied |
| HE-H1 | (new line) | Consistent responses to the player’s actions: Hit detection, physics, movement and enemy behavior that behave predictably; the same input always gives the same result | Applied |
| HE-H2 | (new line) | Customizable video, audio, difficulty and speed: Graphics and sound options, difficulty levels, game-speed or pacing controls | Applied |
| HE-H3 | (new line) | Predictable, reasonable computer-controlled units: Teammate and unit AI, pathfinding, units that need extra commands to fix their mistakes | Applied |
| HE-H4 | (new line) | Unobstructed views suited to the current action: Camera angles per activity (combat, jumping, tight rooms), occlusion, camera lag | Applied |
| HE-H5 | (new line) | Skippable non-playable and repeated content: Cutscenes, dialogue and repeated sequences that can’t be skipped | Applied |
| HE-H6 | (new line) | Intuitive, customizable input mappings: Default bindings, genre conventions, remapping, device support, expert shortcuts | Applied |
| HE-H7 | (new line) | Manageable controls with the right sensitivity and responsiveness: Oversensitive or sluggish controls, input lag, real-world controls that don’t feel real | Applied |
| HE-H8 | (new line) | Information on game status: Health, location, objectives, teammates, enemies; enough to make decisions | Applied |
| HE-H9 | (new line) | Instructions, training and help: Tutorial, in-game help, defaults or recommendations for complex choices, docs for icons and systems | Applied |
| HE-H10 | (new line) | Easy-to-read visuals with minimal micromanagement: Maps, radar, icons, HUD clutter, telling interactive from decorative, hunting through menus | Applied |
| HE-26 | Play first — Get familiar with the game before inspecting it | Play first: Get familiar with the game before inspecting it | Applied |
| HE-27 | Set intent — Note what is meant to be hard, so challenge isn’t logged as a problem | Set intent: Note what is meant to be hard, so challenge isn’t logged as a problem | Applied |
| HE-28 | Inspect — Work through the heuristics one at a time, looking for mismatches | Inspect: Work through the heuristics one at a time, looking for mismatches | Applied |
| HE-29 | Log — Record each problem, where it happened, and the heuristic it breaks | Log: Record each problem, where it happened, and the heuristic it breaks | Applied |
| HE-30 | Rate — Give each problem a severity from 1 to 4 | Rate: Give each problem a severity from 1 to 4 | Applied |
| HE-32 | Merge — Combine duplicates, drop preferences and gameplay opinions, agree one severity | Merge: Combine duplicates, drop preferences and gameplay opinions, agree one severity | Applied |
| HE-33 | Count — Tally problems per heuristic, then confirm the worst with players | Count: Tally problems per heuristic, then confirm the worst with players | Applied |
| HE-86 | Pinelle, D., Wong, N., & Stach, T. (2008). Heuristic evaluation for games: Usability principles for video game design. CHI 2008, 1453–1462. doi.org/10.1145/1357054.1357282 ↗ | Pinelle, D., Wong, N., & Stach, T. (2008). Heuristic evaluation for games: Usability principles for video game design. CHI 2008, 1453–1462. | Applied |
| HE-87 | Nielsen, J. Severity ratings for usability problems. nngroup.com ↗ | Nielsen, J. Severity ratings for usability problems. | Applied |
| HE-88 | Desurvire, H., Caplan, M., & Toth, J. (2004). Using heuristics to evaluate the playability of games. CHI 2004 Extended Abstracts. doi.org/10.1145/985921.986102 ↗ | Desurvire, H., Caplan, M., & Toth, J. (2004). Using heuristics to evaluate the playability of games. CHI 2004 Extended Abstracts. | Applied |

## Current text

### Story (`#story`, opened from Profile)

1. Technology can bring us closer, or distance us from each other.
2. How we use this power depends upon how we research, develop, and apply it in society.
3. I studied Applied Psychology at NYU, building a foundation in statistics on top of experience in non-profits and clinics.
4. At Nordoff-Robbins, I coded 130 music therapy sessions and learned to observe behavior closely.
5. At DOROT, I analyzed data from 400+ older adults to find the usability and accessibility barriers in their programs.
6. At Designity, I ran usability tests and turned what users showed me into design recommendations.
7. Now, at Chorvivo, I lead design and research, from discovery interviews to user flows.
8. Safety-critical domains and human error have interested me since graduation, after realizing how AI infrastructure and its consequences have impacted fields such as healthcare, finance, and social well-being.
9. I believe that through quality, focused research, we can steer technology towards a better world for our friends, family, and future.

### Rail and bottom bar

- Peter Huang UX research / human factors, home
- Research
- Design
- Profile
- Contact
- Side Projects
- Blog
- Résumé
- Email
- Follows your device’s light or dark setting

### Home (`#home`)

- Hello! I’m Peter Huang.
- I’m a UX researcher trained in psychology and human-computer interaction at NYU. I’m curious about how we design safer systems and more effective experiences.I’m a UX researcher trained in psychology and human-computer interaction at NYU. I’m curious about how we design safer systems and more effective experiences.I’m a UX researcher trained in psychology and human-computer interaction at NYU. I’m curious about how we design safer systems and more effective experiences.
- Education
- NYU, B.S. Applied Psychology · GPA 3.57
- Minor: Integrated Design & Media (HCI)
- Now
- Founding Designer at Chorvivo
- Next
- Open to Research and Design roles
- Résumé
- Email
- Projects
- Technology and Well-being: independent interview study
- UX research + design / Research paper, Design-a-thon 1st place
- Glenergy
- UX design / Team project
- All research
- All design

### Research (`#research`)

- Research
- Technology and Well-being: independent interview study
- UX research + design / Research paper, Design-a-thon 1st place
- How Gen Z’s use of technology relates to mental health and well-being. The themes are technology, social connection, and life satisfaction.
- Personality, resilience, and life satisfaction
- UX research / Research paper
- How does neuroticism shape life satisfaction in young adults, and does resilience mediate that relationship?
- Career within spirituality and religion
- How does the Christian upbringing of one second-generation Mexican and Filipino man in the United States influence career choice?

### Technology and Well-being (with Wayfarer) (`#connection`)

- ← Research
- Technology and Well-being: independent interview study
- UX research + design / Research paper, Design-a-thon 1st place
- To what extent do relationships through technology relate to levels of subjective life satisfaction among emerging adults?
- Aim
- Mindful, purposeful, and social use of technology led to beneficial outcomes; lack of awareness, social comparison, and degraded critical thinking led to negative outcomes in subjective well-being.
- Key finding
- I interviewed 7 participants aged 19–24, analyzed their pain points with qualitative data, and translated the insights into an academic research paper after receiving critique from 2 psychology professionals.
- Role
- UX researcher, customer discovery, interviewer, UX designer
- Research
- 2 months, Oct – Nov 2025
- Design
- 2-day sprint, Apr 2026
- Team
- Peter H
- Tools
- Zoom, Figma, Figma Make
- Problem
- Gen Z’s ubiquitous technology use relates to negative consequences in mental health and well-being. Exploring how we can bolster mental health in this era is key to improving life satisfaction and purpose.
- Rationale
- I chose to conduct user interviews because these topics are nuanced and difficult to capture through just quantitative data. Quantitative data collected relates to hours of use; qualitative methods are key here to explore the underlying dynamics of technology use.
- Process
- Reviewed current psychological research
- Formulated an interview protocol
- Conducted 7 semi-structured interviews
- Analyzed descriptive data on human motivations
- Found insights through qualitative analysis, then grouped the themes in one table
- Presented preliminary findings to 2 psychology professors and presented to a psychology class for critique and feedback
- Participants
- Screen time (hours) and age
- Themes
- Three themes emerged through open and axial coding.
- Technology as a tool
- Utility
- Dependence
- Habit formation
- Lack of awareness of time
- Contrasts between in-person and digital connection
- Relationships within life satisfaction
- Strong relationships
- Conflicts with adapting to AI
- Improving
- Degrading
- Functional, usable, and useful for daily life
- Not being able to live without, a core necessity
- Engaging with devices frequently, without aim or purpose, and out of compulsion
- Losing track of time, forgoing responsibilities, forgetting tasks
- Non-verbal social cues, contextual clues, and accessibility
- Authenticity, reciprocal, warm
- Being useful, freeing up cognitive space, benefiting life
- Reducing creativity, intelligence, and ingenuity
- Words counted across all 7 interviews
- Findings
- Technology that Gen Z utilized consisted of AI, social media, and software.
- Led to beneficial outcomes
- Mindful use
- Purposeful use
- Social use
- Led to negative outcomes in subjective well-being
- Lack of awareness
- Social comparison
- Degraded critical thinking skills
- Outcome
- This study extended existing literature on tech use, grounded in modern constructs such as AI. Some individuals felt lonely, some felt stuck, and this study sought to explain why users felt this way and how to counteract these stressors.
- With more time and financial support, I would pursue this project further by designing interventions to bolster well-being among Gen Z.
- Implications
- These insights point to design directions related to addiction, ethicality, and mental wellness:
- A scrolling accountability habit tracker
- A program or intervention for individuals to bolster well-being
- An easy-access mental wellness wearable
- A third-space encouraging program
- Amidst the massive structural change of AI, students may also feel a sense of fear related to future directions in their careers and relationships. Companies are now identifying ways to utilize AI in their employees and workflow. This research connects to companies or students, informing many different design directions for different end goals.
- The research here acts as the foundation for any direction of design, led by the stakeholders in the business or problem.
- Paper
- If you’re curious about what this process looks like, I highly recommend reading the full paper.
- Technology in Social Contexts: Subjective Well-being in Young Adults
- Seminar in Applied Psychology II: Theory, Research, and Practice · NYU · Dec 2025 · 27 pages
- Read the paper ↗
- Download PDF
- Connection
- Wayfarer took this research further: a design that acted on its findings. The interviews showed that mindful, purposeful, and social use of technology supported well-being, while habit, lost time, and social comparison worked against it. Wayfarer was designed around that split.
- 7 interviews, Oct – Nov 2025
- 27-page paper, Dec 2025
- Wayfarer, 2-day sprint, Apr 2026
- 1st place, CU Design-a-thon 2026
- Habit formation · Lack of awareness of time
- Frictionless capture and Haptic Feedback
- Two taps to record; eyes stay on the city
- Opt-in, asynchronous social
- No live feed; friends’ traces are found on the map
- Mindful and purposeful use
- Location-based pings
- Reflection on how a perspective has changed over time
- Strong relationships · Contrasts between in-person and digital connection
- Purpose
- Emotional and social relationships within the user’s physical environment
- Apple Watch integration
- Capture without taking out the phone
- Wayfarer1st
- UX design / Design-a-thon, 1st place
- Design a digital application or product that reimagines one aspect of daily life.
- Prompt
- Users rejected text-based journaling, so I pivoted the UX strategy toward “frictionless capture” and “somatic grounding,” prioritizing screen-off interactions.
- Wayfarer’s mission is to bring people together, to build a more connected culture through reflection, observation, and presence.
- Winner
- CU Design-a-thon 2026
- 2 days
- Design sprint
- Focus
- UX design + research
- Date
- Apr 19, 2026
- UX designer, UX researcher, customer discovery
- Figma, Figma Make
- Gen Z is subject to manipulative tools like social media and doomscrolling to stay connected and entertained.
- To design an alternative to doomscrolling and addiction by encouraging emotional and social relationships within the user’s physical environment.
- Navigation apps are purely functional and prioritize efficiency, contributing to digital burnout and spatial amnesia. I hypothesized that designing a “spatial journal” could encourage users to take a slower look at their commute and experience “soft fascination” (Attention Restoration Theory).
- Initial screen sketches
- Wireframe ideation
- Testing
- I conducted moderated usability testing on my initial prototype, which relied heavily on text-based journaling and live social feeds.
- The users rejected the initial design. They noted that stopping to type a journal entry pulled them out of their physical environment, defeating the app’s purpose. They also found social notifications highly disruptive to the sanctuary of their walk.
- Solution
- A home-screen widget and Apple Watch integration that allows users to record ambient audio or voice memos in two taps, bypassing the keyboard entirely to keep their eyes on the city. Users also receive information about their environment through haptic and audio feedback.
- Social features are strictly opt-in and asynchronous. Friends' traces are left on the map to be discovered organically, transforming the city into a shared canvas without the pressure of a live feed.
- A system of gentle, location-based pings that notify users when they walk past a coordinate where they previously left an artifact, fostering reflection on how their perspectives have changed over time.
- Final screens
- Lock screen, Apple Watch, notifications and Control Center
- Future
- AI transcription
- Integrating an AI transcription service for premium users. This would take the frictionless audio recorded during the walk and automatically transcribe it into a searchable, text-based journal for deep reflection once the user is back home.
- Standalone watchOS app
- Expanding the Apple Watch complication into a standalone, fully functional watchOS app, allowing users to leave their iPhones at home completely while still capturing spatial memories.
- Institutional partnerships
- Exploring institutional partnerships (such as university wellness programs or corporate HR). Wayfarer could be licensed as a preventative mental health tool, encouraging physical movement and cognitive decompression for students and employees facing digital burnout.
- Gallery
- Event details ↗
- Pitch deck ↗
- Demo video ↗
- Previous
- Career & faith
- Next
- Personality & resilience

### Personality, resilience, and life satisfaction (`#resilience`)

- ← Research
- Personality, resilience, and life satisfaction
- UX research / Research paper
- How does neuroticism shape life satisfaction? In what ways do adults perceive neuroticism impacting life satisfaction?
- Aim
- Neuroticism was significantly, moderately, and negatively correlated with life satisfaction (r = −.474, p < .001).
- Key finding
- Role
- Researcher
- Method
- Survey (n = 52) + interview
- Date
- Aug 2025
- Course
- Research Methods II, NYU
- Rationale
- In our quantitative methods, life satisfaction is a self-report questionnaire about how close one’s life is to an ideal. In our qualitative methods, life satisfaction is a boundless, subjective, and ever-changing construct that evades rigid definition. Combining both supplements the data with a personal account that explains the dynamic.
- Measures
- Cronbach’s alpha by scale
- Process
- Ran a Cronbach’s alpha reliability test on each scale
- Built scale scores, reverse-coding the required items
- Ran descriptive statistics and bivariate Pearson correlations
- Followed Baron & Kenny: two simple regressions and one simultaneous regression, then a Sobel’s test
- Interviewed one young adult over Zoom, matching the survey’s age range
- Coded the interview into three themes and combined both sets of findings
- Result
- Variance in life satisfaction explained
- Correlation with life satisfaction
- Themes
- Resilience as maturity, expressed through action
- “Resilience, to me, is like being able to deal with setbacks in a positive way.”
- Neuroticism as a prerequisite for resilience
- “Maybe you just get so used to being neurotic that you become, like, highly resilient, because you learn how to solve problems that are insignificant very fast.”
- Life satisfaction is subjective
- “You definitely can’t judge someone’s satisfaction from a third person perspective.”
- Applications
- Wellness and student-support products
- Emotional stability tracked closely with how satisfied young adults felt with life. Tools that help people manage worry and stress, not only log their mood, address a factor tied to well-being.
- Measuring satisfaction
- The scale and the interview described satisfaction differently (theme 3). When satisfaction is the outcome, pair a validated scale with a short interview.
- Designing for setbacks
- The interviewee described resilience as action, not a feeling. Features that prompt one small, concrete step after a setback may match how young adults cope better than reflection alone: a direction to test.
- Correlational, 52 young adults, one interview: these are directions to test, not proven effects.
- Limitations
- Quantitative: a low Cronbach’s alpha for the four-item neuroticism scale, selection and sampling bias, and confounding variables such as socioeconomic status. Qualitative: interviewer, selection, and cultural bias, since the interviewee is a close friend.
- Next
- I would give this research an Expansion purpose. Life satisfaction is difficult to quantify, and an Expansion purpose can explore it as it relates to spirituality, impermanence, and love.
- Previous
- Technology & well-being
- Career & faith

### Career within spirituality and religion (`#career-faith`)

- ← Research
- Career within spirituality and religion
- UX research / Research paper
- How does the Christian upbringing of one Mexican and Filipino second-generation man living in the United States influence career choice?
- Aim
- Three themes arose: perfectionism, family tradition, and systemic values, shaped by traditional family values and an environment of acculturation.
- Key finding
- Role
- Researcher, interviewer
- Method
- Interview + observation
- Date
- Apr 2025
- Course
- Cultures of Psychology, NYU
- Rationale
- Career choice, occupation, and professional development are a source of uncertainty among many college students. Research on “calling” links spirituality with better wellness outcomes, but there are gaps around specific cultural and ethnic interactions with work and spirituality.
- Process
- Recruited a mutual friend, anonymized as “TP”
- Led a 40-minute semi-structured interview in a Manhattan park, guided by 10 questions on culture, family, career, and religion
- Observed TP at his customer service job, looking for where religion, spirituality, and career meet
- Analyzed the interview and observation into three themes
- Wrote a critical reflexivity statement on my own biases
- Themes
- Upbringing — Christian faith, family values, a second-generation experience
- Perfectionism — a perfect relationship with God
- Family tradition — faith held inward
- Systemic values — ethics as separate from religion
- At work — an organized system, service to others, “Ethics 101”
- Perfectionism
- Striving for a perfect relationship with God carries into other parts of life, such as his organized system at work.
- Family tradition
- Religion isn’t explicit at work; it is focused internally and expressed through service to others.
- Systemic values
- “Just to be a decent human being, pretty much. It’s like Ethics 101.” He treats common ethical standards as separate from religion.
- Applications
- Managers, HR and career services
- For this participant, faith showed in how he worked (an organized system, service to others), not in anything explicit at work. Asking about the values behind someone’s work surfaces motivation that questions about religious identity miss.
- Career tools for second-generation students
- His career path was shaped by family tradition and acculturation, not individual choice alone. Career guidance that makes room for family expectations is likely to fit students like him better.
- Researchers studying values at work
- Religion stayed internal at his job. Pair workplace observation with a social or religious setting to see how values show up.
- One participant: these are directions to explore, not general findings.
- Reflexivity
- I share a religious upbringing and a second-generation immigrant experience with the participant, which may have led to assumptions. I believe that, in holding a fluid stance towards religion, I can approach research and analysis holistically.
- Limitations
- A single researcher and a single subject limit generalizability. A stronger observation site would have been a social and religious setting, such as a Sunday service or a university club.
- Previous
- Personality & resilience
- Next
- Technology & well-being

### Design (`#design`)

- Design
- Wayfarer1st
- UX design / Design-a-thon, 1st place
- An app designed to accompany you on your walk through haptics and audio. Asynchronous social connection and easy access to journaling.
- Glenergy
- UX design / Team project
- A design of an Employee Onboarding Portal that incentivizes users to choose cost-effective options for the distributor/business. We tested to identify the effectiveness of “Dark Patterns” and discern perceptions of AI integration in business applications.

### Glenergy (`#glenergy`)

- ← Design
- Glenergy
- UX design / Team project
- While the aggressive designs successfully skewed user choices toward cost-saving options, they triggered a severe drop in employer trust.
- Key finding
- A design of an Employee Onboarding Portal that incentivizes users to choose cost-effective options for the distributor/business. We tested to identify the effectiveness of “Dark Patterns” and discern perceptions of AI integration in business applications.
- Focus
- Product design
- Date
- Nov 20, 2025
- Role
- UX designer, researcher
- Timeline
- 4 weeks, Fall 2025
- Team
- Peter Huang, Devynne Best, Ananya Singh
- Tools
- Figma, Zoom
- Problem
- A mock client requested an employee onboarding portal designed to aggressively steer users toward cost-effective benefit options using “Dark Patterns” and deceptive visual hierarchy.
- Dark patterns are deceptive user interface (UI) designs used on websites and apps to manipulate users into taking actions they did not intend, such as purchasing insurance, subscribing to services, or revealing personal data.
- Constraints
- Our client noted limitations for this project.
- This project sprint needed to account for financial motivations by the business.
- The technical features needed to be more profit-oriented and business-centric, tasking us with changing minor details related to the user experience.
- This project needs to include an AI-integrated chatbot.
- By the end of the four-week sprint, we need to have conducted user interviews and present findings alongside a pitch for the client.
- Process
- As designers, my team stands between the business and the user. In this scenario, we have the responsibility to balance both parties' needs effectively. I initiated conversations in our team about the ethical considerations that result from our design decisions, establishing a consensus about how we approach this project.
- We developed three progressively assertive interface iterations. By conducting user testing on the early stages, we measured how specific behavioral nudges, such as altered visual hierarchy and friction in the opt-out processes, impacted both user decision-making and psychological sentiment.
- We began by iterating on user flow and low-fidelity mockups.
- User flow
- Low-fidelity dashboard page
- Low-fidelity plan intro page
- Low-fidelity Stage 1 screens
- Low-fidelity summary
- Manipulative AI chatbot iterations
- Outcome
- Through user testing and a client meeting, our team identified user pushback on the manipulative design: users felt reduced trust in using the portal, software, and business. We then translated the results into the next steps for more human-centered design.
- Takeaways
- declined the AI chatbot feature
- were skeptical of donating to charity through a corporation
- felt confused by the client-recommended employer-match design
- The data revealed a critical business trade-off. Users recognized the manipulation, demonstrating that short-term financial gains via dark patterns create long-term risks to employee retention and brand perception.
- Five users in early testing: a signal to test at scale, not a proven effect.
- Before / after: home page
- Before / after: retirement plan page
- High-fidelity choice page
- High-fidelity plan page
- UX researcher & designer. Team project; I expanded it further by designing the high-fidelity mockups as a solo project.
- Pitch
- Client pitch deck ↗
- Project summary in one slide
- Previous
- Wayfarer
- Next

### Profile (`#profile`)

- Pause animation
- My foundation in psychology is important for human-centric design, a skill needed in a future empowered by AI.
- I translate quantitative and qualitative data into a clear direction for design.
- I’m fascinated by art and science, I prioritize physical and mental health, and I’m inspired to build a future with integrity and humility.
- My approach is guided by curiosity, creativity, and a constant search for better ways to understand the human experience.
- Path
- Psychology — NYU, B.S. 2026
- Observation — Nordoff-Robbins, 2025
- Behavioral data — DOROT, 2025
- Usability testing — Designity, 2026
- Design + research — Chorvivo, now
- Next — Open to research and design roles
- Values
- I find joy in the dynamics of human connection. Through my biology or my upbringing, I’ve noticed that being seen truthfully by others is a guiding value I identify with.
- Technology has influenced these human connections, for better or for worse. It is a goal of mine to improve the connections people have with one another through digital means.
- As technology evolves, we begin to ask: What defines a human? What are the ideals we strive for? What makes us feel truly alive? My professional aspiration is to enhance the human experience with technology through observation, discussion, and analysis.
- I graduated from NYU with a Bachelor’s in Applied Psychology, an experience that helped me build analytical, statistical, and empathetic skills. In addition, I focused my efforts on a minor in Integrated Design & Media, becoming familiar with common design tools and processes such as ideation, interviews, and agile product design.
- “To feel the memory forming while living the moment.”
- During my time at NYU in New York City, I met many unique individuals, each with their own story and journey.
- I explored topics in philosophy and art, music and media, and research and science. I’m now an avid climber, jazz enthusiast, and cat owner.
- I’m fascinated by how people think, which drives me to pursue a career in UX research and human factors. In the future, I hope to travel, read, and create a podcast.
- These experiences, coupled with my work helping disadvantaged communities, such as children with disorders and adults with functional impairments, are a testament to my goal of improving how humans interact with the world and with one another.
- As an emerging professional, I am driven to craft digital experiences for human connection. This is where the unfinished story stands. I’m eager, creative, and curious about future opportunities in user experience design and product design.
- I hope to explore and excel in this career with communication, agency, and an open curiosity.
- Substack ↗
- Where I share all things philosophy, art, and meaning.
- Photos
- Interests
- Jazz Piano
- Videogame Music Production
- Climbing
- Weightlifting
- Meditating
- Photography

### Résumé (`#resume`)

- Résumé
- Download PDF
- Open PDF
- Email
- Education
- New York University
- May 2026
- B.S. Applied Psychology — · GPA 3.57 overall / 3.73 major
- Minor: Integrated Design & Media (HCI/UX)
- Steinhardt School of Culture, Education, and Human Development
- Dean’s List, Spring 2024
- Coursework: Human-Centered Research Methods I & II, Statistics for Behavioral Sciences, Agile Product Design, Ideation & Prototyping, Dark Patterns, Seminar I & II
- Experience
- NowChorvivo
- Sep 2026 – present
- Founding Designer
- Design + research / A startup building a rehearsal-capture app for choreographers
- Confidential — Work in progress, so it isn’t shown in this portfolio. I’m happy to talk about my role.
- Lead UI/UX design and discovery interviews with choreographers
- Turn interview findings into user flows, a design system and brand basics, with the founder and an engineer
- Designity
- Jun 15 – Sep 15, 2026 · 3 months
- UI/UX Intern
- UI/UX design + user research / A “creativity as a service” agency, remote
- Ran user research and usability tests using qualitative and quantitative methods
- Turned findings into design recommendations that fit client and business constraints
- Ran feedback sessions with stakeholders to keep designs consistent and usable
- Kept research documentation organized across projects
- DOROT
- Aug – Dec 2025
- Research & Operations Assistant
- Behavioral data research / Social programs for older adults, New York City
- Analyzed behavioral data from 400+ older adults in SPSS to find usability and accessibility barriers
- Wrote recommendations and reports for program stakeholders
- Collected participant data from diverse groups of older adults for impact assessments
- Nordoff-Robbins Center for Music Therapy
- Jan – May 2025
- Clinical Observational Researcher
- Clinical observational research / Music therapy for children with disabilities, New York City
- Coded video recordings of about 130 music therapy sessions with children with disabilities, in a clinical mental-health setting
- Wrote session notation using structured tracking protocols to follow each client’s progress, and reviewed sessions with licensed therapists
- Wrote a longitudinal case study from the session data
- NOVA Kitchen and Bar
- Jul – Aug 2024
- Operations Intern
- Operations / A restaurant in Orange, California
- Solved operational problems for 100+ guests a day in a busy restaurant
- Worked with a 30+ person team to build faster workflows under time pressure
- Research
- Technology and Well-being: independent interview study
- Oct – Dec 2025
- 7 semi-structured interviews, grounded-theory coding, 27-page paper
- Personality, resilience, and life satisfaction
- Aug 2025
- Mixed methods: survey of 52, regression and mediation analysis, 1 interview
- Career within spirituality and religion
- Apr 2025
- Ethnography: semi-structured interview and workplace observation
- Strengths
- Cross-functional collaboration
- Agile Methodologies and Cross-functional communication
- AI fluency
- Claude, ChatGPT and AI workflows, used mindfully
- Research design rigour
- Validated scales and reliability checks (resilience study); grounded-theory coding (interview study)
- Product thinking
- Turned usability findings into design recommendations at Designity
- Agile
- 1st place in a design-a-thon sprint (Wayfarer); Agile Product Design coursework
- End to end
- Took a study from research question to a 27-page paper on my own; at Chorvivo, from discovery interviews to user flows
- Skills
- Research methods
- Usability testing, task analysis, qualitative and quantitative research, behavioral data analysis, research protocol design
- UX design
- Figma, Adobe Illustrator, Adobe InDesign, Adobe Photoshop
- UX research
- SPSS, Excel, R, Salesforce, qualitative and quantitative analysis

### Contact (`#contact`)

- Seems like you’re curious!
- I’m open to connecting and collaborating on new projects!
- peterhuangdesign@gmail.com
- Résumé
- Email
- Copy email
- LinkedIn
- linkedin.com/in/peterhuaux
- Based in
- Orange County, California

### Side Projects (`#fun`)

- Side Projects
- What sells a game on Steam
- Research + data / Steam census
- Which games reach players on Steam, and which never get ten reviews? Price, languages, positioning and studio history across 79,767 games.
- Open →
- Game Psychology
- Research + data / In progress
- What do 40 successful indie games look like on Steam, next to 40 that flopped or didn’t land? Are there any patterns in the visual presentation that indicate a higher purchase rate?
- Heuristic evaluation for games
- Games user research / Method template
- A guideline for heuristic evaluation for video games. Using Pinelle, Wong and Stach's ten heuristics, a template for UX Research and GUR was built.
- Thrive
- UX research tool / Live
- Code interview transcripts against a shared codebook; every count is computed from the coding.
- Open ↗
- Stone journal
- Concept / Prototype
- A journal that links place, body and mood over time. Findings appear only after 30 check-ins over 14 days, and only if they pass a significance test.
- Open →
- Game soundtrack
- Music / In progress
- Writing and mixing music for a friend’s TTRPG indie game.
### Stone journal (`#stone`)

- ← Side Projects
- Stone journal
- Concept / Prototype
- Aim
- Can a journal tell one person which places, hours and body states go with how they feel, and stay silent until the evidence holds?
- Key finding
- Round 1 passed every automated check and still had 15 real problems, found by reading screenshots and tracing the logic. The worst counted four check-ins on one day as four pieces of evidence.
- Focus
- Product design, research
- Date
- Dec 2026
- Role
- Product designer, researcher
- Status
- Concept prototype, sample data
- Tools
- Claude, HTML, CSS, JavaScript, Playwright, axe-core
- Problem
- Journaling apps record how people feel, and trackers show patterns, but none join where a person was, what their body read and how they felt, with a stated bar for evidence before a pattern is shown.
- Large studies such as Mappiness found people happier in natural and scenic places, but those are averages across thousands of people. One person needs to know about their own places, at their own hours.
- How nearby apps handle place, body and evidence, from their own pages
- App | Place | Body | Bar before a pattern shows
- Notion | No | No | None built in
- Apple Journal | Significant places, to suggest what to write | Workouts and heart rate | Not stated
- How We Feel | Not stated | Sleep and exercise | Not stated
- Bearable | Collected | Symptoms, sleep, energy | 3 days with a factor and 3 without
- Exist | Used for weather | Fitbit, Oura, Garmin and others | Not stated
- Stone journal | Named places with photos | Calm, moving or activated, plus sleep | 30 check-ins over 14 days, 8 days a side, q < .05, g ≥ 0.4, both halves agree
- Constraints
- I set four rules before designing.
- 01
- Copy names only what the person entered, what sensors recorded, and findings that passed. Nothing names automation, and every view is scanned for 27 terms in testing.
- 02
- Nothing leaves the device by default, and no advertising code ships with it.
- 03
- A pattern shows a direction only after it passes the gate. Nobody, the person included, can lower the bar.
- 04
- Detailed behaviour data is recorded only in developer mode, on the device, and never includes the words typed.
- Direction
- The visual language started from stone: a moodboard of 16 generated stone surfaces, then 30 boards pairing six of them with five interface styles. I chose Empress green marble, and round 2 put 20 component boards in it (type, colour, the feeling picker, a month view, a place card, a phone sheet), with 30 more boards trying other screens on the remaining five stones. Headlines use Bugaki where it is installed, and Fraunces otherwise.
- Moodboard: 16 generated stone surfaces
- Round 1: six stones, one interface style
- Round 2: components in Empress green
- Gate
- A question becomes a finding only when all seven conditions hold. Before that, Research shows counts and nothing about direction.
- Questions cover each place against elsewhere, mornings and evenings, the body activated while still, weekends, short sleep, and what entries mention. A hidden ridge regression on words, places, time and body only nominates extra word questions: it never reaches the screen, and its questions face the same seven conditions.
- The seven conditions
- Condition | Threshold | Why
- Data overall | 30 check-ins over 14 days | Enough in-the-moment reports across different days before anything is tested
- Unit | Each day counts once on each side | Ten check-ins on one bad day would otherwise count as ten pieces of evidence
- Group size | 8 days on each side | Below this, a test on one person’s days is too noisy to mean much
- Test | Welch t-test, two-sided | The two sides differ in size and spread
- Many questions | Benjamini–Hochberg q < .05 | Around 20 questions run at once
- Size | Hedges g of at least 0.4 | Keeps only differences a person could feel
- Repeat | Same direction in both halves of the days | One unusual stretch cannot carry a finding alone
- Testing
- Every round ran the same checks: logic tests on the statistics, axe-core accessibility scans (WCAG 2.0 to 2.2, A and AA) on every state, a scan of all copy for automation terms, and screenshots at desktop and 390 px phone width.
- Round 1
- 21 of 21 flow checks and 0 axe-core violations across 11 states, with 15 real problems underneath: check-ins counted as separate evidence, overlapping findings, a wall that was mostly empty slots, and no way to switch off the C shortcut.
- Round 2
- Every comparison moved to days, overlapping questions are asked once, and the wall starts at the first week with data. 36 of 36 checks, 0 violations across 15 states.
- Comment round
- I reviewed the live prototype in comments, and each one was built in: a Home dashboard, places with photos, a wall from a week to a whole life, a question of the day, a legend for the body chart. 83 checks, 0 violations across 26 states, and a click-through of 137 controls with no errors.
- The prototype runs on simulated people with planted patterns: the tests show the gate behaves as designed, not that it finds true patterns in real lives.
- Round 1: 21 days in 91 fixed slots
- Round 2: starts at the first week with data
- Product
- Everything runs on one screen: a sidebar, a main view, a day page and dialogs. On phones the sidebar becomes a tab bar and Check in a floating button.
- Check in
- Today
- Wall
- Day page
- Places
- Feelings
- Research
- Phone
- Onboarding
- A first visit opens a tour of every feature, in place. Each step switches to the view it describes, dims the rest and keeps the parts it names visible, then ends on the main action, Check in. It can be replayed from Settings.
- 01
- Welcome
- 02
- Check in
- 03
- Home
- 04
- Today
- 05
- Wall
- 06
- Places
- 07
- Feelings
- 08
- Research
- 09
- Search, Settings
- 10
- Done
- Tested on desktop and a 390 px phone, keyboard only and with reduced motion: 72 checks, 0 axe-core violations, and none of the 27 terms in its copy.
- Tour on desktop
- Tour on a phone
- Limits
- Body signals
- Calm, moving and activated are simulated. Real watch data needs a per-person baseline before “activated” means anything.
- Shared days
- Both sides of a place comparison draw on the same days. Production should use a mixed-effects model with day as a random effect.
- Confounding
- Work days and weekdays overlap, so one finding may only restate another. A regression with weekday, sleep and place together would separate them.
- Thresholds
- 30 check-ins, 14 days, 8 days a side and g of 0.4 are design choices, not a published standard for one person’s data. Next: simulate people with no real effects and count how often a false finding gets through.
- Missing days
- People skip check-ins on their worst days, which no test here corrects for.
- Prototype
- It opens with the tour, on a sample person’s last three months.
- Open the prototype ↗

### What 40 indie hits and 40 misses look like (`#indie`)

- ← Side Projects
- What 40 indie hits and 40 misses look like
- Game Psychology / Steam data
- Does the way an indie game looks relate to how players perceive it?
- Aim
- Indie games look nothing alike in visual style on Steam. Brightness, color and detail show little difference between hits and games that flopped or didn’t land. Art style does: 3D makes up 10 of 40 hits and 23 of 40 misses.
- Key finding
- Hits
- Misses
- Screenshots
- Pulled
- Dec 10–11, 2026
- Source
- Steam store, SteamSpy
- Lessons
- Across 40 hits, brightness runs from 8 to 62 out of 100; across 40 misses, from 9 to 67. None of nine visual measures clearly separates hits from misses.
- Median brightness is 28.5 of 100 for hits and 33.6 for misses; 23 of 40 hits and 18 of 40 misses sit below 30. Black fills 32% of the average hit frame and 23% of the average miss frame. Brightness is less of an indicator of game success: as long as the players can understand what's happening in the game, brightness doesn't matter.
- Reds, oranges and browns cover 20% of the average hit frame, blues and teals 11%. In misses, 22% and 10%.
- In 18 of 40 first screenshots of hits, the busiest region shows characters in action; only 4 lead with interface. In misses, 14 and 8. Detail draws the eye first. 33 of 40 hits keep the HUD light or absent, against 26 of 40 misses.
- Among hits, casual games run brightest (median 38, 4 games) and strategy darkest (22, 6 games); action sits at 27.
- Pixel Art is the most common style among hits (17 of 40), with a median of 97.0% positive against 96.0% for Painted 2D and 96.3% for 3D. Among misses it is the least common (6 of 40), and 3D the most common (23 of 40, including 14 of the 20 games that didn’t land).
- 16 of 40 hits are seen from the side, against 5 of 40 misses. Across all six views, the difference between hits and misses is not clear (p = .058).
- Hits and misses carry the same number of store screenshots (median 11 and 11) at similar prices (median $16.24 and $14.99).
- These measures come from each game’s first four store screenshots, the ones Steam shows when a shopper hovers a potential purchase.
- Steamworks: store screenshots must show gameplay ↗
- Game Developer: how Steam users see your game ↗
- How To Market A Game: capsule art and wishlists ↗
- Comparison
- All misses
- Didn't land
- Flopped
- Chance a hit scores higher than a miss, 95% interval
- 27 comparisons in all: one or two p < .05 are expected by chance.
- Styles
- Art
- View
- HUD
- Most detailed
- Art: share of each group
- Hits against misses: p = .004, Holm-adjusted .018 across the four codes.
- Trends
- Colors of the average frame
- Near-black
- Red, orange, brown
- Grey
- Blue, teal
- Green
- Near-white
- Purple, pink
- Yellow
- Brightness by Steam genre, hits
- Four visual families
- Luminous colour
- median brightness 49
- Hits — 13
- Misses — 12
- Shadow & restraint
- median brightness 23
- Misses — 16
- Dense & rich
- median brightness 27
- Hits — 12
- Misses — 9
- Limited palette
- median brightness 45
- Hits — 2
- Misses — 3
- Looks
- Brightness
- Colorfulness
- Contrast
- Saturation
- Dark pixels
- Edge detail
- Palette breadth
- Detail concentration
- Brightness, lowest to highest · Hits
- Detail
- GameANIMAL WELLBalatroBlasphemousCelesteCult of the LambCupheadDead CellsDisco ElysiumDREDGEFactorioGRISHadesHades IIHollow KnightHollow Knight: SilksongHotline MiamiHyper Light DrifterInscryptionINSIDEKatana ZEROLethal CompanyLIMBONight in the WoodsOuter WildsPapers, PleasePizza TowerReturn of the Obra DinnRimWorldRisk of Rain 2Sea of StarsShovel KnightSlay the SpireSpiritfarerStardew ValleyTerrariaTUNICUndertaleUnpackingValheimVampire SurvivorsArchitect Life: A House Design SimulatorARK: Survival AscendedCannibal CrossingCreature LabDraconiaEreaDrone : FPV Drone SimulatorGhost of DragonGrey Skies: A War of the Worlds StoryHero SiegeInfectiousIsland of PenanceKingdom Wars 4Last OasisMiscreatedRough Justice: '84Ship Graveyard SimulatorThe Texas Chain Saw MassacreWildcat Gun Machine重装无限·Metal Infinite鬼谷八荒 Tale of ImmortalCoronavirus Quarantine SimulatorDead ContainmentDino Hazard: Chronos BlackoutExtra CoinGraFi EasterKITT.IOMEATMove Code LinesPro Strategy Football 2021Programmer Dungeon KnightressSMIB: Mission CureTerrordrome - Reign of the LegendsThe End of DyeusThe Last ShotThe MagisterThe Secret of RetropolisThermo SudokuVincemus - Air CombatWORLD OF ART JIGSAW PUZZLES 降妖神兵
- Play
- Method
- Hits: 40 well-known indie successes, with Steam’s all-time reviews in every language and each game’s first four store screenshots, pulled Dec 10, 2026 (88.3% to 98.5% positive). Five title cards were left out.
- Misses: drawn at random from SteamSpy’s Indie genre list (1,355 games, pulled Dec 11, 2026), shuffled with a fixed seed (11) and taken in order. Didn't land: under 70% positive with at least 50 reviews. Flopped: 10 to 199 reviews, 70% positive or more. Hits on the page were left out.
- Paid; a game, not a tool; released Jan 1, 2012 to Jun 30, 2025 by Steam's date, so every game had time to sell; no adult-only content; at least four store screenshots. The first 20 eligible games in each stratum were kept. Skipped on the way: 41 released after Jun 30, 2025 (38 of them in Nov 2026) and 1 game-making tool (SHMUP Creator).
- Reviews for hits are Steam’s own all-time totals; for misses, SteamSpy’s positive and negative counts (Dec 11). On the 40 hits the two sources rank games almost identically (ρ = 0.996 for counts, 0.999 for % positive); SteamSpy counts run about 13% lower.
- First four store screenshots per game, measured with the same code as the hits. Left out: EreaDrone #2 (feature card), Island of Penance #4 (duplicate of #1), Pro Strategy Football 2021 #2 (title screen), Dino Hazard #1 (key art), Programmer Dungeon Knightress #3 (roadmap card). Brightness, color and detail were measured on every screenshot with OpenCV and averaged per game. Art, view, HUD and the most detailed area were hand-coded by Claude from the screenshots, with the hits' categories. Coding was not blind to group. Genres are Steam’s own. Screenshots shown here are the developers’ own, linked from the Steam store.
- P(hit > miss): the chance a randomly chosen hit scores higher than a randomly chosen miss (0.5 = no difference). 95% intervals from 4,000 bootstrap resamples (seed 7); p from Mann-Whitney U. 27 comparisons, so one or two p < .05 are expected by chance. Coded categories compared with a chi-square permutation test (10,000 shuffles of the hit/miss label, seed 7), Holm-adjusted across the four codes. Analysis built with Claude.
- Hits are a list of well-known successes; misses are a random draw. Steam's Indie label also covers larger studios' 3D games (ARK: Survival Ascended, The Texas Chain Saw Massacre), so art style also stands in for budget and genre. Steam does not publish sales; review count stands in for purchases.

### Heuristic evaluation for games (`#heuristics`)

- ← Side Projects
- Heuristic evaluation for games
- Games user research / Method template
- Inspect a game’s usability without players, using ten heuristics built from real usability problems.
- Aim
- Source
- Pinelle, Wong & Stach
- Published
- CHI 2008
- Reviews
- Problems
- Heuristics
- Intro
- Pinelle, Wong and Stach define game usability as the degree to which a player is “able to learn, control, and understand a game.” Story, fun and technical quality sit outside that definition.
- Heuristic evaluation is an inspection method: trained evaluators explore an interface and note each place it breaks a set of principles, called heuristics. It needs no participants, so it can run on early mockups as well as functional prototypes, before a playtest is possible.
- General heuristics assume desktop tasks, dialogs and undo. Games have no fixed task sequence, and errors are often the point of play. The authors built ten game-specific heuristics from the usability problems professional critics reported across six genres.
- When each method can run
- Origin
- 108 reviews — GameSpot PC reviews since 2001, 18 from each of six genres, all scored 8.0 or lower
- Three coders — Each coded problems alone, then met to agree a scheme
- 50 categories — Technical, engagement and single-coder categories dropped
- 12 problem categories — 285 problems, 2.64 per game, at least one in every review
- 10 heuristics — Each written as the inverse of a problem category
- 50 first-pass problem categories
- Merged into 12 problem categories — 40
- Technical: bugs, audio, video — 6
- Engagement — 2
- Found by one coder only — 2
- Problems found in 108 reviews, by category
- H1
- H2
- H3
- H4
- H5
- H6
- H7
- H8
- H9
- H10
- Approach
- Each evaluator, alone
- Play first — Get familiar with the game before inspecting it
- Set intent — Note what is meant to be hard, so challenge isn’t logged as a problem
- Inspect — Work through the heuristics one at a time, looking for mismatches
- Log — Record each problem, where it happened, and the heuristic it breaks
- Rate — Give each problem a severity from 1 to 4
- As a group
- Merge — Combine duplicates, drop preferences and gameplay opinions, agree one severity
- Count — Tally problems per heuristic, then confirm the worst with players
- Severity
- Cosmetic
- Minor
- Major
- Catastrophe
- Results
- Five evaluators trained in usability inspected one real-time strategy demo for about 90 minutes and logged 45 problems.
- Problems found per heuristic
- said the heuristics fit game interfaces
- found problems they would otherwise have missed
- had no trouble applying any heuristic
- Template
- Session details
- Game, build, platform, scope, time, evaluators
- Design intent
- Target player, core loop, intended challenge
- Heuristic checklist
- H1 to H10, plus H11 for anything outside the set
- Engagement lens
- Fun and pacing, kept apart from usability
- Severity scale
- 1 cosmetic to 4 catastrophe
- Issue log
- One row per problem, with evidence
- Merging evaluators
- Duplicates, opinions, agreed severity
- Summary for the team
- Headline, top issues, what to keep, next step
- Scope limits
- What the heuristics don’t cover
- Issue log, example row
- ID
- Where
- What happened
- Heuristic
- Intended challenge?
- Evidence
- Recommendation
- Example
- Tutorial, 02:15
- Dodge is shown as an icon but never named or bound to a button; died twice before finding it
- No
- clip_0215.mp4
- Add a one-time prompt naming the button the first time dodge is needed
- Download template (.md)
- Limits
- Built from reviews of single-player PC games. Console input, multiplayer and serious games may need heuristics of their own.
- The reviewers were critics writing for players, not usability professionals, so subtler problems may be missing.
- The first test was small: five evaluators, one game, and no problems found under H5.
- The set covers usability only. Pair it with a playability set such as HEP for fun and engagement.
- Inspection can miss real problems and flag false ones. Treat findings as hypotheses until players run into them.
- Sources
- Pinelle, D., Wong, N., & Stach, T. (2008). Heuristic evaluation for games: Usability principles for video game design. CHI 2008, 1453–1462. doi.org/10.1145/1357054.1357282 ↗
- Nielsen, J. Severity ratings for usability problems. nngroup.com ↗
- Desurvire, H., Caplan, M., & Toth, J. (2004). Using heuristics to evaluate the playability of games. CHI 2004 Extended Abstracts. doi.org/10.1145/985921.986102 ↗

### What sells a game on Steam (`#sells`)

- ← Side Projects
- What sells a game on Steam
- Game Psychology / Steam data
- Which Steam games reach players, and how do they differ from the games that never get ten reviews?
- Aim
- 42.9% of the 79,767 games released on Steam from 2019 to 2025 never reached 10 reviews; 8.5% reached 500. The games that reached players were more often priced at $10 or more, available in Simplified Chinese, shown with more trailers, and shipped with Steam Cloud and achievements. A demo, Early Access or the Indie label made no measurable difference.
- Key finding
- Listed games
- Released 2019 to 2025
- Detailed sample
- Pulled
- Dec 14, 2026
- Source
- Steam store, SteamSpy
- Problem
- Steam lists 134,077 games. 18,734 came out in 2025 and 31,670 in 2026 so far, 5,821 of them in November. Steam does not publish sales, so most advice on what sells comes from a handful of well-known hits.
- This study counts every listed game instead: how many reach players, how many never do, and what the two groups do differently, from price and languages to the developer’s history.
- Process
- Pulled every game in Steam’s store listing on Dec 14, 2026: 134,077 games, each with price, release date, review summary, platforms and top 7 user tags
- Kept the 79,767 released from Jan 1, 2019 to Dec 14, 2025, so every game had at least a year on sale
- Drew a 2% random sample (1,573 games) and read each store page, Steam Deck status, SteamSpy totals and the developer’s other games
- Counted 500+ reviews as reaching players and under 10 as not; Steam shows no review score below 10
- Compared rates with 95% intervals, then fit a regression and two prediction models
- Outcomes
- Reviews by release year, share of games
- Under 10 reviews
- 10 to 499
- 500+
- The share that never reached 10 reviews rose from 38.4% of 2019 releases to 49.3% of 2025 releases, while releases almost tripled (6,555 to 18,734). Newer games have had less time on sale, so part of that rise is time.
- Share of estimated revenue, paid games
- Top 1% of games
- Next 9% of games
- Other 90% of games
- Revenue is more concentrated still. Estimated from reviews (about 30 sales per review) and list price, the top 1% of paid games in the sample (13 games) took 69.2% of revenue and the top 10% took 97.1%. The bottom half took 0.08%. The median paid game grossed about $1,704, and 42.9% grossed under $1,000.
- Factors
- Traits travel together: games with Simplified Chinese also tend to cost more and show more trailers. The regression below holds them equal.
- Share reaching 500 reviews, without and with: sample of 1,573 games
- Change in review count, other factors equal
- With year and genre held equal (paid games, n = 1,325, R² = 0.398), Simplified Chinese went with 2.42 times the reviews, an outside publisher 2.03 times, achievements 1.76 times, Steam Cloud 1.63 times, 2+ trailers 1.53 times and each doubling of price 1.36 times. A demo (×1.21), Early Access (×0.77), the Indie label (×0.95) and an AI disclosure (×0.75) showed no clear effect.
- These are associations, not causes: publishers sign games they expect to sell, and games that sell add languages and features after launch.
- Price
- Price: reached 500 reviews and never reached 10
- Reached 500
- Under 10
- Half of the paid games released from 2019 to 2025 cost $4.99 or less. Under $5, 62.2% never reached 10 reviews and 1.9% reached 500. At $20 to $39.99, 41.5% reached 500. Price also stands in for scope: a $3 game is usually a small one.
- Positioning
- Share reaching 500 reviews by user tag, highest and lowest
- Across 206 user tags with 400+ games each, the share reaching 500 reviews runs from 1.2% (Match 3) to 27.7% (Online Co-Op). Multiplayer, co-op, open world and building tags sit near the top. Arcade, platformer and puzzle tags, which hold thousands of games each, sit near the bottom: 8,784 arcade games reached 500 reviews 2.7% of the time.
- Adult-content tags are left out of the chart and table.
- Experience
- Developer’s earlier games on Steam
- 60.8% of sampled games were their developer’s first on Steam. First games reached 500 reviews 7.8% of the time; games from developers with 1 to 19 earlier releases, 10.7%. Developers with 20+ releases stall under 10 reviews as often as first-timers (43.9%), which fits studios that release many small games. Held equal, earlier games went with 1.24 times the reviews (p = .027).
- Across all 79,767 games, those with no developer or publisher page on Steam reached 500 reviews 3.5% of the time; those whose page lists 20+ games, 20.9%.
- Quality
- Games with 50+ reviews: share reaching 500, by % positive
- Among games with 50+ reviews, those 90% positive or higher reached 500 reviews 36.1% of the time and 6.5% reached 5,000; under 70% positive, 20.3% and 2.6%. Score and review count correlate weakly (ρ = 0.13 across 21,838 games).
- Timing
- Share reaching 500 reviews by release day
- Games released Tuesday to Thursday reached 500 reviews 10.5% of the time; Saturday and Sunday releases, 4.2%. Weekend releases are cheaper and less often from studios with a Steam page, so the day partly stands in for who is releasing. Release month mattered less: 7.5% to 10%.
- AI
- Share of games with an AI disclosure, by release year
- Steam asks developers to disclose generative AI content that players see or hear. In the sample, 15.1% of 2024 releases and 18.4% of 2025 releases carry a disclosure. Among 2024 and 2025 releases, games with one never reached 10 reviews 54.2% of the time, against 41% without; 9.3% and 7.8% reached 500. Held equal, the effect is not clear (×0.75, 95% CI ×0.51 to ×1.09).
- Prediction
- A logistic regression on store-page features alone (no reviews, sales or Steam Deck status) ranks games with an AUC of 0.83 in 5-fold cross-validation. Trained on 2019 to 2023 releases and tested on 2024 and 2025, it scores 0.79, and its top 10% of picks reached 500 reviews 34.3% of the time against 8.1% overall.
- What the model leans on: drop in AUC when a measure is shuffled
- Applications
- Indie studios
- Most measures here are set during development: price and scope, languages, trailers and screenshots, Steam Cloud, achievements and controller support. Each can be checked against the games a project will sit next to on Steam before launch.
- Larger studios
- Studios with a track record already clear most of these bars. For them the data shows where Steam is crowded (arcade, platformer and puzzle tags) and how much of the revenue sits with a few games.
- Publishers
- A model built only from store-page features ranks 2024 and 2025 releases well above chance, which makes it a way to screen pitches alongside a team’s own judgment.
- Limitations
- Steam does not publish sales. Reviews stand in for them at roughly 30 sales per review; the ratio varies by genre, price and year.
- The listing holds only games still for sale. Delisted games are missing, which flatters older years.
- Store pages are read as they are today. Prices, languages, trailers and features change after launch, and games that sell add more of them, so some of these links run both ways.
- Search rows show an English-only review count for some games reviewed mostly in other languages. Checked against SteamSpy on the sample, the census places 99.3% of games on the same side of 500 reviews.
- Steam Deck status is set by Valve, which tests popular games first, so it is left out of the models. Wishlists, followers and marketing spend are not public and are not in the data.
- Next
- Pre-launch score
- Score games before they release from their store pages, then check the score against their first month, with a time split like the one above.
- Hype to sales
- Track followers, wishlists and trailer views weekly before launch and model first-month reviews from them as a time series.
- Store-page vision
- Image models on capsule art and screenshots, with text models on the description, to measure what a shopper perceives in the first few seconds.
- Method
- Census: every row of Steam’s store search for Games, sorted by release date, 100 rows per request, pulled Dec 14, 2026 (134,077 games). Rows without a review summary have fewer than 10 reviews. Prices are current list prices.
- Sample: games from the 2019 to 2025 frame whose app ID falls in the lowest 2% of an MD5 hash, 1,578 drawn and 1,573 usable. Store pages were read for languages, Steam features, controller support, trailers, screenshots, demo, developer, publisher and the AI disclosure; on the 1,364 games also checked against Steam’s API, fields matched 94% to 100% of the time. Reviews are the larger of the page’s count and SteamSpy’s all-language total. Each developer’s earlier games come from Steam’s search by developer name.
- Rates use Wilson 95% intervals. The regression is ordinary least squares on log reviews with robust (HC3) errors; the prediction models are scikit-learn logistic regression and gradient boosting. Analysis built with Claude.
- Download the sample (CSV) ↗
- Read the blog post →
- Earlier study: 40 hits and 40 misses →
- Sources
- Steam store search, Games (data source)
- SteamSpy API (data source)
- GamingOnLinux (Dec 2025): over 19,000 games released on Steam in 2025, nearly half under 10 reviews
- Kotaku (Oct 2026): 2026 passes 2025 in Steam releases
- PC Gamer (Jan 2026): Steam’s AI disclosure covers content players consume
- Dexerto (Nov 2026): 49.9% of October 2026 Steam releases disclosed AI

### Blog (`#blog`)

- Blog
- What sells an indie game on Steam: 10 measures
- Game Psychology / Data essay
- Ten measures a studio can track while the game is still in development, taken from every game listed on Steam.
- Dec 14, 2026

### What sells an indie game on Steam: 10 measures (`#blog/what-sells-an-indie-game`)

- ← Blog
- What sells an indie game on Steam: 10 measures
- Game Psychology / Data essay
- Published
- Dec 14, 2026
- Data
- 134,077 Steam games
- Read
- 9 min
- I pulled every game listed on Steam on December 14, 2026: 134,077 of them. Of the 79,767 released from 2019 to 2025, 42.9% never reached 10 reviews. Below are 10 measures a studio can track while a game is still in development, each drawn from how the games that reached players differ from the ones that didn’t. All of them can be tracked with a spreadsheet and Steam’s public store pages, with or without AI tools.
- Odds
- Out of every 100 games released on Steam from 2019 to 2025, 43 never reached 10 reviews, 30 reached 10 to 49, 19 reached 50 to 499, and 8 reached 500 or more. A review stands in for roughly 30 sales, so 500 reviews is about 15,000 copies.
- Games released per year, still listed on Steam
- The field keeps growing: 18,734 games still listed came out in 2025, and 31,670 in 2026 so far, 5,821 of them in November alone. Steam’s October 2026 Next Fest listed 7,164 demos. 49.3% of 2025’s releases have not reached 10 reviews.
- Revenue is more concentrated than reviews. In a random sample of 1,325 paid games, the top 1% took 69.2% of estimated revenue and the bottom half took 0.08%.
- Measures
- Price
- Paid games under $5 reached 500 reviews 1.9% of the time, and 62.2% never reached 10. At $10 or more, 23.8% reached 500; at $20 to $39.99, 41.5%. Half of the paid games released from 2019 to 2025 cost $4.99 or less.
- Price against the median of the 20 closest games by tag.
- Track
- Simplified Chinese
- Games with Simplified Chinese reached 500 reviews 18.1% of the time, against 4.8% without. With price, genre and features held equal, it went with 2.42 times the reviews, the largest single effect in the model.
- Languages supported by the 20 closest games by tag.
- Languages
- One-language games reached 500 reviews 3.1% of the time, and 50.6% never reached 10; games in 5 to 9 languages reached 500 21.1% of the time. Most of this runs through Chinese: once it is held equal, each doubling of languages adds little (×1.07).
- Languages with full interface and subtitles, not only a translated store page.
- Trailers and screenshots
- Games with 2+ trailers reached 500 reviews 19.3% of the time, against 5.6% with 0 or 1; with 3 or more, 29.8%. Each doubling of screenshots went with 1.31 times the reviews.
- Trailers and screenshots against the 20 closest games by tag.
- Steam features
- Games with Steam Cloud reached 500 reviews 19% of the time, against 5.3% without; with achievements, 13.2% against 5.2%. Held equal, they went with 1.63 times and 1.76 times the reviews. Both mark a finished game as much as they cause sales.
- Cloud saves and achievements in the launch build.
- Controller support
- Games with full controller support reached 500 reviews 15.8% of the time, against 6.8% without. Held equal, the effect is smaller and less certain (×1.26, p = .076).
- Every menu working on a gamepad.
- Tags
- Across 206 user tags with 400+ games, the share reaching 500 reviews runs from 1.2% (Match 3) to 27.7% (Online Co-Op). Open World (26.3%) and Colony Sim (22.4%) sit near the top; 2D Platformer (3% of 6,091 games) and Arcade (2.7% of 8,784) near the bottom. Multiplayer and co-op tags rank high, though in the sample model the effect fades once price and features are held equal (×1.17).
- The success rate of the tags a game will carry, before the design is locked.
- Review score
- Among games with 50+ reviews, those 90% positive or higher reached 500 reviews 36.1% of the time; under 70%, 20.3%. Score and reach correlate weakly (ρ = 0.13). Steam shows a score once a game has 10 reviews, so the first players set it.
- Playtest sentiment and crash reports before launch.
- Release day
- Games released Tuesday to Thursday reached 500 reviews 10.5% of the time; on Saturday or Sunday, 4.2%. Weekend releases are cheaper and less often from studios with a Steam page, so the day partly stands in for who is releasing. Month mattered less (7.5% to 10%).
- The release day and the other games launching that week.
- Track record
- 60.8% of games were their developer’s first on Steam; those reached 500 reviews 7.8% of the time, against 10.7% for developers with 1 to 19 earlier games. An outside publisher went with 2.03 times the reviews, other factors equal, though publishers choose games they expect to sell.
- What each release teaches about the next one.
- Share reaching 500 reviews, without and with: all games or the sample
- Also measured, with no clear effect once the others were held equal: a demo (×1.21), Early Access (×0.77), the Indie label (×0.95) and a Mac or Linux build (×1.15).
- Full analysis →
- Platforms
- This data is from Steam, where paid games earned $11.7 billion in 2025. Other stores trade reach, fees and crowding differently:
- Epic Games Store
- No store fee on a game’s first $1 million a year since June 2025, then 12%. More than 6,000 games; players spent $400 million on third-party games there in 2025, up 57%.
- Nintendo eShop
- 3,057 releases in North America across Switch and Switch 2 in 2025. The charts now rank games by revenue over 72 hours, which moves very cheap games down.
- itch.io
- New game pages per day doubled, from about 3,000 in August 2026 to over 6,000 by the end of October, while downloads and purchases did not.
- Mobile
- Games made $82 billion from in-app purchases in 2025, almost all of it free to play. Paid mobile releases rose 77% in 2025, to just under 750.
- These figures come from each store or from industry trackers, not from this study’s data.
- AI
- Steam asks developers to disclose generative AI content that players see or hear; since January 2026, coding tools do not count. In the sample, 15.1% of 2024 releases and 18.4% of 2025 releases carry a disclosure. An independent count of 63,600 releases found 49.9% in October 2026.
- Share of games with an AI disclosure, by release year
- Among 2024 and 2025 releases, games with a disclosure never reached 10 reviews 54.2% of the time, against 41% without, and reached 500 at about the same rate (9.3% and 7.8%). Developers are split: in GDC’s November 2026 survey, 40% use generative AI at work and 55% say it is hurting the industry.
- The newer risk is copying. In March 2026, Freya Holmér posted a 50-second video of a prototype and counted up to four AI-made versions in mobile stores within days. Digital Sun, the studio behind Moonlighter, scaled back a public playtest over the same concern. Practices studios use:
- Keyed playtests
- Steam Playtest and key-based builds limit who can download a build. A public demo reaches more players but hands out the files.
- Media instead of builds
- Video, GIFs and screenshots show a game without giving away code or assets that can be decompiled.
- Private source and art
- No public repositories or asset folders before launch; press builds carry a watermark or a build per key.
- Dated records
- Commits, art files and builds with dates show who made what first if a copy appears.
- What copyright covers
- Code, art, music and text, but not mechanics or ideas (Tetris Holding v. Xio, 2012), and only the human-made parts of AI-assisted work (Thaler v. Perlmutter, 2025).
- Takedowns
- Steam, the App Store and Google Play accept copyright complaints against copies that reuse a game’s code, art or name.
- There is a case against hiding. Chris Zukowski, who writes How To Market A Game, argues that demos are still the best way to raise a game’s visibility and that cloners target a narrow set of games: ideas that have already gone viral, with generic art. In this sample, games with a demo reached 500 reviews 10.6% of the time, against 8.8% without, and never reached 10 30.5% of the time, against 41.5%.
- This is not legal advice. An IP attorney can say what applies to a specific game.
- Method
- Census: all 134,077 games in Steam’s store search on Dec 14, 2026, with review summary, price, release date, platforms and top tags. Sample: a 2% random draw (1,573 games) of the 79,767 released from 2019 to 2025, with store pages, Steam Deck status, SteamSpy totals and each developer’s other games. Rates carry 95% intervals; effects come from a regression on log reviews with year and genre held equal. Analysis built with Claude.
- Download the sample (CSV) ↗
- Sources
- Steam store search, Games (data source)
- SteamSpy API (data source)
- GamingOnLinux (Dec 2025): over 19,000 games released on Steam in 2025, nearly half under 10 reviews
- Kotaku (Oct 2026): 2026 passes 2025 in Steam releases
- GamingOnLinux (Oct 2026): Steam Next Fest October 2026 lists 7,164 demos
- Sensor Tower: State of Gaming 2026 (Steam premium revenue $11.7B)
- Epic Games Store: 0% store fee on the first $1,000,000 per app per year
- Epic Games Store: 2025 Year in Review
- Nintendo World Report: the Switch eShop 2025 in review
- TechRadar: eShop charts now rank by revenue over 72 hours
- PC Gamer (Nov 2026): new game pages per day on itch.io doubled
- PocketGamer.biz: Sensor Tower State of Gaming 2026, $82bn mobile in-app revenue
- GameDev.net: paid mobile releases up 77% in 2025 (AppMagic)
- PC Gamer (Jan 2026): Steam’s AI disclosure covers content players consume
- Dexerto (Nov 2026): 49.9% of October 2026 Steam releases disclosed AI
- GamingOnLinux (Nov 2026): GDC survey, 40% of developers use generative AI
- GamesRadar: GDC survey, 55% say generative AI has a negative impact
- 404 Media: AI made cloning games easier than ever
- Kotaku: people are using AI to clone games before indie developers release them
- Game Developer: Moonlighter developer delays public playtest over AI cloning
- How To Market A Game (Oct 2026): AI cloners are here, are indie devs cooked?
- Tetris Holding, LLC v. Xio Interactive, Inc., 863 F. Supp. 2d 394 (D.N.J. 2012)
- Thaler v. Perlmutter (D.C. Cir. 2025): human authorship required
