// Scale figure: a right triangle and a scaled copy that share the right-angle corner. Slide the scale factor k:
// every length is multiplied by k, the area by k × k. For a whole k, the big triangle is cut into k² copies of the small one.
// Markup: <div data-widget="scale-figure" data-w="4" data-h="3" data-k="2" data-max="3"></div>  (legs in grid squares; k goes from 1 to max in steps of 0.5)
import { slice } from '../drag.js';

const COL = { w: 'var(--t-algebra)', h: 'var(--t-counting)', c: 'var(--t-geometry)', top: 'var(--t-number)', right: 'var(--t-logic)' };
const fmt = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(2).replace(/0+$/, '').replace(/\.$/, ''));

export default function mount(el, { h, svg }) {
  const num = (v, d, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v) || d)));
  const w = num(el.dataset.w, 4, 1, 6); const ht = num(el.dataset.h, 3, 1, 6); const max = num(el.dataset.max, 3, 2, 4);
  let k = Math.min(max, Math.max(1, Math.round((Number(el.dataset.k) || 2) * 2) / 2));
  const c = Math.hypot(w, ht); const area = (w * ht) / 2;
  const U = Math.floor(Math.min(540 / (w * max), 330 / (ht * max))); // one grid square
  const x0 = Math.round((640 - w * max * U) / 2) + 10; const y0 = ht * max * U + 26; const H = y0 + 40;
  const P = (x, y) => [x0 + x * U, y0 - y * U]; // grid point (x right, y up) to picture point
  const pts = (...ps) => ps.map((p) => P(...p).join(',')).join(' ');

  const pic = svg('svg', { viewBox: `0 0 640 ${H}`, role: 'img' });
  const grid = svg('g', { style: 'stroke:var(--line);stroke-width:1' });
  for (let i = 0; i <= w * max; i += 1) grid.append(svg('line', { x1: x0 + i * U, y1: y0 - ht * max * U, x2: x0 + i * U, y2: y0 }));
  for (let j = 0; j <= ht * max; j += 1) grid.append(svg('line', { x1: x0, y1: y0 - j * U, x2: x0 + w * max * U, y2: y0 - j * U }));
  const big = svg('polygon', { class: 'd-soft', style: 'stroke-width:2.5' });
  const cuts = svg('g', { style: 'stroke:var(--t-geometry);stroke-width:1.5;stroke-dasharray:5 4' });
  const small = svg('polygon', { class: 'd-soft', style: 'fill:color-mix(in srgb, var(--t-geometry) 38%, transparent);stroke-width:2.5' });
  const marks = svg('g', {}); const flip = svg('g', { style: 'fill:color-mix(in srgb, var(--t-geometry) 16%, transparent)' }); // copies turned upside down
  const lab = (col, anchor = 'middle') => svg('text', { class: 'd-text', 'text-anchor': anchor, style: `fill:${col};font-weight:700;font-size:18px` });
  const L = { w: lab(COL.w), h: lab(COL.h, 'end'), c: lab(COL.c, 'start'), sw: lab(COL.w), sh: lab(COL.h, 'start'), sc: lab(COL.c, 'end') };
  pic.append(grid, big, flip, cuts, small, marks, ...Object.values(L));

  const out = h('output', {}, fmt(k));
  const input = h('input', { type: 'range', min: '1', max: String(max), step: '0.5', value: String(k), 'aria-label': 'Scale factor k' });
  input.addEventListener('input', () => { k = Number(input.value); draw(); });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, h('label', { class: 'tree-counter__control' }, h('span', {}, 'Scale factor k: '), out, input)),
    h('div', { class: 'figure' }, pic), formula, note);

  const put = (node, [x, y], text) => { node.setAttribute('x', x.toFixed(1)); node.setAttribute('y', y.toFixed(1)); node.textContent = text; };
  const tilt = Math.atan2(ht, w) * (180 / Math.PI); // the angle at the right-hand corner
  function angles(s) {
    const [tx, ty] = P(0, ht * s); const [rx, ry] = P(w * s, 0); const r = Math.min(22, 7 * U * s / 10);
    marks.append(svg('path', { d: slice(tx, ty, r, -90, -90 + (90 - tilt)), style: `fill:${COL.top}` }),
      svg('path', { d: slice(rx, ry, r, 180 - tilt, 180), style: `fill:${COL.right}` }));
  }

  function draw() {
    out.textContent = fmt(k); input.value = String(k);
    const whole = Number.isInteger(k);
    big.setAttribute('points', pts([0, 0], [w * k, 0], [0, ht * k]));
    small.setAttribute('points', pts([0, 0], [w, 0], [0, ht]));
    small.toggleAttribute('hidden', k === 1);
    cuts.replaceChildren(); flip.replaceChildren(); marks.replaceChildren();
    if (whole) {
      for (let t = 1; t < k; t += 1) {
        const seg = (a, b) => svg('line', { x1: P(...a)[0], y1: P(...a)[1], x2: P(...b)[0], y2: P(...b)[1] });
        cuts.append(seg([w * t, 0], [0, ht * t]), seg([0, ht * t], [w * (k - t), ht * t]), seg([w * t, 0], [w * t, ht * (k - t)]));
      }
      for (let j = 0; j < k - 1; j += 1) { // shade every copy that is turned upside down, so the copies are easy to count
        for (let i = 0; i < k - 1 - j; i += 1) flip.append(svg('polygon', { points: pts([w * (i + 1), ht * j], [w * i, ht * (j + 1)], [w * (i + 1), ht * (j + 1)]) }));
      }
    }
    angles(1); if (k > 1) angles(k);
    const nx = ht / c; const ny = w / c; // outward normal of the long side, picture y points down
    put(L.w, P((w * k) / 2, 0).map((v, q) => v + (q ? 26 : 0)), fmt(w * k));
    put(L.h, P(0, (ht * k) / 2).map((v, q) => v + (q ? 6 : -10)), fmt(ht * k));
    put(L.c, P((w * k) / 2, (ht * k) / 2).map((v, q) => v + (q ? -ny * 14 + 4 : nx * 14)), Number.isInteger(c) ? fmt(c * k) : '');
    const inner = k > 1;
    for (const n of [L.sw, L.sh, L.sc]) n.toggleAttribute('hidden', !inner);
    if (inner) {
      put(L.sw, P(w / 2, 0).map((v, q) => v + (q ? -10 : 0)), fmt(w));
      put(L.sh, P(0, ht / 2).map((v, q) => v + (q ? 6 : 8)), fmt(ht));
      put(L.sc, P(w / 2, ht / 2).map((v, q) => v + (q ? ny * 10 + 12 : -nx * 10)), Number.isInteger(c) ? fmt(c) : '');
    }
    const sides = [w, ht, c].filter(Number.isInteger);
    pic.setAttribute('aria-label', `A right triangle with legs ${w} and ${ht}, and a copy scaled by ${fmt(k)} with legs ${fmt(w * k)} and ${fmt(ht * k)}. They share the right-angle corner.`);
    formula.replaceChildren(`k = ${fmt(k)}: lengths × ${fmt(k)}, area × ${fmt(k * k)}`);
    const grow = `Sides ${sides.join(', ')} become ${sides.map((s) => fmt(s * k)).join(', ')}. Area ${fmt(area)} becomes ${fmt(area * k * k)}`;
    if (k === 1) note.textContent = 'k = 1 is the triangle itself. Move the slider to make a bigger copy with the same angles.';
    else if (whole) note.textContent = `${grow} = ${fmt(area)} × ${k * k}: count the ${k * k} copies.`;
    else note.textContent = `${grow} = ${fmt(area)} × ${fmt(k)} × ${fmt(k)}. The copies do not fit exactly now, but the rule still works.`;
  }
  draw();
}
