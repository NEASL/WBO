// Option tester: multiple-choice questions with five options. Tap an option to cross it out: the widget says why it
// can go, or warns when you cross out the right one. It also shows what a guess is worth with the options that are left.
// Markup (several questions are shown one at a time, with a chip for each; without JavaScript it is a plain list):
//   <div data-widget="option-tester">
//     <div class="ot-q" data-answer="C" data-title="Test the options">
//       <p>The question.</p>  <p class="small muted">A hint (optional).</p>
//       <ol type="A"><li data-why="Why this option is out (for the answer: why it is right).">9</li> ... </ol>
//     </div>
//   </div>
const LETTERS = 'ABCDE';
const round2 = (x) => String(Math.round(x * 100) / 100);

function setup(q, h) {
  const list = q.querySelector('ol');
  const items = [...list.querySelectorAll(':scope > li')].slice(0, 5);
  const answer = Math.max(0, LETTERS.indexOf((q.dataset.answer || 'A').trim().toUpperCase()));
  const out = new Set();
  const say = h('p', { class: 'ot-say', 'aria-live': 'polite' });
  const meterText = h('span', { 'aria-live': 'polite' });
  const bar = h('span', {});
  const again = h('button', { type: 'button', class: 'btn btn--small btn--ghost' }, 'Start again');

  const btns = items.map((li, i) => {
    const text = h('span', {});
    text.innerHTML = li.innerHTML; // our own lesson markup, so it is safe to copy
    const b = h('button', { type: 'button', class: 'ot-opt', 'aria-pressed': 'false', 'aria-label': `Cross out ${LETTERS[i]}: ${li.textContent.trim()}` },
      h('b', {}, LETTERS[i]), ' ', text); // the space keeps the visible text inside the name ("A 9" in "Cross out A: 9")
    b.addEventListener('click', () => {
      const back = out.has(i);
      if (back) out.delete(i); else out.add(i);
      const why = li.dataset.why || '';
      if (back) { say.className = 'ot-say'; say.textContent = `${LETTERS[i]} is back in.`; }
      else if (i === answer) { say.className = 'ot-say is-warn'; say.textContent = `Careful: ${LETTERS[i]} passes the test. ${why}`; }
      else { say.className = 'ot-say is-ok'; say.textContent = `✓ ${LETTERS[i]} is out. ${why}`; }
      draw();
    });
    return b;
  });
  again.addEventListener('click', () => { out.clear(); say.className = 'ot-say'; say.textContent = ''; draw(); });

  function draw() {
    const left = items.length - out.size;
    btns.forEach((b, i) => {
      const o = out.has(i);
      b.setAttribute('aria-pressed', String(o));
      b.classList.toggle('is-warn', o && i === answer);
      b.classList.toggle('is-answer', left === 1 && i === answer && !o);
    });
    bar.style.width = `${left ? Math.round(100 / left) : 0}%`;
    if (left === 0) meterText.textContent = 'Every option is crossed out. Press Start again.';
    else if (left === 1 && !out.has(answer)) meterText.textContent = `Only ${LETTERS[answer]} is left: that is the answer. 2 points for sure.`;
    else if (left === 1) meterText.textContent = 'The one option left is wrong: the right answer is crossed out. Press Start again.';
    else meterText.textContent = `${left} options left. A guess now is worth 2 × 1/${left} = ${round2(2 / left)} point${left === 2 ? '' : 's'} on average.`;
  }

  list.hidden = true;
  const wide = items.some((li) => li.textContent.trim().length > 8); // long options get wider buttons
  list.after(h('div', { class: `ot-opts${wide ? ' ot-opts--wide' : ''}`, role: 'group', 'aria-label': 'Options: tap to cross out' }, ...btns), say,
    h('div', { class: 'ot-meter' }, meterText, h('div', { class: 'progress', 'aria-hidden': 'true' }, bar)),
    h('div', { class: 'row' }, again));
  draw();
}

export default function mount(el, { h }) {
  const qs = [...el.querySelectorAll(':scope > .ot-q')];
  qs.forEach((q) => setup(q, h));
  if (qs.length < 2) return;
  const chips = qs.map((q, k) => {
    const c = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, `${k + 1} · ${q.dataset.title || 'Question'}`);
    c.addEventListener('click', () => show(k));
    return c;
  });
  el.prepend(h('div', { class: 'chips ot-pick', role: 'group', 'aria-label': 'Pick a question' }, ...chips));
  function show(k) {
    qs.forEach((q, j) => { q.hidden = j !== k; });
    chips.forEach((c, j) => c.setAttribute('aria-pressed', String(j === k)));
  }
  show(0);
}
