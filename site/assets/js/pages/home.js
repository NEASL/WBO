import { renderShell, loadData, store, h, url, parseDate, today, daysBetween, fmtDate, progressBar, showError, keepFocus } from '../core.js';
import { planContext, renderTask, isDayDone } from '../plan-tasks.js';
import { loadBank } from '../problems.js';
import { stackedBar, topicMix, weakTopicBars, pointsSplit } from '../charts.js';

renderShell();

async function main() {
  const ctx = await planContext(loadData);
  const bank = await loadBank();
  const { plan, config } = ctx;
  const slot = (name) => document.querySelector(`[data-slot="${name}"]`);

  // Countdown to the two events.
  slot('countdown').replaceChildren(...config.events.map((e) => {
    const d = daysBetween(today(), parseDate(e.date));
    const big = d > 0 ? String(d) : d === 0 ? 'Today' : '✓';
    return h('div', { class: 'card' },
      h('span', { class: 'big' }, big),
      h('div', {}, h('strong', {}, d > 0 ? `${d === 1 ? 'day' : 'days'} to ${e.label}` : e.name),
        h('div', { class: 'small muted' }, `${fmtDate(parseDate(e.date))} · ${e.note}`)));
  }));

  function render() {
    // Next step = the first day that is not done.
    const next = plan.days.find((d) => !isDayDone(d));
    const nextBox = slot('next');
    if (!next) {
      nextBox.replaceChildren(h('div', { class: 'card card--accent' }, h('strong', {}, 'All 45 days done. '), 'Rest, sleep well, and enjoy the WOB.'));
    } else {
      const date = parseDate(next.date);
      const diff = daysBetween(today(), date);
      const pace = diff < 0 ? `You are ${-diff} day${diff === -1 ? '' : 's'} behind the calendar. That is fine: merge a light day, or skip a review.`
        : diff > 0 ? `You are ${diff} day${diff === 1 ? '' : 's'} ahead of the calendar.` : 'This is the plan for today.';
      const ul = h('ul', { class: 'tasks' }, next.tasks.map((_, i) => renderTask(next, i, ctx)));
      nextBox.replaceChildren(h('div', { class: 'card card--accent stack' },
        h('div', { class: 'row row--between' },
          h('span', { class: 'eyebrow', style: 'margin:0' }, `Day ${next.day} of ${plan.days.length} · ${fmtDate(date)} · ${next.minutes ? `about ${next.minutes} min` : 'rest'}`),
          h('a', { href: url(`plan.html#${next.id}`), class: 'small' }, 'Open in plan')),
        h('h3', { style: 'margin:0' }, next.title),
        h('p', { class: 'muted', style: 'margin:0' }, next.goal),
        ul,
        h('p', { class: 'small muted', style: 'margin:0' }, pace)));
    }

    // Progress.
    const daysDone = plan.days.filter(isDayDone).length;
    const ready = ctx.units.filter((u) => u.status === 'ready');
    const lessonsDone = ctx.units.filter((u) => store.mark(`unit:${u.id}`) === 'done').length;
    const mocksPlanned = plan.days.flatMap((d) => d.tasks).filter((t) => t.type === 'mock').length;
    const mocksDone = store.mocks().length;
    const stat = (label, done, total, note) => h('div', { class: 'card stack' },
      h('div', { class: 'stat' }, String(done), h('small', {}, ` / ${total} ${label}`)),
      progressBar(done, total, `${done} of ${total} ${label}`),
      h('p', { class: 'small muted', style: 'margin:0' }, note));
    slot('progress').replaceChildren(
      stat('days', daysDone, plan.days.length, 'A day is done when all its tasks are ticked.'),
      stat('lessons', lessonsDone, ctx.units.length, `${ready.length} lessons are written so far.`),
      stat('mocks', mocksDone, mocksPlanned, 'Saved in the Mock page.'));

    // Weak topics.
    const bars = weakTopicBars(bank, store.marks());
    slot('weak').replaceChildren(bars || h('p', { class: 'muted' },
      'Nothing yet. Mark problems right or wrong in ', h('a', { href: url('practice.html') }, 'Practice'),
      ' or in a ', h('a', { href: url('mock.html') }, 'mock'), '. Your weakest topics will show here, worst first.'));
  }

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

  // Backup.
  document.querySelector('[data-action="export"]').addEventListener('click', () => {
    const blob = new Blob([store.exportJSON()], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `wob-prep-backup-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a); a.click(); a.remove();
  });
  document.querySelector('[data-action="import"]').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { store.importJSON(await file.text()); } catch (err) { showError(err); }
    e.target.value = '';
  });
}
main().catch(showError);

