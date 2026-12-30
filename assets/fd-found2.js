/* fd-found2.js — «تأسيس ٢» beside «الأساسيات» inside the foundation section.

   Additive layer, same shape as the other fd-*.js files: it inserts one tab
   strip on the #/foundations route and nothing else. «الأساسيات» is the app's
   own foundation page (untouched); «تأسيس ٢» is the old foundation map that was
   in an earlier build and still ships as /foundation.html — 6 levels, 86 units,
   1,032 lesson slots and the 9,346-word bank.

   The strip reuses the app's own .hub-nav markup so it takes the app's colours
   in both themes instead of carrying a second palette that can drift. Only
   layout is set here. No app markup is rewritten, no route is redirected, and
   the strip is removed again on every other route. */
(function () {
  'use strict';
  if (window.__fdFound2) return;
  window.__fdFound2 = 1;

  var MAP = '/foundation.html';

  function css() {
    if (document.getElementById('fd2-css')) return;
    var st = document.createElement('style');
    st.id = 'fd2-css';
    st.textContent =
      '#fd2-tabs{overflow:visible;flex-wrap:nowrap;gap:8px}' +
      '#fd2-tabs a{flex:1 1 0;min-width:0;text-align:center}';
    (document.head || document.documentElement).appendChild(st);
  }

  function host() {
    var f = document.querySelector('#root .fcard');
    if (!f) return null;
    return f.querySelector('nav.hub-nav') || f.querySelector('header.fhead') || f;
  }

  function sync() {
    var onFound = /^#\/foundations(\/|$|\?)/.test(location.hash || '');
    var have = document.getElementById('fd2-tabs');
    if (!onFound) {
      if (have) have.remove();
      return;
    }
    if (have) {
      /* the app's own nav can render after us: keep the strip right below it */
      var navNow = document.querySelector('#root .fcard nav.hub-nav');
      if (navNow && have.previousElementSibling !== navNow) navNow.insertAdjacentElement('afterend', have);
      return;
    }
    var h = host();
    if (!h) return;
    css();
    var nav = document.createElement('nav');
    nav.className = 'hub-nav';
    nav.id = 'fd2-tabs';
    nav.setAttribute('aria-label', 'أقسام التأسيس');
    nav.innerHTML =
      '<a class="active" href="#/foundations" aria-current="page">الأساسيات</a>' +
      '<a href="' + MAP + '">تأسيس ٢</a>';
    if (h.tagName === 'NAV' || h.tagName === 'HEADER') h.insertAdjacentElement('afterend', nav);
    else h.insertBefore(nav, h.firstChild);
  }

  function boot() {
    sync();
    try {
      new MutationObserver(function () { sync(); }).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    addEventListener('hashchange', function () { setTimeout(sync, 30); });
    setTimeout(sync, 400);
    setTimeout(sync, 1200);
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot);
  else boot();
})();
