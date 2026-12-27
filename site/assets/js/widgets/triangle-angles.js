// Triangle angles: drag the top corner C. The three angles change, but they always add up to 180°.
// The right half puts the three corners side by side: together they fill a straight line.
// Equal angles get marks on the equal sides opposite them (isosceles).
// Markup: <div data-widget="triangle-angles" data-a="50" data-b="60"></div>  (start angles at corners A and B)
import { draggable, slice } from '../drag.js';

const COL = { A: 'var(--t-geometry)', B: 'var(--t-counting)', C: 'var(--t-algebra)' };
const RAD = Math.PI / 180;
const AX = 70; const BX = 330; const Y0 = 262; // the bottom side runs from A to B (short enough for 60-60-60)
const FLAT = 40; const LOW = 104; // C stays at least 40 above AB. Under 104, the numbers do not fit inside: they go next to the letters
const FX = 520; const FY = 236; const FR = 82; // the fan of the three corners (room on the right for the label of a thin slice)

export default function mount(el, { h, svg }) {
  const start = (v, d) => Math.min(150, Math.max(10, Math.round(Number(v) || d)));
  let A = start(el.dataset.a, 50); let B = start(el.dataset.b, 60);
  if (A + B > 170) B = 170 - A;

  // Where corner C sits for angles A and B at the bottom corners.
  const corner = (a, b) => {
    const ac = ((BX - AX) * Math.sin(b * RAD)) / Math.sin((a + b) * RAD);
    return [AX + ac * Math.cos(a * RAD), Y0 - ac * Math.sin(a * RAD)];
  };
  let [cx, cy] = corner(A, B);

  const pic = svg('svg', { viewBox: '0 0 640 300', role: 'group', 'aria-label': 'A triangle with a corner you can drag, and its three corners side by side on a straight line' });
  const tri = svg('polygon', { class: 'd-line' });
  const wedge = { A: svg('path', { style: `fill:${COL.A}` }), B: svg('path', { style: `fill:${COL.B}` }), C: svg('path', { style: `fill:${COL.C}` }) };
  const fan = { A: svg('path', { style: `fill:${COL.A}` }), B: svg('path', { style: `fill:${COL.B}` }), C: svg('path', { style: `fill:${COL.C}` }) };
  const label = (k) => svg('text', { class: 'd-text', 'text-anchor': 'middle', style: `fill:${COL[k]};font-size:18px;font-weight:700` });
  const inLabel = { A: label('A'), B: label('B'), C: label('C') };
  const fanLabel = { A: label('A'), B: label('B'), C: label('C') };
  const name = (t) => svg('text', { class: 'd-text d-text--muted', 'text-anchor': 'middle', style: 'font-size:17px' }, t);
  const nameC = name('C');
  const ticks = [0, 1, 2].map(() => svg('line', { class: 'd-line', style: 'stroke-width:2.5' }));
  const handle = svg('g', {},
    svg('circle', { r: '40', style: 'fill:transparent' }),
    svg('circle', { r: '15', class: 'drag-ring' }),
    svg('circle', { r: '9', class: 'drag-dot', style: `fill:${COL.C}` }));
  const t = (x, y, txt) => { const n = name(txt); n.setAttribute('x', x); n.setAttribute('y', y); return n; };

  pic.append(
    wedge.A, wedge.B, wedge.C, tri, ...ticks, inLabel.A, inLabel.B, inLabel.C,
    t(AX - 4, Y0 + 24, 'A'), t(BX + 4, Y0 + 24, 'B'), nameC,
    svg('line', { x1: FX - 104, y1: FY, x2: FX + 104, y2: FY, class: 'd-line' }),
    fan.A, fan.C, fan.B, fanLabel.A, fanLabel.B, fanLabel.C,
    t(FX, 116, 'The 3 corners, side by side'), t(FX, FY + 26, 'a straight line: 180°'),
    handle);

  const sum = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted' });
  el.append(h('div', { class: 'figure' }, pic), sum, note);

  draggable(pic, handle, {
    label: 'Corner C',
    get: () => [cx, cy],
    set: (x, y) => {
      x = Math.min(384, Math.max(16, x)); y = Math.min(Y0 - FLAT, Math.max(28, y));
      const a = Math.round(Math.atan2(Y0 - y, x - AX) / RAD);
      const b = Math.round(Math.atan2(Y0 - y, BX - x) / RAD);
      if (a < 5 || b < 5 || a + b > 175) return;
      const [nx, ny] = corner(a, b);
      if (nx < 6 || nx > 392 || ny < 16 || ny > Y0 - FLAT + 4) return;
      A = a; B = b; cx = nx; cy = ny;
      draw();
    },
  });

  function place(node, x, y) { node.setAttribute('x', x.toFixed(1)); node.setAttribute('y', y.toFixed(1)); }
  function tick(line, p, q) {
    const mx = (p[0] + q[0]) / 2; const my = (p[1] + q[1]) / 2;
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const nx = (-(q[1] - p[1]) / len) * 8; const ny = ((q[0] - p[0]) / len) * 8;
    Object.entries({ x1: mx - nx, y1: my - ny, x2: mx + nx, y2: my + ny }).forEach(([k, v]) => line.setAttribute(k, v.toFixed(1)));
    line.toggleAttribute('hidden', false);
  }

  function draw() {
    const C = 180 - A - B;
    const pA = [AX, Y0]; const pB = [BX, Y0]; const pC = [cx, cy];
    tri.setAttribute('points', `${AX},${Y0} ${BX},${Y0} ${cx.toFixed(1)},${cy.toFixed(1)}`);
    const cFrom = Math.atan2(cy - Y0, AX - cx) / RAD; // direction from C to A
    const arcs = { A: [0, A], B: [180 - B, 180], C: [cFrom, cFrom + C] };
    const outside = Y0 - cy < LOW && { A: [AX + 32, Y0 + 24], B: [BX - 32, Y0 + 24], C: [cx + (cx > 300 ? -36 : 36), cy - 16] };
    for (const [k, [p, v]] of Object.entries({ A: [pA, A], B: [pB, B], C: [pC, C] })) {
      const [a1, a2] = arcs[k];
      wedge[k].setAttribute('d', slice(p[0], p[1], 30, a1, a2));
      const mid = ((a1 + a2) / 2) * RAD; const r = Math.min(110, Math.max(50, 14 / Math.sin((v / 2) * RAD))); // a narrow angle puts its label further in
      if (outside) place(inLabel[k], ...outside[k]); else place(inLabel[k], p[0] + r * Math.cos(mid), p[1] - r * Math.sin(mid) + 6);
      inLabel[k].textContent = `${v}°`;
    }
    // The fan: B on the right, C in the middle, A on the left, as in the triangle.
    const parts = { B: [0, B], C: [B, B + C], A: [B + C, 180] };
    for (const [k, [a1, a2]] of Object.entries(parts)) {
      fan[k].setAttribute('d', slice(FX, FY, FR, a1, a2));
      const inside = a2 - a1 >= 22; // a thin slice gets its label outside, in its own colour
      const mid = ((a1 + a2) / 2) * RAD; const r = inside ? FR * 0.64 : FR + 20;
      place(fanLabel[k], FX + r * Math.cos(mid), Math.min(FY - 8, FY - r * Math.sin(mid) + 6)); // above the line
      fanLabel[k].style.fill = inside ? 'var(--surface)' : COL[k];
      fanLabel[k].textContent = `${a2 - a1}°`;
    }
    if (cy > 40) place(nameC, cx, cy - 16); else place(nameC, cx + 20, cy + 5); // keep the letter inside the picture
    handle.setAttribute('transform', `translate(${cx.toFixed(1)} ${cy.toFixed(1)})`);

    // Equal angles sit opposite equal sides: mark those sides.
    ticks.forEach((l) => l.toggleAttribute('hidden', true));
    const sides = [];
    if (A === B) sides.push([pA, pC], [pB, pC]);
    if (A === C) sides.push([pB, pC], [pA, pB]);
    if (B === C) sides.push([pA, pC], [pA, pB]);
    const seen = new Set();
    sides.filter(([p, q]) => { const key = `${p}|${q}`; if (seen.has(key)) return false; seen.add(key); return true; })
      .forEach(([p, q], i) => tick(ticks[i], p, q));

    sum.replaceChildren(
      h('span', { style: `color:${COL.A}` }, `${A}°`), ' + ', h('span', { style: `color:${COL.B}` }, `${B}°`), ' + ',
      h('span', { style: `color:${COL.C}` }, `${C}°`), ' = 180°');
    if (A === 60 && B === 60) note.textContent = 'All three angles are 60°. So all three sides are equal too.';
    else if (A === B || A === C || B === C) note.textContent = 'Two angles are equal. So the two sides opposite them are equal too (see the marks).';
    else if (A === 90 || B === 90 || C === 90) note.textContent = 'One angle is 90°: a right angle. The other two add up to 90°.';
    else note.textContent = 'Drag corner C (or focus it and use the arrow keys). Can you make two angles equal?';
  }
  draw();
}
