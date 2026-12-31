/* fd-timed.js — رابعة وخامسة ابتدائي show no «امتحان بوقت» tab while سنة ستة does, and both grades
   have a full question bank (elmoasser-questions-prim4.json, 1565 items; prim5, 1413) in exactly the
   shape a timed paper needs (stem, four options, answer index). This adds the pill to those two
   grades' sub-nav, pointing at /timed.html, and nothing else. */
(function () {
  'use strict';
  var MAP = { '#/prim4': 'prim4', '#/prim5': 'prim5' };
  function ensure() {
    var g = MAP[(location.hash || '').replace(/\/$/, '')];
    if (!g) return;
    var nav = document.querySelector('.hub-subnav');
    if (!nav || nav.querySelector('[data-fd-timed]')) return;
    var a = document.createElement('a');
    a.href = '/timed.html?g=' + g;
    a.textContent = 'امتحان بوقت';
    a.setAttribute('data-fd-timed', '1');
    /* the strip scrolls and a sixth pill at the far end is cut off at 390px, so this goes second,
       right after the grade's own pill, where a pupil sees it without scrolling. */
    var kids = nav.children;
    if (kids.length > 1) nav.insertBefore(a, kids[1]); else nav.appendChild(a);
  }
  window.addEventListener('hashchange', function () { setTimeout(ensure, 400); });
  document.addEventListener('DOMContentLoaded', function () { setTimeout(ensure, 600); });
  if (document.readyState !== 'loading') setTimeout(ensure, 600);
  setInterval(ensure, 1500);
})();
