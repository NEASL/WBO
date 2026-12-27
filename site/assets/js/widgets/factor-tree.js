// Factor tree: split a number into primes, one step at a time (always by its smallest prime).
// When only primes are left, see the prime factors, the number of divisors, and all divisors in a table:
// a power of the smallest prime (row) times a divisor of the rest (column).
// Markup: <div data-widget="factor-tree" data-n="72" data-presets="12,60,72,360"></div>   (numbers 2 to 999)
const PCOL = { 2: 'var(--t-counting)', 3: 'var(--t-geometry)', 5: 'var(--t-algebra)', 7: 'var(--t-logic)' };
const pcol = (p) => PCOL[p] || 'var(--t-number)';
const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
const smallestPrime = (m) => { for (let p = 2; p * p <= m; p += 1) if (m % p === 0) return p; return m; };
const clamp = (v) => Math.min(999, Math.max(2, Math.round(Number(v) || 12)));
const DX = 56; const Y0 = 34; const DY = 58; const R = 22;

export default function mount(el, { h, svg }) {
  const presets = (el.dataset.presets || '12,60,72,360').split(',').map(Number).filter((x) => x >= 2 && x <= 999);
  let n = clamp(el.dataset.n || presets[0]);
  let shown = 0;

  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Pick a number' });
  const input = h('input', { type: 'number', min: '2', max: '999', step: '1', 'aria-label': 'Your own number, 2 to 999', style: 'width:6.5em' });
  const split = h('button', { type: 'button', class: 'btn btn--small btn--primary' }, 'Split');
  const all = h('button', { type: 'button', class: 'btn btn--small' }, 'Split all');
  const again = h('button', { type: 'button', class: 'btn btn--small btn--ghost' }, 'Start again');
  const holder = h('div', { class: 'figure' });
  const say = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const more = h('div', {});
  el.append(chips, h('div', { class: 'row', style: 'margin:var(--s3) 0' }, h('label', { class: 'row small' }, 'Or type one:', input), split, all, again), holder, say, more);

  function setNumber(v) { n = clamp(v); shown = 0; input.value = String(n); draw(); }
  presets.forEach((p) => {
    const b = h('button', { type: 'button', class: 'chip', 'data-n': String(p) }, String(p));
    b.addEventListener('click', () => setNumber(p));
    chips.append(b);
  });
  input.addEventListener('change', () => setNumber(input.value));
  input.addEventListener('input', () => { // a new number: Split works at once (the change event sets the number first)
    if (input.value !== '' && clamp(input.value) !== n) { split.disabled = false; all.disabled = false; }
  });
  split.addEventListener('click', () => { shown += 1; draw(true); });
  all.addEventListener('click', () => { shown = 99; draw(); });
  again.addEventListener('click', () => { shown = 0; draw(); });

  function draw(focusNext) {
    const steps = []; let m = n;
    while (smallestPrime(m) !== m) { const p = smallestPrime(m); steps.push({ m, p, rest: m / p }); m /= p; }
    shown = Math.min(shown, steps.length);
    [...chips.children].forEach((c) => c.setAttribute('aria-pressed', String(Number(c.dataset.n) === n)));
    input.value = String(n);
    split.disabled = shown >= steps.length; all.disabled = shown >= steps.length; again.disabled = shown === 0;

    // The ladder: each number splits into its smallest prime (down-left) and the rest (down-right).
    const H = Y0 + steps.length * DY + R + 14;
    const X0 = Math.max(DX + R + 8, 320 - (steps.length * DX) / 2); // centre the tree, but keep the first prime inside
    const pic = svg('svg', { viewBox: `0 0 640 ${H}`, role: 'group', 'aria-label': `Factor tree of ${n}` });
    const node = (x, y, value, prime, next) => {
      const g = svg('g', {}, svg('circle', { cx: x, cy: y, r: R, class: prime ? 'd-soft' : 'd-box', style: prime ? `--tc:${pcol(value)}` : (next ? 'stroke:var(--accent);stroke-width:3' : null) }),
        svg('text', { x, y: y + 6, 'text-anchor': 'middle', class: 'd-text', style: `font-size:18px;font-weight:700${prime ? `;fill:${pcol(value)}` : ''}` }, String(value)));
      if (next) {
        g.prepend(svg('rect', { x: x - 32, y: y - 32, width: 64, height: 64, style: 'fill:transparent' })); // room for a finger
        Object.entries({ tabindex: '0', role: 'button', 'aria-label': `Split ${value}`, class: 'svg-button' }).forEach(([k, v]) => g.setAttribute(k, v));
        g.addEventListener('click', () => { shown += 1; draw(true); });
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shown += 1; draw(true); } });
      }
      return g;
    };
    const lines = svg('g', { class: 'd-line', style: 'stroke:var(--muted);stroke-width:1.5' }); const nodes = [];
    for (let k = 0; k <= shown; k += 1) {
      const x = X0 + k * DX; const y = Y0 + k * DY;
      const value = k < steps.length ? steps[k].m : m;
      const isPrime = k === steps.length;
      nodes.push(node(x, y, value, isPrime, k === shown && !isPrime));
      if (k < shown) {
        lines.append(svg('line', { x1: x, y1: y + R, x2: x - DX, y2: y + DY - R }), svg('line', { x1: x, y1: y + R, x2: x + DX, y2: y + DY - R }));
        nodes.push(node(x - DX, y + DY, steps[k].p, true, false));
      }
    }
    pic.append(lines, ...nodes);
    holder.replaceChildren(pic);
    if (focusNext) pic.querySelector('[role="button"]')?.focus();

    if (shown < steps.length) {
      const s = steps[shown - 1];
      say.textContent = shown === 0 ? `Press Split (or the circled number) to split ${n}.` : `${s.m} = ${s.p} × ${s.rest}. Keep splitting ${s.rest}.`;
      more.replaceChildren(h('p', { class: 'small muted' }, 'Always split off the smallest prime that divides the number: 2, then 3, then 5, ...'));
      return;
    }
    // Done: prime factors, number of divisors, and the divisor table.
    const primes = [...steps.map((s) => s.p), m];
    const count = new Map(); primes.forEach((p) => count.set(p, (count.get(p) || 0) + 1));
    const powers = [...count].map(([p, a]) => `${p}${a > 1 ? String(a).split('').map((d) => SUP[d]).join('') : ''}`);
    say.replaceChildren(primes.length === 1 ? `${n} is a prime.` : `${n} = ${primes.join(' × ')}`, primes.length > 1 && powers.length < primes.length ? ` = ${powers.join(' × ')}` : '');
    const [p0, a0] = [...count][0];
    const rest = n / p0 ** a0;
    const cols = []; for (let d = 1; d <= rest; d += 1) if (rest % d === 0) cols.push(d);
    const total = [...count.values()].reduce((x, a) => x * (a + 1), 1);
    more.replaceChildren(
      h('p', {}, `Number of divisors: ${[...count.values()].map((a) => `(${a} + 1)`).join(' × ')} = `, h('strong', {}, String(total)), '.'),
      h('p', { class: 'small muted' },
        `All ${total} divisors of ${n}. Row: a power of ${p0}. Column: a divisor of ${rest}. Each cell is row × column.`),
      h('div', { class: 'table-scroll' }, h('table', { class: 'table', style: 'width:auto', 'aria-label': `All ${total} divisors of ${n}` },
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, '×'), cols.map((c) => h('th', { scope: 'col' }, String(c))))),
        h('tbody', {}, Array.from({ length: a0 + 1 }, (_, i) => h('tr', {},
          h('th', { scope: 'row', style: `color:${pcol(p0)}` }, String(p0 ** i)),
          cols.map((c) => h('td', {}, String(p0 ** i * c)))))))));
  }
  setNumber(n);
}
