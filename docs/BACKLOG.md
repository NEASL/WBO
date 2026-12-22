# Backlog

**The to-do list for lessons and solutions is `make next`.** It reads the data, so it is always up to date, and it shows when each item is needed. This file holds everything else: the learner's requests, features, the quality pass, questions and ideas. Overview: `docs/STATUS.md`. What sessions did: `docs/SESSION_LOG.md`. Technical problems: `docs/ISSUES.md`.

Order of work in every session (see `AGENTS.md`, section 5):
1. Fix anything broken (`make check`, open items in `docs/ISSUES.md`, `.health/report.md` if it exists).
2. The learner's open requests (section 1).
3. Finish drafts, then the items from `make next`.
4. When `make next` says all content is ready: the features (section 4), then the quality pass (section 5).

## 1. Requests from the learner

The learner writes here: something unclear in a lesson, a wish, a mistake on the site. One line each, as `- [ ] ...`.
Agents: do these first, then tick them and add the date: `- [x] ... (done 16 Dec 2026)`. If a request would change the plan's dates, the mock papers or the order of lessons, ask first (section 6).

- [ ] (none yet)

## 2. Target

| By | What |
|---|---|
| 2 days before each plan day | Its lessons and solutions are ready (`make next` tracks this) |
| Sat 2 Jan 2027 | All lessons up to Day 30 and the English solutions for Mocks 3–7 |
| Fri 15 Jan 2027 | All 40 lessons and all 9 English solutions |
| Fri 22 Jan 2027 | Features F1–F5 done; quality pass done |

At about 4 items a day, all 38 lessons and 9 solutions take about 12 days.

## 3. Widgets: build them so they can be reused

Build each widget when its first lesson needs it. Prefer one general widget over several one-off widgets.

| Widget | First lesson | Also useful for |
|---|---|---|
| `number-grid`: numbers 1–N, shade cells by a rule (multiples, primes, squares, digit rules) | C2 | N2, N6, S5 |
| `triangle-angles`: drag a corner, see the three angles and their sum | G1 | G5 |
| `shear-area`: slide a corner along a line, the area stays the same | G2 | G6 |
| `pythagoras`: squares on the sides of a right triangle | G3 | G6, G7 |
| `scale-figure`: a scale slider for lengths and areas | G4 | – |
| `clock-mod`: a wheel with n positions, step around | N3 | N4, P2 |
| `balance`: a balance scale for equations | A1 | A6 |
| `rates`: two taps or two walkers with adjustable rates | A2 | – |
| `sequence`: start, step or rule; terms and sum | A3 | C8, P5 |
| `truth-toggle`: people as truth-tellers or liars; broken statements light up | L1 | L2 |
| `option-tester`: five options; cross them out with a test | S2 | S3 |
| `boxes`: drop items into boxes (pigeonhole, stars and bars) | C4 | C5 |
| `grid-paths`: path counts at each crossing | C6 | – |
| `bead-ring`: rotate and flip a ring of beads | C7 | – |
| `coin-game`: take-away game with winning positions | L3 | – |

## 4. Features (after the content)

| # | Feature | Why | Size | Status |
|---|---|---|---|---|
| F1 | "Redo list" on Home: wrong problems, oldest first, with their notes | The error log in one place (Days 29, 42) | small | open |
| F2 | Print view of the toolbox and the recaps | Review on paper (Day 44) | small | open |
| F3 | Tag the second-round B-problems 2011–2016 in `problems.json` | More answer-only drills for part 2 | medium | open |
| F4 | Tag the finals 2010–2017 in `problems.json` | More final-level ideas | medium | open |
| F5 | "Minutes spent" per problem in Practice | Speed is the main limit | small | open |

## 5. Quality pass (after the features)

- Read every lesson as the learner would: is each sentence short and clear? Is the picture the clearest it can be?
- Check that each lesson only uses tools from its prerequisites.
- Re-check every number in every lesson and solution with a script.
- Look at every page on a phone width and in dark mode.

## 6. Questions for the learner

Write questions here that only the learner can answer. Go on with other work meanwhile.

- Cloud sessions cannot open www.wiskundeolympiade.nl: the session's network settings block it. So agents pick practice problems from the `desc` lines in `problems.json`, without reading the official PDF. Do you want to allow that site in the cloud environment's network settings? (asked 15 Dec 2026)
- **This now blocks the English solutions.** Each one needs the official English problem PDF, from the same site; the web archive is blocked too (checked 17 Dec 2026). The first, CP-2015, must be ready by Thu 31 Dec for Day 20. Please allow www.wiskundeolympiade.nl in the cloud environment's network settings: open the environment of this scheduled task, set **Network access** to **Limited**, add `www.wiskundeolympiade.nl` under **Allowed domains**, then **Save changes**. Another way: add the secret `CLAUDE_CODE_OAUTH_TOKEN` to the repository (Settings → Secrets and variables → Actions). The daily GitHub Actions run has open internet, but without that secret it skips every day. Until then, sessions fix and polish. (asked 17 Dec 2026; still blocked on 22 Dec 2026, for curl and for the fetch tool; the daily run still skips without the secret)
- **All 40 lessons are ready (19 Dec 2026).** The 9 English solutions are now the only open content, and they wait for the paper site. AGENTS.md says the features come only after all content. While the site stays blocked, may sessions start the features that do not need it: F1 (Redo list), F2 (Print view) and F5 (Minutes spent)? Until you answer, sessions only fix and polish. (asked 19 Dec 2026)

## 7. Ideas (not approved; ask the learner first)

- A short daily warm-up page with 3 random A-problems from the practice bank.
- A sound at the end of the mock timer.
- English versions of the parked Dutch sources (`docs/PARKED.md`).

## 8. Known limits

- Topic labels and levels are our own estimates (levels come from the problem's position).
- The format of the internal round on 13 Jan is not confirmed.
- Whether the WOB hands out the English paper without asking is not confirmed. The organisers can be asked: info@wiskundeolympiade.nl.
