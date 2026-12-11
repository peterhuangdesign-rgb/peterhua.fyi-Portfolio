# Game heuristic evaluation template

A reusable breakdown for inspecting a game's usability against Pinelle, Wong & Stach's 10 game heuristics (CHI 2008), with an engagement lens alongside. Duplicate this file for each game.

Peter Huang · peterhua.fyi

## Session details

| Field | Entry |
|---|---|
| Game | |
| Developer / studio | |
| Build or version | |
| Platform and input (KB+M, controller, touch) | |
| Genre | |
| Single-player / multiplayer modes reviewed | |
| Scope (e.g. first 30 min, tutorial to first boss) | |
| Time played before inspecting | |
| Time spent inspecting | |
| Evaluator(s) | |
| Evaluator familiarity with genre (none / some / expert) | |
| Recording (clip folder or link) | |

## Design intent

Errors are part of play in games, so separate deliberate challenge from usability problems before logging anything.

- **Target player:**
- **Core loop (one sentence):**
- **Intended challenge (what is meant to be hard):**
- **Intended feeling at this point in the game:**
- **Source for intent (store page, dev notes, trailer, interview):**

## Heuristic checklist

| # | Heuristic | Check for | Problems found | Mean severity |
|---|---|---|---|---|
| H1 | Consistent responses to the player's actions | Hit detection, physics, movement and enemy behavior that behave predictably; the same input always gives the same result | | |
| H2 | Customizable video, audio, difficulty and speed | Graphics and sound options, difficulty levels, game-speed or pacing controls | | |
| H3 | Predictable, reasonable computer-controlled units | Teammate and unit AI, pathfinding, units that need extra commands to fix their mistakes | | |
| H4 | Unobstructed views suited to the current action | Camera angles per activity (combat, jumping, tight rooms), occlusion, camera lag | | |
| H5 | Skippable non-playable and repeated content | Cutscenes, dialogue and repeated sequences that can't be skipped | | |
| H6 | Intuitive, customizable input mappings | Default bindings, genre conventions, remapping, device support, expert shortcuts | | |
| H7 | Manageable controls with the right sensitivity and responsiveness | Oversensitive or sluggish controls, input lag, real-world controls that don't feel real | | |
| H8 | Information on game status | Health, location, objectives, teammates, enemies; enough to make decisions | | |
| H9 | Instructions, training and help | Tutorial, in-game help, defaults or recommendations for complex choices, docs for icons and systems | | |
| H10 | Easy-to-read visuals with minimal micromanagement | Maps, radar, icons, HUD clutter, telling interactive from decorative, hunting through menus | | |
| H11 | Other (outside the set) | Problems that fit none of the above | | |

## Engagement lens

The 10 heuristics cover usability only. Log fun and pacing observations here, kept apart from the issue log; HEP and PLAY (Desurvire et al.) are fuller sets for this.

| Area | Observation | Timestamp |
|---|---|---|
| Onboarding curve: when did I first feel competent? | | |
| Challenge vs. skill: too easy, too hard, or right? | | |
| Pacing: where did it drag or rush? | | |
| Goals and rewards: did I know what I was working toward? | | |
| Felt vs. intended emotion | | |
| Moment I wanted to stop playing | | |
| Moment I wanted to keep playing | | |

## Severity scale

Rate each problem on how often it happens, how much it blocks the player, and whether players can learn around it.

| Rating | Label | Priority |
|---|---|---|
| 1 | Cosmetic | Fix only if time allows |
| 2 | Minor | Low priority |
| 3 | Major | High priority |
| 4 | Catastrophe | Must fix before release |

## Issue log

| ID | Where (level, screen, timestamp) | What happened | Heuristic | Severity (1–4) | Intended challenge? | Evidence (clip, screenshot) | Recommendation |
|---|---|---|---|---|---|---|---|
| Example | Tutorial, 02:15 | Dodge is shown as an icon but never named or bound to a button; died twice before finding it | H9 | 3 | No | clip_0215.mp4 | Add a one-time prompt naming the button the first time dodge is needed |
| 01 | | | | | | | |
| 02 | | | | | | | |
| 03 | | | | | | | |
| 04 | | | | | | | |
| 05 | | | | | | | |

## Merging evaluators

Each evaluator logs alone first, then the group merges.

1. Combine duplicates into one row and list everyone who found it.
2. Drop entries that are preferences or gameplay opinions rather than usability problems.
3. Agree a single severity; where ratings differ by 2 or more, discuss before averaging.
4. Check each row's heuristic tag actually matches the problem.

| Merged ID | Problem | Found by | Individual ratings | Agreed severity |
|---|---|---|---|---|
| M01 | | | | |
| M02 | | | | |
| M03 | | | | |

## Summary for the team

**Headline:** one sentence on the biggest usability risk, with its severity.

**Top issues (highest severity first)**

1.
2.
3.

**What works well (keep)**

-
-

**Problems per heuristic:** carry the counts from the checklist; the heuristics with the most problems show where to look next.

**Next step**

- [ ] Confirm the top 3 issues with 3–5 players in a short playtest
- [ ] Share the summary and issue log with the developer

## Scope limits

- The 10 heuristics were built from reviews of single-player PC games. Add your own rows under H11 for multiplayer (team awareness, communication, session management), motion or touch input, and serious games.
- Heuristic evaluation predicts problems; it does not confirm them. Treat the issue log as hypotheses until players hit the same problems.
- A checklist narrows attention. Play freely before inspecting, and keep H11 open for anything the set misses.

## Sources

- Pinelle, D., Wong, N., & Stach, T. (2008). Heuristic evaluation for games: Usability principles for video game design. *CHI 2008*, 1453–1462. https://doi.org/10.1145/1357054.1357282
- Nielsen, J. Severity ratings for usability problems (the 1–4 scale). https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/
- Desurvire, H., Caplan, M., & Toth, J. (2004). Using heuristics to evaluate the playability of games (HEP). *CHI 2004 Extended Abstracts*. https://doi.org/10.1145/985921.986102
