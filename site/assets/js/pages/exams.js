import { renderShell, loadData, store, h, url, showError, keepFocus } from '../core.js';
import { paperLinks, isLockedMock } from '../problems.js';
import { isPaperDone, setPaperDone } from '../plan-tasks.js';

renderShell();

const SECTIONS = [
  { id: 'first', round: 'first', title: 'First round (WOB part 1)', note: '2017–2026 are saved for the ten mocks. 2009–2016 are your practice bank.' },
  { id: 'closing', round: 'closing', title: 'Closing problems (WOB part 2)', note: 'Official English solutions exist for 2025 and 2026. For the other years, the link opens our own English solution. If a problem is saved for a mock, its topic shows after the mock.' },
  { id: 'second', round: 'second', title: 'Second round (bonus)', note: 'Use the B-problems: answer only, a step harder than the first round.', more: ['practice.html?type=S', 'The B-problems of 2011–2016 in Practice'] },
  { id: 'final', round: 'final', title: 'Final', note: 'The hardest round. Part 2 of the WOB is set at this level. From 2014 the link is the hardest of the three final papers.', more: ['practice.html?type=F', 'All final problems in Practice'] },
];

async function main() {
  const [{ papers }, { problems }, { tracks }, plan] = await Promise.all([loadData('papers'), loadData('problems'), loadData('units'), loadData('plan')]);
  const tracksById = Object.fromEntries(tracks.map((t) => [t.id, t]));
  const cpTopic = Object.fromEntries(problems.filter((p) => p.type === 'P').map((p) => [p.paper, p]));
  const box = document.querySelector('[data-slot="sections"]');

  function useTag(p) {
    if (p.use === 'mock') return h('span', { class: 'tag tag--warn' }, `Mock · Day ${p.planDay.slice(1)}`);
    if (p.planDay) return h('span', { class: 'tag tag--accent' }, `Drill · Day ${p.planDay.slice(1)}`);
    if (p.use === 'practice') return h('span', { class: 'tag tag--plain' }, 'Practice bank');
    return h('span', { class: 'tag tag--plain' }, 'Phase 2');
  }

  function row(p) {
    const doneKey = `paper:${p.id}`;
    const done = isPaperDone(plan, p.id);
    const toggle = h('button', { type: 'button', class: 'btn btn--small btn--done', 'aria-pressed': String(done), 'data-focus-key': doneKey, 'aria-label': `${done ? 'Done' : 'Mark done'}: ${p.title}` },
      done ? 'Done' : 'Mark done');
    toggle.addEventListener('click', () => setPaperDone(plan, p.id, !isPaperDone(plan, p.id)));
    const cp = cpTopic[p.id];
    const secret = cp && isLockedMock(p, plan); // a mock should be a surprise: no topic and no summary before it
    const mockBtn = p.round === 'first' && p.use === 'mock'
      ? h('a', { class: 'btn btn--small', href: url(`mock.html?r1=${p.id}${p.mockCp ? `&cp=${p.mockCp}` : ''}`) }, 'Start mock') : null;
    return h('li', { class: 'item', id: p.id },
      h('div', { class: 'stack' },
        h('div', { class: 'item__top' },
          h('strong', {}, String(p.year)), useTag(p),
          cp && !secret ? h('span', { class: 'tag', 'data-topic': cp.topic }, tracksById[cp.topic].short) : null,
          p.minutes && p.minutes !== 20 ? h('span', { class: 'tag tag--plain' }, `${p.minutes} min`) : null),
        cp && !secret ? h('div', { class: 'small' }, cp.desc) : null,
        h('div', { class: 'item__links' }, paperLinks(p))),
      h('div', { class: 'item__actions' }, mockBtn, toggle));
  }

  function render() {
    box.replaceChildren(...SECTIONS.map((s) => {
      const list = papers.filter((p) => p.round === s.round).sort((a, b) => b.year - a.year);
      return h('section', { id: s.id },
        h('h2', {}, s.title, ' ', h('span', { class: 'small muted' }, `${list.length} papers`)),
        h('p', { class: 'muted' }, s.note, s.more ? [' ', h('a', { href: url(s.more[0]) }, s.more[1]), '.'] : null),
        h('ul', { class: 'list card' }, list.map(row)));
    }));
  }

  // Link each first-round mock to the closing problem planned with it.
  for (const t of plan.days.flatMap((d) => d.tasks)) {
    if (t.type === 'mock' && t.r1 && t.cp) {
      const p = papers.find((x) => x.id === t.r1);
      if (p) p.mockCp = t.cp;
    }
  }
  render();
  store.onChange(keepFocus(render));
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
main().catch(showError);
