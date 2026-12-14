// solution.js: shared script for our own English solutions (site/solutions/*.html).
import { renderShell, loadData, h, mountWidgets, showError } from '../core.js';

renderShell();
mountWidgets().catch(showError);

async function main() {
  const id = document.body.dataset.solution;
  const { papers } = await loadData('papers');
  const paper = papers.find((p) => p.id === id);
  if (!paper) throw new Error(`Paper ${id} is not in data/papers.json.`);
  const meta = document.querySelector('[data-slot="meta"]');
  if (meta && paper.links?.en?.problems) {
    meta.replaceChildren(h('p', { class: 'small' },
      'The problem: ', h('a', { href: paper.links.en.problems, target: '_blank', rel: 'noopener' }, `official English paper, ${paper.year}`),
      `. Time on the day: ${paper.minutes || 20} minutes, answers only.`));
  }
}
main().catch(showError);
