// core.js: shared code for every page. Plain ES module, no dependencies.
// Read docs/ARCHITECTURE.md before you change this file.

/** Site root (the folder that holds index.html), found from this file's own URL. */
export const ROOT = new URL('../../', import.meta.url);
/** Absolute URL for a path inside the site, for example url('plan.html'). */
export const url = (path) => new URL(path, ROOT).href;

/* ---------------- Data ---------------- */
const dataCache = new Map();
/** Load site/data/<name>.json once per page. */
export function loadData(name) {
  if (!dataCache.has(name)) {
    const p = fetch(url(`data/${name}.json`)).then((res) => {
      if (!res.ok) throw new Error(`Could not load data/${name}.json (HTTP ${res.status}).`);
      return res.json();
    });
    dataCache.set(name, p);
  }
  return dataCache.get(name);
}

/* ---------------- Progress store (localStorage) ---------------- */
const KEY = 'wobprep.v1';
const listeners = new Set();
const followers = new Set();

function readState() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { s = {}; }
  if (typeof s !== 'object' || Array.isArray(s)) s = {};
  if (!s.marks || typeof s.marks !== 'object') s.marks = {};
  if (!s.notes || typeof s.notes !== 'object') s.notes = {};
  if (!Array.isArray(s.mocks)) s.mocks = [];
  if (!s.markedAt || typeof s.markedAt !== 'object') s.markedAt = {};
  if (!s.minutes || typeof s.minutes !== 'object') s.minutes = {};
  return s;
}
function writeState(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { console.warn('Progress could not be saved.', e); }
  listeners.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
}

/**
 * Marks use these keys (never rename the ids behind them):
 *   task:D1:0   -> 'done'
 *   unit:C1     -> 'done'
 *   paper:CP-2019 -> 'done'
 *   R1-2012-A5  -> 'right' | 'wrong'   (problem ids from problems.json)
 * markedAt keeps the time of each right or wrong mark (an ISO string), for the Redo list on Home.
 * Marks set before 23 Dec 2026 have no time.
 * minutes keeps the minutes spent on a problem (a number, in steps of 0.5), from the stopwatch in Practice.
 */
export const store = {
  mark(id) { return readState().marks[id] ?? null; },
  setMark(id, value) {
    const s = readState();
    if (value) s.marks[id] = value; else delete s.marks[id];
    if (value === 'right' || value === 'wrong') s.markedAt[id] = new Date().toISOString(); else delete s.markedAt[id];
    writeState(s);
  },
  markedAt() { return readState().markedAt; },
  minutes() { return readState().minutes; },
  setMinutes(id, m) {
    const s = readState();
    if (m > 0) s.minutes[id] = m; else delete s.minutes[id];
    writeState(s);
  },
  toggleDone(id) {
    const s = readState();
    if (s.marks[id] === 'done') delete s.marks[id]; else s.marks[id] = 'done';
    writeState(s);
    return s.marks[id] === 'done';
  },
  marks() { return readState().marks; },
  note(id) { return readState().notes[id] ?? ''; },
  setNote(id, text) {
    const s = readState();
    if (text && text.trim()) s.notes[id] = text.trim(); else delete s.notes[id];
    writeState(s);
  },
  mocks() { return readState().mocks; },
  addMock(entry) { const s = readState(); s.mocks.push(entry); writeState(s); },
  removeMock(id) { const s = readState(); s.mocks = s.mocks.filter((m) => m.id !== id); writeState(s); },
  exportJSON() {
    return JSON.stringify({ app: 'wobprep', version: 1, exported: new Date().toISOString(), ...readState() }, null, 2);
  },
  importJSON(text) {
    const d = JSON.parse(text);
    if (!d || d.app !== 'wobprep') throw new Error('This file is not a WOB prep backup.');
    const map = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
    writeState({ marks: map(d.marks), notes: map(d.notes), mocks: Array.isArray(d.mocks) ? d.mocks : [], markedAt: map(d.markedAt), minutes: map(d.minutes) });
  },
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  /** Keep one control (a mark, a note, a time) in step with the store when another tab, or the page you come back from,
      changed it. Changes on this page do not call sync: the control made them itself. It stops when the control is gone. */
  follow(el, sync) {
    const fn = () => { if (el.isConnected) sync(); else followers.delete(fn); };
    followers.add(fn);
  },
};
const changedElsewhere = () => { listeners.forEach((fn) => fn()); followers.forEach((fn) => fn()); };
window.addEventListener('storage', (e) => {
  if (e.key === KEY) changedElsewhere();
});
// The Back button can bring back a page as you left it. Draw it again, so that new marks show.
window.addEventListener('pageshow', (e) => { if (e.persisted) changedElsewhere(); });

/* ---------------- DOM helpers ---------------- */
/** Create an element: h('a', { href: 'x', class: 'btn' }, 'Text', child). */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  setAttrs(el, attrs);
  append(el, children);
  return el;
}
/** Replace an element's children. Like el.replaceChildren(), but skips null/false and flattens arrays. */
export function fill(el, ...children) {
  el.replaceChildren();
  append(el, children);
  return el;
}
/** Same as h() but for SVG elements. */
export function svg(tag, attrs = {}, ...children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  setAttrs(el, attrs);
  append(el, children);
  return el;
}
function setAttrs(el, attrs) {
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.setAttribute('class', v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
}
function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

/* ---------------- Dates ---------------- */
export function parseDate(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); }
export function today() { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
export function addDays(date, n) { const d = new Date(date); d.setDate(d.getDate() + n); return d; }
export function daysBetween(a, b) { return Math.round((b - a) / 86400000); }
export function sameDay(a, b) { return daysBetween(a, b) === 0; }
export function fmtDate(d, weekday = true) {
  return d.toLocaleDateString('en-GB', weekday ? { weekday: 'short', day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short' });
}
/** Suggested calendar date of a plan day (Day 1 = config.startDate). */
export function dayDate(config, dayNumber) { return addDays(parseDate(config.startDate), dayNumber - 1); }

/* ---------------- Small UI pieces ---------------- */
export function levelDots(level) {
  const n = Math.max(1, Math.min(3, Number(level) || 1));
  return h('span', { class: 'level', title: `Level ${n} of 3`, 'aria-label': `Level ${n} of 3` },
    h('b', {}, '●'.repeat(n)), '○'.repeat(3 - n));
}
export function topicTag(topicId, tracksById) {
  const t = tracksById?.[topicId];
  return h('span', { class: 'tag', 'data-topic': topicId }, t ? t.short : topicId);
}
export function progressBar(done, total, label) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(done), 'aria-label': label || `${done} of ${total}` },
    h('span', { style: `width:${pct}%` }));
}
export const params = () => new URLSearchParams(location.search);

/** Wrap a render function so keyboard focus survives a full re-render.
    Elements that should keep focus carry data-focus-key="something-unique". */
export function keepFocus(render) {
  return (...args) => {
    const key = document.activeElement?.dataset?.focusKey;
    const y = window.scrollY;
    render(...args);
    if (key) {
      const el = document.querySelector(`[data-focus-key="${CSS.escape(key)}"]`);
      if (el) { el.focus({ preventScroll: true }); window.scrollTo(0, y); }
    }
  };
}

/** Many widgets draw their own buttons again at every press, and then the keyboard focus is gone.
    After a press with the keyboard, give the focus to the new copy: the same kind of control with the same name.
    renderShell() starts this once for the whole page. */
function holdFocus(main) {
  const nameOf = (el) => el.id || el.getAttribute('aria-label') || el.textContent;
  let byKey = false; let old = null; let box = null; let name = '';
  window.addEventListener('keydown', () => { byKey = true; }, true);
  window.addEventListener('pointerdown', () => { byKey = false; }, true);
  for (const type of ['click', 'change']) {
    main.addEventListener(type, () => { // on the way down: before the redraw
      old = byKey && main.contains(document.activeElement) ? document.activeElement : null;
      if (old) { box = old.closest('[data-widget], [data-slot]') || main; name = nameOf(old); }
    }, true);
    main.addEventListener(type, () => { // on the way up: after the redraw
      if (!old || old.isConnected || document.activeElement !== document.body) return;
      [...box.querySelectorAll(old.localName)].find((el) => nameOf(el) === name)?.focus({ preventScroll: true });
    });
  }
}

/** Show a friendly error at the top of <main>. */
export function showError(err) {
  console.error(err);
  const main = document.querySelector('main') || document.body;
  const local = location.protocol === 'file:';
  main.prepend(h('div', { class: 'callout callout--trap', role: 'alert' },
    h('strong', {}, 'Something did not load. '),
    local
      ? 'Open the site through a local server: run "cd site && python3 -m http.server 8000", then go to http://localhost:8000.'
      : String(err?.message || err)));
}

/* ---------------- Colour theme ---------------- */
// Dark is the default. The theme button switches to light and back; the pick is stored per browser.
// assets/js/theme.js applies a stored "light" before the page paints.
const THEME_KEY = 'wobprep.theme';
export function getTheme() {
  try { return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'; } catch { return 'dark'; }
}
function applyTheme(t) {
  if (t === 'light') document.documentElement.dataset.theme = 'light';
  else document.documentElement.removeAttribute('data-theme');
}
export function setTheme(t) {
  try { if (t === 'light') localStorage.setItem(THEME_KEY, 'light'); else localStorage.removeItem(THEME_KEY); } catch { /* not saved */ }
  applyTheme(t);
}
// Paper is light: print with the light colours (the topic colours too), then go back to the chosen theme.
window.addEventListener('beforeprint', () => applyTheme('light'));
window.addEventListener('afterprint', () => applyTheme(getTheme()));
const ICON_ATTRS = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
const ICONS = {
  sun: () => svg('svg', ICON_ATTRS, svg('circle', { cx: 12, cy: 12, r: 4 }), svg('path', { d: 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' })),
  moon: () => svg('svg', ICON_ATTRS, svg('path', { d: 'M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.6 6.6 0 0 0 10.7 10.7z' })),
  menu: () => svg('svg', ICON_ATTRS, svg('path', { d: 'M4 7h16M4 12h16M4 17h16' })),
  close: () => svg('svg', ICON_ATTRS, svg('path', { d: 'M6 6l12 12M18 6L6 18' })),
};
function themeButton() {
  const btn = h('button', { type: 'button', class: 'icon-btn theme-toggle', 'data-focus-key': 'theme-toggle' });
  const draw = () => {
    const dark = getTheme() === 'dark';
    btn.setAttribute('aria-label', dark ? 'Colour theme: dark. Switch to light.' : 'Colour theme: light. Switch to dark.');
    btn.title = dark ? 'Switch to light' : 'Switch to dark';
    btn.replaceChildren(dark ? ICONS.moon() : ICONS.sun());
  };
  btn.addEventListener('click', () => { setTheme(getTheme() === 'dark' ? 'light' : 'dark'); draw(); });
  window.addEventListener('storage', (e) => { if (e.key === THEME_KEY) { applyTheme(getTheme()); draw(); } });
  draw();
  return btn;
}
function brandMark() {
  return svg('svg', { viewBox: '0 0 32 32', 'aria-hidden': 'true' },
    svg('rect', { width: 32, height: 32, rx: 8, class: 'brand__mark' }),
    svg('path', { d: 'M10 8h12v3.2h-7.6l5.2 4.8-5.2 4.8H22V24H10v-2.6l6-5.4-6-5.4z', class: 'brand__letter' }));
}

/* ---------------- Time left ---------------- */
/** Time from now until the start of a date (local midnight): { days, hours, minutes, tomorrow, today, past }. */
export function timeLeft(iso, now = new Date()) {
  const ms = parseDate(iso) - now;
  const mins = Math.max(0, Math.floor(ms / 60000));
  return { days: Math.floor(mins / 1440), hours: Math.floor((mins % 1440) / 60), minutes: mins % 60,
    tomorrow: ms > 0 && ms < 86400000, today: ms <= 0 && ms > -86400000, past: ms <= -86400000 };
}
/** The time left in a few words: "12 days to the WOB", "Tomorrow: the WOB", "Today: the WOB". Null when the day is over. */
export function eventLeft(e) {
  const t = timeLeft(e.date);
  if (t.past) return null;
  if (t.today || t.tomorrow) return [h('b', {}, t.today ? 'Today' : 'Tomorrow'), `: ${e.label}`];
  return [h('b', {}, `${t.days} day${t.days === 1 ? '' : 's'}`), ` to ${e.label}`];
}
/** Run fn now and then every minute, so countdowns stay right while the page is open. */
export function everyMinute(fn) {
  fn();
  setTimeout(() => { fn(); setInterval(fn, 60000); }, 60000 - (Date.now() % 60000) + 50);
}
async function fillHeaderCount(wide, menu) {
  const { events } = await loadData('config');
  const wob = events.find((e) => e.id === 'wob'); const internal = events.find((e) => e.id === 'internal');
  everyMinute(() => {
    fill(wide, wob && eventLeft(wob));
    const i = internal && eventLeft(internal); const w = wob && eventLeft(wob);
    fill(menu, i, i && w ? ' · ' : null, w);
  });
}

/* ---------------- Page shell ---------------- */
const NAV = [
  ['index.html', 'Home'], ['plan.html', 'Plan'], ['topics.html', 'Topics'],
  ['practice.html', 'Practice'], ['exams.html', 'Exams'], ['mock.html', 'Mock'], ['sources.html', 'Sources'],
];
/** Fill <header data-shell="header"> and <footer data-shell="footer">. */
export function renderShell() {
  const main = document.querySelector('main');
  if (main) holdFocus(main);
  const path = location.pathname;
  const file = path.endsWith('/') ? 'index.html' : path.split('/').pop();
  const active = path.includes('/lessons/') ? 'topics.html' : file;
  const header = document.querySelector('[data-shell="header"]');
  if (header) {
    // Wide screens: the pages in a row. Compact screens (under 900 px): a menu button opens them as a grid.
    const menuCount = h('div', { class: 'nav__count', 'aria-live': 'polite' });
    const nav = h('nav', { class: 'nav', id: 'site-nav', 'aria-label': 'Main' }, menuCount,
      NAV.map(([href, label]) => h('a', { href: url(href), 'aria-current': href === active ? 'page' : null }, label)));
    const wideCount = h('span', { class: 'hdr-count' });
    const menu = h('button', { type: 'button', class: 'icon-btn menu-toggle', 'aria-controls': 'site-nav', 'aria-expanded': 'false', 'aria-label': 'Open the menu' }, ICONS.menu());
    const setOpen = (open) => {
      header.classList.toggle('is-open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu');
      menu.replaceChildren(open ? ICONS.close() : ICONS.menu());
    };
    menu.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && header.classList.contains('is-open')) { setOpen(false); menu.focus(); } });
    // A press outside closes the menu. Not "click": an iPhone sends no click for a tap on plain text or empty space.
    document.addEventListener('pointerdown', (e) => { if (!e.composedPath().includes(header)) setOpen(false); });
    window.matchMedia('(min-width: 900px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });
    header.replaceChildren(h('div', { class: 'wrap' },
      h('a', { class: 'brand', href: url('index.html') }, brandMark(), 'WOB prep'), nav, wideCount, themeButton(), menu));
    fillHeaderCount(wideCount, menuCount).catch(() => {});
  }
  const footer = document.querySelector('[data-shell="footer"]');
  if (footer) {
    footer.replaceChildren(h('div', { class: 'wrap row row--between' },
      h('span', {}, 'Past papers © Stichting Nederlandse Wiskunde Olympiade. Linked, not copied.'),
      h('a', { href: url('sources.html') }, 'Sources')));
  }
}

/* ---------------- Widgets ---------------- */
/** Find every [data-widget="name"] and run widgets/name.js on it. */
export async function mountWidgets(root = document) {
  const nodes = [...root.querySelectorAll('[data-widget]:not([data-mounted])')];
  await Promise.all(nodes.map(async (el) => {
    const name = el.dataset.widget;
    el.dataset.mounted = 'loading';
    try {
      const mod = await import(`./widgets/${name}.js`);
      await mod.default(el, { store, loadData, url, h, svg });
      el.dataset.mounted = 'true';
    } catch (err) {
      el.dataset.mounted = 'error';
      console.error(`Widget "${name}" failed:`, err);
      el.append(h('p', { class: 'small muted' }, 'This interactive part could not load.'));
    }
  }));
}

/* ---------------- Timer ---------------- */
export function fmtClock(sec) {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}
/** Countdown that stays correct even if the tab sleeps. */
export class Timer {
  constructor(seconds, { onTick = () => {}, onEnd = () => {} } = {}) {
    this.total = seconds; this.left = seconds; this.onTick = onTick; this.onEnd = onEnd;
    this.handle = null; this.endAt = 0;
  }
  get running() { return this.handle !== null; }
  start() {
    if (this.running || this.left <= 0) return;
    this.endAt = Date.now() + this.left * 1000;
    this.handle = setInterval(() => this.tick(), 250);
    this.tick();
  }
  pause() {
    if (!this.running) return;
    this.tick();
    clearInterval(this.handle);
    this.handle = null;
  }
  reset(seconds = this.total) {
    if (this.running) { clearInterval(this.handle); this.handle = null; }
    this.total = seconds; this.left = seconds;
    this.onTick(this.left, this.total);
  }
  tick() {
    const left = Math.max(0, Math.ceil((this.endAt - Date.now()) / 1000));
    if (left !== this.left) { this.left = left; this.onTick(left, this.total); }
    if (left <= 0 && this.handle !== null) {
      clearInterval(this.handle); this.handle = null;
      this.onEnd();
    }
  }
}
