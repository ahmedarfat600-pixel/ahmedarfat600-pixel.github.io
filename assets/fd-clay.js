/* fd-clay.js - mark the section heading so the clay sticker treatment applies to it.
   Additive: it adds a class to an existing heading and one body class on exam routes; it never
   adds, removes or moves an element. A heading is marked once; the app re-rendering it simply
   gets marked again on the next tick. No MutationObserver. */
(function () {
  'use strict';
  if (window.__fdClay) return;
  window.__fdClay = 1;
  function route() { return (location.hash || '#/').replace(/^#\/?/, '').split('?')[0]; }
  function mark() {
    var r = route();
    var exam = /\/(exam|timed|assess|sheet)(\/|$)/.test(r);
    try { document.body.classList.toggle('fd-exam', exam); } catch (e) {}
    var home = document.querySelector('section.fd-title-hero > h1');
    if (home) home.classList.add('fd-clay');
    var groups = document.querySelectorAll('.fgroup > h2');
    for (var i = 0; i < groups.length; i++) groups[i].classList.add('fd-clay');
    var found = document.querySelectorAll('.fdhero-a > h2');
    for (var j = 0; j < found.length; j++) found[j].classList.add('fd-clay');
  }
  var n = 0;
  var iv = setInterval(function () { mark(); if (++n > 40) clearInterval(iv); }, 250);
  window.addEventListener('hashchange', function () { mark(); setTimeout(mark, 400); });
  document.addEventListener('DOMContentLoaded', mark);
})();
