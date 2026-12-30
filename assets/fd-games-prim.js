/* fd-games-prim.js - «ألعاب أولى/تانية/تالتة ابتدائي».
   The app builds a games screen per grade inside its bundle, and prim1-3 have none, so their
   games route renders nothing. This adds the three grade tiles on #/games and a games screen
   for each of the three, using the same .hub-tiles markup and wording as the existing ones.
   The games themselves already carry these grades' words and have a grade picker, so each
   link carries ?g=<grade> and assets/fd-grade.js picks it inside the game.
   Additive only: no existing tile, screen or game is touched, and nothing runs on any other route. */
(function () {
  'use strict';
  if (window.__fdGamesPrim) return;
  window.__fdGamesPrim = 1;
  var GRADES = { prim1: 'أولى ابتدائي', prim2: 'تانية ابتدائي', prim3: 'تالتة ابتدائي' };
  var COLS = { prim1: 'hub-teal', prim2: 'hub-orange', prim3: 'hub-purple' };
  var GAMES = [
    ['word-sort', 'صنّف الكلمة'], ['match-pairs', 'وصل الكلمتين'], ['flying-words', 'كلمات بتطير'],
    ['survival', 'نجاة الكلمات'], ['boss-battle', 'معركة الزعيم'], ['millionaire', 'من سيربح المليون'],
    ['race', 'سباق العربيات'], ['word-order', 'رتّب الجملة'], ['listen-type', 'اسمع واكتب'],
    ['letters', 'تحدي الحروف'], ['3d', 'غرفة الكلمات 3D']
  ];

  function route() {
    var h = (location.hash || '#/').replace(/^#\//, '').split('?')[0];
    return h.split('/').filter(Boolean);
  }

  function tilesFor(grade) {
    var frag = document.createDocumentFragment();
    GAMES.forEach(function (g, i) {
      var a = document.createElement('a');
      a.className = 'hub-tile ' + ['hub-teal', 'hub-orange', 'hub-purple', 'hub-blue'][i % 4];
      a.href = '/games/' + g[0] + '/?g=' + grade;
      a.innerHTML = '<strong>' + g[1] + '</strong><span>' + GRADES[grade] + '</span>';
      frag.appendChild(a);
    });
    return frag;
  }

  function hubTiles() {
    var r = route();
    if (r.length !== 1 || r[0] !== 'games') return;
    if (document.getElementById('fd-prim-tile-prim1')) return;
    var tiles = document.querySelector('.hub-tiles');
    if (!tiles) return;
    // insert the three tiles as siblings, inside the app's own grid, so they take its rhythm
    var anchor = null;
    for (var i = 0; i < tiles.children.length; i++) {
      if ((tiles.children[i].getAttribute('href') || '') === '#/prim4/games') { anchor = tiles.children[i]; break; }
    }
    Object.keys(GRADES).forEach(function (g, n) {
      var a = document.createElement('a');
      a.className = 'hub-tile ' + COLS[g];
      a.id = 'fd-prim-tile-' + g;
      a.href = '#/' + g + '/games';
      a.innerHTML = '<strong>ألعاب ' + GRADES[g] + '</strong><span>ألعاب من كلمات المنهج</span>';
      if (anchor && anchor.parentNode === tiles) tiles.insertBefore(a, anchor);
      else tiles.appendChild(a);
    });
    tiles.setAttribute('data-fd-prim', '1');
  }

  function gradeScreen() {
    var r = route();
    if (r.length !== 2 || r[1] !== 'games' || !GRADES[r[0]]) {
      var old = document.getElementById('fd-prim-games-screen');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      return;
    }
    if (document.getElementById('fd-prim-games-screen')) return;
    var root = document.querySelector('main') || document.getElementById('root');
    if (!root) return;
    var sec = document.createElement('section');
    sec.id = 'fd-prim-games-screen';
    sec.setAttribute('dir', 'rtl');
    var h = document.createElement('h2');
    h.textContent = 'ألعاب ' + GRADES[r[0]];
    sec.appendChild(h);
    var p = document.createElement('p');
    p.textContent = 'العب بكلمات ' + GRADES[r[0]] + ' من المنهج.';
    sec.appendChild(p);
    var t = document.createElement('div');
    t.className = 'hub-tiles';
    t.appendChild(tilesFor(r[0]));
    sec.appendChild(t);
    root.appendChild(sec);
  }

  function tick() { try { hubTiles(); gradeScreen(); } catch (e) {} }
  var n = 0;
  var iv = setInterval(function () { tick(); if (++n > 40) clearInterval(iv); }, 250);
  window.addEventListener('hashchange', function () { tick(); setTimeout(tick, 400); });
  document.addEventListener('DOMContentLoaded', tick);

  /* v318: the three grades now have their games screen but no way to reach it from the grade
     page - the subnav the bundle renders carries only the grade's own tab and كروت الكلمات.
     This adds the الألعاب tab after it, on the grade root only, once per render. */
  function addGamesTab() {
    var parts = route();
    var g = parts[0];
    if (!GRADES[g] || parts.length > 1) return;
    var nav = document.querySelector('.hub-subnav');
    if (!nav || nav.querySelector('[data-fd-games-tab]')) return;
    var a = document.createElement('a');
    a.href = '#/' + g + '/games';
    a.setAttribute('data-fd-games-tab', '1');
    a.textContent = 'الألعاب';
    nav.appendChild(a);
  }
  setInterval(addGamesTab, 600);
  document.addEventListener('DOMContentLoaded', function () { setTimeout(addGamesTab, 200); });
})();
