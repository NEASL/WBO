// Pairing: 4, 6 or 8 people round a table shake hands in pairs. The first person who is still free has a ring:
// tap a partner for them. The choices at each step multiply (5 × 3 × 1 for 6 people). Crossing handshakes are counted.
// Markup: <div data-widget="pairing" data-n="6"></div>   (n: 4, 6 or 8)
export default function mount(el, { h, svg }) {
  const NS = [4, 6, 8]; const NAMES = 'ABCDEFGH';
  const st = { n: NS.includes(Number(el.dataset.n)) ? Number(el.dataset.n) : 6, partner: [], done: [] };
  const reset = () => { st.partner = Array(st.n).fill(-1); st.done = []; };
  reset();

  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Number of people' });
  const undo = h('button', { type: 'button', class: 'btn btn--small' }, 'Undo');
  undo.addEventListener('click', () => { const p = st.done.pop(); if (p) { st.partner[p[0]] = -1; st.partner[p[1]] = -1; } draw(); });
  const again = h('button', { type: 'button', class: 'btn btn--small' }, 'Start again');
  again.addEventListener('click', () => { reset(); draw(); });
  const random = h('button', { type: 'button', class: 'btn btn--small' }, 'Random pairing');
  random.addEventListener('click', () => {
    reset();
    for (let f = 0; f < st.n; f += 1) {
      if (st.partner[f] >= 0) continue;
      const free = [...Array(st.n).keys()].filter((j) => j !== f && st.partner[j] < 0);
      const j = free[Math.floor(Math.random() * free.length)]; st.partner[f] = j; st.partner[j] = f; st.done.push([f, j]);
    }
    draw();
  });
  const pic = svg('svg', { viewBox: '0 0 320 320', role: 'group', style: 'max-width:320px;margin:0 auto' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { 'aria-live': 'polite' });
  el.append(h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'People:'), chips), h('div', { class: 'figure' }, pic),
    h('div', { class: 'row' }, undo, again, random), formula, note);

  const pos = (i) => { const a = (-90 + (360 * i) / st.n) * (Math.PI / 180); return [160 + 118 * Math.cos(a), 160 + 118 * Math.sin(a)]; };
  const crosses = (p, q) => { const [i, j] = [Math.min(...p), Math.max(...p)]; return (i < q[0] && q[0] < j) !== (i < q[1] && q[1] < j); };

  function draw(focusKey) {
    const { n, partner, done } = st;
    chips.replaceChildren(...NS.map((k) => {
      const c = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(k === n) }, String(k));
      c.addEventListener('click', () => { st.n = k; reset(); draw(); });
      return c;
    }));
    const first = partner.indexOf(-1);
    const parts = [svg('circle', { cx: 160, cy: 160, r: 74, class: 'd-soft', style: 'opacity:0.6' })];
    let cross = 0;
    done.forEach((p, k) => {
      const [x1, y1] = pos(p[0]); const [x2, y2] = pos(p[1]);
      const hit = done.some((q, m) => m !== k && crosses(p, q)); if (hit) cross += 1;
      parts.push(svg('line', { x1, y1, x2, y2, class: 'd-line', style: `stroke-width:4;stroke:${hit ? 'var(--t-algebra)' : 'var(--tc)'}` }));
    });
    for (let i = 0; i < n; i += 1) {
      const [x, y] = pos(i); const free = partner[i] < 0; const can = free && first >= 0 && i !== first;
      const g = svg('g', { 'data-key': `p${i}` }, svg('circle', { cx: x, cy: y, r: 24, class: 'd-box', style: i === first ? 'stroke:var(--accent);stroke-width:4' : free ? '' : 'fill:color-mix(in srgb, var(--tc) 22%, var(--surface));stroke:var(--tc);stroke-width:2' }),
        svg('text', { x, y: y + 7, 'text-anchor': 'middle', class: 'd-text', style: 'font-size:20px;font-weight:700;pointer-events:none' }, NAMES[i]));
      if (can) {
        g.setAttribute('class', 'svg-button'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
        g.setAttribute('aria-label', `Pair ${NAMES[first]} with ${NAMES[i]}`);
        const act = () => { partner[first] = i; partner[i] = first; done.push([first, i]); draw(`p${partner.indexOf(-1) === -1 ? 0 : partner.indexOf(-1)}`); };
        g.addEventListener('click', act);
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
      }
      parts.push(g);
    }
    pic.replaceChildren(...parts);
    if (focusKey) (pic.querySelector('[role="button"]') || undo).focus();
    const steps = []; for (let k = n - 1; k >= 1; k -= 2) steps.push(k);
    const total = steps.reduce((a, b) => a * b, 1);
    formula.replaceChildren(...steps.flatMap((k, i) => [i ? ' × ' : '', h('span', { style: i < done.length ? 'color:var(--tc)' : i === done.length ? '' : 'color:var(--muted)' }, String(k))]), ` = ${total} pairings`);
    undo.disabled = !done.length;
    pic.setAttribute('aria-label', `${n} people round a table. ${done.length} pairs made${done.length ? `: ${done.map((p) => NAMES[p[0]] + NAMES[p[1]]).join(', ')}` : ''}.`);
    if (first >= 0) {
      const free = partner.filter((p) => p < 0).length - 1;
      note.textContent = `Step ${done.length + 1}: ${NAMES[first]} is the first person who is still free, with ${free} choice${free === 1 ? '' : 's'} of partner. Tap one.`;
    } else {
      note.textContent = `Done: this is one of the ${total} pairings. ${cross ? `${cross} of its handshakes cross another one (orange).` : 'No two handshakes cross.'}`;
    }
  }
  draw();
}
