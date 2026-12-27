// Grid paths: streets on a grid, from A (bottom left) to B (top right), one block right or up at a time.
// Each crossing shows how many paths reach it: the crossing on its left plus the crossing below it.
// Tap a crossing to close it (it then counts 0), tap again to open it. Sliders set the size of the grid.
// Markup: <div data-widget="grid-paths" data-w="4" data-h="3" data-closed="2,1"></div>
//   w: blocks across (1 to 6); h: blocks up (1 to 5); closed: crossings "x,y;x,y" (x across and y up from A)
export default function mount(el, { h, svg }) {
  const num = (v, lo, hi, d) => (v === undefined || v === '' || !Number.isFinite(Number(v)) ? d : Math.min(hi, Math.max(lo, Math.round(Number(v)))));
  const st = { w: num(el.dataset.w, 1, 6, 4), h: num(el.dataset.h, 1, 5, 3), closed: new Set() };
  for (const p of (el.dataset.closed || '').split(';')) {
    const [x, y] = p.split(',').map(Number);
    if (Number.isInteger(x) && Number.isInteger(y)) st.closed.add(`${x},${y}`);
  }
  const R = 'var(--t-counting)'; const U = 'var(--t-algebra)';
  const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i += 1) r = (r * (n - k + i)) / i; return Math.round(r); };

  const slider = (key, label, max) => {
    const out = h('output', {});
    const input = h('input', { type: 'range', min: '1', max: String(max), step: '1', value: String(st[key]), 'aria-label': label });
    input.addEventListener('input', () => { st[key] = Number(input.value); build(); });
    return { out, node: h('label', { class: 'tree-counter__control' }, h('span', {}, `${label}: `), out, input) };
  };
  const sw = slider('w', 'Blocks across', 6); const sh = slider('h', 'Blocks up', 5);
  const reset = h('button', { type: 'button', class: 'btn btn--small' }, 'Open all crossings');
  reset.addEventListener('click', () => { st.closed.clear(); update(); });
  const pic = svg('svg', { role: 'group' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, sw.node, sh.node), h('div', { class: 'row' }, reset),
    h('div', { class: 'figure' }, pic), formula, note);

  let nodes = []; // one entry per crossing: { x, y, g, ring, text }
  const isEnd = (x, y) => (x === 0 && y === 0) || (x === st.w && y === st.h);

  function build() {
    const { w, h: ht } = st;
    for (const k of [...st.closed]) { const [x, y] = k.split(',').map(Number); if (x > w || y > ht || isEnd(x, y)) st.closed.delete(k); }
    sw.out.textContent = String(w); sh.out.textContent = String(ht);
    const c = Math.min(110, 520 / w, 330 / ht); const r = Math.min(22, c * 0.34);
    const X0 = 56; const Y0 = 34; const W = Math.round(w * c + 2 * X0);
    const P = (x, y) => [X0 + x * c, Y0 + (ht - y) * c];
    pic.setAttribute('viewBox', `0 0 ${W} ${Math.round(ht * c + 2 * Y0)}`);
    pic.style.maxWidth = `${W}px`; pic.style.margin = '0 auto'; // small grids stay small on wide screens
    const parts = [];
    for (let x = 0; x <= w; x += 1) parts.push(svg('line', { x1: P(x, 0)[0], y1: P(x, 0)[1], x2: P(x, ht)[0], y2: P(x, ht)[1], class: 'd-muted' }));
    for (let y = 0; y <= ht; y += 1) parts.push(svg('line', { x1: P(0, y)[0], y1: P(0, y)[1], x2: P(w, y)[0], y2: P(w, y)[1], class: 'd-muted' }));
    nodes = [];
    for (let y = 0; y <= ht; y += 1) {
      for (let x = 0; x <= w; x += 1) {
        const [cx, cy] = P(x, y);
        const ring = svg('circle', { cx, cy, r: x === w && y === ht ? r + 4 : r });
        const text = svg('text', { x: cx, y: cy + 7, 'text-anchor': 'middle', class: 'd-text', style: `font-size:${Math.round(r * 0.86)}px;font-weight:700` });
        const g = svg('g', {}, ring, text);
        const node = { x, y, g, ring, text };
        if (!isEnd(x, y)) {
          g.setAttribute('class', 'svg-button'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
          const toggle = () => { const k = `${x},${y}`; if (st.closed.has(k)) st.closed.delete(k); else st.closed.add(k); update(); };
          g.addEventListener('click', toggle);
          g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
        }
        nodes.push(node); parts.push(g);
      }
    }
    const [ax, ay] = P(0, 0); const [bx, by] = P(w, ht);
    parts.push(svg('text', { x: ax - r - 10, y: ay + 6, 'text-anchor': 'end', class: 'd-text', style: 'font-size:17px;font-weight:700' }, 'A'),
      svg('text', { x: bx + r + 12, y: by + 6, class: 'd-text', style: 'font-size:17px;font-weight:700' }, 'B'));
    pic.replaceChildren(...parts);
    update();
  }

  function update() {
    const { w, h: ht } = st;
    const t = Array.from({ length: ht + 1 }, () => Array(w + 1).fill(0));
    for (let y = 0; y <= ht; y += 1) {
      for (let x = 0; x <= w; x += 1) {
        if (x === 0 && y === 0) t[y][x] = 1;
        else if (!st.closed.has(`${x},${y}`)) t[y][x] = (x > 0 ? t[y][x - 1] : 0) + (y > 0 ? t[y - 1][x] : 0);
      }
    }
    for (const { x, y, g, ring, text } of nodes) {
      const shut = st.closed.has(`${x},${y}`); const end = x === w && y === ht;
      const feed = x === w - 1 && y === ht ? ' is-left' : x === w && y === ht - 1 ? ' is-below' : '';
      ring.setAttribute('class', end ? 'd-soft' : `gp-node${shut ? ' is-closed' : feed}`);
      text.textContent = shut ? '✗' : String(t[y][x]);
      text.style.fill = shut ? 'var(--bad)' : end ? R : '';
      if (!isEnd(x, y)) {
        g.setAttribute('aria-pressed', String(shut));
        g.setAttribute('aria-label', `Crossing ${x} across and ${y} up: ${shut ? 'closed' : `${t[y][x]} paths`}. Press to ${shut ? 'open' : 'close'} it.`);
      }
    }
    const left = t[ht][w - 1]; const below = t[ht - 1][w]; const all = choose(w + ht, ht);
    pic.setAttribute('aria-label', `Streets, ${w} blocks across and ${ht} up. ${st.closed.size} crossings closed. ${t[ht][w]} paths reach B.`);
    formula.replaceChildren('B: ', h('span', { style: `color:${R}` }, `${left} from the left`), ' + ', h('span', { style: `color:${U}` }, `${below} from below`), ` = ${t[ht][w]} paths`);
    note.textContent = st.closed.size === 0
      ? `Every crossing is open. Each path has ${w + ht} steps, and ${ht} of them ${ht === 1 ? 'goes' : 'go'} up: ${all} paths.`
      : `With every crossing open: ${all} paths. The closed crossings block ${all - t[ht][w]} of them.`;
  }
  build();
}
