// theme.js: apply the colour theme the learner picked (light or dark) before the page paints.
// A normal script in the <head> of every page, so there is no flash of the wrong theme.
// No pick: the site follows the device. The theme button in the header (core.js) changes it.
(function () {
  try {
    var t = localStorage.getItem('wobprep.theme');
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
  } catch (e) { /* storage is blocked: follow the device */ }
}());
