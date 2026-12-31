/* Faslna — keeps a word card on its pictogram (additive; replaces nothing that is already right).
   The picture layer in fd-wordpic.js asks for the pictogram and the card ends up back on its
   emoji: the card grid re-renders on every route and filter change, and the render wins the race.
   This pass runs after the grid settles and only touches a card that is showing an emoji for a
   word the manifests really have, so it cannot fight a card that is already right. */
(function () {
  try {
    if (window.__FDWP2 === 648) return;
    window.__FDWP2 = 648;
    var MAP = {};
    var SRC = [
      ['/word-photos-manifest-sec3-illustrations.json', 'sec3'],
      ['/word-photos-manifest-prep1-illustrations.json', 'prep1'],
      ['/word-photos-manifest-prep2-illustrations.json', 'prep2']
    ];
    function key(s) {
      return String(s || '').toLowerCase().replace(/[^a-z0-9'\/ ]+/g, ' ').replace(/\s+/g, ' ').trim();
    }
    function load() {
      SRC.forEach(function (pair) {
        fetch(pair[0], { cache: 'reload' }).then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) {
            var e = (d && d.entries) || {};
            Object.keys(e).forEach(function (k) {
              var f = e[k] && e[k].file;
              if (!f) return;
              var kk = key(k);
              if (kk && !MAP[kk]) MAP[kk] = '/img/word-pict/' + pair[1] + '/' + f;
            });
            apply();
          }).catch(function () {});
      });
    }
    function apply() {
      var cards = document.querySelectorAll('.hub-card');
      for (var i = 0; i < cards.length; i++) {
        var w = cards[i].querySelector('.hub-word');
        var im = cards[i].querySelector('img');
        if (!w || !im) continue;
        var s = im.getAttribute('src') || '';
        if (s.indexOf('/emoji/') !== 0) continue;
        var p = MAP[key(w.textContent)];
        if (!p) continue;
        var back = s;
        im.onerror = function () { this.onerror = null; this.src = back; };
        im.src = p;
      }
    }
    load();
    /* the grid re-renders after each route or filter change, so a pass is run again a moment
       later and once more after that; both passes skip a card that is already on its pictogram. */
    function tick(n) { setTimeout(function () { try { apply(); } catch (e) {} if (n > 1) tick(n - 1); }, 900); }
    window.addEventListener('hashchange', function () { tick(4); });
    tick(4);
  } catch (e) {}
})();
