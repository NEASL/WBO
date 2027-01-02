# Architecture

A static website with no build step. The browser loads plain HTML, CSS, JavaScript modules and JSON. GitHub Actions checks the files and publishes the `site/` folder to GitHub Pages. Its `index.html` becomes the front page of the site.

## 1. Folders

```
site/                         published as-is
  index.html                  Home: countdown, next step, progress, redo list, weak topics
  plan.html                   The 45 days, with tasks to tick
  topics.html                 Tracks and lessons, the toolbox; topics.html?view=print: every recap, for paper
  practice.html               The problem bank with filters
  exams.html                  All papers by round and year
  mock.html                   Timer, answer sheet, marking, score history
  sources.html                Books, sites, reports
  lessons/
    _template.html            The lesson template (make lesson ID=... copies it)
    exam-1-format.html        Lesson S1 (model)
    counting-1-multiply.html  Lesson C1 (model)
  solutions/
    _template.html            Our own English solutions of closing problems (make solution ID=...)
  assets/
    favicon.svg
    css/style.css             All styles and tokens (docs/DESIGN_SYSTEM.md)
    fonts/                    Inter (self-hosted, SIL Open Font License: OFL.txt)
    js/theme.js               Dark by default; applies a stored "light" before the page paints (a normal script in every <head>)
    js/core.js                Shared: data, progress store, DOM helpers, page shell (menu, theme button, time left), widget loader, dates, countdown, timer
    js/problems.js            Problem bank: filter, sort, render, right/wrong, notes
    js/charts.js              Small charts in SVG and HTML
    js/drag.js                Drag a point in an SVG picture (mouse, touch, arrow keys); pie slices for angles
    js/plan-tasks.js          Plan tasks: links, done state
    js/pages/<page>.js        One module per page; lesson.js serves every lesson, solution.js every solution
    js/widgets/<name>.js      One module per widget
  data/
    config.json  papers.json  problems.json  units.json  plan.json  resources.json  changelog.json
scripts/                      Standard-library Python (smoke_test.py also needs Playwright: make setup)
  validate.py                 Rules, data, local links, English only, drafts (CI runs it with --strict)
  smoke_test.py               Opens every page in a headless browser, fails on errors
  check_links.py              Opens every outside link (needs internet)
  next.py                     The to-do list, from the data (with today's date and the pace)
  status.py                   Writes docs/STATUS.md: done, next, open questions, last sessions
  setup.py                    make setup: .venv with Playwright; reuses a pre-installed browser (cloud sessions)
  new.py                      Starts a lesson or a solution from its template
  finish.py                   Marks it ready, adds it to "What's new", runs the checks
  common.py                   Shared helpers
Makefile                      One command for each of the above (make help)
requirements-dev.txt          Playwright, for the smoke test (installed into .venv by make setup)
docs/                         STATUS.md (generated), SESSION_LOG.md, ISSUES.md, guides, plan, backlog, decisions, parked sources, research
.github/workflows/
  deploy.yml                  Check on every push and pull request; publish main to Pages
  daily-agent.yml             Every day: health report, AI agent run, strict checks, push, publish
```

## 2. How a page works

1. The HTML file is a thin shell: `<head>` with the stylesheet and one module script, then a skip link, `<header data-shell="header">`, `<main>` with empty `data-slot="…"` elements, and `<footer data-shell="footer">`.
2. The page module (for example `assets/js/pages/plan.js`) calls `renderShell()` to draw the header and footer.
3. It loads data with `loadData('plan')` (each JSON file is fetched once per page).
4. It renders into the slots with `h()`, `svg()` and `fill()`.
5. If the page shows progress, it calls `store.onChange(keepFocus(render))` so it redraws when progress changes. One control that is not redrawn (a mark, a note, the "done" button) calls `store.follow(el, sync)`, so it takes over a change from another tab.

Lesson pages are different: the content is static HTML. `pages/lesson.js` only adds the details line (`data-slot="meta"`), the "done" button and the next-lesson links (`data-slot="end"`), and starts the widgets.

Solution pages work the same way with `pages/solution.js`.

**Because the data is loaded with `fetch`, the site needs a web server.** Opening `index.html` as a file shows an error message. Use `make serve`.

## 3. Shared helpers (`core.js`)

| Helper | Does |
|---|---|
| `ROOT`, `url(path)` | The site root, found from `core.js` itself; `url('plan.html')` works from any folder |
| `loadData(name)` | Fetches `data/<name>.json` once |
| `store` | The progress store (section 5) |
| `h(tag, attrs, …children)` | Creates an element. Skips `null` and `false` children. `on…` attributes become listeners |
| `svg(tag, attrs, …children)` | The same for SVG elements |
| `fill(el, …children)` | Replaces children; skips `null`. Use it instead of `replaceChildren` when a child may be `null` |
| `keepFocus(render)` | Wraps a render function so the focused control keeps focus (`data-focus-key`) |
| `renderShell()` | Draws the header (navigation) and footer. Also keeps the keyboard focus when a press redraws the pressed button (`holdFocus`); widgets need no code for it |
| `mountWidgets(root)` | Starts every `[data-widget]` inside `root` |
| `parseDate`, `today`, `addDays`, `daysBetween`, `sameDay`, `fmtDate` | Dates (local time, no time zones) |
| `timeLeft(iso)`, `everyMinute(fn)` | The countdown: days, hours and minutes until a date; run a function now and every minute |
| `levelDots`, `topicTag`, `progressBar` | Small UI pieces |
| `Timer`, `fmtClock` | A countdown that stays right when the tab sleeps |
| `showError(err)` | Shows a friendly error at the top of the page |

## 4. Data files (`site/data/`)

The JSON files are the **source of truth**. Edit them by hand (keep 2-space indents), or with the scripts. `make validate` checks every reference between them. Every text in them is English.

### `config.json`
Exam facts and the two events.
- `events[]`: `id` (`internal`, `wob`), `name`, `label`, `date`, `afterDay` (the last plan day before it), `note`.
- `exam`: points, counts and minutes of part 1 and part 2, `total`, `teamSize`, `tools`.
- `winningTeams[]`: year, team, points (used for the "winners" band in charts).

### `papers.json`
One entry per past paper that has an English version.
- `id`: `R1-YYYY` first round, `CP-YYYY` closing problem, `F-YYYY` final, `R2-YYYY` second round.
- `round`: `first`, `closing`, `final`, `second`. `year`, `title`.
- `links`: `{ "en": { "problems", "solutions" } }`. English only. Every link is a direct PDF link from `docs/research/sources.md`.
- `ownSolution`, `ownSolutionStatus`: only on closing problems without an official English solution. `ownSolution` is `null` until an agent starts `solutions/closing-YYYY.html`; the status is `draft` or `ready`. The site links it only when `ready`.
- `use`: `mock` (saved for a timed mock), `practice` (the practice bank), `drill`, `phase2`.
- `planDay`: the plan day that uses the paper, if any. `minutes`: for closing problems.
- `marking`: for closing problems. Our own split of the 10 points, one short line. The Mock page shows it when the learner marks part 2. Never name an answer in it.

### `problems.json`
The problem bank: first round 2009–2026 (216), closing problems 2015–2026 (11), finals 2010–2026, hardest paper (85), second-round B-problems 2011–2016 (30).
- `id`: `<paper>-<no>`, for example `R1-2012-A5`, `F-2024-P3`; a closing problem uses its paper id, `CP-2019`.
- `paper`, `no` (`A1`…`B4`, `B1`…`B5` in a second round, `P1`…`P5`, `Closing`), `type` (`A`, `B`, `P` = closing problem, `F` = final, `S` = second-round B-problem), `points`.
- `topic`: a track id. `level`: 1–3, estimated from the position (A1–A4 = 1, A5–B2 = 2, B3–B4 = 3; closing, final and second-round problems = 3).
- A practice filter without `type` also finds final and second-round problems of those years. A plan task that means the first round says `type: "A,B"` (Day 15 does).
- `desc`: what the problem is about, in our own words, one short line. **Never the problem text.**

### `units.json`
- `tracks[]`: `id`, `name`, `short`, `about`, `kind` (`topic` or `skill`).
- `units[]`: one per lesson. `id` (`C1`), `track`, `level`, `order` (position in the track), `planDay`, `title`, `goal`, `toy`, `core[]`, `widgetIdea`, `prereq[]`, `sources[]` (`{ "resource", "note" }`), `status` (`planned`, `draft`, `ready`), `file` (relative to `site/`), `toolbox`.
- Only `ready` lessons are linked on the site. `make check` (strict) fails while any lesson or solution is still a `draft`, so drafts never reach the published site by accident.

### `plan.json`
- `phases[]`, `weeks[]`.
- `days[]`: `id` (`D1`…`D45`), `day`, `date` (suggested date), `phase`, `week`, `kind` (`learn`, `mock`, `review`, `light`, `rest`), `minutes`, `title`, `goal`, `tasks[]`.
- Task types:

| `type` | Fields | Done when |
|---|---|---|
| `lesson` | `unit` | ticked, or the lesson is marked done |
| `practice` | `label`, `filter` (practice filter keys: `docs/CONTENT_GUIDE.md`, section 9) | ticked |
| `mock` | `label`, `r1`, `cp` | ticked, or the mock was saved |
| `paper` | `label`, `paper` | ticked |
| `review` | `label`, `href` (optional: a page of the site, for example the wrong problems of one mock) | ticked |
| `rest` | `label` | ticked |
| `read` | `label`, `resource` | ticked |

- A day is done when all its tasks are done. "Next step" is the first day that is not done.

### `resources.json`
- `groups[]`: `id`, `name`.
- `resources[]`: `id`, `group`, `title`, `lang` (always `en`), `cost`, `level`, `url`, `note`.

### `changelog.json`
- `entries[]`: `{ "date": "2026-12-15", "items": [ { "text", "href" } ] }`. Home shows the newest three under "What's new".
- `make finish` adds an item. Every ready lesson and solution must be in it (`make validate` checks).

## 5. Progress (`localStorage`)

Progress stays in the learner's browser. Nothing is sent anywhere.

- Key `wobprep.v1`: `{ "marks": {…}, "notes": {…}, "mocks": […], "markedAt": {…}, "minutes": {…} }`.
- Mark keys:

| Key | Value | Set by |
|---|---|---|
| `task:D1:0` | `done` | Plan, Home |
| `unit:C1` | `done` | Lesson page. To ask if a lesson is done, use `isLessonDone` in `plan-tasks.js`: a tick on Plan or Home counts too |
| `paper:R1-2019` | `done` | Exams page, a saved mock. To ask if a paper is done, use `isPaperDone` in `plan-tasks.js`: a mock ticked on Plan or Home counts too |
| `R1-2012-A5` (a problem id) | `right` or `wrong` | Practice, lessons, a saved mock |

- `markedAt`: the time (ISO string) of each right or wrong mark, by problem id; `store.setMark` keeps it. The **Redo list** on Home (and Practice with status Wrong) shows wrong problems with the oldest mark first. Marks from before 23 Dec 2026 have no time and count as the oldest.
- `minutes`: the minutes spent on a problem, by problem id (steps of 0.5), from the stopwatch or the typed minutes in every problem list (`problems.js`). Practice shows your average per type next to the exam pace (`PACE`: A about 3, B about 9, closing problem 20).
- `notes`: one note per problem id (the error log).
- `mocks[]`: `{ id, date, r1, cp, aRight, bRight, part2, total, label }`.
- Key `wobprep.v1.mockdraft`: the mock in progress, so a reload does not lose answers. `endAt` is the moment the running clock reaches 0: after a reload the clock goes on. Two Mock tabs share this draft: each one takes over what the other stored (`pull()` in `mock.js`) before it writes.
- `sessionStorage` (this tab only): `wobprep.stopwatch` (the problem that is being timed) and `wobprep.timer.…` (a running lesson timer), so they survive a reload too.
- Home has **Export backup** and **Import backup**.

**Never rename ids.** If the store must change shape, add a new key (`wobprep.v2`) and code that copies the old data over. A new optional field (like `markedAt` or `minutes`) is not a change of shape: `readState()` gives it a default, and `importJSON` reads it when a backup has it.

## 6. Widgets

A widget is a module in `assets/js/widgets/<name>.js`. A lesson uses it with `<div data-widget="<name>" data-…></div>`. `mountWidgets()` imports the module when the page has such an element.

### Contract

```js
// assets/js/widgets/example.js
// One line: what the widget shows. Markup: <div data-widget="example" data-n="3"></div>
export default function mount(el, { h, svg, store, loadData, url }) {
  const n = Number(el.dataset.n || 3);        // options come from data-* attributes
  const out = h('output', { 'aria-live': 'polite' }, String(n));
  const range = h('input', { type: 'range', min: '1', max: '6', value: String(n), 'aria-label': 'Number of things' });
  range.addEventListener('input', () => { out.textContent = range.value; });
  el.append(range, out);                       // add to el; never touch the page outside el
}
```

Rules:
- Export one default function `mount(el, ctx)`. It may be `async`.
- Read options from `el.dataset`. Give every option a default.
- Change only `el` and its children. No global variables.
- If the element already has content (steps, questions), **enhance** it, so it still makes sense without JavaScript.
- Every control has a visible label or an `aria-label`. Toggles use `aria-pressed`. Feedback uses `aria-live`.
- A picture with parts to drag or tap has `role="group"` and an `aria-label`. `role="img"` would hide those parts from a screen reader.
- Colours: tokens only. Motion: only in `prefers-reduced-motion: no-preference`.
- No `alert`, `confirm` or `prompt` (the validator fails on them). Show messages in the page.
- Keep it small: about 150 lines or less. If it grows, split the drawing into a helper.
- Errors are caught by `mountWidgets`: the page shows "This interactive part could not load." Check the console.
- Document the markup in the first comment lines, and add the widget to the table in `docs/CONTENT_GUIDE.md`, section 7.

## 7. Adding a page

1. Copy a page such as `sources.html`. Change the title, description and script.
2. Add `assets/js/pages/<page>.js`.
3. Add the page to `NAV` in `core.js` and to the list in `scripts/smoke_test.py` (function `pages`).
4. Keep the navigation short. Ask the learner before adding a page.

## 8. Paths

- In HTML, use relative links: `plan.html` from a page, `../plan.html` from a lesson.
- In JavaScript, use `url('plan.html')`. It works from any folder and under any repository name.
- Never start a path with `/`.

## 9. Checks

### `scripts/validate.py` (`make validate`; CI runs it with `--strict`)
- All JSON parses; ids are unique; every reference resolves (papers, units, tracks, resources, plan days, events).
- Plan dates follow each other, with the internal round between Day 30 and Day 31.
- Every paper has an English problems link; all links are `https://`.
- Every ready lesson: the right `data-unit`, the 8 sections in order, an SVG, a widget in "see", a quiz, a practice list, a toolbox line, no template text left.
- Every ready solution: the right `data-solution`, the 4 sections, answers, a stepper, a toolbox line.
- English only: no Dutch links in the data, no common Dutch words in any text.
- "What's new": every ready lesson and solution is listed; every item's link exists.
- Nothing stranded: drafts are warnings (errors with `--strict`); lesson and solution files must belong to the data; unused widgets are warnings.
- Every page: `lang="en"`, a viewport tag, a title, no inline `onclick`, no external scripts or images, no broken local links, known widgets only, valid practice filters (hand-picked `ids` must exist, must not be mock papers and must fit the other keys), quiz questions with answers.
- CSS: no colour outside `:root`. JS: no imports from the internet, no `alert`.
- Warnings: long sentences (over 25 words), words like "obviously" (not on a page that explains the word with `<dfn>`), hard-coded colours in HTML, toolbox lines that differ from `units.json`.
- Design: every page loads `assets/js/theme.js`; no automatic theme (`prefers-color-scheme`); the light block has every colour token of the dark `:root` block; the font and tokens match `DESIGN_LOCK` (`docs/DESIGN_SYSTEM.md`, section 11).
- `docs/STATUS.md` matches the data (error with `--strict`; `make check`, `make finish` and `make status` rewrite it).
- A tidy repo: every tracked file sits where `AGENTS.md`, section 6 says (no stray files); `docs/ISSUES.md` headings have the right form and unique ids; session log entries stay short (a warning above 120 words).
- Draft lessons only get warnings, so you can commit work in progress.

### `scripts/smoke_test.py` (`make smoke`)
Opens every page (and the print view `topics.html?view=print`), lesson and solution at 1280, 768 and 390 px in a headless browser (Playwright's Chromium, or an installed Chrome; set `CHROME_PATH` if needed). It fails on console errors, page errors, widgets that did not start, error messages on the page, or a page wider than the screen. `--shots DIR` saves screenshots.

### `scripts/check_links.py` (`make links`)
Opens every outside link. Broken links (404, 5xx, no answer) fail it; links that refuse robots (403, 429) are listed to check by hand. Links that the network rules of this machine do not allow are listed as "Not opened" and do not fail it. Without internet it says so and skips.

## 10. Publish and daily runs

- **Sessions push with `make push`** after each finished item and at the end (AGENTS.md, section 5): it removes links and trailer lines from the new commit messages, rebases on `origin/main`, runs `make check`, and pushes to `main`. Only `main` exists on GitHub and is published.
- `deploy.yml` checks every push and pull request: the strict rules, then every page in a headless browser (the smoke test). On `main`, it then uploads `site/` to GitHub Pages. `site/index.html` is the front page.
- `daily-agent.yml` runs every day at 03:17 UTC (and by hand: Actions → Daily agent run → Run workflow):
  1. sets up `.venv` (`make setup`);
  2. writes `.health/report.md` (`make check`, `make links`, `make next`);
  3. runs the AI agent with `PROMPT.md`; the agent commits but does not push;
  4. runs `make check`; if it passes, pushes to `main` and publishes; if not, pushes the work to a branch `agent-failed-<date>` and leaves `main` as it was.
- It needs one repository secret: `CLAUDE_CODE_OAUTH_TOKEN` or `ANTHROPIC_API_KEY`. Without it, the run is skipped with a warning.
- A push made by a workflow does not start other workflows, so the daily run calls `deploy.yml` itself.
- One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**. The site address is `https://<user>.github.io/<repo>/`.

## 11. Browser support

Current Chrome, Edge, Firefox and Safari (2024 or newer). The code uses ES modules, modern JavaScript (ES2022), `color-mix()` and `:has()`. No polyfills.
