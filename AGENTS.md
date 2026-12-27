# AGENTS.md

Read this first, every time. It tells you what this repo is, what you own, and how every session runs.

## 1. What this is

A small study website for **one learner** who prepares for the **WOB 2027**, the Mathematical Olympiad for Companies.

| | |
|---|---|
| Internal company round | Wed 13 Jan 2027 (format not confirmed; we assume it is like WOB part 1) |
| WOB | Fri 29 Jan 2027, hosted by IMC Trading |
| Plan | 45 days, Day 1 = Mon 14 Dec 2026, about 1 hour a day |
| Part 1 | 8 A-problems × 2 points + 4 B-problems × 5 points, 60 minutes, no calculator |
| Part 2 | 1 closing problem at final level, 10 points, 20 minutes, answer only |

**The learner** is an adult, learns best from **pictures and things to click**, reads **English as a second language**, and does **not read Dutch**.

The site lives in `site/`. GitHub Actions checks it and publishes it every day.

## 2. You own this repo

Act like the owner, not a visitor.

- **Broken things come first.** If a check fails, a link is dead, a page shows an error, or data does not match: fix it before you add anything new. You do not need permission to fix.
- **Leave nothing half done.** Never end with a draft, an unused file, a failing check or uncommitted work. Finish it, or remove it.
- **Improve what you touch.** If you see unclear English, a confusing picture or a weak quiz question, make it better.
- **Write down what you did** (section 5, step 6), so the next session can carry on. `docs/STATUS.md` and `docs/SESSION_LOG.md` are how sessions hand over.
- **Push what you finished** to `main` (section 5, step 6). The site is built from `main` only.
- **Ask the learner only** before you change the plan's dates, the mock papers, the order of lessons, or the design rules.
- **Stay on track** (section 8) and **keep the repo clean** (section 9).

## 3. Hard rules

1. **English only on the site.** No Dutch words, no Dutch links. Dutch sources are parked in `docs/PARKED.md`. If a paper only has a Dutch solution, we write our own English solution.
2. **Never copy** problem text, solutions or figures from papers, books or websites. Link to the official English PDF and give the problem number. Write your own examples and your own solutions.
3. **Simple English.** About 15 words per sentence, never more than 25. Explain a technical word the first time. Never write "obviously" or "clearly".
4. **Every lesson has 7 steps**, in order: toy example, the idea, see it, core example, check yourself, practice, recap. The toy example always comes first.
5. **Visual and interactive.** At least one picture (inline SVG) and one widget the learner can change.
6. **Gradual.** Level 1, then 2, then 3. Only use tools from the prerequisite lessons.
7. **Check every number** with a short script before you publish it.
8. **No build step, no outside code.** Plain HTML, CSS, JavaScript modules and JSON. No frameworks, CDNs or outside images. The one web font (Inter) is self-hosted in `site/assets/fonts/`. Relative paths only.
9. **The design is locked** (`docs/DESIGN_SYSTEM.md`): dark by default, tokens only, no new colours, fonts or decoration. `make check` fails if the tokens or the font change; change them only when the learner asks.
10. **Never rename ids** (`C1`, `D1`, `R1-2019`, `R1-2012-A5`): the learner's progress is stored under them.
11. **Keep mock papers unseen.** Lessons and practice use the 2009–2016 papers only.

## 4. Commands

Run `make help` to see them all.

| Command | What it does |
|---|---|
| `make setup` | Once: creates `.venv` with Playwright; reuses a browser that is already installed, else downloads one |
| `make next` | **Your to-do list**, in order, from the data |
| `make lesson ID=G1` | Starts a lesson from the template (status: draft) |
| `make solution ID=CP-2019` | Starts our own English solution of a closing problem |
| `make finish ID=G1` | Publishes it: status ready, toolbox line, "What's new", checks |
| `make check` | Everything before a commit: refreshes `docs/STATUS.md`, strict rules, every page in a browser |
| `make status` | Refreshes `docs/STATUS.md` only |
| `make push` | After each finished item and at the end: syncs with `origin/main`, cleans the new commit messages, runs `make check`, pushes to `main` |
| `make links` | Opens every outside link (needs internet) |
| `make serve` | Preview at http://localhost:8000 |

## 5. How every session runs

1. **Start.** Read `docs/STATUS.md`: what is done, what is next, and the last session log entries. Then `make setup` (first time only), `make check` and `make next`. If `.health/report.md` exists (the GitHub Actions run writes it), read it too.
2. **Fix.** If anything is red or broken, fix it first and commit the fix. Open entries in `docs/ISSUES.md` that break a check, a page or a push count as broken.
3. **Work.** First the learner's open requests (`docs/BACKLOG.md`, section 1). Then the items from `make next`, in order: drafts first, then overdue, then the next ones. Do at least the number of items the "pace" line asks for.
4. **Per item:**
   1. `make lesson ID=...` or `make solution ID=...`
   2. Write it. Rules: `docs/CONTENT_GUIDE.md`. Look: `docs/DESIGN_SYSTEM.md`. New widget: `docs/ARCHITECTURE.md`, section 6.
   3. Check every number with a script.
   4. `make finish ID=...` (it runs the checks; fix until it passes).
   5. `make check`, look at the page wide and narrow, in light and dark, then commit: `Add lesson G1: angles in lines and shapes`.
   6. `make push`, so the finished item is safe on `main` even if the session stops early (not in the GitHub Actions run).
5. **When all content is ready,** take the features and the quality pass in `docs/BACKLOG.md`.
6. **End. Never skip this.**
   - `make check` must pass. Look at the pages you changed, wide and narrow, light and dark.
   - Add 3–5 lines to `docs/SESSION_LOG.md`: what you did, what you checked, what is next, and any blocker. Commit.
   - **Push to `main` with `make push`.** Only `main` is published. The daily GitHub Actions run is the one exception: there, the workflow pushes.
   - If the push fails, report it first in your summary and in the session log. Never end a session with work that exists only on your machine without saying so.

## 6. Where things are

```
AGENTS.md            this file (CLAUDE.md points here)
PROMPT.md            the prompt for a session (the daily run uses it too)
Makefile             all commands
docs/
  STATUS.md          where we stand: done, next, open questions (generated: make status)  <- read at the start
  SESSION_LOG.md     what each session did, newest at the bottom                         <- write at the end
  ISSUES.md          technical problems: open, fixed, and what to remember              <- write when something breaks
  CONTENT_GUIDE.md   how to write lessons and solutions   <- read before writing
  DESIGN_SYSTEM.md   how things look                      <- read before HTML, CSS or SVG
  ARCHITECTURE.md    how code, data and workflows work    <- read before JS or JSON
  STUDY_PLAN.md      why the plan looks like it does
  BACKLOG.md         the learner's requests (do first), features, quality pass, questions, ideas
  DECISIONS.md       choices not to undo without a reason
  PARKED.md          Dutch sources, parked for later
  research/sources.md  the research behind it all (archive)
site/                the website (published as-is)
  index.html ...     7 pages
  lessons/           one file per lesson + _template.html
  solutions/         our own English solutions + _template.html
  assets/            css, js (core, pages, widgets), favicon
  data/              all data (JSON): the source of truth
scripts/             validate, smoke_test, check_links, next, status, new, finish, setup (+ common.py)
.github/workflows/   deploy.yml (check + publish), daily-agent.yml (daily run)
```

## 7. When you are not sure

- An exam fact that is not in `docs/research/sources.md`: check the official site, add the source and the date there, or leave the fact out.
- A choice that only the learner can make: write it in `docs/BACKLOG.md` under "Questions for the learner", and go on with other work.

## 8. Stay on track

The learner needs **lessons and practice, on time**. That is the job. Everything else serves it.

**Priority, every session:**
1. Broken things: a failing check, a page with an error, an open issue that blocks work (`docs/ISSUES.md`).
2. The learner's open requests (`docs/BACKLOG.md`, section 1).
3. Lessons and English solutions from `make next`, in order, at least the pace. Then stay ahead: more items, in order.
4. Only when `make next` says all content is ready: the features, then the quality pass (`docs/BACKLOG.md`).

**Not your job, unless the learner asks** (write the idea in `docs/BACKLOG.md`, section 7, and go on):
- new pages, new features, new tools, a new look, or changes to the plan;
- refactoring code that works, or rewriting finished lessons that pass the checks (small fixes to unclear English, a wrong number or a confusing picture are welcome);
- changes to the workflows, the Makefile or the scripts, except to fix something broken. Log such a fix in `docs/ISSUES.md`.

**Finish one item at a time:** write it, check it, `make finish`, commit, `make push`. Never start the next item while one is half done.

## 9. Keep the repo clean

**Commit messages.** A short subject in the imperative (for example `Add lesson A1: letters for unknowns`) and, if useful, 1–3 lines on what and why. Nothing else: **no links** (no session links, no tool links), no `Co-Authored-By`, `Claude-Session` or other trailer lines, no "Generated with" lines. The same holds for pull request descriptions. `make push` removes such lines from new commits if they slip in.

**Branches.** Push to `main` only (`make push`). Do not create other branches on GitHub.

**Files.** Every file has one place (section 6). `make check` fails on stray files: nothing new at the top of the repo, only Python in `scripts/`, only Markdown in `docs/`, only the known folders in `site/`. Scratch work, screenshots and test scripts stay outside the repo (or in ignored folders) and are never committed.

**Where to write what.** Do not start new documents.

| What | Where |
|---|---|
| What you did, checked and left for next time | `docs/SESSION_LOG.md` (3–5 lines, about 80 words) |
| A technical problem, its fix, and what to remember | `docs/ISSUES.md` |
| A question that only the learner can answer | `docs/BACKLOG.md`, section 6 |
| An idea that is not approved | `docs/BACKLOG.md`, section 7 |
| A choice that shapes the repo | `docs/DECISIONS.md` |
| A new exam fact, with its source and date | `docs/research/sources.md` |

