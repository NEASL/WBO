// Remainder map: divide by m. Each remainder of n (top row) is joined to the remainder of n² (bottom row).
// A remainder in the bottom row that no line reaches can never happen. Tap a remainder to see where it comes from.
// Markup: <div data-widget="remainder-map" data-m="10" data-mods="2,3,4,10" data-power="2" data-add="0"></div>
//   m: the divisor to start with; mods: the divisors to choose from (2 to 12); power: 2 (n²) or 3 (n³); add: a number added (n² + 1)
export default function mount(el, { h, svg }) {
  const mods = (el.dataset.mods || '2,3,4,10').split(',').map(Number).filter((x) => Number.isInteger(x) && x >= 2 && x <= 12);
  if (!mods.length) mods.push(10);
  const st = { m: mods.includes(Number(el.dataset.m)) ? Number(el.dataset.m) : mods[mods.length - 1], pick: null };
  const p = el.dataset.power === '3' ? 3 : 2; const add = Math.max(0, Math.round(Number(el.dataset.add) || 0));
  const expr = `n${p === 2 ? '²' : '³'}${add ? ` + ${add}` : ''}`;
  const val = (n) => n ** p + add; const f = (r) => val(r) % st.m;
  const verb = () => (st.m === 10 ? 'ends in' : 'leaves remainder');

  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Divide by' });
  const top = h('p', { class: 'small muted rm-label' }); const bottom = h('p', { class: 'small muted rm-label' });
  const pic = svg('svg', { role: 'group' });
  const say = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { 'aria-live': 'polite' });
  el.append(h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Divide by:'), chips), h('div', { class: 'figure' }, top, pic, bottom), say, note);

  const btn = (g, label, act) => {
    g.setAttribute('class', 'svg-button'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', label);
    g.addEventListener('click', act);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
  };
  function draw(focusKey) {
    const { m, pick } = st;
    chips.replaceChildren(...mods.map((k) => {
      const c = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(k === m) }, k === 10 ? '10 (last digit)' : k === 2 ? '2 (even or odd)' : String(k));
      c.addEventListener('click', () => { st.m = k; st.pick = null; draw(); });
      return c;
    }));
    const a = m === 10 ? 'Last digit of n' : `Remainder of n after dividing by ${m}`; const b = m === 10 ? `Last digit of ${expr}` : `Remainder of ${expr}`;
    const V = el.clientWidth > 0 && el.clientWidth < 560; st.v = V; // narrow screens: two columns, so the circles stay big enough to tap
    top.textContent = V ? `Left: ${a.toLowerCase()}. Right: ${b.toLowerCase()}.` : a; bottom.textContent = V ? '' : b; bottom.hidden = V;
    const gap = V ? 50 : 58; const R = 21; const W = V ? 280 : Math.max(m, 4) * gap + 24; const H = V ? (m - 1) * gap + 60 : 200;
    const at = (row, r) => (V ? [row ? 210 : 70, 30 + r * gap] : [W / 2 + (r - (m - 1) / 2) * gap, row ? 170 : 30]);
    pic.setAttribute('viewBox', `0 0 ${W} ${H}`); pic.setAttribute('style', `max-width:${W}px;margin:0 auto`);
    const hit = Array.from({ length: m }, (_, s2) => [...Array(m).keys()].filter((r) => f(r) === s2));
    const on = (r, s2) => pick === null || (pick[0] === 't' ? pick[1] === r : pick[1] === s2);
    const parts = [...Array(m).keys()].map((r) => {
      const [x1, y1] = at(0, r); const [x2, y2] = at(1, f(r)); const d = Math.hypot(x2 - x1, y2 - y1) || 1; const lit = on(r, f(r));
      return svg('line', { x1: x1 + ((x2 - x1) * R) / d, y1: y1 + ((y2 - y1) * R) / d, x2: x2 - ((x2 - x1) * R) / d, y2: y2 - ((y2 - y1) * R) / d, class: 'd-line',
        style: `stroke:${lit && pick !== null ? 'var(--tc)' : 'var(--muted)'};stroke-width:${lit && pick !== null ? 3.5 : 2};opacity:${lit ? 1 : 0.25}` });
    });
    const node = (cx, cy, text, cls, style, key, label, act) => {
      const g = svg('g', { 'data-key': key }, svg('circle', { cx, cy, r: R, class: cls, style }),
        svg('text', { x: cx, y: cy + 7, 'text-anchor': 'middle', class: 'd-text', style: `font-size:19px;font-weight:700;pointer-events:none${cls === 'rm-never' ? ';fill:var(--bad)' : ''}` }, text));
      btn(g, label, act); return g;
    };
    for (let r = 0; r < m; r += 1) {
      const sel = pick && pick[0] === 't' && pick[1] === r;
      parts.push(node(...at(0, r), String(r), sel ? 'd-soft' : 'd-box', `opacity:${on(r, f(r)) ? 1 : 0.4}`, `t${r}`, `n ${verb()} ${r}`,
        () => { st.pick = sel ? null : ['t', r]; draw(`t${r}`); }));
    }
    for (let s = 0; s < m; s += 1) {
      const sel = pick && pick[0] === 'b' && pick[1] === s; const never = !hit[s].length;
      parts.push(node(...at(1, s), String(s), never ? 'rm-never' : 'd-soft', sel ? 'stroke-width:4' : pick && !sel && pick[0] === 'b' ? 'opacity:0.4' : '', `b${s}`,
        `${expr} ${verb()} ${s}${never ? ': never' : ''}`, () => { st.pick = sel ? null : ['b', s]; draw(`b${s}`); }));
    }
    pic.replaceChildren(...parts);
    if (focusKey) pic.querySelector(`[data-key="${focusKey}"]`)?.focus();
    const can = hit.map((a, s) => (a.length ? s : null)).filter((s) => s !== null); const never = hit.map((a, s) => (a.length ? null : s)).filter((s) => s !== null);
    const can2 = `${expr} can ${m === 10 ? 'end in' : 'leave remainder'} ${can.join(', ')}.`;
    pic.setAttribute('aria-label', `Divide by ${m}. ${can2}${never.length ? ` Never ${never.join(', ')}.` : ''}`);
    say.textContent = can2 + (never.length ? ` Never ${never.join(', ')}.` : ' Every remainder can happen.');
    if (!pick) { note.textContent = 'Tap any number to follow its lines.'; return; }
    if (pick[0] === 't') {
      const r = pick[1]; const n = r + m;
      note.textContent = `${r}${p === 2 ? '²' : '³'}${add ? ` + ${add}` : ''} = ${val(r)}, which ${verb()} ${f(r)}. Every n that ${verb()} ${r} gives the same: for example n = ${n}, and ${val(n)} ${verb()} ${f(r)}.`;
    } else {
      const s = pick[1]; const from = hit[s];
      note.textContent = from.length ? `${expr} ${verb()} ${s} when n ${verb()} ${from.join(' or ')}.` : `No line reaches ${s}: ${expr} never ${verb()} ${s}.`;
    }
  }
  draw();
  new ResizeObserver(() => { if ((el.clientWidth > 0 && el.clientWidth < 560) !== st.v) draw(); }).observe(el);
}
