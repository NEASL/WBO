// Sequence: an arithmetic sequence as bars. Set the first term, the step and the number of terms.
// "Pair them up" lays a second copy upside down on top: together they make a rectangle, so the sum is n × (first + last) / 2.
// Markup: <div data-widget="sequence" data-a="4" data-d="3" data-n="6"></div>   (a: 0 to 20, d: 0 to 9, n: 2 to 20)
export default function mount(el, { h, svg }) {
  const num = (v, lo, hi, d) => (v === undefined || v === '' || !Number.isFinite(Number(v)) ? d : Math.min(hi, Math.max(lo, Math.round(Number(v)))));
  const st = { a: num(el.dataset.a, 0, 20, 4), d: num(el.dataset.d, 0, 9, 3), n: num(el.dataset.n, 2, 20, 6), pair: false };
  const range = (label, key, lo, hi) => {
    const out = h('output', {});
    const input = h('input', { type: 'range', min: String(lo), max: String(hi), step: '1', value: String(st[key]), 'aria-label': label });
    input.addEventListener('input', () => { st[key] = Number(input.value); draw(); });
    return { out, input, node: h('label', { class: 'tree-counter__control' }, h('span', {}, `${label}: `), out, input) };
  };
  const ctl = [range('First term', 'a', 0, 20), range('Step', 'd', 0, 9), range('Number of terms', 'n', 2, 20)];
  const pair = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, 'Pair them up');
  pair.addEventListener('click', () => { st.pair = !st.pair; draw(); });
  const pic = svg('svg', { viewBox: '0 0 640 270', role: 'img' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, ...ctl.map((c) => c.node)), h('div', { class: 'row' }, pair),
    h('div', { class: 'figure' }, pic), formula, note);

  function draw() {
    const { a, d, n } = st; const last = a + (n - 1) * d; const sum = (n * (a + last)) / 2;
    ctl.forEach((c, i) => { c.out.textContent = String([a, d, n][i]); });
    pair.setAttribute('aria-pressed', String(st.pair));
    const X0 = 40; const W = 560; const Y0 = 236; const top = 20;
    const scale = (Y0 - top) / Math.max(1, st.pair ? a + last : last);
    const bw = W / n; const gap = Math.min(6, bw * 0.15);
    const digits = String(last).length; const fits = (w) => Math.min(19, Math.floor((w - 4) / (0.6 * digits)));
    const every = fits(bw) >= 17; const fs = every ? fits(bw) : fits(2 * bw); // narrow bars: label every second one, and the last
    const parts = [svg('line', { x1: X0, y1: Y0, x2: X0 + W, y2: Y0, class: 'd-line', style: 'stroke:var(--muted)' })];
    for (let i = 0; i < n; i += 1) {
      const v = a + i * d; const x = X0 + i * bw + gap / 2; const hgt = v * scale;
      parts.push(svg('rect', { x: x.toFixed(1), y: (Y0 - hgt).toFixed(1), width: (bw - gap).toFixed(1), height: hgt.toFixed(1), rx: 3, class: 'd-soft', style: '--tc:var(--t-algebra)' }));
      if (st.pair) {
        const w2 = a + (n - 1 - i) * d; const h2 = w2 * scale; // the same terms in reverse order, on top
        parts.push(svg('rect', { x: x.toFixed(1), y: (Y0 - hgt - h2).toFixed(1), width: (bw - gap).toFixed(1), height: h2.toFixed(1), rx: 3, class: 'd-soft', style: '--tc:var(--t-counting)' }));
      }
      if (every || i === n - 1 || (i % 2 === 0 && i < n - 2)) parts.push(svg('text', { x: (x + (bw - gap) / 2).toFixed(1), y: Y0 + 22, 'text-anchor': 'middle', class: 'd-text', style: `font-size:${fs}px` }, String(v)));
    }
    if (st.pair) parts.push(svg('line', { x1: X0, y1: (Y0 - (a + last) * scale).toFixed(1), x2: X0 + W, y2: (Y0 - (a + last) * scale).toFixed(1), class: 'd-line', style: 'stroke:var(--t-counting);stroke-dasharray:6 5' }));
    pic.replaceChildren(...parts);
    pic.setAttribute('aria-label', `${n} bars for the terms ${a}, ${a + d}, … up to ${last}.${st.pair ? ` A reversed copy on top makes every column ${a + last} high.` : ''}`);
    formula.replaceChildren(`Term ${n} = ${a} + ${n - 1} × ${d} = `, h('span', { style: 'color:var(--t-algebra)' }, String(last)));
    note.textContent = st.pair
      ? `Every column is now first + last = ${a} + ${last} = ${a + last}. ${n} columns make ${n} × ${a + last} = ${n * (a + last)}: two copies. So the sum is ${n * (a + last)} / 2 = ${sum}.`
      : `From term 1 to term ${n} you take ${n - 1} step${n === 2 ? '' : 's'} of ${d}. The sum of all ${n} terms is ${sum}. Press "Pair them up" to see why.`;
  }
  draw();
}
