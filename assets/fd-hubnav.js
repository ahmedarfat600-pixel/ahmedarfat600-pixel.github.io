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

  /* v315: mark which sides of a strip have more chips, so the fade only appears where it means
     "scroll for more". Direction-aware: in RTL the start of the row is the right edge. */
  function paint(nav) {
    var max = nav.scrollWidth - nav.clientWidth;
    if (max < 4) { nav.classList.remove('fd-more-left', 'fd-more-right'); return; }
    /* Geometry, not scrollLeft: an RTL scroller reports 0..-max in Chrome and 0..+max in
       Firefox, and a snap can leave a 1px value that flips the sign test. Where the first and
       last chips sit against the window says the same thing in both conventions. */
    var first = nav.firstElementChild, last = nav.lastElementChild;
    if (!first || !last) return;
    var nb = nav.getBoundingClientRect(), fb = first.getBoundingClientRect(), lb = last.getBoundingClientRect();
    nav.classList.toggle('fd-more-left', lb.left < nb.left - 4);
    nav.classList.toggle('fd-more-right', fb.right > nb.right + 4);
  }
  function paintAll() {
    var all = document.querySelectorAll('.hub-nav');
    for (var i = 0; i < all.length; i++) paint(all[i]);
  }
  document.addEventListener('scroll', function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('hub-nav')) paint(t);
  }, true);
  window.addEventListener('resize', paintAll);
  window.addEventListener('hashchange', function () { setTimeout(paintAll, 80); setTimeout(paintAll, 400); });
  document.addEventListener('DOMContentLoaded', function () { paintAll(); setTimeout(paintAll, 300); setTimeout(paintAll, 1200); });
  setInterval(paintAll, 700);
})();
