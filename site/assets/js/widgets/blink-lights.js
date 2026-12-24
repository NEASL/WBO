// Blink lights: two or three lights blink every a, b (and c) seconds, all starting at 0. A time line shows every blink;
// the times when all lights blink together are marked: the multiples of the lcm. Sliders change each light's period.
// Markup: <div data-widget="blink-lights" data-lights="4,6"></div>   (2 or 3 periods, each 2 to 12 seconds)
const COL = ['var(--t-algebra)', 'var(--t-counting)', 'var(--t-geometry)'];
const NAME = ['Orange', 'Blue', 'Green'];
const gcd = (x, y) => (y ? gcd(y, x % y) : x);
const lcm = (x, y) => (x / gcd(x, y)) * y;
const X0 = 40; const X1 = 600;

export default function mount(el, { h, svg }) {
  const per = (el.dataset.lights || '4,6').split(',').map((v) => Math.min(12, Math.max(2, Math.round(Number(v)) || 4))).slice(0, 3);
  if (per.length < 2) per.push(6);
  const rows = per.length; const axisY = 36 + rows * 44; const H = axisY + 54;
  const pic = svg('svg', { viewBox: `0 0 640 ${H}`, role: 'img' });
  const sliders = per.map((p, i) => {
    const out = h('output', {}, `${p} s`);
    const input = h('input', { type: 'range', min: '2', max: '12', step: '1', value: String(p), 'aria-label': `${NAME[i]} light: every how many seconds` });
    input.addEventListener('input', () => { per[i] = Number(input.value); draw(); });
    return { out, input, node: h('label', { class: 'tree-counter__control', style: `border-left:4px solid ${COL[i]}` }, h('span', {}, `${NAME[i]} light, every: `), out, input) };
  });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, ...sliders.map((s) => s.node)), h('div', { class: 'figure' }, pic), formula, note);

  function draw() {
    sliders.forEach((s, i) => { s.out.textContent = `${per[i]} s`; s.input.value = String(per[i]); });
    const L = per.reduce(lcm); const G = per.reduce(gcd);
    const T = L <= 30 ? 2 * L : L; // show the meeting time once or twice
    const x = (t) => X0 + ((X1 - X0) * t) / T;
    const parts = [];
    for (let t = 0; t <= T; t += L) { // the times when every light blinks
      parts.push(svg('rect', { x: (x(t) - 13).toFixed(1), y: 10, width: 26, height: axisY - 2, rx: 8, style: 'fill:color-mix(in srgb, var(--tc) 18%, transparent)' }),
        svg('text', { x: x(t).toFixed(1), y: axisY + 46, 'text-anchor': 'middle', class: 'd-text', style: 'font-weight:700;fill:var(--tc);font-size:18px' }, t === 0 ? 'start' : 'together'));
    }
    parts.push(svg('line', { x1: X0, y1: axisY, x2: X1, y2: axisY, class: 'd-line', style: 'stroke:var(--muted)' }));
    const step = T <= 30 ? 1 : T <= 72 ? 2 : 5; // small ticks for the seconds
    for (let t = 0; t <= T; t += step) parts.push(svg('line', { x1: x(t).toFixed(1), y1: axisY, x2: x(t).toFixed(1), y2: axisY + (t % L === 0 ? 8 : 4), class: 'd-muted', style: 'stroke-width:1.5' }));
    for (let t = 0; t <= T; t += L) parts.push(svg('text', { x: x(t).toFixed(1), y: axisY + 24, 'text-anchor': 'middle', class: 'd-text', style: 'font-size:18px' }, `${t} s`));
    per.forEach((p, i) => {
      const y = 32 + i * 44;
      parts.push(svg('line', { x1: X0, y1: y, x2: X1, y2: y, style: 'stroke:var(--line);stroke-width:2' }));
      const r = Math.max(4, Math.min(9, ((X1 - X0) * p) / T / 3));
      for (let t = 0; t <= T; t += p) parts.push(svg('circle', { cx: x(t).toFixed(1), cy: y, r: r.toFixed(1), style: `fill:${COL[i]}` }));
    });
    pic.replaceChildren(...parts);
    pic.setAttribute('aria-label', `A time line of ${T} seconds. The lights blink every ${per.join(', ')} seconds. They all blink together every ${L} seconds.`);
    formula.replaceChildren(`lcm(${per.join(', ')}) = `, h('span', { style: 'color:var(--tc)' }, String(L)));
    const lists = per.map((p, i) => `${NAME[i]}: ${Array.from({ length: Math.min(4, L / p) }, (_, k) => p * (k + 1)).join(', ')}${L / p > 4 ? ' and so on' : ''}`).join('. ');
    const pair = per.length === 2 ? ` And gcd(${per[0]}, ${per[1]}) = ${G}: gcd × lcm = ${G} × ${L} = ${per[0]} × ${per[1]}.` : '';
    note.textContent = `${lists}. The first time in ${per.length === 2 ? 'both' : 'all three'} lists is ${L} s, so they blink together every ${L} seconds.${pair}`;
  }
  draw();
}
