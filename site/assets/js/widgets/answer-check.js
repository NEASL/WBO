// Answer check: type an answer and see if it is exact and in its simplest form. Each question gives its exact answer
// (a whole number or a fraction). The check works with exact fractions: 0.33 is 33/100, which is close to 1/3 but not equal.
// Markup: <div data-widget="answer-check">
//           <div class="ac-q" data-answer="1/3" data-why="A hint for a wrong answer"><p>Question</p></div> …
//         </div>   (answers: whole numbers or fractions; the learner may type 3, -2, 0.75 or 6/8)
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
function parse(text) { // exact value as [top, bottom], or null
  const s = String(text).trim().replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-');
  let m = /^(-?\d+)\/(\d+)$/.exec(s);
  if (m && Number(m[2]) !== 0) return { n: Number(m[1]), d: Number(m[2]), kind: 'fraction' };
  m = /^(-?)(\d*)\.(\d+)$/.exec(s);
  if (m && m[3].length <= 9) { const d = 10 ** m[3].length; return { n: (m[1] ? -1 : 1) * (Number(m[2] || 0) * d + Number(m[3])), d, kind: 'decimal' }; }
  if (/^-?\d+$/.test(s)) return { n: Number(s), d: 1, kind: 'whole' };
  return null;
}
const show = ({ n, d }) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };

export default function mount(el, { h }) {
  [...el.querySelectorAll(':scope > .ac-q')].forEach((q, i) => {
    const truth = parse(q.dataset.answer || '0') || { n: 0, d: 1 };
    const input = h('input', { type: 'text', autocomplete: 'off', placeholder: 'Your answer', 'aria-label': `Answer to question ${i + 1}` }); // a full keyboard: a phone's number pad has no slash
    const check = h('button', { type: 'button', class: 'btn btn--small' }, 'Check');
    const reveal = h('button', { type: 'button', class: 'btn btn--small btn--ghost' }, 'Show answer');
    const say = h('p', { class: 'ac-say', 'aria-live': 'polite' });
    const run = () => {
      const g = parse(input.value);
      if (!g) { say.className = 'ac-say is-warn'; say.textContent = 'Type a whole number, a decimal like 0.75, or a fraction like 3/4.'; return; }
      const same = g.n * truth.d === truth.n * g.d;
      const gap = Math.abs(g.n / g.d - truth.n / truth.d); const size = Math.max(1e-9, Math.abs(truth.n / truth.d));
      if (same && g.kind === 'fraction' && (gcd(g.n, g.d) > 1 || g.d === 1)) {
        say.className = 'ac-say is-warn'; say.textContent = `Right value, but simplify it: ${g.n}/${g.d} = ${show(g)}. Then nobody can doubt your answer.`;
      } else if (same) {
        say.className = 'ac-say is-ok'; say.textContent = g.kind === 'decimal' ? `Right, and exact: ${input.value.trim()} = ${show(g)}. Full points.` : 'Right: exact and in its simplest form. Full points.';
      } else if (g.kind === 'decimal' && gap / size < 0.02) { // a rounded decimal, like 0.33 for 1/3
        say.className = 'ac-say is-bad'; say.textContent = `Close, but not equal: ${input.value.trim()} is ${show(g)}, not ${show(truth)}. A rounded answer scores 0. Write the exact number.`;
      } else {
        say.className = 'ac-say is-bad'; say.textContent = `Not right yet. ${q.dataset.why || 'Read the question again: what exactly does it ask?'}`;
      }
    };
    check.addEventListener('click', run);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });
    reveal.addEventListener('click', () => { say.className = 'ac-say'; say.textContent = `Answer: ${show(truth)}. ${q.dataset.why || ''}`; });
    q.append(h('div', { class: 'q__answer' }, input, check, reveal), say);
  });
}
