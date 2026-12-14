import { renderShell, loadData, h, showError } from '../core.js';

renderShell();

async function main() {
  const { groups, resources } = await loadData('resources');
  document.querySelector('[data-slot="groups"]').replaceChildren(...groups.map((g) => {
    const list = resources.filter((r) => r.group === g.id);
    if (!list.length) return '';
    return h('section', {},
      h('h2', {}, g.name),
      h('ul', { class: 'list card' }, list.map((r) => h('li', { class: 'item' },
        h('div', { class: 'stack' },
          h('div', { class: 'item__top' },
            h('a', { href: r.url, target: '_blank', rel: 'noopener' }, h('strong', {}, r.title)),
            h('span', { class: 'tag tag--plain' }, r.cost),
            h('span', { class: 'small muted' }, r.level)),
          h('div', { class: 'small' }, r.note))))));
  }));
}
main().catch(showError);
