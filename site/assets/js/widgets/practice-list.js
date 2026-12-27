// Practice list: real past problems that match a filter, with links to the official PDFs.
// Markup: <div data-widget="practice-list" data-filter="topic=counting&level=1&from=2009&to=2016&limit=4"></div>
// Filter keys: topic, type (A,B,P,F), level ("1", "2-3"), from, to, status (new|right|wrong), paper, limit,
// ids (a hand-picked list, for example ids=R1-2011-A8,R1-2010-B1; shown in that order).
import { loadBank, parseFilter, applyFilter, renderProblem, filterToParams } from '../problems.js';

export default async function mount(el, { h, url }) {
  const bank = await loadBank();
  const f = parseFilter(el.dataset.filter || '');
  const list = h('ul', { class: 'list card' });
  const more = h('p', { class: 'small' });
  el.append(list, more);

  function render() {
    const { items, total } = applyFilter(bank, f);
    list.replaceChildren(...(items.length
      ? items.map((p) => renderProblem(p, bank))
      : [h('li', { class: 'item muted' }, 'No problems match this filter.')]));
    // The link to Practice drops the hand-picked ids, so it shows every problem of the same kind.
    const all = filterToParams({ ...f, ids: [], limit: null });
    const picked = f.ids.length > 0;
    more.replaceChildren(
      picked ? 'Picked for this lesson. ' : `${items.length} of ${total} shown. `,
      h('a', { href: url(`practice.html?${all}`) }, picked ? 'More problems like these in Practice' : 'See all in Practice'),
      '. The problem text is in the official PDF: open it and find the problem number. A hard word? See the ',
      h('a', { href: url('lessons/exam-5-no-silly.html#words') }, 'word list'), '.');
  }
  render();
}
