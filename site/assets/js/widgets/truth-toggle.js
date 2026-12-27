// Truth-toggle: each person is a truth-teller or a liar. Switch them; a statement that does not fit its speaker
// breaks (a truth-teller must say something true, a liar something false). Find the case where nothing breaks.
// Markup: <div data-widget="truth-toggle" data-people="Ann,Ben,Cat" data-says="L Ben; L Cat; L Ann & L Ben"></div>
// One statement per person, in the same order, separated by ";". A statement is parts joined by "&" (and).
// Parts: T Ben (Ben tells the truth), L Ben (Ben is a liar), nL=2 / nL>=1 / nL<=1 (how many of us are liars),
// nT=1 ... (how many of us tell the truth), same Ann Ben, diff Ann Ben, or - (says nothing). The widget writes the text.
// Optional: data-start="TTT" (the first case shown; default: everyone tells the truth). 2 to 5 people.
const WORD = { T: 'truth-teller', L: 'liar' };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function parse(src, names) {
  const who = (n) => { const i = names.indexOf(n); if (i < 0) throw new Error(`truth-toggle: unknown person "${n}"`); return i; };
  return src.split('&').map((s) => s.trim()).filter((s) => s && s !== '-').map((s) => {
    let m = /^(T|L)\s+(\S+)$/.exec(s);
    if (m) return { k: m[1], x: who(m[2]) };
    m = /^n(T|L)\s*(=|>=|<=)\s*(\d+)$/.exec(s);
    if (m) return { k: `n${m[1]}`, op: m[2], n: Number(m[3]) };
    m = /^(same|diff)\s+(\S+)\s+(\S+)$/.exec(s);
    if (m) return { k: m[1], x: who(m[2]), y: who(m[3]) };
    throw new Error(`truth-toggle: cannot read "${s}"`);
  });
}

function holds(p, a) {
  if (p.k === 'T') return a[p.x];
  if (p.k === 'L') return !a[p.x];
  if (p.k === 'same') return a[p.x] === a[p.y];
  if (p.k === 'diff') return a[p.x] !== a[p.y];
  const c = a.filter((v) => v === (p.k === 'nT')).length;
  return p.op === '=' ? c === p.n : (p.op === '>=' ? c >= p.n : c <= p.n);
}

// The English text of a statement, from the speaker's point of view ("I", "Ben and I").
function say(parts, me, names) {
  const who = (i) => (i === me ? 'I' : names[i]);
  const list = (ids) => { const w = ids.map(who).sort((p, q) => (p === 'I') - (q === 'I')); return w.length > 1 ? `${w.slice(0, -1).join(', ')} and ${w[w.length - 1]}` : w[0]; };
  const N = names.length;
  const amount = (p) => {
    const liar = p.k === 'nL'; const n = p.n; const one = n === 1;
    const what = liar ? (one ? 'is a liar' : 'are liars') : (one ? 'tells the truth' : 'tell the truth');
    if (p.op === '=' && n === 0) return `none of us ${liar ? 'is a liar' : 'tells the truth'}`;
    if (p.op === '=' && n === N) return `all ${N} of us ${liar ? 'are liars' : 'tell the truth'}`;
    return `${{ '=': 'exactly', '>=': 'at least', '<=': 'at most' }[p.op]} ${n} of us ${what}`;
  };
  const one = (p) => {
    if (p.k === 'T' || p.k === 'L') return p.x === me ? `I am a ${WORD[p.k]}` : `${names[p.x]} is a ${WORD[p.k]}`;
    if (p.k === 'same' || p.k === 'diff') return `${list([p.x, p.y])} are ${p.k === 'same' ? 'the same kind' : 'different kinds'}`;
    return amount(p);
  };
  if (parts.length > 1 && parts.every((p) => p.k === parts[0].k && (p.k === 'T' || p.k === 'L'))) {
    return `${list(parts.map((p) => p.x))} are ${parts.length === 2 ? 'both' : 'all'} ${WORD[parts[0].k]}s`;
  }
  return parts.map(one).join(' and ');
}

export default function mount(el, { h, svg }) {
  const names = (el.dataset.people || 'Ann,Ben').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5);
  const srcs = (el.dataset.says || '').split(';');
  const parts = names.map((_, i) => parse(srcs[i] || '-', names));
  const start = names.map((_, i) => (el.dataset.start || '')[i] !== 'L');
  let a = start.slice();
  const tried = new Map(); // case like "TLT" -> true when nothing breaks

  const grid = h('div', { class: 'tt' });
  const sum = h('p', { class: 'tree-counter__formula', 'aria-live': 'polite' });
  const log = h('p', { class: 'small muted', style: 'margin:0' });
  const again = h('button', { type: 'button', class: 'btn btn--small btn--ghost' }, 'Start again');
  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Cases you tried' });
  again.addEventListener('click', () => { tried.clear(); a = start.slice(); draw(); });
  el.append(grid, sum, h('div', { class: 'row row--between' }, log, again), chips);

  const cards = names.map((n, i) => {
    const icon = svg('svg', { viewBox: '0 0 40 40', 'aria-hidden': 'true' },
      svg('circle', { cx: 20, cy: 12, r: 8, class: 'd-soft' }), svg('path', { d: 'M5 38 a15 14 0 0 1 30 0 z', class: 'd-soft' }));
    const btns = ['T', 'L'].map((k) => {
      const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, cap(WORD[k]));
      b.addEventListener('click', () => { a[i] = k === 'T'; draw(); });
      return b;
    });
    const check = h('p', { class: 'tt-check' });
    const card = h('div', { class: 'tt-card' }, h('div', { class: 'tt-head' }, icon, h('strong', {}, n)),
      h('p', { class: 'tt-say' }, parts[i].length ? `“${cap(say(parts[i], i, names))}.”` : 'Says nothing.'),
      h('div', { class: 'chips', role: 'group', 'aria-label': `${n} is a` }, ...btns), check);
    grid.append(card);
    return { card, btns, check };
  });

  function draw() {
    const key = a.map((v) => (v ? 'T' : 'L')).join('');
    let broken = 0;
    cards.forEach((c, i) => {
      c.card.className = `tt-card tt-${a[i] ? 'T' : 'L'}`;
      c.btns.forEach((b, j) => b.setAttribute('aria-pressed', String((j === 0) === a[i])));
      if (!parts[i].length) { c.check.className = 'tt-check muted'; c.check.textContent = 'No statement, so nothing can break.'; return; }
      const val = parts[i].every((p) => holds(p, a));
      const ok = val === a[i];
      if (!ok) broken += 1;
      c.check.className = `tt-check ${ok ? 'is-ok' : 'is-bad'}`;
      c.check.textContent = `${ok ? '✓' : '✗'} ${val ? 'True' : 'False'}, ${ok ? 'and' : 'but'} ${names[i]} ${a[i] ? 'tells the truth' : 'lies'}. ${ok ? 'Fits.' : 'Breaks.'}`;
    });
    tried.set(key, broken === 0);
    sum.style.color = broken ? 'var(--bad)' : 'var(--good)';
    sum.textContent = broken ? `✗ ${broken} statement${broken > 1 ? 's break' : ' breaks'}: this case is impossible.` : '✓ Nothing breaks: this case works!';
    const total = 2 ** names.length;
    const works = [...tried.values()].filter(Boolean).length;
    log.textContent = `Cases tried (${names.join(', ')}): ${tried.size} of ${total}. `
      + (tried.size === total ? `All tried: ${works} case${works === 1 ? ' works' : 's work'}.` : `Working so far: ${works}.`);
    chips.replaceChildren(...[...tried].map(([k, ok]) => {
      const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(k === key), 'data-k': k,
        'aria-label': `${[...k].join(' ')}: ${[...k].map((t, i) => `${names[i]} ${WORD[t]}`).join(', ')}: ${ok ? 'works' : 'breaks'}` },
      h('span', { class: ok ? 'tt-yes' : 'tt-no' }, ok ? '✓' : '✗'), ` ${[...k].join(' ')}`);
      b.addEventListener('click', () => { a = [...k].map((t) => t === 'T'); draw(); chips.querySelector(`[data-k="${k}"]`)?.focus(); });
      return b;
    }));
  }
  draw();
}
