// Sequence cycle: each term follows from the terms before it. Press Next term (or Run) until the start comes back;
// from then on the sequence repeats, and a remainder finds any term. Exact fractions; a rule that divides by 0 stops.
// Rules: minus (last − the one before), flip (1 ÷ (1 − last)), ratio (last ÷ the one before).
// Markup: <div data-widget="seq-cycle" data-rule="minus" data-start="1,3" data-rules="minus,flip,ratio" data-n="20"></div>
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fr = (n, d = 1) => { const g = gcd(n, d) || 1; const s = d < 0 ? -1 : 1; return [(s * n) / g, (s * d) / g]; };
const less = (x, y) => fr(x[0] * y[1] - y[0] * x[1], x[1] * y[1]);
const plus = (x, y) => fr(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
const over = (x, y) => (y[0] === 0 ? null : fr(x[0] * y[1], x[1] * y[0]));
const same = (x, y) => x[0] === y[0] && x[1] === y[1];
const show = (x) => (x[1] === 1 ? String(x[0]) : `${x[0]}/${x[1]}`).replace('-', '−');
const low = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
const RULES = {
  minus: { k: 2, name: 'last − the one before', how: 'a₃ = a₂ − a₁, a₄ = a₃ − a₂, …', next: (t) => less(t[t.length - 1], t[t.length - 2]) },
  flip: { k: 1, name: '1 ÷ (1 − last)', how: 'a₂ = 1 ÷ (1 − a₁), a₃ = 1 ÷ (1 − a₂), …', next: (t) => over(fr(1), less(fr(1), t[t.length - 1])) },
  ratio: { k: 2, name: 'last ÷ the one before', how: 'a₃ = a₂ ÷ a₁, a₄ = a₃ ÷ a₂, …', next: (t) => over(t[t.length - 1], t[t.length - 2]) },
};
const MAX = 40;

export default function mount(el, { h }) {
  const names = (el.dataset.rules || 'minus,flip,ratio').split(',').map((s) => s.trim()).filter((s) => RULES[s]);
  const rules = names.length ? names : ['minus'];
  const int = (v, d) => (v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Math.round(Number(v)) : d);
  const starts = (el.dataset.start || '1,3').split(',').map((v) => Math.min(9, Math.max(-5, int(v, 1))));
  const st = { rule: RULES[el.dataset.rule] ? el.dataset.rule : rules[0], a: starts[0] ?? 1, b: starts[1] ?? 3,
    n: Math.max(1, int(el.dataset.n, 20)), terms: [], period: null, stop: false };

  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Rule' });
  const range = (key, label) => {
    const out = h('output', {});
    const input = h('input', { type: 'range', min: '-5', max: '9', step: '1', 'aria-label': label });
    input.addEventListener('input', () => { st[key] = Number(input.value); reset(); draw(); });
    return { out, input, node: h('label', { class: 'tree-counter__control' }, h('span', {}, `${label}: `), out, input) };
  };
  const rA = range('a', 'First term'); const rB = range('b', 'Second term');
  const btn = (text, cls, fn) => { const b = h('button', { type: 'button', class: `btn btn--small ${cls}` }, text); b.addEventListener('click', () => { fn(); draw(); }); return b; };
  const nextBtn = btn('Next term', 'btn--primary', () => step());
  const runBtn = btn('Run until it repeats', '', () => { while (!st.period && !st.stop && st.terms.length < MAX) step(); });
  const againBtn = btn('Start again', '', () => reset());
  const rule = h('p', { class: 'tree-counter__formula' });
  const list = h('ol', { class: 'sc-terms', 'aria-label': 'The terms so far' });
  const say = h('p', { 'aria-live': 'polite' });
  const nIn = h('input', { type: 'number', min: '1', max: '99999', value: String(st.n), 'aria-label': 'Term number', style: 'width:7em' });
  nIn.addEventListener('input', () => { st.n = Math.max(1, int(nIn.value, 1)); draw(); });
  const jump = h('p', { class: 'small', 'aria-live': 'polite' });
  el.append(h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Next term ='), chips), h('div', { class: 'tree-counter__controls' }, rA.node, rB.node),
    rule, list, h('div', { class: 'row' }, nextBtn, runBtn, againBtn), say,
    h('div', { class: 'row' }, h('label', { class: 'small' }, 'Jump to term ', nIn)), jump);

  function reset() {
    const { k } = RULES[st.rule];
    st.terms = [fr(st.a), fr(st.b)].slice(0, k); st.period = null; st.stop = false;
  }
  function step() {
    const { k, next } = RULES[st.rule]; const t = st.terms;
    if (st.period || st.stop || t.length >= MAX) return;
    const x = next(t);
    if (x === null) { st.stop = true; return; }
    t.push(x);
    if (t.length > k && t.slice(-k).every((v, i) => same(v, t[i]))) st.period = t.length - k;
  }

  function draw() {
    const R = RULES[st.rule]; const t = st.terms; const p = st.period;
    chips.replaceChildren(...rules.map((r) => {
      const c = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(r === st.rule) }, RULES[r].name);
      c.addEventListener('click', () => { st.rule = r; reset(); draw(); });
      return c;
    }));
    [[rA, st.a], [rB, st.b]].forEach(([r, v]) => { r.input.value = String(v); r.out.textContent = String(v).replace('-', '−'); });
    rB.node.hidden = R.k < 2;
    rule.textContent = R.how;
    list.replaceChildren(...t.map((v, i) => h('li', { class: `sc-term${p && i < p ? ' is-cycle' : ''}${p && i >= p ? ' is-repeat' : ''}` },
      h('small', {}, `a${low(i + 1)}`), h('b', {}, show(v)))));
    nextBtn.disabled = Boolean(p || st.stop || t.length >= MAX); runBtn.disabled = nextBtn.disabled;
    if (st.stop) say.textContent = `The next term would divide by 0, so it does not exist. Pick other start numbers.`;
    else if (p) say.textContent = `The start comes back: ${R.k === 2 ? `a${low(p + 1)} = a₁ and a${low(p + 2)} = a₂` : `a${low(p + 1)} = a₁`}. `
      + `So the sequence repeats every ${p} term${p > 1 ? 's' : ''}. One cycle adds up to ${show(t.slice(0, p).reduce(plus, fr(0)))}.`;
    else say.textContent = t.length >= MAX ? `No repeat in the first ${MAX} terms.` : `${t.length} term${t.length > 1 ? 's' : ''} so far. Has the start come back yet? Press Next term.`;
    if (!p) { jump.textContent = 'Find the cycle first. Then the remainder gives any term.'; return; }
    const q = Math.floor(st.n / p); const r = st.n % p; const at = r === 0 ? p : r;
    jump.textContent = `${st.n} = ${q} × ${p} + ${r}, so a${low(st.n)} = a${low(at)} = ${show(t[at - 1])}.`
      + (r === 0 ? ` A remainder of 0 means the last term of the cycle, a${low(p)}.` : '');
  }
  reset(); draw();
}
