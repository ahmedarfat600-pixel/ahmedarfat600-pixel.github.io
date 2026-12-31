/* fd-games-more.js - «ألعاب الصفوف الستة التانية».
   prep1, prep2, prep3, prim4, prim5, prim6 open the app bundle's in-page game list instead of the
   standalone game routes. This adds the standalone tiles on #/<grade>/games and an الألعاب tab on
   the grade root, for those six grades only, wired to that grade's own words and audio.
   Every tile is gated on that grade's data being there: if a grade has no words for a game, the
   tile is not drawn. Nothing runs on any other route and no existing tile is touched. */
(function () {
  'use strict';
  if (window.__fdGamesMore) return;
  window.__fdGamesMore = 1;
  var GRADES = {
    prep1: 'أولى إعدادي', prep2: 'تانية إعدادي', prep3: 'تالتة إعدادي',
    prim4: 'رابعة ابتدائي', prim5: 'خامسة ابتدائي', prim6: 'سنة ستة ابتدائي'
  };
  var GAMES = [
    ['quiz', 'كويز سريع (زي كاهوت)'], ['memory', 'لعبة الذاكرة'], ['hangman', 'هانج مان'],
    ['word-sort', 'صنّف الكلمة'], ['match-pairs', 'وصل الكلمتين'], ['flying-words', 'بالونات الكلمات'],
    ['survival', 'نجاة الكلمات'], ['boss-battle', 'معركة الزعيم'], ['millionaire', 'من سيربح المليون'],
    ['race', 'سباق ٦٠ ثانية'], ['word-order', 'رتّب الجملة'], ['listen-type', 'اسمع واكتب'],
    ['letters', 'تحدي الحروف'], ['3d', 'غرفة الكلمات 3D'],
    ['skills', 'سبيلينج بي', '/games/skills/?g=%G&m=bee'],
    ['skills', 'اختار المعنى', '/games/skills/?g=%G&m=enar'],
    ['skills', 'مين التعريف ده؟', '/games/skills/?g=%G&m=def'],
    ['skills', 'صح ولا غلط', '/games/skills/?g=%G&m=tf'],
    ['skills', 'رتّب الحروف', '/games/skills/?g=%G&m=scr'],
    ['skills', 'اكتب الكلمة', '/games/skills/?g=%G&m=tr'],
    ['skills', 'الحروف الناقصة', '/games/skills/?g=%G&m=miss'],
    ['story', 'قصة تفاعلية']
  ];
  var NEEDS_WORDS = { quiz: 1, memory: 1, hangman: 1, 'match-pairs': 1, 'flying-words': 1, survival: 1, millionaire: 1, race: 1, 'listen-type': 1, '3d': 1, skills: 1, 'word-order': 1 };
  var DATA = null, LOADING = null;

  function route() {
    var h = (location.hash || '#/').replace(/^#\//, '').split('?')[0];
    return h.split('/').filter(Boolean);
  }
  function get(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function load() {
    if (LOADING) return LOADING;
    LOADING = Promise.all([
      get('/games/words-by-grade.json'),
      get('/games/word-sort/words-by-grade.json'),
      get('/games/letters/letters-by-grade.json'),
      get('/games/boss-battle/questions-by-grade.json'),
      get('/games/story/stories.json')
    ]).then(function (r) {
      var st = r[4];
      var storyGrades = {};
      if (st && st.passages) st.passages.forEach(function (p) { if (p && p.g) storyGrades[p.g] = (storyGrades[p.g] || 0) + 1; });
      else if (st && st.stories) st.stories.forEach(function (p) { if (p && p.g) storyGrades[p.g] = (storyGrades[p.g] || 0) + 1; });
      DATA = { words: r[0] || {}, sort: r[1] || {}, letters: r[2] || {}, boss: r[3] || {}, story: storyGrades };
      return DATA;
    });
    return LOADING;
  }
  function has(g, id) {
    if (id === 'story') return (DATA.story[g] || 0) >= 5;
    if (id === 'word-sort') return !!(DATA.sort[g] && DATA.sort[g].length >= 10);
    if (id === 'letters') return !!(DATA.letters[g] && DATA.letters[g].length >= 10);
    if (id === 'boss-battle') return !!(DATA.boss[g] && DATA.boss[g].length >= 5);
    if (NEEDS_WORDS[id]) return !!(DATA.words[g] && DATA.words[g].length >= 20);
    return true;
  }
  function tilesFor(grade) {
    var frag = document.createDocumentFragment();
    var i = 0;
    GAMES.forEach(function (g) {
      if (!has(grade, g[0])) return;
      var a = document.createElement('a');
      a.className = 'hub-tile ' + ['hub-teal', 'hub-orange', 'hub-purple', 'hub-blue'][i++ % 4];
      a.href = g[2] ? g[2].replace('%G', grade) : ('/games/' + g[0] + '/?g=' + grade);
      a.innerHTML = '<strong>' + g[1] + '</strong><span>' + GRADES[grade] + '</span>';
      frag.appendChild(a);
    });
    return frag;
  }
  function screen() {
    var r = route();
    var g = r[0];
    var old = document.getElementById('fd-more-games-screen');
    if (r.length !== 2 || r[1] !== 'games' || !GRADES[g]) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    if (old && old.getAttribute('data-grade') === g) return;
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var root = document.querySelector('main') || document.getElementById('root');
    if (!root) return;
    var sec = document.createElement('section');
    sec.id = 'fd-more-games-screen';
    sec.setAttribute('data-grade', g);
    sec.setAttribute('dir', 'rtl');
    var h = document.createElement('h2');
    h.textContent = 'ألعاب ' + GRADES[g];
    sec.appendChild(h);
    var p = document.createElement('p');
    p.textContent = 'العب بكلمات ' + GRADES[g] + ' من المنهج.';
    sec.appendChild(p);
    var t = document.createElement('div');
    t.className = 'hub-tiles';
    t.appendChild(tilesFor(g));
    sec.appendChild(t);
    root.appendChild(sec);
  }
  function tab() {
    var parts = route();
    var g = parts[0];
    if (!GRADES[g] || parts.length > 1) return;
    var nav = document.querySelector('.hub-subnav');
    if (!nav || nav.querySelector('[data-fd-more-games-tab]')) return;
    var a = document.createElement('a');
    a.href = '#/' + g + '/games';
    a.setAttribute('data-fd-more-games-tab', '1');
    a.textContent = 'الألعاب';
    nav.appendChild(a);
  }
  function tick() { try { load().then(function () { tab(); screen(); }); } catch (e) {} }
  var n = 0;
  var iv = setInterval(function () { tick(); if (++n > 40) clearInterval(iv); }, 250);
  window.addEventListener('hashchange', function () { tick(); setTimeout(tick, 500); });
  document.addEventListener('DOMContentLoaded', tick);
})();
