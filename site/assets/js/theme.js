// theme.js: dark is the default. If the learner picked light (the theme button), apply it before the page paints.
// A normal script in the <head> of every page, so there is no flash of the wrong theme.
(function () {
  try {
    if (localStorage.getItem('wobprep.theme') === 'light') document.documentElement.setAttribute('data-theme', 'light');
  } catch (e) { /* storage is blocked: stay dark */ }
}());
