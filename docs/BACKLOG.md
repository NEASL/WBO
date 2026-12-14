# Backlog

**The to-do list for lessons and solutions is `make next`.** It reads the data, so it is always up to date, and it shows when each item is needed. This file holds everything else: features, the quality pass, questions, and the session log.

Order of work in every session (see `AGENTS.md`, section 5):
1. Fix anything broken (`make check`, `make links`, `.health/report.md`).
2. Finish drafts, then the items from `make next`.
3. When `make next` says all content is ready: the features below, then the quality pass.

## 1. Target

| By | What |
|---|---|
| 2 days before each plan day | Its lessons and solutions are ready (`make next` tracks this) |
| Sat 2 Jan 2027 | All lessons up to Day 30 and the English solutions for Mocks 3–7 |
| Fri 15 Jan 2027 | All 40 lessons and all 9 English solutions |
| Fri 22 Jan 2027 | Features F1–F5 done; quality pass done |

At about 4 items a day, all 38 lessons and 9 solutions take about 12 days.

## 2. Widgets: build them so they can be reused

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

## 3. Features (after the content)

| # | Feature | Why | Size | Status |
|---|---|---|---|---|
| F1 | "Redo list" on Home: wrong problems, oldest first, with their notes | The error log in one place (Days 29, 42) | small | open |
| F2 | Print view of the toolbox and the recaps | Review on paper (Day 44) | small | open |
| F3 | Tag the second-round B-problems 2011–2016 in `problems.json` | More answer-only drills for part 2 | medium | open |
| F4 | Tag the finals 2010–2017 in `problems.json` | More final-level ideas | medium | open |
| F5 | "Minutes spent" per problem in Practice | Speed is the main limit | small | open |

## 4. Quality pass (after the features)

- Read every lesson as the learner would: is each sentence short and clear? Is the picture the clearest it can be?
- Check that each lesson only uses tools from its prerequisites.
- Re-check every number in every lesson and solution with a script.
- Look at every page on a phone width and in dark mode.

## 5. Questions for the learner

Write questions here that only the learner can answer. Go on with other work meanwhile.

- (none yet)

## 6. Ideas (not approved; ask the learner first)

- A short daily warm-up page with 3 random A-problems from the practice bank.
- A sound at the end of the mock timer.
- English versions of the parked Dutch sources (`docs/PARKED.md`).

## 7. Known limits

- Topic labels and levels are our own estimates (levels come from the problem's position).
- The format of the internal round on 13 Jan is not confirmed.
- Whether the WOB hands out the English paper without asking is not confirmed. The organisers can be asked: info@wiskundeolympiade.nl.

## 8. Session log

Newest at the bottom. 3–5 lines per session: what you did, what you checked, what is next.

- **14 Dec 2026, foundation.** Built the site (7 pages, 6 widgets), the data (62 papers, 272 tagged problems, 40 units, 45 days), the model lessons S1 and C1, the templates, the checks and the workflows. Checked every answer in S1 and C1 by brute force, and every paper link against the research file. Next: lessons G1 and G2.
- **14 Dec 2026, upload pass.** English only: removed Dutch links and sources (parked in `docs/PARKED.md`); closing problems without an English solution get our own (`make solution`). Added `make` commands, `.venv` setup, `make next`, `make finish`, the link check, "What's new" on Home, strict checks for drafts, and the daily agent workflow. Next: `make next` (G1, G2 first).
