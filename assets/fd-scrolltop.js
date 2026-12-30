/* fd-scrolltop.js - every screen opens at its top.
   The app keeps the scroll position when the route changes, so a pupil who was deep in
   one page lands in the middle of the next one. This puts the page back to the top on a
   route change and on the first paint, and nothing else. */
(function () {
  'use strict';
  if (window.__fdScrollTop) return;
  window.__fdScrollTop = 1;
  function top() {
    try { window.scrollTo(0, 0); } catch (e) {}
    try { document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch (e) {}
  }
  var last = null;
  function check() {
    var h = location.hash || '#/';
    if (h !== last) { last = h; top(); setTimeout(top, 60); }
  }
  window.addEventListener('hashchange', function () { last = null; check(); });
  document.addEventListener('DOMContentLoaded', function () { check(); });
  setInterval(check, 400);
})();
