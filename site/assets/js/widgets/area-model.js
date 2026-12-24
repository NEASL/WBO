// Area model: two identities as areas on squared paper. Two modes (chips):
// "Square of a sum": a square of side a + b cut into a², a × b, a × b and b², so (a + b)² = a² + 2ab + b².
// "Difference of squares": an a × a square without its b × b corner. "Move the strip" turns the L-shape into
// an (a + b) × (a − b) rectangle, so a² − b² = (a − b)(a + b).
// Markup: <div data-widget="area-model" data-a="7" data-b="3"></div>   (a: 2 to 12, b: 1 to 6; data-mode="diff" starts with the difference)
const BLUE = 'var(--t-counting)'; const ORANGE = 'var(--t-algebra)'; const GREEN = 'var(--t-geometry)';
const num = (v, lo, hi, d) => (v === undefined || v === '' || !Number.isFinite(Number(v)) ? d : Math.min(hi, Math.max(lo, Math.round(Number(v)))));

export default function mount(el, { h, svg }) {
  const st = { a: num(el.dataset.a, 2, 12, 7), b: num(el.dataset.b, 1, 6, 3), diff: el.dataset.mode === 'diff', moved: false };
  const range = (label, key, lo, hi) => {
    const out = h('output', {});
    const input = h('input', { type: 'range', min: String(lo), max: String(hi), step: '1', value: String(st[key]), 'aria-label': label });
    input.addEventListener('input', () => { st[key] = Number(input.value); draw(); });
    return { out, input, node: h('label', { class: 'tree-counter__control' }, h('span', {}, `${label}: `), out, input) };
  };
  const ra = range('a', 'a', 2, 12); const rb = range('b', 'b', 1, 6);
  const modes = [['Square of a sum', false], ['Difference of squares', true]].map(([label, diff]) => {
    const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, label);
    b.addEventListener('click', () => { st.diff = diff; st.moved = false; draw(); });
    return { b, diff };
  });
  const move = h('button', { type: 'button', class: 'btn btn--small', 'aria-pressed': 'false' }, 'Move the strip');
  move.addEventListener('click', () => { st.moved = !st.moved; draw(); });
  const pic = svg('svg', { viewBox: '0 0 640 380', role: 'img' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, ra.node, rb.node),
    h('div', { class: 'row' }, h('div', { class: 'chips', role: 'group', 'aria-label': 'Which identity' }, ...modes.map((m) => m.b)), move),
    h('div', { class: 'figure' }, pic), formula, note);

  function draw() {
    if (st.diff) st.b = Math.min(st.b, st.a - 1);
    const { a, b, diff, moved } = st;
    ra.out.textContent = String(a); rb.out.textContent = String(b); rb.input.max = String(diff ? Math.min(6, a - 1) : 6); rb.input.value = String(b);
    modes.forEach((m) => m.b.setAttribute('aria-pressed', String(m.diff === diff)));
    move.hidden = !diff; move.setAttribute('aria-pressed', String(moved)); move.textContent = moved ? 'Put it back' : 'Move the strip';
    const W = a + b; const H = diff ? a : a + b; // the most room the pictures of this mode need, in squares
    const u = Math.min(60, (diff ? 512 : 540) / W, 300 / H); const y0 = 44;
    const x0 = Math.max(diff ? 108 : 0, (640 - W * u) / 2); // room for "a − b = 6" on the left
    const parts = [];
    const piece = (x, y, w, hh, col, text) => { // a rectangle of w × hh squares at square (x, y), with its grid
      const X = x0 + x * u; const Y = y0 + y * u;
      for (let i = 1; i < w; i += 1) parts.push(svg('line', { x1: X + i * u, y1: Y, x2: X + i * u, y2: Y + hh * u, style: `stroke:${col};stroke-opacity:0.35;stroke-width:1` }));
      for (let j = 1; j < hh; j += 1) parts.push(svg('line', { x1: X, y1: Y + j * u, x2: X + w * u, y2: Y + j * u, style: `stroke:${col};stroke-opacity:0.35;stroke-width:1` }));
      parts.push(svg('rect', { x: X, y: Y, width: w * u, height: hh * u, class: 'd-soft', style: `--tc:${col}` }));
      if (text && w * u >= 60 && hh * u >= 30) parts.push(svg('text', { x: X + (w * u) / 2, y: Y + (hh * u) / 2 + 7, 'text-anchor': 'middle', class: 'd-text', style: `font-size:19px;font-weight:700;fill:${col}` }, text));
    };
    const side = (x1, x2, text, col) => parts.push(svg('text', { x: x0 + ((x1 + x2) / 2) * u, y: y0 - 12, 'text-anchor': 'middle', class: 'd-text', style: `font-size:20px;font-weight:700;fill:${col}` }, text));
    const left = (y1, y2, text, col) => parts.push(svg('text', { x: x0 - 10, y: y0 + ((y1 + y2) / 2) * u + 7, 'text-anchor': 'end', class: 'd-text', style: `font-size:20px;font-weight:700;fill:${col}` }, text));
    if (!diff) {
      piece(0, 0, a, a, BLUE, `${a * a}`); piece(a, 0, b, a, ORANGE, `${a * b}`); piece(0, a, a, b, ORANGE, `${a * b}`); piece(a, a, b, b, GREEN, `${b * b}`);
      side(0, a, `a = ${a}`, BLUE); side(a, a + b, `b = ${b}`, GREEN); left(0, a, `${a}`, BLUE); left(a, a + b, `${b}`, GREEN);
      formula.textContent = `(${a} + ${b})² = ${a * a} + ${a * b} + ${a * b} + ${b * b} = ${(a + b) ** 2}`;
      note.textContent = `The square has side ${a} + ${b} = ${a + b}. It splits into a² = ${a * a}, two rectangles a × b = ${a * b}, and b² = ${b * b}. `
        + `Do not forget the two rectangles: ${a * a} + ${b * b} = ${a * a + b * b} is not ${(a + b) ** 2}.`;
    } else {
      piece(0, 0, a, a - b, BLUE, `${a} × ${a - b}`);
      if (moved) {
        piece(a, 0, b, a - b, ORANGE, `${b} × ${a - b}`);
        side(0, a + b, `a + b = ${a + b}`, 'var(--ink)'); left(0, a - b, `a − b = ${a - b}`, 'var(--ink)');
      } else {
        piece(0, a - b, a - b, b, ORANGE, `${a - b} × ${b}`);
        parts.push(svg('rect', { x: x0 + (a - b) * u, y: y0 + (a - b) * u, width: b * u, height: b * u, class: 'd-line', style: 'stroke:var(--muted);stroke-width:1.5;stroke-dasharray:5 4' }));
        if (b * u >= 44) parts.push(svg('text', { x: x0 + (a - b / 2) * u, y: y0 + (a - b / 2) * u + 6, 'text-anchor': 'middle', class: 'd-text d-text--muted', style: 'font-size:18px' }, `−${b * b}`));
        side(0, a, `a = ${a}`, 'var(--ink)'); left(a - b, a, `b = ${b}`, 'var(--muted)');
      }
      formula.textContent = `${a}² − ${b}² = ${a * a - b * b} = ${a - b} × ${a + b}`;
      note.textContent = moved
        ? `The same two pieces now make a rectangle: ${a - b} tall and ${a + b} wide. So a² − b² = (a − b) × (a + b).`
        : `The L-shape is the ${a} × ${a} square without the ${b} × ${b} corner: ${a * a} − ${b * b} = ${a * a - b * b}. Press "Move the strip".`;
    }
    pic.replaceChildren(...parts);
    pic.setAttribute('aria-label', diff
      ? `An L-shape of area ${a}² − ${b}² = ${a * a - b * b}. ${moved ? `Its strip has moved: it is now a ${a - b} by ${a + b} rectangle.` : `Its strip of ${a - b} × ${b} can move to the side.`}`
      : `A square of side ${a} + ${b}, cut into ${a * a}, ${a * b}, ${a * b} and ${b * b} squares.`);
  }
  draw();
}
