/* fd-found2.js — «تأسيس ٢» beside «الأساسيات» inside the foundation section.

   Additive layer, same shape as the other fd-*.js files: it inserts one tab
   strip on the #/foundations route and nothing else. «الأساسيات» is the app's
   own foundation page (untouched); «تأسيس ٢» is the old foundation map that was
   in an earlier build and still ships as /foundation.html — 6 levels, 86 units,
   1,032 lesson slots and the 9,346-word bank.

   The strip reuses the app's own .hub-nav markup so it takes the app's colours
   in both themes instead of carrying a second palette that can drift. Only
   layout is set here. No app markup is rewritten, no route is redirected, and
   the strip is removed again on every other route.

   No MutationObserver on purpose. Watching the app's DOM and re-inserting the
   strip on every render fed the app's own observers and hung the page on load
   (found on the live site 30 Dec, fixed in v1 of this file before release).
   A short retry ladder mounts it once the app's nav exists, a 20-check
   watchdog re-mounts it only if it is missing, and both stop on their own. */
(function () {
  'use strict';
  if (window.__fdFound2) return;
  window.__fdFound2 = 1;

  var MAP = '/foundation.html';
  var ID = 'fd2-tabs';

  function css() {
    if (document.getElementById('fd2-css')) return;
    var st = document.createElement('style');
    st.id = 'fd2-css';
    st.textContent =
      '#fd2-tabs{overflow:visible;flex-wrap:nowrap;gap:8px}' +
      '#fd2-tabs a{flex:1 1 0;min-width:0;text-align:center}';
    (document.head || document.documentElement).appendChild(st);
  }

  function onFound() {
    return /^#\/foundations(\/|$|\?)/.test(location.hash || '');
  }

  function mount() {
    var have = document.getElementById(ID);
    if (!onFound()) {
      if (have) have.remove();
      return true;
    }
    if (have) return true;
    var nav = document.querySelector('#root .fcard nav.hub-nav');
    if (!nav) return false;
    css();
    var el = document.createElement('nav');
    el.className = 'hub-nav';
    el.id = ID;
    el.setAttribute('aria-label', 'أقسام التأسيس');
    el.innerHTML =
      '<a class="active" href="#/foundations" aria-current="page">الأساسيات</a>' +
      '<a href="' + MAP + '">تأسيس ٢</a>';
    nav.insertAdjacentElement('afterend', el);
    return true;
  }

  function boot() {
    var tries = 0;
    (function tick() {
      if (mount() || ++tries > 20) return;
      setTimeout(tick, 300);
    })();
    var checks = 0;
    var iv = setInterval(function () {
      mount();
      if (++checks >= 20) clearInterval(iv);
    }, 1500);
    addEventListener('hashchange', function () { setTimeout(mount, 40); });
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot);
  else boot();
})();
