// Place value: set the digits of a number. See what each digit is worth, the number with its digits
// reversed, the difference of the two, and the digit sum. Each digit keeps its colour when it moves.
// Markup: <div data-widget="place-value" data-digits="2" data-start="73"></div>   (2 or 3 digits)
const COL = ['var(--t-number)', 'var(--t-geometry)', 'var(--t-algebra)']; // first, middle, last digit
const PLACE = ['hundreds', 'tens', 'ones'];
const START = { 2: '73', 3: '752' };

export default function mount(el, { h, svg }) {
  let n = Number(el.dataset.digits) === 3 ? 3 : 2;
  let d = [];
  const reset = (s) => {
    d = [...String(s).padStart(n, '0').slice(-n)].map(Number);
    if (d[0] === 0) d[0] = 1;
  };
  reset(el.dataset.start || START[n]);

  const sizes = h('div', { class: 'chips', role: 'group', 'aria-label': 'How many digits' });
  const controls = h('div', { class: 'tree-counter__controls' });
  const pic = svg('svg', { viewBox: '0 0 640 222', role: 'img' });
  const diff = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const diffNote = h('p', { class: 'small muted' });
  const sum = h('p', { 'aria-live': 'polite' });
  el.append(sizes, controls, h('div', { class: 'figure' }, pic), diff, diffNote, sum);

  [2, 3].forEach((k) => {
    const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(k === n) }, `${k} digits`);
    b.addEventListener('click', () => {
      n = k; reset(START[k]);
      [...sizes.children].forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
      build();
    });
    sizes.append(b);
  });

  const value = (digits) => digits.reduce((acc, x) => acc * 10 + x, 0);
  const span = (i, text) => h('span', { style: `color:${COL[i === 0 ? 0 : i === n - 1 ? 2 : 1]}` }, text);
  const colour = (i) => COL[i === 0 ? 0 : i === n - 1 ? 2 : 1];

  function build() {
    const places = PLACE.slice(3 - n);
    controls.replaceChildren(...d.map((x, i) => {
      const out = h('output', {}, String(x));
      const r = h('input', { type: 'range', min: i === 0 ? '1' : '0', max: '9', value: String(x), 'aria-label': `${places[i]} digit` });
      r.addEventListener('input', () => { d[i] = Number(r.value); out.textContent = r.value; draw(); });
      return h('label', { class: 'tree-counter__control', style: `border-left:4px solid ${colour(i)}` }, h('span', {}, `${places[i]} digit: `), out, r);
    }));
    draw();
  }

  // One row of digit boxes. order[k] = which digit (by its position in the number) sits in box k.
  function row(y, title, order) {
    const g = svg('g', {});
    const places = PLACE.slice(3 - n);
    const worth = places.map((_, k) => 10 ** (n - 1 - k));
    g.append(svg('text', { x: 8, y: y + 38, class: 'd-text d-text--muted', style: 'font-size:18px' }, title));
    order.forEach((i, k) => {
      const x = 104 + k * 72;
      g.append(svg('rect', { x, y, width: 60, height: 60, rx: 8, class: 'd-box' }),
        svg('text', { x: x + 30, y: y + 41, 'text-anchor': 'middle', class: 'd-text', style: `font-size:30px;font-weight:700;fill:${colour(i)}` }, String(d[i])));
    });
    const parts = order.map((i, k) => svg('tspan', { style: `fill:${colour(i)}` }, String(d[i] * worth[k])));
    const t = svg('text', { x: 104 + n * 72 + 8, y: y + 38, class: 'd-text', style: 'font-size:18px' }, '= ');
    parts.forEach((p, k) => { if (k) t.append(' + '); t.append(p); });
    t.append(` = ${value(order.map((i) => d[i]))}`);
    g.append(t);
    return g;
  }

  function draw() {
    const fwd = [...Array(n).keys()];
    const back = [...fwd].reverse();
    const a = value(d); const r = value([...d].reverse());
    const places = PLACE.slice(3 - n);
    pic.setAttribute('aria-label', `The number ${a} and, below it, the number with its digits reversed: ${r}.`);
    pic.replaceChildren(row(10, 'number', fwd), row(104, 'reversed', back),
      ...places.map((p, k) => svg('text', { x: 104 + k * 72 + 30, y: 187, 'text-anchor': 'middle', class: 'd-text d-text--muted', style: 'font-size:18px' }, p)),
      svg('text', { x: 104 + n * 36, y: 212, 'text-anchor': 'middle', class: 'd-text d-text--muted', style: 'font-size:18px' }, 'what each box is worth'));

    // The difference: bigger minus smaller is 9 (or 99) times (first digit minus last digit).
    const big = Math.max(a, r); const small = Math.min(a, r);
    const k = n === 2 ? 9 : 99;
    const [hi, lo] = d[0] >= d[n - 1] ? [0, n - 1] : [n - 1, 0];
    diff.replaceChildren(`${big} − ${small} = ${k} × (`, span(hi, String(d[hi])), ' − ', span(lo, String(d[lo])), `) = ${big - small}`);
    diffNote.textContent = n === 2
      ? 'Swap two digits, and the difference is always 9 × (the difference of the digits).'
      : 'Reverse three digits, and the difference is always 99 × (first digit − last digit). The middle digit does not matter.';
    const s = d.reduce((x, y) => x + y, 0);
    sum.replaceChildren('Digit sum: ', ...d.flatMap((x, i) => [i ? ' + ' : '', span(i, String(x))]), ` = ${s}. `,
      `Then ${a} − ${s} = ${a - s} = 9 × ${(a - s) / 9}. A number minus its digit sum is always a multiple of 9.`);
  }
  build();
}
