# Decisions

Short records of choices that shape the repo. Do not undo one without a good reason. If you change one, add a new entry that says why.

## D1. A static site with no build step (14 Dec 2026)
**Choice:** plain HTML, CSS, JavaScript modules and JSON. No framework, no bundler, no npm.
**Why:** nothing to install or update; any agent can read and change every file; GitHub Pages serves it as-is.
**Cost:** a little repeated markup in the page shells. Accepted.

## D2. Data in JSON, content in HTML (14 Dec 2026)
**Choice:** the plan, papers, problems, units and sources live in `site/data/*.json`. Lesson text lives in `site/lessons/*.html`.
**Why:** the data drives several pages (Plan, Practice, Exams, Home). Lesson text needs free HTML for pictures and widgets.
**Note:** the JSON files are the source of truth. A one-off script made the first version; it is not kept.

## D3. Link to papers, never copy them (14 Dec 2026)
**Choice:** the site links to the official PDFs and describes each problem in one line of our own words. Lessons use original examples.
**Why:** the papers are © Stichting Nederlandse Wiskunde Olympiade. The official PDFs also come with official solutions.

## D4. Which papers are kept (14 Dec 2026)
**Choice:** first round 2009–2026, closing problems 2015–2026, finals 2010–2026 (the hardest paper from 2014), second round 2011–2026. All have English versions.
**Removed:** first round before 2009 (Dutch only, or the old 9-problem format before 2006), finals before 2010 (Dutch only), second round 2010 (no English solutions), closing problem 2014 (Dutch only, file broken when checked).
**Update (D14):** only English links are kept for the papers that stay.
**Why:** the learner does not read Dutch well; old formats train the wrong pace.

## D5. Mocks use the newest papers (14 Dec 2026)
**Choice:** first round 2017–2026 are the 10 mocks; 2009–2016 are the practice bank. Mock papers are hidden in Practice until their mock is saved.
**Why:** newer papers are closest to 2027. Each mock is only useful once.

## D6. Hybrid plan: lessons, then mocks (14 Dec 2026)
**Choice:** a few days of short lessons, then a timed mock, then fixes; difficulty rises each week. See `docs/STUDY_PLAN.md`.
**Why:** the WOB is one mixed paper under time pressure. Lessons alone or past papers alone each miss half of that.

## D7. Levels from the problem position (14 Dec 2026)
**Choice:** A1–A4 = level 1, A5–B2 = level 2, B3–B4 = level 3; closing and final problems = level 3.
**Why:** the papers get harder along the way. It is an estimate; the site says so.

## D8. Topic labels are our own (14 Dec 2026)
**Choice:** one main topic per problem (counting, geometry, number theory, algebra, logic).
**Why:** the organisers publish no syllabus or topic labels per problem. Treat the counts as rough.
**Update (26 Dec 2026):** the label is a track whose lessons teach the main tool of the official solution. "Where you lose points" on Home sends the learner to that track, so a label must lead to a lesson that helps. For example, "no two numbers add up to 10" is counting (pigeonhole, C5), not logic.

## D9. Progress in localStorage, with export (14 Dec 2026)
**Choice:** no accounts and no server. Progress is stored in the browser under `wobprep.v1`; Home can export and import a backup.
**Why:** one learner, private by default, nothing to run.
**Risk:** clearing the browser loses progress. The backup button is the answer.

## D10. Self-marking in mocks (14 Dec 2026)
**Choice:** the Mock page does not store answer keys. The learner marks each answer with the official solutions.
**Why:** no copying of official material; no risk of a wrong key in our data. For closing problems without an English solution, the learner marks against our own English solution (D14).
**Rule:** the closing problem counts as "right" in the stats at 5 points or more.

## D11. Math as plain text (14 Dec 2026)
**Choice:** formulas are plain HTML (×, −, ², `.frac`). No KaTeX or MathJax.
**Why:** the first round needs little notation; no outside scripts (D1). Revisit only if a part-2 lesson truly needs it.

## D12. Deploy with GitHub Actions (14 Dec 2026)
**Choice:** `validate.py --strict` runs on every push and pull request; `main` deploys `site/` to Pages with `actions/upload-pages-artifact` and `actions/deploy-pages`.
**Versions:** checkout v7, setup-python v7, configure-pages v6, upload-pages-artifact v5, deploy-pages v5 (the latest major versions on their release pages, checked 14 Dec 2026). If the workflow fails after GitHub changes an action, check the release pages first.
**Note:** no `.nojekyll` file: Actions-based Pages deploys do not run Jekyll, and upload-pages-artifact v4 and newer skip hidden files anyway.

## D13. Simple English, checked by a script (14 Dec 2026)
**Choice:** short sentences, common words, no "obviously". `validate.py` warns on sentences over 25 words and on banned words.
**Why:** the learner reads English as a second language.

## D14. English only on the site (14 Dec 2026)
**Choice:** no Dutch words and no Dutch links on the site. Dutch sources are parked in `docs/PARKED.md`. Where a closing problem has only a Dutch official solution (2015–2024), an agent writes our own English solution in `site/solutions/`.
**Why:** the learner does not read Dutch. Our own solutions avoid publishing a translation of someone else's text.
**Check:** `validate.py` fails on Dutch links in the data and on common Dutch words in any text.

## D15. A daily agent run (14 Dec 2026)
**Choice:** `.github/workflows/daily-agent.yml` runs an AI agent every day with `PROMPT.md`. The agent commits; the workflow runs the strict checks and pushes only if they pass, then publishes.
**Why:** the content must grow every day to stay ahead of the plan, without the learner doing the work.
**Safety:** failed work goes to a side branch; `main` and the live site stay working.

## D16. The to-do list comes from the data (14 Dec 2026)
**Choice:** `make next` (scripts/next.py) lists open lessons and solutions by the day they are needed. There is no hand-written list of lessons.
**Why:** a hand-written list goes out of date; the data cannot.

## D17. Nothing stranded (14 Dec 2026)
**Choice:** `make check` fails on drafts, on files that do not belong to the data, and on ready work missing from "What's new". `make finish` does the bookkeeping (status, toolbox line, changelog) in one step.
**Why:** many short agent sessions; each must leave the repo complete.

## D18. A UI refresh with a theme button (14 Dec 2026)
**Choice:** the learner asked for a more modern, polished look with full light and dark support. The tokens got a cooler background, `--surface-2`, `--line-strong` and three shadow tokens; Home tiles got simple line icons; lessons got a step menu; the header got an Auto / Light / Dark button.
**Why:** a friendlier, clearer site for daily use; dark mode the learner can choose, not only the device setting.
**Rules kept:** system fonts only, no outside code or images, colours only as tokens, AA contrast in both themes. Geometry green, algebra orange, logic pink and the good, bad and warn colours were darkened a little in light mode to pass AA.

## D19. Rules for a clean month of agent runs (14 Dec 2026)
**Choice:** asked by the learner. Commit messages are a subject and a short description: no links, no trailer lines (`make push` strips them). Only `main` on GitHub. Technical problems go to `docs/ISSUES.md`, with a "Remember" line. The learner's requests go to `docs/BACKLOG.md`, section 1, and come first. `make check` fails on stray files. AGENTS.md sections 8 and 9 hold the rules.
**Why:** 30 days of daily agent runs must stay on the learning content, and leave a repo that is easy to read and use.

## D20. Plan days by number, not by date (14 Dec 2026)
**Choice:** asked by the learner. The Plan page and Home show "Day N" only; each day has a Start button and the Plan page has a numbered day picker. The dates stay in `plan.json` for agents.
**Why:** the learner chooses when to study; a missed calendar date should never make the plan feel late.

## D21. Design v2: dark by default, compact screens, countdown, locked (14 Dec 2026)
**Choice:** asked by the learner. Dark is the default; the automatic theme of D18 is gone, and the header button switches to light and back. Hairline dividers, tints instead of solid colour, one primary button per area. Under 900 px a menu button opens the pages as a grid. A live countdown on Home, Plan and in the header. The Apple system font on Apple devices, self-hosted Inter elsewhere (the one exception to "no web fonts"). The font and tokens are locked by `make check` (`DESIGN_LOCK`).
**Why:** a calm, modern site that stays clear on an iPhone and an iPad mini, and stays the same for every agent run.

## D22. Times for right and wrong marks (23 Dec 2026)
**Choice:** the progress store keeps the time of each right or wrong mark (`markedAt`, in `wobprep.v1`). The Redo list on Home (F1) and Practice with status Wrong show the oldest mistake first. "Wrong again" gives a problem a new time, so it moves to the end.
**Why:** a mistake made days ago is the best one to redo now. A new optional field keeps old data and old backups valid, so no `wobprep.v2` key is needed.

## D23. Second-round problems get their own type (23 Dec 2026)
**Choice:** the B-problems of the second round 2011–2016 are in `problems.json` with type `S`, 4 points and level 3 (F3). `scripts/validate.py` accepts the type. Practice labels them "Second round 2014 · B3".
**Why:** with type `B` they would mix into the first-round B-problem lists of the plan. Day 36 lists the B-problems of 2015 and 2016, and the second round of 2015 is the drill of Day 37.

## D24. Minutes per problem and an exam pace (23 Dec 2026)
**Choice:** every problem list has a stopwatch and a box for the minutes (F5), saved as `minutes` in `wobprep.v1`. Practice compares your average per type with the exam pace: an A-problem about 3 minutes, a B-problem about 9, the closing problem 20. Final problems get no pace.
**Why:** speed is the main limit. The pace follows lessons S1 and S3 and the plan's A-sprint (8 A-problems in 25 minutes, so about 35 minutes for the 4 B-problems).

## D25. New problems in the later lessons (25 Dec 2026)
**Choice:** the practice lists of C5, G5, N5, C6, G6, N6, P2–P5, A6, C8, L3 and G7 each got one or two problems that the plan did not use yet: second-round B-problems of 2011–2014 and 2016, and five finals of 2010–2013: four with a short answer, and one game. They replace first-round problems that the learner had met two or three times. Hard ones have a folded hint.
**Why:** by Day 18, the plan has used 92 of the 96 first-round practice problems, and the "final-level" lessons had no problem of a final. The drills of Day 34 (second round 2014, the problems with a figure) and Day 37 (second round 2015) stay unseen, and so do the mocks.

## D26. Weak topics are ranked by points (2 Jan 2027)
**Choice:** "Where you lose points" on Home multiplies your share of wrong answers by the points that the topic has in an average first-round paper of 2017–2026. A topic with fewer than 5 marks gets no number.
**Why:** Days 23 and 25 send the learner to the topic that costs most. Counting is worth about 11 of the 36 points and logic about 3, so the share alone points to the wrong topic (`docs/ISSUES.md`, I-048).
