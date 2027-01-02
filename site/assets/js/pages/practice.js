import { renderShell, h, fill, store, showError } from '../core.js';
import { loadBank, parseFilter, filterToParams, applyFilter, renderProblem, averageMinutes, TYPE_LABEL, PACE } from '../problems.js';

renderShell();

const PAGE = 40;

async function main() {
  const bank = await loadBank();
  const f = parseFilter(new URLSearchParams(location.search));
  const years = [...new Set(bank.papers.map((p) => p.year))].sort((a, b) => a - b);
  let shown = PAGE;
  const slot = (n) => document.querySelector(`[data-slot="${n}"]`);
  const label = (text) => h('span', { class: 'small muted', style: 'width:56px;align-self:center' }, text);

  // A row of toggle chips that edits one list in the filter.
  function chipRow(name, key, options) {
    const row = h('div', { class: 'chips', role: 'group', 'aria-label': name });
    row.append(label(name), ...options.map(([value, text, topic]) => h('button', {
      type: 'button', class: 'chip', 'aria-pressed': String(f[key].includes(value)), 'data-topic': topic || null,
      onclick: (e) => {
        const on = f[key].includes(value);
        f[key] = on ? f[key].filter((v) => v !== value) : [...f[key], value];
        e.currentTarget.setAttribute('aria-pressed', String(!on));
        changed();
      },
    }, text)));
    return row;
  }
  function statusRow() {
    const row = h('div', { class: 'chips', role: 'group', 'aria-label': 'Status' });
    const buttons = [['all', 'All'], ['new', 'Not tried'], ['right', 'Right'], ['wrong', 'Wrong']].map(([v, t]) => h('button', {
      type: 'button', class: 'chip', 'aria-pressed': String(f.status === v), 'data-value': v,
      onclick: () => {
        f.status = v;
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === v)));
        changed();
      },
    }, t));
    row.append(label('Status'), ...buttons);
    return row;
  }
  function yearRow() {
    const sel = (key, name) => {
      const s = h('select', { 'aria-label': name }, h('option', { value: '' }, 'any'),
        years.map((y) => h('option', { value: String(y), selected: f[key] === y ? true : null }, String(y))));
      s.addEventListener('change', () => { f[key] = s.value ? Number(s.value) : null; changed(); });
      return s;
    };
    const mocks = h('input', { type: 'checkbox', id: 'hide-mocks' });
    mocks.checked = f.hideMocks;
    mocks.addEventListener('change', () => { f.hideMocks = mocks.checked; changed(); });
    return h('div', { class: 'row' }, label('Years'), sel('from', 'From year'), h('span', { class: 'muted' }, 'to'), sel('to', 'To year'),
      h('label', { for: 'hide-mocks', class: 'row small', style: 'margin-left:auto;gap:6px' }, mocks, 'Hide papers saved for mocks'));
  }
  function drawFilters() {
    fill(slot('filters'),
      // Only when a link asked for some papers (the plan does, after a mock): show it, so you can switch it off.
      f.papers.length ? chipRow('Paper', 'papers', f.papers.filter((id) => bank.papersById[id]).map((id) => [id, bank.papersById[id].title])) : null,
      chipRow('Topic', 'topics', bank.tracks.filter((t) => t.kind === 'topic').map((t) => [t.id, t.short, t.id])),
      chipRow('Level', 'levels', [[1, '● 1'], [2, '●● 2'], [3, '●●● 3']]),
      chipRow('Type', 'types', Object.entries(TYPE_LABEL)),
      yearRow(),
      statusRow());
  }

  function changed() {
    shown = PAGE;
    f.limit = null;
    history.replaceState(null, '', `${location.pathname}?${filterToParams(f)}`);
    renderList();
  }

  function renderList() {
    // With a limit (from a plan link) the list is a short pick: problems you have not tried come first.
    const { items, total } = applyFilter(bank, f);
    const visible = f.limit ? items : items.slice(0, shown);
    slot('count').textContent = f.limit
      ? `${visible.length} picked for you, from ${total} matching problems`
      : `${total} problem${total === 1 ? '' : 's'}${total > visible.length ? `, showing ${visible.length}` : ''}`;
    slot('list').replaceChildren(...(visible.length ? visible.map((p) => renderProblem(p, bank))
      : [h('li', { class: 'item muted' }, f.status === 'wrong' ? 'No problem here is marked wrong.' : 'No problems match. Try fewer filters.')]));
    let more = '';
    if (f.limit && total > visible.length) {
      more = h('button', { type: 'button', class: 'btn', onclick: () => changed() }, `Show all ${total}`);
    } else if (!f.limit && total > visible.length) {
      more = h('button', { type: 'button', class: 'btn', onclick: () => { shown += PAGE; renderList(); } }, `Show ${Math.min(PAGE, total - visible.length)} more`);
    }
    slot('more').replaceChildren(more);
  }

  // Speed: your average minutes per type of problem, next to the exam pace (F5).
  function renderPace() {
    const avg = averageMinutes(bank);
    slot('pace').textContent = avg
      ? `Your average time: ${avg.map((a) => `${TYPE_LABEL[a.type]}s ${a.avg} min (${a.n} timed)`).join(', ')}. Exam pace: A about ${PACE.A} min, B about ${PACE.B} min.`
      : `Speed matters. Press Start when you begin a problem, or type your minutes. In the exam, an A-problem gets about ${PACE.A} minutes and a B-problem about ${PACE.B}.`;
  }

  document.querySelector('[data-action="reset"]').addEventListener('click', () => {
    Object.assign(f, parseFilter(''));
    drawFilters(); changed();
  });

  drawFilters();
  renderList();
  renderPace();
  store.onChange(renderPace);
}
main().catch(showError);
