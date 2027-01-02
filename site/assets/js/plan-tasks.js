// plan-tasks.js: how plan tasks are shown and when they count as done. Used by Home and Plan.
import { h, url, store } from './core.js';

export const KIND_LABEL = { lesson: 'Lesson', practice: 'Practice', mock: 'Mock', paper: 'Paper', review: 'Review', rest: 'Rest', read: 'Read' };

export const taskKey = (day, i) => `task:${day.id}:${i}`;

/** A task is done when you tick it, or when its lesson or mock is done elsewhere on the site. */
export function isTaskDone(task, key) {
  if (store.mark(key) === 'done') return true;
  if (task.type === 'lesson') return store.mark(`unit:${task.unit}`) === 'done';
  if (task.type === 'mock' && task.r1) return store.mark(`paper:${task.r1}`) === 'done';
  return false;
}
/** A lesson is done when it is marked at its end, or ticked on Plan or Home. Every page asks here. Each lesson is in the plan once. */
function lessonTask(plan, unitId) {
  for (const d of plan.days) {
    const i = d.tasks.findIndex((t) => t.type === 'lesson' && t.unit === unitId);
    if (i >= 0) return { task: d.tasks[i], key: taskKey(d, i) };
  }
  return null;
}
export function isLessonDone(plan, unitId) {
  const found = lessonTask(plan, unitId);
  return found ? isTaskDone(found.task, found.key) : store.mark(`unit:${unitId}`) === 'done';
}
export function setLessonDone(plan, unitId, done) {
  const found = lessonTask(plan, unitId);
  if (!done && found) store.setMark(found.key, null);
  store.setMark(`unit:${unitId}`, done ? 'done' : null);
}
/** The mock tasks that use a paper, as part 1 or as part 2. */
const mocksWith = (plan, paperId) => plan.days.flatMap((d) => d.tasks.map((task, i) => ({ task, key: taskKey(d, i) })))
  .filter(({ task }) => task.type === 'mock' && (task.r1 === paperId || task.cp === paperId));
/** A paper is done when its mock is saved, when it is marked on Exams, or when its mock is ticked on Plan or Home. Every page asks here. */
export function isPaperDone(plan, paperId) {
  return store.mark(`paper:${paperId}`) === 'done' || mocksWith(plan, paperId).some(({ key }) => store.mark(key) === 'done');
}
export function setPaperDone(plan, paperId, done) {
  if (!done) {
    for (const { task, key } of mocksWith(plan, paperId)) {
      if (store.mark(key) !== 'done') continue;
      // The tick stood for both parts of the mock. Take it away, but keep the other part as done.
      const other = task.r1 === paperId ? task.cp : task.r1;
      if (other) store.setMark(`paper:${other}`, 'done');
      store.setMark(key, null);
    }
  }
  store.setMark(`paper:${paperId}`, done ? 'done' : null);
}
export const isDayDone = (day) => day.tasks.every((t, i) => isTaskDone(t, taskKey(day, i)));

export function setTaskDone(task, key, done) {
  store.setMark(key, done ? 'done' : null);
  if (!done && task.type === 'lesson') store.setMark(`unit:${task.unit}`, null);
  if (!done && task.type === 'mock') for (const id of [task.r1, task.cp]) if (id) store.setMark(`paper:${id}`, null);
}

export function mockHref(task) {
  const q = new URLSearchParams();
  if (task.r1) q.set('r1', task.r1);
  if (task.cp) q.set('cp', task.cp);
  return url(`mock.html?${q}`);
}

/** The main content of a task: a link where there is one. */
export function taskBody(task, ctx) {
  const { unitsById, papersById, resourcesById } = ctx;
  if (task.type === 'lesson') {
    const u = unitsById[task.unit];
    if (!u) return h('span', {}, `Lesson ${task.unit}`);
    if (u.status === 'ready' && u.file) {
      return h('span', {}, h('a', { href: url(u.file) }, u.title), ' ', h('span', { class: 'pill-id' }, u.id));
    }
    // Until the lesson exists, point to real practice of the same topic, or to an English source.
    const src = (u.sources || [])[0];
    const r = src && resourcesById[src.resource];
    const isTopic = ['counting', 'geometry', 'number', 'algebra', 'logic'].includes(u.track);
    const meanwhile = isTopic
      ? h('a', { href: url(`practice.html?topic=${u.track}&level=${u.level}&from=2009&to=2016&limit=3`) }, `3 ${u.track === 'number' ? 'number theory' : u.track} problems at level ${u.level}`)
      : r ? h('a', { href: r.url, target: '_blank', rel: 'noopener' }, r.title) : null;
    return h('span', {},
      h('span', { class: 'muted' }, u.title), ' ', h('span', { class: 'pill-id' }, u.id), ' ',
      h('span', { class: 'tag tag--warn' }, 'lesson coming soon'),
      meanwhile ? h('span', { class: 'small muted' }, ' Meanwhile: ', meanwhile) : null);
  }
  if (task.type === 'practice') {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(task.filter || {})) q.set(k, v);
    return h('a', { href: url(`practice.html?${q}`) }, task.label);
  }
  if (task.type === 'mock') return h('a', { href: mockHref(task) }, task.label);
  if (task.type === 'paper') {
    const p = papersById[task.paper];
    const en = p?.links?.en || {};
    const sol = p ? (en.solutions || (p.ownSolution && p.ownSolutionStatus === 'ready' ? url(p.ownSolution) : null)) : null;
    return h('span', {}, task.label, ' ',
      en.problems ? h('a', { href: en.problems, target: '_blank', rel: 'noopener' }, 'Problems') : null,
      sol ? [' · ', h('a', { href: sol, target: '_blank', rel: 'noopener' }, 'Solutions')] : null);
  }
  if (task.type === 'read') {
    const r = resourcesById[task.resource];
    return r ? h('a', { href: r.url, target: '_blank', rel: 'noopener' }, task.label) : h('span', {}, task.label);
  }
  // A review can point to the place where it happens, for example the wrong problems of one mock.
  return task.href ? h('a', { href: url(task.href) }, task.label) : h('span', {}, task.label);
}

/** Where a task starts: the lesson, the practice list, the mock, the paper or the source. Null if it has no link. */
export function taskHref(task, ctx) {
  const { unitsById, papersById, resourcesById } = ctx;
  if (task.type === 'lesson') {
    const u = unitsById[task.unit];
    return u?.status === 'ready' && u.file ? url(u.file) : null;
  }
  if (task.type === 'practice') {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(task.filter || {})) q.set(k, v);
    return url(`practice.html?${q}`);
  }
  if (task.type === 'mock') return mockHref(task);
  if (task.type === 'paper') return papersById[task.paper]?.links?.en?.problems || null;
  if (task.type === 'read') return resourcesById[task.resource]?.url || null;
  return task.href ? url(task.href) : null;
}

/** A button that opens the first unfinished task of a day ("Start Day 4", or "Continue Day 4" when some tasks are done). */
export function startButton(day, ctx, { primary = true } = {}) {
  if (isDayDone(day)) return null;
  const open = day.tasks.map((t, i) => ({ t, i })).filter(({ t, i }) => !isTaskDone(t, taskKey(day, i)));
  const target = open.map(({ t }) => taskHref(t, ctx)).find(Boolean) || url(`plan.html#${day.id}`);
  const started = open.length < day.tasks.length;
  const external = /^https?:/.test(target) && !target.startsWith(url(''));
  return h('a', { class: `btn ${primary ? 'btn--primary' : ''}`, href: target, target: external ? '_blank' : null, rel: external ? 'noopener' : null },
    `${started ? 'Continue' : 'Start'} Day ${day.day}`);
}

/** One task row with a tick box. The word next to the box (Lesson, Mock, …) ticks it too: more room for a finger. */
export function renderTask(day, i, ctx) {
  const task = day.tasks[i];
  const key = taskKey(day, i);
  const box = h('input', { type: 'checkbox', 'aria-label': `Done: ${task.label || task.unit || task.type}`, 'data-focus-key': key });
  box.checked = isTaskDone(task, key);
  box.addEventListener('change', () => { setTaskDone(task, key, box.checked); ctx.onChange?.(); });
  return h('li', {}, h('label', { class: 'tick' }, box, h('span', { class: 'kind' }, KIND_LABEL[task.type] || task.type)), taskBody(task, ctx));
}

export async function planContext(loadData) {
  const [plan, units, papers, resources, config] = await Promise.all([
    loadData('plan'), loadData('units'), loadData('papers'), loadData('resources'), loadData('config'),
  ]);
  return {
    plan, config,
    units: units.units, tracks: units.tracks,
    unitsById: Object.fromEntries(units.units.map((u) => [u.id, u])),
    tracksById: Object.fromEntries(units.tracks.map((t) => [t.id, t])),
    papersById: Object.fromEntries(papers.papers.map((p) => [p.id, p])),
    resourcesById: Object.fromEntries(resources.resources.map((r) => [r.id, r])),
  };
}
