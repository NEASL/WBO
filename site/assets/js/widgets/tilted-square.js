// Tilted square: a square on squared paper whose side goes a squares right and b squares up.
// It sits in an upright box of side a + b; the four corner triangles (legs a and b) are grey.
// Area = box − 4 triangles = a² + b². Drag corner B or use the sliders; the corners' coordinates are listed.
// Markup: <div data-widget="tilted-square" data-a="2" data-b="1" data-max="8"></div>   (a, b ≥ 0; a + b from 1 to max; max 4 to 10)
import { draggable } from '../drag.js';

export default function mount(el, { h, svg }) {
  const int = (v, d) => (Number.isFinite(Number(v)) && v !== '' && v !== undefined ? Math.round(Number(v)) : d);
  const max = Math.min(10, Math.max(4, int(el.dataset.max, 8)));
  const st = { a: 0, b: 0 };
  const set = (a, b) => {
    st.b = Math.min(max, Math.max(0, b)); st.a = Math.min(max - st.b, Math.max(0, a));
    if (st.a + st.b === 0) st.a = 1;
  };
  set(int(el.dataset.a, 2), int(el.dataset.b, 1));
  const U = 40; const PAD = 34; const W = max * U + 2 * PAD;
  const pt = (x, y) => [PAD + x * U, PAD + (max - y) * U]; // grid point (x right, y up) to picture point
  const poly = (...ps) => ps.map((p) => pt(...p).join(',')).join(' ');
  const COL = { a: 'var(--t-counting)', b: 'var(--t-algebra)' };

  const pic = svg('svg', { viewBox: `0 0 ${W} ${W}`, role: 'group', style: `max-width:${W}px;margin:0 auto` });
  const grid = svg('g', { style: 'stroke:var(--line);stroke-width:1' });
  for (let k = 0; k <= max; k += 1) {
    grid.append(svg('line', { x1: pt(k, 0)[0], y1: pt(k, 0)[1], x2: pt(k, max)[0], y2: pt(k, max)[1] }),
      svg('line', { x1: pt(0, k)[0], y1: pt(0, k)[1], x2: pt(max, k)[0], y2: pt(max, k)[1] }));
  }
  const box = svg('polygon', { class: 'd-muted', style: 'stroke-dasharray:6 5' });
  const tris = [0, 1, 2, 3].map(() => svg('polygon', { style: 'fill:color-mix(in srgb, var(--muted) 22%, transparent);stroke:var(--muted);stroke-width:1.5' }));
  const square = svg('polygon', { class: 'd-soft', style: 'stroke-width:3' });
  const legA = svg('text', { class: 'd-text', 'text-anchor': 'middle', style: `font-size:17px;font-weight:700;fill:${COL.a}` });
  const legB = svg('text', { class: 'd-text', style: `font-size:17px;font-weight:700;fill:${COL.b}` });
  const names = ['A', 'B', 'C', 'D'].map((n) => svg('text', { class: 'd-text', 'text-anchor': 'middle', style: 'font-size:17px;font-weight:700' }, n));
  const handle = svg('g', {}, svg('circle', { r: '40', style: 'fill:transparent' }), svg('circle', { r: '15', class: 'drag-ring' }),
    svg('circle', { r: '9', class: 'drag-dot', style: 'fill:var(--tc, var(--accent))' }));
  pic.append(grid, box, ...tris, square, legA, legB, ...names, handle);

  const range = (k, label) => {
    const out = h('output', {});
    const input = h('input', { type: 'range', min: '0', max: String(max), step: '1', 'aria-label': label });
    input.addEventListener('input', () => { if (k === 'a') set(Number(input.value), st.b); else set(st.a, Number(input.value)); draw(); });
    return { out, input, node: h('label', { class: 'tree-counter__control', style: `border-left:4px solid ${COL[k]}` }, h('span', {}, `${label}: `), out, input) };
  };
  const rA = range('a', 'Right (a)'); const rB = range('b', 'Up (b)');
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, rA.node, rB.node), h('div', { class: 'figure' }, pic), formula, note);

  draggable(pic, handle, {
    label: 'Corner B', step: U,
    get: () => pt(st.a + st.b, st.b),
    set: (x, y) => { const gx = Math.round((x - PAD) / U); const gy = Math.round(max - (y - PAD) / U); set(gx - Math.max(0, gy), gy); draw(); },
  });

  const fmt = (x, y) => `(${x}, ${y})`.replace(/-/g, '−');
  function draw() {
    const { a, b } = st; const s = a + b;
    const A = [b, 0]; const B = [s, b]; const C = [a, s]; const D = [0, a];
    rA.input.value = String(a); rA.out.textContent = String(a); rB.input.value = String(b); rB.out.textContent = String(b);
    box.setAttribute('points', poly([0, 0], [s, 0], [s, s], [0, s]));
    [[[0, 0], A, D], [A, [s, 0], B], [B, [s, s], C], [C, [0, s], D]].forEach((t, i) => tris[i].setAttribute('points', poly(...t)));
    square.setAttribute('points', poly(A, B, C, D));
    const [ax, ay] = pt(b + a / 2, 0); legA.setAttribute('x', ax); legA.setAttribute('y', ay + 22); legA.textContent = a ? String(a) : '';
    const [bx, by] = pt(s, b / 2); legB.setAttribute('x', bx + 10); legB.setAttribute('y', by + 6); legB.textContent = b ? String(b) : '';
    const off = [[-12, 26], [22, -12], [0, -14], [-20, 6]]; // each name sits just outside the box: below, right, above, left
    [A, B, C, D].forEach((p, i) => { const [x, y] = pt(...p); names[i].setAttribute('x', x + off[i][0]); names[i].setAttribute('y', y + off[i][1]); });
    handle.setAttribute('transform', `translate(${pt(...B).join(' ')})`);
    const area = a * a + b * b;
    pic.setAttribute('aria-label', `A tilted square with side step ${a} right and ${b} up, in a ${s} by ${s} box. Its area is ${area} squares.`);
    formula.textContent = `${s} × ${s} − 4 × (${a} × ${b} / 2) = ${s * s} − ${2 * a * b} = ${area}`;
    note.textContent = `Check: ${a}² + ${b}² = ${a * a} + ${b * b} = ${area}. Step from A to B: ${fmt(a, b)}. A quarter turn gives ${fmt(-b, a)}, from B to C. Corners: A ${fmt(...A)}, B ${fmt(...B)}, C ${fmt(...C)}, D ${fmt(...D)}.`;
  }
  draw();
}
