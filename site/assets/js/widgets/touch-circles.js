// Touching circles on a line: two circles stand on a line (the floor) and touch each other. A slider sets each radius.
// The centres make a right triangle: the centre line a + b, the height difference a − b, and the gap between the
// points where the circles touch the line: gap² = (a + b)² − (a − b)², so gap = 2√(a × b).
// A chip adds the small circle that fits between both circles and the line; it cuts the gap into 2√(a × c) and 2√(b × c).
// Markup: <div data-widget="touch-circles" data-a="4" data-b="1" data-max="12" data-small="false"></div>   (radii 1 to max; max 4 to 16)
const gcd = (x, y) => (y ? gcd(y, x % y) : Math.abs(x));
const root = (n) => { const r = Math.round(Math.sqrt(n)); return r * r === n ? r : null; }; // the whole square root, or null

export default function mount(el, { h, svg }) {
  const int = (v, d) => (v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Math.round(Number(v)) : d);
  const max = Math.min(16, Math.max(4, int(el.dataset.max, 12)));
  const fit = (v) => Math.min(max, Math.max(1, v));
  const st = { a: fit(int(el.dataset.a, 4)), b: fit(int(el.dataset.b, 1)), small: el.dataset.small === 'true' };
  const COL = { sum: 'var(--t-counting)', diff: 'var(--t-algebra)', gap: 'var(--t-geometry)', small: 'var(--t-number)' };
  const G = 280; // the floor line, in picture units

  // An exact fraction p/q in short form: 12, 1.44, 16/3. With long = true: 36/25 = 1.44, 16/3 ≈ 5.33.
  const frac = (p, q, long = false) => {
    const g = gcd(p, q); const [n, d] = [p / g, q / g]; const dec = +(n / d).toFixed(2);
    if (d === 1) return String(n);
    if (1000 % d === 0) return long ? `${n}/${d} = ${+(n / d).toFixed(3)}` : String(+(n / d).toFixed(3));
    return long ? `${n}/${d} ≈ ${dec}` : `${n}/${d}`;
  };
  const near = (x) => `≈ ${+x.toFixed(2)}`;

  const range = (key, label) => {
    const out = h('output', {});
    const input = h('input', { type: 'range', min: '1', max: String(max), step: '1', 'aria-label': label });
    input.addEventListener('input', () => { st[key] = fit(Number(input.value)); draw(); });
    return { out, input, node: h('label', { class: 'tree-counter__control' }, h('span', {}, `${label}: `), out, input) };
  };
  const rA = range('a', 'Left circle, radius'); const rB = range('b', 'Right circle, radius');
  const chip = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, 'Add the small circle');
  chip.addEventListener('click', () => { st.small = !st.small; draw(); });
  const pic = svg('svg', { viewBox: '0 0 640 352', role: 'img' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, rA.node, rB.node), h('div', { class: 'row' }, chip),
    h('div', { class: 'figure' }, pic), formula, note);

  const line = (p, q, col, extra = '') => svg('line', { x1: p[0].toFixed(1), y1: p[1].toFixed(1), x2: q[0].toFixed(1), y2: q[1].toFixed(1),
    class: 'd-line', style: `stroke:${col};${extra}` });
  const dot = (p, col = 'var(--ink)') => svg('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 4.5, style: `fill:${col}` });
  const label = (x, y, text, col, anchor = 'middle') => svg('text', { x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor, class: 'd-text',
    style: `font-size:21px;font-weight:700;fill:${col};paint-order:stroke;stroke:var(--surface);stroke-width:5px;stroke-linejoin:round` }, text);
  const span = (text, col) => h('span', { style: `color:${col}` }, text);

  function draw() {
    const { a, b } = st; const k = root(a * b); const gap = 2 * Math.sqrt(a * b);
    const c = (a * b) / (a + b + gap); // the small circle: 2√(a × c) + 2√(b × c) = gap
    const s = Math.min(36, 600 / (a + b + gap), 244 / (2 * Math.max(a, b))); // picture units per unit of length
    const x1 = 320 - (s * (a + b + gap)) / 2 + a * s; const x2 = x1 + gap * s;
    const C1 = [x1, G - a * s]; const C2 = [x2, G - b * s];
    [[rA, a], [rB, b]].forEach(([r, v]) => { r.input.value = String(v); r.out.textContent = String(v); });
    chip.setAttribute('aria-pressed', String(st.small));

    const parts = [svg('line', { x1: 16, y1: G, x2: 624, y2: G, class: 'd-line' }),
      svg('circle', { cx: x1.toFixed(1), cy: C1[1].toFixed(1), r: (a * s).toFixed(1), class: 'd-soft' }),
      svg('circle', { cx: x2.toFixed(1), cy: C2[1].toFixed(1), r: (b * s).toFixed(1), class: 'd-soft' }),
      line(C1, [x1, G], 'var(--muted)', 'stroke-dasharray:6 5'), line(C2, [x2, G], 'var(--muted)', 'stroke-dasharray:6 5')];
    let x3 = null;
    if (st.small) {
      x3 = x1 + 2 * Math.sqrt(a * c) * s;
      parts.push(svg('circle', { cx: x3.toFixed(1), cy: (G - c * s).toFixed(1), r: (c * s).toFixed(1),
        style: `fill:color-mix(in srgb, ${COL.small} 30%, transparent);stroke:${COL.small};stroke-width:2` }));
    }
    // the right triangle of the centres; K is the square corner, below the higher centre
    const [hi, lo] = a >= b ? [C1, C2] : [C2, C1]; const K = [hi[0], lo[1]]; const sx = Math.sign(lo[0] - hi[0]);
    if (a !== b) {
      parts.push(line(K, lo, COL.gap, 'stroke-width:2.5;stroke-dasharray:7 5'), line(hi, K, COL.diff, 'stroke-width:3.5'),
        svg('path', { d: `M ${K[0] + 13 * sx} ${K[1]} L ${K[0] + 13 * sx} ${K[1] - 13} L ${K[0]} ${K[1] - 13}`, class: 'd-line', style: 'stroke-width:1.5;stroke:var(--muted)' }));
    }
    parts.push(line(hi, lo, COL.sum, 'stroke-width:3.5'), dot(C1), dot(C2), dot([x1, G]), dot([x2, G]));
    // labels: the centre line (away from K), the height difference (away from the triangle), the gap under the floor
    const M = [(hi[0] + lo[0]) / 2, (hi[1] + lo[1]) / 2]; const L = Math.hypot(lo[0] - hi[0], lo[1] - hi[1]);
    let n = [(lo[1] - hi[1]) / L, -(lo[0] - hi[0]) / L];
    if (a !== b && n[0] * (M[0] - K[0]) + n[1] * (M[1] - K[1]) < 0) n = [-n[0], -n[1]];
    if (a === b) n = [0, -1];
    parts.push(label(M[0] + 24 * n[0], M[1] + 24 * n[1] + 7, String(a + b), COL.sum));
    if (a !== b) parts.push(label(K[0] - 12 * sx, (hi[1] + K[1]) / 2 + 7, String(Math.abs(a - b)), COL.diff, sx > 0 ? 'end' : 'start'));
    const yd = G + 24; const tick = (x) => line([x, yd - 8], [x, yd + 8], COL.gap, 'stroke-width:2');
    parts.push(line([x1, yd], [x2, yd], COL.gap, 'stroke-width:2.5'), tick(x1), tick(x2));
    const gapText = k ? String(2 * k) : near(gap);
    if (x3 === null) parts.push(label((x1 + x2) / 2, yd + 30, gapText, COL.gap));
    else {
      parts.push(tick(x3), dot([x3, G], COL.small));
      const p1 = k ? frac(2 * a * k, a + k) : near(2 * Math.sqrt(a * c)); const p2 = k ? frac(2 * b * k, b + k) : near(2 * Math.sqrt(b * c));
      if (x3 - x1 > 54) parts.push(label((x1 + x3) / 2, yd + 30, p1, COL.gap));
      if (x2 - x3 > 54) parts.push(label((x3 + x2) / 2, yd + 30, p2, COL.gap));
    }
    pic.replaceChildren(...parts);

    const cText = k ? frac(a * b, a + b + 2 * k, true) : near(c);
    pic.setAttribute('aria-label', `Two circles with radii ${a} and ${b} stand on a line and touch. Their centres are ${a + b} apart, `
      + `their heights differ by ${Math.abs(a - b)}, and the points where they touch the line are ${gapText} apart.`
      + (st.small ? ` A small circle with radius ${cText} fits between them and the line.` : ''));
    if (a === b) formula.replaceChildren('Equal circles: ', span('gap', COL.gap), ' = ', span(`${a} + ${b}`, COL.sum), ` = ${2 * a}`);
    else {
      formula.replaceChildren(span('gap', COL.gap), '² = ', span(`${a + b}`, COL.sum), '² − ', span(`${Math.abs(a - b)}`, COL.diff),
        `² = ${(a + b) ** 2} − ${(a - b) ** 2} = ${4 * a * b}, so `, span('gap', COL.gap), k ? ` = ${2 * k}` : ` = √${4 * a * b} ${near(gap)}`);
    }
    note.textContent = `The centres stand ${a} and ${b} above the line. They are ${a} + ${b} = ${a + b} apart`
      + (a === b ? ', and at the same height.' : `, and their heights differ by ${Math.abs(a - b)}.`)
      + ` Shortcut: gap = 2√(${a} × ${b}) ${k ? `= 2 × ${k} = ${2 * k}` : near(gap)}.`
      + (st.small ? ` The small circle has radius ${cText}. It touches the line between the two others and cuts the gap into two parts.` : '');
  }
  draw();
}
