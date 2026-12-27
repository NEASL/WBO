// Domino board: a board coloured like a chessboard, in blue and orange. Tap a square to cut it out, tap again
// to put it back. It counts the squares of each colour. "Try to cover it" looks for a way to cover the board
// with dominoes (2 squares side by side) and draws it, or says why there is none.
// Markup: <div data-widget="domino-board" data-w="4" data-h="4" data-gone="0,0;3,3"></div>
//   w, h: squares across and down (2 to 6); gone: squares cut out at the start, "x,y;x,y" (from the top left, 0 first)
export default function mount(el, { h, svg }) {
  const num = (v, lo, hi, d) => (v === undefined || v === '' || !Number.isFinite(Number(v)) ? d : Math.min(hi, Math.max(lo, Math.round(Number(v)))));
  const st = { w: num(el.dataset.w, 2, 6, 4), h: num(el.dataset.h, 2, 6, 4), gone: new Set(), cover: null };
  for (const p of (el.dataset.gone || '').split(';')) {
    const [x, y] = p.split(',').map(Number);
    if (Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < st.w && y < st.h) st.gone.add(`${x},${y}`);
  }
  const COL = ['var(--t-counting)', 'var(--t-algebra)']; const NAME = ['blue', 'orange']; const MIX = [55, 55];
  const tint = (k) => `color-mix(in srgb, ${COL[k]} ${MIX[k]}%, var(--surface))`;

  const slider = (key, label) => {
    const out = h('output', {});
    const input = h('input', { type: 'range', min: '2', max: '6', step: '1', value: String(st[key]), 'aria-label': label });
    input.addEventListener('input', () => { st[key] = Number(input.value); st.gone.clear(); st.cover = null; build(); });
    return { out, node: h('label', { class: 'tree-counter__control' }, h('span', {}, `${label}: `), out, input) };
  };
  const sw = slider('w', 'Squares across'); const sh = slider('h', 'Squares down');
  const tryIt = h('button', { type: 'button', class: 'btn btn--small' }, 'Try to cover it');
  tryIt.addEventListener('click', () => { st.cover = solve() || false; update(); });
  const counts = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const pic = svg('svg', { role: 'group' });
  const say = h('p', { class: 'db-say', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, sw.node, sh.node), counts, h('div', { class: 'figure' }, pic), h('div', { class: 'row' }, tryIt), say);

  let cells = []; let layer = null; let s = 60; let X0 = 0; const Y0 = 16;
  const free = () => cells.filter((c) => !st.gone.has(c.key));

  function build() {
    sw.out.textContent = String(st.w); sh.out.textContent = String(st.h);
    s = Math.min(80, 560 / st.w, 340 / st.h); X0 = 16; const W = Math.round(st.w * s + 2 * X0);
    pic.setAttribute('viewBox', `0 0 ${W} ${Math.round(st.h * s + 2 * Y0)}`);
    pic.style.maxWidth = `${W}px`; pic.style.margin = '0 auto'; // a small board stays small on wide screens
    cells = []; const parts = [];
    for (let y = 0; y < st.h; y += 1) {
      for (let x = 0; x < st.w; x += 1) {
        const k = (x + y) % 2; const key = `${x},${y}`;
        const rect = svg('rect', { x: X0 + x * s, y: Y0 + y * s, width: s, height: s });
        const mark = svg('text', { x: X0 + (x + 0.5) * s, y: Y0 + (y + 0.5) * s + 7, 'text-anchor': 'middle', class: 'd-text d-text--muted', style: 'font-size:20px' });
        const g = svg('g', { class: 'db-sq', tabindex: '0', role: 'button' }, rect, mark);
        const toggle = () => { if (st.gone.has(key)) st.gone.delete(key); else st.gone.add(key); st.cover = null; update(); };
        g.addEventListener('click', toggle);
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
        cells.push({ x, y, k, key, rect, mark, g }); parts.push(g);
      }
    }
    layer = svg('g', { style: 'pointer-events:none' });
    pic.replaceChildren(...parts, layer);
    update();
  }

  // Cover the free squares with dominoes: take the first free square, try its right and lower neighbour.
  function solve() {
    const left = new Set(free().map((c) => c.key)); const out = [];
    const go = () => {
      const first = cells.find((c) => left.has(c.key));
      if (!first) return true;
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const nb = `${first.x + dx},${first.y + dy}`;
        if (!left.has(nb)) continue;
        left.delete(first.key); left.delete(nb); out.push([first.x, first.y, dx, dy]);
        if (go()) return true;
        out.pop(); left.add(first.key); left.add(nb);
      }
      return false;
    };
    return go() ? out : null;
  }

  function update() {
    const n = [0, 0];
    for (const c of cells) {
      const cut = st.gone.has(c.key);
      if (!cut) n[c.k] += 1;
      c.rect.setAttribute('class', cut ? 'db-cell is-cut' : 'db-cell');
      if (cut) c.rect.removeAttribute('style'); else c.rect.setAttribute('style', `fill:${tint(c.k)}`);
      c.mark.textContent = cut ? '✗' : '';
      c.g.setAttribute('aria-pressed', String(cut));
      c.g.setAttribute('aria-label', `Square ${c.x + 1} across, ${c.y + 1} down, ${NAME[c.k]}: ${cut ? 'cut out. Press to put it back' : 'press to cut it out'}`);
    }
    const sw2 = (k) => h('span', { class: 'db-swatch', style: `background:${tint(k)}` });
    counts.replaceChildren(sw2(0), ` Blue: ${n[0]}`, h('span', { class: 'muted' }, '  ·  '), sw2(1), ` Orange: ${n[1]}`);
    layer.replaceChildren(...(st.cover || []).map(([x, y, dx, dy]) => svg('rect', {
      x: X0 + x * s + 7, y: Y0 + y * s + 7, width: (1 + dx) * s - 14, height: (1 + dy) * s - 14, rx: 10, class: 'd-line', style: 'stroke-width:3',
    })));
    const total = n[0] + n[1];
    pic.setAttribute('aria-label', `A board of ${st.w} by ${st.h} squares with ${st.gone.size} cut out: ${n[0]} blue and ${n[1]} orange squares.${st.cover ? ` Covered by ${total / 2} dominoes.` : ''}`);
    say.className = 'db-say';
    if (!total) { say.textContent = 'Nothing is left to cover.'; return; }
    if (st.cover === null) { say.textContent = 'Each domino covers one blue and one orange square. Will they fit? Press Try to cover it.'; return; }
    if (st.cover) { say.classList.add('is-ok'); say.textContent = `Covered with ${total / 2} dominoes. Each one covers 1 blue and 1 orange square.`; return; }
    say.classList.add('is-bad');
    if (total % 2) say.textContent = `No way: ${total} squares is an odd number, and each domino covers 2.`;
    else if (n[0] !== n[1]) say.textContent = `No way: ${total / 2} dominoes need ${total / 2} blue and ${total / 2} orange squares, but there are ${n[0]} and ${n[1]}.`;
    else say.textContent = `No way, although the colours match (${n[0]} and ${n[1]}). Matching colours do not prove that a cover exists.`;
  }
  build();
}
