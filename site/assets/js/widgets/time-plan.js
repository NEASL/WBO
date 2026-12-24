// Time plan: a sample paper on a time line. Choose when to skip: never, or after a few stuck minutes.
// First pass in order: a problem that needs more than the limit is left after that many minutes. If some minutes end
// in ? (A5:12?), those problems are the stuck ones (no plan): only they are skipped, however long the others are. Second pass: the
// skipped problems, least time left first; coming back costs 1 minute of reading again. The last minute is kept
// for guesses: each empty A-answer is worth 2 × 1/5 = 0.4 points on average. The minutes are made up, to show the idea.
// Markup: <div data-widget="time-plan" data-paper="A1:2,A2:3,B1:6" data-minutes="60" data-skips="0,3,5,8"></div>
//   (the minutes each problem would take you, ? = no plan; A = 2 points, B = 5 points; 0 in data-skips means "never skip")
const COL = { A: 'var(--t-counting)', B: 'var(--t-algebra)' };

export default function mount(el, { h, svg }) {
  const paper = (el.dataset.paper || 'A1:2,A2:3,A3:2,A4:4,A5:12,A6:3,A7:5,A8:20,B1:6,B2:7,B3:25,B4:9').split(',').map((x) => {
    const [name, m = ''] = x.split(':'); return { name: name.trim(), need: Math.max(1, parseInt(m, 10) || 1), pts: name.trim()[0] === 'B' ? 5 : 2, stuck: m.trim().endsWith('?') };
  });
  const stuck = paper.filter((p) => p.stuck).map((p) => p.name); // when some are marked, only those are skipped
  const total = Math.min(120, Math.max(10, Number(el.dataset.minutes) || 60));
  const skips = (el.dataset.skips || '0,2,3,5,8').split(',').map(Number).filter((v) => Number.isFinite(v) && v >= 0);
  let skip = skips[0] || 0;
  const chips = skips.map((s) => {
    const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, s ? `Skip after ${s} min` : 'Never skip');
    b.addEventListener('click', () => { skip = s; draw(); });
    return { b, s };
  });
  const pic = svg('svg', { viewBox: '0 0 640 204', role: 'img' });
  const list = h('div', { class: 'chips', 'aria-label': 'What happened to each problem' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', style: 'margin-top:var(--s2)', 'aria-live': 'polite' });
  el.append(h('div', { class: 'chips', role: 'group', 'aria-label': 'When do you skip?' }, ...chips.map((c) => c.b)),
    h('div', { class: 'figure' }, pic), formula, list, note);

  function plan() { // returns the time slices, what got solved, and the minute the first pass ended
    const end = total - 1; let t = 0; const slices = []; const left = []; const solved = new Map();
    paper.forEach((p) => {
      if (t >= end) return;
      const use = Math.min(skip && p.need > skip && (!stuck.length || p.stuck) ? skip : p.need, end - t);
      slices.push({ p, t, use, pass: 1, done: use === p.need }); t += use;
      if (use === p.need) solved.set(p.name, 1); else if (skip) left.push({ p, rest: p.need - use + 1 });
    });
    const firstEnd = t;
    left.sort((a, b) => a.rest - b.rest).forEach(({ p, rest }) => {
      if (t + rest <= end) { slices.push({ p, t, use: rest, pass: 2, done: true }); t += rest; solved.set(p.name, 2); }
    });
    return { slices, solved, firstEnd };
  }

  function draw() {
    chips.forEach((c) => c.b.setAttribute('aria-pressed', String(c.s === skip)));
    const { slices, solved, firstEnd } = plan();
    const X0 = 68; const W = 556; const x = (m) => X0 + (W * m) / total;
    const parts = [svg('text', { x: X0 - 10, y: 56, 'text-anchor': 'end', class: 'd-text d-text--muted', style: 'font-size:18px' }, 'Pass 1'),
      svg('text', { x: X0 - 10, y: 116, 'text-anchor': 'end', class: 'd-text d-text--muted', style: 'font-size:18px' }, 'Pass 2')];
    slices.forEach(({ p, t, use, pass, done }) => {
      const y = pass === 1 ? 30 : 90; const col = COL[p.name[0]] || COL.A;
      parts.push(svg('rect', { x: x(t) + 1, y, width: Math.max(2, x(t + use) - x(t) - 2), height: 40, rx: 6, class: 'd-soft',
        style: `--tc:${col}${done ? '' : ';stroke-dasharray:4 3;fill:transparent'}` }));
      if (x(t + use) - x(t) >= 26) parts.push(svg('text', { x: (x(t) + x(t + use)) / 2, y: y + 26, 'text-anchor': 'middle', class: 'd-text', style: `font-size:17px;font-weight:700;fill:${col}` }, p.name));
    });
    parts.push(svg('rect', { x: x(total - 1) + 1, y: 90, width: x(total) - x(total - 1) - 2, height: 40, rx: 4, style: 'fill:var(--muted);opacity:0.5' }),
      svg('line', { x1: X0, y1: 146, x2: X0 + W, y2: 146, class: 'd-line', style: 'stroke:var(--muted);stroke-width:1.5' }));
    for (let m = 0; m <= total; m += 10) {
      parts.push(svg('line', { x1: x(m), y1: 146, x2: x(m), y2: 153, class: 'd-line', style: 'stroke:var(--muted);stroke-width:1.5' }),
        svg('text', { x: x(m), y: 173, 'text-anchor': 'middle', class: 'd-text d-text--muted', style: 'font-size:18px' }, `${m}`));
    }
    parts.push(svg('text', { x: X0 + W, y: 197, 'text-anchor': 'end', class: 'd-text d-text--muted', style: 'font-size:18px' }, 'minutes · grey: guesses'));
    pic.replaceChildren(...parts);
    const pts = paper.filter((p) => solved.has(p.name)).reduce((a, p) => a + p.pts, 0);
    const guesses = paper.filter((p) => !solved.has(p.name) && p.name[0] === 'A');
    const nA = paper.filter((p) => solved.has(p.name) && p.name[0] === 'A').length; const nB = solved.size - nA;
    formula.textContent = `${nA} A × 2 + ${nB} B × 5 = ${pts} points${guesses.length ? ` + ${guesses.length} guess${guesses.length > 1 ? 'es' : ''} ≈ ${(pts + 0.4 * guesses.length).toFixed(1)}` : ''}`;
    list.replaceChildren(...paper.map((p) => {
      const s = solved.get(p.name); const guess = !s && p.name[0] === 'A';
      return h('span', { class: `tag ${s ? 'tag--good' : guess ? 'tag--warn' : 'tag--plain'}` }, `${p.name} ${s === 1 ? '✓' : s === 2 ? '✓ later' : guess ? 'guess' : '–'}`);
    }));
    const missed = paper.filter((p) => !solved.has(p.name)).map((p) => p.name);
    note.textContent = skip
      ? `${stuck.length ? `You skip only the problems without a plan (${stuck.join(', ')}). ` : ''}Pass 1 gives every problem a first look and ends at minute ${firstEnd}. Pass 2 takes the skipped ones with the least time left first (+1 minute to read again). Not solved: ${missed.join(', ') || 'none'}.`
      : `In order, without skipping, the slow problems eat the clock. Not solved: ${missed.join(', ')}. Now press "Skip after 3 min".`;
    pic.setAttribute('aria-label', `A time line of ${total} minutes. ${solved.size} problems solved, ${pts} points.`);
  }
  draw();
}
