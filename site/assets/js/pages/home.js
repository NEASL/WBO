import { renderShell, loadData, store, h, fill, url, parseDate, today, daysBetween, fmtDate, progressBar, showError, keepFocus, timeLeft, everyMinute, topicTag, levelDots } from '../core.js';
import { planContext, renderTask, isDayDone, isLessonDone, startButton } from '../plan-tasks.js';
import { loadBank, wrongOldestFirst, problemLabel, paperLinks, noteBox } from '../problems.js';
import { stackedBar, topicMix, weakTopicBars, pointsSplit } from '../charts.js';

renderShell();

async function main() {
  const ctx = await planContext(loadData);
  const bank = await loadBank();
  const { plan, config } = ctx;
  const slot = (name) => document.querySelector(`[data-slot="${name}"]`);

  // Countdown to the two events: days in big, then days, hours and minutes. It updates every minute.
  // The day before and on the day, a word takes the place of the number.
  const counts = config.events.map((e) => {
    const num = h('span', { class: 'count__num' }); const unit = h('span', { class: 'count__unit' });
    const title = h('strong', {}); const live = h('div', { class: 'count__live', 'aria-live': 'off' });
    const card = h('div', { class: 'card count' }, h('div', { class: 'count__big' }, num, unit),
      h('div', { class: 'count__body' }, title, live, h('div', { class: 'small muted' }, `${fmtDate(parseDate(e.date))} · ${e.note}`)));
    return { e, num, unit, title, live, card };
  });
  slot('countdown').replaceChildren(...counts.map((c) => c.card));
  everyMinute(() => counts.forEach(({ e, num, unit, title, live }) => {
    const t = timeLeft(e.date);
    const word = t.today ? 'Today' : t.tomorrow ? 'Tomorrow' : null;
    num.classList.toggle('count__num--word', Boolean(word));
    num.textContent = t.past ? '✓' : word || String(t.days);
    unit.textContent = t.past ? 'done' : word ? '' : t.days === 1 ? 'day' : 'days';
    title.textContent = t.past || word ? e.name : `to ${e.label}`;
    live.textContent = t.past ? 'Done.' : t.today ? 'Good luck!' : t.tomorrow ? 'Rest, and sleep well.' : `${t.days} d ${t.hours} h ${t.minutes} min left`;
  }));

  function render() {
    // Next step = the first day that is not done.
    const next = plan.days.find((d) => !isDayDone(d));
    const nextBox = slot('next');
    if (!next) {
      nextBox.replaceChildren(h('div', { class: 'card card--accent' }, h('strong', {}, 'All 45 days done. '), 'Rest, sleep well, and enjoy the WOB.'));
    } else {
      const ul = h('ul', { class: 'tasks' }, next.tasks.map((_, i) => renderTask(next, i, ctx)));
      nextBox.replaceChildren(h('div', { class: 'card card--accent stack' },
        h('div', { class: 'row row--between' },
          h('span', { class: 'eyebrow', style: 'margin:0' }, `Day ${next.day} of ${plan.days.length} · ${next.minutes ? `about ${next.minutes} min` : 'rest'}`),
          h('a', { href: url(`plan.html#${next.id}`), class: 'small' }, 'See it in the plan')),
        h('h3', { style: 'margin:0' }, next.title),
        h('p', { class: 'muted', style: 'margin:0' }, next.goal),
        ul,
        h('div', { class: 'row row--between' }, startButton(next, ctx),
          h('span', { class: 'small muted' }, 'Tick each task when you finish it.'))));
    }

    // Progress.
    const daysDone = plan.days.filter(isDayDone).length;
    const ready = ctx.units.filter((u) => u.status === 'ready');
    const lessonsDone = ctx.units.filter((u) => isLessonDone(plan, u.id)).length;
    const mocksPlanned = plan.days.flatMap((d) => d.tasks).filter((t) => t.type === 'mock').length;
    const mocksDone = store.mocks().length;
    const stat = (label, done, total, note) => h('div', { class: 'card stack' },
      h('div', { class: 'stat' }, String(done), h('small', {}, ` / ${total} ${label}`)),
      progressBar(done, total, `${done} of ${total} ${label}`),
      h('p', { class: 'small muted', style: 'margin:0' }, note));
    slot('progress').replaceChildren(
      stat('days', daysDone, plan.days.length, 'A day is done when all its tasks are ticked.'),
      stat('lessons', lessonsDone, ctx.units.length, ready.length === ctx.units.length ? 'Tick a lesson in the plan, or press “Mark lesson done” at its end.' : `${ready.length} lessons are written so far.`),
      stat('mocks', mocksDone, mocksPlanned, 'Saved in the Mock page.'));

    // Weak topics.
    const bars = weakTopicBars(bank, store.marks());
    slot('weak').replaceChildren(bars || h('p', { class: 'muted' },
      'Nothing yet. Mark problems right or wrong in ', h('a', { href: url('practice.html') }, 'Practice'),
      ' or in a ', h('a', { href: url('mock.html') }, 'mock'), '. Your weakest topics will show here, worst first.'));
  }

  // Redo list: every problem marked wrong, the oldest first, with its note (the error log in one place).
  // It redraws only when the list changes, so a note that is being typed keeps its place.
  const REDO_FIRST = 5;
  const redoCount = h('p', { class: 'small muted', style: 'margin:0', 'aria-live': 'polite' });
  const redoList = h('ul', { class: 'list' });
  const redoMore = h('div', {});
  slot('redo').replaceChildren(redoCount, redoList, redoMore);
  let redoKey = null; let redoAll = false;
  const redoItem = (p, time) => {
    const paper = bank.papersById[p.paper];
    const note = noteBox(p.id);
    const again = (value) => () => {
      store.setMark(p.id, value);
      if (document.activeElement === document.body) redoCount.focus({ preventScroll: true });
    };
    return h('li', { class: 'item', 'data-topic': p.topic },
      h('div', { class: 'stack' },
        h('div', { class: 'item__top' },
          h('span', { class: 'pill-id' }, problemLabel(p, paper)),
          topicTag(p.topic, bank.tracksById), levelDots(p.level),
          time ? h('span', { class: 'small muted' }, `Wrong since ${fmtDate(new Date(time))}`) : null),
        h('div', {}, p.desc),
        h('div', { class: 'item__links' }, paperLinks(paper)),
        note.area),
      h('div', { class: 'item__actions', role: 'group', 'aria-label': `Redo ${problemLabel(p, paper)}` }, note.btn,
        h('button', { type: 'button', class: 'btn btn--small', 'data-focus-key': `redo:${p.id}:right`, onclick: again('right') }, 'Right this time'),
        h('button', { type: 'button', class: 'btn btn--small', 'data-focus-key': `redo:${p.id}:wrong`, onclick: again('wrong') }, 'Wrong again')));
  };
  function renderRedo() {
    const list = wrongOldestFirst(bank);
    const times = store.markedAt();
    const key = `${redoAll}|${list.map((p) => `${p.id}@${times[p.id] || ''}`).join(',')}`;
    if (key === redoKey) return;
    redoKey = key;
    redoList.hidden = !list.length;
    redoMore.hidden = list.length <= REDO_FIRST;
    if (!list.length) {
      redoCount.textContent = 'Nothing to redo. When you mark a problem wrong (in Practice, a lesson or a mock), it comes here. The oldest comes first.';
      fill(redoList); fill(redoMore);
      return;
    }
    redoCount.textContent = `${list.length} problem${list.length === 1 ? '' : 's'} to redo, the oldest first. Solve each one again without the solution. Right this time? It leaves the list. Wrong again? It moves to the end.`;
    fill(redoList, (redoAll ? list : list.slice(0, REDO_FIRST)).map((p) => redoItem(p, times[p.id])));
    fill(redoMore, list.length > REDO_FIRST ? h('button', {
      type: 'button', class: 'btn btn--small btn--ghost', 'data-focus-key': 'redo-more',
      onclick: () => { redoAll = !redoAll; keepFocus(renderRedo)(); },
    }, redoAll ? 'Show fewer' : `Show all ${list.length}`) : null);
  }
  redoCount.tabIndex = -1;

  // What's new: the latest entries of data/changelog.json (agents add one entry per run).
  const { entries } = await loadData('changelog');
  const latest = [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  slot('news').replaceChildren(...latest.map((e, i) => h('div', { class: 'news' },
    h('div', { class: 'row' }, h('strong', {}, fmtDate(parseDate(e.date))), i === 0 && daysBetween(parseDate(e.date), today()) <= 1 ? h('span', { class: 'tag tag--good' }, 'new') : null),
    h('ul', {}, e.items.map((it) => h('li', {}, it.href ? h('a', { href: url(it.href) }, it.text) : it.text))))));

  // Static charts.
  slot('points').replaceChildren(pointsSplit(config));
  const mix = topicMix(bank, { from: 2017, to: 2026 });
  slot('mix').replaceChildren(stackedBar(mix.segments, { unit: '%', caption: `Share of the ${mix.n} problems in the first-round papers ${mix.from}–${mix.to}. Topic labels are our own.` }));

  render();
  store.onChange(keepFocus(render));
  renderRedo();
  store.onChange(keepFocus(renderRedo));
  // A link to a part of this page (the plan has some): go there again, now that everything above it has its height.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

  // Backup. Say what happened next to the buttons: they are at the end of a long page.
  const backupNote = slot('backup');
  const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const progressText = () => {
    const days = plan.days.filter(isDayDone).length;
    const lessons = ctx.units.filter((u) => isLessonDone(plan, u.id)).length;
    return `${count(days, 'day')}, ${count(lessons, 'lesson')} and ${count(store.mocks().length, 'mock')} done`;
  };
  document.querySelector('[data-action="export"]').addEventListener('click', () => {
    const blob = new Blob([store.exportJSON()], { type: 'application/json' });
    const name = `wob-prep-backup-${new Date().toISOString().slice(0, 10)}.json`;
    const a = h('a', { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
    fill(backupNote, `Your backup is the file ${name}. Look in your downloads, and keep it in a safe place.`);
  });
  document.querySelector('[data-action="import"]').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const before = store.exportJSON(); const old = progressText();
    try {
      store.importJSON(await file.text());
      const undo = h('button', { type: 'button', class: 'btn btn--small btn--ghost', onclick: () => {
        store.importJSON(before);
        fill(backupNote, `Undone. Your progress is as before: ${progressText()}.`);
        backupNote.focus({ preventScroll: true });
      } }, 'Undo');
      fill(backupNote, h('strong', {}, 'Backup loaded. '), `You now have ${progressText()}. Before, this browser had ${old}. `, undo);
    } catch (err) {
      console.warn(err);
      fill(backupNote, h('strong', {}, 'This file is not a backup of this site. '), 'Nothing changed. A backup has a name like wob-prep-backup-2027-01-10.json.');
    }
    e.target.value = '';
  });
}
main().catch(showError);

