// Rates: two taps fill one bath. Set how long each tap needs alone, then move the time slider.
// The water shows each tap's share in its own colour: the rates add up.
// Markup: <div data-widget="rates" data-a="2" data-b="3" data-max="12"></div>   (hours for tap A and tap B alone)
const COL = { A: 'var(--t-algebra)', B: 'var(--t-counting)' };
const gcd = (x, y) => (y ? gcd(y, x % y) : x);
const frac = (n, d) => { const g = gcd(n, d); return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; };
const hm = (min) => { const m = Math.round(min); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };

export default function mount(el, { h, svg }) {
  const max = Math.min(12, Math.max(3, Number(el.dataset.max || 12)));
  const st = { A: Math.min(max, Math.max(1, Number(el.dataset.a || 2))), B: Math.min(max, Math.max(1, Number(el.dataset.b || 3))), t: 60 };
  const fullMin = () => (60 * st.A * st.B) / (st.A + st.B);

  const range = (label, min, hi, key, unit) => {
    const out = h('output', {}, `${st[key]} ${unit}`);
    const input = h('input', { type: 'range', min: String(min), max: String(hi), step: '1', value: String(st[key]), 'aria-label': label });
    input.addEventListener('input', () => { st[key] = Number(input.value); draw(); });
    return { out, input, node: h('label', { class: 'tree-counter__control', style: key === 't' ? null : `border-left:4px solid ${COL[key]}` }, h('span', {}, `${label}: `), out, input) };
  };
  const rA = range('Tap A alone', 1, max, 'A', 'hours');
  const rB = range('Tap B alone', 1, max, 'B', 'hours');
  const rT = range('Time passed', 0, 600, 't', 'min');
  const pic = svg('svg', { viewBox: '0 0 640 230', role: 'img' });
  const sum = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, rA.node, rB.node), h('div', { class: 'tree-counter__controls' }, rT.node),
    h('div', { class: 'figure' }, pic), sum, note);

  function draw() {
    const full = fullMin();
    const tMax = Math.ceil((full * 1.25) / 10) * 10;
    rT.input.max = String(tMax);
    st.t = Math.min(st.t, tMax); rT.input.value = String(st.t);
    rA.out.textContent = `${st.A} hour${st.A === 1 ? '' : 's'}`; rB.out.textContent = `${st.B} hour${st.B === 1 ? '' : 's'}`; rT.out.textContent = hm(st.t);
    const shareA = st.t / 60 / st.A; const shareB = st.t / 60 / st.B;
    const level = Math.min(1, shareA + shareB);
    const partA = level === 1 ? shareA / (shareA + shareB) : shareA; // when full, show each tap's part of the full bath
    const X = 170; const W = 300; const Y = 60; const H = 150;
    const hA = H * partA; const hB = H * level - hA;
    pic.setAttribute('aria-label', `A bath that is ${Math.round(level * 100)} percent full after ${hm(st.t)}.`);
    pic.replaceChildren(
      svg('rect', { x: X, y: Y + H - hA, width: W, height: hA, style: `fill:${COL.A};opacity:0.75` }),
      svg('rect', { x: X, y: Y + H - hA - hB, width: W, height: hB, style: `fill:${COL.B};opacity:0.75` }),
      svg('path', { d: `M ${X} ${Y - 6} V ${Y + H} H ${X + W} V ${Y - 6}`, class: 'd-line', style: 'stroke-width:4' }),
      svg('rect', { x: 196, y: 8, width: 64, height: 22, rx: 6, style: `fill:${COL.A}` }), svg('rect', { x: 222, y: 30, width: 12, height: 22, style: `fill:${COL.A}` }),
      svg('rect', { x: 380, y: 8, width: 64, height: 22, rx: 6, style: `fill:${COL.B}` }), svg('rect', { x: 406, y: 30, width: 12, height: 22, style: `fill:${COL.B}` }),
      svg('text', { x: 186, y: 24, 'text-anchor': 'end', class: 'd-text', style: `font-size:18px;fill:${COL.A};font-weight:700` }, `A: ${frac(1, st.A)} per hour`),
      svg('text', { x: 454, y: 24, class: 'd-text', style: `font-size:18px;fill:${COL.B};font-weight:700` }, `B: ${frac(1, st.B)} per hour`),
      svg('text', { x: X + W + 14, y: Y + H - H * level + 5, class: 'd-text', style: 'font-size:18px;font-weight:700' }, level === 1 ? 'full' : `${Math.round(level * 100)}%`),
      svg('line', { x1: X - 10, y1: Y, x2: X - 4, y2: Y, class: 'd-line' }),
      svg('text', { x: X - 14, y: Y + 5, 'text-anchor': 'end', class: 'd-text d-text--muted', style: 'font-size:18px' }, 'full'));

    const n = st.A + st.B; const d = st.A * st.B;
    sum.replaceChildren(h('span', { style: `color:${COL.A}` }, frac(1, st.A)), ' + ', h('span', { style: `color:${COL.B}` }, frac(1, st.B)),
      ` = ${frac(n, d)} bath${n > d ? 's' : ''} per hour`);
    const exact = Number.isInteger(full / 60) ? '' : ` = ${Number.isInteger(full) ? '' : 'about '}${hm(full)}`;
    note.textContent = `Together the rates add up. A full bath takes 1 ÷ ${frac(n, d)} = ${frac(d, n)} hour${d > n ? 's' : ''}${exact}. `
      + (level === 1 ? 'The bath is full.' : `After ${hm(st.t)} it is ${Math.round(level * 100)}% full.`);
  }
  draw();
}
