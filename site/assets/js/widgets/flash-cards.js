// Flash cards: mental-maths sums, one at a time. Type the answer; after each card you see the trick and your time.
// No clock ticks on screen: the time is measured and shown only after you answer (calm design, DESIGN_SYSTEM.md 7).
// Markup: <div data-widget="flash-cards" data-decks="x25,x99,square,frac"></div>
// Decks: x25 (n × 25), x99 (n × 99), square (11² to 25²), frac (fractions as decimals). A "Mixed" deck is added.
const NAMES = { x25: '× 25', x99: '× 99', square: 'Squares 11–25', frac: 'Fractions', mix: 'Mixed' };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const gcd = (x, y) => (y ? gcd(y, x % y) : x);
const dec = (x) => String(Math.round(x * 1000) / 1000);

const MAKE = {
  x25() {
    const n = rnd(12, 48);
    return { q: `${n} × 25`, a: n * 25, tip: n % 4 === 0 ? `${n} = ${n / 4} × 4, and 4 × 25 = 100. So ${n / 4} × 100 = ${n * 25}.` : `× 25 is × 100, then ÷ 4: ${n * 100} ÷ 4 = ${n * 25}.` };
  },
  x99() {
    const n = rnd(12, 89);
    return { q: `${n} × 99`, a: n * 99, tip: `${n} × 100 − ${n} = ${n * 100} − ${n} = ${n * 99}.` };
  },
  square() {
    const n = rnd(11, 25); const t = n - (n % 10); const o = n % 10;
    const tip = o === 5 ? `Move 5 across: ${n - 5} × ${n + 5} = ${(n - 5) * (n + 5)}, then add 5 × 5 = 25: ${n * n}.`
      : o === 0 ? `${t / 10} × ${t / 10} = ${(t / 10) ** 2}, then two zeros: ${n * n}.`
        : `${n} × ${t} + ${n} × ${o} = ${n * t} + ${n * o} = ${n * n}.`;
    return { q: `${n}²`, a: n * n, tip };
  },
  frac() {
    const d = [2, 4, 5, 8, 20, 25][rnd(0, 5)];
    let k = rnd(1, d - 1); while (gcd(k, d) !== 1) k = rnd(1, d - 1);
    return { q: `${k}/${d} as a decimal`, a: k / d, tip: k === 1 ? `1 ÷ ${d} = ${dec(1 / d)}.` : `1/${d} = ${dec(1 / d)}, so ${k}/${d} = ${k} × ${dec(1 / d)} = ${dec(k / d)}.` };
  },
};

export default function mount(el, { h }) {
  const decks = (el.dataset.decks || 'x25,x99,square,frac').split(',').map((s) => s.trim()).filter((s) => MAKE[s]);
  const all = decks.length > 1 ? [...decks, 'mix'] : decks;
  let deck = all[0]; let card = null; let t0 = 0; let done = false;
  const st = { right: 0, seen: 0, secs: 0 };

  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Pick a deck' }, ...all.map((d) => {
    const c = h('button', { type: 'button', class: 'chip', 'data-deck': d }, NAMES[d]);
    c.addEventListener('click', () => { deck = d; next(); });
    return c;
  }));
  const face = h('p', { class: 'fc-card', 'aria-live': 'polite' });
  const input = h('input', { type: 'text', class: 'fc-input', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Your answer', placeholder: 'Your answer' });
  const check = h('button', { type: 'button', class: 'btn btn--small btn--primary' }, 'Check');
  const show = h('button', { type: 'button', class: 'btn btn--small btn--ghost' }, 'Show answer');
  const nextBtn = h('button', { type: 'button', class: 'btn btn--small' }, 'Next card');
  const say = h('p', { class: 'fc-say', 'aria-live': 'polite' });
  const stats = h('p', { class: 'small muted' });
  el.append(chips, face, h('div', { class: 'row' }, input, check, show, nextBtn), say, stats);

  function next() {
    let c; do { c = MAKE[deck === 'mix' ? decks[rnd(0, decks.length - 1)] : deck](); } while (card && c.q === card.q);
    card = c; done = false; t0 = Date.now();
    chips.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.deck === deck)));
    face.textContent = `${card.q} = ?`;
    input.value = ''; say.textContent = ''; say.className = 'fc-say';
    check.disabled = false; show.disabled = false;
    check.classList.add('btn--primary'); nextBtn.classList.remove('btn--primary');
    drawStats();
  }
  function finish(right) {
    done = true; st.seen += 1; check.disabled = true; show.disabled = true;
    check.classList.remove('btn--primary'); nextBtn.classList.add('btn--primary');
    const secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
    if (right) { st.right += 1; st.secs += secs; }
    say.className = `fc-say ${right ? 'is-ok' : ''}`;
    say.textContent = right ? `Right in ${secs} s! ${card.tip}` : `Answer: ${dec(card.a)}. ${card.tip}`;
    face.textContent = `${card.q} = ${dec(card.a)}`;
    drawStats();
    if (document.activeElement === check || document.activeElement === show) input.focus(); // Enter in the box then opens the next card
  }
  function test() {
    if (done) return;
    const t = input.value.trim().replace(/\s+/g, '');
    const v = [Number(t.replace(',', '.')), /^[1-9]\d{0,2}([,.]\d{3})+$/.test(t) ? Number(t.replace(/[,.]/g, '')) : NaN]; // 0,5 or 1,287 or 1.287
    if (t !== '' && v.some((x) => Math.abs(x - card.a) < 1e-9)) finish(true);
    else { say.className = 'fc-say is-bad'; say.textContent = input.value.trim() ? `Not yet (you said ${input.value.trim()}). Try again, or show the answer.` : 'Type a number first.'; }
  }
  function drawStats() {
    stats.textContent = st.seen ? `Cards: ${st.seen}. Right: ${st.right}.${st.right ? ` Average time when right: ${Math.round(st.secs / st.right)} s.` : ''}` : 'Aim for under 10 seconds a card.';
  }
  check.addEventListener('click', test);
  show.addEventListener('click', () => { if (!done) finish(false); });
  nextBtn.addEventListener('click', () => { next(); input.focus(); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (done) next(); else test(); } });
  next();
}
