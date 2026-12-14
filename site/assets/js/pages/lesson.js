// lesson.js: shared script for every lesson page (site/lessons/*.html).
// It adds the details line, the "done" button and the links to the next lesson, then starts the widgets.
import { renderShell, loadData, store, h, url, levelDots, mountWidgets, showError } from '../core.js';

renderShell();
mountWidgets().catch(showError);

async function main() {
  const id = document.body.dataset.unit;
  const { tracks, units } = await loadData('units');
  const unit = units.find((u) => u.id === id);
  if (!unit) throw new Error(`Lesson ${id} is not in data/units.json.`);
  const track = tracks.find((t) => t.id === unit.track);
  const byId = Object.fromEntries(units.map((u) => [u.id, u]));
  const link = (u) => (u.status === 'ready' && u.file ? h('a', { href: url(u.file) }, `${u.id} ${u.title}`) : h('span', { class: 'muted' }, `${u.id} ${u.title} (soon)`));

  const meta = document.querySelector('[data-slot="meta"]');
  if (meta) {
    meta.replaceChildren(h('div', { class: 'row small' },
      levelDots(unit.level),
      h('span', { class: 'muted' }, `Plan: Day ${unit.planDay.slice(1)}`),
      unit.prereq.length ? h('span', { class: 'muted' }, 'Before this: ', unit.prereq.map((p, i) => [i ? ', ' : '', byId[p] ? link(byId[p]) : p])) : null));
  }

  const end = document.querySelector('[data-slot="end"]');
  if (end) {
    const key = `unit:${unit.id}`;
    const btn = h('button', { type: 'button', class: 'btn btn--done', 'aria-pressed': 'false' });
    const sync = () => {
      const done = store.mark(key) === 'done';
      btn.setAttribute('aria-pressed', String(done));
      btn.textContent = done ? '✓ Lesson done' : 'Mark lesson done';
    };
    btn.addEventListener('click', () => { store.toggleDone(key); sync(); });
    sync();
    const inTrack = units.filter((u) => u.track === unit.track).sort((a, b) => a.order - b.order);
    const i = inTrack.findIndex((u) => u.id === unit.id);
    const prev = inTrack[i - 1]; const next = inTrack[i + 1];
    const navLink = (u, dir) => (u.status === 'ready' && u.file
      ? h('a', { href: url(u.file), class: dir }, h('span', {}, dir === 'next' ? 'Next lesson' : 'Previous lesson'), `${u.id} · ${u.title}`)
      : h('div', { class: `card card--soft ${dir}` }, h('span', { class: 'small muted' }, dir === 'next' ? 'Next lesson (not written yet)' : 'Previous lesson'), h('div', { class: 'muted' }, `${u.id} · ${u.title}`)));
    end.classList.add('lesson-end');
    end.replaceChildren(
      h('div', { class: 'row row--between' }, btn, h('a', { href: url(`topics.html#${track.id}`), class: 'small' }, `All ${track.name.toLowerCase()} lessons`)),
      h('nav', { class: 'lesson-nav', 'aria-label': 'Lessons in this track' }, prev ? navLink(prev, 'prev') : h('span'), next ? navLink(next, 'next') : h('span')));
  }
}
main().catch(showError);
