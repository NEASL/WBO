// Quiz: short check questions with instant feedback.
// Markup (see docs/CONTENT_GUIDE.md):
//   <div class="quiz" data-widget="quiz">
//     <div class="q" data-answer="90"> <p>Question</p> <div class="explain">Why</div> </div>
//     <div class="q" data-choices="12|6" data-answer="6"> ... </div>
//   </div>
// data-answer may list several accepted answers: "1/3|0.333". Numbers and fractions are compared by value.
// A typed answer may have a unit or an ending (12 m, 5th, €50, .625), and 67,600 or 67.600 may group the thousands.
// A mixed number 5 1/2 means 11/2, and a leading "x =" or "x + y =" is skipped.
// data-strict: only the listed forms count, not other forms of the same value (for "write it in its simplest form").

function norm(s) {
  return String(s).trim().toLowerCase()
    .replace(/−/g, '-').replace(/,/g, '.').replace(/\s+/g, '').replace(/\.$/, '');
}
function value(s) {
  const t = norm(s);
  if (/^-?(\d+(\.\d+)?|\.\d+)$/.test(t)) return Number(t);
  const m = /^(-?\d+)\/(\d+)$/.exec(t);
  if (m && Number(m[2]) !== 0) return Number(m[1]) / Number(m[2]);
  return null;
}
function readings(s) { // the answer as typed, its number without a unit, 67,600 as 67600, and 5 1/2 as 11/2
  const raw = String(s).trim().toLowerCase().replace(/−/g, '-')
    .replace(/^[a-z](\s*[+-]\s*[a-z])*\s*=\s*(?=\S)/, ''); // "x = 13" or "x + y = 8": keep the value
  const mixed = /^(-?)(\d+)\s+(\d+)\/(\d+)\s*(?:[a-z°²³'’]{1,12}\.?)?$/.exec(raw); // not 51/2
  if (mixed) return [`${mixed[1]}${Number(mixed[2]) * Number(mixed[4]) + Number(mixed[3])}/${mixed[4]}`];
  const t = raw.replace(/\s+/g, '');
  const num = (/^€?(-?[\d.,/]*\d)(?:[a-z°²³'’]{1,12}\.?)?$/.exec(t) || [])[1] || t;
  const out = [norm(t), norm(num)];
  if (/^-?[1-9]\d{0,2}(,\d{3})+$/.test(num)) out.push(num.replace(/,/g, ''));
  if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(num)) out.push(num.replace(/\./g, '')); // 67.600 as 67600 (it may still mean 67.6)
  return out;
}
export function isRight(given, accepted, strict = false) {
  const gs = strict ? [norm(given)] : readings(given);
  if (!gs[0]) return false;
  return accepted.split('|').some((a) => gs.some((g) => {
    if (norm(a) === g) return true;
    if (strict) return false;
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
    const strict = q.hasAttribute('data-strict');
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
          finish(isRight(c, accepted, strict), c);
        });
        return b;
      });
      answerBox.append(...buttons, reveal);
    } else {
      // A phone's number pad has no minus sign and no slash: show it only for plain answers like 12 or 0.5.
      const pad = /^\d+(\.\d+)?$/.test(norm(accepted.split('|')[0])) ? 'decimal' : 'text';
      const input = h('input', { type: 'text', inputmode: pad, autocomplete: 'off', 'aria-label': `Answer to question ${i + 1}`, placeholder: 'Your answer' });
      const check = h('button', { type: 'button', class: 'btn btn--small' }, 'Check');
      const run = () => finish(isRight(input.value, accepted, strict), input.value.trim());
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
