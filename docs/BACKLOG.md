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
| F1 | "Redo list" on Home: wrong problems, oldest first, with their notes | The error log in one place (Days 29, 42) | small | done |
| F2 | Print view of the toolbox and the recaps | Review on paper (Day 44) | small | done |
| F3 | Tag the second-round B-problems 2011–2016 in `problems.json` | More answer-only drills for part 2 | medium | done |
| F4 | Tag the finals 2010–2017 in `problems.json` | More final-level ideas | medium | done |
| F5 | "Minutes spent" per problem in Practice | Speed is the main limit | small | done |

## 5. Quality pass (after the features)

**Done 24 Dec 2026**, for all 40 lessons and 9 solutions:
- Read every lesson as the learner would: is each sentence short and clear? Is the picture the clearest it can be?
- Check that each lesson only uses tools from its prerequisites.
- Re-check every number in every lesson and solution with a script.
- Look at every page on a phone width and in dark mode (labels: I-016).
- Check the hand-picked practice problems against the official PDFs. They were picked from the `desc` lines while the paper site was blocked (until 22 Dec 2026). **Done 23 Dec 2026:** all 141 picks read in the PDFs; 9 `desc` lines and 1 topic fixed; 17 picks swapped and 3 dropped in 16 lessons.

## 6. Questions for the learner

Write questions here that only the learner can answer. Go on with other work meanwhile.

One line in section 1 is enough, for example "yes to 2 and 3".

- Question 1 (24 Dec 2026): everything planned is done (40 lessons, 9 solutions, features F1–F5, the quality pass). Which of the ideas in section 7 do you want? Or was something in a lesson unclear?
- Question 2 (25 Dec 2026): the B-problem marathon (Day 27) and the B-sprint (Day 36) repeat problems that you know by then. May we put nine unused second-round problems there? (Section 7 has the list.)
- Question 3 (26 Dec 2026): two kinds of problems come back in the papers, but have no lesson: chains and networks, and cubes and dice (section 7 has the numbers). May we add two short extra lessons? The days of the plan stay the same.

## 7. Ideas (not approved; ask the learner first)

- A short daily warm-up page with 3 random A-problems from the practice bank.
- A sound at the end of the mock timer.
- An extra lesson "Points and lines": who can be next to whom, who knows whom, who shakes hands with whom. Draw points and lines, look for a point with one line, and count the lines twice. About 7 of the 108 first-round problems of 2018–2026 need it, and many finals. Now only C3, C6 and P3 touch it.
- An extra lesson "Cubes, dice and nets": 6 first-round problems of 2012–2022, and one second-round problem. No lesson has a cube.
- English versions of the parked Dutch sources (`docs/PARKED.md`).
- New problems for the B-problem marathon (Day 27) and the B-sprint (Day 36): by then you know almost all of their problems. Nine second-round problems are still unused: 2011 B1, B3, B5; 2012 B1, B2, B3; 2013 B1, B3, B5.
- For agents: a touch check in `scripts/smoke_test.py`: drag every handle with a real touch, and measure what you can tap at 390 px. It would have found I-017 and I-020.
- For agents: a label check in `scripts/smoke_test.py`: compare the boxes of all picture labels at both ends of every slider, and report two labels that overlap. It would have found I-026.
- For agents: a width check in `scripts/smoke_test.py`: open every step, explanation and folded part, then measure the page at 360 px. It would have found I-038.
- For agents: let `scripts/smoke_test.py` open its pages in parallel. `make check` then takes about 25 seconds instead of 3 minutes (tried on 24 Dec 2026, same pages and checks).

## 8. Known limits

- Topic labels and levels are our own estimates (levels come from the problem's position).
- The format of the internal round on 13 Jan is not confirmed.
- Whether the WOB hands out the English paper without asking is not confirmed. The organisers can be asked: info@wiskundeolympiade.nl.
