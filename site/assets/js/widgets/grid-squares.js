// Grid squares: how many squares of every size are on an n × n board? Pick a size k: one k × k square is drawn,
// and a dot marks every place for its top-left corner: (n − k + 1)² places. "Move it" walks the square over the dots.
// The line below adds up all sizes: n² + (n − 1)² + … + 1.
// Markup: <div data-widget="grid-squares" data-n="3"></div>   (n: 1 to 8)
export default function mount(el, { h, svg }) {
  const num = (v, lo, hi, d) => (v === undefined || v === '' || !Number.isFinite(Number(v)) ? d : Math.min(hi, Math.max(lo, Math.round(Number(v)))));
  const st = { n: num(el.dataset.n, 1, 8, 3), k: 1, pos: 0 };
  const out = h('output', {});
  const input = h('input', { type: 'range', min: '1', max: '8', step: '1', value: String(st.n), 'aria-label': 'Board size' });
  input.addEventListener('input', () => { st.n = Number(input.value); st.k = Math.min(st.k, st.n); st.pos = 0; draw(); });
  const sizes = h('div', { class: 'chips', role: 'group', 'aria-label': 'Size of the square' });
  const move = h('button', { type: 'button', class: 'btn btn--small' }, 'Move it');
  move.addEventListener('click', () => { st.pos += 1; draw(); });
  const pic = svg('svg', { viewBox: '0 0 640 340', role: 'img' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, h('label', { class: 'tree-counter__control' }, h('span', {}, 'Board: '), out, input)),
    h('div', { class: 'row' }, sizes, move), h('div', { class: 'figure' }, pic), formula, note);

  function draw() {
    const { n, k } = st; const m = n - k + 1; const places = m * m;
    out.textContent = `${n} × ${n}`;
    sizes.replaceChildren(...Array.from({ length: n }, (_, i) => {
      const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(i + 1 === k) }, `${i + 1} × ${i + 1}`);
      b.addEventListener('click', () => { st.k = i + 1; st.pos = 0; draw(); });
      return b;
    }));
    const c = Math.min(300 / n, 96); const X0 = 320 - (n * c) / 2; const Y0 = 20;
    const parts = [];
    for (let i = 0; i <= n; i += 1) {
      parts.push(svg('line', { x1: X0 + i * c, y1: Y0, x2: X0 + i * c, y2: Y0 + n * c, class: 'd-muted' }),
        svg('line', { x1: X0, y1: Y0 + i * c, x2: X0 + n * c, y2: Y0 + i * c, class: 'd-muted' }));
    }
    const p = st.pos % places; const px = p % m; const py = Math.floor(p / m);
    parts.push(svg('rect', { x: X0 + px * c + 3, y: Y0 + py * c + 3, width: k * c - 6, height: k * c - 6, rx: 6, class: 'd-soft', style: '--tc:var(--t-closing);stroke-width:3' }));
    for (let y = 0; y < m; y += 1) {
      for (let x = 0; x < m; x += 1) {
        parts.push(svg('circle', { cx: X0 + (x + 0.5) * c, cy: Y0 + (y + 0.5) * c, r: Math.min(9, c / 5), style: `fill:var(--t-algebra);opacity:${x === px && y === py ? 1 : 0.55}` }));
      }
    }
    pic.replaceChildren(...parts);
    const s = (x, word) => `${x} ${word}${x === 1 ? '' : 's'}`; // 1 place, 4 places
    pic.setAttribute('aria-label', `A ${n} by ${n} board. A ${k} by ${k} square can sit in ${s(places, 'place')}, one for each dot.`);
    const all = Array.from({ length: n }, (_, i) => (n - i) ** 2); const total = all.reduce((a, b) => a + b, 0);
    formula.textContent = `${k} × ${k}: ${m} × ${m} = ${s(places, 'place')}`;
    note.textContent = `Each dot is a place for the top-left corner of ${k === 8 ? 'an' : 'a'} ${k} × ${k} square. All sizes together: ${n > 1 ? `${all.join(' + ')} = ` : ''}${s(total, 'square')}.`;
  }
  draw();
}
