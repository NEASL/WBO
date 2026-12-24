// In-circle: a right triangle with legs a and b on squared paper, and the circle that touches all three sides.
// Its centre is r from every side, at (r, r). "Cut into 3 triangles" shows area = r × a/2 + r × b/2 + r × c/2 = r × half the perimeter.
// "Equal tangents" marks the two equal pieces from each corner, so a + b − c = 2r. Sliders set a and b.
// Markup: <div data-widget="in-circle" data-a="3" data-b="4" data-max="15"></div>   (legs 1 to max; max 6 to 20)
const num = (v) => String(+v.toFixed(2));

export default function mount(el, { h, svg }) {
  const int = (v, d) => (v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Math.round(Number(v)) : d);
  const max = Math.min(20, Math.max(6, int(el.dataset.max, 15)));
  const st = { a: Math.min(max, Math.max(1, int(el.dataset.a, 3))), b: Math.min(max, Math.max(1, int(el.dataset.b, 4))), cut: false, tan: false };
  const COL = { a: 'var(--t-counting)', b: 'var(--t-algebra)', c: 'var(--t-geometry)', r: 'var(--t-number)' };

  const range = (key, label) => {
    const out = h('output', {});
    const input = h('input', { type: 'range', min: '1', max: String(max), step: '1', 'aria-label': label });
    input.addEventListener('input', () => { st[key] = Number(input.value); draw(); });
    return { key, out, input, node: h('label', { class: 'tree-counter__control', style: `border-left:4px solid ${COL[key]}` }, h('span', {}, `${label}: `), out, input) };
  };
  const rA = range('a', 'Leg a (along the bottom)'); const rB = range('b', 'Leg b (up)');
  const chip = (text, key) => { const c = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, text); c.addEventListener('click', () => { st[key] = !st[key]; draw(); }); return c; };
  const cutChip = chip('Cut into 3 triangles', 'cut'); const tanChip = chip('Equal tangents', 'tan');
  const pic = svg('svg', { viewBox: '0 0 640 380', role: 'img' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, rA.node, rB.node), h('div', { class: 'row' }, cutChip, tanChip), h('div', { class: 'figure' }, pic), formula, note);

  const text = (x, y, s, style, anchor = 'middle') => svg('text', { x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor, class: 'd-text',
    style: `font-size:19px;font-weight:700;paint-order:stroke;stroke:var(--surface);stroke-width:5px;stroke-linejoin:round;${style}` }, s);
  const seg = (p, q, style) => svg('line', { x1: p[0].toFixed(1), y1: p[1].toFixed(1), x2: q[0].toFixed(1), y2: q[1].toFixed(1), class: 'd-line', style });
  const poly = (pts, style) => svg('polygon', { points: pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), style });

  function draw() {
    const { a, b } = st; const c = Math.hypot(a, b); const r = (a + b - c) / 2; const s = (a + b + c) / 2; const area = (a * b) / 2;
    const whole = Number.isInteger(Math.round(c * 1e9) / 1e9);
    [[rA, a], [rB, b]].forEach(([q, v]) => { q.input.value = String(v); q.out.textContent = String(v); });
    cutChip.setAttribute('aria-pressed', String(st.cut)); tanChip.setAttribute('aria-pressed', String(st.tan));
    const u = Math.min(480 / a, 320 / b, 80); const O = [70, 336]; const P = (x, y) => [O[0] + x * u, O[1] - y * u];
    const A = P(0, 0); const B = P(a, 0); const C = P(0, b); const I = P(r, r);
    const t = ((r - a) * -a + r * b) / (c * c); const F = P(a - a * t, b * t); // the touching point on the long side
    const parts = [];
    for (let i = 0; i <= a; i += 1) parts.push(seg(P(i, 0), P(i, b), 'stroke:var(--line);stroke-width:1'));
    for (let j = 0; j <= b; j += 1) parts.push(seg(P(0, j), P(a, j), 'stroke:var(--line);stroke-width:1'));
    parts.push(poly([A, B, C], 'fill:color-mix(in srgb, var(--tc) 10%, transparent);stroke:none'));
    if (st.cut) {
      parts.push(poly([I, A, B], `fill:color-mix(in srgb, ${COL.a} 28%, transparent);stroke:${COL.a};stroke-width:1.5`),
        poly([I, B, C], `fill:color-mix(in srgb, ${COL.c} 28%, transparent);stroke:${COL.c};stroke-width:1.5`),
        poly([I, C, A], `fill:color-mix(in srgb, ${COL.b} 28%, transparent);stroke:${COL.b};stroke-width:1.5`));
    }
    parts.push(seg(A, B, `stroke:${COL.a};stroke-width:3`), seg(B, C, `stroke:${COL.c};stroke-width:3`), seg(C, A, `stroke:${COL.b};stroke-width:3`),
      svg('path', { d: `M ${A[0] + 14} ${A[1]} L ${A[0] + 14} ${A[1] - 14} L ${A[0]} ${A[1] - 14}`, class: 'd-line', style: 'stroke:var(--muted);stroke-width:1.5' }),
      svg('circle', { cx: I[0].toFixed(1), cy: I[1].toFixed(1), r: (r * u).toFixed(1), style: `fill:none;stroke:${COL.r};stroke-width:3` }));
    [P(r, 0), P(0, r), F].forEach((q) => parts.push(seg(I, q, `stroke:${COL.r};stroke-width:2;stroke-dasharray:5 4`), svg('circle', { cx: q[0].toFixed(1), cy: q[1].toFixed(1), r: 4.5, style: `fill:${COL.r}` })));
    parts.push(svg('circle', { cx: I[0].toFixed(1), cy: I[1].toFixed(1), r: 4.5, style: 'fill:var(--ink)' }));
    if (st.tan) { // equal pieces from each corner: r from A, a − r from B, b − r from C
      const mark = (p, q, col) => seg(p, q, `stroke:${col};stroke-width:7;opacity:0.55;stroke-linecap:butt`);
      parts.push(mark(A, P(r, 0), 'var(--muted)'), mark(A, P(0, r), 'var(--muted)'), mark(P(r, 0), B, COL.a), mark(F, B, COL.a), mark(P(0, r), C, COL.b), mark(F, C, COL.b));
    }
    const lab = (p, q, s, col, dx, dy, anchor) => parts.push(text((p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy, s, `fill:${col}`, anchor));
    lab(A, B, `a = ${a}`, COL.a, 0, 30); lab(A, C, `b = ${b}`, COL.b, -14, 6, 'end'); lab(B, C, whole ? `c = ${Math.round(c)}` : `c ≈ ${num(c)}`, COL.c, 16, -14, 'start');
    parts.push(text(A[0] - 12, A[1] + 24, 'A', 'fill:var(--ink)', 'end'), text(B[0] + 12, B[1] + 24, 'B', 'fill:var(--ink)', 'start'), text(C[0] - 12, C[1] + 6, 'C', 'fill:var(--ink)', 'end'));
    // the radius: inside the circle when it fits, else beside the triangle (to its right; above it when it is flat)
    const rText = `r = ${num(r)}`; const R = r * u; const fits = R > 30 && 14 + 10.5 * rText.length < Math.sqrt(R * R - 26 * 26);
    const at = fits ? [I[0] + 12, I[1] + 24] : a <= 2 * b ? [B[0] + 14, B[1] - 12] : [A[0] + 16, C[1] - 16];
    parts.push(text(at[0], at[1], rText, `fill:${COL.r}`, 'start'));
    pic.replaceChildren(...parts);

    pic.setAttribute('aria-label', `A right triangle with legs ${a} and ${b} and long side ${whole ? Math.round(c) : `about ${num(c)}`}. The circle inside touches all three sides; its radius is ${num(r)}.`);
    formula.textContent = `r = (a + b − c) ÷ 2 ${whole ? '=' : '≈'} (${a} + ${b} − ${whole ? Math.round(c) : num(c)}) ÷ 2 ${whole ? '=' : '≈'} ${num(r)}`;
    note.textContent = `Area = ${a} × ${b} ÷ 2 = ${num(area)}. Half the perimeter: s ${whole ? '=' : '≈'} ${num(s)}. And area = r × s: ${num(r)} × ${num(s)} ${whole ? '=' : '≈'} ${num(area)}.`
      + (st.cut ? ' The three coloured triangles all have height r.' : '') + (st.tan ? ` From corner B both pieces are ${num(a - r)}; from corner C both are ${num(b - r)}; from the square corner both are r.` : '');
  }
  draw();
}
