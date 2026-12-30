/* fd-hubnav.js - the grade strip opens on the grade you are actually on.
   The strip is one long row; the active chip can sit a thousand pixels off screen, so a pupil
   landing on a grade page saw the start of the row and no sign of where they were. This
   centres the active chip when the route changes, and only then - it never fights a scroll
   the pupil does by hand. No observer: a plain interval plus hashchange, like fd-scrolltop. */
(function () {
  'use strict';
  if (window.__fdHubNav) return;
  window.__fdHubNav = 1;
  var lastKey = null;
  function centre() {
    var nav = document.querySelector('.hub-nav');
    if (!nav) return;
    var act = nav.querySelector('a.active, a[aria-current="page"], .is-on');
    if (!act) return;
    var key = (location.hash || '') + '|' + (act.textContent || '').trim();
    if (key === lastKey) return;
    lastKey = key;
    var nb = nav.getBoundingClientRect(), ab = act.getBoundingClientRect();
    if (ab.left >= nb.left + 10 && ab.right <= nb.right - 10) return;
    var delta = (ab.left + ab.width / 2) - (nb.left + nb.width / 2);
    try { nav.scrollBy({ left: delta, behavior: 'auto' }); }
    catch (e) { nav.scrollLeft = nav.scrollLeft + delta; }
  }
  window.addEventListener('hashchange', function () {
    lastKey = null;
    setTimeout(centre, 60);
    setTimeout(centre, 350);
  });
  document.addEventListener('DOMContentLoaded', function () { centre(); });
  setInterval(centre, 500);
})();
