# Design system

**Design v2 (14 Dec 2026), asked by the learner:** dark by default, calm and modern, minimal, clear on phones and tablets. Everything lives in `site/assets/css/style.css`.

**The design is locked.** `make check` fails when the font or the colour tokens change (section 11). Change them only when the learner asks.

## 1. Principles

1. **Content first.** The lesson, the day, the problem. No hero images, no decoration for its own sake.
2. **Quiet surfaces.** Dark background, slightly lighter cards, and **hairline dividers**: 1 px lines at 7% white (`--line`). No heavy borders, no thick boxes.
3. **One accent.** Blue (`--accent`) is for links and the one main button of an area. Topic colours mark topics. Green means right, red means wrong.
4. **Tint, do not paint.** Accents are soft tints (`--accent-soft`, `color-mix(... 12%)`) with coloured text, not big solid blocks.
5. **Few primary buttons.** At most one primary button per area (the next day's Start, the stepper's Next). Buttons in lists are quiet.
6. **Space over lines.** Separate with spacing first, a hairline second, a box last.
7. **Readable.** Body text 16–17 px, line height 1.65, lessons at most 720 px wide.
8. **Works for everyone.** Keyboard, screen readers, phones and tablets, reduced motion.

## 2. Themes and tokens

- **Dark is the default.** The tokens in `:root` are the dark theme.
- **Light** is the learner's choice: the moon/sun button in the header stores `light` in the browser (`wobprep.theme`). `assets/js/theme.js` applies it before the page paints. There is **no automatic theme**: the device setting is not used.
- `:root[data-theme="light"]` repeats every colour token with a light value. `make check` fails if a token is missing in either theme.
- **Paper is light.** When the learner prints, `core.js` switches to the light tokens and back after (`beforeprint`, `afterprint`); the print block in `style.css` makes the background white and hides the header, footer and buttons. The print view of the toolbox and recaps is `topics.html?view=print`.
- **Never write a colour anywhere else.** Use the tokens, or `color-mix()` of tokens.

| Token | Use |
|---|---|
| `--bg` | Page background |
| `--surface` | Cards, figures, inputs' container |
| `--surface-2` | Quiet fills: buttons, chips, inputs, hover rows |
| `--ink` | Main text, strong lines |
| `--muted` | Secondary text, labels, axes |
| `--line` | Hairline dividers and card borders (translucent) |
| `--line-strong` | Borders of inputs and buttons, boxes in diagrams |
| `--accent`, `--accent-ink`, `--accent-soft` | Links, the main button, the next-step card, idea callouts |
| `--good`, `--bad`, `--warn` (and `-soft`) | Right, wrong or trap, note |
| `--t-counting` … `--t-closing` | The seven topic colours |
| `--shadow-sm`, `--shadow`, `--shadow-lg` | Depth: cards, the next-step card, the open menu |

Set `data-topic="counting"` (and so on) on an element: inside it, `--tc` is that topic's colour.

**Contrast:** every text colour passes WCAG AA (4.5:1) on `--bg`, `--surface` and `--surface-2` in both themes (checked 14 Dec 2026; the lowest is 4.9). Keep it so. This also holds for text on a tint of its own colour: in the light theme, such text mixes in 15% `--ink` (the last block of `style.css`; checked 27 Dec 2026, the lowest is 4.8). Never fade text with `opacity`. A done item is quieter because it loses its card surface (`docs/ISSUES.md`, I-031).

## 3. Typography

- **Font:** the Apple system font (SF Pro) on Apple devices; **Inter** everywhere else. Inter is self-hosted in `site/assets/fonts/` (SIL Open Font License, `OFL.txt`). No font is loaded from outside.
- Numbers that change (countdown, stats, clocks, the day picker) use tabular figures, so they do not jump.

| Element | Size | Use |
|---|---|---|
| `h1` | 1.75–2.35 rem (grows with the screen) | One per page |
| `h2` | 1.3 rem, weight 650 | Lesson steps, page sections |
| `h3` | 1.06 rem, weight 650 | Card titles |
| `.lead` | 1.1 rem, muted | The sentence under `h1` |
| `.eyebrow` | 0.74 rem, capitals, wide spacing | The line above a title |
| `.small` | 0.875 rem | Notes |
| `.pill-id` | monospace | Ids like `R1-2012 · A5`, `C1` |

No text in images.

## 4. Layout and compact screens

- `.wrap` is the page column (1040 px); `.wrap.narrow` is for lessons (720 px).
- `.grid` makes a responsive grid; add `.grid--2`, `.grid--3`, `.grid--wide` or `.grid--fit`. `.stack`, `.row` and `.row--between` space things.
- Every page has the same shell: skip link, `<header data-shell="header">`, `<main id="main">`, `<footer data-shell="footer">`.
- **Header:** the brand, the pages, the time left (wide screens only), the theme button.
- **Under 900 px** (phones, iPad mini): a menu button replaces the page links. It opens them as a two-column grid of large buttons, with the time left on top. Escape, a tap outside, or choosing a page closes it.
- **Under 520 px:** cards and figures use less padding, so pictures get more width.
- The smoke test opens every page at **1280, 768 and 390 px**; nothing may be wider than the screen.

## 5. Components

| Component | Class | When |
|---|---|---|
| Card | `.card`, `.card--accent`, `.card--soft` | A group of content. Accent: only the one most important card on a page |
| Tile | `.tile` + `.tile__icon` | A big link to another page (Home) |
| Button | `.btn`, `.btn--primary`, `.btn--small`, `.btn--ghost` | Actions. One primary button per area |
| Icon button | `.icon-btn` | The theme and menu buttons in the header |
| Toggle button | `.btn--good`, `.btn--bad`, `.btn--done` with `aria-pressed` | Right / wrong / done |
| Chip | `.chip` with `aria-pressed` | Filters |
| Tag | `.tag` with `data-topic`, or `.tag--plain`, `--good`, `--warn`, `--accent` | Short labels |
| Level dots | `levelDots(n)` in JS | ● ○ ○ to ● ● ● |
| Progress bar | `progressBar(done, total)` in JS | Progress |
| Callout | `.callout--idea`, `--tip`, `--trap`, `--note` | A soft tint with a 3 px bar on the left |
| Rule box | `.rule` | The rule of a lesson, in 1–2 sentences |
| Toolbox line | `p.toolbox` | The one-line summary in the recap |
| Answer | `span.answer` | A final answer in the text |
| Figure | `figure.figure` + `figcaption` | Every picture |
| List of items | `ul.list` + `li.item` | Problems, papers, sources: hairlines between items |
| Countdown | `.count`, `.time-left`, `.hdr-count` | Time left until the two real events (section 10) |

**Lesson headings** use `<h2><span class="num">1</span> Toy example</h2>`. The number badge is a tint of the topic colour.

## 6. Diagrams (inline SVG)

Pictures are hand-written inline SVG inside the lesson HTML, or drawn by a widget with the `svg()` helper.

- `viewBox="0 0 640 H"`: always 640 wide, height as needed. No `width` or `height` attributes: the figure scales.
- `role="img"` and an `aria-label` that says what the picture shows.
- Classes:

| Class | Draws |
|---|---|
| `d-line` | A line in the text colour, 2 px, round ends |
| `d-muted` | A light line (axes, guides) |
| `d-box` | A box in the card colour with a light border (slots, cells) |
| `d-soft` | A shape filled lightly with the topic colour, with a topic-colour border |
| `d-strong` | A shape filled with the topic colour |
| `d-text` | Text, 14 px |
| `d-text--muted` | Grey text |
| `d-text--big` | 20 px bold text (numbers in slots) |

- Colours by token only: `style="fill:var(--t-geometry)"`, `style="stroke:var(--muted)"`. A label inside a filled shape uses `fill:var(--surface)`.
- Text at 18 units or more, and 20 inside a stepper step: a phone shows the picture at about half size (`docs/ISSUES.md`, I-016). Set the size yourself: the classes start at 14. Label things directly, next to what they name.
- One idea per picture. Keep empty space.
- An arrow: draw the line, then a small filled triangle at the end with a `path`. Keep arrows rare.
- If two `clipPath`, `pattern` or other ids are needed, prefix them with the lesson id (`c2-…`), so they stay unique.
- **Look at every picture in dark (the default) and in light.**

## 7. Motion

- Only small fades when something new appears (stepper steps, new tree branches), and small hover lifts.
- All motion sits inside `@media (prefers-reduced-motion: no-preference)`.
- Nothing moves by itself. Two things change by themselves: the mock timer, and the countdown numbers (once a minute).

## 8. Accessibility

- Every page has a skip link and visible focus rings (`:focus-visible`).
- Toggles use `aria-pressed`; groups of buttons use `role="group"` and an `aria-label`. The menu button uses `aria-expanded`.
- Live feedback (quiz results, timers, counts) uses `aria-live="polite"`.
- Colour is never the only signal: right and wrong also say "Right" and "Not yet".
- Every input has a label or an `aria-label`. Touch targets are at least 32 px high, most are 40 px. Text in a field is 1rem or more: an iPhone zooms in on smaller text.
- Elements that must keep focus after a full re-render carry `data-focus-key` (see `keepFocus` in `core.js`).

## 9. The plan: days by number, never by date

The learner starts a day whenever they want. So the site shows **Day 1 … Day 45**, never a calendar date for a plan day.

- **Day picker** (top of the Plan page): one numbered button per day, in the colour of its kind. Filled = done, ring = next. A tap jumps to the day.
- **Day card:** a number badge, then "Day 4 · Learn · about 60 min", the title, the goal, the tasks with tick boxes, and a **Start Day 4** button. The button opens the first unfinished task, and says "Continue" once a task is ticked. Only the next day's button is primary.
- **Home** shows the next day the same way, with the same button.
- Real dates appear only for the two real events, and in the docs and logs for agents (`make next` paces the work by them).

## 10. The countdown

The learner must always see how much time is left. It is computed in the browser, every time a page opens, and it updates every minute while the page stays open (`timeLeft()` and `everyMinute()` in `core.js`). Nothing is hard-coded.

- **Home:** two cards, the internal round and the WOB: the days in big, then "29 d 6 h 48 min left".
- **Plan:** one line under the title: "29 days to the internal round · 45 days to the WOB".
- **Header:** "45 days to the WOB" on wide screens; both events at the top of the menu on compact screens.
- The count runs to the start of the event's day. The day before, a word takes the place of the number: "Tomorrow". On the day it says "Today", after it "done".

## 11. Keeping the design

The design must stay the same for the whole plan. Agents keep it like this:

- **Locked:** the `@font-face` block and the two token blocks. `scripts/validate.py` keeps their fingerprint in `DESIGN_LOCK`; `make check` fails when they change.
- **Change the lock only when the learner asks** for a design change. Then change the tokens, check contrast (section 2), look at every page, run `python3 scripts/validate.py --lock`, paste the value into `DESIGN_LOCK`, and add a decision to `docs/DECISIONS.md`.
- **A new widget** reuses the components and classes above. If it needs CSS, add a short block at the end of `style.css` under `/* ---------- <name> widget ---------- */`, with tokens only.
- **Before every commit:** `make check` (it opens every page at 1280, 768 and 390 px). Look at what you changed in dark and in light.

## 12. Do and don't

| Do | Don't |
|---|---|
| Reuse a component | Add a new colour, font, gradient or shadow |
| Separate with space and hairlines | Draw thick borders or boxes around everything |
| Keep one primary button per area | Make every button bright |
| Tint with the topic colour | Fill large areas with strong colour |
| Check a new page in dark and light, wide and narrow | Test only on a laptop |
| Put one picture per idea | Draw a busy picture with a legend |
| Write "Right!" next to the green state | Rely on colour alone |
| Keep one accent card per page | Make every card stand out |
