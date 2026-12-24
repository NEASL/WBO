// Clock mod: a wheel with n positions, numbered 0 to n − 1.
// Steps mode: walk N steps from position 0. Every n steps is a full turn, so you land on the remainder of N ÷ n.
// Powers mode: the last digits of b, b², b³, … on a wheel of the 10 digits. They run around a short cycle.
// Markup: <div data-widget="clock-mod" data-n="7" data-steps="100" data-labels="Mon,Tue,Wed,Thu,Fri,Sat,Sun" data-unit="Days"></div>
//         (data-labels is optional and fixes n; without it, a slider sets n from 2 to 12. data-unit names the steps slider)
//         <div data-widget="clock-mod" data-mode="powers" data-base="2" data-power="10"></div>
const CX = 320; const CY = 160; const R = 128;
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (k) => String(k).split('').map((d) => SUP[Number(d)]).join('');

export default function mount(el, { h, svg }) {
  const num = (v, lo, hi, d) => (v === undefined || v === '' || !Number.isFinite(Number(v)) ? d : Math.min(hi, Math.max(lo, Math.round(Number(v)))));
  const powers = el.dataset.mode === 'powers';
  const labels = (el.dataset.labels || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 12);
  const st = powers ? { n: 10, b: num(el.dataset.base, 2, 9, 2), k: num(el.dataset.power, 1, 20, 10) }
    : { n: labels.length >= 2 ? labels.length : num(el.dataset.n, 2, 12, 7), N: num(el.dataset.steps, 0, 100, 100) };
  const name = (i) => (labels.length === st.n ? labels[i] : String(i));

  const range = (label, key, lo, hi) => {
    const out = h('output', {});
    const input = h('input', { type: 'range', min: String(lo), max: String(hi), step: '1', value: String(st[key]), 'aria-label': label });
    input.addEventListener('input', () => { st[key] = Number(input.value); draw(); });
    return { out, input, node: h('label', { class: 'tree-counter__control' }, h('span', {}, `${label}: `), out, input) };
  };
  const controls = powers ? [range('Base b', 'b', 2, 9), range('Power k', 'k', 1, 20)]
    : [labels.length >= 2 ? null : range('Positions n', 'n', 2, 12), range(el.dataset.unit || 'Steps N', 'N', 0, 100)].filter(Boolean);
  const pic = svg('svg', { viewBox: '0 0 640 320', role: 'img' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, ...controls.map((c) => c.node)), h('div', { class: 'figure' }, pic), formula, note);

  const at = (i, n, r = R) => { const a = (-90 + (360 * i) / n) * (Math.PI / 180); return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
  const f1 = (x) => x.toFixed(1);

  function wheel(n, hot, extra) {
    const big = labels.length === n && labels.some((t) => t.length > 2);
    const nodes = [];
    for (let i = 0; i < n; i += 1) {
      const [x, y] = at(i, n);
      const on = i === hot;
      nodes.push(svg('circle', { cx: f1(x), cy: f1(y), r: big ? 27 : 23, class: on ? 'd-strong' : 'd-box', style: on ? null : 'stroke-width:1.5' }),
        svg('text', { x: f1(x), y: f1(y + 6), 'text-anchor': 'middle', class: 'd-text', style: `font-size:${big ? 18 : 19}px;font-weight:${on ? 700 : 500};${on ? 'fill:var(--surface)' : ''}` }, name(i)));
    }
    pic.replaceChildren(svg('circle', { cx: CX, cy: CY, r: R, class: 'd-muted' }), ...extra, ...nodes);
  }
  const center = (big, small) => [
    svg('text', { x: CX, y: CY, 'text-anchor': 'middle', class: 'd-text', style: 'font-size:36px;font-weight:700;fill:var(--tc)' }, big),
    svg('text', { x: CX, y: CY + 30, 'text-anchor': 'middle', class: 'd-text d-text--muted', style: 'font-size:18px' }, small)];

  function drawSteps() {
    const { n, N } = st; const q = Math.floor(N / n); const r = N % n;
    const extra = [];
    if (r > 0) {
      const [x0, y0] = at(0, n); const [x1, y1] = at(r, n);
      extra.push(svg('path', { d: `M ${f1(x0)} ${f1(y0)} A ${R} ${R} 0 ${2 * r > n ? 1 : 0} 1 ${f1(x1)} ${f1(y1)}`, class: 'd-line', style: 'stroke:var(--tc);stroke-width:6' }));
    }
    extra.push(...center(name(r), `after ${q} full turn${q === 1 ? '' : 's'}`));
    wheel(n, r, extra);
    pic.setAttribute('aria-label', `A wheel with ${n} positions. ${N} steps from ${name(0)} make ${q} full turns and ${r} more steps, to ${name(r)}.`);
    formula.replaceChildren(`${N} = ${q} × ${n} + `, h('span', { style: 'color:var(--tc)' }, String(r)));
    const turns = `${q} full turn${q === 1 ? '' : 's'} of ${n} steps bring${q === 1 ? 's' : ''} you back to ${name(0)}.`;
    if (q === 0) note.textContent = `${N} is less than ${n}: no full turn yet. You land on ${name(r)}.`;
    else if (r === 0) note.textContent = `${turns} No steps are left over, so you stay on ${name(0)}. The remainder is 0.`;
    else note.textContent = `${turns} Then ${r} more step${r === 1 ? '' : 's'}: you land on ${name(r)}. Only the remainder ${r} matters.`;
  }

  function drawPowers() {
    const { b, k } = st; const cyc = [];
    for (let d = b % 10; !cyc.includes(d); d = (d * b) % 10) cyc.push(d);
    const L = cyc.length; const q = Math.floor(k / L); const r = k % L; const d = cyc[(k - 1) % L];
    const extra = [];
    cyc.forEach((c, i) => { // an arrow from each digit of the cycle to the next one
      if (L === 1) return;
      const [px, py] = at(c, 10); const [qx, qy] = at(cyc[(i + 1) % L], 10);
      const len = Math.hypot(qx - px, qy - py); const ux = (qx - px) / len; const uy = (qy - py) / len; const vx = -uy * 5; const vy = ux * 5;
      const ex = qx - ux * 29 + vx; const ey = qy - uy * 29 + vy;
      extra.push(svg('line', { x1: f1(px + ux * 27 + vx), y1: f1(py + uy * 27 + vy), x2: f1(ex - ux * 6), y2: f1(ey - uy * 6), class: 'd-line', style: 'stroke:var(--tc);stroke-width:2' }),
        svg('path', { d: `M ${f1(ex)} ${f1(ey)} L ${f1(ex - ux * 11 + vx)} ${f1(ey - uy * 11 + vy)} L ${f1(ex - ux * 11 - vx)} ${f1(ey - uy * 11 - vy)} Z`, style: 'fill:var(--tc)' }));
    });
    wheel(10, d, extra);
    const full = (BigInt(b) ** BigInt(k)).toString();
    pic.setAttribute('aria-label', `The ten digits on a wheel. The last digits of the powers of ${b} run around the cycle ${cyc.join(', ')}. ${b} to the power ${k} ends in ${d}.`);
    formula.replaceChildren(`${b}${sup(k)} = ${full.length <= 12 ? full : `…${full.slice(-6)}`}: it ends in `, h('span', { style: 'color:var(--tc)' }, String(d)));
    const seq = Array.from({ length: Math.min(k, 12) }, (_, i) => cyc[i % L]).join(', ');
    note.textContent = L === 1 ? `Every power of ${b} ends in ${d}. Last digits: ${seq}.`
      : `Last digits: ${seq}${k > 12 ? ' and so on' : ''}. They repeat every ${L}: ${cyc.join(', ')}.${k > L ? ` ${k} = ${q} × ${L} + ${r}, so ${b}${sup(k)} ends like ${b}${sup(r || L)}: in ${d}.` : ''}`;
  }

  function draw() {
    controls.forEach((c) => { c.out.textContent = c.input.value; });
    if (powers) drawPowers(); else drawSteps();
  }
  draw();
}
