// Tree counter: a choice tree you can grow. Each level is one choice; the leaves are all outcomes.
// Markup: <div data-widget="tree-counter" data-steps="Shirt:3,Trousers:2" data-max="4" data-max-steps="3"></div>
const COLOURS = ['var(--t-counting)', 'var(--t-geometry)', 'var(--t-algebra)', 'var(--t-logic)'];

export default function mount(el, { h, svg }) {
  const maxOpt = Number(el.dataset.max || 4);
  const maxSteps = Number(el.dataset.maxSteps || 3);
  const steps = (el.dataset.steps || 'Step 1:3,Step 2:2').split(',').map((s) => {
    const [name, n] = s.split(':');
    return { name: name.trim(), n: Math.min(maxOpt, Math.max(1, Number(n) || 2)) };
  });

  const controls = h('div', { class: 'tree-counter__controls' });
  const add = h('button', { type: 'button', class: 'btn btn--small' }, '+ Add a step');
  const remove = h('button', { type: 'button', class: 'btn btn--small btn--ghost' }, '− Remove last step');
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const words = h('p', { class: 'muted small' });
  const holder = h('div', { class: 'figure' });
  el.classList.add('tree-counter');
  el.append(controls, h('div', { class: 'row' }, add, remove), formula, words, holder);

  add.addEventListener('click', () => { if (steps.length < maxSteps) { steps.push({ name: `Step ${steps.length + 1}`, n: 2 }); drawControls(); draw(true); } });
  remove.addEventListener('click', () => { if (steps.length > 1) { steps.pop(); drawControls(); draw(false); } });
  const unit = (n) => ` option${n === 1 ? '' : 's'}`;

  // Built only when a step is added or removed: a slider that is redrawn while you drag it stops moving.
  function drawControls() {
    controls.replaceChildren(...steps.map((s, i) => {
      const out = h('output', {}, String(s.n));
      const word = h('span', { class: 'muted' }, unit(s.n));
      const range = h('input', { type: 'range', min: '1', max: String(maxOpt), value: String(s.n), 'aria-label': `${s.name}: number of options` });
      range.addEventListener('input', () => { s.n = Number(range.value); out.textContent = range.value; word.textContent = unit(s.n); draw(false); });
      return h('label', { class: 'tree-counter__control', style: `border-left: 4px solid ${COLOURS[i % 4]}` },
        h('span', {}, `${s.name}: `), out, word, range);
    }));
  }

  function draw(grew) {
    add.disabled = steps.length >= maxSteps;
    remove.disabled = steps.length <= 1;
    const total = steps.reduce((a, s) => a * s.n, 1);

    formula.replaceChildren(...steps.flatMap((s, i) => [
      i ? ' × ' : '', h('span', { style: `color:${COLOURS[i % 4]}` }, String(s.n)),
    ]), ` = ${total}`);
    const parts = steps.map((s, i) => `${i ? 'for each of them, ' : ''}${s.n}${unit(s.n)} for ${/^Step \d+$/.test(s.name) ? '' : 'the '}${s.name.toLowerCase()}`);
    const sentence = parts.join('; ');
    words.textContent = `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)}. That makes ${total} outcome${total === 1 ? '' : 's'}.`;

    // Layout: leaves spread evenly; each parent sits above the middle of its children.
    const W = 640; const left = 96; const top = 28; const gap = 72;
    const H = top + gap * steps.length + (total <= 16 ? 38 : 18);
    const levels = [[{ x: (left + W) / 2 }]];
    let leafCount = total;
    for (let d = steps.length; d >= 1; d -= 1) {
      // build from the leaves up
      const n = leafCount;
      const row = Array.from({ length: n }, (_, k) => ({ x: left + ((k + 0.5) * (W - left - 8)) / n }));
      levels[d] = row;
      leafCount = n / steps[d - 1].n;
    }
    for (let d = steps.length - 1; d >= 1; d -= 1) {
      const kids = steps[d].n;
      levels[d] = levels[d].map((_, k) => ({ x: (levels[d + 1][k * kids].x + levels[d + 1][k * kids + kids - 1].x) / 2 }));
    }
    if (steps.length >= 1) {
      const kids = steps[0].n;
      levels[0] = [{ x: (levels[1][0].x + levels[1][kids - 1].x) / 2 }];
    }

    const g = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Choice tree with ${total} leaves` });
    steps.forEach((s, i) => g.append(svg('text', { x: 4, y: top + gap * (i + 1) + 6, class: 'd-text', style: `font-size:18px;fill:${COLOURS[i % 4]}` }, s.name)));
    g.append(svg('text', { x: 4, y: top + 6, class: 'd-text d-text--muted', style: 'font-size:18px' }, 'Start'));
    const r = total > 40 ? 3 : 5;
    for (let d = 1; d <= steps.length; d += 1) {
      const kids = steps[d - 1].n;
      levels[d].forEach((node, k) => {
        const parent = levels[d - 1][Math.floor(k / kids)];
        const isNew = grew && d === steps.length;
        g.append(svg('line', { x1: parent.x, y1: top + gap * (d - 1), x2: node.x, y2: top + gap * d, style: `stroke:${COLOURS[(d - 1) % 4]};stroke-width:2`, class: isNew ? 'tree-new' : null }));
      });
    }
    levels.forEach((row, d) => row.forEach((node) => {
      g.append(svg('circle', { cx: node.x, cy: top + gap * d, r: d === 0 ? 6 : r, style: `fill:${d === 0 ? 'var(--ink)' : COLOURS[(d - 1) % 4]}` }));
    }));
    if (total <= 16) {
      levels[steps.length].forEach((node, k) => g.append(svg('text', { x: node.x, y: top + gap * steps.length + 27, 'text-anchor': 'middle', class: 'd-text d-text--muted', style: 'font-size:18px' }, String(k + 1))));
    }
    holder.replaceChildren(g);
  }
  drawControls();
  draw(false);
}
