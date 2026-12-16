// Logic grid: one row per person, one column per option, exactly one ✓ in each row and each column.
// Tap a box: empty → ✗ → ✓ → empty. The grid fills itself (grey): a ✓ crosses out the rest of its row and column,
// and the last open box of a row or column gets the ✓. It says when two marks clash, and when the puzzle is solved.
// Markup: <div data-widget="logic-grid" data-rows="Ann,Ben,Eva" data-cols="cat,dog,fish" data-answer="dog,fish,cat">
//           <ol><li>Clue one.</li> …</ol></div>   (the clues stay on top; data-answer gives each row's column)
const MARK = ['', '✗', '✓'];
const WORD = ['empty', 'no', 'yes'];

export default function mount(el, { h }) {
  const list = (s) => (s || '').split(',').map((t) => t.trim()).filter(Boolean);
  const rows = list(el.dataset.rows); const cols = list(el.dataset.cols); const answer = list(el.dataset.answer);
  if (rows.length < 2 || rows.length !== cols.length) throw new Error('logic-grid needs as many rows as columns');
  const n = rows.length;
  const user = rows.map(() => cols.map(() => 0)); // 0 empty, 1 no, 2 yes
  const cells = []; const say = h('p', { class: 'lg-say', 'aria-live': 'polite' });
  const reset = h('button', { type: 'button', class: 'btn btn--small' }, 'Start again');
  reset.addEventListener('click', () => { user.forEach((r) => r.fill(0)); draw(); });

  const table = h('table', { class: 'lg' },
    h('thead', {}, h('tr', {}, h('td', {}), ...cols.map((c) => h('th', { scope: 'col' }, c)))),
    h('tbody', {}, ...rows.map((r, i) => h('tr', {}, h('th', { scope: 'row' }, r), ...cols.map((c, j) => {
      const b = h('button', { type: 'button', class: 'lg-cell' });
      b.addEventListener('click', () => { user[i][j] = (user[i][j] + 1) % 3; draw(); });
      (cells[i] ||= [])[j] = b;
      return h('td', {}, b);
    })))));
  el.classList.add('lg-wrap');
  el.append(h('div', { class: 'table-scroll' }, table), say, h('div', { class: 'row' }, reset));

  // What the grid knows: the learner's own marks, plus what follows from them.
  function derive() {
    const st = user.map((r) => r.slice()); const auto = user.map((r) => r.map(() => false));
    const set = (i, j, v) => { if (st[i][j] === 0) { st[i][j] = v; auto[i][j] = true; return true; } return false; };
    for (let changed = true; changed;) {
      changed = false;
      for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) {
        if (st[i][j] !== 2) continue;
        for (let k = 0; k < n; k += 1) { if (k !== j) changed = set(i, k, 1) || changed; if (k !== i) changed = set(k, j, 1) || changed; }
      }
      for (let i = 0; i < n; i += 1) { // the last open box of a row, or of a column
        const r = [...Array(n).keys()].filter((j) => st[i][j] !== 1); if (r.length === 1) changed = set(i, r[0], 2) || changed;
        const c = [...Array(n).keys()].filter((k) => st[k][i] !== 1); if (c.length === 1) changed = set(c[0], i, 2) || changed;
      }
    }
    return { st, auto };
  }

  function clash(st) {
    for (let i = 0; i < n; i += 1) {
      const row = st[i]; const col = st.map((r) => r[i]);
      if (row.filter((v) => v === 2).length > 1) return `Row ${rows[i]} has two ✓. Only one can be right.`;
      if (col.filter((v) => v === 2).length > 1) return `Column ${cols[i]} has two ✓. Only one can be right.`;
      if (row.every((v) => v === 1)) return `Row ${rows[i]} has no open box left. Check your crosses.`;
      if (col.every((v) => v === 1)) return `Column ${cols[i]} has no open box left. Check your crosses.`;
    }
    return '';
  }

  function draw() {
    const { st, auto } = derive();
    for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) {
      const b = cells[i][j]; const v = st[i][j];
      b.textContent = MARK[v];
      b.className = `lg-cell${v === 1 ? ' is-no' : ''}${v === 2 ? ' is-yes' : ''}${auto[i][j] ? ' is-auto' : ''}`;
      b.setAttribute('aria-label', `${rows[i]} and ${cols[j]}: ${WORD[v]}${auto[i][j] ? ', filled in for you' : ''}`);
    }
    const bad = clash(st); const done = st.filter((r) => r.includes(2)).length;
    say.className = 'lg-say';
    if (bad) { say.textContent = bad; say.classList.add('is-bad'); return; }
    if (done < n) { say.textContent = `${done} of ${n} rows have their ✓. Use a clue to cross out a box.`; return; }
    const got = st.map((r) => cols[r.indexOf(2)]);
    const right = answer.length === n && got.every((c, i) => c === answer[i]);
    say.textContent = right ? `Solved! ${rows.map((r, i) => `${r}: ${got[i]}`).join(', ')}.` : 'Every row has a ✓, but it does not fit all the clues. Read them again.';
    say.classList.add(right ? 'is-ok' : 'is-bad');
  }
  draw();
}
