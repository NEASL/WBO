// Shear area: slide the top corner of a triangle along a line parallel to its base. The area stays the same.
// Drag the corner, or use the sliders. The grid squares let you check the area.
// Markup: <div data-widget="shear-area" data-base="6" data-height="4" data-max-height="6"></div>  (in grid squares)
import { draggable } from '../drag.js';

const U = 40; const W = 640; // one grid square is 40 units; the picture is 16 squares wide

export default function mount(el, { h, svg }) {
  const maxH = Math.min(7, Math.max(2, Number(el.dataset.maxHeight || 6)));
  const base = Math.min(10, Math.max(2, Number(el.dataset.base || 6)));
  let ht = Math.min(maxH, Math.max(1, Number(el.dataset.height || 4)));
  const ax = W / 2 - (base * U) / 2; const bx = ax + base * U; const y0 = 30 + maxH * U;
  let cu = Math.round(ax / U) + 1; // the top corner's position, in squares from the left edge

  const pic = svg('svg', { viewBox: `0 0 ${W} ${y0 + 44}`, role: 'group', 'aria-label': `A triangle on a grid. Its base is ${base} squares. Its top corner slides along a line parallel to the base.` });
  const grid = svg('g', { style: 'stroke:var(--line);stroke-width:1' });
  for (let i = 0; i <= W / U; i += 1) grid.append(svg('line', { x1: i * U, y1: 30, x2: i * U, y2: y0 }));
  for (let j = 0; j <= maxH; j += 1) grid.append(svg('line', { x1: 0, y1: y0 - j * U, x2: W, y2: y0 - j * U }));
  const box = svg('rect', { class: 'd-line', style: 'stroke:var(--muted);stroke-width:1.5;stroke-dasharray:6 5' });
  const track = svg('line', { x1: 0, x2: W, class: 'd-line', style: 'stroke:var(--muted);stroke-width:1.5;stroke-dasharray:8 6' });
  const tri = svg('polygon', { class: 'd-soft', style: 'stroke-width:2.5' });
  const extend = svg('line', { y1: y0, y2: y0, class: 'd-line', style: 'stroke:var(--muted);stroke-width:1.5;stroke-dasharray:3 5' });
  const height = svg('line', { y2: y0, class: 'd-line', style: 'stroke:var(--t-algebra);stroke-dasharray:6 4' });
  const corner = svg('path', { class: 'd-line', style: 'stroke:var(--t-algebra);stroke-width:1.5' });
  const hLabel = svg('text', { class: 'd-text', style: 'fill:var(--t-algebra);font-size:18px;font-weight:700;paint-order:stroke;stroke:var(--surface);stroke-width:4px;stroke-linejoin:round' }); // readable on the side of the triangle
  const trackLabel = svg('text', { class: 'd-text d-text--muted', style: 'font-size:18px' }, 'the top corner moves along this line');
  const handle = svg('g', {}, svg('circle', { r: '40', style: 'fill:transparent' }), svg('circle', { r: '15', class: 'drag-ring' }),
    svg('circle', { r: '9', class: 'drag-dot', style: 'fill:var(--t-geometry)' }));
  pic.append(grid, box, track, tri, extend, height, corner,
    svg('line', { x1: ax, y1: y0, x2: bx, y2: y0, class: 'd-line', style: 'stroke-width:4' }),
    svg('text', { x: (ax + bx) / 2, y: y0 + 26, 'text-anchor': 'middle', class: 'd-text', style: 'font-size:18px;font-weight:700' }, `base ${base}`),
    hLabel, trackLabel, handle);

  const range = (label, min, max, value, show = true) => { // show = false: no number (a grid column means nothing here)
    const out = h('output', {}, String(value));
    const input = h('input', { type: 'range', min: String(min), max: String(max), step: '1', value: String(value), 'aria-label': label });
    return { out, input, node: h('label', { class: 'tree-counter__control' }, h('span', {}, show ? `${label}: ` : label), show ? out : null, input) };
  };
  const slide = range('Top corner: slide it left or right', 1, W / U - 1, cu, false);
  const tall = range('Height', 1, maxH, ht);
  slide.input.addEventListener('input', () => { cu = Number(slide.input.value); draw(); });
  tall.input.addEventListener('input', () => { ht = Number(tall.input.value); draw(); });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted' });
  el.append(h('div', { class: 'tree-counter__controls' }, slide.node, tall.node), h('div', { class: 'figure' }, pic), formula, note);

  draggable(pic, handle, {
    label: 'Top corner',
    step: U,
    get: () => [cu * U, y0 - ht * U],
    set: (x, y) => {
      cu = Math.min(W / U - 1, Math.max(1, Math.round(x / U)));
      ht = Math.min(maxH, Math.max(1, Math.round((y0 - y) / U)));
      draw();
    },
  });

  function draw() {
    const cx = cu * U; const cy = y0 - ht * U;
    slide.input.value = String(cu); slide.out.textContent = String(cu);
    tall.input.value = String(ht); tall.out.textContent = String(ht);
    tri.setAttribute('points', `${ax},${y0} ${bx},${y0} ${cx},${cy}`);
    for (const [k, v] of Object.entries({ y1: cy, y2: cy })) track.setAttribute(k, v);
    trackLabel.setAttribute('y', cy - 8); // on the half of the line away from the corner
    trackLabel.setAttribute('x', cx < W / 2 ? W - 6 : 6); trackLabel.setAttribute('text-anchor', cx < W / 2 ? 'end' : 'start');
    for (const [k, v] of Object.entries({ x1: cx, y1: cy, x2: cx })) height.setAttribute(k, v);
    const side = cx < ax + U ? 1 : -1; // put the right-angle mark on the side facing the base
    corner.setAttribute('d', `M ${cx + side * 12} ${y0} V ${y0 - 12} H ${cx}`);
    // Put the height label on the side of the height line that is free of the triangle.
    hLabel.textContent = `height ${ht}`;
    let right = bx - cx >= cx - ax; let ly = (cy + y0) / 2 + 6;
    if (cx > bx) { right = cx + 92 <= W; if (!right) ly = y0 - 14; }
    if (cx < ax) { right = cx - 92 < 0; if (right) ly = y0 - 14; }
    let gap = 10;
    if (ht === 1) { gap = 18; ly = cy - 12; right = cx < W / 2 ? cx < 100 : cx + 100 <= W; } // no room beside a height of 1: above the line, away from its text
    hLabel.setAttribute('x', right ? cx + gap : cx - gap); hLabel.setAttribute('text-anchor', right ? 'start' : 'end');
    hLabel.setAttribute('y', ly);
    const outside = cx < ax || cx > bx;
    extend.toggleAttribute('hidden', !outside);
    if (outside) { extend.setAttribute('x1', cx < ax ? cx : bx); extend.setAttribute('x2', cx < ax ? ax : cx); }
    box.toggleAttribute('hidden', outside);
    for (const [k, v] of Object.entries({ x: ax, y: cy, width: bx - ax, height: y0 - cy })) box.setAttribute(k, v);
    handle.setAttribute('transform', `translate(${cx} ${cy})`);

    const area = (base * ht) / 2;
    formula.replaceChildren(`${base} × `, h('span', { style: 'color:var(--t-algebra)' }, String(ht)), ` / 2 = ${area} squares`);
    note.textContent = outside
      ? 'The height now falls outside the triangle. Extend the base line: the rule still works, and the area is the same.'
      : `The dashed box is ${base} × ${ht} = ${base * ht} squares. The triangle is half of it. Slide the corner: the area stays ${area}.`;
  }
  draw();
}
