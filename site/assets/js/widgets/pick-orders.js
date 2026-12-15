// Pick orders: choose k of n people. Every order is a small card; the orders of the same team share one row.
// "Photo" (order matters) counts every card; "Team" (order does not matter) counts every row: cards ÷ k!.
// Markup: <div data-widget="pick-orders" data-n="4" data-k="2"></div>   (n: 2 to 5 people, k: 1 to n)
const L = 'ABCDE';
const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));
const clamp = (v, lo, hi, d) => Math.min(hi, Math.max(lo, Number.isFinite(Number(v)) && v !== undefined ? Math.round(Number(v)) : d));
function combos(n, k, start = 0) {
  if (k === 0) return [[]];
  const out = [];
  for (let i = start; i <= n - k; i += 1) combos(n, k - 1, i + 1).forEach((c) => out.push([i, ...c]));
  return out;
}
function perms(a) {
  if (a.length <= 1) return [a];
  return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
}

export default function mount(el, { h }) {
  const st = { n: clamp(el.dataset.n, 2, 5, 4), k: 2, team: false };
  st.k = clamp(el.dataset.k, 1, st.n, 2);

  const range = (label, key, lo, hi) => {
    const out = h('output', {});
    const input = h('input', { type: 'range', min: String(lo), max: String(hi), step: '1', value: String(st[key]), 'aria-label': label });
    input.addEventListener('input', () => { st[key] = Number(input.value); draw(); });
    return { out, input, node: h('label', { class: 'tree-counter__control' }, h('span', {}, `${label}: `), out, input) };
  };
  const rn = range('People', 'n', 2, 5);
  const rk = range('You pick', 'k', 1, 5);
  const modes = [['Photo: order matters', false], ['Team: order does not matter', true]].map(([label, team]) => {
    const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, label);
    b.addEventListener('click', () => { st.team = team; draw(); });
    return { b, team };
  });
  const formula = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const note = h('p', { class: 'small muted' });
  const list = h('div', { class: 'po', 'aria-label': 'All picks, one row per team' });
  el.append(h('div', { class: 'tree-counter__controls' }, rn.node, rk.node),
    h('div', { class: 'chips', role: 'group', 'aria-label': 'Does the order matter?' }, ...modes.map((m) => m.b)), formula, note, list);

  function draw() {
    st.k = Math.min(st.k, st.n);
    rk.input.max = String(st.n); rk.input.value = String(st.k);
    rn.out.textContent = String(st.n); rk.out.textContent = String(st.k);
    modes.forEach((m) => m.b.setAttribute('aria-pressed', String(m.team === st.team)));
    const teams = combos(st.n, st.k);
    const slots = Array.from({ length: st.k }, (_, i) => st.n - i);
    const P = slots.reduce((a, b) => a * b, 1); const F = fact(st.k); const C = P / F;
    const kf = st.k === 1 ? '1' : Array.from({ length: st.k }, (_, i) => st.k - i).join(' × ');
    if (st.team) {
      formula.textContent = `${P} orders ÷ ${F} = ${C} team${C === 1 ? '' : 's'}`;
      note.textContent = `Each row is one team. Its ${st.k} ${st.k === 1 ? 'person' : 'people'} can stand in ${kf}${st.k > 1 ? ` = ${F}` : ''} order${F === 1 ? '' : 's'}, so every team appears ${F} time${F === 1 ? '' : 's'}.`;
    } else {
      formula.textContent = `${slots.join(' × ')}${st.k > 1 ? ` = ${P}` : ''} order${P === 1 ? '' : 's'}`;
      note.textContent = `Slots: ${st.n} choices for place 1${st.k > 1 ? `, then ${st.n - 1} for place 2` : ''}${st.k > 2 ? ', and so on' : ''}. Every card counts.`;
    }
    list.className = `po ${st.team ? 'po--team' : 'po--order'}`;
    list.replaceChildren(...teams.map((t) => h('div', { class: 'po-row' },
      h('span', { class: 'po-team' }, `Team ${t.map((i) => L[i]).join('')}`),
      ...perms(t).map((p) => h('span', { class: 'po-card' }, p.map((i) => L[i]).join(''))))));
  }
  draw();
}
