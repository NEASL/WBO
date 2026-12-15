// Number grid: the numbers 1 to N in rows of 10. Rule A fills its numbers, rule B puts a ring around its numbers.
// The counts show the opposite (N minus the shaded ones), and for two rules: add both, then take the overlap away once.
// Markup: <div data-widget="number-grid" data-n="20" data-a="mult:3" data-b="none"></div>
// Rules: mult:3 (multiples of 3; 2 to 12), digit:7 (has the digit 7), prime, square, none (rule B only). N: 20, 30, 50 or 100.
const TYPES = { mult: 'multiples of', digit: 'with the digit', prime: 'primes', square: 'squares', none: 'none' };
const KS = { mult: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], digit: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] };
const NS = [20, 30, 50, 100];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const isPrime = (x) => { if (x < 2) return false; for (let p = 2; p * p <= x; p += 1) if (x % p === 0) return false; return true; };
const holds = (r, x) => (r.t === 'mult' ? x % r.k === 0 : r.t === 'digit' ? String(x).includes(String(r.k))
  : r.t === 'prime' ? isPrime(x) : r.t === 'square' ? Number.isInteger(Math.sqrt(x)) : false);
const name = (r) => (r.t === 'mult' ? `multiples of ${r.k}` : r.t === 'digit' ? `numbers with a ${r.k}` : r.t === 'prime' ? 'primes' : 'squares');
const notName = (r) => (r.t === 'digit' ? `without a ${r.k}` : `not ${name(r)}`);
function parse(s, allowNone) {
  const [t, k] = String(s || '').split(':');
  if (!TYPES[t] || (t === 'none' && !allowNone)) return allowNone ? { t: 'none', k: 0 } : { t: 'mult', k: 3 };
  const ks = KS[t];
  return { t, k: ks ? (ks.includes(Number(k)) ? Number(k) : ks[1]) : 0 };
}

export default function mount(el, { h }) {
  const st = { n: NS.includes(Number(el.dataset.n)) ? Number(el.dataset.n) : 20, a: parse(el.dataset.a, false), b: parse(el.dataset.b, true) };
  const option = (value, label, sel) => h('option', { value: String(value), selected: sel }, label);

  function ruleBox(key, label, allowNone) {
    const r = st[key];
    const type = h('select', { 'aria-label': `${label}: kind of number` },
      ...Object.keys(TYPES).filter((t) => allowNone || t !== 'none').map((t) => option(t, TYPES[t], t === r.t)));
    const k = h('select', { 'aria-label': `${label}: the number` });
    const fillK = () => {
      const ks = KS[st[key].t];
      k.hidden = !ks;
      k.replaceChildren(...(ks || []).map((v) => option(v, String(v), v === st[key].k)));
    };
    type.addEventListener('change', () => { const t = type.value; st[key] = { t, k: KS[t] ? (KS[t].includes(st[key].k) ? st[key].k : KS[t][1]) : 0 }; fillK(); draw(); });
    k.addEventListener('change', () => { st[key].k = Number(k.value); draw(); });
    fillK();
    return h('div', { class: `tree-counter__control ng-rule ng-rule--${key}` },
      h('p', { class: 'ng-rule__name' }, h('span', { class: 'ng-swatch' }), `${label}: ${key === 'a' ? 'filled' : 'ringed'}`), h('div', { class: 'row' }, type, k));
  }
  const nSel = h('select', { 'aria-label': 'Numbers from 1 to' }, ...NS.map((v) => option(v, String(v), v === st.n)));
  nSel.addEventListener('change', () => { st.n = Number(nSel.value); build(); draw(); });

  const grid = h('div', { class: 'ng', 'aria-hidden': 'true' });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted' });
  el.append(h('label', { class: 'row ng-n' }, 'Numbers from 1 to', nSel),
    h('div', { class: 'ng-controls' }, ruleBox('a', 'Rule A', false), ruleBox('b', 'Rule B', true)), grid, formula, note);

  let cells = [];
  function build() {
    cells = Array.from({ length: st.n }, (_, i) => h('span', { class: 'ng-cell' }, String(i + 1)));
    grid.replaceChildren(...cells);
  }
  function draw() {
    const { n, a, b } = st;
    const two = b.t !== 'none';
    let ca = 0; let cb = 0; let both = 0;
    cells.forEach((c, i) => {
      const x = i + 1; const inA = holds(a, x); const inB = two && holds(b, x);
      c.classList.toggle('is-a', inA); c.classList.toggle('is-b', inB);
      ca += inA; cb += inB; both += inA && inB;
    });
    if (!two) {
      formula.textContent = `${cap(notName(a))}: ${n} − ${ca} = ${n - ca}`;
      note.textContent = `Filled: ${ca} ${name(a)}. The opposite is ${n} minus the filled ones.`;
      return;
    }
    const union = ca + cb - both;
    formula.textContent = `${cap(name(a))} or ${name(b)}: ${ca} + ${cb} − ${both} = ${union}`;
    note.textContent = `Filled: ${ca}. Ringed: ${cb}. ${both ? `Both (filled and ringed): ${both}, so ${ca} + ${cb} counts them twice.` : 'Both: 0, so nothing is counted twice.'} Neither: ${n} − ${union} = ${n - union}.`;
  }
  build();
  draw();
}
