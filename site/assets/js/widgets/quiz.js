// Quiz: short check questions with instant feedback.
// Markup (see docs/CONTENT_GUIDE.md):
//   <div class="quiz" data-widget="quiz">
//     <div class="q" data-answer="90"> <p>Question</p> <div class="explain">Why</div> </div>
//     <div class="q" data-choices="12|6" data-answer="6"> ... </div>
//   </div>
// data-answer may list several accepted answers: "1/3|0.333". Numbers and fractions are compared by value.
// A typed comma counts as a decimal comma (0,5), and in 67,600 also as a thousands separator.

function norm(s) {
  return String(s).trim().toLowerCase()
    .replace(/−/g, '-').replace(/,/g, '.').replace(/\s+/g, '').replace(/\.$/, '');
}
function value(s) {
  const t = norm(s);
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  const m = /^(-?\d+)\/(\d+)$/.exec(t);
  if (m && Number(m[2]) !== 0) return Number(m[1]) / Number(m[2]);
  return null;
}
function readings(s) { // 67,600 is 67600 or 67.6: try both
  const t = String(s).trim().replace(/−/g, '-').replace(/\s+/g, '');
  return /^-?[1-9]\d{0,2}(,\d{3})+$/.test(t) ? [norm(t), t.replace(/,/g, '')] : [norm(t)];
}
export function isRight(given, accepted) {
  const gs = readings(given);
  if (!gs[0]) return false;
  return accepted.split('|').some((a) => gs.some((g) => {
    if (norm(a) === g) return true;
    const va = value(a); const vg = value(g);
    return va !== null && vg !== null && Math.abs(va - vg) < 1e-9;
  }));
}

export default function mount(el, { h }) {
  const qs = [...el.querySelectorAll(':scope > .q')];
  const state = qs.map(() => false);
  const score = h('p', { class: 'quiz__score', 'aria-live': 'polite' });
  const update = () => {
    const n = state.filter(Boolean).length;
    score.textContent = n === qs.length ? `All ${n} right. Well done.` : `${n} of ${qs.length} right so far.`;
  };

  qs.forEach((q, i) => {
    const accepted = q.dataset.answer || '';
    const explain = q.querySelector('.explain');
    if (explain) explain.hidden = true;
    const feedback = h('p', { class: 'q__feedback', 'aria-live': 'polite' });
    const reveal = h('button', { type: 'button', class: 'btn btn--small btn--ghost' }, 'Show answer');
    const answerBox = h('div', { class: 'q__answer' });

    const finish = (ok, given) => {
      feedback.className = `q__feedback ${ok ? 'is-right' : 'is-wrong'}`;
      feedback.textContent = ok ? 'Right!' : `Not yet${given ? ` (you said ${given})` : ''}. Try again, or show the answer.`;
      if (ok) { state[i] = true; if (explain) explain.hidden = false; reveal.hidden = true; }
      update();
    };

    if (q.dataset.choices) {
      const buttons = q.dataset.choices.split('|').map((c) => {
        const b = h('button', { type: 'button', class: 'btn btn--small', 'aria-pressed': 'false' }, c);
        b.addEventListener('click', () => {
          buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          finish(isRight(c, accepted), c);
        });
        return b;
      });
      answerBox.append(...buttons, reveal);
    } else {
      const input = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': `Answer to question ${i + 1}`, placeholder: 'Your answer' });
      const check = h('button', { type: 'button', class: 'btn btn--small' }, 'Check');
      const run = () => finish(isRight(input.value, accepted), input.value.trim());
      check.addEventListener('click', run);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });
      answerBox.append(input, check, reveal);
    }
    reveal.addEventListener('click', () => {
      feedback.className = 'q__feedback';
      feedback.textContent = `Answer: ${accepted.split('|')[0]}`;
      if (explain) explain.hidden = false;
      reveal.hidden = true;
    });
    if (explain) q.insertBefore(answerBox, explain); else q.append(answerBox);
    q.insertBefore(feedback, explain || null);
  });
  el.append(score);
  update();
}
