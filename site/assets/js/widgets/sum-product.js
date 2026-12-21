// Sum and product: two numbers with sum s and product p sit at the same distance d left and right of the middle s/2,
// and their product is (s/2)² − d². Sliders set s and p. The number line shows middle ± d; the rectangle x by y shows the
// product as an area; the dashed square, s/2 by s/2, is the biggest product with that sum. A product above it has no answer.
// Markup: <div data-widget="sum-product" data-s="10" data-p="21" data-max="20"></div>   (s: 2 to max; p: 0 to max²/4; max 8 to 20)
const isq = (n) => { const r = Math.round(Math.sqrt(n)); return r * r === n ? r : null; }; // whole square root, or null
const num = (v) => String(+v.toFixed(2)).replace('-', '−');

export default function mount(el, { h, svg }) {
  const int = (v, d) => (v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Math.round(Number(v)) : d);
  const max = Math.min(20, Math.max(8, int(el.dataset.max, 20))); const pMax = Math.floor((max * max) / 4);
  const st = { s: Math.min(max, Math.max(2, int(el.dataset.s, 10))), p: Math.min(pMax, Math.max(0, int(el.dataset.p, 21))) };
  const COL = { x: 'var(--t-counting)', y: 'var(--t-algebra)', d: 'var(--t-geometry)' };

  const range = (key, label, min, top) => {
    const out = h('output', {});
    const input = h('input', { type: 'range', min: String(min), max: String(top), step: '1', 'aria-label': label });
    input.addEventListener('input', () => { st[key] = Number(input.value); draw(); });
    return { key, out, input, node: h('label', { class: 'tree-counter__control' }, h('span', {}, `${label}: `), out, input) };
  };
  const rS = range('s', 'Sum', 2, max); const rP = range('p', 'Product', 0, pMax);
  const pic = svg('svg', { viewBox: '0 0 640 350', role: 'img' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, rS.node, rP.node), h('div', { class: 'figure' }, pic), formula, note);

  const text = (x, y, s, style = '', anchor = 'middle') => svg('text', { x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor, class: 'd-text',
    style: `font-size:20px;paint-order:stroke;stroke:var(--surface);stroke-width:5px;stroke-linejoin:round;${style}` }, s);
  const line = (x1, y1, x2, y2, style) => svg('line', { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), class: 'd-line', style });

  function draw() {
    const { s, p } = st; const m = s / 2; const d2 = m * m - p; const ok = d2 >= 0; const d = ok ? Math.sqrt(d2) : 0;
    const exact = ok && isq(s * s - 4 * p) !== null; const x = m - d; const y = m + d;
    [[rS, s], [rP, p]].forEach(([r, v]) => { r.input.value = String(v); r.out.textContent = String(v); });
    // the number line from 0 to s, with the middle and the two numbers
    const X = (v) => 40 + (560 * v) / s; const L = 74; const every = s <= 12 ? 1 : 2;
    const parts = [line(40, L, 600, L, '')];
    for (let k = 0; k <= s; k += 1) {
      parts.push(line(X(k), L - 6, X(k), L + 6, 'stroke-width:1.5'));
      if (k % every === 0) parts.push(text(X(k), L + 30, String(k), 'fill:var(--muted);font-size:17px'));
    }
    parts.push(line(X(m), L - 44, X(m), L + 10, 'stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4'), text(X(m), L - 50, `middle ${num(m)}`, 'fill:var(--muted);font-size:18px'));
    if (ok && d > 0) {
      parts.push(line(X(x), L - 20, X(m), L - 20, `stroke:${COL.d};stroke-width:3`), line(X(m), L - 20, X(y), L - 20, `stroke:${COL.d};stroke-width:3`),
        text((X(x) + X(m)) / 2, L - 27, 'd', `fill:${COL.d};font-weight:700;font-size:18px`), text((X(m) + X(y)) / 2, L - 27, 'd', `fill:${COL.d};font-weight:700;font-size:18px`));
    }
    if (ok) parts.push(svg('circle', { cx: X(x).toFixed(1), cy: L, r: 8, style: `fill:${COL.x}` }), svg('circle', { cx: X(y).toFixed(1), cy: L, r: 8, style: `fill:${COL.y}` }));
    // the rectangle x by y and the biggest square m by m, from one corner
    const u = Math.min(26, 340 / s); const T = 140; const Lft = 60; // room for a label like 0.59 on the left
    parts.push(svg('rect', { x: Lft, y: T, width: (m * u).toFixed(1), height: (m * u).toFixed(1), class: 'd-muted', style: 'stroke-dasharray:6 5' }));
    if (ok && x > 0) {
      parts.push(svg('rect', { x: Lft, y: T, width: (y * u).toFixed(1), height: (x * u).toFixed(1), class: 'd-soft' }));
      if (exact) for (let i = 1; i < y; i += 1) parts.push(line(Lft + i * u, T, Lft + i * u, T + x * u, 'stroke:var(--tc);stroke-width:0.8;opacity:0.5'));
      if (exact) for (let j = 1; j < x; j += 1) parts.push(line(Lft, T + j * u, Lft + y * u, T + j * u, 'stroke:var(--tc);stroke-width:0.8;opacity:0.5'));
      parts.push(text(Lft + (y * u) / 2, T - 8, num(y), `fill:${COL.y};font-weight:700`), text(Lft - 8, T + (x * u) / 2 + 7, num(x), `fill:${COL.x};font-weight:700`, 'end'));
    }
    const sx = Lft + Math.max(m, ok ? y : 0) * u + 16;
    parts.push(text(sx, T + 24, `${ok ? `${num(x)} × ${num(y)} = ${p}` : `product ${p}: too big`}`, 'font-weight:700', 'start'),
      text(sx, T + 52, `biggest: ${num(m)} × ${num(m)} = ${num(m * m)}`, 'fill:var(--muted);font-size:18px', 'start'));
    pic.replaceChildren(...parts);

    pic.setAttribute('aria-label', ok ? `Two numbers with sum ${s} and product ${p}: ${num(x)} and ${num(y)}, at distance ${num(d)} from the middle ${num(m)}.`
      : `No two numbers have sum ${s} and product ${p}: the biggest product with sum ${s} is ${num(m * m)}.`);
    formula.textContent = `(${num(m)} − d)(${num(m)} + d) = ${num(m * m)} − d² = ${p}` + (ok ? `, so d² = ${num(d2)} and d = ${exact ? num(d) : `√${num(d2)} ≈ ${num(d)}`}` : '');
    note.textContent = !ok ? `No numbers work: d² would be ${num(d2)}, and no square is negative. With sum ${s}, the biggest product is ${num(m)} × ${num(m)} = ${num(m * m)}, when both numbers are equal.`
      : `The numbers are ${num(x)} and ${num(y)}${exact ? '' : ' (rounded)'}. Check: ${num(x)} + ${num(y)} = ${s}, and the area of the rectangle is the product, ${p}.`;
  }
  draw();
}
