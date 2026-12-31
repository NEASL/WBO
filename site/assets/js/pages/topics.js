import { renderShell, loadData, store, h, fill, url, params, levelDots, showError, keepFocus } from '../core.js';
import { loadBank } from '../problems.js';
import { isLessonDone } from '../plan-tasks.js';
import { stackedBar, topicMix } from '../charts.js';

renderShell();

const STEPS = ['Toy example', 'The idea', 'See it', 'Core example', 'Check yourself', 'Practice', 'Recap'];

async function main() {
  const { tracks, units } = await loadData('units');
  if (params().get('view') === 'print') return printView(tracks, units);
  const bank = await loadBank();
  const plan = await loadData('plan');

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
      const done = list.filter((u) => isLessonDone(plan, u.id)).length;
      return h('section', { class: 'card track', id: t.id, 'data-topic': t.id },
        h('div', { class: 'row row--between' }, h('h3', {}, t.name), h('span', { class: 'small muted' }, `${done} / ${list.length} done`)),
        h('p', { class: 'muted small' }, t.about),
        h('ol', { class: 'ladder' }, list.map((u) => {
          const isDone = isLessonDone(plan, u.id);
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
/** Print view (topics.html?view=print): the recap of every written lesson, by track, for review on paper. */
async function printView(tracks, units) {
  document.title = 'Toolbox and recaps · WOB prep';
  const ready = units.filter((u) => u.status === 'ready' && u.file);
  const sheet = h('div', { class: 'recaps', 'aria-busy': 'true' }, h('p', { class: 'muted' }, 'Loading the recaps …'));
  fill(document.querySelector('main .wrap'),
    h('p', { class: 'eyebrow' }, 'Print view'),
    h('h1', {}, 'Toolbox and recaps'),
    h('p', { class: 'lead' }, `The recap of all ${ready.length} lessons: the toolbox line, the key points and the traps. Read it on the last days, on screen or on paper.`),
    h('div', { class: 'row no-print' },
      h('button', { type: 'button', class: 'btn btn--primary', onclick: () => window.print() }, 'Print'),
      h('a', { class: 'btn btn--ghost', href: url('topics.html#toolbox') }, 'Back to Topics')),
    sheet);
  // Each lesson page holds its recap (section data-section="recap"); copy everything in it except the heading.
  const parser = new DOMParser();
  const recaps = Object.fromEntries(await Promise.all(ready.map(async (u) => {
    const res = await fetch(url(u.file));
    if (!res.ok) throw new Error(`Could not load ${u.file} (HTTP ${res.status}).`);
    const recap = parser.parseFromString(await res.text(), 'text/html').querySelector('[data-section="recap"]');
    return [u.id, recap ? [...recap.children].filter((el) => el.tagName !== 'H2').map((el) => document.importNode(el, true)) : []];
  })));
  sheet.removeAttribute('aria-busy');
  fill(sheet, tracks.map((t) => {
    const list = ready.filter((u) => u.track === t.id).sort((a, b) => a.order - b.order);
    return list.length ? h('section', { class: 'recaps__track', 'data-topic': t.id },
      h('h2', {}, t.name),
      list.map((u) => h('article', { class: 'recap', 'data-topic': u.track },
        h('h3', {}, h('span', { class: 'tag', 'data-topic': u.track }, u.id), h('a', { href: url(u.file) }, u.title)),
        recaps[u.id].length ? recaps[u.id] : h('p', { class: 'toolbox' }, u.toolbox)))) : null;
  }));
}

main().catch(showError);
