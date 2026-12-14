# Design system

The site must feel calm, clean and minimal. The content is the star. Everything here lives in `site/assets/css/style.css`.

## 1. Principles

1. **Content first.** No decoration, no hero images, no shadows for effect.
2. **Colour means something.** The topic colours mark topics. Green means right, red means wrong. Blue is the one accent for links and main buttons.
3. **One layout language.** Cards, tiles, chips and callouts. Do not invent new components when an existing one fits.
4. **Readable.** Body text 16–17 px, line height 1.6, lessons at most 720 px wide.
5. **Works for everyone.** Keyboard, screen readers, dark mode, small screens and reduced motion.

## 2. Tokens

All colours are CSS variables in `:root`. **Never write a colour value anywhere else.** The validator fails on a hex colour outside `:root`. Dark mode swaps the same variables automatically (`prefers-color-scheme: dark`).

### Base colours

| Token | Use |
|---|---|
| `--bg` | Page background |
| `--surface` | Cards, inputs, figure backgrounds |
| `--ink` | Main text, strong lines |
| `--muted` | Secondary text, labels, axes |
| `--line` | Borders, dividers, empty bars |
| `--accent`, `--accent-ink`, `--accent-soft` | Links, main buttons, the "next step" card, idea callouts |
| `--good`, `--good-soft` | Right answers, done, the winners' band |
| `--bad`, `--bad-soft` | Wrong answers, traps |
| `--warn`, `--warn-soft` | Notes, "not written yet", mock papers |

### Topic colours

| Token | Topic |
|---|---|
| `--t-counting` | Counting |
| `--t-geometry` | Geometry |
| `--t-number` | Number theory |
| `--t-algebra` | Algebra |
| `--t-logic` | Logic |
| `--t-exam` | Exam skills |
| `--t-closing` | Closing problem (part 2) |

Set `data-topic="counting"` (and so on) on an element: inside it, `--tc` is that topic's colour. Tags, rule boxes, lesson headings and ladders use `--tc`.

You may also use topic colours in a picture to tell **parts** apart (as the tree in C1 does). Then keep the same colour for the same part in the whole lesson.

### Size and space

| Token | Value |
|---|---|
| `--s1` … `--s7` | 4, 8, 12, 16, 24, 32, 48 px |
| `--radius`, `--radius-sm` | 12 px, 8 px |
| `--wrap`, `--narrow` | 960 px (pages), 720 px (lessons) |
| `--font`, `--mono` | The system font; a system monospace font for ids |

## 3. Typography

| Element | Size | Use |
|---|---|---|
| `h1` | 1.9 rem | One per page |
| `h2` | 1.3 rem | Lesson steps, page sections |
| `h3` | 1.08 rem | Card titles |
| `.lead` | 1.1 rem, muted | The sentence under `h1` |
| `.eyebrow` | 0.8 rem, capitals | The line above `h1` |
| `.small` | 0.875 rem | Notes |
| `.pill-id` | monospace | Ids like `R1-2012 · A5`, `C1` |

No web fonts. No text in images.

## 4. Layout

- `.wrap` is the page column; `.wrap.narrow` is for lessons.
- `.grid` makes a responsive grid; add `.grid--2`, `.grid--3`, `.grid--wide` (wide cards, 2 on a laptop) or `.grid--fit` (as many as fit).
- `.stack` adds space between children; `.row` puts children in a row that wraps; `.row--between` pushes them apart.
- Every page has the same shell: skip link, `<header data-shell="header">`, `<main id="main">`, `<footer data-shell="footer">`.

## 5. Components

| Component | Class | When |
|---|---|---|
| Card | `.card`, `.card--accent`, `.card--soft` | A group of content. Accent: only the one most important card on a page |
| Tile | `.tile` | A big link to another page (Home) |
| Button | `.btn`, `.btn--primary`, `.btn--small`, `.btn--ghost` | Actions. One primary button per area |
| Toggle button | `.btn--good`, `.btn--bad`, `.btn--done` with `aria-pressed` | Right / wrong / done |
| Chip | `.chip` with `aria-pressed` | Filters |
| Tag | `.tag` with `data-topic`, or `.tag--plain`, `--good`, `--warn`, `--accent` | Short labels |
| Level dots | `levelDots(n)` in JS | ● ○ ○ to ● ● ● |
| Progress bar | `progressBar(done, total)` in JS | Progress |
| Callout | `.callout--idea`, `--tip`, `--trap`, `--note` | Idea: the key insight. Tip: advice. Trap: a common mistake. Note: a warning |
| Rule box | `.rule` | The rule of a lesson, in 1–2 sentences |
| Toolbox line | `p.toolbox` | The one-line summary in the recap |
| Answer | `span.answer` | A final answer in the text |
| Figure | `figure.figure` + `figcaption` | Every picture |
| List of items | `ul.list` + `li.item` | Problems, papers, sources |

**Lesson headings** use `<h2><span class="num">1</span> Toy example</h2>`. The number circle takes the topic colour.

## 6. Diagrams (inline SVG)

Pictures are hand-written inline SVG inside the lesson HTML, or drawn by a widget with the `svg()` helper.

- `viewBox="0 0 640 H"`: always 640 wide, height as needed. No `width` or `height` attributes: the figure scales.
- `role="img"` and an `aria-label` that says what the picture shows.
- Classes:

| Class | Draws |
|---|---|
| `d-line` | A dark line, 2 px, round ends |
| `d-muted` | A light line (axes, guides) |
| `d-box` | A white box with a light border (slots, cells) |
| `d-soft` | A shape filled lightly with the topic colour, with a topic-colour border |
| `d-strong` | A shape filled with the topic colour |
| `d-text` | Text, 14 px |
| `d-text--muted` | Grey text |
| `d-text--big` | 20 px bold text (numbers in slots) |

- Colours by token only: `style="fill:var(--t-geometry)"`, `style="stroke:var(--muted)"`.
- Text at least 12 px (`style="font-size:12px"`). Label things directly, next to what they name.
- One idea per picture. Keep empty space.
- An arrow: draw the line, then a small filled triangle at the end with a `path`. Keep arrows rare.
- If two `clipPath` or other ids are needed, prefix them with the lesson id (`c2-…`), so they stay unique.

## 7. Motion

- Only small fades when something new appears (stepper steps, new tree branches).
- All motion sits inside `@media (prefers-reduced-motion: no-preference)`.
- Nothing moves by itself, except the mock timer.

## 8. Accessibility

- Every page has a skip link and visible focus rings (`:focus-visible`).
- Toggles use `aria-pressed`; groups of buttons use `role="group"` and an `aria-label`.
- Live feedback (quiz results, timers, counts) uses `aria-live="polite"`.
- Colour is never the only signal: right and wrong also say "Right" and "Not yet".
- Every input has a label or an `aria-label`.
- Contrast: text tokens pass WCAG AA on `--bg` and `--surface` in both themes. Keep it so if you change a token.
- Elements that must keep focus after a full re-render carry `data-focus-key` (see `keepFocus` in `core.js`).

## 9. Do and don't

| Do | Don't |
|---|---|
| Reuse a component | Add a new colour, font, shadow or gradient |
| Put one picture per idea | Draw a busy picture with a legend |
| Use topic colours for topics | Use topic colours as decoration |
| Write "Right!" next to the green state | Rely on colour alone |
| Use the system font | Load a web font |
| Keep one accent card per page | Make every card stand out |
