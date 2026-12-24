// Timer: a simple countdown for sprints inside lessons. This tab remembers a running timer (sessionStorage),
// because a phone may reload the page while you read the paper in another tab.
// Markup: <div data-widget="timer" data-minutes="25" data-label="A-sprint"></div>
import { Timer, fmtClock } from '../core.js';

export default function mount(el, { h }) {
  const minutes = Number(el.dataset.minutes || 10);
  const clock = h('div', { class: 'clock clock--small', role: 'timer', 'aria-live': 'off' }, fmtClock(minutes * 60));
  const status = h('p', { class: 'small muted', 'aria-live': 'polite' }, el.dataset.label || 'Timer');
  const start = h('button', { type: 'button', class: 'btn btn--primary btn--small' }, 'Start');
  const reset = h('button', { type: 'button', class: 'btn btn--small' }, 'Reset');
  const t = new Timer(minutes * 60, {
    onTick: (left, total) => {
      clock.textContent = fmtClock(left);
      clock.classList.toggle('is-low', left > 0 && left <= Math.min(120, total / 5));
    },
    onEnd: () => { clock.classList.add('is-over'); status.textContent = 'Time is up. Pens down.'; start.textContent = 'Start'; keep(); },
  });
  const key = `wobprep.timer.${location.pathname}.${el.dataset.label || ''}`;
  const keep = () => { try { if (t.running) sessionStorage.setItem(key, String(t.endAt)); else sessionStorage.removeItem(key); } catch { /* not remembered */ } };
  start.addEventListener('click', () => {
    if (t.running) { t.pause(); start.textContent = 'Resume'; } else { t.start(); start.textContent = 'Pause'; }
    keep();
  });
  reset.addEventListener('click', () => {
    t.reset(); start.textContent = 'Start'; clock.classList.remove('is-over', 'is-low');
    status.textContent = el.dataset.label || 'Timer'; keep();
  });
  el.classList.add('card');
  el.append(h('div', { class: 'row row--between' }, h('div', {}, status, clock), h('div', { class: 'row' }, start, reset)));
  let end = 0; try { end = Number(sessionStorage.getItem(key)); } catch { /* nothing remembered */ }
  if (end && Date.now() - end < 2 * 3600e3) { // it was running when the page went away: the time went on
    t.left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); t.onTick(t.left, t.total);
    if (t.left > 0) { t.start(); start.textContent = 'Pause'; } else t.onEnd();
  }
}
