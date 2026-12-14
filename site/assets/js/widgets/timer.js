// Timer: a simple countdown for sprints inside lessons.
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
    onEnd: () => { clock.classList.add('is-over'); status.textContent = 'Time is up. Pens down.'; start.textContent = 'Start'; },
  });
  start.addEventListener('click', () => {
    if (t.running) { t.pause(); start.textContent = 'Resume'; } else { t.start(); start.textContent = 'Pause'; }
  });
  reset.addEventListener('click', () => {
    t.reset(); start.textContent = 'Start'; clock.classList.remove('is-over', 'is-low');
    status.textContent = el.dataset.label || 'Timer';
  });
  el.classList.add('card');
  el.append(h('div', { class: 'row row--between' }, h('div', {}, status, clock), h('div', { class: 'row' }, start, reset)));
}
