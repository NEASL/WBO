// Circle angle: A and B are fixed on a circle with centre O. Drag C along the big arc (or use the slider):
// the angle at C stays half the angle at O. With 180° at O, AB is a diameter and the angle at C is 90°.
// A chip draws the radius OC: OA, OB and OC are equal, so they cut the picture into isosceles triangles.
// Markup: <div data-widget="circle-angle" data-centre="180"></div>   (the angle at O: 40 to 180, in steps of 10)
import { draggable, slice } from '../drag.js';

const CX = 320; const CY = 178; const R = 140; const RAD = Math.PI / 180;
const pt = (a) => [CX + R * Math.cos(a * RAD), CY - R * Math.sin(a * RAD)]; // maths angle: 0 = right, counter-clockwise
const dir = (p, q) => Math.atan2(p[1] - q[1], q[0] - p[0]) / RAD; // direction from p to q, in maths degrees
const toLine = (p, [a, b]) => { // distance from p to the segment ab
  const v = [b[0] - a[0], b[1] - a[1]]; const s = ((p[0] - a[0]) * v[0] + (p[1] - a[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2 || 1);
  const k = Math.min(1, Math.max(0, s)); return Math.hypot(p[0] - a[0] - k * v[0], p[1] - a[1] - k * v[1]);
};
/** The first place where a label of half-width w (and half-height 9) is free of the lines and the other labels ({ p, w }); else the best one. */
const place = (spots, w, lines, others) => {
  const flat = ([x, y]) => [(x * 9) / w, y]; // squeeze the label to a circle of radius 9
  const room = (p) => Math.min(...lines.map((l) => toLine(flat(p), l.map(flat)) - 10.5), ...others.map((o) => Math.max(Math.abs(p[0] - o.p[0]) - w - o.w, Math.abs(p[1] - o.p[1]) - 21)), R - Math.hypot(p[0] - CX, p[1] - CY) - w);
  return spots.find((p) => room(p) >= 0) || spots.reduce((a, b) => (room(b) > room(a) ? b : a));
};

export default function mount(el, { h, svg }) {
  const t0 = Math.round(Number(el.dataset.centre) / 10) * 10;
  const st = { t: Number.isFinite(t0) ? Math.min(180, Math.max(40, t0)) : 180, f: 0.3, radius: false }; // f: where C is on the big arc, 0 to 1
  const arc = () => { const lo = -90 + st.t / 2 + 8; const hi = 270 - st.t / 2 - 8; return [lo, hi]; }; // the big arc, 8° from A and B
  const cAngle = () => { const [lo, hi] = arc(); return lo + st.f * (hi - lo); };

  const range = (label, min, max, step, value, onInput) => {
    const out = h('output', {});
    const input = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(value), 'aria-label': label });
    input.addEventListener('input', () => onInput(Number(input.value)));
    return { out, input, node: h('label', { class: 'tree-counter__control' }, h('span', {}, `${label}: `), out, input) };
  };
  const rt = range('Angle at O', 40, 180, 10, st.t, (v) => { st.t = v; draw(); });
  const rc = range('Point C on the big arc', 0, 100, 1, st.f * 100, (v) => { st.f = v / 100; draw(); });
  const chip = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, 'Draw the radius OC');
  chip.addEventListener('click', () => { st.radius = !st.radius; draw(); });

  const pic = svg('svg', { viewBox: '0 0 640 350', role: 'group' });
  const layer = svg('g', {});
  const handle = svg('g', {}, svg('circle', { r: '40', style: 'fill:transparent' }), svg('circle', { r: '15', class: 'drag-ring' }),
    svg('circle', { r: '9', class: 'drag-dot', style: 'fill:var(--t-geometry)' }));
  pic.append(svg('circle', { cx: CX, cy: CY, r: R, class: 'd-line', style: 'stroke-width:2.5' }), layer, handle);
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, rt.node, rc.node), h('div', { class: 'row' }, chip),
    h('div', { class: 'figure' }, pic), formula, note);

  draggable(pic, handle, {
    label: 'Point C',
    step: 12,
    get: () => pt(cAngle()),
    set: (x, y) => {
      let a = Math.atan2(CY - y, x - CX) / RAD; if (a < -90) a += 360; // now -90 ≤ a < 270, like the big arc
      const [lo, hi] = arc();
      st.f = Math.min(1, Math.max(0, (a - lo) / (hi - lo)));
      draw();
    },
  });

  const label = (p, text, col, size = 18) => svg('text', { x: p[0].toFixed(1), y: (p[1] + size * 0.35).toFixed(1), 'text-anchor': 'middle', class: 'd-text',
    style: `font-size:${size}px;font-weight:700;fill:${col};paint-order:stroke;stroke:var(--surface);stroke-width:4px;stroke-linejoin:round` }, text); // the outline keeps a number readable on a line
  const out = (a, d) => [CX + (R + d) * Math.cos(a * RAD), CY - (R + d) * Math.sin(a * RAD)];

  function draw() {
    const { t } = st; const aA = -90 - t / 2; const aB = -90 + t / 2; const aC = cAngle();
    const A = pt(aA); const B = pt(aB); const C = pt(aC);
    rt.out.textContent = `${t}°`; rt.input.value = String(t);
    rc.out.textContent = `${Math.round(st.f * 100)}%`; rc.input.value = String(Math.round(st.f * 100));
    chip.setAttribute('aria-pressed', String(st.radius));
    // the angle at C, measured from the picture: the sweep from the ray CB to the ray CA
    const dA = dir(C, A); const dB = dir(C, B);
    let sweep = ((dA - dB) % 360 + 360) % 360; let from = dB;
    if (sweep > 180) { sweep = 360 - sweep; from = dA; }
    const angC = Math.round(sweep);
    // the labels O, r and the angle at C keep clear of the lines and of each other
    const lines = [[A, B], [A, C], [B, C], [[CX, CY], A], [[CX, CY], B], ...(st.radius ? [[[CX, CY], C]] : [])];
    const ab = R * Math.cos((t / 2) * RAD); // the line AB lies this far below O
    const pT = place([54, 48, Math.max(48, ab + 18), ab + 26].map((y) => [CX, CY + y]), 17, lines, []);
    const pO = place([[-4, -20], [-19, -9], [19, -9], [-12, -20], [12, -20], [-22, 2], [22, 2]].map(([x, y]) => [CX + x, CY + y]), 8, lines, [{ p: pT, w: 18 }]);
    const rs = st.radius ? [aA, aB, aC].map((a) => [0.55, 0.65, 0.45, 0.75].flatMap((k) => [1, -1].map((s) => [CX + k * R * Math.cos(a * RAD) + s * 14 * Math.sin(a * RAD), CY - k * R * Math.sin(a * RAD) + s * 14 * Math.cos(a * RAD)]))) : [];
    const others = [{ p: out(aA, 18), w: 8 }, { p: out(aB, 18), w: 8 }, { p: pO, w: 8 }, { p: pT, w: 18 }];
    const pr = rs.map((spots) => { const p = place(spots, 7, lines, others); others.push({ p, w: 6 }); return p; });
    const at = (deg, d) => [C[0] + d * Math.cos(deg * RAD), C[1] - d * Math.sin(deg * RAD)];
    const inside = [58, 66, 76, 88].flatMap((d) => [0, 0.2, -0.2, 0.3, -0.3].map((k) => at(from + (0.5 + k) * sweep, d))); // in the angle, else just beside it
    const beside = [54, 62, 72].flatMap((d) => [20, 27, 35].flatMap((k) => [at(from - k, d), at(from + sweep + k, d)]));
    const pC = place([...inside, ...beside], 17, lines, others);
    const parts = [
      svg('path', { d: slice(CX, CY, 34, aA, aB), style: 'fill:color-mix(in srgb, var(--t-algebra) 30%, transparent)' }),
      svg('line', { x1: CX, y1: CY, x2: A[0], y2: A[1], class: 'd-line', style: 'stroke:var(--t-algebra);stroke-dasharray:7 5' }),
      svg('line', { x1: CX, y1: CY, x2: B[0], y2: B[1], class: 'd-line', style: 'stroke:var(--t-algebra);stroke-dasharray:7 5' }),
    ];
    if (st.radius) parts.push(svg('line', { x1: CX, y1: CY, x2: C[0], y2: C[1], class: 'd-line', style: 'stroke:var(--muted);stroke-dasharray:7 5' }));
    if (t === 180) { // a right angle: draw the small square
      const u = [(A[0] - C[0]) / Math.hypot(A[0] - C[0], A[1] - C[1]), (A[1] - C[1]) / Math.hypot(A[0] - C[0], A[1] - C[1])];
      const v = [(B[0] - C[0]) / Math.hypot(B[0] - C[0], B[1] - C[1]), (B[1] - C[1]) / Math.hypot(B[0] - C[0], B[1] - C[1])];
      const q = (a, b) => `${(C[0] + 26 * a * u[0] + 26 * b * v[0]).toFixed(1)} ${(C[1] + 26 * a * u[1] + 26 * b * v[1]).toFixed(1)}`;
      parts.push(svg('path', { d: `M ${q(0, 0)} L ${q(1, 0)} L ${q(1, 1)} L ${q(0, 1)} Z`, style: 'fill:color-mix(in srgb, var(--t-geometry) 30%, transparent)' }),
        svg('path', { d: `M ${q(1, 0)} L ${q(1, 1)} L ${q(0, 1)}`, class: 'd-line', style: 'stroke:var(--t-geometry);stroke-width:1.5' }));
    } else {
      parts.push(svg('path', { d: slice(C[0], C[1], 34, from, from + sweep), style: 'fill:color-mix(in srgb, var(--t-geometry) 30%, transparent)' }));
    }
    parts.push(svg('polygon', { points: [A, B, C].map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), class: 'd-line', style: 'stroke:var(--t-geometry);stroke-width:2.5' }),
      svg('circle', { cx: CX, cy: CY, r: 4.5, style: 'fill:var(--ink)' }),
      svg('circle', { cx: A[0].toFixed(1), cy: A[1].toFixed(1), r: 5, style: 'fill:var(--ink)' }),
      svg('circle', { cx: B[0].toFixed(1), cy: B[1].toFixed(1), r: 5, style: 'fill:var(--ink)' }),
      label(pO, 'O', 'var(--ink)'), label(out(aA, 18), 'A', 'var(--ink)'), label(out(aB, 18), 'B', 'var(--ink)'), label(out(aC, 26), 'C', 'var(--t-geometry)'),
      label(pT, `${t}°`, 'var(--t-algebra)'),
      label(pC, `${angC}°`, 'var(--t-geometry)'));
    pr.forEach((p) => parts.push(label(p, 'r', 'var(--muted)')));
    layer.replaceChildren(...parts);
    handle.setAttribute('transform', `translate(${C[0].toFixed(1)} ${C[1].toFixed(1)})`);
    pic.setAttribute('aria-label', `A circle with centre O. A and B are on the circle, and the angle AOB is ${t} degrees. C is on the big arc. The angle ACB is ${angC} degrees.`);
    formula.replaceChildren(h('span', { style: 'color:var(--t-geometry)' }, `Angle at C: ${angC}°`), ' = ', h('span', { style: 'color:var(--t-algebra)' }, `${t}°`), ' ÷ 2');
    note.textContent = (t === 180 ? 'AB is a diameter: the angle at O is a straight line, 180°. So the angle at C is always 90°. Drag C and watch the square corner stay.'
      : `Drag C along the big arc. The triangle changes, but the angle at C stays ${t / 2}°: half of ${t}°.`)
      + (st.radius ? ' OA, OB and OC are all radii, so they are equal: the triangles they make are isosceles.' : '');
  }
  draw();
}
