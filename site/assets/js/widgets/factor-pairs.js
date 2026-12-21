// Factor pairs: every rectangle with whole sides and area N, drawn from the same corner on squared paper.
// Their far corners all lie on one curve, and they come in mirror pairs around the square (a × b and b × a).
// Below the picture, every pair as a chip: the number of pairs is the number of divisors of N (lesson N2).
// Markup: <div data-widget="factor-pairs" data-n="12" data-max="36"></div>   (n: 1 to max; max: up to 60)
export default function mount(el, { h, svg }) {
  const max = Math.min(60, Math.max(4, Number(el.dataset.max) || 36));
  let n = Math.min(max, Math.max(1, Math.round(Number(el.dataset.n)) || 12));
  const out = h('output', {});
  const input = h('input', { type: 'range', min: '1', max: String(max), step: '1', value: String(n), 'aria-label': 'Area N' });
  input.addEventListener('input', () => { n = Number(input.value); draw(); });
  const pic = svg('svg', { viewBox: '0 0 640 360', role: 'img' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const chips = h('div', { class: 'chips', 'aria-label': 'All factor pairs' });
  const note = h('p', { class: 'small muted', style: 'margin-top:var(--s2)', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, h('label', { class: 'tree-counter__control' }, h('span', {}, 'Area N: '), out, input)),
    h('div', { class: 'figure' }, pic), formula, chips, note);

  function draw() {
    out.textContent = String(n);
    const pairs = []; for (let a = 1; a <= n; a += 1) if (n % a === 0) pairs.push([a, n / a]);
    const u = 300 / n; const X0 = 170; const Y0 = 330; // the shared corner, bottom left
    const X = (a) => X0 + a * u; const Y = (b) => Y0 - b * u;
    const parts = [];
    if (u >= 9) { // the grid, when the squares are big enough to see
      for (let i = 1; i <= n; i += 1) {
        parts.push(svg('line', { x1: X(i), y1: Y0, x2: X(i), y2: Y(n), style: 'stroke:var(--line);stroke-width:1' }),
          svg('line', { x1: X0, y1: Y(i), x2: X(n), y2: Y(i), style: 'stroke:var(--line);stroke-width:1' }));
      }
    }
    const curve = []; for (let a = 1; a <= n; a += n / 120) curve.push(`${X(a).toFixed(1)},${Y(n / a).toFixed(1)}`);
    parts.push(svg('polyline', { points: curve.join(' '), class: 'd-line', style: 'stroke:var(--muted);stroke-width:1.5;stroke-dasharray:6 5' }));
    pairs.forEach(([a, b]) => parts.push(svg('rect', { x: X0, y: Y(b), width: a * u, height: b * u, class: 'd-soft',
      style: `--tc:var(--t-number);fill:color-mix(in srgb, var(--t-number) ${a === b ? 22 : 7}%, transparent);stroke-width:${a === b ? 3 : 1.5}` })));
    parts.push(svg('line', { x1: X0, y1: Y0, x2: X(n) + 8, y2: Y0, class: 'd-line' }), svg('line', { x1: X0, y1: Y0, x2: X0, y2: Y(n) - 8, class: 'd-line' }),
      svg('line', { x1: X0, y1: Y0, x2: X(Math.sqrt(n)) + 30, y2: Y(Math.sqrt(n)) - 30, class: 'd-line', style: 'stroke:var(--t-algebra);stroke-width:1.5;stroke-dasharray:3 5' }));
    pairs.forEach(([a, b]) => parts.push(svg('circle', { cx: X(a), cy: Y(b), r: 6, style: 'fill:var(--t-number)' })));
    parts.push(svg('text', { x: X(n), y: Y0 + 24, 'text-anchor': 'middle', class: 'd-text d-text--muted', style: 'font-size:16px' }, `${n}`),
      svg('text', { x: X0 - 10, y: Y(n) + 6, 'text-anchor': 'end', class: 'd-text d-text--muted', style: 'font-size:16px' }, `${n}`),
      svg('text', { x: X0 - 10, y: Y0 + 6, 'text-anchor': 'end', class: 'd-text d-text--muted', style: 'font-size:16px' }, '0'));
    pic.replaceChildren(...parts);
    pic.setAttribute('aria-label', `All rectangles with area ${n}, drawn from one corner: ${pairs.map(([a, b]) => `${a} by ${b}`).join(', ')}.`);
    const shapes = pairs.filter(([a, b]) => a <= b);
    formula.textContent = `${n} = ${shapes.map(([a, b]) => `${a}\u00a0×\u00a0${b}`).join(' = ')}`; // a pair never splits over two lines
    chips.replaceChildren(...pairs.map(([a, b]) => h('span', { class: `tag ${a === b ? 'tag--accent' : 'tag--plain'}` }, `${a} × ${b}`)));
    const sq = shapes.some(([a, b]) => a === b);
    note.textContent = `${pairs.length} pair${pairs.length === 1 ? '' : 's'} in order, so ${n} has ${pairs.length} divisor${pairs.length === 1 ? '' : 's'}. As shapes: ${shapes.length}. `
      + (sq ? `${Math.sqrt(n)} × ${Math.sqrt(n)} is a square: it is its own mirror, so the count is odd.` : 'Each pair has a mirror twin on the other side of the dotted line.')
      + ` List them from 1 up to the square root of ${n}: after it, they repeat in reverse.`;
  }
  draw();
}
