/* fd-app-only.js - inside the installed app the content ships in the package, so the
   «حمّل الكل» download has no job there and its readiness check can never pass (it looks
   for a service-worker cache, which a WebView does not create). In the app we replace the
   button with one plain line saying the content is already on the device. On the website
   nothing is touched - the download works there and most pupils use the website. */
(function () {
  'use strict';
  var C = window.Capacitor;
  var isApp = !!(C && (typeof C.isNativePlatform === 'function' ? C.isNativePlatform() : true));
  if (!isApp || window.__fdAppOnly) return;
  window.__fdAppOnly = 1;
  var n = 0;
  function swap() {
    n++;
    var hits = [].slice.call(document.querySelectorAll('button,a')).filter(function (b) {
      return /حمّل الكل/.test(b.textContent || '');
    });
    hits.forEach(function (b) {
      var line = document.createElement('div');
      line.className = 'fd-app-note';
      line.textContent = 'المحتوى كله على جهازك، مش محتاج تنزيل.';
      if (b.parentNode) b.parentNode.replaceChild(line, b);
    });
    if (!hits.length && n < 40) setTimeout(swap, 500);
  }
  setTimeout(swap, 800);
})();
