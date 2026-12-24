// Coin game: two players take turns and take 1 to k coins. Play against the computer, which plays well.
// Each position (coins left) is W (the player to move can win) or L (the player to move loses against good play),
// found by working backwards from 0. "Show W and L" marks them; the rule "last coin wins" or "last coin loses" changes them.
// Markup: <div data-widget="coin-game" data-n="10" data-k="2" data-last="wins" data-max="25"></div>   (n: 5 to max; k: 2 or 3)
export default function mount(el, { h, svg }) {
  const int = (v, d) => (v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Math.round(Number(v)) : d);
  const max = Math.min(25, Math.max(10, int(el.dataset.max, 25)));
  const st = { n: Math.min(max, Math.max(5, int(el.dataset.n, 10))), k: int(el.dataset.k, 2) === 3 ? 3 : 2, wins: el.dataset.last !== 'loses',
    left: 0, you: true, over: false, log: [], show: false };
  const marks = () => { const m = [st.wins ? 'L' : 'W']; for (let p = 1; p <= st.n; p += 1) m.push([...Array(Math.min(st.k, p)).keys()].some((t) => m[p - t - 1] === 'L') ? 'W' : 'L'); return m; };
  const reset = () => { st.left = st.n; st.you = true; st.over = false; st.log = []; };
  reset();

  const group = (label) => h('div', { class: 'chips', role: 'group', 'aria-label': label });
  const kChips = group('Coins you may take'); const lastChips = group('Who wins');
  const range = h('input', { type: 'range', min: '5', max: String(max), step: '1', 'aria-label': 'Coins at the start' });
  range.addEventListener('input', () => { st.n = Number(range.value); reset(); draw(); });
  const out = h('output', {});
  const takes = [1, 2, 3].map((t) => { const b = h('button', { type: 'button', class: 'btn btn--small' }, `Take ${t}`); b.addEventListener('click', () => move(t)); return b; });
  const again = h('button', { type: 'button', class: 'btn btn--small' }, 'Start again');
  again.addEventListener('click', () => { reset(); draw(); });
  const showBtn = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, 'Show W and L');
  showBtn.addEventListener('click', () => { st.show = !st.show; draw(); });
  const pic = svg('svg', { viewBox: '0 0 640 150', role: 'img' });
  const say = h('p', { 'aria-live': 'polite', style: 'font-weight:600' });
  const log = h('p', { class: 'small muted' });
  el.append(h('div', { class: 'row' }, kChips, lastChips), h('div', { class: 'tree-counter__controls' }, h('label', { class: 'tree-counter__control' }, h('span', {}, 'Coins at the start: '), out, range)),
    h('div', { class: 'figure' }, pic), h('div', { class: 'row' }, ...takes, again, showBtn), say, log);

  function move(t) {
    if (st.over || !st.you || t > st.left) return;
    st.left -= t; st.log.push(`You took ${t}.`);
    if (st.left === 0) { st.over = true; draw(); return; }
    const m = marks(); const good = [...Array(Math.min(st.k, st.left)).keys()].map((i) => i + 1).find((c) => m[st.left - c] === 'L');
    const c = good || 1; st.left -= c; st.log.push(`The computer took ${c}.`);
    if (st.left === 0) st.over = true;
    draw();
  }

  function draw() {
    const m = marks(); const L = (p) => m[p] === 'L';
    kChips.replaceChildren(...[2, 3].map((k) => { const c = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(k === st.k) }, `Take 1 to ${k}`); c.addEventListener('click', () => { st.k = k; reset(); draw(); }); return c; }));
    lastChips.replaceChildren(...[true, false].map((w) => { const c = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(w === st.wins) }, w ? 'Last coin wins' : 'Last coin loses'); c.addEventListener('click', () => { st.wins = w; reset(); draw(); }); return c; }));
    range.value = String(st.n); out.textContent = String(st.n); showBtn.setAttribute('aria-pressed', String(st.show));
    takes.forEach((b, i) => { b.hidden = i + 1 > st.k; b.disabled = st.over || i + 1 > st.left; });
    // coins on top, positions 0 … n below; more than 14 coins take two rows, so the numbers stay big enough on a phone
    const two = st.n > 14; const per = two ? Math.ceil((st.n + 1) / 2) : st.n + 1; const gap = Math.min(40, 600 / per); const r = Math.min(13, gap / 2 - 2);
    const x = (p) => 20 + gap / 2 + (p % per) * gap; const y = (p) => Math.floor(p / per) * 132;
    pic.setAttribute('viewBox', `0 0 640 ${two ? 276 : 144}`);
    const parts = [];
    for (let p = 1; p <= st.n; p += 1) parts.push(svg('circle', { cx: x(p).toFixed(1), cy: y(p) + 30, r: r.toFixed(1), style: p <= st.left ? 'fill:color-mix(in srgb, var(--t-algebra) 40%, var(--surface));stroke:var(--t-algebra);stroke-width:2' : 'fill:none;stroke:var(--line-strong);stroke-width:1.5;stroke-dasharray:3 3' }));
    for (let p = 0; p <= st.n; p += 1) {
      const lose = st.show && L(p); const here = p === st.left;
      parts.push(svg('rect', { x: (x(p) - gap / 2 + 2).toFixed(1), y: y(p) + 62, width: (gap - 4).toFixed(1), height: 34, rx: 6,
        style: `fill:${lose ? 'color-mix(in srgb, var(--tc) 30%, var(--surface))' : 'var(--surface)'};stroke:${here ? 'var(--accent)' : 'var(--line-strong)'};stroke-width:${here ? 3 : 1.5}` }),
      svg('text', { x: x(p).toFixed(1), y: y(p) + 85, 'text-anchor': 'middle', class: 'd-text', style: `font-size:18px;font-weight:${here ? 700 : 400}` }, String(p)));
      if (st.show) parts.push(svg('text', { x: x(p).toFixed(1), y: y(p) + 119, 'text-anchor': 'middle', class: 'd-text', style: `font-size:18px;font-weight:700;fill:${lose ? 'var(--tc)' : 'var(--muted)'}` }, m[p]));
    }
    pic.replaceChildren(...parts);
    pic.setAttribute('aria-label', `${st.left} of ${st.n} coins left. Positions 0 to ${st.n}` + (st.show ? `; the L positions are ${m.map((v, p) => (v === 'L' ? p : null)).filter((v) => v !== null).join(', ')}.` : '.'));
    const lastWho = st.log.length && st.log[st.log.length - 1].startsWith('You') ? 'you' : 'the computer';
    if (st.over) {
      const youWin = (lastWho === 'you') === st.wins;
      say.textContent = `${lastWho === 'you' ? 'You' : 'The computer'} took the last coin: ${youWin ? 'you win!' : 'the computer wins.'}${youWin ? '' : ' Press Show W and L, and try to leave an L every time.'}`;
    } else say.textContent = `${st.left} coin${st.left === 1 ? '' : 's'} left. Your turn: take ${Math.min(st.k, st.left) === 1 ? '1' : `1 to ${Math.min(st.k, st.left)}`}.${st.show ? ` This position is ${m[st.left]} for you.` : ''}`;
    log.textContent = st.log.join(' ');
  }
  draw();
}
