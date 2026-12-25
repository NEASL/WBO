// drag.js: move a point in an SVG picture with the mouse, a finger or the arrow keys.
// Used by widgets with a handle you can drag (triangle-angles, shear-area).
//
//   draggable(svgEl, handle, { get: () => [x, y], set: (x, y) => {...}, step: 6, label: 'Corner C' })
//
// The handle is an SVG element (usually a <g> with circles). It gets keyboard focus. Give it a transparent circle
// with r = 40 (r = 32 if two handles can be close): about 44 px on a phone, enough for a finger.
// set() receives SVG coordinates; the widget clamps or snaps them and redraws.
// Do not replace the handle element while dragging: update its attributes instead.

export function draggable(svgEl, handle, { get, set, step = 6, label = 'Point' }) {
  handle.setAttribute('tabindex', '0');
  handle.setAttribute('role', 'button');
  handle.setAttribute('aria-label', `${label}: drag it, or use the arrow keys`);
  handle.classList.add('drag-handle');

  const toSvg = (e) => {
    const m = svgEl.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  };

  // A finger on the handle must not scroll the page: scrolling cancels the drag. The CSS rule touch-action does
  // nothing on a part inside an SVG picture (it only works on boxes), so keep the touch from its very start.
  handle.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

  handle.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    handle.classList.add('is-dragging');
    const move = (ev) => { const p = toSvg(ev); if (p) set(p[0], p[1]); };
    const stop = () => {
      handle.classList.remove('is-dragging');
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', stop);
      handle.removeEventListener('pointercancel', stop);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', stop);
    handle.addEventListener('pointercancel', stop);
  });

  handle.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    const [x, y] = get();
    set(x + d[0] * step, y + d[1] * step);
  });
}

/** Path of a filled pie slice at (cx, cy) with radius r, from angle a1 to a2 in degrees
    (0 = right, counter-clockwise as in maths; the screen's y axis points down). */
export function slice(cx, cy, r, a1, a2) {
  const rad = Math.PI / 180;
  const p = (a) => `${(cx + r * Math.cos(a * rad)).toFixed(1)} ${(cy - r * Math.sin(a * rad)).toFixed(1)}`;
  const large = a2 - a1 > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${p(a1)} A ${r} ${r} 0 ${large} 0 ${p(a2)} Z`;
}
