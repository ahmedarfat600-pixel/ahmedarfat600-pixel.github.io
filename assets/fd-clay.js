/* fd-clay.js - pick the palette for the section heading and mark it.
   The app does not carry a body class on every section, so the route decides the palette here
   instead of a CSS selector that would miss. Additive only: one class on one existing heading,
   no element added, removed or moved, no observer. */
(function () {
  'use strict';
  if (window.__fdClay) return;
  window.__fdClay = 1;
  var P = { home:'fd-clay--home', grade:'fd-clay--grade', exam:'fd-clay--exam', games:'fd-clay--games', found:'fd-clay--found' };
  function route() { return (location.hash || '#/').replace(/^#\/?/, '').split('?')[0]; }
  function set(el, kind) {
    if (!el) return;
    el.classList.add('fd-clay');
    Object.keys(P).forEach(function (k) { if (k !== kind) el.classList.remove(P[k]); });
    el.classList.add(P[kind]);
  }
  function mark() {
    var r = route();
    var seg = r.split('/').filter(Boolean);
    if (!seg.length) { set(document.querySelector('section.fd-title-hero > h1'), 'home'); return; }
    if (seg[0] === 'foundations') { set(document.querySelector('.fcard h2, main h2, h2'), 'found'); return; }
    var isGames = seg.indexOf('games') >= 0 || seg.indexOf('arena') >= 0;
    if (isGames) { set(document.querySelector('.fgroup > h2') || document.querySelector('h2'), 'games'); return; }
    var exam = /^(exam|timed|assess|sheet)$/.test(seg[1] || '');
    set(document.querySelector('.fgroup > h2'), exam ? 'exam' : 'grade');
  }
  var n = 0;
  var iv = setInterval(function () { try { mark(); } catch (e) {} if (++n > 40) clearInterval(iv); }, 250);
  window.addEventListener('hashchange', function () { mark(); setTimeout(mark, 400); });
  document.addEventListener('DOMContentLoaded', mark);
})();
