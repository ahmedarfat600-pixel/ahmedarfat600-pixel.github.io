/* fd-swupd.js — make a new build land without the pupil doing anything.
   The worker already calls skipWaiting() on install and clients.claim() on activate,
   so a new version takes over at once; this only makes the browser ASK for the new
   worker on every load, and reloads the page once when the new worker takes control. */
(function () {
  if (!('serviceWorker' in navigator)) return;
  var KEY = 'fd-swupd-reloaded';
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    try {
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, '1');
    } catch (e) {}
    location.reload();
  });
  function ask() {
    navigator.serviceWorker.getRegistration().then(function (r) {
      if (r) { try { r.update(); } catch (e) {} }
    }).catch(function () {});
  }
  ask();
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) ask();
  });
  setInterval(ask, 1800000);
})();
