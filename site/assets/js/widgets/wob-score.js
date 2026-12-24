// WOB score: move the sliders and see your score out of 46, next to past winning teams.
// Markup: <div data-widget="wob-score" data-a="6" data-b="2" data-p="4"></div>
export default async function mount(el, { h, svg, loadData }) {
  const config = await loadData('config');
  const ex = config.exam;
  const vals = { a: Number(el.dataset.a ?? 5), b: Number(el.dataset.b ?? 2), p: Number(el.dataset.p ?? 3) };
  const parts = [
    { key: 'a', label: 'A-problems right', max: ex.part1.aCount, colour: 'var(--t-counting)', pts: (v) => v * ex.part1.aPoints },
    { key: 'b', label: 'B-problems right', max: ex.part1.bCount, colour: 'var(--t-geometry)', pts: (v) => v * ex.part1.bPoints },
    { key: 'p', label: 'Part 2 points', max: ex.part2.max, colour: 'var(--t-algebra)', pts: (v) => v },
  ];
  const perPerson = config.winningTeams.map((t) => t.points / ex.teamSize);
  const lo = Math.min(...perPerson); const hi = Math.max(...perPerson);

  const controls = h('div', { class: 'tree-counter__controls' });
  const total = h('p', { class: 'stat', 'aria-live': 'polite' });
  const chart = h('div', { class: 'figure' });
  const note = h('p', { class: 'small muted' },
    `Winning teams scored ${lo.toFixed(0)} to ${hi.toFixed(0)} points per person (${config.winningTeams[0].year}–${config.winningTeams.at(-1).year}). The shaded band shows that range.`);
  el.append(controls, total, chart, note);

  parts.forEach((p) => {
    const out = h('output', {}, String(vals[p.key]));
    const r = h('input', { type: 'range', min: '0', max: String(p.max), value: String(vals[p.key]), 'aria-label': p.label });
    r.addEventListener('input', () => { vals[p.key] = Number(r.value); out.textContent = r.value; draw(); });
    controls.append(h('label', { class: 'tree-counter__control', style: `border-left:4px solid ${p.colour}` }, `${p.label}: `, out, ` / ${p.max}`, r));
  });

  function draw() {
    const pts = parts.map((p) => p.pts(vals[p.key]));
    const sum = pts.reduce((a, b) => a + b, 0);
    total.replaceChildren(String(sum), h('small', {}, ` / ${ex.total} points`));
    const W = 640; const x0 = 14; const w = W - 28; const sx = (v) => x0 + (v / ex.total) * w;
    const g = svg('svg', { viewBox: `0 0 ${W} 106`, role: 'img', 'aria-label': `Score ${sum} of ${ex.total}` });
    g.append(svg('rect', { x: sx(lo), y: 6, width: sx(hi) - sx(lo), height: 52, rx: 4, style: 'fill:var(--good-soft)' }));
    g.append(svg('rect', { x: x0, y: 20, width: w, height: 24, rx: 6, style: 'fill:var(--line)' }));
    let at = 0;
    parts.forEach((p, i) => {
      if (pts[i] > 0) g.append(svg('rect', { x: sx(at), y: 20, width: sx(at + pts[i]) - sx(at), height: 24, style: `fill:${p.colour}` }));
      at += pts[i];
    });
    [0, 10, 20, 30, 36, 40, 46].forEach((t) => {
      g.append(svg('line', { x1: sx(t), x2: sx(t), y1: 50, y2: 56, class: 'd-muted' }));
      g.append(svg('text', { x: sx(t), y: 77, 'text-anchor': 'middle', class: 'd-text d-text--muted', style: 'font-size:18px' }, String(t)));
    });
    g.append(svg('text', { x: sx((lo + hi) / 2), y: 99, 'text-anchor': 'middle', class: 'd-text', style: 'font-size:18px;fill:var(--good)' }, 'winners'));
    chart.replaceChildren(g);
  }
  draw();
}
