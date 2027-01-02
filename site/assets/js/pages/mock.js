import { renderShell, loadData, store, h, svg, url, params, fmtDate, Timer, fmtClock, showError, fill } from '../core.js';
import { paperLinks, solutionHref } from '../problems.js';
import { scoreChart } from '../charts.js';
import { isTaskDone, isPaperDone, taskKey } from '../plan-tasks.js';

renderShell();

const DRAFT_KEY = 'wobprep.v1.mockdraft';
const A_NOS = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'];
const B_NOS = ['B1', 'B2', 'B3', 'B4'];

function readDraft() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch { return null; } }
function writeDraft(s) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(s)); } catch { /* storage full or blocked */ } }
function clearDraft() { try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ } }

async function main() {
  const [config, { papers }, plan] = await Promise.all([loadData('config'), loadData('papers'), loadData('plan')]);
  const ex = config.exam;
  const byId = Object.fromEntries(papers.map((p) => [p.id, p]));
  const firsts = papers.filter((p) => p.round === 'first').sort((a, b) => b.year - a.year);
  const closings = papers.filter((p) => p.round === 'closing').sort((a, b) => b.year - a.year);
  const mockTasks = plan.days.flatMap((d) => d.tasks.map((t, i) => ({ ...t, day: d.id, key: taskKey(d, i) })).filter((t) => t.type === 'mock'));

  // Which papers to use: the link wins, then an unfinished draft, then the next planned mock.
  const q = params();
  // The first planned mock that is not done: saved here, or ticked on Plan or Home (the same rule as there). Asked again after each saved mock.
  const nextPlanned = () => mockTasks.find((t) => !isTaskDone(t, t.key)) || mockTasks.at(-1);
  const paperDone = (id) => isPaperDone(plan, id);
  const fresh = (r1, cp) => ({ r1, cp: cp || '', answers: {}, phase: 'ready', left: ex.part1.minutes * 60, marks: {}, part2: 0 });
  const draft = readDraft();
  /** The draft without its seconds, to see if another tab changed it. */
  const keyOf = (d) => JSON.stringify(d && { ...d, left: 0 });
  let seen = keyOf(draft);
  let s = draft;
  if (q.get('r1') && byId[q.get('r1')] && (!s || s.r1 !== q.get('r1'))) s = fresh(q.get('r1'), q.get('cp'));
  if (!s || !byId[s.r1]) s = fresh(nextPlanned().r1, nextPlanned().cp);
  // A link can open another paper while a mock is not saved yet. Its answers stay until the new mock starts, and the setup says so.
  const inProgress = (d) => ['p1', 'p2', 'marking'].includes(d?.phase) && Boolean(byId[d.r1]);
  let unsaved = s !== draft && inProgress(draft) ? draft : null;
  const save = () => { if (!unsaved) { writeDraft(s); seen = keyOf(s); } };
  /** Papers picked by hand: drop the papers from the address, so a reload keeps your pick. */
  const ownPick = () => history.replaceState(null, '', location.pathname);

  const slot = (n) => document.querySelector(`[data-slot="${n}"]`);
  let timer = null;

  /* ---------- Setup ---------- */
  function renderSetup() {
    const locked = s.phase !== 'ready';
    const mockLabel = (p) => {
      const t = mockTasks.find((x) => x.r1 === p.id);
      return `${p.year}${t ? ` · planned for Day ${t.day.slice(1)}` : ''}${paperDone(p.id) ? ' · done before' : ''}`;
    };
    const r1Sel = h('select', { id: 'r1', disabled: locked ? true : null }, firsts.map((p) => h('option', { value: p.id, selected: p.id === s.r1 ? true : null }, mockLabel(p))));
    const cpSel = h('select', { id: 'cp', disabled: locked ? true : null }, h('option', { value: '' }, 'None (part 1 only)'),
      closings.map((p) => h('option', { value: p.id, selected: p.id === s.cp ? true : null }, `${p.year}${p.minutes !== 20 ? ` (${p.minutes} min in that year)` : ''}`)));
    r1Sel.addEventListener('change', () => { s.r1 = r1Sel.value; save(); ownPick(); renderAll(); });
    cpSel.addEventListener('change', () => { s.cp = cpSel.value; save(); ownPick(); renderAll(); });
    const r1 = byId[s.r1]; const cp = byId[s.cp];
    const note = s.phase === 'saved' ? 'This mock is saved. Use "Set up another mock" below to start a new one.'
      : locked ? 'The mock has started. Reset the timer to change papers.'
        : 'Open the paper in a new tab, but do not read it before you start the timer.';
    const oldYear = unsaved && byId[unsaved.r1].year;
    fill(slot('setup'),
      h('h3', { 'aria-level': '2', style: 'margin:0' }, 'Papers'),
      unsaved ? h('div', { class: 'callout callout--trap stack', style: 'margin-bottom:0' },
        h('span', {}, h('strong', {}, `Your mock of ${oldYear} is not saved yet. `), `If you start the mock of ${r1.year}, the answers of ${oldYear} are deleted.`),
        h('div', { class: 'row' }, h('a', { class: 'btn btn--small', href: url('mock.html') }, `Go back to ${oldYear}`))) : null,
      h('div', { class: 'field' }, h('label', { for: 'r1' }, 'Part 1: first-round paper'), r1Sel,
        h('div', { class: 'item__links' }, paperLinks(r1).slice(0, 1))),
      h('div', { class: 'field' }, h('label', { for: 'cp' }, 'Part 2: closing problem'), cpSel,
        cp ? h('div', { class: 'item__links' }, paperLinks(cp).slice(0, 1)) : null),
      paperDone(s.r1) ? h('p', { class: 'small callout callout--note' }, 'You have done this paper before. The score will look better than it is.') : null,
      h('p', { class: 'small muted', style: 'margin:0' }, note));
  }

  /* ---------- Clock ---------- */
  function phaseSeconds(phase) { return (phase === 'p2' ? ex.part2.minutes : ex.part1.minutes) * 60; }

  function paceBar(phase, left) {
    const total = phaseSeconds(phase);
    const elapsed = (total - left) / 60;
    const zones = phase === 'p2'
      ? [[0, ex.part2.minutes, 'Part 2: easy parts first', 'var(--t-algebra)']]
      : [[0, 20, 'A1–A8', 'var(--t-counting)'], [20, 50, 'B1–B4', 'var(--t-geometry)'], [50, 60, 'Check', 'var(--t-logic)']];
    const span = total / 60; const W = 400; const sx = (m) => 10 + (m / span) * (W - 20);
    const g = svg('svg', { viewBox: `0 0 ${W} 64`, role: 'img', style: 'width:100%;height:auto;display:block', 'aria-label': `Pace guide. ${Math.floor(elapsed)} of ${span} minutes used.` });
    zones.forEach(([a, b, label, c]) => {
      g.append(svg('rect', { x: sx(a), y: 8, width: sx(b) - sx(a) - 2, height: 22, rx: 4, style: `fill:${c};opacity:.25` }));
      g.append(svg('text', { x: (sx(a) + sx(b)) / 2, y: 24, 'text-anchor': 'middle', class: 'd-text', style: 'font-size:14px' }, label));
      g.append(svg('text', { x: sx(a), y: 48, 'text-anchor': 'middle', class: 'd-text d-text--muted', style: 'font-size:13px' }, `${a}`));
    });
    g.append(svg('text', { x: sx(span), y: 48, 'text-anchor': 'end', class: 'd-text d-text--muted', style: 'font-size:13px' }, `${span} min`));
    g.append(svg('line', { x1: sx(elapsed), x2: sx(elapsed), y1: 2, y2: 36, style: 'stroke:var(--ink);stroke-width:3;stroke-linecap:round' }));
    return h('div', { 'data-pace': '' }, g, h('p', { class: 'small muted', style: 'margin:4px 0 0' },
      phase === 'p2' ? 'Pace guide: do the easy parts first.' : 'Pace guide: A-problems about 20 minutes, B-problems about 30, then check and guess.'));
  }

  function renderClock() {
    const box = slot('clock');
    const label = { ready: `Part 1 · ${ex.part1.minutes} minutes`, p1: `Part 1 · ${ex.part1.minutes} minutes`, p2: `Part 2 · ${ex.part2.minutes} minutes`, marking: 'Time is up', saved: 'Saved' }[s.phase];
    const clock = h('div', { class: 'clock', role: 'timer', 'aria-live': 'off' }, fmtClock(s.left));
    const status = h('p', { class: 'small muted', 'aria-live': 'polite', style: 'margin:0' });
    const running = timer?.running;
    const startText = s.phase === 'ready' ? 'Start part 1' : running ? 'Pause'
      : s.phase === 'p2' && s.left === phaseSeconds('p2') ? 'Start part 2' : 'Resume';
    const startBtn = h('button', { type: 'button', class: 'btn btn--primary' }, startText);
    const nextBtn = h('button', { type: 'button', class: 'btn' }, s.phase === 'p1' && s.cp ? 'Go to part 2' : 'Finish');
    const resetBtn = h('button', { type: 'button', class: 'btn btn--ghost' }, 'Reset');
    const pace = s.phase === 'p1' || s.phase === 'p2' || s.phase === 'ready' ? paceBar(s.phase === 'p2' ? 'p2' : 'p1', s.left) : null;

    startBtn.hidden = s.phase === 'marking' || s.phase === 'saved';
    nextBtn.hidden = !(s.phase === 'p1' || s.phase === 'p2');
    startBtn.addEventListener('click', () => {
      if (s.phase === 'ready') { s.phase = 'p1'; unsaved = null; save(); renderSetup(); }
      if (timer?.running) { timer.pause(); s.left = timer.left; delete s.endAt; save(); } else { startTimer(); }
      renderClock();
    });
    nextBtn.addEventListener('click', () => endPhase());
    resetBtn.addEventListener('click', () => {
      if (s.phase !== 'ready' && !confirmReset()) return;
      timer?.pause(); timer = null;
      s = fresh(s.r1, s.cp); save(); renderAll();
    });

    fill(box, h('h3', { 'aria-level': '2', style: 'margin:0' }, label), clock, pace, status, h('div', { class: 'row' }, startBtn, nextBtn, resetBtn));
    box._clock = clock; box._status = status;
    if (s.phase === 'marking') status.textContent = 'Pens down. Now mark your answers below.';
    else if (s.phase === 'p2' && !running && s.left === phaseSeconds('p2')) status.textContent = 'Part 1 is over. Take a short break, then start part 2.';
    else if ((s.phase === 'p1' || s.phase === 'p2') && !running) status.textContent = 'Paused.';
  }
  // A reset deletes the answers, so ask first, inside the page (no browser dialogs).
  let resetArmed = false;
  function confirmReset() {
    if (resetArmed) { resetArmed = false; return true; }
    resetArmed = true;
    slot('clock')._status.textContent = 'Press Reset again to delete this attempt.';
    setTimeout(() => { resetArmed = false; }, 4000);
    return false;
  }

  function startTimer() {
    const t = new Timer(s.left, {
      onTick: (left, total) => {
        if (timer !== t || pull()) return;
        s.left = left; save();
        const box = slot('clock');
        if (box._clock) {
          box._clock.textContent = fmtClock(left);
          box._clock.classList.toggle('is-low', left > 0 && left <= Math.min(300, total / 6));
        }
        const pace = box.querySelector('[data-pace]');
        if (pace) pace.replaceWith(paceBar(s.phase, left));
      },
      onEnd: () => { if (timer === t && !pull()) endPhase(); },
    });
    timer = t;
    t.start();
    if (s.endAt) t.endAt = s.endAt; // the clock was already running: keep the same end
    else if (t.running) { s.endAt = t.endAt; save(); }
  }

  function endPhase() {
    timer?.pause(); timer = null; delete s.endAt;
    if (s.phase === 'p1' && s.cp) { s.phase = 'p2'; s.left = phaseSeconds('p2'); save(); renderClock(); return; }
    s.phase = 'marking'; s.left = 0; save();
    renderAll();
    slot('marking').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- Answer sheet ---------- */
  /** Keep an answer. If you fill in the sheet after the time is up, the marking table below shows it at once. */
  function setAnswer(no, value) { s.answers[no] = value; save(); if (s.phase === 'marking') renderMarking(); }
  function renderSheet() {
    const rows = [];
    A_NOS.forEach((no) => {
      rows.push(h('div', { class: 'sheet__row' }, h('span', { class: 'sheet__no' }, no),
        h('div', { class: 'opts', role: 'radiogroup', 'aria-label': `Answer ${no}` }, ex.part1.options.map((o) => {
          const input = h('input', { type: 'radio', name: `ans-${no}`, value: o, checked: s.answers[no] === o ? true : null });
          input.addEventListener('change', () => setAnswer(no, o));
          return h('label', {}, input, h('span', {}, o));
        }))));
    });
    B_NOS.forEach((no) => {
      const input = h('input', { type: 'text', value: s.answers[no] || '', 'aria-label': `Answer ${no}`, autocomplete: 'off', placeholder: 'Exact answer' });
      input.addEventListener('input', () => setAnswer(no, input.value));
      rows.push(h('div', { class: 'sheet__row' }, h('span', { class: 'sheet__no' }, no), input));
    });
    if (s.cp) {
      const ta = h('textarea', { 'aria-label': 'Answers for part 2', placeholder: 'Part 2: a) ... b) ... c) ...' });
      ta.value = s.answers.P || '';
      ta.addEventListener('input', () => { s.answers.P = ta.value; save(); });
      rows.push(h('div', { class: 'sheet__row' }, h('span', { class: 'sheet__no' }, 'Part 2'), ta));
    }
    fill(slot('sheet'), h('div', { class: 'sheet' }, rows));
  }

  /* ---------- Marking ---------- */
  function renderMarking() {
    const box = slot('marking');
    if (s.phase === 'ready' || s.phase === 'p1' || s.phase === 'p2') {
      fill(box, h('p', { class: 'muted', style: 'margin:0' }, 'When the time is up, mark your answers here with the official solutions. Your score and your weak topics are saved.'));
      return;
    }
    if (s.phase === 'saved') {
      fill(box, h('p', { style: 'margin:0' }, h('strong', {}, 'Saved. '), 'Your score is in the chart below, and every problem is marked in Practice. ',
        h('a', { href: url('index.html') }, 'See your weak topics on Home'), '.'),
      h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn', onclick: () => { s = fresh(nextPlanned().r1, nextPlanned().cp); save(); ownPick(); renderAll(); } }, 'Set up another mock')));
      return;
    }
    const r1 = byId[s.r1]; const cp = byId[s.cp];
    const sol = (p, label) => {
      if (!p) return null;
      const href = solutionHref(p);
      return href ? h('a', { href, target: '_blank', rel: 'noopener' }, label) : h('span', { class: 'small muted' }, `${label}: English version coming soon`);
    };
    const solLinks = h('div', { class: 'item__links' }, sol(r1, 'Part 1 solutions'), cp ? sol(cp, 'Part 2 solutions') : null);

    const markRow = (no) => {
      const ans = s.answers[no] || '—';
      const btn = (v, text, cls) => {
        const b = h('button', { type: 'button', class: `btn btn--small ${cls}`, 'aria-pressed': String(s.marks[no] === v), 'aria-label': `${no}: ${text}` }, text);
        b.addEventListener('click', () => { s.marks[no] = s.marks[no] === v ? undefined : v; save(); renderMarking(); });
        return b;
      };
      return h('tr', {}, h('td', { class: 'mono' }, no), h('td', {}, ans), h('td', {}, h('div', { class: 'row', style: 'gap:6px' }, btn('right', 'Right', 'btn--good'), btn('wrong', 'Wrong', 'btn--bad'))));
    };
    const aRight = A_NOS.filter((n) => s.marks[n] === 'right').length;
    const bRight = B_NOS.filter((n) => s.marks[n] === 'right').length;
    const unmarked = [...A_NOS, ...B_NOS].filter((n) => !s.marks[n]).length;
    const total = aRight * ex.part1.aPoints + bRight * ex.part1.bPoints + (s.cp ? s.part2 : 0);

    const p2 = s.cp ? (() => {
      const out = h('output', {}, String(s.part2));
      const r = h('input', { type: 'range', min: '0', max: String(ex.part2.max), value: String(s.part2), 'aria-label': 'Part 2 points' });
      r.addEventListener('input', () => { s.part2 = Number(r.value); out.textContent = r.value; save(); });
      r.addEventListener('change', () => renderMarking());
      return h('div', {},
        h('label', { class: 'tree-counter__control', style: 'display:block' }, 'Part 2 points: ', out, ` / ${ex.part2.max}`, r),
        cp.marking ? h('p', { class: 'small', style: 'margin:10px 0 4px' }, h('strong', {}, 'How to mark part 2: '), cp.marking) : null,
        h('p', { class: 'small muted', style: 'margin:0' }, 'This split is our own: the organisers do not publish one. 5 or more counts as right in your stats.'));
    })() : null;

    const saveBtn = h('button', { type: 'button', class: 'btn btn--primary' }, 'Save result');
    saveBtn.addEventListener('click', () => {
      for (const no of [...A_NOS, ...B_NOS]) store.setMark(`${s.r1}-${no}`, s.marks[no] === 'right' ? 'right' : 'wrong');
      if (s.cp) { store.setMark(s.cp, s.part2 >= 5 ? 'right' : 'wrong'); store.setMark(`paper:${s.cp}`, 'done'); }
      store.setMark(`paper:${s.r1}`, 'done');
      store.addMock({
        id: `m${Date.now()}`, date: new Date().toISOString(), r1: s.r1, cp: s.cp || null,
        aRight, bRight, part2: s.cp ? s.part2 : 0, total, label: String(r1.year),
      });
      s.phase = 'saved'; save();
      renderAll();
    });

    fill(box, 
      solLinks,
      h('div', { class: 'table-scroll' }, h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, h('th', {}, 'No.'), h('th', {}, 'Your answer'), h('th', {}, 'Mark'))),
        h('tbody', {}, [...A_NOS, ...B_NOS].map(markRow)))),
      p2,
      h('div', { class: 'row row--between' },
        h('div', { class: 'stat' }, String(total), h('small', {}, ` / ${s.cp ? ex.total : ex.part1.max} points`)),
        h('div', { class: 'small muted' }, `A: ${aRight}/8 × ${ex.part1.aPoints} · B: ${bRight}/4 × ${ex.part1.bPoints}${s.cp ? ` · Part 2: ${s.part2}` : ''}`)),
      unmarked ? h('p', { class: 'small callout callout--note' }, `${unmarked} problem${unmarked === 1 ? ' is' : 's are'} not marked yet. Unmarked problems are saved as wrong.`) : null,
      h('div', { class: 'row' }, saveBtn));
  }

  /* ---------- History ---------- */
  let removed = null; // the mock that was deleted last: one wrong tap must not lose a score
  const focusIn = (sel) => slot('history').querySelector(sel)?.focus({ preventScroll: true });
  function removeMock(m) { removed = m; store.removeMock(m.id); focusIn('[data-undo]'); }
  function undoRemove() { const m = removed; removed = null; store.addMock(m); focusIn(`[data-mock="${CSS.escape(m.id)}"]`); }
  function renderHistory() {
    const mocks = store.mocks();
    const box = slot('history');
    const undo = removed ? h('p', { class: 'callout callout--note', role: 'status' },
      `You deleted the mock of ${fmtDate(new Date(removed.date))} (${removed.total} points). `,
      h('button', { type: 'button', class: 'btn btn--small', 'data-undo': '', onclick: undoRemove }, 'Undo')) : null;
    if (!mocks.length) {
      fill(box, undo, h('p', { class: 'muted' }, 'No mocks saved yet. Your first one is planned for Day 6.'));
      return;
    }
    fill(box, undo, scoreChart(mocks, config),
      h('div', { class: 'table-scroll' }, h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, ['Date', 'Part 1', 'Part 2', 'A', 'B', 'Part 2 pts', 'Total', ''].map((t) => h('th', {}, t)))),
        h('tbody', {}, mocks.map((m) => h('tr', {},
          h('td', {}, fmtDate(new Date(m.date))),
          h('td', {}, byId[m.r1]?.year ?? m.r1),
          h('td', {}, m.cp ? byId[m.cp]?.year ?? m.cp : '—'),
          h('td', {}, `${m.aRight}/8`), h('td', {}, `${m.bRight}/4`), h('td', {}, String(m.part2)),
          h('td', {}, h('strong', {}, String(m.total))),
          h('td', {}, h('button', { type: 'button', class: 'btn btn--small btn--ghost', 'data-mock': m.id, 'aria-label': `Delete mock of ${fmtDate(new Date(m.date))}`, onclick: () => removeMock(m) }, 'Delete'))))))));
  }

  function renderAll() { renderSetup(); renderClock(); renderSheet(); renderMarking(); renderHistory(); }

  /** Show the mock as it is stored. A phone may reload this page while you read the paper in another tab. The exam clock
      does not stop for that: s.endAt is the moment it reaches 0. After more than 2 hours away, it counts as paused. */
  function resume() {
    if (s.endAt && Date.now() - s.endAt > 2 * 3600e3) delete s.endAt;
    if (s.endAt) s.left = Math.max(0, Math.ceil((s.endAt - Date.now()) / 1000));
    renderAll();
    if (s.endAt && s.left > 0) { startTimer(); renderClock(); } else if (s.endAt) endPhase();
  }

  /** Two tabs can show this page (the solution of part 2 opens in a new tab with the same menu), but there is one draft.
      Take over what the other tab stored, so that an old copy here never replaces newer answers. True if it changed. */
  function pull() {
    const other = readDraft();
    if (!other || !byId[other.r1] || keyOf(other) === seen) return false;
    seen = keyOf(other);
    if (s.phase === 'ready' && (unsaved || !inProgress(other) || other.r1 !== s.r1)) {
      unsaved = inProgress(other) ? other : null; // this tab is choosing another paper: keep the pick
      renderSetup();
      return true;
    }
    const old = timer;
    timer = null; // first, so that the last tick of the old clock stores nothing
    old?.pause();
    s = other;
    resume();
    return true;
  }
  for (const type of ['storage', 'visibilitychange', 'pageshow']) window.addEventListener(type, () => pull());

  store.onChange(renderHistory);
  resume();
}
main().catch(showError);
