# Technical issues

Short notes on technical problems: what broke, how it was fixed, and what to remember. Agents write here; the learner does not need to read it.

**Rules**
- When you hit a technical problem (a failing check, a tool that does not work, a bug in a page or widget), add an entry under **Open**. Then try to fix it yourself.
- An open issue that breaks a check, a page or a push comes first, before new content (AGENTS.md, section 5).
- When it is fixed, move the entry to **Fixed**, change `open` to `fixed <date>`, and add one **Remember** line for the next agent.
- Keep each entry to 2–4 lines. Use the next free number. Never reuse or renumber an id.
- Heading format (`make check` tests it): `### I-007 · open · Short title` or `### I-007 · fixed 16 Dec 2026 · Short title`.

## Open

None.

## Fixed

### I-048 · fixed 2 Jan 2027 · "Where you lose points" did not rank by points
Problem: Home ranked the topics by share wrong, and Days 23 and 25 send the learner to the top two. Logic (about 3 of 36 points) often came first. In a simulation, the top topic was the one that costs most points in only 44% of the cases.
Fix: the order is now share wrong × the points of the topic in an average paper (about 80% in the same simulation). Under 5 marks, a topic shows "few marks" and comes last. Each topic links to its wrong problems.
Remember: when a text tells the learner to act on a number, test the number with realistic progress, not only with an empty browser.

### I-047 · fixed 2 Jan 2027 · Review tasks without a link, and a filter that you could not see
Problem: "Redo the wrong problems from Mock 3" (Days 21, 39, 42) had no link, and the Redo list on Home shows the oldest first. Practice also kept a `paper` filter from a link (lessons S1 and S3) without showing it, so "All" gave 12 problems.
Fix: a review task can have an `href`; `validate.py` checks it. `paper` takes a list, and Practice shows each paper as a chip that you can switch off.
Remember: a filter that works must be visible.

### I-046 · fixed 2 Jan 2027 · One tap on "Delete" removed a saved mock for good
Problem: the button in "Your mocks" had no question and no way back.
Fix: a line says which mock was deleted, with an Undo button. `addMock` keeps the mocks in order of date, so it gets its old place back.
Remember: every button that deletes something needs an Undo or a second press.

### I-045 · fixed 2 Jan 2027 · A mock ticked on Plan kept its papers hidden
Problem: do a mock on paper and tick it on Plan, and Practice still hid its problems, so you could not mark them. Exams still said "Mark done". "Undo day" on Plan did not untick a saved mock.
Fix: `isPaperDone` and `setPaperDone` in `plan-tasks.js`, used by Practice, Exams and Mock. "Undo day" uses `setTaskDone`, as the tick box does.
Remember: this is I-035 and I-041 again, now for papers. No page reads `unit:` or `paper:` marks itself any more: keep it so.

### I-044 · fixed 1 Jan 2027 · The second key press did nothing
Problem: the part 2 slider on the Mock page moved one step with an arrow key, then the keyboard focus was gone. The same held for the Right and Wrong buttons, and for the buttons of eight widgets that draw themselves again.
Fix: `holdFocus` in `core.js`, started by `renderShell()`, gives the focus to the new copy of the button. It works after a key press only, so touch and mouse do not change.
Remember: I-042 tested Tab only. Press each control too, and then ask where the focus is. A control needs a name that stays the same after the redraw.

### I-043 · fixed 1 Jan 2027 · The Mock page sent the learner to marking notes that did not exist
Problem: "Use the marking notes in the solution" stood next to the points of part 2, but no solution has such notes. Day 31 asked for marks for the internal round, which has no place on the site unless it was an old paper. P1 said that partial credit started in 2017; it was 2015.
Fix: a line `marking` per closing problem in `papers.json`, shown on the Mock page. It is our own split, and the page says so. The task of Day 31 and the sentence in P1 are right now.
Remember: when a text sends the learner somewhere, go there and look. A script compared all button names and lesson numbers in the texts on 1 Jan 2027: the rest is right.

### I-042 · fixed 31 Dec 2026 · No visible keyboard focus on the beads in C7
Problem: with the Tab key, you could not see which bead of the ring was selected. The bead had its line colour in a `style` attribute, and that is stronger than the focus rule in `style.css`.
Fix: the line is a class now (`.br-dot`). A script pressed Tab through all pages (3,510 controls): every other control shows its focus.
Remember: in a picture part that can have focus, set stroke in CSS, never in `style`.

### I-041 · fixed 31 Dec 2026 · A lesson ticked on Plan was "not done" on three other places
Problem: a tick on Plan or Home did not count in "lessons" on Home, on Topics, or on the lesson page. And "undo" on the lesson page left the tick on Plan.
Fix: `isLessonDone` and `setLessonDone` in `plan-tasks.js`, used by Home, Topics and the lesson page. Old ticks count too.
Remember: this is I-035 again, for lessons. Ask `plan-tasks.js` if something is done; do not read `unit:` or `paper:` marks in a page.

### I-040 · fixed 31 Dec 2026 · Importing a backup said nothing
Problem: the buttons are at the end of Home, but a wrong file gave its error at the top of the page, out of view. A good file gave no message, and it replaced the progress in the browser without a way back.
Fix: a line under the buttons says what was loaded and what was there before, with an Undo button. A wrong file changes nothing and says so. The keyboard focus on "Import backup" is visible now.
Remember: show a message next to the button that caused it, and look at it on a phone.

### I-039 · fixed 31 Dec 2026 · Marks and notes got lost with the same problem in two tabs
Problem: a problem list (in Practice, a lesson or Home) did not see changes from another tab. "Right" was not shown there, so pressing it again deleted the mark. Typing in an old copy of a note replaced the newer note.
Fix: `store.follow(el, sync)` in `core.js`: marks, notes, minutes and the "Lesson done" button take over a change from another tab, or after the Back button.
Remember: I-036 was the same fault on the Mock page. A new control that shows something stored needs `store.onChange` or `store.follow`.

### I-038 · fixed 30 Dec 2026 · Long formulas made a page wider than a small phone
Problem: with the steps open, the solutions of 2015, 2016 and 2024 were wider than a 360 px screen (2015 also at 375 px, a small iPhone). `.math` never breaks a line. On a phone zoomed in to 150% (260 px), 16 pages and the two lists on the Mock page stuck out.
Fix: a formula in its own paragraph (`p.math`) may break; under 340 px every formula may. `.field` uses `minmax(0, 1fr)`, as in I-024. The list of sums in 2016 is now 7 short formulas.
Remember: hidden steps have no width, so the smoke test does not see them. Open every step, explanation and folded part before you measure, at 260, 320, 360 and 375 px too.

### I-037 · fixed 29 Dec 2026 · The link check called links broken that this machine may not open
Problem: a cloud session may only visit some sites. `make links` listed 19 good links under "Broken (fix these)", so an agent could remove them.
Fix: when the proxy of the session refuses a site, `check_links.py` lists the link under "Not opened" and does not fail. A real 404 still fails.
Remember: "Not opened" says nothing about the link. Do not change it.

### I-036 · fixed 29 Dec 2026 · Two Mock tabs overwrote each other's answers
Problem: "Part 2 solutions" opens in a new tab, and the menu there opens a second Mock page. Each tab stored its own old copy every second: answers got lost, a mock was saved twice, and right marks became wrong.
Fix: `pull()` in `mock.js` takes over what the other tab stored, before this tab stores anything. All tabs share one clock (`endAt`). Pages also draw again after the Back button (`pageshow` in `core.js`); Chromium did this already, Safari is not tested.
Remember: test a page that stores things in two tabs of one browser. Read the store again before you write a copy that you keep in memory.

### I-035 · fixed 27 Dec 2026 · The Mock page offered a mock that was ticked as done
Problem: Plan and Home count a mock as done when you tick it, but the Mock page only looked at saved mocks. After a tick on Day 6, Home showed Mock 2, while the Mock page still offered the paper of Day 6, without the "done before" note.
Fix: `mock.js` uses `isTaskDone` from `plan-tasks.js`, the same rule as Plan and Home, for the next mock, the "done before" label and the warning.
Remember: the rule for "done" lives in `plan-tasks.js`. Reuse it; do not write a second one.

### I-034 · fixed 27 Dec 2026 · The link check called two working pages broken; one page was gone
Problem: `make links` said two ukmt.org.uk links were broken (502). UKMT sends 502 to robot names only: a browser gets the page. The ORTEC page about its 2024 internal round was removed (404), and the UKMT primer had moved.
Fix: after a 5xx, `check_links.py` asks once more with a plain browser name; if that works, the link counts as blocked for robots. New UKMT primer link. ORTEC is gone from Sources; the fact stays in `docs/research/sources.md`.
Remember: before you replace a "broken" link, open it with curl and with Python. A site can refuse robots only.

### I-033 · fixed 27 Dec 2026 · Long sentences in the solutions were not checked
Problem: `validate.py` checked the 25-word rule in lessons only. Eight sentences in the English solutions and one on Practice had 26 to 40 words. Three lesson descriptions (meta tag) had 180 to 211 characters; search results show about 160.
Fix: split all nine sentences and shortened the three descriptions. `check_plain_english()` now runs on lessons and solutions.
Remember: the 7 main pages are not checked by script. Read their new text yourself.

### I-032 · fixed 27 Dec 2026 · Button names and sliders for voice control and fingers
Problem: three kinds of buttons had a name without their visible words ("Mark done" on Exams, the options in S2, the cases in L1), so voice control could not find them (axe: label-content-name-mismatch). Sliders were 16 px high, under our 32 px touch rule.
Fix: each name now holds the visible words. On touch screens, sliders are 32 px high; the track looks the same.
Remember: now and then, run axe-core from a scratch folder on every page: dark and light, and with progress in the store. Never add it to the site.

### I-031 · fixed 27 Dec 2026 · Faded done days and tinted labels were below AA contrast
Problem: done days on Plan had `opacity: 0.7`, so their text fell to 3.2:1 (light) and 4.0:1 (dark). In light mode, coloured text on a tint of its own colour (tags, pressed chips, step numbers) fell to 4.0–4.4:1. The number of a done rest day was white on light grey.
Fix: a done day is flat (no card surface) instead of faded. In light mode, text on a tint gets 15% `--ink` (`color-mix`): the lowest is now 4.8:1. A done rest day has an ink number, as in the day picker. The tokens did not change.
Remember: "AA on every surface" also holds for text on a tint and for done states. Test with progress in the store: a fresh browser shows no done days.

### I-030 · fixed 27 Dec 2026 · The checker warned about words that a lesson explains
Problem: S4 now explains "hence", "thus" and "it follows that", which almost every official solution uses. `validate.py` warned about each of them.
Fix: a hard word gives no warning on a page that has it inside `<dfn>`.
Remember: keep the checker at 0 warnings, so that a new warning is seen.

### I-029 · fixed 27 Dec 2026 · Handles in 12 widgets were hidden from screen readers
Problem: the pictures had `role="img"`. A screen reader then skips everything inside, so also the corners you drag and the parts you tap.
Fix: these 12 pictures have `role="group"`. Two pages with a skipped heading level have `aria-level="2"` there.
Remember: axe-core finds this in 20 seconds. Get it with `npm pack axe-core` in a scratch folder, and load `axe.min.js` with Playwright (`add_script_tag`).

### I-028 · fixed 27 Dec 2026 · Exam words and six facts that no lesson taught
Problem: "integer" is in 23 of the 35 English papers of the first round, part 2 and the second round 2011–2016, and no lesson had the word. Nor had they vertex, midpoint, line segment, adjacent, consecutive or distinct. And no lesson solved an equation with x² (closing problems 2015, 2018 and 2026; second round 2016 B5), gave (a − b)² (G6, G7 and P4 use it), compared triangles with the same height (2017 B3, 2018 A8), cut a rhombus along its diagonals (2009 A5), made n disappear from a divisor (closing problems 2019 and 2025), or used that squares are never negative (closing problem 2015, final 2016).
Fix: the words, with two pictures and a table, in S4; (a − b)² and equations with x² in A4 and A6; the same height in G2; the rhombus in G3; n disappears in N5; squares that add up to 0 in P5. 2010 B3 left G3: it needs A4, and G7 has it too.
Remember: compare the words too. List the words of the official problem texts, and look for the ones that no lesson has. And ask of every closing problem and mock problem: which tool does it need, and which lesson teaches it (I-025)?

### I-027 · fixed 27 Dec 2026 · Answers typed after the time was up did not show in the marking table
Problem: if you work on paper and fill in the answer sheet after the clock stops, the table "Mark and save" kept showing "—" for every answer, until you marked one.
Fix: `mock.js` draws the marking table again at every change of the sheet while the mock is being marked.
Remember: test a page in the order a learner may use it, not only in the order of the page: first stop the clock, then type.

### I-026 · fixed 27 Dec 2026 · Two angle values on top of each other in the G1 triangle
Problem: with corner C low, the values at A and C were printed over each other ("74°" over "87°"), and a flat triangle hid its values. Lines also ran through some values in G5 and G2.
Fix: a low triangle shows its values next to the letters, outside the shape. The values in G5 and G2 have an outline in the card colour (`paint-order: stroke`), as in G7 and P4.
Remember: let a script find this. Try every position of a handle and every slider, and compare the boxes of all labels with each other and with the lines (Playwright: `getBoundingClientRect`, `getPointAtLength`). It takes a minute; on 27 Dec 2026 all other widgets and pictures were clean.

### I-025 · fixed 26 Dec 2026 · Practice problems needed facts that no lesson taught
Problem: the official solutions of our own practice picks use opposite angles (G1, G5), half of an equilateral triangle (G3) and a slice of a circle (G5). No lesson taught them (P4, on Day 34, only names two of them in its hints), nor a trapezium or averages. And 2011 A3 stood in G2 (Day 2), but needs Pythagoras (Day 9).
Fix: a short part with a picture in G1, G2, G3 and A3, and one sentence in G5. 2011 A3 moved to G3, and 2014 A7 to G4.
Remember: read the official solution of a pick, and write down every fact it uses. Each fact must be in a lesson that comes first.

### I-024 · fixed 26 Dec 2026 · The mock answer sheet was too wide for small phones
Problem: on phones under 380 px, or with bigger text, the rows of the answer sheet stuck out of the card; at 320 px the page was wider than the screen. Our smoke test opens 390 px only.
Fix: the B boxes shrink with the screen, and the circles A to E go from 40 to 36 px on the smallest phones.
Remember: a text field has a default width of about 270 px. In a grid, use `minmax(0, 1fr)` and `width: 100%`. Look at a new layout at 320, 360 and 375 px too.

### I-023 · fixed 26 Dec 2026 · Exams showed the topic of closing problems that are saved for a mock
Problem: Practice hides mock papers until the mock is saved, but the Exams page showed the topic and the summary of all 11 closing problems.
Fix: `exams.js` hides both while `isLockedMock(paper)` is true. The three drills (2016, 2019, 2020) still show them.
Remember: a mock paper must be a surprise. Before you show `topic` or `desc` anywhere, check `isLockedMock`.

### I-022 · fixed 26 Dec 2026 · Notes and mock answers could get lost
Problem: a note was stored 0.4 seconds after the last key press. A tap on a link, or a reload, right after typing lost it. And a plan link to another mock, plus Start, deleted a mock that was not saved yet.
Fix: a note is stored at every key press. The Mock page says "Your mock of 2021 is not saved yet", with a button to go back, and keeps the old answers until the new mock starts.
Remember: store what the learner types at once, without a delay. Before you replace something that is not saved, say so.

### I-021 · fixed 26 Dec 2026 · Wrong words in the countdown on the last days
Problem: on the day of an exam, the header said "today to the WOB" and Home said "0 today". The day before, every page said "0 days".
Fix: one helper, `eventLeft()` in `core.js`, gives "12 days to the WOB", "Tomorrow: the WOB" or "Today: the WOB". Home shows "Tomorrow" or "Today" in the place of the number.
Remember: test text about dates with a fake clock (Playwright: `page.clock.install(time=...)`): the day before, the day, the day after.

### I-020 · fixed 25 Dec 2026 · Tick boxes and handles too small for a finger
Problem: on a phone, long task texts squeezed the tick boxes on Plan and Home to 13 × 18 px, and the touch area of the drag handles was 24 px. Our own rule says 32 px or more.
Fix: the box is 22 px and never shrinks, and the word next to it (Lesson, Mock, …) ticks it too. Handles have a touch area of 35 to 44 px. Folded rows ("Stuck?", "Show the answers") are higher.
Remember: a flex row squeezes a checkbox, so give it `flex: none`. Measure what you can tap at 390 px wide, not only how it looks.

### I-019 · fixed 25 Dec 2026 · The score chart was unreadable on a phone
Problem: I-016 missed the charts. The labels of the score chart on the Mock page were 6 px high on a phone, high bars hid the words "winning teams", and a score of 46 was cut off. The labels under the pace bar were 9 px.
Fix: a taller chart with labels of 18 units or more, room above a full bar, and the winners' band in the legend.
Remember: the label rule of I-016 holds for every picture, also in `charts.js` and in the pages. Look at a chart with 2 and with 10 mocks.

### I-018 · fixed 25 Dec 2026 · Three things an iPhone does and our tests do not show
Problem: an iPhone zooms in when you tap a field with text under 16 px (the minutes box, the lists of the number grid). It zooms on two quick taps. And it sends no click for a tap on plain text, so the open menu did not close.
Fix: every field has text of 1rem or more; buttons and widgets have `touch-action: manipulation`; the menu closes on `pointerdown`.
Remember: our tests run in Chromium, but the learner may use Safari on an iPhone or iPad. Use `pointerdown`, not `click`, for a press anywhere on the page.

### I-017 · fixed 25 Dec 2026 · A finger could not drag the corners and walls
Problem: on a phone or tablet, the handle moved a few pixels, then the page scrolled and the drag stopped (G1, G2, G3, G5, G6, C4). The CSS rule `touch-action: none` does nothing on a part inside an SVG picture: it only works on boxes.
Fix: `drag.js` cancels the `touchstart` event on the handle, so the page stays still. All 8 handles now follow the finger.
Remember: test a drag with real touch events (in Playwright: a CDP session and `Input.dispatchTouchEvent`). A test with the mouse passes even when a finger fails.

### I-016 · fixed 24 Dec 2026 · Picture labels too small on a phone
Problem: a 640-wide picture is shown at about 55% on a phone (50% inside a stepper step), so labels of 12 to 15 units were only 6 to 8 px high.
Fix: every label in the lessons, solutions and widgets is now 17 units or more, so at least 9 px on a phone. Crowded pictures are drawn bigger. Exponents use `dy`, not `baseline-shift`, which some browsers skip.
Remember: look at a new picture at 390 px wide. Stacked labels need a line height of 1.2. Test a widget at both ends of every slider: labels collided there in G5, A4, G2 and G7.

### I-015 · fixed 24 Dec 2026 · The clocks stopped when a phone reloaded the page
Problem: phones reload a background tab, for example while you read the paper in another tab. The mock clock came back "Paused" with time that never ran; the lesson timer and the stopwatch per problem were lost. "Set up another mock" offered the paper that was just saved.
Fix: the clocks store the moment they end or start (`endAt` in the mock draft; `sessionStorage` for the other two) and go on after a reload. Away for more than 2 hours counts as a pause (45 minutes for the stopwatch).
Remember: a page can be reloaded at any moment. Keep a running clock as a point in time, not as seconds left.

### I-014 · fixed 23 Dec 2026 · "What's new" refused a link with a query
Problem: the changelog check read `practice.html?type=S` as a file name, so a link to a filtered Practice list failed `make check`. Page links with a query already passed.
Fix: `scripts/validate.py` drops the `?…` part before it looks for the file, as it does for `#…`.
Remember: a link to Practice with a filter (`practice.html?type=S`) is a good "What's new" link.

### I-013 · fixed 22 Dec 2026 · The N2 factor tree ignored a typed number
Problem: after "Split all", Split and Split all were disabled. A typed number counted only after Enter or a tap elsewhere, so a tap on Split did nothing.
Fix: typing a new number enables both buttons; the tap first sets the number (the `change` event), then splits.
Remember: test a typed input by tapping the next button, as a learner does, not only with Enter.

### I-012 · fixed 22 Dec 2026 · The quiz marked "67.600" wrong
Problem: many countries write a dot between groups of 3 digits. The quiz and the flash cards read 67.600 as 67.6, so a right answer showed "Not yet".
Fix: `quiz.js` and `flash-cards.js` also read 67.600 as 67600; the plain reading (67.6) still counts too.
Remember: test big answers as 67600, 67,600, 67 600 and 67.600.

### I-011 · fixed 22 Dec 2026 · The C1 tree sliders moved only one step
Problem: `tree-counter.js` rebuilt its sliders on every change. A slider that is replaced while you drag it stops, and the keyboard focus was lost, so each drag or arrow key moved it only one step.
Fix: the sliders are built only when a step is added or removed; a change updates the number, the word "option(s)" and the tree.
Remember: never redraw an `input type="range"` from its own `input` event. A script that drags every slider in every lesson found only this one (22 Dec 2026).

### I-010 · fixed 21 Dec 2026 · The quiz misread "35 crossings", "5 1/2" and "x = 13"
Problem: `quiz.js` ignored a unit word only up to 8 letters, so "35 crossings" showed "Not yet". It removed spaces first, so "5 1/2" became 51/2 = 25.5. "x = 13" was wrong.
Fix: unit words up to 12 letters are ignored; "5 1/2" reads as 11/2; a leading "x =" or "x + y =" is skipped. Lessons list other word forms (`take 2`, `none`).
Remember: type each quiz answer the way a learner says it ("35 crossings", "take 2", "x = 13", "none") and check that it gets "Right!".

### I-009 · fixed 20 Dec 2026 · Typed answers: units, simplest forms, and a phone keyboard without − or /
Problem: the quiz said "Not yet" to 12 m, 5th and .625, but "Right!" to 6/8 where S4 asks for the simplest form. On a phone, the number pad has no − or /, so −4 (P5) or 1/8 (S4) could not be typed. The flash cards read 1,287 as 1.287.
Fix: `quiz.js` ignores a unit or ending, has `data-strict`, and shows the number pad only for plain answers; `answer-check.js` always shows the full keyboard; `flash-cards.js` reads 1,287 as 1287.
Remember: `inputmode="decimal"` gives digits and one separator only. Use it only when the answer is a plain number.

### I-008 · fixed 20 Dec 2026 · The quiz marked "67,600" wrong
Problem: the quiz read every comma as a decimal comma. So 67,600 became 67.6, and a right answer showed "Not yet" (C1, N2, S5, A4 have answers of 4 or more digits).
Fix: `quiz.js` also reads a comma before groups of 3 digits as a thousands separator (67,600 = 67600); 0,5 still means 0.5.
Remember: test typed answers in every form a learner may use: 67,600, 67 600, 0,5 and 1/2.

### I-007 · fixed 14 Dec 2026 · The phone menu closed as soon as it opened
Problem: tapping the menu icon opened the menu, and the "tap outside closes it" rule closed it again: the icon was redrawn during the tap, so the tap looked like it came from outside.
Fix: the outside check uses `e.composedPath()` (fixed when the tap starts), and icons inside buttons ignore taps (`pointer-events: none`).
Remember: test menus with a real tap on the icon (Playwright `tap()` with a phone device), not `button.click()` in code.

### I-001 · fixed 14 Dec 2026 · Push refused with HTTP 403
Problem: every `git push` failed: Claude had no write access to the repository.
Fix: the learner connected the Claude GitHub App; then `make push` worked.
Remember: if a push fails, say so first in your summary and in the session log. Never end silently with unpushed work.

### I-002 · fixed 14 Dec 2026 · Publish failed: no artifact named "github-pages"
Problem: `deploy-pages` could not find the page bundle that `upload-pages-artifact` had uploaded seconds before (2 of 5 runs on 14 Dec). The bundle was there a moment later.
Fix: in `deploy.yml`, a failed first deploy now waits 30 seconds and tries once more.
Remember: if the publish step still fails, re-run the failed jobs (`gh api -X POST repos/NEASL/WBO/actions/runs/<run id>/rerun-failed-jobs`) before you change the workflow again.

### I-003 · fixed 14 Dec 2026 · `make setup` downloaded a second browser
Problem: cloud sessions already have Chromium for Playwright; a different Playwright version cannot use it.
Fix: `scripts/setup.py` installs the Playwright version that matches the browser on the machine, and downloads nothing.
Remember: run `make setup` once, never `playwright install` by hand.

### I-004 · fixed 14 Dec 2026 · SVG parts did not hide
Problem: `el.hidden = true` does nothing on SVG elements; the tick marks in `triangle-angles` stayed visible.
Fix: use `el.toggleAttribute('hidden', true)`; the CSS rule `[hidden]` then hides SVG elements too.
Remember: SVG elements have no `hidden` property. Use the attribute.

### I-005 · fixed 14 Dec 2026 · Labels vanished inside coloured shapes
Problem: a label in the same colour as its pie slice could not be seen.
Fix: labels inside a filled shape use `fill: var(--surface)`; labels outside use the shape's colour.
Remember: check every new picture in light and dark mode.

### I-006 · fixed 14 Dec 2026 · Python scripts and older Python versions
Problem: an f-string with the same quotes nested inside works only in Python 3.12 and newer.
Fix: rewrote it without nested quotes.
Remember: scripts use the standard library and must run on any Python 3 that a laptop may have.
