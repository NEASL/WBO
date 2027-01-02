// problems.js: the problem bank (filter, sort, render). Used by practice.html and the practice-list widget.
import { loadData, store, h, url, levelDots, topicTag, fmtClock } from './core.js';
import { isPaperDone } from './plan-tasks.js';

export const TYPE_LABEL = { A: 'A-problem', B: 'B-problem', P: 'Closing problem', F: 'Final problem', S: 'Second-round problem' };
/** Exam pace in minutes: 8 A-problems in about 25 minutes, 4 B-problems in about 35, the closing problem in 20.
    A second-round B-problem is held to the B pace. A final problem has no pace (part 2 is answer only). */
export const PACE = { A: 3, B: 9, S: 9, P: 20 };
const ROUND_ORDER = { first: 0, closing: 1, final: 2, second: 3 };

/** Load everything the bank needs, once. */
export async function loadBank() {
  const [{ problems }, { papers }, { tracks }, plan] = await Promise.all([
    loadData('problems'), loadData('papers'), loadData('units'), loadData('plan'),
  ]);
  return {
    problems,
    papers,
    papersById: Object.fromEntries(papers.map((p) => [p.id, p])),
    plan,
    tracks,
    tracksById: Object.fromEntries(tracks.map((t) => [t.id, t])),
  };
}

/** Read a filter from URL parameters or a "key=value&..." string. */
export function parseFilter(input) {
  const q = input instanceof URLSearchParams ? input : new URLSearchParams(input || '');
  const list = (k) => (q.get(k) ? q.get(k).split(',').map((s) => s.trim()).filter(Boolean) : []);
  const num = (k) => (q.get(k) && !Number.isNaN(Number(q.get(k))) ? Number(q.get(k)) : null);
  const levels = new Set();
  if (q.get('level')) {
    for (const part of q.get('level').split(',')) {
      const [a, b] = part.split('-').map(Number);
      for (let l = a; l <= (b || a); l += 1) if (l >= 1 && l <= 3) levels.add(l);
    }
  }
  return {
    ids: list('ids'),
    topics: list('topic'),
    types: list('type'),
    levels: [...levels],
    from: num('from'),
    to: num('to'),
    status: q.get('status') || 'all',
    papers: list('paper'),
    limit: num('limit'),
    hideMocks: q.get('mocks') !== 'show',
  };
}

/** Turn a filter back into URL parameters (only the parts that are set). */
export function filterToParams(f) {
  const q = new URLSearchParams();
  if (f.ids?.length) q.set('ids', f.ids.join(','));
  if (f.topics.length) q.set('topic', f.topics.join(','));
  if (f.types.length) q.set('type', f.types.join(','));
  if (f.levels.length) q.set('level', [...f.levels].sort().join(','));
  if (f.from) q.set('from', f.from);
  if (f.to) q.set('to', f.to);
  if (f.status && f.status !== 'all') q.set('status', f.status);
  if (f.papers?.length) q.set('paper', f.papers.join(','));
  if (f.limit) q.set('limit', f.limit);
  if (!f.hideMocks) q.set('mocks', 'show');
  return q;
}

/** A mock paper is "locked" until you have taken its mock: saved, marked on Exams, or ticked on Plan or Home. */
export function isLockedMock(paper, plan) {
  return paper?.use === 'mock' && !isPaperDone(plan, paper.id);
}

function noKey(no) {
  const m = /^([ABP])(\d+)$/.exec(no);
  if (!m) return 99;
  return m[1] === 'A' ? Number(m[2]) : m[1] === 'B' ? 8 + Number(m[2]) : Number(m[2]);
}

export function sortProblems(list, papersById) {
  return [...list].sort((a, b) => {
    const pa = papersById[a.paper]; const pb = papersById[b.paper];
    return (ROUND_ORDER[pa.round] - ROUND_ORDER[pb.round]) || (pb.year - pa.year) || (noKey(a.no) - noKey(b.no));
  });
}

/** Oldest mark first. Marks without a time (set before 23 Dec 2026) count as the oldest, in the order they were made. */
function byMarkTime(marks) {
  const times = store.markedAt();
  const order = Object.keys(marks);
  return (a, b) => (times[a.id] || '').localeCompare(times[b.id] || '') || order.indexOf(a.id) - order.indexOf(b.id);
}

/** The Redo list: every problem marked wrong, oldest mark first. */
export function wrongOldestFirst(bank) {
  const marks = store.marks();
  return bank.problems.filter((p) => marks[p.id] === 'wrong' && bank.papersById[p.paper]).sort(byMarkTime(marks));
}

/** Apply a filter. Returns { items, total } where total ignores the limit. */
export function applyFilter(bank, f) {
  const marks = store.marks();
  let items = bank.problems.filter((p) => {
    const paper = bank.papersById[p.paper];
    if (!paper) return false;
    if (f.ids?.length && !f.ids.includes(p.id)) return false;
    if (f.papers?.length && !f.papers.includes(p.paper)) return false;
    if (f.topics.length && !f.topics.includes(p.topic)) return false;
    if (f.types.length && !f.types.includes(p.type)) return false;
    if (f.levels.length && !f.levels.includes(p.level)) return false;
    if (f.from && paper.year < f.from) return false;
    if (f.to && paper.year > f.to) return false;
    const m = marks[p.id];
    if (f.status === 'new' && m) return false;
    if (f.status === 'right' && m !== 'right') return false;
    if (f.status === 'wrong' && m !== 'wrong') return false;
    if (f.hideMocks && f.status !== 'wrong' && f.status !== 'right' && isLockedMock(paper, bank.plan)) return false;
    return true;
  });
  // A hand-picked list (ids=...) keeps the order it was given in. Wrong problems: oldest mark first,
  // as in the Redo list on Home. Otherwise: newest paper first.
  if (f.ids?.length) items = items.sort((a, b) => f.ids.indexOf(a.id) - f.ids.indexOf(b.id));
  else if (f.status === 'wrong') items = items.sort(byMarkTime(marks));
  else items = sortProblems(items, bank.papersById);
  const total = items.length;
  if (f.limit && items.length > f.limit) {
    // Prefer problems you have not tried yet, but keep the order stable.
    const fresh = items.filter((p) => !marks[p.id]);
    const tried = items.filter((p) => marks[p.id]);
    items = [...fresh, ...tried].slice(0, f.limit);
  }
  return { items, total };
}

export function problemLabel(p, paper) {
  if (paper.round === 'closing') return `Closing ${paper.year}`;
  if (paper.round === 'final') return `Final ${paper.year} · ${p.no}`;
  if (paper.round === 'second') return `Second round ${paper.year} · ${p.no}`;
  return `${paper.year} · ${p.no}`;
}

/** Where the English solution of a paper is: the official PDF, or our own page. Null if not written yet. */
export function solutionHref(paper) {
  if (paper.links?.en?.solutions) return paper.links.en.solutions;
  if (paper.ownSolution && paper.ownSolutionStatus === 'ready') return url(paper.ownSolution);
  return null;
}

/** Links to a paper's problems and its English solution. */
export function paperLinks(paper) {
  const en = paper.links?.en || {};
  const out = [];
  if (en.problems) out.push(h('a', { href: en.problems, target: '_blank', rel: 'noopener' }, 'Problems'));
  const sol = solutionHref(paper);
  if (sol) out.push(h('a', { href: sol, target: en.solutions ? '_blank' : null, rel: en.solutions ? 'noopener' : null }, 'Solutions'));
  else if ('ownSolution' in paper) out.push(h('span', { class: 'small muted' }, 'English solution: coming soon'));
  return out;
}

/** Right / wrong toggle buttons for one problem. */
export function markButtons(id, onChange) {
  const right = h('button', { type: 'button', class: 'btn btn--small btn--good', 'aria-pressed': 'false', 'aria-label': `${id}: right`, 'data-focus-key': `mark:${id}:right` }, 'Right');
  const wrong = h('button', { type: 'button', class: 'btn btn--small btn--bad', 'aria-pressed': 'false', 'aria-label': `${id}: wrong`, 'data-focus-key': `mark:${id}:wrong` }, 'Wrong');
  const sync = () => {
    const m = store.mark(id);
    right.setAttribute('aria-pressed', String(m === 'right'));
    wrong.setAttribute('aria-pressed', String(m === 'wrong'));
  };
  const set = (v) => { store.setMark(id, store.mark(id) === v ? null : v); sync(); onChange?.(); };
  right.addEventListener('click', () => set('right'));
  wrong.addEventListener('click', () => set('wrong'));
  sync();
  store.follow(right, sync);
  return h('div', { class: 'item__actions', role: 'group', 'aria-label': `Mark ${id}` }, right, wrong);
}

/** A small note per problem: your error log ("what was the key idea?"). It is stored at every key press,
    so nothing is lost when you tap a link, or when a phone reloads the page, right after typing. */
export function noteBox(id) {
  const saved = store.note(id);
  const area = h('textarea', { 'aria-label': `Note for ${id}`, placeholder: 'One line: what was the key idea? What went wrong?', hidden: saved ? null : true });
  area.value = saved;
  area.addEventListener('input', () => store.setNote(id, area.value));
  const btn = h('button', { type: 'button', class: 'btn btn--small btn--ghost', 'aria-expanded': String(Boolean(saved)) }, saved ? 'Note' : '+ Note');
  btn.addEventListener('click', () => {
    area.hidden = !area.hidden;
    btn.setAttribute('aria-expanded', String(!area.hidden));
    if (!area.hidden) area.focus();
  });
  store.follow(area, () => { // written in another tab: show it here, so that this copy never replaces it
    const now = store.note(id);
    if (now === area.value.trim()) return;
    area.value = now;
    if (now) { area.hidden = false; btn.setAttribute('aria-expanded', 'true'); }
  });
  return { btn, area };
}

/** Minutes spent on one problem: a stopwatch (Start, Stop), or type the minutes. Only one stopwatch runs at a time.
    This tab remembers the running one (sessionStorage), because a phone may reload the page while you read the paper. */
let running = null; // { id, stop }
const RUN_KEY = 'wobprep.stopwatch';
function keepRun(run) { try { if (run) sessionStorage.setItem(RUN_KEY, JSON.stringify(run)); else sessionStorage.removeItem(RUN_KEY); } catch { /* not remembered */ } }
function keptRun() {
  try { const run = JSON.parse(sessionStorage.getItem(RUN_KEY)); return run && Date.now() - run.start < 45 * 60e3 ? run : null; } catch { return null; }
}
function timeBox(p) {
  const pace = PACE[p.type];
  if (running?.id === p.id) running.stop(); // the list is drawn again: save the time first
  // A text box, not type="number": then "2,5" and "4 min" work in every language setting.
  const input = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': `Minutes spent on ${p.id}` });
  const saved = store.minutes()[p.id];
  if (saved) input.value = String(saved);
  const note = h('span', { class: 'small muted' });
  const showNote = (text) => {
    const m = store.minutes()[p.id];
    note.className = `small ${text || !m || !pace ? 'muted' : m <= pace ? 'pace--ok' : 'pace--slow'}`;
    note.textContent = text || (!pace || !m ? '' : m <= pace ? 'On exam pace.' : `Slower than exam pace (about ${pace} min).`);
  };
  const btn = h('button', { type: 'button', class: 'btn btn--small btn--ghost', 'aria-pressed': 'false', 'aria-label': `Start the stopwatch for ${p.id}` }, 'Start');
  let start = 0; let tick = null;
  const stop = () => {
    clearInterval(tick); tick = null; running = null; keepRun(null);
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', `Start the stopwatch for ${p.id}`);
    btn.textContent = 'Start';
    const m = Math.max(0.5, Math.round((Date.now() - start) / 30000) / 2);  // to the nearest half minute
    input.value = String(m);
    store.setMinutes(p.id, m);
    showNote();
  };
  const run = (from) => {
    running?.stop();
    start = from; running = { id: p.id, stop }; keepRun({ id: p.id, start });
    btn.setAttribute('aria-pressed', 'true');
    btn.setAttribute('aria-label', `Stop the stopwatch for ${p.id}`);
    const draw = () => { btn.textContent = `Stop · ${fmtClock((Date.now() - start) / 1000)}`; };
    draw(); tick = setInterval(() => { if (btn.isConnected) draw(); else stop(); }, 1000);
  };
  btn.addEventListener('click', () => { if (tick) stop(); else run(Date.now()); });
  input.addEventListener('change', () => {
    const text = input.value.trim();
    const v = Number.parseFloat(text.replace(',', '.'));
    if (text && !(v > 0 && v <= 300)) { showNote('Type the minutes as a number, like 4 or 2.5.'); return; }
    const m = text ? Math.round(v * 2) / 2 || 0.5 : null;
    if (m) input.value = String(m);
    store.setMinutes(p.id, m);
    showNote();
  });
  showNote();
  store.follow(input, () => {
    if (tick || document.activeElement === input) return; // the stopwatch runs here, or you are typing
    const m = store.minutes()[p.id];
    input.value = m ? String(m) : '';
    showNote();
  });
  if (!running && keptRun()?.id === p.id) run(keptRun().start);
  return h('div', { class: 'item__time', role: 'group', 'aria-label': `Time for ${p.id}` },
    h('span', { class: 'small muted' }, 'Time'), btn, input, h('span', { class: 'small muted' }, 'min'), note);
}

/** Your average minutes per type of problem, from every timed problem (null if none is timed yet). */
export function averageMinutes(bank) {
  const mins = store.minutes(); const sums = {};
  for (const p of bank.problems) {
    if (!(mins[p.id] > 0)) continue;
    const s = (sums[p.type] ||= { total: 0, n: 0 });
    s.total += mins[p.id]; s.n += 1;
  }
  const out = Object.entries(sums).map(([type, s]) => ({ type, n: s.n, avg: Math.round((s.total / s.n) * 10) / 10 }));
  return out.length ? out.sort((a, b) => Object.keys(TYPE_LABEL).indexOf(a.type) - Object.keys(TYPE_LABEL).indexOf(b.type)) : null;
}

/** One problem as a list item. */
export function renderProblem(p, bank, { onChange } = {}) {
  const paper = bank.papersById[p.paper];
  const locked = isLockedMock(paper, bank.plan);
  const note = noteBox(p.id);
  const actions = markButtons(p.id, onChange);
  actions.prepend(note.btn);
  return h('li', { class: 'item', 'data-topic': p.topic, id: p.id },
    h('div', { class: 'stack' },
      h('div', { class: 'item__top' },
        h('span', { class: 'pill-id' }, problemLabel(p, paper)),
        topicTag(p.topic, bank.tracksById),
        levelDots(p.level),
        h('span', { class: 'tag tag--plain' }, `${p.points} pts`),
        locked ? h('span', { class: 'tag tag--warn', title: 'Saved for a timed mock' }, `Mock paper · ${paper.planDay}`) : null),
      h('div', {}, p.desc),
      h('div', { class: 'item__links' }, paperLinks(paper)),
      timeBox(p),
      note.area),
    actions);
}
