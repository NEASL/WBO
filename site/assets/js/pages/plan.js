import { renderShell, loadData, store, h, parseDate, today, sameDay, fmtDate, showError, keepFocus } from '../core.js';
import { planContext, renderTask, isDayDone, taskKey } from '../plan-tasks.js';

renderShell();

async function main() {
  const ctx = await planContext(loadData);
  const { plan, config } = ctx;
  const timeline = document.querySelector('[data-slot="timeline"]');
  const weeksBox = document.querySelector('[data-slot="weeks"]');
  const eventAfter = Object.fromEntries(config.events.map((e) => [e.afterDay, e]));

  function render() {
    const next = plan.days.find((d) => !isDayDone(d));

    // Timeline: one row per phase, one square per day, the event at the end of the row.
    const weekStart = new Set(plan.weeks.map((w) => plan.days.find((d) => d.week === w.id)?.id));
    timeline.replaceChildren(...plan.phases.map((ph) => {
      const ev = config.events.find((e) => e.id === ph.endsWith);
      return h('div', { class: 'tl-row' },
        h('span', { class: 'tl-label' }, ph.name),
        h('div', { class: 'tl-days' }, plan.days.filter((d) => d.phase === ph.id).map((d, i) => {
          const done = isDayDone(d);
          return h('button', {
            type: 'button',
            class: `k-${d.kind}${done ? ' is-done' : ''}${next && d.id === next.id ? ' is-today' : ''}${i && weekStart.has(d.id) ? ' wk' : ''}`,
            title: `Day ${d.day} · ${fmtDate(parseDate(d.date))} · ${d.title}`,
            'aria-label': `Day ${d.day}: ${d.title}${done ? ', done' : ''}`,
            onclick: () => document.getElementById(d.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
          });
        })),
        ev ? h('span', { class: 'event' }, `${ev.id === 'wob' ? 'WOB' : 'Internal round'} · ${fmtDate(parseDate(ev.date), false)}`) : null);
    }));

    // Weeks with day cards.
    weeksBox.replaceChildren(...plan.weeks.map((w) => {
      const days = plan.days.filter((d) => d.week === w.id);
      const phase = plan.phases.find((p) => p.id === w.phase);
      const first = plan.weeks.find((x) => x.phase === w.phase) === w;
      return h('section', {},
        first ? h('p', { class: 'eyebrow', style: 'margin-top:var(--s7)' }, `${phase.name} · ${phase.goal}`) : null,
        h('h2', {}, `Week ${w.id.slice(1)}: ${w.name}`),
        h('p', { class: 'muted' }, w.note),
        h('div', { class: 'stack' }, days.flatMap((d) => {
          const card = dayCard(d, next);
          const ev = eventAfter[d.id];
          return ev ? [card, eventCard(ev)] : [card];
        })));
    }));
  }

  function dayCard(d, next) {
    const done = isDayDone(d);
    const date = parseDate(d.date);
    const all = h('button', { type: 'button', class: 'btn btn--small btn--ghost', 'data-focus-key': `day:${d.id}` }, done ? 'Undo day' : 'Mark whole day done');
    all.addEventListener('click', () => {
      d.tasks.forEach((t, i) => {
        store.setMark(taskKey(d, i), done ? null : 'done');
        if (done && t.type === 'lesson') store.setMark(`unit:${t.unit}`, null);
      });
    });
    return h('article', { class: `card day k-${d.kind}${done ? ' is-done' : ''}${next && d.id === next.id ? ' is-today' : ''}`, id: d.id, style: 'border-left:4px solid var(--kc)' },
      h('div', { class: 'row row--between' },
        h('span', { class: 'eyebrow', style: 'margin:0' },
          `Day ${d.day} · ${fmtDate(date)}${sameDay(date, today()) ? ' · today' : ''} · ${d.minutes ? `about ${d.minutes} min` : 'rest'}`),
        h('span', { class: 'row' }, done ? h('span', { class: 'tag tag--good' }, 'Done') : null,
          next && d.id === next.id ? h('span', { class: 'tag tag--accent' }, 'Next step') : null)),
      h('h3', { style: 'margin:6px 0 2px' }, d.title),
      h('p', { class: 'muted', style: 'margin:0' }, d.goal),
      h('ul', { class: 'tasks' }, d.tasks.map((_, i) => renderTask(d, i, ctx))),
      h('div', { class: 'row', style: 'justify-content:flex-end' }, all));
  }

  function eventCard(ev) {
    return h('div', { class: 'callout callout--idea' },
      h('strong', {}, `${ev.name} · ${fmtDate(parseDate(ev.date))}. `), ev.note);
  }

  render();
  store.onChange(keepFocus(render));
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
main().catch(showError);
