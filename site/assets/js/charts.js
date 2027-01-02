// charts.js: small SVG and HTML charts shared by pages. No chart library.
import { h, svg, url } from './core.js';

const TOPIC_VAR = (id) => `var(--t-${id})`;

/** Horizontal stacked bar with a legend. segments: [{ label, value, colour }] */
export function stackedBar(segments, { caption, unit = '' } = {}) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  return h('figure', { class: 'figure' },
    h('div', { class: 'stacked', role: 'img', 'aria-label': segments.map((s) => `${s.label} ${s.value}${unit}`).join(', ') },
      segments.map((s) => h('span', { style: `width:${(s.value / total) * 100}%;--tc:${s.colour}`, title: `${s.label}: ${s.value}${unit}` }))),
    h('div', { class: 'legend', style: 'margin-top:10px' },
      segments.map((s) => h('span', { style: `--kc:${s.colour}` }, h('i'), `${s.label} ${s.value}${unit}`))),
    caption ? h('figcaption', {}, caption) : null);
}

/** How often each topic appears in a set of first-round papers. */
export function topicMix(bank, { from = 2017, to = 2026 } = {}) {
  const counts = {};
  let n = 0;
  for (const p of bank.problems) {
    const paper = bank.papersById[p.paper];
    if (paper.round !== 'first' || paper.year < from || paper.year > to) continue;
    counts[p.topic] = (counts[p.topic] || 0) + 1; n += 1;
  }
  const segments = bank.tracks.filter((t) => counts[t.id])
    .map((t) => ({ label: t.short, value: Math.round((counts[t.id] / n) * 100), colour: TOPIC_VAR(t.id), count: counts[t.id] }))
    .sort((a, b) => b.count - a.count);
  return { segments, n, from, to };
}

/** Where you lose points: right/wrong bars per topic from your marks. Null when nothing is marked yet.
    The order is by points, not by share wrong: your share wrong, times the points the topic has in an average first-round paper.
    Logic is worth about 3 of the 36 points and counting about 11, so the same share costs much more in counting. */
const ENOUGH = 5; // with fewer marks in a topic, a number of points says nothing
export function weakTopicBars(bank, marks, { from = 2017, to = 2026 } = {}) {
  const stats = {}; const worth = {}; const years = new Set();
  for (const p of bank.problems) {
    const paper = bank.papersById[p.paper];
    if (paper.round !== 'first' || paper.year < from || paper.year > to) continue;
    worth[p.topic] = (worth[p.topic] || 0) + p.points; years.add(paper.year);
  }
  for (const p of bank.problems) {
    const m = marks[p.id];
    if (m !== 'right' && m !== 'wrong') continue;
    stats[p.topic] ??= { right: 0, wrong: 0 };
    stats[p.topic][m] += 1;
  }
  const rows = Object.entries(stats).map(([topic, s]) => {
    const n = s.right + s.wrong;
    return { topic, ...s, n, lost: n >= ENOUGH ? (s.wrong / n) * ((worth[topic] || 0) / (years.size || 1)) : null };
  }).sort((a, b) => (b.lost ?? -1) - (a.lost ?? -1) || (b.wrong / b.n) - (a.wrong / a.n) || b.n - a.n);
  if (!rows.length) return null;
  const name = (r) => bank.tracksById[r.topic]?.short || r.topic;
  const bars = h('div', { class: 'bars' }, rows.map((r) => h('div', { class: 'bar-row', 'data-topic': r.topic },
    h('span', {}, r.wrong
      ? h('a', { class: 'tag', 'data-topic': r.topic, href: url(`practice.html?topic=${r.topic}&status=wrong`), 'aria-label': `${name(r)}: redo the wrong problems` }, name(r))
      : h('span', { class: 'tag', 'data-topic': r.topic }, name(r))),
    h('div', { class: 'bar-track', role: 'img', 'aria-label': `${r.right} right, ${r.wrong} wrong` },
      h('span', { class: 'bar-good', style: `width:${(r.right / r.n) * 100}%` }),
      h('span', { class: 'bar-bad', style: `width:${(r.wrong / r.n) * 100}%` })),
    h('span', { class: 'bar-note' }, h('strong', {}, r.lost === null ? 'few marks' : r.lost < 0.05 ? '0 points' : `−${r.lost.toFixed(1)} points`),
      h('span', { class: 'small muted' }, `${r.right} of ${r.n} right`)))));
  return h('div', {}, bars, h('p', { class: 'small muted', style: 'margin:var(--s4) 0 0' },
    `“−3.0 points” means: in an average part 1 (36 points), this topic costs you about 3 points. It is your share of wrong answers, times the points that the topic has in an average paper (${from}–${to}). The worst topic comes first. Tap a topic to redo its wrong problems.`));
}

/** Stacked bars of saved mock scores, with the winners' band. The labels stay readable on a phone (about half size),
    and the legend explains the band, so a high bar never hides its name. */
export function scoreChart(mocks, config) {
  const ex = config.exam;
  const perPerson = config.winningTeams.map((t) => t.points / ex.teamSize);
  const lo = Math.min(...perPerson); const hi = Math.max(...perPerson);
  const W = 640; const H = 330; const L = 40; const B = 38; const T = 34;
  const n = Math.max(mocks.length, 5);
  const bw = Math.min(44, ((W - L - 10) / n) * 0.6);
  const sy = (v) => T + (H - T - B) * (1 - v / ex.total);
  const sx = (i) => L + ((i + 0.5) * (W - L - 10)) / n;
  const g = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', style: 'max-width:680px', 'aria-label': `Mock scores: ${mocks.map((m) => m.total).join(', ')} out of ${ex.total}. Winning teams scored ${lo.toFixed(0)} to ${hi.toFixed(0)} per person.` });
  g.append(svg('rect', { x: L, y: sy(hi), width: W - L - 10, height: sy(lo) - sy(hi), style: 'fill:var(--good-soft)' }));
  [0, 10, 20, 30, 40, 46].forEach((t) => {
    g.append(svg('line', { x1: L, x2: W - 10, y1: sy(t), y2: sy(t), class: 'd-muted', style: 'stroke-width:1' }));
    g.append(svg('text', { x: L - 8, y: sy(t) + 6, 'text-anchor': 'end', class: 'd-text d-text--muted', style: 'font-size:18px' }, String(t)));
  });
  mocks.forEach((m, i) => {
    const parts = [
      [m.aRight * ex.part1.aPoints, 'var(--t-counting)'],
      [m.bRight * ex.part1.bPoints, 'var(--t-geometry)'],
      [m.part2 || 0, 'var(--t-algebra)'],
    ];
    let at = 0;
    parts.forEach(([v, c]) => {
      if (v > 0) g.append(svg('rect', { x: sx(i) - bw / 2, y: sy(at + v), width: bw, height: sy(at) - sy(at + v), style: `fill:${c}` }));
      at += v;
    });
    g.append(svg('text', { x: sx(i), y: sy(m.total) - 8, 'text-anchor': 'middle', class: 'd-text', style: 'font-size:20px;font-weight:700' }, String(m.total)));
    g.append(svg('text', { x: sx(i), y: H - 10, 'text-anchor': 'middle', class: 'd-text d-text--muted', style: 'font-size:18px' }, m.label || `#${i + 1}`));
  });
  return h('figure', { class: 'figure' }, g,
    h('div', { class: 'legend', style: 'margin-top:8px' },
      h('span', { style: '--kc:var(--t-counting)' }, h('i'), 'A-problems'),
      h('span', { style: '--kc:var(--t-geometry)' }, h('i'), 'B-problems'),
      h('span', { style: '--kc:var(--t-algebra)' }, h('i'), 'Part 2'),
      h('span', { style: '--kc:color-mix(in srgb, var(--good) 35%, transparent)' }, h('i'), `Winning teams, per person: ${lo.toFixed(0)} to ${hi.toFixed(0)}`)));
}

/** The 46 points of the WOB as one bar. */
export function pointsSplit(config) {
  const ex = config.exam;
  return stackedBar([
    { label: `${ex.part1.aCount} A-problems ×${ex.part1.aPoints} =`, value: ex.part1.aCount * ex.part1.aPoints, colour: 'var(--t-counting)' },
    { label: `${ex.part1.bCount} B-problems ×${ex.part1.bPoints} =`, value: ex.part1.bCount * ex.part1.bPoints, colour: 'var(--t-geometry)' },
    { label: 'Part 2 =', value: ex.part2.max, colour: 'var(--t-algebra)' },
  ], { caption: `Total ${ex.total} points per person. Part 1: ${ex.part1.minutes} minutes. Part 2: ${ex.part2.minutes} minutes.` });
}
