/* fd-swupd.js — a new build lands without the pupil doing anything.
   Two things keep a phone on yesterday's code: a service worker that never asks for a new
   worker, and a shell already in a cache. This does both:
     1. registers the worker with updateViaCache:'none' and asks it to update on every load,
        on every return to the tab, and every ten minutes; the worker calls skipWaiting() and
        clients.claim(), so a new version takes over at once;
     2. compares the build this page is running against the build the server is serving now,
        by reading the version stamps out of /index.html past every cache. If the server is
        ahead, it unregisters the worker, drops the caches and reloads once - so an old worker
        can never hold the shell hostage.
   A pupil sees the newest build on the next open, and at most one reload. */
(function () {
  var K = 'fd-hard-reload';
  /* the guard remembers WHICH build we last reset for, not just that we reset once: a tab that
     reset earlier in the session must still reset again when the build moves on, and must not
     loop when the same build keeps being served. */
  function once(build) {
    var tag = String(build || 'x');
    try {
      if (sessionStorage.getItem(K) === tag) return false;
      sessionStorage.setItem(K, tag);
      return true;
    } catch (e) { return true; }
  }
  function reset(build) {
    if (!once(build)) return;
    /* Reload as soon as the worker is unregistered. Waiting for the caches to be deleted was the
       bug: the worker caches thousands of audio files, so the delete ran for minutes and the
       page never reloaded. The caches are dropped in the background - once the worker is gone
       they cannot affect what the page fetches, and the next worker's install prunes them. */
    var reloaded = false;
    function go() { if (reloaded) return; reloaded = true; location.reload(); }
    try {
      if (window.caches) caches.keys().then(function (ks) {
        ks.forEach(function (k) { try { caches.delete(k); } catch (e) {} });
      }).catch(function () {});
    } catch (e) {}
    try {
      if (navigator.serviceWorker) {
        navigator.serviceWorker.getRegistrations().then(function (rs) {
          return Promise.all(rs.map(function (r) { try { return r.unregister(); } catch (e) { return null; } }));
        }).then(go).catch(go);
      } else go();
    } catch (e) { go(); }
    /* a stuck unregister must not keep a pupil on an old build */
    setTimeout(go, 1500);
  }
  /* every version stamp the page is running, keyed by file */
  function running() {
    var m = {}, els = [].slice.call(document.scripts).concat([].slice.call(document.querySelectorAll('link[href]')));
    els.forEach(function (el) {
      var u = el.src || el.href || '', x = /([^\/?#]+)\?v=(\d+)/.exec(u);
      if (x) m[x[1]] = +x[2];
    });
    return m;
  }
  /* the running build, stamped into the page by index.html */
  function runningBuild() {
    var m = document.querySelector('meta[name="fd-build"]');
    return m ? String(m.getAttribute('content') || '') : '';
  }
  function check() {
    fetch('/version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (txt) {
        /* the version file is JSON, but a cache or a fallback can hand back the shell instead -
           read the build number out of whatever came back rather than trusting the content type */
        var live = '';
        if (txt) {
          try { live = String((JSON.parse(txt) || {}).build || ''); } catch (e) {}
          if (!live) { var mm = /"build"\s*:\s*"?([0-9]+)/.exec(txt); if (mm) live = mm[1]; }
        }
        var here = runningBuild();
        if (live && here && live !== here) { reset(live); return; }
        /* fallback for a page with no stamp: compare the version stamps of its own files */
        return fetch('/index.html?fdv=' + Date.now(), { cache: 'no-store' })
          .then(function (r) { return r.ok ? r.text() : null; })
          .then(function (html) {
            if (!html) return;
            var want = {}, re = /([^"'\/?#]+)\?v=(\d+)/g, m;
            while ((m = re.exec(html))) { if (!want[m[1]] || +m[2] > want[m[1]]) want[m[1]] = +m[2]; }
            var have = running(), stale = false;
            for (var k in want) { if (have[k] && want[k] > have[k]) { stale = true; break; } }
            if (stale) reset('stamp');
          });
      })
      .catch(function () {});
  }
  if ('serviceWorker' in navigator) {
    try {
      navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(function () {});
    } catch (e) {}
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      /* a new worker took over: if the page is still on the old shell, take the new one */
      check();
    });
    var ask = function () {
      navigator.serviceWorker.getRegistration().then(function (r) { if (r) { try { r.update(); } catch (e) {} } }).catch(function () {});
    };
    ask();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { ask(); check(); } });
    /* a tab that stays open all evening still has to notice a new build: check every two minutes,
       and on every return to the tab */
    setInterval(function () { ask(); check(); }, 120000);
  }
  /* a page restored from the back/forward cache never re-runs its scripts: check on that too */
  window.addEventListener('pageshow', function (e) { if (e.persisted) check(); });
  /* a small handle so the update path can be exercised and watched from the page itself */
  window.__fdUpd = { check: check, reset: reset, here: runningBuild };
  check();
})();
