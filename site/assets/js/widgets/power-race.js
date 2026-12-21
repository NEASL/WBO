// Power race: two powers a^m and b^n as rows of hops on a ruler where every ×10 has the same length.
// Each hop multiplies by the base, so the row that lands further right is the bigger number (exact, with BigInt).
// "Group the hops" makes the exponents alike: with g = gcd(m, n), a^m = (a^(m/g))^g and b^n = (b^(n/g))^g, so one group decides.
// Markup: <div data-widget="power-race" data-a="2,10" data-b="10,3" data-max="40"></div>   (bases 2 to 12, exponents 1 to max; max 10 to 60)
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (k) => String(k).replace(/\d/g, (d) => SUP[d]);
const gcd = (x, y) => (y ? gcd(y, x % y) : x);
const big = (b, e) => BigInt(b) ** BigInt(e);
const group3 = (s) => (s.length < 5 ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f')); // 1024, 1 073 741 824
const say = (v) => { const s = v.toString(); return s.length <= 15 ? group3(s) : `a ${s.length}-digit number`; };

export default function mount(el, { h, svg }) {
  const int = (v, d) => (v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Math.round(Number(v)) : d);
  const max = Math.min(60, Math.max(10, int(el.dataset.max, 40)));
  const pair = (s, d) => { const [b, e] = String(s || '').split(','); return { b: Math.min(12, Math.max(2, int(b, d[0]))), e: Math.min(max, Math.max(1, int(e, d[1]))) }; };
  const st = { A: pair(el.dataset.a, [2, 10]), B: pair(el.dataset.b, [10, 3]), group: false };
  const COL = { A: 'var(--t-counting)', B: 'var(--t-algebra)' };

  const range = (row, key, label, min, top) => {
    const out = h('output', {});
    const input = h('input', { type: 'range', min: String(min), max: String(top), step: '1', 'aria-label': label });
    input.addEventListener('input', () => { st[row][key] = Number(input.value); draw(); });
    return { row, key, out, input, node: h('label', { class: 'tree-counter__control', style: `border-left:4px solid ${COL[row]}` }, h('span', {}, `${label}: `), out, input) };
  };
  const ranges = [range('A', 'b', 'A, base', 2, 12), range('A', 'e', 'A, exponent', 1, max), range('B', 'b', 'B, base', 2, 12), range('B', 'e', 'B, exponent', 1, max)];
  const chip = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, 'Group the hops');
  chip.addEventListener('click', () => { st.group = !st.group; draw(); });
  const pic = svg('svg', { viewBox: '0 0 640 262', role: 'img' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, ranges[0].node, ranges[1].node), h('div', { class: 'tree-counter__controls' }, ranges[2].node, ranges[3].node),
    h('div', { class: 'row' }, chip), h('div', { class: 'figure' }, pic), formula, note);

  const X0 = 40; const W = 560; const RULER = 214;
  const text = (x, y, s, style = '', anchor = 'middle') => svg('text', { x: x.toFixed(1), y, 'text-anchor': anchor, class: 'd-text',
    style: `font-size:20px;paint-order:stroke;stroke:var(--surface);stroke-width:5px;stroke-linejoin:round;${style}` }, s);

  function draw() {
    const { A, B } = st; const g = gcd(A.e, B.e); const grouped = st.group && g > 1;
    ranges.forEach((r) => { r.input.value = String(st[r.row][r.key]); r.out.textContent = String(st[r.row][r.key]); });
    chip.setAttribute('aria-pressed', String(st.group));
    const L = { A: A.e * Math.log10(A.b), B: B.e * Math.log10(B.b) }; const D = Math.max(L.A, L.B, 1);
    const px = (decades) => X0 + (W * decades) / D;
    const parts = [svg('line', { x1: X0, y1: RULER, x2: X0 + W, y2: RULER, class: 'd-line' })]; const names = [];
    const every = Math.max(1, Math.ceil(D / 8));
    for (let k = 0; k <= Math.floor(D); k += 1) {
      parts.push(svg('line', { x1: px(k).toFixed(1), y1: RULER - 7, x2: px(k).toFixed(1), y2: RULER + 7, class: 'd-line', style: 'stroke-width:1.5' }));
      if (k % every === 0) parts.push(text(px(k), RULER + 32, k === 0 ? '1' : k <= 3 ? String(10 ** k) : `10${sup(k)}`, 'fill:var(--muted)'));
    }
    [['A', 86], ['B', 170]].forEach(([row, y]) => {
      const { b, e } = st[row]; const step = Math.log10(b); const size = grouped ? e / g : 0;
      const lift = Math.min(34, 0.5 * (px(step) - px(0)) + 4); // the height of one hop
      for (let i = 0; i < e; i += 1) {
        const x1 = px(i * step); const x2 = px((i + 1) * step); const odd = grouped && Math.floor(i / size) % 2 === 1;
        parts.push(svg('path', { d: `M ${x1.toFixed(1)} ${y} Q ${((x1 + x2) / 2).toFixed(1)} ${(y - 2 * lift).toFixed(1)} ${x2.toFixed(1)} ${y}`,
          class: 'd-line', style: `stroke:${COL[row]};stroke-width:${odd ? 1.5 : 2.5};${odd ? 'stroke-dasharray:4 4' : ''}` }));
      }
      const end = px(e * step); const right = end <= 500; // the name goes right of the end, or below it on the left
      parts.push(svg('line', { x1: end.toFixed(1), y1: y, x2: end.toFixed(1), y2: RULER, class: 'd-line', style: `stroke:${COL[row]};stroke-width:1.5;stroke-dasharray:5 5` }),
        svg('circle', { cx: end.toFixed(1), cy: y, r: 6, style: `fill:${COL[row]}` }),
        names[names.push(text(right ? end + 12 : end - 10, right ? y + 7 : y + 26, `${row}: ${b}${sup(e)}`, `font-weight:700;fill:${COL[row]}`, right ? 'start' : 'end')) - 1]);
      if (grouped) parts.push(text(px((size * step) / 2), y - lift - 10, `×${say(big(b, size))}`, `font-size:17px;font-weight:700;fill:${COL[row]}`));
    });
    pic.replaceChildren(...parts);
    for (const t of names) { // a card-coloured box behind each name, so a dashed line never runs through it
      const bb = t.getBBox();
      if (bb.width) t.before(svg('rect', { x: (bb.x - 4).toFixed(1), y: (bb.y - 1).toFixed(1), width: (bb.width + 8).toFixed(1), height: (bb.height + 2).toFixed(1), rx: 4, style: 'fill:var(--surface)' }));
    }

    const vA = big(A.b, A.e); const vB = big(B.b, B.e); const cmp = vA > vB ? '>' : vA < vB ? '<' : '=';
    const nameA = `${A.b}${sup(A.e)}`; const nameB = `${B.b}${sup(B.e)}`;
    pic.setAttribute('aria-label', `A ruler where every times 10 has the same length. A makes ${A.e} hops of times ${A.b}; B makes ${B.e} hops of times ${B.b}. `
      + (cmp === '=' ? 'They land on the same spot: the numbers are equal.' : `${cmp === '>' ? 'A' : 'B'} lands further right, so it is bigger.`));
    formula.replaceChildren(h('span', { style: `color:${COL.A}` }, nameA), ` = ${say(vA)} ${cmp} ${say(vB)} = `, h('span', { style: `color:${COL.B}` }, nameB));
    if (!st.group) note.textContent = `A makes ${A.e} hops of ×${A.b}, B makes ${B.e} hops of ×${B.b}. On this ruler every ×10 has the same length, so the row that lands further right is bigger.`;
    else if (g === 1) note.textContent = `${A.e} and ${B.e} share no factor, so the hops do not make equal groups. Compare the numbers of digits, or use 2¹⁰ ≈ 10³.`;
    else {
      const gA = big(A.b, A.e / g); const gB = big(B.b, B.e / g);
      const part = (b, k, v) => `${k > 1 ? `(${b}${sup(k)})${sup(g)} = ` : ''}${say(v)}${sup(g)}`;
      note.textContent = `Both rows make ${g} equal groups: ${nameA} = ${part(A.b, A.e / g, gA)} and ${nameB} = ${part(B.b, B.e / g, gB)}. `
        + (gA === gB ? 'The groups are equal, so the numbers are equal.' : `One group decides: ${say(gA > gB ? gA : gB)} is bigger, so ${gA > gB ? nameA : nameB} is bigger.`);
    }
  }
  draw();
}
