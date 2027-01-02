# Content guide

How to write a lesson, or our own English solution of a closing problem. Read it fully before you write. `make check` tests many of these rules; the rest are your job.

**The short way:** `make lesson ID=G1` → write the page → check every number → `make finish ID=G1` → `make check` → commit.

The finished lessons are the models:
- `site/lessons/counting-1-multiply.html` (C1): a maths lesson.
- `site/lessons/geometry-1-angles-lines.html` (G1): a lesson with a widget you drag, and hand-picked practice.
- `site/lessons/exam-1-format.html` (S1): an exam-skill lesson.

---

## 1. Who you write for

- An adult who wants to do well at the WOB. School maths may be rusty.
- A **visual learner.** Show a picture before you write a formula.
- **English is a second language.** Use simple words and short sentences.
- **Little time.** A lesson takes 25–40 minutes, including practice.

---

## 2. The 7 steps of every lesson

Every lesson uses the same shape, so the learner always knows where they are. The sections are `<section data-section="...">` blocks, in this exact order (the validator checks it).

| # | Heading | `data-section` | Purpose | Must contain | Length |
|---|---|---|---|---|---|
| – | (title) | `intro` | Name and goal | eyebrow, `h1`, `p.lead` with "Goal: …", `<div data-slot="meta">` | 3 lines |
| 1 | Toy example | `toy` | Meet the idea with tiny numbers | a concrete mini-problem, its answer, an SVG picture | 3–6 sentences |
| 2 | The idea | `idea` | Name the rule | a `.rule` box with the rule in 1–2 sentences, then "why" in plain words | 3–8 sentences |
| 3 | See it | `see` | Play with the idea | an interactive widget; often a figure too | 1–3 sentences + widget |
| 4 | Core example | `core` | One exam-style problem, step by step | a `stepper` with 3–5 steps; the result in `.answer` | 5–15 sentences |
| 5 | Check yourself | `check` | Test understanding | a `quiz` with 3–5 original questions | – |
| 6 | Practice on real problems | `practice` | Use the idea on past papers | one sentence on what to do and how long, a `practice-list` | 1–2 sentences + list |
| 7 | Recap | `recap` | Keep the idea | `p.toolbox` (one line), 3 bullets, a `.callout--trap` | 5 lines |
| – | (end) | – | Done button, next lesson | `<div data-slot="end"></div>` | – |

Start every lesson with `make lesson ID=<UNIT_ID>`. It copies `site/lessons/_template.html`, fills in the id, title, track, level and goal, and marks the unit `draft`. When the page is written, `make finish ID=<UNIT_ID>` reads the toolbox line, marks the unit `ready`, adds it to "What's new" on Home, and runs the checks.

### What `units.json` gives you

Each unit in `site/data/units.json` has:
- `goal`: copy it into the lead line;
- `toy`: an idea for the toy example (you may improve it);
- `core`: the tools the lesson must cover, in order;
- `widgetIdea`: an idea for the "see it" widget;
- `prereq`: lessons the learner has done before (you may use their tools);
- `sources`: where the learner can read more.

You do not edit `status` or `toolbox` by hand: `make finish` does it.

---

## 3. Toy examples

The toy example is the most important part. It makes the idea obvious before any rule is named.

**Rules**
- Use the smallest numbers that still show the idea: 2 to 4 things, a 3 × 3 grid, a clock with 6 hours.
- Use everyday objects: shirts, coins, books, chairs, cards, dice, clocks, pizza slices.
- The learner can check the answer by counting the picture.
- Give the answer, in `<span class="answer">`.
- End with one sentence that links it to the rule: "3 branches, each with 2 ends: 3 × 2 = 6."
- Draw it. The toy example nearly always has an SVG.

**Good:** "You have 3 shirts and 2 trousers. How many outfits?" (Small, concrete, countable, and the tree picture shows the answer.)

**Bad:** "Let A be a set of n elements and B a set of m elements. Then |A × B| = nm." (Abstract, no picture, a formula first.)

---

## 4. Gradual difficulty

**Levels.** Each unit and each past problem has a level:

| Level | Meaning | Like these problems |
|---|---|---|
| 1 | Warm-up; one idea, one step | A1–A4 |
| 2 | One idea, used with care, or two ideas | A5–A8, B1–B2 |
| 3 | Exam level; several ideas, a trap, or a clever trick | B3–B4, the closing problem |

The levels of past problems are an **estimate from the problem's position** in the paper. Say so if you mention them.

**Inside one lesson**, the difficulty climbs:
1. toy example: easier than level 1;
2. core example: the lesson's level; the last step may preview the next lesson (as C1 does with "split into cases");
3. quiz: about two easy questions, one or two at the lesson's level, and one trap;
4. practice: real problems at the lesson's level.

**Across lessons:**
- Only use tools from the `prereq` lessons, or from earlier lessons in the same track.
- If you need a tool that comes later, say so: "We meet this properly in lesson C3." Do not teach it on the side.
- Do not skip levels: a level-3 lesson needs the level-1 and level-2 lessons of its track.

---

## 5. Plain English

The learner reads English as a second language. Write for them.

- **Short sentences.** Aim for 15 words. The validator warns above 25.
- **One idea per sentence.** Split long sentences.
- **Active voice:** "Count the ends of the tree", not "The ends of the tree are to be counted".
- **Address the learner as "you".** Use "we" for shared steps: "Now we split into cases."
- **Common words.** Use "so" (not hence or thus), "about" (not approximately), "use" (not utilise), "show" (not demonstrate).
- **Explain a technical word the first time,** with `<dfn>`: `a row of <dfn>slots</dfn>: one box for each choice`.
- **Exam words.** The official papers say integer, vertex, midpoint, adjacent, consecutive and distinct. Lesson S4 (Day 18) explains them. In a later lesson you may use them: it is good practice for the learner.
- **Never write** "obviously", "clearly", "trivially", "it is easy to see", "WLOG". If it were obvious, you would not need to write it. The validator warns about these words.
- **British spelling:** colour, centre, favourite.
- **English only.** No Dutch words at all. Say "closing problem", "first round", "final". `make check` fails on common Dutch words.

### Maths in text

- Write numbers as digits: "3 shirts".
- Use the real signs: × for times, − for minus, ≤ and ≥, ² for squares. Example: `9 × 9 × 8 = 648`.
- Fractions: `1/3` in running text, or `<span class="frac"><span>1</span><span>3</span></span>` when it must look like a fraction.
- Keep formulas on one line. If a formula needs more, it belongs in a stepper step or a picture.
- Wrap short formulas that must not break in `<span class="math">`.
- Mark final answers with `<span class="answer">`.

---

## 6. Visuals

Every lesson has **at least one inline SVG** (the validator checks the toy, idea and see sections).

**When to draw.** Draw the toy example. Draw the rule if it has a shape: a tree, slots, a grid, a number line, a circle. Draw anything the learner would otherwise have to imagine.

**How to draw.** Follow `docs/DESIGN_SYSTEM.md`, section "Diagrams". The short version:
- `viewBox="0 0 640 H"`, no width or height, inside `<figure class="figure">`.
- `role="img"` and an `aria-label` that says what the picture shows.
- Classes for lines and text: `d-line`, `d-box`, `d-soft`, `d-text`, `d-text--muted`, `d-text--big`.
- Colours only as `style="fill:var(--t-counting)"` and the other tokens.
- Label things directly. Avoid legends.
- One idea per picture. Two pictures are better than one busy one.
- Text at 18 units or more, and 20 inside a stepper step: a phone shows the picture at about half size (`docs/ISSUES.md`, I-016).
- A `<figcaption>` that says what to notice.

**Colour has meaning.** The same thing keeps the same colour in the whole lesson. Example: in C1 each level of the tree has its own colour, and the numbers in the product use the same colours.

---

## 7. Interactivity

The "see it" section needs a widget where the learner **changes something and sees the effect**: a slider, a click, a drag. A quiz does not count.

### Widgets you can use now

| Widget | Markup | Use it for |
|---|---|---|
| `stepper` | `<div class="stepper" data-widget="stepper"><div class="step">…</div>…</div>` | Worked examples, one step at a time |
| `quiz` | see section 8 | Check questions |
| `practice-list` | `<div data-widget="practice-list" data-filter="topic=counting&amp;level=1&amp;from=2009&amp;to=2016&amp;limit=4"></div>` | Real past problems, each with Right / Wrong, a note and a stopwatch for the minutes |
| `tree-counter` | `<div data-widget="tree-counter" data-steps="Shirt:3,Trousers:2" data-max="4" data-max-steps="3"></div>` | Choice trees |
| `wob-score` | `<div data-widget="wob-score" data-a="6" data-b="2" data-p="4"></div>` | Scores out of 46 |
| `timer` | `<div data-widget="timer" data-minutes="25" data-label="A-sprint"></div>` | Timed sprints (used in S1) |
| `triangle-angles` | `<div data-widget="triangle-angles" data-a="50" data-b="60"></div>` | Drag a corner: the angles change, the sum stays 180°; equal angles mark equal sides (G1) |
| `shear-area` | `<div data-widget="shear-area" data-base="6" data-height="4" data-max-height="6"></div>` | Slide a triangle's top corner along a line: the area stays base × height / 2 (G2) |
| `place-value` | `<div data-widget="place-value" data-digits="2" data-start="73"></div>` | Digit sliders: place value, the reversed number, the difference and the digit sum (N1) |
| `factor-tree` | `<div data-widget="factor-tree" data-n="60" data-presets="12,60,72,360"></div>` | Split a number into primes step by step; then the number of divisors and a table of all divisors (N2) |
| `balance` | `<div data-widget="balance" data-a="3" data-b="4" data-c="19"></div>` | An equation a·x + b = c as a scale: do the same to both sides; a one-sided move tips it (A1) |
| `rates` | `<div data-widget="rates" data-a="2" data-b="3" data-max="12"></div>` | Two taps fill a bath: set each tap's time, slide the time; the rates add up (A2) |
| `truth-toggle` | `<div data-widget="truth-toggle" data-people="Ann,Ben,Cat" data-says="L Ben; L Cat; L Ann &amp; L Ben"></div>` | Switch people between truth-teller and liar; a statement that does not fit its speaker breaks; the tried cases are listed. The widget writes the English text from short rules: `T Ben`, `L Ben`, `nL=2`, `nT>=1`, `same Ann Ben`, `diff Ann Ben`, `-` (says nothing), joined by `&` (L1) |
| `option-tester` | `<div data-widget="option-tester"><div class="ot-q" data-answer="C" data-title="Test"><p>Question</p><ol type="A"><li data-why="Why it is out">9</li>…</ol></div>…</div>` | Multiple-choice questions, one at a time: tap an option to cross it out and read why it can go; the value of a guess grows as options go (S2) |
| `number-grid` | `<div data-widget="number-grid" data-n="20" data-a="mult:2" data-b="mult:3"></div>` | The numbers 1 to N (20, 30, 50, 100): rule A fills, rule B rings. Shows the opposite (N minus the filled) and A + B − both. Rules: `mult:k`, `digit:d`, `prime`, `square`, `none` (C2) |
| `flash-cards` | `<div data-widget="flash-cards" data-decks="x25,x99,square,frac"></div>` | Mental-maths cards: type the answer, then see the trick and your time (no ticking clock). Decks: `x25`, `x99`, `square` (11² to 25²), `frac` (fractions as decimals), plus Mixed (S5) |
| `pick-orders` | `<div data-widget="pick-orders" data-n="4" data-k="2"></div>` | Pick k of n people (n up to 5): every order is a card, the orders of one team share a row; Photo (order matters) counts cards, Team counts rows: cards ÷ k! (C3) |
| `pythagoras` | `<div data-widget="pythagoras" data-a="3" data-b="4" data-max="8"></div>` | A right triangle on squared paper with a square on each side: drag the corners or use the sliders; the two leg squares always add up to the square on the hypotenuse; whole-number triangles are named (G3) |
| `scale-figure` | `<div data-widget="scale-figure" data-w="4" data-h="3" data-k="2" data-max="3"></div>` | A right triangle and a scaled copy that share a corner: slide k (steps of 0.5); lengths times k, area times k × k; for a whole k the copy is cut into k² small copies; equal angles are marked (G4) |
| `clock-mod` | `<div data-widget="clock-mod" data-n="7" data-steps="100" data-labels="Mon,Tue,Wed,Thu,Fri,Sat,Sun" data-unit="Days"></div>` or `<div data-widget="clock-mod" data-mode="powers" data-base="2" data-power="10"></div>` | A wheel with n positions. Steps: walk N steps, see the full turns and the remainder (labels optional; without them a slider sets n). Powers: the last digits of b, b², b³ … with arrows around their cycle (N3) |
| `blink-lights` | `<div data-widget="blink-lights" data-lights="4,6"></div>` | Two or three lights blink every a, b (c) seconds from 0: a time line marks every blink and the times when all blink together (the lcm); sliders change the periods; the note shows gcd × lcm = a × b (N4) |
| `logic-grid` | `<div data-widget="logic-grid" data-rows="Ann,Ben,Eva" data-cols="cat,dog,fish" data-answer="dog,fish,cat"><ol><li>Clue</li></ol></div>` | A tap-to-mark logic grid (2 to 6 rows, as many columns): empty → ✗ → ✓; it fills in what follows (grey, dashed), names clashes, and says when the grid matches the answer. The clues stay on top (L2) |
| `sequence` | `<div data-widget="sequence" data-a="4" data-d="3" data-n="6"></div>` | An arithmetic sequence as bars: set the first term, the step and the number of terms; "Pair them up" lays a reversed copy on top, so every column is first + last and the sum is n × (first + last) / 2 (A3) |
| `boxes` | `<div data-widget="boxes" data-balls="5" data-boxes="3"></div>` or `<div data-widget="boxes" data-mode="pigeon" data-boxes="4" data-goal="2"></div>` | Share: identical balls in a row, cut into 2 to 4 boxes by walls; drag a wall or press Next way; the count is “choose the wall places”; a chip gives every box 1 first (stars and bars, C4). Pigeon: tap a box to drop the next ball; keep every box below the goal; “Show the worst case” fills each box to goal − 1; `data-labels="Jan,Feb,…"` names the boxes (pigeonhole, C5) |
| `circle-angle` | `<div data-widget="circle-angle" data-centre="180"></div>` | A circle with A and B fixed: drag C along the big arc (or use the slider); the angle at C stays half the angle at O (40° to 180°); at 180° AB is a diameter and C shows a square corner; a chip draws the radius OC with r on every radius (G5) |
| `area-model` | `<div data-widget="area-model" data-a="7" data-b="3"></div>` | Identities as areas on squared paper. Square of a sum: a side a + b cut into a², two a × b and b². Difference of squares: an a × a square without its b × b corner; “Move the strip” makes an (a − b) × (a + b) rectangle. a: 2 to 12, b: 1 to 6; `data-mode="diff"` starts with the difference (A4) |
| `time-plan` | `<div data-widget="time-plan" data-paper="A1:2,A2:3,…,A5:11?,…,B4:9" data-minutes="60" data-skips="0,3,5,8"></div>` | A sample paper on a time line: the minutes each problem would take you (made up); `?` marks a problem without a plan, and then only those are skipped. Chips choose when to skip (0 = never). Pass 1 in order, pass 2 the skipped ones with the least time left (+1 minute to read again), the last minute for guesses; shows the points and what happened to each problem (S3) |
| `grid-squares` | `<div data-widget="grid-squares" data-n="3"></div>` | Squares of every size on an n × n board (1 to 8): pick a size k; a dot marks each place for the top-left corner, (n − k + 1)² places; “Move it” slides the square over the dots; the note adds up all sizes (P1) |
| `answer-check` | `<div data-widget="answer-check"><div class="ac-q" data-answer="1/3" data-why="A hint"><p>Question</p></div>…</div>` | Type an answer, see if it is exact and simplest. Works with exact fractions: a rounded decimal is “close, but not equal”, 6/8 is “simplify it”, an exact decimal is fine; a wrong value shows the hint (S4) |
| `factor-pairs` | `<div data-widget="factor-pairs" data-n="12" data-max="36"></div>` | Every whole-number rectangle with area N, drawn from one corner: the far corners lie on one curve and mirror around the square; chips list the ordered pairs, so their number is the number of divisors (N5) |
| `grid-paths` | `<div data-widget="grid-paths" data-w="4" data-h="3" data-closed="2,1"></div>` | Streets from A (bottom left) to B (top right), right or up only: each crossing shows its number of paths, the sum of the crossing on its left and the one below; the two that feed B are ringed. Tap a crossing to close it (0 paths); sliders set 1–6 blocks across and 1–5 up; the note compares with all paths open (C6) |
| `domino-board` | `<div data-widget="domino-board" data-w="4" data-h="4" data-gone="0,0;3,3"></div>` | A board (2 to 6 squares each way) coloured like a chessboard in blue and orange. Tap a square to cut it out or put it back; the colours are counted; “Try to cover it” draws a cover with dominoes, or says why there is none: an odd count, colours that do not match, or no way although they match (C6) |
| `tilted-square` | `<div data-widget="tilted-square" data-a="2" data-b="1" data-max="8"></div>` | A square on squared paper with side step a right, b up, in its upright box of side a + b: drag corner B or use the sliders; the 4 grey corner triangles have legs a and b; shows box − triangles = a² + b², the quarter-turn step (−b, a) and the corners' coordinates (G6) |
| `bead-ring` | `<div data-widget="bead-ring" data-beads="BBOBOO" data-colours="2" data-flip="false"></div>` | A ring of 3 to 8 beads (B blue, O orange, G green): tap a bead to change its colour; Turn and Flip move the pattern; says after how many turns it looks the same. Below: every different ring with the same colours (turns only, or with flips), each with the number of patterns it stands for; tap one to load it; the note says when dividing works (C7) |
| `remainder-map` | `<div data-widget="remainder-map" data-m="10" data-mods="2,3,4,10" data-power="2" data-add="0"></div>` | Divide by m (chips for the `mods`, 2 to 12): each remainder of n is joined by a line to the remainder of n² (n³ with `data-power="3"`, plus `add`: n² + 1); remainders no line reaches are dashed red and listed as “never”. Tap a number to follow its lines, with an example. Rows on wide screens, two columns on phones (N6) |
| `pairing` | `<div data-widget="pairing" data-n="6"></div>` | 4, 6 or 8 people round a table shake hands in pairs: the first person still free has a ring, tap their partner; the choices multiply (5 × 3 × 1); Undo, Start again, Random pairing; when done, it says how many handshakes cross (orange) (P3) |
| `touch-circles` | `<div data-widget="touch-circles" data-a="8" data-b="2" data-max="12"></div>` | Two circles stand on a line and touch: a slider sets each radius (1 to max). The centres make a right triangle: centre line a + b, height difference a − b, and the gap between the touching points, gap² = (a + b)² − (a − b)², so gap = 2√(a × b), exact when a × b is a square. “Add the small circle” fits a third circle between them and the line and splits the gap (P4) |
| `seq-cycle` | `<div data-widget="seq-cycle" data-rule="minus" data-start="1,3" data-rules="minus,flip,ratio" data-n="2027"></div>` | A sequence where each term follows from the ones before, as cards a₁, a₂, …: Next term or Run until the start comes back; then the cycle lights up, with its length and its sum, and “Jump to term” uses the remainder (a remainder of 0 is the last term). Rules (chips): `minus` (last − the one before), `flip` (1 ÷ (1 − last)), `ratio` (last ÷ the one before); start values −5 to 9 by sliders; exact fractions; dividing by 0 stops it (P5) |
| `power-race` | `<div data-widget="power-race" data-a="2,30" data-b="3,20" data-max="40"></div>` | Two powers a^m and b^n as rows of hops on a ruler where every ×10 has the same length: the row that lands further right is bigger (exact, with BigInt; up to 15 digits shown, else the number of digits). Sliders: bases 2 to 12, exponents 1 to max. “Group the hops” uses g = gcd(m, n): a^m = (a^(m/g))^g, so one group decides (A5) |
| `sum-product` | `<div data-widget="sum-product" data-s="10" data-p="21" data-max="20"></div>` | Two numbers with sum s and product p: sliders set s (2 to max) and p (0 to max²/4). A number line shows them as the middle s/2 minus and plus d, with (s/2 − d)(s/2 + d) = (s/2)² − d²; a rectangle x by y shows the product as an area (squared paper for whole numbers), next to the dashed square s/2 by s/2, the biggest product. A product above it has no answer (A6) |
| `stairs` | `<div data-widget="stairs" data-n="4" data-steps="1,2" data-max="12"></div>` | Climb n stairs with steps of 1 or 2, 1 or 3, or 1, 2 or 3 (chips). Each stair shows its number of ways, the sum of the stairs you can step up from (arrows to the top stair; the floor counts as 1). Add or remove a stair (1 to max); “Show the climbs” lists every climb as a row of blocks, grouped by the last step, up to 34 climbs (C8) |
| `coin-game` | `<div data-widget="coin-game" data-n="10" data-k="2" data-last="wins" data-max="25"></div>` | Play the take-away game against the computer, which plays well: take 1 to k coins (chips: k = 2 or 3), the last coin wins or loses (chips), a slider sets the coins at the start (5 to max). The coins and the positions 0 … n are drawn; “Show W and L” marks every position, found by working backwards; the moves are listed (L3) |
| `in-circle` | `<div data-widget="in-circle" data-a="3" data-b="4" data-max="15"></div>` | A right triangle with legs a and b (sliders, 1 to max) on squared paper, and the circle inside it: centre (r, r), dashed radii to the three touching points, r = (a + b − c) ÷ 2 and area = r × s. Chips: “Cut into 3 triangles” (all of height r) and “Equal tangents” (the equal pieces from each corner, A, B and C) (G7) |

### A new widget

Many lessons need a new widget. The `widgetIdea` in `units.json` is a starting point. Build it by the rules in `docs/ARCHITECTURE.md`, section "Widgets". In short:
- one file `site/assets/js/widgets/<name>.js`, ideally under 150 lines, no libraries;
- options come from `data-*` attributes, so other lessons can reuse it;
- it works with a keyboard and has labels for screen readers;
- it respects "reduced motion";
- it uses only the design tokens.

Prefer a **reusable** widget ("number-grid" that shades cells by a rule) over a one-off ("the C2 widget").

---

## 8. Quiz questions

```html
<div class="quiz" data-widget="quiz">
  <div class="q" data-answer="90">
    <p>1. A lock code is a letter (A, B or C), then another letter, then a digit. How many codes are there?</p>
    <div class="explain"><p>3 × 3 × 10 = 90.</p></div>
  </div>
  <div class="q" data-choices="12|6" data-answer="6">
    <p>2. You pick 2 of your 4 friends for a team. Is the number of teams 12 or 6?</p>
    <div class="explain"><p>6. The product 4 × 3 counts every team twice.</p></div>
  </div>
</div>
```

- 3 to 5 questions. All **original**: never a past-paper problem.
- Each question has an exact answer: a number, a short word, or 2–4 choices (`data-choices`, separated by `|`).
- `data-answer` may list several accepted forms: `data-answer="1/3|2/6"`. Numbers and fractions are compared by value, so `0.5` and `1/2` both match `1/2`. A typed unit or ending is ignored (`12 m`, `5th`, `€50`), and `67,600` counts as 67600. A mixed number `5 1/2` counts as 11/2, and a leading `x =` or `x + y =` is skipped. List word forms yourself: `data-answer="5|fifth"`.
- When the form matters ("write it in its simplest form"), add `data-strict`: then only the listed forms count, and `6/8` does not match `3/4`.
- A phone shows its number pad only when the first accepted form is a plain number like `12` or `0.5`. A negative or a fraction gets the full keyboard, because the number pad has no − or /.
- The `.explain` block shows the calculation in 1–3 sentences. It appears after a right answer or "Show answer".
- At least one question targets a typical trap (as C1 question 5 does).
- Number the questions in the text: "1.", "2.", …

---

## 9. Practice on real problems

- Use the `practice-list` widget. It shows real problems with links to the official PDFs and right/wrong buttons.
- Filter by the lesson's topic and level. Use the **practice bank**, years 2009–2016: `from=2009&amp;to=2016`. Show 3–5 problems (`limit=4`).
- **Never link mock papers** in a lesson: the first-round papers 2017–2026 and the closing problems with `"use": "mock"` in `papers.json`.
- Tell the learner what to do and how long: "Give each problem at most 5 minutes."
- **Only facts that are taught.** Read the official solution of each problem that you pick. Every fact in it must be in this lesson or in one that comes before it (`docs/ISSUES.md`, I-025).
- **Something new in every later lesson.** By Day 18, the plan has used about 90 of the 96 first-round problems of 2009–2016. So most lessons from Day 15 on also have one or two problems that the learner has not met: second-round B-problems (type `S`) and older finals with a short answer (type `F`, 2010–2013). Say which ones are new, and what the learner met before (D25).
- **Hints stay folded.** A hard problem gets one short hint in `<details class="card">` with "Stuck? Open the hint" (see P4). Never give the answer.
- Filter keys: `topic`, `type` (A, B, P = closing problem, F = final, S = second-round B-problem), `level` (`1`, `2-3`), `from`, `to`, `status` (new, right, wrong), `paper` (one or more, for example `R1-2014` or `R1-2021,CP-2015`), `limit`. Without `type`, a filter also finds final and second-round problems of those years (all level 3); add `type=A,B` to keep to the first round.
- **Pick by hand** when the topic filter would show problems that do not fit the lesson (for example, the level-1 geometry problems are about areas, not angles). Read the `desc` lines in `problems.json` and list the ids, easiest first: `topic=geometry&amp;from=2009&amp;to=2016&amp;ids=R1-2011-A8,R1-2010-B1`. The list keeps your order. `make check` fails on unknown ids, on mock papers, and on ids that do not match the other keys. The "More problems" link drops the ids, so it shows all problems of that topic.

---

## 10. Copying and sources

- **Never copy** a problem statement, a solution, a figure or a passage of a book. Not even a translation.
- **English sources only.** Dutch material is parked in `docs/PARKED.md`; do not link it.
- You may **describe** a past problem in your own words in one short line, as the `desc` field in `problems.json` does.
- You may **use the same idea** as a past problem in a new problem of your own, with new numbers and a new story.
- Facts about the exam come from `docs/research/sources.md`. If you need a new fact, check the official site, then add the link and the date to `sources.md`.
- The `sources` of a unit point to further reading. Mention them in the recap only if they really help.

---

## 11. Our own English solutions

The nine closing problems of 2015–2024 have official solutions in Dutch only. We write our own English solution for each, before the day it is needed (`make next` shows when).

1. `make solution ID=CP-2019` creates `site/solutions/closing-2019.html` from `site/solutions/_template.html`.
2. Read the **official English problem** (linked on the page). Solve it yourself.
3. Check your answers: against the official answers, and with a script (brute force where you can).
4. Write it in 4 sections, in this order (`make check` tests them):

| `data-section` | Contains |
|---|---|
| `intro` | One line about the problem in your own words; the link to the official problem (added by the page script) |
| `answer` | The final answers, hidden in `<details>` so the learner can try first; each in `<span class="answer">` |
| `steps` | Your own solution in a stepper, 3–8 steps, simple English, a picture if it helps |
| `idea` | The key idea in one `<p class="toolbox">` line, and how you checked the answers |

5. `make finish ID=CP-2019`. From then on, the Exams, Mock and Plan pages link to it.

Do not translate the official Dutch solution sentence by sentence. Use it only to confirm your answers.

## 12. Check your maths

- Compute every number in the lesson with a short script: the toy answer, each step of the core example, every quiz answer.
- Brute force when you can (list all cases and count), and compare with the formula.
- Write in the session log (`docs/SESSION_LOG.md`) what you checked, for example: "C2: checked 14, 72, 256, 328 and all quiz answers by brute force."

---

## 13. Checklist before you finish

- [ ] The toy example comes first, uses tiny numbers, has a picture and an answer.
- [ ] The rule is in a `.rule` box, in 1–2 sentences.
- [ ] "See it" has a widget the learner can change.
- [ ] The core example is exam-style and uses a stepper with 3–5 steps.
- [ ] The quiz has 3–5 original questions, with at least one trap.
- [ ] Practice links to 2009–2016 problems of the right topic and level. No mock papers.
- [ ] The recap has the toolbox line, 3 bullets and the traps.
- [ ] Only tools from prerequisite lessons are used.
- [ ] Every number was checked with a script.
- [ ] No sentence over 25 words. No "obviously" or "clearly".
- [ ] All colours come from tokens. The SVGs have `role="img"` and an `aria-label`. The pictures read well in dark (the default) and in light.
- [ ] English only: no Dutch words or links.
- [ ] `make finish ID=...` passed, and `make check` passes.
- [ ] You looked at the page at full width and at phone width.
