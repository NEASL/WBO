import { renderShell, loadData, store, h, url, levelDots, showError, keepFocus } from '../core.js';
import { loadBank } from '../problems.js';
import { stackedBar, topicMix } from '../charts.js';

renderShell();

const STEPS = ['Toy example', 'The idea', 'See it', 'Core example', 'Check yourself', 'Practice', 'Recap'];

async function main() {
  const { tracks, units } = await loadData('units');
  const bank = await loadBank();

  document.querySelector('[data-slot="strip"]').replaceChildren(
    h('ol', { class: 'strip' }, STEPS.map((s) => h('li', {}, s))));

  const mix = topicMix(bank, { from: 2017, to: 2026 });
  document.querySelector('[data-slot="mix"]').replaceChildren(
    stackedBar(mix.segments, { unit: '%', caption: `First-round papers ${mix.from}–${mix.to}, ${mix.n} problems. Logic appears only in A-problems. Each of these ten papers has exactly one geometry B-problem.` }));

  const ready = units.filter((u) => u.status === 'ready' && u.toolbox);
  document.querySelector('[data-slot="toolbox"]').replaceChildren(...ready.map((u) => h('li', { class: 'item', 'data-topic': u.track },
    h('div', { class: 'row' }, h('span', { class: 'tag', 'data-topic': u.track }, u.id), h('a', { href: url(u.file) }, u.toolbox)))));

  function render() {
    document.querySelector('[data-slot="tracks"]').replaceChildren(...tracks.map((t) => {
      const list = units.filter((u) => u.track === t.id).sort((a, b) => a.order - b.order);
      const done = list.filter((u) => store.mark(`unit:${u.id}`) === 'done').length;
      return h('section', { class: 'card track', id: t.id, 'data-topic': t.id },
        h('div', { class: 'row row--between' }, h('h3', {}, t.name), h('span', { class: 'small muted' }, `${done} / ${list.length} done`)),
        h('p', { class: 'muted small' }, t.about),
        h('ol', { class: 'ladder' }, list.map((u) => {
          const isDone = store.mark(`unit:${u.id}`) === 'done';
          const ready = u.status === 'ready' && u.file;
          return h('li', { class: `${ready ? 'is-ready' : ''}${isDone ? ' is-done' : ''}` },
            h('div', { class: 'row', style: 'gap:6px' },
              h('span', { class: 'pill-id' }, u.id),
              ready ? h('a', { href: url(u.file) }, u.title) : h('span', { class: 'muted' }, u.title),
              levelDots(u.level),
              ready ? null : h('span', { class: 'tag tag--plain' }, 'soon'),
              isDone ? h('span', { class: 'tag tag--good' }, 'done') : null),
            h('div', { class: 'small muted' }, `Day ${u.planDay.slice(1)} · ${u.goal}`));
        })));
    }));
  }
  render();
  store.onChange(keepFocus(render));
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
main().catch(showError);
