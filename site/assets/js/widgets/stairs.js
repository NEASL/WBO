// Stairs: climb n stairs with steps from a set (1 or 2; 1 or 3; 1, 2 or 3). Each stair shows its number of ways:
// the sum of the stairs you can step up from, so ways(n) = ways(n − 1) + ways(n − 2) for steps of 1 or 2.
// Add or remove a stair; "Show the climbs" lists every climb as a row of blocks, grouped by the last step.
// Markup: <div data-widget="stairs" data-n="4" data-steps="1,2" data-max="12"></div>   (n: 1 to max; max 6 to 12)
const SETS = [[1, 2], [1, 3], [1, 2, 3]];
const COL = { 1: 'var(--t-counting)', 2: 'var(--t-algebra)', 3: 'var(--t-geometry)' };

export default function mount(el, { h, svg }) {
  const int = (v, d) => (v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Math.round(Number(v)) : d);
  const max = Math.min(12, Math.max(6, int(el.dataset.max, 12)));
  const want = String(el.dataset.steps || '1,2');
  const st = { n: Math.min(max, Math.max(1, int(el.dataset.n, 4))), set: Math.max(0, SETS.findIndex((s) => s.join(',') === want)), list: false };
  const ways = (n, steps) => { const w = [1]; for (let k = 1; k <= n; k += 1) w.push(steps.reduce((t, s) => t + (s <= k ? w[k - s] : 0), 0)); return w; };
  const climbs = (n, steps) => { const out = []; const go = (rest, seq) => { if (!rest) out.push(seq); else steps.forEach((s) => { if (s <= rest) go(rest - s, [...seq, s]); }); }; go(n, []); return out; };

  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Steps you may take' });
  const add = h('button', { type: 'button', class: 'btn btn--small btn--primary' }, 'Add a stair');
  add.addEventListener('click', () => { st.n = Math.min(max, st.n + 1); draw(); });
  const less = h('button', { type: 'button', class: 'btn btn--small' }, 'Remove a stair');
  less.addEventListener('click', () => { st.n = Math.max(1, st.n - 1); draw(); });
  const show = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, 'Show the climbs');
  show.addEventListener('click', () => { st.list = !st.list; draw(); });
  const pic = svg('svg', { viewBox: '0 0 640 300', role: 'img' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  const list = h('div', { class: 'st-list' });
  el.append(h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Steps:'), chips), h('div', { class: 'figure' }, pic),
    h('div', { class: 'row' }, add, less, show), formula, note, list);

  const text = (x, y, s, style) => svg('text', { x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': 'middle', class: 'd-text', style }, s);
  function draw() {
    const steps = SETS[st.set]; const { n } = st; const w = ways(n, steps);
    chips.replaceChildren(...SETS.map((s, i) => {
      const c = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(i === st.set) }, s.length === 2 ? `${s[0]} or ${s[1]}` : '1, 2 or 3');
      c.addEventListener('click', () => { st.set = i; draw(); });
      return c;
    }));
    add.disabled = n >= max; less.disabled = n <= 1; show.setAttribute('aria-pressed', String(st.list));
    const W = Math.min(64, 560 / (n + 1)); const H = Math.min(34, 190 / n); const B = 268; const X = (k) => 40 + k * W; const top = (k) => B - k * H;
    let d = `M ${X(0)} ${B}`;
    for (let k = 0; k <= n; k += 1) d += ` L ${X(k)} ${top(k)} L ${X(k + 1)} ${top(k)}`;
    d += ` L ${X(n + 1)} ${B} Z`;
    const parts = [svg('path', { d, class: 'd-soft' })];
    const size = W >= 50 ? 19 : 18;
    for (let k = 0; k <= n; k += 1) {
      const now = k === n; const from = steps.includes(n - k);
      parts.push(text(X(k) + W / 2, top(k) - 10, String(w[k]), `font-size:${size}px;font-weight:${now || from ? 700 : 400};fill:${now ? 'var(--accent)' : from ? COL[n - k] : 'var(--ink)'}`));
    }
    parts.push(text(X(0) + W / 2, top(0) + 23, 'start', 'font-size:18px;fill:var(--muted)'));
    steps.filter((s) => s <= n).forEach((s) => { // an arrow from stair n − s up to stair n
      const x1 = X(n - s) + W / 2; const y1 = top(n - s) - 34; const x2 = X(n) + W / 2 - 6; const y2 = top(n) - 34;
      const cy = Math.min(y1, y2) - 26 - 14 * s;
      parts.push(svg('path', { d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${((x1 + x2) / 2).toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        class: 'd-line', style: `stroke:${COL[s]};stroke-width:2.5` }),
      svg('path', { d: `M ${x2.toFixed(1)} ${y2.toFixed(1)} l -11 -5 l 3 9 z`, style: `fill:${COL[s]}` }));
    });
    pic.replaceChildren(...parts);
    pic.setAttribute('aria-label', `A staircase with ${n} stairs. Steps of ${steps.join(' or ')}. The counts of ways are ${w.slice(1).join(', ')}. Stair ${n} adds up the stairs it can be reached from.`);

    const terms = steps.filter((s) => s <= n);
    formula.replaceChildren(`ways(${n}) = `, ...terms.flatMap((s, i) => [i ? ' + ' : '', h('span', { style: `color:${COL[s]}` }, `ways(${n - s})`)]),
      ' = ', ...terms.flatMap((s, i) => [i ? ' + ' : '', h('span', { style: `color:${COL[s]}` }, String(w[n - s]))]), ` = ${w[n]}`);
    const words = (a, w) => (a.length > 2 ? `${a.slice(0, -1).join(', ')} ${w} ${a[a.length - 1]}` : a.join(` ${w} `));
    note.textContent = `The counts so far: ${w.slice(1).join(', ')}. Each stair adds up the counts of the stairs ${words(steps, 'and')} below it, because the last step is ${words(steps, 'or')}. The floor counts as 1 way: start there.`;
    if (!st.list) { list.replaceChildren(); return; }
    const all = climbs(n, steps);
    if (all.length > 34) { list.replaceChildren(h('p', { class: 'small' }, `${all.length} climbs: too many to list. Remove some stairs.`)); return; }
    list.replaceChildren(...terms.map((s) => {
      const group = all.filter((c) => c[c.length - 1] === s);
      return h('div', { class: 'st-group' }, h('p', { class: 'small' }, h('strong', { style: `color:${COL[s]}` }, `Last step ${s}`), `: ${group.length} climb${group.length === 1 ? '' : 's'}, as many as for ${n - s === 0 ? 'the floor' : `${n - s} stair${n - s === 1 ? '' : 's'}`}`),
        ...group.map((c) => h('div', { class: 'st-row', 'aria-label': c.join(' + ') }, ...c.map((b) => h('span', { class: 'st-b', style: `width:${b * 26 - 4}px;background:color-mix(in srgb, ${COL[b]} 30%, var(--surface));border-color:${COL[b]}` }, String(b))))));
    }));
  }
  draw();
}
