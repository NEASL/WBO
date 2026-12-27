// Bead ring: 3 to 8 beads on a ring, in 2 or 3 colours. Tap a bead to change its colour. "Turn" moves every bead
// one place round; "Flip" turns the ring over (the order is reversed). Below: every different ring with the same
// colours (turns only, or turns and flips), with the number of fixed patterns each one stands for. Tap one to load it.
// Markup: <div data-widget="bead-ring" data-beads="BBOBOO" data-colours="2" data-flip="false"></div>
//   beads: B (blue), O (orange), G (green), 3 to 8 letters; colours: 2 or 3; flip: true to count flips as the same
export default function mount(el, { h, svg }) {
  const L = ['B', 'O', 'G']; const NAME = ['blue', 'orange', 'green'];
  const COL = ['var(--t-counting)', 'var(--t-algebra)', 'var(--t-geometry)'];
  const st = { k: el.dataset.colours === '3' ? 3 : 2, flip: el.dataset.flip === 'true', beads: [] };
  st.beads = (el.dataset.beads || 'BBOBOO').toUpperCase().split('').map((c) => Math.max(0, L.indexOf(c))).slice(0, 8);
  while (st.beads.length < 3) st.beads.push(0);
  st.beads = st.beads.map((c) => (c < st.k ? c : 0));

  const word = (b) => b.map((c) => L[c]).join('');
  const turn = (b, t) => b.map((_, i) => b[(i - t + b.length * 8) % b.length]);
  const mirror = (b) => b.map((_, i) => b[(b.length - i) % b.length]);
  const forms = (b) => { const r = b.map((_, t) => word(turn(b, t))); return st.flip ? r.concat(r.map((w) => word(mirror(w.split('').map((c) => L.indexOf(c)))))) : r; };
  const canon = (b) => forms(b).sort()[0];
  const counts = (b) => L.slice(0, st.k).map((_, c) => b.filter((x) => x === c).length);
  function groups() { // every pattern with the same colour counts, sorted into rings
    const left = counts(st.beads); const out = new Map(); const cur = [];
    const go = () => {
      if (cur.length === st.beads.length) { const key = canon(cur); const g = out.get(key) || { beads: [...cur], size: 0 }; g.size += 1; out.set(key, g); return; }
      for (let c = 0; c < st.k; c += 1) if (left[c]) { left[c] -= 1; cur.push(c); go(); cur.pop(); left[c] += 1; }
    };
    go(); return out;
  }

  const out = h('output', {});
  const input = h('input', { type: 'range', min: '3', max: '8', step: '1', value: String(st.beads.length), 'aria-label': 'Number of beads' });
  input.addEventListener('input', () => { const n = Number(input.value); st.beads = Array.from({ length: n }, (_, i) => st.beads[i] ?? i % 2); draw(); });
  const chip = (text, on) => { const b = h('button', { type: 'button', class: 'chip' }, text); b.addEventListener('click', on); return b; };
  const two = chip('2 colours', () => { st.k = 2; st.beads = st.beads.map((c) => (c > 1 ? 0 : c)); draw(); });
  const three = chip('3 colours', () => { st.k = 3; draw(); });
  const flips = chip('Flips count as the same', () => { st.flip = !st.flip; draw(); });
  const tb = h('button', { type: 'button', class: 'btn btn--small' }, 'Turn');
  tb.addEventListener('click', () => { st.beads = turn(st.beads, 1); draw(); });
  const fb = h('button', { type: 'button', class: 'btn btn--small' }, 'Flip');
  fb.addEventListener('click', () => { st.beads = mirror(st.beads); draw(); });
  const pic = svg('svg', { viewBox: '0 0 300 300', role: 'group', style: 'max-width:300px;margin:0 auto' });
  const say = h('p', { 'aria-live': 'polite' }); const head = h('p', { class: 'br-head', 'aria-live': 'polite' });
  const list = h('div', { class: 'br-list', role: 'group', 'aria-label': 'All different rings' }); const note = h('p', { class: 'small muted' });
  el.append(h('div', { class: 'tree-counter__controls' }, h('label', { class: 'tree-counter__control' }, h('span', {}, 'Beads: '), out, input)),
    h('div', { class: 'chips', role: 'group', 'aria-label': 'Colours and flips' }, two, three, flips),
    h('div', { class: 'figure' }, pic), h('div', { class: 'row' }, tb, fb), say, head, list, note);

  const ringParts = (b, R, r, cx, cy, big) => [svg('circle', { cx, cy, r: R, class: 'd-muted', style: big ? '' : 'stroke-width:1.5' }),
    ...b.map((c, i) => {
      const a = (-90 + (360 * i) / b.length) * (Math.PI / 180); const x = cx + R * Math.cos(a); const y = cy + R * Math.sin(a);
      const dot = svg('circle', { cx: x, cy: y, r, style: `fill:${COL[c]};stroke:var(--surface);stroke-width:2` });
      if (!big) return dot;
      const g = svg('g', { class: 'br-bead', tabindex: '0', role: 'button', 'aria-label': `Bead ${i + 1}: ${NAME[c]}. Press to change its colour.` }, dot,
        svg('text', { x, y: y + 7, 'text-anchor': 'middle', class: 'd-text', style: 'font-size:19px;font-weight:700;fill:var(--surface);pointer-events:none' }, L[c]));
      const next = () => { st.beads[i] = (st.beads[i] + 1) % st.k; draw(`b${i}`); };
      g.addEventListener('click', next);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
      g.dataset.key = `b${i}`; return g;
    })];

  function draw(focus) {
    const b = st.beads; const n = b.length;
    out.textContent = String(n); input.value = String(n);
    two.setAttribute('aria-pressed', String(st.k === 2)); three.setAttribute('aria-pressed', String(st.k === 3)); flips.setAttribute('aria-pressed', String(st.flip));
    pic.replaceChildren(...ringParts(b, 104, 27, 150, 150, true));
    pic.setAttribute('aria-label', `A ring of ${n} beads: ${b.map((c) => NAME[c]).join(', ')}, going round from the top.`);
    if (focus) pic.querySelector(`[data-key="${focus}"]`)?.focus();
    const period = b.findIndex((_, t) => t > 0 && word(turn(b, t)) === word(b));
    const p = period > 0 ? period : n;
    say.replaceChildren('Pattern: ', h('span', { class: 'br-word' }, ...b.map((c) => h('span', { style: `color:${COL[c]}` }, L[c]))),
      p === n ? `. It looks the same again only after ${n} turns. So it has ${n} different turns.` : `. It looks the same again after ${p} turns. So it has only ${p} different turns.`);
    const gs = [...groups().values()]; const me = canon(b); const total = gs.reduce((s, g) => s + g.size, 0);
    const cs = counts(b).map((c, i) => (c ? `${c} ${NAME[i]}` : '')).filter(Boolean).join(', ');
    head.textContent = `All different rings with ${cs}: ${gs.length}${st.flip ? ' (turns and flips)' : ' (turns only)'}.`;
    const per = st.flip && n > 2 ? 2 * n : n;
    const sizes = gs.map((g) => g.size).sort((x, y) => y - x);
    const sum = sizes.length <= 6 ? sizes.join(' + ') : [...new Set(sizes)].map((z) => `${sizes.filter((x) => x === z).length} × ${z}`).join(' + ');
    note.textContent = `${total} patterns in a fixed position = ${sum}. `
      + (gs.every((g) => g.size === per) ? `Every ring stands for ${per} patterns, so ${total} ÷ ${per} = ${gs.length} works here.` : `The rings stand for different numbers of patterns, so ${total} ÷ ${per} does not work.`);
    list.replaceChildren(...(gs.length > 30 ? [] : gs.map((g) => {
      const m = h('button', { type: 'button', class: 'br-mini', 'aria-pressed': String(canon(g.beads) === me), 'aria-label': `Ring ${word(g.beads)}: stands for ${g.size} patterns` },
        svg('svg', { viewBox: '0 0 60 60', 'aria-hidden': 'true' }, ...ringParts(g.beads, 21, 7, 30, 30, false)), `× ${g.size}`);
      m.addEventListener('click', () => { st.beads = [...g.beads]; draw(); });
      return m;
    })));
    if (gs.length > 30) note.textContent += ' (Too many rings to draw them all.)';
  }
  draw();
}
