// Pythagoras: a right triangle on squared paper with a square on each side. Drag corner A or B, or use
// the sliders: the squares grow, and the two squares on the legs always add up to the square on the long side.
// Markup: <div data-widget="pythagoras" data-a="3" data-b="4" data-max="6"></div>  (legs in grid squares; max 3 to 8)
import { draggable } from '../drag.js';

const COL = { a: 'var(--t-counting)', b: 'var(--t-algebra)', c: 'var(--t-geometry)' };
const BASIC = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]; // whole-number triangles worth knowing
const W = 640; const PAD = 14;

export default function mount(el, { h, svg }) {
  const max = Math.min(8, Math.max(3, Math.round(Number(el.dataset.max) || 6)));
  const clamp = (v) => Math.min(max, Math.max(1, Math.round(v)));
  const st = { a: clamp(Number(el.dataset.a) || 3), b: clamp(Number(el.dataset.b) || 4) };
  const U = Math.floor(460 / (3 * max)); // one grid square
  const ox = Math.round((W - 3 * max * U) / 2 + max * U); const oy = PAD + 2 * max * U; // the right angle, O
  const H = oy + max * U + PAD;
  const pt = (x, y) => `${ox + x * U},${oy - y * U}`; // grid point (x to the right, y up) to picture point
  const poly = (...ps) => ps.map(([x, y]) => pt(x, y)).join(' ');

  const pic = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group' });
  const grid = svg('g', { style: 'stroke:var(--line);stroke-width:1' });
  for (let k = -max; k <= 2 * max; k += 1) {
    grid.append(svg('line', { x1: ox + k * U, y1: PAD, x2: ox + k * U, y2: H - PAD }),
      svg('line', { x1: ox - max * U, y1: oy - k * U, x2: ox + 2 * max * U, y2: oy - k * U }));
  }
  const sq = { a: null, b: null, c: null }; const lab = { a: null, b: null, c: null };
  for (const k of ['a', 'b', 'c']) {
    sq[k] = svg('polygon', { class: 'd-soft', style: `--tc:${COL[k]};stroke-width:2` });
    lab[k] = svg('text', { class: 'd-text', 'text-anchor': 'middle', style: `fill:${COL[k]};font-weight:700` });
  }
  const tri = svg('polygon', { class: 'd-line', style: 'stroke-width:3;fill:var(--surface)' });
  const mark = svg('path', { class: 'd-line', style: 'stroke-width:1.5', d: `M ${ox + 12} ${oy} V ${oy - 12} H ${ox}` });
  // The touch areas (r = 32) lie a little outward, so that with legs of 1 and 1 each finger still finds its own corner.
  const handle = (k) => svg('g', {}, svg('circle', { r: '32', cx: k === 'a' ? 10 : 0, cy: k === 'b' ? -10 : 0, style: 'fill:transparent' }), svg('circle', { r: '15', class: 'drag-ring' }),
    svg('circle', { r: '9', class: 'drag-dot', style: `fill:${COL[k]}` }));
  const hA = handle('a'); const hB = handle('b');
  pic.append(grid, sq.a, sq.b, sq.c, tri, mark, lab.a, lab.b, lab.c, hA, hB);

  const range = (k, label) => {
    const out = h('output', {}, String(st[k]));
    const input = h('input', { type: 'range', min: '1', max: String(max), step: '1', value: String(st[k]), 'aria-label': label });
    input.addEventListener('input', () => { st[k] = Number(input.value); draw(); });
    return { out, input, node: h('label', { class: 'tree-counter__control', style: `border-left:4px solid ${COL[k]}` }, h('span', {}, `${label}: `), out, input) };
  };
  const rA = range('a', 'Leg a'); const rB = range('b', 'Leg b');
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, rA.node, rB.node), h('div', { class: 'figure' }, pic), formula, note);

  draggable(pic, hA, { label: 'Corner A, the end of leg a', step: U, get: () => [ox + st.a * U, oy], set: (x) => { st.a = clamp((x - ox) / U); draw(); } });
  draggable(pic, hB, { label: 'Corner B, the end of leg b', step: U, get: () => [ox, oy - st.b * U], set: (x, y) => { st.b = clamp((oy - y) / U); draw(); } });

  const put = (node, x, y, text, side) => {
    node.setAttribute('x', ox + x * U); node.setAttribute('y', oy - y * U + 7);
    node.style.fontSize = side >= 2 ? '20px' : '18px';
    node.textContent = text;
  };

  function draw() {
    const { a, b } = st; const c2 = a * a + b * b; const c = Math.sqrt(c2); const whole = Number.isInteger(c);
    rA.input.value = String(a); rA.out.textContent = String(a); rB.input.value = String(b); rB.out.textContent = String(b);
    sq.a.setAttribute('points', poly([0, 0], [a, 0], [a, -a], [0, -a]));
    sq.b.setAttribute('points', poly([0, 0], [0, b], [-b, b], [-b, 0]));
    sq.c.setAttribute('points', poly([a, 0], [0, b], [b, a + b], [a + b, a]));
    tri.setAttribute('points', poly([0, 0], [a, 0], [0, b]));
    put(lab.a, a / 2, a === 1 ? -1.6 : -a / 2, String(a * a), a); // a square of side 1 is too small for its label: put it beside
    put(lab.b, b === 1 ? -1.5 : -b / 2, b / 2, String(b * b), b);
    put(lab.c, (a + b) / 2, (a + b) / 2, String(c2), c);
    hA.setAttribute('transform', `translate(${ox + a * U} ${oy})`);
    hB.setAttribute('transform', `translate(${ox} ${oy - b * U})`);
    pic.setAttribute('aria-label', `A right triangle with legs ${a} and ${b} on squared paper. The squares on its sides hold ${a * a}, ${b * b} and ${c2} small squares.`);

    const col = (k, t) => h('span', { style: `color:${COL[k]}` }, t);
    formula.replaceChildren(col('a', `${a}²`), ' + ', col('b', `${b}²`), ' = ', col('a', String(a * a)), ' + ', col('b', String(b * b)), ' = ', col('c', String(c2)));
    const [p, q] = a <= b ? [a, b] : [b, a];
    const base = BASIC.find(([x, y]) => p % x === 0 && q % y === 0 && p / x === q / y);
    if (whole && base && p / base[0] > 1) note.textContent = `So c = ${c}, a whole number. The triangle ${p}, ${q}, ${c} is ${base.join(', ')} times ${p / base[0]}.`;
    else if (whole) note.textContent = `So c = ${c}, because ${c} × ${c} = ${c2}. A whole-number triangle: remember ${p}, ${q}, ${c}.`;
    else note.textContent = `So c = √${c2}, about ${c.toFixed(2)}: not a whole number. Which legs give a whole number?${max >= 4 ? ' Try 3 and 4.' : ''}`;
  }
  draw();
}
