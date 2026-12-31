// lesson.js: shared script for every lesson page (site/lessons/*.html).
// It adds the details line, the "done" button and the links to the next lesson, then starts the widgets.
import { renderShell, loadData, store, h, url, levelDots, mountWidgets, showError } from '../core.js';
import { isLessonDone, setLessonDone } from '../plan-tasks.js';

renderShell();
mountWidgets().catch(showError);

const STEP_NAME = { toy: 'Toy example', idea: 'Idea', see: 'See it', core: 'Core example', check: 'Quiz', practice: 'Practice', recap: 'Recap' };

async function main() {
  const id = document.body.dataset.unit;
  const [{ tracks, units }, plan] = await Promise.all([loadData('units'), loadData('plan')]);
  const unit = units.find((u) => u.id === id);
  if (!unit) throw new Error(`Lesson ${id} is not in data/units.json.`);
  const track = tracks.find((t) => t.id === unit.track);
  const byId = Object.fromEntries(units.map((u) => [u.id, u]));
  const link = (u) => (u.status === 'ready' && u.file ? h('a', { href: url(u.file) }, `${u.id} ${u.title}`) : h('span', { class: 'muted' }, `${u.id} ${u.title} (soon)`));

  const meta = document.querySelector('[data-slot="meta"]');
  if (meta) {
    // A short menu of the 7 steps, so the learner can jump back to the idea or the quiz.
    const steps = [...document.querySelectorAll('main section[data-section]')].filter((s) => s.dataset.section !== 'intro');
    const menu = steps.map((s, i) => {
      if (!s.id) s.id = `step-${s.dataset.section}`;
      const title = STEP_NAME[s.dataset.section] || (s.querySelector('h2')?.textContent || '').replace(/^\s*\d+\s*/, '').split(':')[0].trim();
      return h('li', {}, h('a', { href: `#${s.id}` }, h('b', {}, String(i + 1)), title));
    });
    meta.replaceChildren(h('div', { class: 'row small' },
      levelDots(unit.level),
      h('span', { class: 'muted' }, `Plan: Day ${unit.planDay.slice(1)}`),
      unit.prereq.length ? h('span', { class: 'muted' }, 'Before this: ', unit.prereq.map((p, i) => [i ? ', ' : '', byId[p] ? link(byId[p]) : p])) : null),
      menu.length ? h('nav', { 'aria-label': 'Steps of this lesson' }, h('ol', { class: 'lesson-steps' }, menu)) : null);
  }

  const end = document.querySelector('[data-slot="end"]');
  if (end) {
    const btn = h('button', { type: 'button', class: 'btn btn--done', 'aria-pressed': 'false' });
    const sync = () => {
      const done = isLessonDone(plan, unit.id);
      btn.setAttribute('aria-pressed', String(done));
      btn.textContent = done ? '✓ Lesson done' : 'Mark lesson done';
    };
    btn.addEventListener('click', () => { setLessonDone(plan, unit.id, !isLessonDone(plan, unit.id)); sync(); });
    sync();
    store.follow(btn, sync);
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
