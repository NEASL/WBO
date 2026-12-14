// Stepper: shows a worked example one step at a time.
// Markup: <div class="stepper" data-widget="stepper"><div class="step">...</div> ... </div>
// Steps stay visible once shown, so you can read the whole chain of reasoning.
export default function mount(el, { h }) {
  const steps = [...el.querySelectorAll(':scope > .step')];
  if (steps.length < 2) return;
  steps.forEach((s) => s.setAttribute('tabindex', '-1'));
  let shown = 1;

  const back = h('button', { type: 'button', class: 'btn btn--small' }, 'Back');
  const next = h('button', { type: 'button', class: 'btn btn--small btn--primary' }, 'Next step');
  const all = h('button', { type: 'button', class: 'btn btn--small btn--ghost' }, 'Show all');
  const label = h('span', { class: 'small muted', 'aria-live': 'polite' });
  el.append(h('div', { class: 'row stepper__bar' }, back, next, all, label));

  function render(focusNew) {
    steps.forEach((s, k) => { s.hidden = k >= shown; });
    back.disabled = shown <= 1;
    next.disabled = shown >= steps.length;
    all.hidden = shown >= steps.length;
    label.textContent = shown >= steps.length ? `All ${steps.length} steps shown` : `Step ${shown} of ${steps.length}`;
    if (focusNew) steps[shown - 1].focus();
  }
  next.addEventListener('click', () => { if (shown < steps.length) { shown += 1; render(true); } });
  back.addEventListener('click', () => { if (shown > 1) { shown -= 1; render(false); } });
  all.addEventListener('click', () => { shown = steps.length; render(false); });
  render(false);
}
