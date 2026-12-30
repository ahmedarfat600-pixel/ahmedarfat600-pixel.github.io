/* the games page opens with the app's own controller illustration, taken from the old build */
(function () {
  'use strict';
  if (window.__fdGamesArt) return;
  window.__fdGamesArt = 1;
  function on() { return /^#\/games\/?$/.test(location.hash || ''); }
  function run() {
    try {
      var root = document.getElementById('root');
      if (!root) return;
      document.body.classList.toggle('fd-games', on());
      var old = document.querySelector('.fd-games-art');
      if (!on()) { if (old) old.remove(); return; }
      if (old) return;
      var d = document.createElement('div');
      d.className = 'fd-games-art';
      d.innerHTML = '<img src="/assets/fd-illus/games.svg" alt="" width="1200" height="675">';
      root.insertBefore(d, root.firstChild);
    } catch (e) {}
  }
  addEventListener('hashchange', function () { setTimeout(run, 150); });
  try { new MutationObserver(function () { clearTimeout(window.__fdGamesArtT); window.__fdGamesArtT = setTimeout(run, 150); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  if (document.readyState !== 'loading') run(); else addEventListener('DOMContentLoaded', run);
  setTimeout(run, 900); setTimeout(run, 2200);
})();
