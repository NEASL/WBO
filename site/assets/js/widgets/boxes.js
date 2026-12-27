// Boxes: identical balls in boxes. Two modes.
// Share (stars and bars): the balls stand in a row and k − 1 walls cut the row into k boxes. Drag a wall (or use the arrow keys),
// or press "Next way". Every way to share is one row of balls and walls, so you count the ways to place the walls.
//   Markup: <div data-widget="boxes" data-balls="5" data-boxes="3"></div>   (balls 1 to 9, boxes 2 to 4; data-min="1": at least 1 in each box)
// Pigeonhole: tap a box to drop the next ball in it. Keep every box below the goal for as long as you can: k boxes hold
// at most k × (goal − 1) balls, so one more ball always makes the goal.
//   Markup: <div data-widget="boxes" data-mode="pigeon" data-boxes="4" data-goal="2"></div>   (boxes 2 to 12, goal 2 to 4;
//   data-labels="Jan,Feb,…" names the boxes and fixes their number)
import { draggable } from '../drag.js';

const COL = ['var(--t-counting)', 'var(--t-algebra)', 'var(--t-geometry)', 'var(--t-number)'];
const num = (v, lo, hi, d) => (v === undefined || v === '' || !Number.isFinite(Number(v)) ? d : Math.min(hi, Math.max(lo, Math.round(Number(v)))));
function ways(n, k, min) { // every way to share n balls among k boxes, at least min in each; the biggest first box comes first
  if (k === 1) return n >= min ? [[n]] : [];
  const out = [];
  for (let a = n - min * (k - 1); a >= min; a -= 1) ways(n - a, k - 1, min).forEach((w) => out.push([a, ...w]));
  return out;
}
function choose(m, r) { // "7 × 6 ÷ 2 = 21": choose r of m places
  const top = Array.from({ length: r }, (_, i) => m - i);
  const v = top.reduce((a, b) => a * b, 1) / [1, 1, 2, 6][r];
  return r === 1 ? `${m}` : `${top.join(' × ')} ÷ ${[1, 1, 2, 6][r]} = ${v}`;
}
function range(h, label, lo, hi, value, onInput) {
  const out = h('output', {}, String(value));
  const input = h('input', { type: 'range', min: String(lo), max: String(hi), step: '1', value: String(value), 'aria-label': label });
  input.addEventListener('input', () => { out.textContent = input.value; onInput(Number(input.value)); });
  return { out, input, node: h('label', { class: 'tree-counter__control' }, h('span', {}, `${label}: `), out, input) };
}

export default function mount(el, ctx) {
  return el.dataset.mode === 'pigeon' ? pigeon(el, ctx) : share(el, ctx);
}

function share(el, { h, svg }) {
  const st = { n: num(el.dataset.balls, 1, 9, 5), k: num(el.dataset.boxes, 2, 4, 3), min: el.dataset.min === '1' ? 1 : 0, c: [] };
  const rn = range(h, 'Balls', 1, 9, st.n, (v) => { st.n = v; reset(); });
  const rk = range(h, 'Boxes', 2, 4, st.k, (v) => { st.k = v; reset(); });
  const minBtn = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, 'At least 1 in each box');
  minBtn.addEventListener('click', () => { st.min = 1 - st.min; reset(); });
  const next = h('button', { type: 'button', class: 'btn btn--small' }, 'Next way');
  next.addEventListener('click', () => {
    const all = ways(st.n, st.k, st.min);
    st.c = all[(all.findIndex((w) => w.join() === st.c.join()) + 1) % all.length];
    draw();
  });
  const pic = svg('svg', { viewBox: '0 0 640 176', role: 'group' });
  const layer = svg('g', {}); const wallLayer = svg('g', {});
  pic.append(layer, wallLayer);
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, rn.node, rk.node), h('div', { class: 'row' }, minBtn, next),
    h('div', { class: 'figure' }, pic), formula, note);
  let geo = {}; let handles = [];
  const wallAt = (i) => st.c.slice(0, i + 1).reduce((a, b) => a + b, 0) + i; // the slot of wall i in the row

  function reset() {
    if (st.min) st.n = Math.max(st.n, st.k);
    rn.input.min = String(st.min ? st.k : 1); rn.input.value = String(st.n); rn.out.textContent = String(st.n);
    st.c = Array.from({ length: st.k }, (_, i) => Math.floor(st.n / st.k) + (i < st.n % st.k ? 1 : 0)); // an even start
    const slots = st.n + st.k - 1; const w = Math.min(64, 600 / slots);
    geo = { w, x0: 320 - (slots * w) / 2, r: Math.min(19, w * 0.34) };
    handles = Array.from({ length: st.k - 1 }, (_, i) => {
      const g = svg('g', {}, svg('rect', { x: -w / 2, y: 18, width: w, height: 112, style: 'fill:transparent' }),
        svg('rect', { x: -w / 2 + 3, y: 22, width: w - 6, height: 104, rx: 8, class: 'drag-ring' }),
        svg('rect', { x: -4, y: 28, width: 8, height: 92, rx: 4, style: 'fill:var(--ink)' }));
      draggable(pic, g, {
        label: `Wall between box ${'ABCD'[i]} and box ${'ABCD'[i + 1]}`,
        step: w,
        get: () => [geo.x0 + (wallAt(i) + 0.5) * geo.w, 74],
        set: (x) => { // move the wall to the slot under the pointer; only boxes i and i + 1 change
          const left = i === 0 ? -1 : wallAt(i - 1); const both = st.c[i] + st.c[i + 1];
          const ci = Math.min(both - st.min, Math.max(st.min, Math.round((x - geo.x0) / geo.w - 0.5) - left - 1));
          if (ci !== st.c[i]) { st.c[i] = ci; st.c[i + 1] = both - ci; draw(); }
        },
      });
      return g;
    });
    wallLayer.replaceChildren(...handles);
    draw();
  }

  function draw() {
    const { n, k, min, c } = st; const { w, x0, r } = geo;
    minBtn.setAttribute('aria-pressed', String(Boolean(min)));
    const parts = []; let s = 0;
    c.forEach((cnt, i) => {
      const xa = x0 + s * w; const tint = `fill:color-mix(in srgb, ${COL[i]} 14%, transparent)`;
      if (cnt) parts.push(svg('rect', { x: (xa + 3).toFixed(1), y: 46, width: (cnt * w - 6).toFixed(1), height: 56, rx: 14, style: tint }));
      for (let j = 0; j < cnt; j += 1) {
        const given = min && j === 0; // with "at least 1", the first ball of each box is handed out first
        parts.push(svg('circle', { cx: (xa + (j + 0.5) * w).toFixed(1), cy: 74, r: r.toFixed(1),
          style: given ? `fill:none;stroke:${COL[i]};stroke-width:2.5;stroke-dasharray:4 3` : `fill:${COL[i]}` }));
      }
      parts.push(svg('text', { x: (xa + (cnt * w) / 2).toFixed(1), y: 162, 'text-anchor': 'middle', class: 'd-text',
        style: `font-size:22px;font-weight:700;fill:${COL[i]}` }, `${'ABCD'[i]}: ${cnt}`));
      s += cnt + 1;
    });
    layer.replaceChildren(...parts);
    handles.forEach((g, i) => g.setAttribute('transform', `translate(${(x0 + (wallAt(i) + 0.5) * w).toFixed(1)} 0)`));
    const all = ways(n, k, min); const idx = all.findIndex((x) => x.join() === c.join());
    pic.setAttribute('aria-label', `A row of ${n} balls and ${k - 1} wall${k > 2 ? 's' : ''}. ${c.map((v, i) => `Box ${'ABCD'[i]} gets ${v}`).join(', ')}.`);
    const free = n - min * k; const places = free + k - 1;
    const count = choose(places, k - 1); const one = count.split('= ').pop() === '1'; // "2 × 1 ÷ 2 = 1" or "1"
    formula.textContent = `${count} way${one ? '' : 's'}`;
    note.textContent = `${min ? `Each box first gets 1 ball (dashed). The other ${free} ball${free === 1 ? '' : 's'}` : `${n} ball${n === 1 ? '' : 's'}`} and ${k - 1} wall${k > 2 ? 's' : ''} make a row of ${places} place${places === 1 ? '' : 's'}. `
      + `A way to share is a choice of ${k - 1} place${k > 2 ? 's' : ''} for the wall${k > 2 ? 's' : ''}. This row is ${c.join(' + ')} = ${n}: way ${idx + 1} of ${all.length}.`;
  }
  reset();
}

function pigeon(el, { h }) {
  const labels = (el.dataset.labels || '').split(',').map((x) => x.trim()).filter(Boolean).slice(0, 12);
  const st = { k: labels.length >= 2 ? labels.length : num(el.dataset.boxes, 2, 12, 4), g: num(el.dataset.goal, 2, 4, 2), c: [], last: -1 };
  const ctl = [];
  if (labels.length < 2) ctl.push(range(h, 'Boxes', 2, 12, st.k, (v) => { st.k = v; reset(); }));
  ctl.push(range(h, 'A box must get', 2, 4, st.g, (v) => { st.g = v; reset(); }));
  const again = h('button', { type: 'button', class: 'btn btn--small' }, 'Start again');
  const worst = h('button', { type: 'button', class: 'btn btn--small' }, 'Show the worst case');
  again.addEventListener('click', () => reset());
  worst.addEventListener('click', () => { st.c = st.c.map(() => st.g - 1); st.last = -1; draw(); });
  const grid = h('div', { class: 'bx', role: 'group', 'aria-label': 'The boxes: tap one to drop the next ball in it' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'tree-counter__controls' }, ...ctl.map((x) => x.node)), h('div', { class: 'row' }, again, worst), grid, formula, note);
  const name = (i) => labels[i] || String(i + 1);

  function reset() { st.c = Array(st.k).fill(0); st.last = -1; draw(); }
  function draw() {
    const { k, g, c } = st; const total = c.reduce((a, b) => a + b, 0); const most = Math.max(...c);
    const hit = c.findIndex((v) => v >= g); const cap = k * (g - 1);
    grid.replaceChildren(...c.map((v, i) => {
      const b = h('button', { type: 'button', class: `bx-box${v >= g ? ' is-hit' : v === g - 1 ? ' is-full' : ''}`,
        'aria-label': `Box ${name(i)}: ${v} ball${v === 1 ? '' : 's'}${hit < 0 ? '. Drop the next ball here' : ''}` },
      h('span', { class: 'bx-balls', 'aria-hidden': 'true' },
        ...Array.from({ length: v }, (_, j) => h('span', { class: `bx-ball${i === st.last && j === v - 1 ? ' tree-new' : ''}` }))),
      h('span', { class: 'bx-name' }, name(i)));
      b.addEventListener('click', () => { if (hit < 0) { c[i] += 1; st.last = i; draw(); grid.children[i]?.focus(); } });
      return b;
    }));
    worst.disabled = hit >= 0;
    formula.textContent = hit < 0 ? `Balls: ${total} · most in one box: ${most}` : `${k} × ${g - 1} + 1 = ${cap + 1} balls`;
    if (hit >= 0) {
      note.textContent = `Box ${name(hit)} has ${g} balls, at ball ${total}. ` + (total === cap + 1
        ? `That is the best anyone can do: ${k} boxes hold at most ${k} × ${g - 1} = ${cap} balls with no box at ${g}. So ball ${cap + 1} always makes ${g}.`
        : `You could go further: ${k} boxes can hold ${k} × ${g - 1} = ${cap} balls before a box must get ${g}. Press "Start again".`);
    } else if (total === cap) {
      note.textContent = `Every box has ${g - 1}: that is ${cap} balls, and no box has ${g} yet. Where can ball ${cap + 1} go?`;
    } else {
      note.textContent = total ? `No box has ${g} yet. Tap a box for ball ${total + 1}.` : `Tap a box to drop ball 1. Keep every box below ${g} balls for as long as you can.`;
    }
  }
  reset();
}
