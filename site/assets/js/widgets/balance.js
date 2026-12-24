// Balance: an equation as a scale. Bags hold the unknown x; small blocks weigh 1.
// Do the same on both sides and the scale stays level; do it on one side only and it tips.
// Markup: <div data-widget="balance" data-a="3" data-b="4" data-c="19"></div>   (a·x + b = c, with a whole-number x)
export default function mount(el, { h, svg }) {
  const A = Math.min(4, Math.max(1, Number(el.dataset.a || 3)));
  const B = Math.min(20, Math.max(0, Number(el.dataset.b || 4)));
  const C = Math.min(40, Math.max(B + A, Number(el.dataset.c || 19)));
  const X = (C - B) / A; // the hidden value of one bag
  let s = { a: A, b: B, c: C };
  let history = [];

  const pic = svg('svg', { viewBox: '0 0 640 206', role: 'img', 'aria-label': 'A balance scale: bags marked x and small blocks of 1 on the left, blocks of 1 on the right' });
  const eq = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  const btn = (label, fn, primary) => { const b = h('button', { type: 'button', class: `btn btn--small${primary ? ' btn--primary' : ''}` }, label); b.addEventListener('click', fn); return b; };
  const move = (next, msg) => { history.push(s); s = next; draw(msg); };
  const both1 = btn('− 1 from both sides', () => move({ ...s, b: s.b - 1, c: s.c - 1 }), true);
  const bothAll = btn('− all loose blocks from both sides', () => move({ ...s, b: 0, c: s.c - s.b }));
  const split = btn('Split both sides into equal parts', () => move({ a: 1, b: 0, c: s.c / s.a }));
  const leftOnly = btn('− 1 from the left only', () => move({ ...s, b: s.b - 1 }));
  const undo = btn('Undo', () => { s = history.pop() || s; draw(); });
  const again = h('button', { type: 'button', class: 'btn btn--small btn--ghost' }, 'Start again');
  again.addEventListener('click', () => { s = { a: A, b: B, c: C }; history = []; draw(); });
  el.append(h('div', { class: 'figure' }, pic), eq, note,
    h('div', { class: 'row', role: 'group', 'aria-label': 'Moves' }, both1, bothAll, split, leftOnly, undo, again));

  const side = (sd) => (sd === 'L' ? s.a * X + s.b : s.c);
  const term = (a, b) => [a ? `${a === 1 ? '' : a}x` : '', a && b ? ' + ' : '', b || !a ? String(b) : ''].join('');

  function blocks(g, n, x0, x1, yTop) {
    const cols = Math.max(1, Math.floor((x1 - x0 + 2) / 18));
    for (let k = 0; k < n; k += 1) {
      const col = k % cols; const rowN = Math.floor(k / cols);
      g.append(svg('rect', { x: x0 + col * 18, y: yTop - 16 - rowN * 18, width: 16, height: 16, rx: 3, class: 'd-soft', style: '--tc:var(--muted);stroke-width:1.5' }));
    }
  }

  function draw(msg) {
    const diff = side('L') - side('R');
    const angle = Math.max(-9, Math.min(9, -diff * 3)); // the heavier side goes down
    const beam = svg('g', { transform: `rotate(${angle} 320 150)` });
    beam.append(svg('rect', { x: 70, y: 150, width: 500, height: 8, rx: 4, style: 'fill:var(--ink)' }));
    for (let k = 0; k < s.a; k += 1) {
      const x = 84 + k * 36;
      beam.append(svg('rect', { x, y: 110, width: 32, height: 40, rx: 8, class: 'd-soft', style: '--tc:var(--t-algebra)' }),
        svg('text', { x: x + 16, y: 136, 'text-anchor': 'middle', class: 'd-text', style: 'font-size:20px;font-weight:700;fill:var(--t-algebra)' }, 'x'));
    }
    blocks(beam, s.b, 84 + s.a * 36 + 6, 300, 150);
    blocks(beam, s.c, 344, 556, 150);
    pic.replaceChildren(
      svg('path', { d: 'M 320 154 L 290 200 L 350 200 Z', style: 'fill:var(--muted)' }),
      beam,
      svg('text', { x: 190, y: 22, 'text-anchor': 'middle', class: 'd-text d-text--muted', style: 'font-size:18px' }, 'left side'),
      svg('text', { x: 450, y: 22, 'text-anchor': 'middle', class: 'd-text d-text--muted', style: 'font-size:18px' }, 'right side'));

    const balanced = diff === 0;
    eq.replaceChildren(term(s.a, s.b), h('span', { style: `color:${balanced ? 'var(--ink)' : 'var(--bad)'}` }, balanced ? ' = ' : ' ≠ '), String(s.c));
    if (!balanced) note.textContent = 'The scale tips: you changed one side only. Press Undo, and do the same on both sides.';
    else if (s.a === 1 && s.b === 0) note.textContent = `Solved: x = ${s.c}. Check it in the start: ${A === 1 ? '' : `${A} × `}${s.c} + ${B} = ${A * s.c + B}. Right!`;
    else if (s.b === 0) note.textContent = `Only bags are left on the left. Split both sides into ${s.a} equal parts.`;
    else note.textContent = msg || 'Take blocks off both sides until only bags are left on the left.';
    both1.disabled = !balanced || s.b === 0 || s.c === 0;
    bothAll.disabled = !balanced || s.b === 0;
    split.disabled = !balanced || s.b !== 0 || s.a === 1;
    leftOnly.disabled = !balanced || s.b === 0;
    undo.disabled = history.length === 0;
  }
  draw();
}
