/* fd-sec3.js — ثالثة ثانوي عام (Secondary Three, general), Terms 1 and 2.
   The app has no route for this grade, so this layer renders it at #/sec3. It does not own a
   card, a heading or a chip of its own: the page is built from the components the prep grades
   already render (.fgroup, .fd-clay heading, .hub-chips/.hub-chip, .hub-sheet, .hub-q,
   .hub-opts/.hub-opt, .hub-actions, .hub-why, .hub-fb), so it reads like every other grade.
   Additive only. Nothing is invented: an item is never marked when its answer_source is "none",
   when it is a reading text, a discussion prompt, or when it needs the ministry audio that was
   never published - and each of those says which it is. */
(function () {
  'use strict';
  /* a flag the page can check: if this file fails to arrive - which happens for a moment right
     after a deploy, while the new build is still spreading - the page reloads it rather than
     leaving the pupil on the app's loading line */
  window.__FDS3 = 1;
  if (window.__fdSec3) return;
  window.__fdSec3 = 1;

  var T1 = ['term1-start-smart.json', 'term1-unit1.json', 'term1-unit2.json', 'term1-unit3.json',
    'term1-unit4.json', 'term1-unit5.json', 'term1-unit6.json', 'term1-review1.json',
    'term1-review2.json', 'term1-novel.json'];
  var T2 = 'term2.json';
  var DATA = {}, CUR = { term: 1 };

  /* the shared components live in one stylesheet, scoped to html.fd-s3, so the question card,
     the option row and the pills read like the words card this grade already uses. */
  function isSec3() {
    var r = (location.hash || '').replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
    return r[0] === 'sec3';
  }
  (function ui(){
    try{
      if (isSec3()) document.body.classList.add('fd-s3');
      var HREF='/assets/fd-s3-ui.css?v=45';
      var l=document.getElementById('fd-s3-ui');
      if(!l){
        l=document.createElement('link');
        l.id='fd-s3-ui'; l.rel='stylesheet'; l.href=HREF;
        document.head.appendChild(l);
      } else if (l.getAttribute('href') !== HREF) {
        /* a tab that has been open across a deploy keeps the sheet it first asked for, so a new
           rule never reached it; point it at the current one */
        l.setAttribute('href', HREF);
      }
    }catch(e){}
  })();

  function route() { return (location.hash || '#/').replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  /* the platform's own listen convention (fd-prep2-passages.js): a slug for the clip, the book's
     index of what is recorded, and a button that says «قيد التسجيل» until the clip lands and then
     plays it - so a recording that arrives tonight needs no code change here. */
  function slugOf(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120); }
  var WAUD = null, PAUD = null, WM = null, PMAN = null;
  function loadIndex(url, setter) {
    fetch(url, { cache: 'force-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (a) {
      var m = {};
      (a || []).forEach(function (k) { m[k] = 1; });
      setter(m);
      refreshListen();
    }).catch(function () {});
  }
  function wordAudio() { if (WAUD === null) { WAUD = {}; loadIndex('/words-list.json', function (m) { WAUD = m; }); } return WAUD; }
  function passageAudio() { if (PAUD === null) { PAUD = {}; loadIndex('/passages-audio-index.json', function (m) { PAUD = m; }); } return PAUD; }
  /* the recorded-form manifest is the source of truth: the audio agent files each clip under a
     slug and records the printed form it belongs to, so a card asks with the word the book
     prints and the manifest says which file that is. Nothing here builds a path from a guess. */
  function normWord(s) {
    s = String(s || '').split(/\s*[=\u2260]\s*/)[0];
    s = s.replace(/\([^)]*\)/g, ' ').replace(/\|/g, ' ');
    s = s.replace(/[^A-Za-z0-9'\- ]/g, ' ');
    return s.replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function wordManifest() {
    if (WM === null) {
      WM = {};
      fetch('/words-manifest.json').then(function (r) { return r.json(); }).then(function (m) {
        WM = m && m.forms ? m : {};
        refreshListen();
      }).catch(function () { WM = {}; refreshListen(); });
    }
    return WM;
  }
  /* a passage's recording is found by the key the audio index uses - unit, printed page,
     section and source, joined - because the id strings on the two sides were built from
     different text and never match. The key does. */
  function passageKey(r) {
    return [r && r.u, r && r.sb, r && r.section, r && r.source].map(function (x) {
      var v = String(x == null ? '' : x).replace(/\s+/g, ' ').trim();
      return (v === 'None' || v === 'null' || v === 'undefined') ? '' : v;
    }).join('|');
  }
  function passageManifest() {
    if (PMAN === null) {
      PMAN = {};
      fetch('/passages-audio-by-key.json').then(function (r) { return r.json(); }).then(function (m) {
        PMAN = (m && m.by_key) ? m : { by_key: {} };
        refreshListen();
      }).catch(function () { PMAN = { by_key: {} }; refreshListen(); });
    }
    return PMAN;
  }
  function pickUrl(b, set) {
    var kind = b.getAttribute('data-kind');
    if (kind === 'passage') {
      var pm = passageManifest();
      var pk = b.getAttribute('data-key') || '';
      if (pk && pm.by_key && pm.by_key[pk]) return pm.by_key[pk];
      return '';
    }
    if (kind === 'word') {
      var w = wordManifest();
      var raw = String(b.getAttribute('data-word') || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (raw && w.forms && w.forms[raw]) return w.forms[raw];
      var k = normWord(raw);
      if (k && w.forms && w.forms[k]) return w.forms[k];
    }
    var cands = String(b.getAttribute('data-slug') || '').split('|');
    for (var i = 0; i < cands.length; i++) { if (cands[i] && set && set[cands[i]]) return '/words/' + cands[i] + '.mp3'; }
    return '';
  }
  function refreshListen() {
    [].slice.call(document.querySelectorAll('button.fd-sec3-listen')).forEach(function (b) {
      var set = b.getAttribute('data-kind') === 'word' ? WAUD : PAUD;
      var url = pickUrl(b, set);
      if (b.getAttribute('data-kind') === 'passage') {
        /* a passage either has its recording or shows no control at all - never a dead button */
        b.hidden = !url;
        b.disabled = !url;
        b.textContent = 'اسمع';
        return;
      }
      /* a word either has its recorded clip or shows no control at all - the old placeholder
         said «قيد التسجيل», which reads as if the card were recording, and a pupil pressed it
         and got nothing. Never a dead button, never a recording label on a card. */
      if (url) { b.disabled = false; b.hidden = false; b.textContent = 'اسمع'; }
      else { b.disabled = true; b.hidden = true; b.textContent = 'اسمع'; }
    });
  }
  function listenBtn(kind, slug, word) {
    var b = el('button', 'hub-listen fd-sec3-listen', 'اسمع');
    /* until the index says otherwise there is no clip, so the pill stays out of sight */
    if (kind === 'word') { b.hidden = true; }
    b.type = 'button';
    b.setAttribute('data-kind', kind);
    b.setAttribute('data-slug', slug);
    if (word) b.setAttribute('data-word', word);
    if (kind === 'passage') {
      b.setAttribute('data-key', slug);
      b.hidden = true;
      b.disabled = true;
      passageManifest();
    }
    b.disabled = true;
    /* the index may already be in memory by the time a card is drawn (the second visit to a
       unit, or any redraw), in which case nothing would ever fire the refresh for this button */
    setTimeout(refreshListen, 0);
    var au = null;
    b.addEventListener('click', function () {
      if (b.disabled) return;
      var use = pickUrl(b, kind === 'word' ? WAUD : PAUD);
      if (!use) { b.disabled = true; b.hidden = true; b.textContent = 'اسمع'; return; }
      if (!au || b.getAttribute('data-playing') !== use) {
        b.setAttribute('data-playing', use);
        au = new Audio(use);
        au.addEventListener('ended', function () { b.textContent = 'اسمع'; });
        au.addEventListener('error', function () { b.disabled = true; b.hidden = true; b.textContent = 'اسمع'; });
      }
      /* a refused play is not a missing clip: the browser can refuse to start because the tap did
         not count as a gesture, and the old code hid the button for good. The button stays, the
         file wiring stays, and the next real tap plays it. Only a load error still hides it. */
      if (au.paused) { au.play().catch(function () { b.textContent = 'اسمع'; b.disabled = false; b.hidden = false; }); b.textContent = 'إيقاف'; }
      else { au.pause(); au.currentTime = 0; b.textContent = 'اسمع'; }
    });
    return b;
  }
  /* the book's own word list for a unit, used to build a passage's glossary from the words that
     actually appear in that passage - nothing is invented, every row is a word the book prints */
  var WORDSBUF = null;
  function wordsPromise() {
    wordManifest();
    if (WORDSBUF && WORDSBUF.byUnit) return Promise.resolve(WORDSBUF);
    if (!WORDSBUF) WORDSBUF = {};
    if (!WORDSBUF.p) {
      WORDSBUF.p = fetch('/elmoasser-words-sec3.json?v=7', { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (rows) {
          var by = {};
          (rows || []).forEach(function (x) { var u = +x.u; (by[u] = by[u] || []).push(x); });
          WORDSBUF.byUnit = by;
          return WORDSBUF;
        })
        .catch(function () { WORDSBUF.byUnit = {}; return WORDSBUF; });
    }
    return WORDSBUF.p;
  }
  /* module scope, not inside run(): a redraw that returns early must never leave this unset */
  var KINDAR = { reading: 'قراءة', listening: 'استماع', writing: 'كتابة', 'reading & listening': 'قراءة' };
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); }
  /* answers can carry "3ث" inside an English sentence; without an isolate the Arabic run and
     the digits either side of it swap places. */
  function iso(x) { return String(x == null ? '' : x).replace(/3ث/g, '\u2066$&\u2069'); }
  /* one printed range - page numbers or lesson numbers - in Arabic-Indic digits, lowest first,
     inside a bidi isolate. The page runs right-to-left, so a bare "28-40" printed as 40-28. */
  function nums(x) { var m = String(x == null ? '' : x).match(/[0-9]+/g); return m ? m.map(Number) : []; }
  function rng(a, b) {
    var v = nums(a).concat(nums(b));
    if (!v.length) return '';
    var lo = Math.min.apply(null, v), hi = Math.max.apply(null, v);
    return '\u2066' + ar(lo) + (hi > lo ? '-' + ar(hi) : '') + '\u2069';
  }
  /* a section heading's count with its noun after it: at 11px a bare ١٩ read as "19" */
  function secCount(n, noun) { return ' · ' + ar(n) + ' ' + noun; }
  /* the data files are replaced in place, so they carry their own version: without it a pupil
     who has loaded the page once keeps the old JSON forever behind force-cache. Bump this line
     whenever a file is swapped. */
  var DATA_V = '12';
  /* the parts, the lesson sets and the grammar files change with the build, and they used to sit
     behind a pinned ?v=1, so a pupil who had loaded once never saw a new part or a merged
     glossary. Tie them to the build stamp instead: every new build fetches them once more. */
  var BUILD = ((document.querySelector('meta[name="fd-build"]') || {}).content) || '0';
  function get(f) {
    return fetch('/' + f + '?v=' + DATA_V, { cache: 'force-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  /* term is the outer grouping: both terms have a unit 200 (their novel), so the sort key
     alone would collide. Within a term, section_order wins where the file carries one. */
  function load(term) {
    if (DATA[term]) return Promise.resolve(DATA[term]);
    var p = term === 1
      ? Promise.all(T1.map(get)).then(function (list) {
          return list.filter(Boolean).sort(function (a, b) { return (+a.unit || 0) - (+b.unit || 0); });
        })
      : get(T2).then(function (j) {
          if (!j) return [];
          var order = (j.section_order || []).map(Number);
          var byUnit = {};
          (j.items || []).forEach(function (i) { (byUnit[+i.unit] = byUnit[+i.unit] || []).push(i); });
          var keys = order.filter(function (u) { return byUnit[u]; });
          Object.keys(byUnit).map(Number).forEach(function (u) {
            if (keys.indexOf(u) === -1) keys.push(u);   /* nothing vanishes if the order forgets it */
          });
          return keys.map(function (u) {
            return { term: 2, unit: u, unit_title: byUnit[u][0].unit_title || '', items: byUnit[u] };
          });
        });
    return p.then(function (u) { DATA[term] = u; return u; });
  }

  function unitLabel(u) {
    var n = +u.unit;
    if (n === 0) return 'Start Smart';
    if (n === 101) return 'مراجعة ١';
    if (n === 102) return 'مراجعة ٢';
    if (n === 103) return 'مراجعة ٣';
    if (n === 104) return 'مراجعة ٤';
    if (n === 200) return 'الرواية';
    return 'وحدة ' + ar(n);
  }
  /* the unit's printed English name, shown on its own line the way the prep grades show the
     unit banner - the chip stays as short as theirs */
  function unitName(u) {
    var n = +u.unit;
    if (n === 0) return 'Start Smart';
    if (n === 200) return 'The Novel';
    return u.unit_title || '';
  }

  var COLORS = ['purple', 'teal', 'orange', 'blue', 'pink', 'yellow'];

  /* the grade's own row of sections, drawn with the platform's .hub-subnav exactly as the prep
     grades draw it: same element, same classes, same place in the card. كتاب المعاصر is the book
     screen itself, so it is an ordinary link; the other three are routes this layer renders. */
  var SUBS = [['ministry', '#/sec3', 'كتاب الوزارة'],
    /* القواعد goes second in the row on purpose: the strip scrolls sideways at 390px and a pill
       parked at the far end is cut off, which is how the امتحان بوقت pill was lost before. */
    ['grammar', '/grammar-sec3.html', 'القواعد'],
    ['skills', '/wordskills-sec3.html', 'مهارات الكلمات'],
    /* until the book screen is actually drawn inside the app at #/sec3/book, this pill goes to
       the page that has the book on it: an empty room is worse for a pupil than a page he
       dislikes. It flips to '#/sec3/book' the moment the in-app screen draws the questions. */
    ['moasser', '#/sec3/book', 'كتاب المعاصر'],
    ['passages', '#/sec3/passages', 'قطع'],
    ['words', '#/sec3/words', 'كلمات'],
    ['games', '#/sec3/games', 'الألعاب'],
    /* the three-page run at the end of units 5 and 6 that the bank skips: a study page and two
       Review-through-the-Exam pages each. Rendered by /review.html from the scan's own JSON. */
    ['review', '/review.html', 'مراجعة الامتحان']];
  /* How Al-Moasser splits a unit into parts. Only Unit 1 has been mapped so far - Part One is
     Lessons 1-2 (pp. 28-40, vocabulary), Part Two is Lesson 3 (pp. 41-56, grammar only, no
     vocabulary tables), Part Three is Lessons 4-5 (pp. 57-67, vocabulary). A unit with no map
     here keeps the plain lesson tabs, so nothing is guessed for the units still being mapped. */
  var PARTS = {
    '1': [
      { n: 'الجزء الأول', lessons: [1, 2], pages: [28, 40], kind: 'words' },
      { n: 'الجزء الثاني', lessons: [3], pages: [41, 56], kind: 'grammar' },
      { n: 'الجزء الثالث', lessons: [4, 5], pages: [57, 67], kind: 'words' }
    ]
  };
  /* the rebuilt vocabulary, part by part, with the book's own sections in the book's own order.
     Loaded from /sec3-parts.json; a unit without an entry falls back to the lesson tabs. */
  /* One render at a time. Every draw takes a ticket; a draw that comes back from an await with
     an old ticket writes nothing, so a slower earlier render can never paint over the unit the
     pupil is looking at. */
  var DRAW = { seq: 0, unit: null };
  function ticket(u) { DRAW.seq++; DRAW.unit = u; return DRAW.seq; }
  function current(t) { return t === DRAW.seq; }
  var PARTDATA = null;
  function partsData() {
    if (PARTDATA) return PARTDATA;
    PARTDATA = fetch('/sec3-parts.json?v=' + BUILD, { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .catch(function () { return {}; });
    return PARTDATA;
  }
  /* The book's own first and last printed page for every vocabulary part, read from the part
     dividers and from the page before the next divider. The exercise file carries that table as
     `part_spans`, and the screens take their part range from there, so no screen can drift from
     the book. Part Two is the grammar part and takes its range from the grammar file. */
  var SPANS = null, SPANC = {};
  function spansData() {
    if (!SPANS) {
      SPANS = fetch('/elmoasser-vocab-exercises.json?v=' + BUILD, { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (D) {
          var m = {}, keys = { '1': 'one', '2': 'two', '3': 'three' };
          ((D && D.part_spans) || []).forEach(function (x) {
            var k = String(x.part || '').match(/^U(\d)P(\d)$/);
            if (!k || !keys[k[2]]) return;
            m[k[1]] = m[k[1]] || {};
            m[k[1]][keys[k[2]]] = [+x.first_printed_page, +x.last_printed_page];
          });
          SPANC = m;
          return m;
        })
        .catch(function () { return {}; });
    }
    return SPANS;
  }
  function spanOf(u, key, fb) {
    var s = SPANC[String(u)] && SPANC[String(u)][key];
    if (s && s.length === 2 && s[1] >= s[0]) return s;
    return fb;
  }
  function splitPos(w) {
    var m = /\s*\(([^)]*)\)\s*$/.exec(String(w || ''));
    if (!m) return { word: String(w || '').trim(), pos: '' };
    return { word: String(w || '').replace(/\([^)]*\)\s*$/, '').trim(), pos: '(' + m[1] + ')' };
  }
  var TERM_KEY = 'faslna-s3-term';

  function subKey() {
    var r = route();
    if (r[1] === 'book') return 'moasser';
    return (r[1] === 'passages' || r[1] === 'words' || r[1] === 'games') ? r[1] : 'ministry';
  }

  /* kept in step with the route on every pass; the anchors are the app's own subnav markup, so
     the styling, the sticky behaviour and the dark theme come from the app's stylesheet. */
  function syncSubnav(card) {
    if (!card) return null;
    var box = document.getElementById('fd-s3-subnav');
    if (!box) {
      box = el('div', 'hub-subnav');
      box.id = 'fd-s3-subnav';
      box.setAttribute('aria-label', 'أقسام ثالثة ثانوي');
      SUBS.forEach(function (s) {
        var a = document.createElement('a');
        a.href = s[1];
        a.textContent = s[2];
        a.setAttribute('data-k', s[0]);
        box.appendChild(a);
      });
    }
    /* it belongs directly above this grade's own section, exactly where the prep grades keep
       theirs; if the section is not drawn yet it goes straight under the grade strip and is
       moved again on the next pass. */
    var sec = document.getElementById('fd-sec3');
    var nav = card.querySelector('.hub-nav');
    if (sec && sec.parentNode === card) { if (box.nextSibling !== sec) card.insertBefore(box, sec); }
    else if (nav && nav.parentNode === card) { if (box.previousSibling !== nav) card.insertBefore(box, nav.nextSibling); }
    else if (!box.parentNode) card.insertBefore(box, card.firstChild);
    var want = subKey();
    [].slice.call(box.children).forEach(function (a) {
      var on = a.getAttribute('data-k') === want;
      a.className = on ? 'active' : '';
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    return box;
  }

  function savedTerm() {
    try { var t = +localStorage.getItem(TERM_KEY); return (t === 1 || t === 2) ? t : 1; } catch (e) { return 1; }
  }

  /* ---- كتاب المعاصر inside the app ------------------------------------------------
     The 3ث book used to open as its own page (/book.html?g=sec3), which is why it read as a
     link outside the product. Here it is drawn on #/sec3/book, inside the app's own chrome and
     under the same subnav as every other grade, from the same files that page reads:
     elmoasser-questions-sec3.json for the multiple-choice questions, elmoasser-typed-sec3.json
     for the written exercises. Nothing is graded against an answer the book did not print: a
     question is marked against its own key (the Al-Moasser answer), and a written exercise
     reveals the model answer the platform wrote, labelled as ours. */
  /* ---- ألعاب ثالثة ثانوي ---------------------------------------------------------------
     The same eleven games the other grades open, with 3ث's own words behind them: each tile is
     a plain link into the game with ?g=sec3, which is the same door أولى إعدادي uses. Nothing
     in a game is restyled or rebuilt here. */
  var S3_GAMES = [
    ['quiz', 'كويز سريع (زي كاهوت)'], ['memory', 'لعبة الذاكرة'], ['hangman', 'هانج مان'],
    ['word-sort', 'صنّف الكلمة'], ['match-pairs', 'وصل الكلمتين'], ['flying-words', 'بالونات الكلمات'],
    ['survival', 'نجاة الكلمات'], ['boss-battle', 'معركة الزعيم'], ['millionaire', 'من سيربح المليون'],
    ['race', 'سباق ٦٠ ثانية'], ['word-order', 'رتّب الجملة'], ['listen-type', 'اسمع واكتب'],
    ['letters', 'تحدي الحروف'], ['3d', 'غرفة الكلمات 3D'],
    ['skills', 'سبيلينج بي', '/games/skills/?g=sec3&m=bee'],
    ['skills', 'اختار المعنى', '/games/skills/?g=sec3&m=enar'],
    ['skills', 'مين التعريف ده؟', '/games/skills/?g=sec3&m=def'],
    ['skills', 'صح ولا غلط', '/games/skills/?g=sec3&m=tf'],
    ['skills', 'رتّب الحروف', '/games/skills/?g=sec3&m=scr'],
    ['skills', 'اكتب الكلمة', '/games/skills/?g=sec3&m=tr'],
    ['skills', 'الحروف الناقصة', '/games/skills/?g=sec3&m=miss'],
    /* the fifteenth game: the book's own reading passages, 28 of them long enough to run, as the
       interactive story. Nothing written for it - the lines are the passage's lines. */
    ['story', 'قصة تفاعلية']
  ];
  function gamesView(card) {
    var old = document.getElementById('fd-sec3');
    if (old && old.getAttribute('data-view') === 'games') return;
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var sec = el('section', 'fgroup');
    sec.id = 'fd-sec3';
    sec.setAttribute('data-view', 'games');
    sec.appendChild(el('div', 'fgroup-label', 'ثالثة ثانوي عام'));
    sec.appendChild(el('h2', 'fd-clay fd-clay--grade', 'الألعاب — ثالثة ثانوي عام'));
    var para = el('p', 'fpara', 'كل ألعاب المنصة بكلمات ثالثة ثانوي: ' + ar(S3_GAMES.length) + ' لعبة');
    sec.appendChild(para);
    var tiles = el('div', 'hub-tiles');
    S3_GAMES.forEach(function (g, i) {
      var a = document.createElement('a');
      a.className = 'hub-tile ' + ['hub-teal', 'hub-orange', 'hub-purple', 'hub-blue'][i % 4];
      a.href = g[2] || ('/games/' + g[0] + '/?g=sec3');
      var st = el('strong', null, g[1]);
      var sp = el('span', null, 'ثالثة ثانوي');
      a.appendChild(st); a.appendChild(sp);
      tiles.appendChild(a);
    });
    sec.appendChild(tiles);
    var nav = card.querySelector('.hub-nav');
    if (nav && nav.parentNode === card) card.insertBefore(sec, nav.nextSibling);
    else card.appendChild(sec);
    hideExtras(card, sec);
  }

  function bookView(card) {
    var old = document.getElementById('fd-sec3');
    if (old && old.getAttribute('data-view') === 'book') return;
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var sec = el('section', 'fgroup');
    sec.id = 'fd-sec3';
    sec.setAttribute('data-view', 'book');
    sec.appendChild(el('div', 'fgroup-label', 'ثالثة ثانوي عام'));
    sec.appendChild(el('h2', 'fd-clay fd-clay--grade', 'كتاب المعاصر — ثالثة ثانوي عام'));
    var nav = card.querySelector('.hub-nav');
    if (nav && nav.parentNode === card) card.insertBefore(sec, nav.nextSibling);
    else card.appendChild(sec);
    hideExtras(card, sec);

    var tabs = el('div', 'fd-s3-booktabs');
    var sum = el('div', 'fd-s3-bsummary');
    var units = el('div', 'fd-s3-bookunits');
    var pages = el('div', 'fd-s3-bookpages');
    var note = el('p', 'fpara', 'بنحمّل…');
    var body = el('div');
    [tabs, sum, units, pages, note, body].forEach(function (x) { sec.appendChild(x); });

    var DATA = { q: null, t: null }, CUR = 'q', PAGE = 'all', UNIT = 'all';
    function loadQ() {
      if (DATA.q) return Promise.resolve(DATA.q);
      return fetch('/elmoasser-questions-sec3.json?v=11', { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (d) { DATA.q = d || []; return DATA.q; });
    }
    function loadT() {
      if (DATA.t) return Promise.resolve(DATA.t);
      return fetch('/elmoasser-typed-sec3.json?v=6', { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (d) { DATA.t = d || []; return DATA.t; });
    }
    function tabBtn(k, label) {
      var b = el('button', 'hub-chip hub-purple', label);
      b.type = 'button';
      b.addEventListener('click', function () { CUR = k; PAGE = 'all'; draw(); });
      tabs.appendChild(b);
      return b;
    }
    tabBtn('q', 'أسئلة الاختيار');
    tabBtn('t', 'تمارين مكتوبة');
    var wa = document.createElement('a');
    wa.className = 'hub-chip hub-teal'; wa.href = '#/sec3/words'; wa.textContent = 'كلمات';
    tabs.appendChild(wa);
    var pa = document.createElement('a');
    pa.className = 'hub-chip hub-teal'; pa.href = '#/sec3/passages'; pa.textContent = 'قطع';
    tabs.appendChild(pa);

    function draw() {
      [].slice.call(tabs.children).forEach(function (c, i) { if (i < 2) c.className = 'hub-chip ' + ((i === 0 ? 'q' : 't') === CUR ? 'hub-blue is-on' : 'hub-purple'); });
      units.innerHTML = ''; pages.innerHTML = ''; body.innerHTML = ''; sum.innerHTML = ''; note.textContent = 'بنحمّل…';
      var loader = CUR === 'q' ? loadQ : loadT;
      loader().then(function (rows) {
        rows = (rows || []).filter(function (r) { return r && r.q; });
        /* the same numbers the standalone book page shows, in the platform's own digits: a
           summary line, then a chip per unit with its count, then the page chips */
        var byU = {}, uorder = [];
        rows.forEach(function (r) {
          var u = String(r.u == null ? '' : r.u);
          if (!byU[u]) { byU[u] = []; uorder.push(u); }
          byU[u].push(r);
        });
        uorder.sort(function (a, b) { return (+a || 999) - (+b || 999); });
        var secs = {};
        rows.forEach(function (r) { var k = String(r.section || '').trim(); if (k) secs[k] = 1; });
        var sumTxt = (CUR === 'q' ? 'أسئلة الاختيار: ' : 'تمارين مكتوبة: ') + ar(rows.length) +
          (CUR === 'q' ? ' عنصر' : ' تمرين') + ' · ' + ar(Object.keys(secs).length) + ' أقسام — ' +
          uorder.map(function (u) { return (u === '0' ? 'البداية' : 'وحدة ' + ar(u)) + ': ' + ar(byU[u].length); }).join(' · ');
        sum.dir = 'auto';
        sum.textContent = sumTxt;
        function uchp(label, val) {
          var b = el('button', 'hub-chip ' + (UNIT === val ? 'hub-blue is-on' : 'hub-green'), label);
          b.type = 'button';
          b.addEventListener('click', function () { UNIT = val; PAGE = 'all'; draw(); });
          units.appendChild(b);
        }
        uchp('الكل · ' + ar(rows.length), 'all');
        uorder.forEach(function (u) { uchp((u === '0' ? 'البداية' : 'وحدة ' + ar(u)) + ' · ' + ar(byU[u].length), u); });
        var pool = UNIT === 'all' ? rows : rows.filter(function (r) { return String(r.u == null ? '' : r.u) === UNIT; });
        var pgAll = pool.map(function (r) { return String(r.sb || ''); }).filter(Boolean);
        var uniq = pgAll.filter(function (v, i, a) { return a.indexOf(v) === i; })
          .sort(function (a, b) { return (+a || 0) - (+b || 0); });
        function pchip(label, val) {
          var b = el('button', 'hub-chip ' + (PAGE === val ? 'hub-blue is-on' : 'hub-yellow'), label);
          b.type = 'button';
          b.addEventListener('click', function () { PAGE = val; draw(); });
          pages.appendChild(b);
        }
        if (uniq.length) {
          pchip('كل الصفحات', 'all');
          uniq.slice(0, 40).forEach(function (n) { pchip('صفحة ' + ar(n), n); });
        }
        var list = PAGE === 'all' ? pool : pool.filter(function (r) { return String(r.sb || '') === PAGE; });
        note.textContent = ar(list.length) + (CUR === 'q' ? ' سؤال اختيار من متعدد' : ' تمرين مكتوب') +
          ' · من كتاب المعاصر' + (UNIT === 'all' ? '' : ' · وحدة ' + ar(UNIT)) + (PAGE === 'all' ? '' : ' · صفحة ' + ar(PAGE));
        list.slice(0, 400).forEach(function (r) { body.appendChild(CUR === 'q' ? qCard(r) : tCard(r)); });
      });
    }

    function qCard(r) {
      var wrap = el('div', 'fd-s3-bq');
      /* the page number is the card's label; the exercise title is printed once, inside the
         card face - it used to appear in both places and read as sloppy */
      var meta = el('div', 'fd-s3-bqmeta');
      meta.textContent = r.sb ? 'صفحة ' + ar(r.sb) : '';
      wrap.appendChild(meta);
      var q = el('div', 'hub-q');
      var line = el('div', 'hub-qline');
      var sm = document.createElement('small');
      sm.textContent = r.section || '';
      line.appendChild(sm);
      var stem = el('div', 'fd-s3-bstem');
      stem.dir = 'ltr';
      stem.textContent = String(r.q || '');
      line.appendChild(stem);
      q.appendChild(line);
      wrap.appendChild(q);
      var opts = el('div', 'hub-opts');
      (r.o || []).forEach(function (txt, i) {
        var b = el('button', 'hub-opt');
        b.type = 'button';
        /* the letter lives in the row's own disc (.fd-let), the same one the ministry screen
           uses - one letter, once, never a second copy beside the text */
        b.appendChild(el('span', 'fd-let', String.fromCharCode(65 + i)));
        var t = document.createElement('bdi');
        t.dir = 'ltr';
        t.className = 'fd-otext';
        t.textContent = String(txt);
        b.appendChild(t);
        b.addEventListener('click', function () {
          if (wrap.getAttribute('data-done')) return;
          wrap.setAttribute('data-done', '1');
          [].slice.call(opts.children).forEach(function (c, j) {
            if (j === +r.a) c.className = 'hub-opt is-right';
            else if (j === i) c.className = 'hub-opt is-wrong';
            c.disabled = true;
          });
          var fb = el('div', 'hub-fb ' + (i === +r.a ? 'ok' : 'no'));
          var strong = el('strong', null, i === +r.a ? 'برافو عليك!' : 'قريب! حاول تاني في السؤال الجاي');
          fb.appendChild(strong);
          var x = el('div', 'hub-fbx', (i === +r.a ? 'إجابة صح.' : 'الإجابة الصح: ' + iso(String.fromCharCode(97 + (+r.a)) + '. ' + ((r.o || [])[+r.a] || ''))));
          x.dir = 'auto';
          fb.appendChild(x);
          if (r.why) { var wy = el('div', 'fd-s3-why'); wy.dir = 'auto'; wy.innerHTML = whyHtml(r.why); fb.appendChild(wy); }
          wrap.appendChild(fb);
        });
        opts.appendChild(b);
      });
      wrap.appendChild(opts);
      return wrap;
    }

    function tCard(r) {
      var wrap = el('div', 'fd-s3-bq');
      var meta = el('div', 'fd-s3-bqmeta');
      meta.textContent = [r.section || '', r.sb ? 'صفحة ' + ar(r.sb) : ''].filter(Boolean).join(' · ');
      wrap.appendChild(meta);
      var q = el('div', 'hub-q');
      var line = el('div', 'hub-qline');
      var stem = el('div', 'fd-s3-bstem');
      stem.dir = 'ltr';
      stem.textContent = String(r.q || '');
      line.appendChild(stem);
      q.appendChild(line);
      wrap.appendChild(q);
      if (r.a) {
        var b = el('button', 'hub-listen fd-s3-reveal', 'شوف الإجابة');
        b.type = 'button';
        var out = el('div', 'hub-fb');
        out.style.display = 'none';
        var lab = el('strong', null, 'إجابة نموذجية من إعدادنا — الكتاب مابيعرضش إجابة للتمرين ده');
        out.appendChild(lab);
        var x = el('div', 'hub-fbx');
        x.dir = 'auto';
        x.textContent = String(r.a);
        out.appendChild(x);
        if (r.why) { var wy = el('div', 'fd-s3-why'); wy.dir = 'auto'; wy.textContent = String(r.why); out.appendChild(wy); }
        b.addEventListener('click', function () {
          var open = out.style.display === 'none';
          out.style.display = open ? '' : 'none';
          b.textContent = open ? 'إخفاء الإجابة' : 'شوف الإجابة';
        });
        wrap.appendChild(b);
        wrap.appendChild(out);
      }
      return wrap;
    }

    draw();
  }

  function whyHtml(s) {
    var out = '', i = 0, t = String(s == null ? '' : s);
    var re = /[A-Za-z][A-Za-z0-9'’.\-]*(?:[ \u00A0][A-Za-z0-9'’.\-]+)*/g, m;
    while ((m = re.exec(t))) {
      out += esc(t.slice(i, m.index));
      out += '<bdi dir="ltr">' + esc(m[0]) + '</bdi>';
      i = m.index + m[0].length;
    }
    return out + esc(t.slice(i));
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function build() {
    /* the components are 3ث's for now: on every other grade the app's own card is untouched,
       so nothing changes there until the same components are rolled out deliberately. */
    try { document.body.classList.toggle('fd-s3', isSec3()); } catch (e) {}
    var host = document.getElementById('root');
    if (!host) return;
    var card = host.querySelector('.fcard') || host;
    var want = subKey();
    var old = document.getElementById('fd-sec3');
    /* one view at a time: leaving وزارة for قطع redraws the section, and coming back redraws it
       again. The guard is on the view, not on the section, so the observer below cannot loop. */
    /* the book is the app's own screen, inside the app: on #/sec3/book the app draws it and
       this layer keeps its hands off, so the tab behaves exactly like the other grades' book
       tab instead of dropping the pupil onto a separate page. */
    if (route()[1] === 'games') {
      var cardG = host.querySelector('.fcard') || host;
      syncSubnav(cardG);
      gamesView(cardG);
      return;
    }
    if (route()[1] === 'book') {
      var card0 = host.querySelector('.fcard') || host;
      syncSubnav(card0);
      bookView(card0);
      return;
    }
    if (old && old.getAttribute('data-view') === want) return;
    if (old && old.parentNode) old.parentNode.removeChild(old);

    /* section.fgroup is the grade page's own body: the same container, label and clay heading
       the prep grades carry. */
    var sec = el('section', 'fgroup');
    sec.id = 'fd-sec3';
    sec.setAttribute('data-view', want);
    sec.appendChild(el('div', 'fgroup-label', 'ثالثة ثانوي عام'));
    var h2 = el('h2', 'fd-clay fd-clay--grade', 'كتاب الوزارة — ثالثة ثانوي عام');
    sec.appendChild(h2);

    function chipRow(label) {
      var d = el('div', 'hub-chips');
      d.setAttribute('role', 'group');
      d.setAttribute('aria-label', label);
      return d;
    }
    var tChips = chipRow('اختار الترم');
    var uChips = chipRow('اختار الوحدة');
    var para = el('p', 'fpara', 'بنحمّل…');
    var body = el('div');
    body.style.marginTop = '12px';
    [tChips, uChips, para, body].forEach(function (x) { sec.appendChild(x); });

    var nav = card.querySelector('.hub-nav');
    if (nav && nav.parentNode === card) card.insertBefore(sec, nav.nextSibling);
    else card.appendChild(sec);

    hideExtras(card, sec);
    if (want === 'passages' || want === 'words') { listView(want); return; }

    var state = { units: [] };

    function chip(txt, color) {
      var b = el('button', 'hub-chip hub-' + color, txt);
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      return b;
    }
    function on(b, yes) {
      b.classList.toggle('is-on', yes);
      b.setAttribute('aria-pressed', yes ? 'true' : 'false');
    }
    function lessonTitle(u, n) {
      var hit = (u.items || []).filter(function (i) { return +i.lesson === n; })[0];
      return (hit && hit.lesson_title) || '';
    }
    function lessonsOf(u) {
      return uniq((u.items || []).map(function (i) { return +i.lesson; })).sort(function (a, b) { return a - b; });
    }

    function drawTerm(term) {
      CUR.term = term;
      try { localStorage.setItem(TERM_KEY, String(term)); } catch (e) {}
      [].slice.call(tChips.children).forEach(function (c, i) { on(c, i === term - 1); });
      uChips.innerHTML = ''; body.innerHTML = '';
      para.textContent = 'Term ' + ar(term) + ' · بنحمّل…';
      load(term).then(function (units) {
        state.units = units;
        if (!units.length) { para.textContent = 'Term ' + ar(term) + ' · مفيش محتوى'; return; }
        var all = [];
        units.forEach(function (u) { (u.items || []).forEach(function (i) { all.push(i); }); });
        var withOpts = all.filter(function (i) { return i.options && i.options.length; }).length;
        var noAudio = all.filter(function (i) { return i.audio_required === true; }).length;
        /* the audio items whose answer the book's own listening script gives: the number he
           checks, so it sits on the page beside the others */
        var audAns = all.filter(function (i) {
          return i.audio_required === true && i.answer != null && i.answer !== '' && i.answer !== 'none' && i.answer_source !== 'none';
        }).length;
        h2.textContent = 'كتاب الوزارة — ثالثة ثانوي عام';
        state.counts = ar(all.length) + ' سؤالًا · ' + ar(withOpts) + ' اختيار من متعدد' +
          (noAudio ? ' · ' + ar(noAudio) + ' محتاجة التسجيل الصوتي' +
            (audAns ? ' (منهم ' + ar(audAns) + ' معاهم إجابة)' : '') : '');
        para.textContent = state.counts;
        units.forEach(function (u, i) {
          var b = chip(unitLabel(u), COLORS[i % COLORS.length]);
          b.addEventListener('click', function () { drawUnit(i); });
          uChips.appendChild(b);
        });
        drawUnit(0);
      });
    }

    function drawUnit(ui) {
      var u = state.units[ui];
      [].slice.call(uChips.children).forEach(function (c, j) { on(c, j === ui); });
      body.innerHTML = '';
      var nm = unitName(u);
      var items = u.items || [];
      var mcq = items.filter(function (i) { return i.options && i.options.length; }).length;
      var aud = items.filter(function (i) { return i.audio_required === true; }).length;
      var line = (nm ? nm + ' — ' : '') + ar(items.length) + ' سؤالًا' +
        (mcq ? ' · ' + ar(mcq) + ' اختيار من متعدد' : '') +
        (aud ? ' · ' + ar(aud) + ' محتاجة التسجيل الصوتي' : '');
      /* the term's own totals stay on the page: they are the numbers he checks */
      para.textContent = line + ' — Term ' + ar(CUR.term) + ': ' + (state.counts || '');
      lessonsOf(u).forEach(function (n, k) { body.appendChild(sheet(u, n, k)); });
    }

    /* one accordion per lesson, the same .hub-sheet the prep grades open onto their questions */
    function sheet(u, n, k) {
      var items = (u.items || []).filter(function (i) { return +i.lesson === n; });
      var wrap = el('div', 'hub-sheet hub-sec hub-' + COLORS[k % COLORS.length]);
      wrap.style.marginBottom = '10px';
      wrap.setAttribute('data-lesson', String(n));
      var btn = el('button', 'hub-sheet-btn');
      btn.type = 'button';
      btn.setAttribute('aria-expanded', 'false');
      btn.appendChild(el('span', 'hub-secnum', ar(n)));
      var mid = el('div');
      mid.style.cssText = 'flex:1 1 0%;min-width:0;text-align:start';
      var st = el('strong', null, lessonTitle(u, n) || ('درس ' + ar(n)));
      st.dir = 'auto';
      st.style.cssText = 'display:block;text-align:start;overflow-wrap:anywhere';
      var sm = el('small', null, 'أسئلة الوزارة — ' + ar(items.length) + ' سؤال');
      sm.dir = 'rtl';
      sm.style.cssText = 'display:block;margin-top:3px;opacity:.75;font-weight:400;text-align:right';
      mid.appendChild(st); mid.appendChild(sm);
      btn.appendChild(mid);
      var cnt = el('span', null, ar(items.length) + ' سؤال');
      cnt.style.cssText = 'white-space:nowrap;flex-shrink:0';
      btn.appendChild(cnt);
      var pm = el('span', null, '+');
      pm.setAttribute('aria-hidden', 'true');
      btn.appendChild(pm);
      var bd = el('div');
      bd.style.cssText = 'padding:0 12px 12px;display:none';
      items.forEach(function (it) { bd.appendChild(qcard(it)); });
      btn.addEventListener('click', function () {
        var open = bd.style.display === 'none';
        bd.style.display = open ? 'block' : 'none';
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        pm.textContent = open ? '−' : '+';
      });
      wrap.appendChild(btn); wrap.appendChild(bd);
      return wrap;
    }

    function note(txt) { return el('p', 'fpara', txt); }

    /* قطع and كلمات are the book's own files, drawn with the platform's own passage card and
       word card - the .pp-card the prep grades open their passages onto, and the .hub-cards grid
       they open their words onto - so the two tabs are the same components, not a lookalike.
       Nothing is marked and nothing is scored: this is reading material. */
    function listView(kind) {
      var isP = kind === 'passages';
      tChips.innerHTML = '';
      tChips.style.display = 'none';
      h2.textContent = (isP ? 'قطع' : 'كلمات') + ' — ثالثة ثانوي عام';
      para.textContent = 'بنحمّل…';
      var file = isP ? '/elmoasser-passages-sec3.json?v=9' : '/elmoasser-words-sec3.json?v=7';
      fetch(file, { cache: 'force-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (rows) {
        rows = (rows || []).filter(Boolean);
        if (!rows.length) { para.textContent = 'مفيش محتوى على الصفحة دي'; return; }
        var byUnit = {}, order = [];
        rows.forEach(function (r) {
          var u = +r.u;
          if (byUnit[u] === undefined) { byUnit[u] = []; order.push(u); }
          byUnit[u].push(r);
        });
        order.sort(function (a, b) { return a - b; });
        para.textContent = ar(rows.length) + (isP ? ' قطعة' : ' كلمة') + ' · ' + ar(order.length) + ' وحدات';
        order.forEach(function (u, i) {
          var b = chip('وحدة ' + ar(u), COLORS[i % COLORS.length]);
          b.addEventListener('click', function () { drawGroup(u); });
          uChips.appendChild(b);
        });

        /* ---- the book's own five lessons per unit -------------------------------------------
           The ministry book files each unit into five lessons: 1, 2 and 4 carry vocabulary,
           3 carries the grammar box (Language in Context), 5 carries the writing task. The word
           rows under a lesson are Al-Moasser's own rows for that lesson - its Arabic, its
           section and its page - so nothing is invented and nothing is lost. */
        var LESSF = null, GRAMF = null;
        function lessonData() {
          if (!LESSF) LESSF = fetch('/sec3-term1-lessons.json?v=' + BUILD, { cache: 'force-cache' })
            .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
          return LESSF;
        }
        function grammarData() {
          if (!GRAMF) GRAMF = fetch('/elmoasser-grammar-sec3.json?v=' + BUILD, { cache: 'force-cache' })
            .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
          return GRAMF;
        }
        function rowOf(x) {
          var a = x && x.almoasser || null;
          return { word: x && x.word || '', pos: (a && a.pos) || '',
            ar: (a && a.ar) || '', section: (a && a.section) || 'كلمات الدرس',
            sb: (a && a.page) || '' };
        }
        function drawWordsUnit(u) {
          var T = ticket(u);
          [].slice.call(uChips.children).forEach(function (c, j) { on(c, order[j] === u); });
          body.innerHTML = '';
          var box = el('div', 'fd-s3-lessons');
          var pane = el('div');
          body.appendChild(box); body.appendChild(pane);
          lessonData().then(function (d) {
            if (!current(T)) return;
            var unit = d && d.units && d.units[String(u)];
            var lessons = (unit && unit.lessons) || [];
            if (!lessons.length) { pane.appendChild(el('p', 'fpara', 'الوحدة دي لسه مش متاحة')); return; }
            if (unit.title) { var ti = el('div', 'fd-s3-unit-title', unit.title); ti.dir = 'ltr'; pane.appendChild(ti); }
            /* the book's own three parts for every unit, read from the part data itself:
               Part One is Lessons 1-2, Part Two is Lesson 3 (the divider prints LESSON 3),
               Part Three is Lessons 4-5. A unit with no part data keeps the plain lesson tabs. */
            Promise.all([partsData(), spansData(), grammarData()]).then(function (R) {
              if (!current(T)) return;
              var D = R[0], GR = R[2];
              var U = D && D[String(u)];
              var MAP = partsOf(U) || PARTS[String(u)];
              if (MAP) {
                MAP.forEach(function (P, i) { if (!P.key) P.key = ['one', 'two', 'three'][i]; P.u = u; });
                var GU = GR && GR.units && (GR.units[String(u)] || GR.units[u]);
                if (GU && !MAP.some(function (P) { return P.key === 'two'; })) {
                  var gp = String(GU.printed_pages || '').split('-');
                  var gs = gp.length === 2 ? [parseInt(gp[0], 10), parseInt(gp[1], 10)] : null;
                  if (gs && gs[0]) {
                    var at = -1;
                    MAP.forEach(function (P, i) { if (P.key === 'three') at = i; });
                    MAP.splice(at < 0 ? MAP.length : at, 0, { n: 'الجزء الثاني', lessons: [3], pages: gs, key: 'two', kind: 'grammar', data: null, u: u });
                  }
                }
                /* the Al-Moasser vocabulary exercises for this unit, before the word tables:
                   every answer in them is ours (the book prints no key), and each item says so
                   when it reveals, after the pupil has picked */
                var exBtn = chip('تمارين الكلمات', COLORS[3]);
                exBtn.addEventListener('click', function () { drawVocabEx(u); });
                box.appendChild(exBtn);
                MAP.forEach(function (P, i) {
                  var sp = spanOf(u, P.key, P.pages);
                  var lbl = P.n + ' · ' + (P.lessons.length > 1 ? 'دروس ' + rng(P.lessons[0], P.lessons[P.lessons.length - 1]) : 'درس ' + ar(P.lessons[0])) +
                    ' · ص ';
                  /* the range gets its own span: the chip's own text is small, and the range is
                     the one thing that tells a pupil where he is in the book */
                  var b = chip(lbl, COLORS[i % COLORS.length]);
                  b.appendChild(el('span', 'fd-s3-chip-pg', rng(sp[0], sp[1])));
                  b.dataset.key = P.key || '';
                  b.dataset.unit = String(u);
                  b.addEventListener('click', function () { drawPart(P, i); });
                  box.appendChild(b);
                });
                drawPart(MAP[0], 0);
                paintCheck(u, MAP[0] && MAP[0].key, pane);
                return;
              }
              plainLessons();
            });

            function partsOf(U) {
              if (!U) return null;
              var names = { one: 'الجزء الأول', two: 'الجزء الثاني', three: 'الجزء الثالث' };
              var les = { one: [1, 2], two: [3], three: [4, 5] };
              var out = [];
              ['one', 'two', 'three'].forEach(function (k) {
                var P = U[k];
                if (!P) return;
                out.push({ n: names[k], key: k, lessons: les[k], pages: P.pages || [0, 0],
                  kind: k === 'two' ? 'grammar' : 'words', data: P });
              });
              return out.length ? out : null;
            }

            function plainLessons() {
            lessons.forEach(function (L) {
              var b = chip('الدرس ' + ar(L.n), COLORS[(L.n - 1) % COLORS.length]);
              b.addEventListener('click', function () { drawLesson(L.n); });
              box.appendChild(b);
            });
            var lastWordLesson = lessons.filter(function (x) { return x.n !== 3 && x.n !== 5; })
              .map(function (x) { return x.n; }).pop() || 4;
            drawLesson(lessons[0].n);
            }

            function drawLesson(n) {
              [].slice.call(box.children).forEach(function (c, i) { on(c, lessons[i].n === n); });
              [].slice.call(pane.querySelectorAll('.fd-s3-lbody')).forEach(function (x) { x.parentNode.removeChild(x); });
              var host = el('div', 'fd-s3-lbody');
              pane.appendChild(host);
              var L = lessons.filter(function (x) { return x.n === n; })[0];
              if (!L) return;
              var head = el('div', 'fd-s3-lesson');
              head.dir = 'rtl';
              head.appendChild(el('strong', null, 'الدرس ' + ar(L.n) + (L.title ? ' · ' + L.title : '')));
              if (L.pages && L.pages.length) {
                head.appendChild(el('span', 'fd-s3-lesson-pg', 'صفحة ' + rng(L.pages[0], L.pages[L.pages.length - 1])));
              }
              host.appendChild(head);
              paintCheck(P.u, P.key, host);
              if (n === 3) { drawGrammar(host, u, L); return; }
              if (n === 5) { drawWriting(host, L); return; }
              drawLessonWords(host, u, L, n === lastWordLesson);
            }

            /* ---- the vocabulary exercises ------------------------------------------------
               The book prints no answer key for these, so every answer here is ours and each
               item carries that note on its reveal. Nothing is marked before the pupil picks:
               the reveal is the click, not a button beside the question. */
            var VEXF = null;
            function vocabExData() {
              if (!VEXF) VEXF = fetch('/elmoasser-vocab-exercises.json?v=1', { cache: 'force-cache' })
                .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
              return VEXF;
            }
            function drawVocabEx(u) {
              [].slice.call(box.children).forEach(function (c, i) { on(c, c.textContent.indexOf('تمارين') > -1); });
              [].slice.call(pane.querySelectorAll('.fd-s3-lbody')).forEach(function (x) { x.parentNode.removeChild(x); });
              var host = el('div', 'fd-s3-lbody');
              pane.appendChild(host);
              var head = el('div', 'fd-s3-lesson');
              head.dir = 'rtl';
              head.appendChild(el('strong', null, 'تمارين كلمات الوحدة ' + ar(u)));
              host.appendChild(head);
              var noteP = el('p', 'fpara fd-s3-exnote-top', 'الكتاب مابيطبعش مفتاح لتمارين الكلمات دي. كل الإجابات اللي تحت إجاباتنا، وكل سؤال بيقول كده وقت ما تختار.');
              noteP.dir = 'auto';
              host.appendChild(noteP);
              vocabExData().then(function (D) {
                if (!D || !D.parts) { host.appendChild(el('p', 'fpara', 'التمارين مش متاحة دلوقتي')); return; }
                var mine = D.parts.filter(function (x) { return +x.unit === +u; });
                if (!mine.length) { host.appendChild(el('p', 'fpara', 'مفيش تمارين للوحدة دي')); return; }
                var note = D.answer_note_ar || 'إجابة من إعدادنا، الكتاب مابيعرضش مفتاح';
                mine.forEach(function (P) {
                  var ph = el('div', 'hub-h', String(P.part || '') + (P.printed_pages ? ' · ص ' + rng(P.printed_pages) : ''));
                  ph.dir = 'auto';
                  host.appendChild(ph);
                  (P.sets || []).forEach(function (S) {
                    var sh = el('div', 'fd-s3-set');
                    var st = el('strong', null, String(S.title || ''));
                    st.dir = 'ltr';
                    sh.appendChild(st);
                    if (S.instruction) { var ins = el('div', 'fd-s3-setins', String(S.instruction)); ins.dir = 'ltr'; sh.appendChild(ins); }
                    if (S.printed_page) sh.appendChild(el('span', 'fd-s3-setpg', 'صفحة ' + ar(S.printed_page)));
                    host.appendChild(sh);
                    (S.items || []).forEach(function (it) {
                      var row = el('div', 'fd-s3-exrow');
                      var stem = el('div', 'fd-s3-exstem', String(it.n || '') + '. ' + String(it.stem || ''));
                      stem.dir = 'ltr';
                      row.appendChild(stem);
                      var opts = el('div', 'fd-s3-opts');
                      opts.dir = 'ltr';   /* a, b, c, d read in the book's order, not mirrored */
                      ['a', 'b', 'c', 'd'].forEach(function (k) {
                        var v = it.options && it.options[k];
                        if (v == null || v === '') return;
                        var b = el('button', 'fd-s3-opt', k + '. ' + String(v));
                        b.type = 'button'; b.dir = 'ltr'; b.dataset.k = k;
                        b.addEventListener('click', function () {
                          if (row.dataset.done) return;
                          row.dataset.done = '1';
                          [].slice.call(opts.children).forEach(function (o) {
                            o.disabled = true;
                            if (o.dataset.k === it.answer) o.classList.add('ok');
                          });
                          if (k !== it.answer) b.classList.add('no');
                          var fb = el('div', 'fd-s3-exfb ' + (k === it.answer ? 'ok' : 'no'));
                          fb.appendChild(el('strong', null, k === it.answer ? 'صح' :
                            'الإجابة الصح: ' + it.answer + '. ' + String((it.options || {})[it.answer] || '')));
                          if (it.reason) { var why = el('div', 'fd-s3-exwhy', String(it.reason)); why.dir = 'ltr'; fb.appendChild(why); }
                          var nt = el('div', 'fd-s3-exnote', String(it.answer_note_ar || note));
                          nt.dir = 'rtl';
                          fb.appendChild(nt);
                          row.appendChild(fb);
                        });
                        opts.appendChild(b);
                      });
                      row.appendChild(opts);
                      host.appendChild(row);
                    });
                  });
                });
              });
            }

            /* Paint-time check. The selected unit, the part chip row and the part header have to
               agree on the same unit and the same pages; when they do not, the screen says so on
               window.__fdPaint rather than quietly showing one unit's words under another
               unit's heading. */
            function paintCheck(u, key, pane) {
              var probs = [];
              [].slice.call(box.children).forEach(function (c) {
                if (!c.dataset || c.dataset.key == null) return;
                if (c.dataset.unit && String(c.dataset.unit) !== String(u)) probs.push('chip ' + c.dataset.key + ' belongs to unit ' + c.dataset.unit);
                var w = spanOf(u, c.dataset.key, null);
                var n = nums(c.textContent);
                if (w && n.length >= 2 && (n[n.length - 2] !== w[0] || n[n.length - 1] !== w[1])) {
                  probs.push('chip ' + c.dataset.key + ' shows ' + n[n.length - 2] + '-' + n[n.length - 1] + ' want ' + w[0] + '-' + w[1]);
                }
              });
              if (pane) {
                var pg = pane.querySelector('.fd-s3-lesson-pg');
                var want = spanOf(u, key, null);
                if (pg && want) {
                  var n2 = nums(pg.textContent);
                  if (n2.length >= 2 && (n2[0] !== want[0] || n2[1] !== want[1])) probs.push('part header shows ' + n2[0] + '-' + n2[1] + ' want ' + want[0] + '-' + want[1]);
                }
                var sec = pane.querySelector('.fd-s3-secp');
                if (sec && want) {
                  var n3 = nums(sec.textContent);
                  if (n3.length && (n3[0] < want[0] || n3[0] > want[1])) probs.push('first section page ' + n3[0] + ' outside ' + want[0] + '-' + want[1]);
                }
              }
              window.__fdPaint = { unit: String(u), key: key, ok: probs.length === 0, problems: probs };
              return probs;
            }

            function drawPart(P, idx) {
              /* a part can only paint under the unit that is selected right now */
              if (P && P.u != null && String(P.u) !== String(DRAW.unit)) return;
              var T = DRAW.seq;
              [].slice.call(box.children).forEach(function (c, i) { on(c, i === idx); });
              [].slice.call(pane.querySelectorAll('.fd-s3-lbody')).forEach(function (x) { x.parentNode.removeChild(x); });
              var host = el('div', 'fd-s3-lbody');
              pane.appendChild(host);
              var head = el('div', 'fd-s3-lesson');
              head.dir = 'rtl';
              head.appendChild(el('strong', null, P.n + ' · ' +
                (P.lessons.length > 1 ? 'دروس ' + rng(P.lessons[0], P.lessons[P.lessons.length - 1]) : 'درس ' + ar(P.lessons[0]))));
              var sp2 = spanOf(P.u, P.key, P.pages);
              head.appendChild(el('span', 'fd-s3-lesson-pg', 'ص ' + rng(sp2[0], sp2[1])));
              host.appendChild(head);
              /* Part Two is grammar-led, but the book still opens it with a listening text and
                 its glossary, so its own tables are drawn first and the rule boxes follow. */
              var grammarAfter = P.kind === 'grammar';
              if (P.data && P.data.sections && P.data.sections.length) {
                /* the rebuilt part: the book's sections in the book's order, each with its own
                   printed page and its own rows */
                P.data.sections.forEach(function (S) {
                  /* the book groups its sections I, II, III, IV with numbered tables under each;
                     the group is kept in the file but a pupil reads the table's own name, not
                     «II 1 Definitions» in front of him */
                  var hd = el('div', 'hub-h', String(S.section || '')
                    .replace(/^\s*(?:[IVX]+\s+)?\d+\s+/, '')
                    .replace(/^\s*[IVX]+\s+/, ''));
                  hd.dir = 'auto';
                  hd.appendChild(el('span', 'fd-s3-secn', secCount(S.entries.length, 'كلمة')));
                  host.appendChild(hd);
                  if (S.page) host.appendChild(el('div', 'fd-s3-secp', 'صفحة ' + rng(S.page, S.page2 || S.page)));
                  var grid = el('div', 'hub-cards');
                  var secName = String(S.section || '');
                  var mark = /antonym/i.test(secName) ? '≠' : (/synonym/i.test(secName) ? '≈' : '');
                  S.entries.forEach(function (e) {
                    var sp = splitPos(e[0]);
                    grid.appendChild(wordCard({ word: sp.word, pos: sp.pos, ar: e[1] || '', def: e[2] || '',
                      alts: mark ? (e[3] || '') : '', altsMark: mark, altsAr: mark ? (e[4] || '') : '',
                      sb: S.page || '' }, 'all'));
                  });
                  host.appendChild(grid);
                });
                if (grammarAfter) drawGrammar(host, u, lessons.filter(function (x) { return P.lessons.indexOf(x.n) > -1; })[0] || {}, T);
                return;
              }
              if (grammarAfter) { drawGrammar(host, u, lessons.filter(function (x) { return P.lessons.indexOf(x.n) > -1; })[0] || {}, T); return; }
              var rows = [], seen = {};
              lessons.filter(function (x) { return P.lessons.indexOf(x.n) > -1; }).forEach(function (L) {
                (L.lesson_words || []).forEach(function (w) {
                  var r = rowOf(w);
                  if (!r.word) return;
                  var k = r.word.toLowerCase();
                  if (seen[k]) return;
                  seen[k] = 1; rows.push(r);
                });
              });
              var bySec = {}, sorder = [];
              rows.forEach(function (r) {
                var k = String(r.section || '');
                if (!bySec[k]) { bySec[k] = []; sorder.push(k); }
                bySec[k].push(r);
              });
              sorder.forEach(function (k) {
                var hd = el('div', 'hub-h', String(k).replace(/^\s*\d+\s+/, ''));
                hd.dir = 'auto';
                hd.appendChild(el('span', 'fd-s3-secn', secCount(bySec[k].length, 'كلمة')));
                host.appendChild(hd);
                var grid = el('div', 'hub-cards');
                bySec[k].forEach(function (r) { grid.appendChild(wordCard(r, 'all')); });
                host.appendChild(grid);
              });
              if (!rows.length) host.appendChild(el('div', 'hub-h', 'الجزء ده مفيهوش كلمات مطبوعة'));
            }

            function drawLessonWords(host, u, L, withLeftovers) {
              var rows = (L.lesson_words || []).map(rowOf).filter(function (r) { return r.word; });
              if (withLeftovers) {
                var known = {};
                lessons.forEach(function (x) { (x.lesson_words || []).forEach(function (y) { known[String(y.word || '').toLowerCase()] = 1; }); });
                var left = byUnit[u].filter(function (r) { return !known[String(r.word || '').toLowerCase()]; })
                  .map(function (r) { return { word: r.word, pos: r.pos || '', ar: r.ar || '', section: 'بقية كلمات الوحدة', sb: r.sb || '' }; });
                rows = rows.concat(left);
              }
              if (!rows.length) {
                var none = el('div', 'hub-h', 'الدرس ده مفيهوش كلمات مطبوعة');
                none.dir = 'auto';
                host.appendChild(none);
                return;
              }
              var bySec = {}, sorder = [];
              rows.forEach(function (r) {
                var k = String(r.section || '');
                if (!bySec[k]) { bySec[k] = []; sorder.push(k); }
                bySec[k].push(r);
              });
              sorder.forEach(function (k) {
                var hd = el('div', 'hub-h', String(k).replace(/^\s*\d+\s+/, ''));
                hd.dir = 'auto';
                hd.appendChild(el('span', 'fd-s3-secn', secCount(bySec[k].length, 'كلمة')));
                host.appendChild(hd);
                var grid = el('div', 'hub-cards');
                bySec[k].forEach(function (r) { grid.appendChild(wordCard(r, 'all')); });
                host.appendChild(grid);
              });
            }

            function drawGrammar(host, u, L, T) {
              grammarData().then(function (g) {
                if (T != null && !current(T)) return;
                var U = g && g.units && (g.units[String(u)] || g.units[u]);
                if (!U) { host.appendChild(el('p', 'fpara', 'قواعد الوحدة دي لسه مش متاحة')); return; }
                var workedNote = g.answer_note_ar || 'إجابة من إعدادنا، الكتاب مابيعرضش مفتاح';
                var printedNote = g.printed_note_ar || 'إجابة مطبوعة في الكتاب';
                var C = U.counts || {};
                var head = el('div', 'fd-s3-lesson');
                head.dir = 'rtl';
                head.appendChild(el('strong', null, 'القواعد · ' + String(U.unit_title || '')));
                if (U.printed_pages) head.appendChild(el('span', 'fd-s3-lesson-pg', 'صفحة ' + rng(U.printed_pages)));
                host.appendChild(head);
                /* how much of this unit's key the book itself prints - the pupil is told up front,
                   not left to guess which answers are the book's and which are ours */
                var line = el('p', 'fpara fd-s3-note');
                line.dir = 'rtl';
                line.textContent = ar(C.items_graded || 0) + ' سؤال · ' + ar(C.items_printed_answer || 0) +
                  ' إجابة مطبوعة في الكتاب · ' + ar(C.items_worked_answer || 0) + ' إجابة من إعدادنا';
                host.appendChild(line);
                if (U.sb_pages) {
                  var sb = el('div', 'fd-s3-secp', 'كتاب الطالب ' + rng(U.sb_pages));
                  sb.dir = 'rtl';
                  host.appendChild(sb);
                }
                /* the book's own grammar, section by section, each with the page it is printed on */
                (U.explanation || []).forEach(function (E) {
                  var box = el('div', 'fd-s3-rule');
                  var h = el('strong', 'fd-s3-rule-h', 'القاعدة · ' + String(E.heading || ''));
                  h.dir = 'auto';
                  box.appendChild(h);
                  if (E.printed_page) box.appendChild(el('span', 'fd-s3-rule-pg', 'صفحة ' + ar(E.printed_page) + (E.sb ? ' · كتاب الطالب ' + ar(E.sb) : '')));
                  var body = el('div', 'fd-s3-rule-body');
                  (E.blocks || []).forEach(function (B) {
                    if (B.label) { var lab = el('p', 'fd-s3-rule-l', String(B.label)); lab.dir = 'auto'; body.appendChild(lab); }
                    if (B.rule_ar) { var ra = el('p', null, String(B.rule_ar)); ra.dir = 'rtl'; body.appendChild(ra); }
                    if (B.rule_en) { var re = el('p', 'fd-s3-rule-en', String(B.rule_en)); re.dir = 'ltr'; body.appendChild(re); }
                    (B.examples || []).forEach(function (x) { var ex = el('p', 'fd-s3-rule-ex', '• ' + String(x)); ex.dir = 'ltr'; body.appendChild(ex); });
                  });
                  box.appendChild(body);
                  host.appendChild(box);
                });
                /* the book's own exercise sets, item by item */
                (U.exercises || []).forEach(function (S) {
                  var sh = el('div', 'fd-s3-set');
                  var st = el('strong', null, String(S.title || ''));
                  st.dir = 'ltr';
                  sh.appendChild(st);
                  if (S.instruction) { var ins = el('div', 'fd-s3-setins', String(S.instruction)); ins.dir = 'ltr'; sh.appendChild(ins); }
                  if (S.printed_page) sh.appendChild(el('span', 'fd-s3-setpg', 'صفحة ' + rng(S.printed_page)));
                  host.appendChild(sh);
                  var items = S.items || [];
                  var groups = [];
                  if (S.blocks && S.blocks.length) {
                    /* a set the book splits into labelled blocks keeps its blocks, in its order */
                    var used = {};
                    S.blocks.forEach(function (B) {
                      var m = nums(B.items);
                      var lo = m.length ? m[0] : -1, hi = m.length > 1 ? m[1] : lo;
                      var arr = items.filter(function (it) { var n = +it.n; if (n >= lo && n <= hi) { used[n] = 1; return true; } return false; });
                      groups.push({ label: String(B.label || '') + (B.printed_page ? ' · ص ' + rng(B.printed_page) : ''), items: arr });
                    });
                    var rest = items.filter(function (it) { return !used[+it.n]; });
                    if (rest.length) groups.push({ label: '', items: rest });
                  } else if (items.some(function (it) { return it.block; })) {
                    var ord = [], map = {};
                    items.forEach(function (it) { var k = String(it.block || ''); if (!map[k]) { map[k] = []; ord.push(k); } map[k].push(it); });
                    ord.forEach(function (k) { groups.push({ label: k, items: map[k] }); });
                  } else {
                    groups.push({ label: '', items: items });
                  }
                  groups.forEach(function (G) {
                    if (G.label) { var gh = el('div', 'hub-h', G.label); gh.dir = 'auto'; host.appendChild(gh); }
                    G.items.forEach(function (it) { host.appendChild(grammarRow(it, S, workedNote, printedNote)); });
                  });
                });
              });
            }

            /* One grammar item: the book's stem and its four options in the book's order, then -
               after the pupil picks - the answer, its reason, and whose answer it is. The book
               prints a key for 109 of the 636 items; the other 527 are ours, and every marked
               item says which, on the reveal itself. */
            function grammarRow(it, S, workedNote, printedNote) {
              var row = el('div', 'fd-s3-exrow');
              var stem = el('div', 'fd-s3-exstem', String(it.n || '') + '. ' + String(it.stem || ''));
              stem.dir = 'ltr';
              row.appendChild(stem);
              var opts = el('div', 'fd-s3-opts');
              opts.dir = 'ltr';
              ['a', 'b', 'c', 'd'].forEach(function (k) {
                var v = it.options && it.options[k];
                if (v == null || v === '') return;
                var b = el('button', 'fd-s3-opt', k + '. ' + String(v));
                b.type = 'button'; b.dir = 'ltr'; b.dataset.k = k;
                b.addEventListener('click', function () {
                  if (row.dataset.done) return;
                  row.dataset.done = '1';
                  [].slice.call(opts.children).forEach(function (o) {
                    o.disabled = true;
                    if (o.dataset.k === it.answer) o.classList.add('ok');
                  });
                  if (k !== it.answer) b.classList.add('no');
                  var fb = el('div', 'fd-s3-exfb ' + (k === it.answer ? 'ok' : 'no'));
                  fb.appendChild(el('strong', null, k === it.answer ? 'صح' :
                    'الإجابة الصح: ' + it.answer + '. ' + String((it.options || {})[it.answer] || '')));
                  if (it.explanation_ar) {
                    var why = el('div', 'fd-s3-exwhy', String(it.explanation_ar));
                    why.dir = 'rtl';
                    fb.appendChild(why);
                  }
                  if (it.book_answer && it.book_answer !== it.answer) {
                    var bk = el('div', 'fd-s3-exwhy', 'الكتاب بيطبع: ' + it.book_answer + '. ' +
                      String((it.options || {})[it.book_answer] || '') + ' - والصواب ' + it.answer + '.');
                    bk.dir = 'auto';
                    fb.appendChild(bk);
                  }
                  var src = el('div', 'fd-s3-exnote', it.answer_source === 'printed'
                    ? printedNote + (S && S.printed_page ? ' · صفحة ' + rng(S.printed_page) : '')
                    : workedNote);
                  src.dir = 'rtl';
                  fb.appendChild(src);
                  if (it.note) {
                    var nt = el('div', 'fd-s3-exnote', String(it.note));
                    nt.dir = 'ltr';
                    fb.appendChild(nt);
                  }
                  row.appendChild(fb);
                });
                opts.appendChild(b);
              });
              row.appendChild(opts);
              return row;
            }

            function drawWriting(host, L) {
              var box = el('div', 'fd-s3-rule');
              box.appendChild(el('strong', 'fd-s3-rule-h', 'الكتابة · ' + (L.title || '')));
              if (L.pages && L.pages.length) box.appendChild(el('span', 'fd-s3-rule-pg', 'صفحة ' + rng(L.pages[0], L.pages[L.pages.length - 1])));
              var b2 = el('div', 'fd-s3-rule-body');
              b2.dir = 'auto';
              b2.appendChild(el('p', null, 'مهمة الكتابة مطبوعة في الكتاب على الصفحة دي، والكتاب مابيعرضش نموذج إجابة ليها. اكتب في الكشكول وبعته للمدرس.'));
              box.appendChild(b2);
              host.appendChild(box);
            }
          });
        }

        function drawGroup(u, page) {
          if (!isP) { drawWordsUnit(u); return; }
          page = page || 'all';
          [].slice.call(uChips.children).forEach(function (c, j) { on(c, order[j] === u); });
          body.innerHTML = '';
          /* the book prints each unit's vocabulary as a table on a printed page, and a word can
             appear on more than one of them. The page row lets a pupil open the table for one
             page and read it as the book prints it, in the book's order. It is drawn only when
             the data carries page numbers, so nothing looks broken before they land. */
          if (!isP) {
            var seenPage = {}, pages = [];
            byUnit[u].forEach(function (r) {
              (r.pages || []).forEach(function (x) {
                var n = +x;
                if (n && !seenPage[n]) { seenPage[n] = 1; pages.push(n); }
              });
            });
            pages.sort(function (a, b) { return a - b; });
            if (pages.length) {
              var pr = chipRow('صفحة الكتاب');
              pr.className += ' fd-sec3-pages';
              var allChip = chip('كل الصفحات', '#e9eefb');
              allChip.addEventListener('click', function () { drawGroup(u, 'all'); });
              on(allChip, page === 'all');
              pr.appendChild(allChip);
              pages.forEach(function (n) {
                var pc = chip('صفحة ' + ar(n), '#eef7f0');
                pc.addEventListener('click', function () { drawGroup(u, n); });
                on(pc, +page === n);
                pr.appendChild(pc);
              });
              body.appendChild(pr);
            }
          }
          var rowsU = byUnit[u].filter(function (r) {
            if (page === 'all') return true;
            return (r.pages || []).map(Number).indexOf(+page) > -1;
          });
          if (!rowsU.length) {
            var none = el('div', 'hub-h', 'مفيش كلمات على الصفحة دي');
            none.dir = 'auto';
            body.appendChild(none);
            return;
          }
          /* the book prints a unit lesson by lesson, and inside a lesson its own named tables:
             Key Vocabulary, Accumulative Vocabulary, Synonyms, Antonyms, Derivatives,
             Collocations, Verb + Prepositions, Clear the confusion, Definitions, Idioms. The
             data carries all of it - the lesson in `l`, the table in `section` - so the screen
             shows the book's own shape instead of one flat grid. */
          function secName(k) {
            return String(k || '').replace(/^\s*\d+\s+/, '').trim();
          }
          function lessonKey(r) { return String(r.l == null ? '' : r.l).trim(); }
          var byLes = {}, lorder = [];
          rowsU.forEach(function (r) {
            var k = lessonKey(r);
            if (!byLes[k]) { byLes[k] = []; lorder.push(k); }
            byLes[k].push(r);
          });
          lorder.sort(function (a, b) {
            var x = parseInt(String(a).replace(/\D.*$/, ''), 10), y = parseInt(String(b).replace(/\D.*$/, ''), 10);
            if (isNaN(x)) x = 999; if (isNaN(y)) y = 999;
            return x - y || String(a).localeCompare(String(b));
          });
          lorder.forEach(function (lk) {
            var rowsL = byLes[lk];
            if (lk && lorder.length > 1) {
              var lh = el('div', 'fd-s3-lesson');
              lh.dir = 'rtl';
              var lg = el('strong', null, 'الدرس ' + rng(lk));
              lh.appendChild(lg);
              var pg = rowsL.map(function (r) { return r.sb; }).filter(Boolean)[0];
              if (pg) lh.appendChild(el('span', 'fd-s3-lesson-pg', 'صفحة ' + ar(pg)));
              body.appendChild(lh);
            }
            var bySec = {}, sorder = [];
            rowsL.forEach(function (r) {
              var k = String(r.section || '');
              if (!bySec[k]) { bySec[k] = []; sorder.push(k); }
              bySec[k].push(r);
            });
            sorder.forEach(function (k) {
              var hd = el('div', 'hub-h', secName(k));
              hd.dir = 'auto';
              if (bySec[k].length) hd.appendChild(el('span', 'fd-s3-secn', secCount(bySec[k].length, 'كلمة')));
              body.appendChild(hd);
              if (isP) {
                bySec[k].forEach(function (r) { body.appendChild(passCard(r)); });
              } else {
                var grid = el('div', 'hub-cards');
                bySec[k].forEach(function (r) { grid.appendChild(wordCard(r, page)); });
                body.appendChild(grid);
              }
            });
          });
        }
        if (isP) wordsPromise().then(function () { drawGroup(order[0]); passageAudio(); });
        else { drawGroup(order[0]); wordAudio(); }
      }).catch(function (e) { window.__fdErr = String(e && (e.stack || e.message) || e); para.textContent = 'تعذر تحميل البيانات'; });
    }

    /* the platform's passage card: .pp-card with its header line, its English title, the
       «إخفاء الترجمة» control and one .pp-seg per paragraph holding the English and, under it,
       the Arabic. The listen button is drawn only where a clip exists - none do on this grade -
       so it is absent rather than dead. */
    function passCard(r) {
      var card = el('div', 'pp-card');
      var head = el('strong', 'lv-h');
      var k = String(r.t || '').toLowerCase();
      var lesson = String(r.l || '').split('-')[0];
      head.appendChild(document.createTextNode((KINDAR[k] || 'نص') + ' - درس ' + ar(lesson) + ' - صفحة ' + ar(r.sb || '') + ' في كتاب الطالب'));
      card.appendChild(head);

      var title = String(r.source || '').split(' - on ')[0].trim();
      if (title) {
        var ti = document.createElement('bdi');
        ti.dir = 'ltr'; ti.className = 'pp-title'; ti.textContent = title;
        card.appendChild(ti);
      }

      var ctl = el('div');
      var lines = (r.x && r.x.length) ? r.x : (r.text ? [r.text] : []);
      var tr = r.tr || [];
      var hasTr = tr.some(function (t) { return String(t || '').trim() !== ''; });
      if (hasTr) {
        var tb = el('button', 'hub-listen', 'إخفاء الترجمة');
        tb.type = 'button';
        tb.setAttribute('aria-pressed', 'true');
        tb.addEventListener('click', function () {
          var show = tb.getAttribute('aria-pressed') !== 'true';
          tb.setAttribute('aria-pressed', show ? 'true' : 'false');
          tb.textContent = show ? 'إخفاء الترجمة' : 'إظهار الترجمة';
          [].slice.call(card.querySelectorAll('.pp-ar')).forEach(function (p) { p.style.display = show ? '' : 'none'; });
        });
        ctl.appendChild(tb);
      }
      ctl.appendChild(listenBtn('passage', passageKey(r)));
      lines.forEach(function (x, i) {
        var seg = el('div', 'pp-seg');
        var p = document.createElement('p');
        p.dir = 'ltr'; p.className = 'pp-p';
        /* a leading «|» is a column rule the OCR picked up, not a character the book prints in
           the sentence; stripped at render only, the stored text is untouched */
        p.textContent = String(x == null ? '' : x).replace(/^\|\s*/, '');
        seg.appendChild(p);
        var t2 = String(tr[i] || '').trim();
        if (t2) {
          var pa = document.createElement('p');
          pa.dir = 'rtl'; pa.className = 'pp-ar'; pa.textContent = t2;
          seg.appendChild(pa);
        }
        ctl.appendChild(seg);
      });
      card.appendChild(ctl);
      /* كلمات القطعة: the book's own words for this unit that the passage actually prints */
      var byUnit = (WORDSBUF && WORDSBUF.byUnit && WORDSBUF.byUnit[+r.u]) || [];
      var body = lines.join(' ').toLowerCase();
      var seen = {}, hits = [];
      byUnit.forEach(function (w) {
        var base = String(w.word || '').replace(/\([^)]*\)/g, '').trim();
        if (base.length < 3) return;
        var key = base.toLowerCase();
        if (seen[key]) return;
        if (body.indexOf(key) > -1) { seen[key] = 1; hits.push(w); }
      });
      if (hits.length) {
        var gl = el('div', 'pp-gl');
        gl.appendChild(el('strong', null, 'كلمات القطعة'));
        hits.forEach(function (w) {
          var row = el('div', 'lv-row');
          var en = document.createElement('bdi');
          en.dir = 'ltr'; en.className = 'lv-en'; en.textContent = String(w.word || '');
          var ar2 = el('span', 'lv-ar', w.ar || '');
          row.appendChild(en); row.appendChild(ar2);
          gl.appendChild(row);
        });
        card.appendChild(gl);
      }
      if (hasTr && String(r.tr_source || '') !== 'book') card.appendChild(el('div', 'pp-note', 'ترجمة مساعدة'));
      return card;
    }

    /* the platform's word card: .hub-card inside .hub-cards, the word on its face and the Arabic
       under the tap, exactly as the prep grades study theirs. The picture is left to the app's own
       word-picture layer (fd-wordpic), which fills .hub-em from word-icons.json and leaves a word
       bare when it has no honest icon. No listen button: this grade has no word clips. */
    function wordCard(r, page) {
      var card = el('div', 'hub-card hub-blue');
      var face = el('button', 'hub-card-face');
      face.type = 'button';
      face.setAttribute('aria-pressed', 'false');
      var front = el('span');
      var im = document.createElement('img');
      im.className = 'hub-em'; im.alt = ''; im.draggable = false;
      /* the picture slot exists before the emoji does, so a card whose emoji is still
         loading (or has none) keeps the same height as the card beside it */
      im.width = 64; im.height = 64;
      front.appendChild(im);
      front.appendChild(document.createElement('br'));
      var w = document.createElement('bdi');
      w.dir = 'ltr'; w.className = 'hub-word';
      w.textContent = String(r.word || '') + (r.pos ? ' ' + String(r.pos) : '');
      front.appendChild(w);
      /* the meaning sits on the card face, under the word, always visible - the way the prep
         grades show theirs - so a pupil does not have to tap to find out what a word means */
      /* where the book glosses the same word differently on a printed page, the page's own
         Arabic is the one shown; otherwise the word's Arabic stands */
      var gloss = (page && page !== 'all' && r.arp && r.arp[page]) ? r.arp[page] : r.ar;
      if (gloss) {
        front.appendChild(document.createElement('br'));
        var mean = el('span', 'hub-ar', gloss);
        mean.dir = 'rtl';
        mean.style.cssText = 'display:inline-block;margin-top:2px;font-size:12px;opacity:.85';
        front.appendChild(mean);
      }
      /* what the book prints beside the word - its synonyms or its opposite - kept quiet
         under the Arabic so it does not compete with the word itself */
      var alts = String(r.alts || '').trim();
      if (alts) {
        /* the book prints these under Synonyms or under Antonyms, and the two must not look
           alike on the card: «≈» for a word that means the same, «≠» for its opposite */
        var alt = el('span', 'hub-alts', (r.altsMark || '') + ' ' + alts);
        alt.dir = 'ltr';
        alt.style.cssText = 'display:block;margin-top:3px;font-size:11px;line-height:1.3;opacity:.62';
        front.appendChild(alt);
        var aar = String(r.altsAr || '').trim();
        if (aar) {
          var aa = el('span', 'hub-alts-ar', aar);
          aa.dir = 'rtl';
          aa.style.cssText = 'display:block;font-size:11px;line-height:1.3;opacity:.5';
          front.appendChild(aa);
        }
      }
      var back = el('span');
      back.textContent = r.def || r.ar || String(r.word || '');
      back.dir = 'auto';
      back.style.display = 'none';
      face.appendChild(front); face.appendChild(back);
      face.addEventListener('click', function () {
        if (!r.def) return;
        var open = face.getAttribute('aria-pressed') === 'true';
        face.setAttribute('aria-pressed', open ? 'false' : 'true');
        front.style.display = open ? '' : 'none';
        back.style.display = open ? 'none' : '';
      });
      card.appendChild(face);
      /* the clip may be filed under the bare word or under the form the book prints, so both
         are offered and whichever the index has is the one that plays */
      card.appendChild(listenBtn('word', slugOf(r.word), r.word));
      return card;
    }

    /* the feedback the platform gives every marked question: the mascot and one line */
    function feedback(ok, right, idx) {
      var fb = el('div', 'hub-fb ' + (ok ? 'ok' : 'no'));
      var img = document.createElement('img');
      img.src = '/assets/mascot-BJlTcW0x.jpg';
      img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      img.width = 52; img.height = 52; img.className = 'hub-mascot';
      fb.appendChild(img);
      var d = el('div');
      d.appendChild(el('strong', null, ok ? 'برافو عليك!' : 'قريب! حاول تاني في السؤال الجاي'));
      /* the right option is named with its own letter, exactly as the prep cards name it */
      var label = idx > -1 ? String.fromCharCode(97 + idx) + '. ' + right : right;
      var x = el('div', 'hub-fbx', ok ? 'إجابة صح.' : ('الإجابة الصح: ' + iso(label)));
      x.dir = 'auto';
      d.appendChild(x);
      fb.appendChild(d);
      return fb;
    }

    function qcard(it) {
      var box = el('div', 'hub-q');
      var kind = String(it.kind || '');
      var noMark = it.answer_source === 'none' || it.answer == null || it.answer === '' || it.answer === 'none';
      var isText = kind === 'passage';
      var isTalk = kind === 'discussion';
      var needsAudio = it.audio_required === true;
      var opts = it.options || [];
      var done = false;

      var q = el('div', 'hub-qline');
      /* an English stem is its own direction block: read as RTL it puts the number at one end
         and the full stop at the other, which makes the question unreadable. */
      var stem = String(it.prompt || '');
      var latin = (stem.match(/[A-Za-z]/g) || []).length;
      var arabic = (stem.match(/[\u0600-\u06FF]/g) || []).length;
      var isLatin = latin > arabic;
      q.dir = isLatin ? 'ltr' : 'rtl';
      q.style.textAlign = isLatin ? 'left' : 'right';
      if (it.page) {
        var pg = el('small', null, kindLabel(kind) + ' · صفحة ' + ar(it.page));
        pg.style.cssText = 'display:block;opacity:.6;font-weight:400;margin-bottom:4px';
        q.appendChild(pg);
      }
      q.appendChild(document.createTextNode(it.prompt || ''));
      box.appendChild(q);

      if (opts.length && !noMark && !needsAudio && !isText && !isTalk) {
        var list = el('div', 'hub-opts');
        list.dir = 'ltr';
        opts.forEach(function (o, j) {
          var b = el('button', 'hub-opt');
          b.type = 'button';
          var let_ = el('span', 'fd-let', String.fromCharCode(65 + j));
          /* the app prints the option with its own letter («a. view»); the disc already says
             the letter, so the printed one is dropped here rather than shown twice. */
          var clean = String(o).replace(/^\s*[a-eA-E]\s*[).]\s*/, '');
          var tx = el('span', 'fd-otext', clean);
          tx.dir = 'auto';
          b.appendChild(let_); b.appendChild(tx);
          b.addEventListener('click', function () {
            if (done) return;
            done = true;
            var right = answerIndex(it, opts);
            [].slice.call(list.children).forEach(function (x, k) {
              x.disabled = true;
              if (k === right) x.classList.add('is-right');
              else if (k === j) x.classList.add('is-wrong');
            });
            box.appendChild(feedback(j === right, right > -1 ? opts[right] : it.answer, right));
          });
          list.appendChild(b);
        });
        box.appendChild(list);
        return box;
      }

      if (isText) { box.appendChild(note('نص للقراءة — مش سؤال')); return box; }
      if (isTalk) { box.appendChild(note('للنقاش — مفيش إجابة واحدة صح')); return box; }
      if (needsAudio) box.appendChild(note('محتاج التسجيل الصوتي — مش منشور'));
      else if (noMark) { box.appendChild(note('سؤال مفتوح — مفيش إجابة واحدة صح')); return box; }

      var act = el('div', 'hub-actions');
      var rev = el('button', 'hub-mini', needsAudio ? 'شوف الإجابة (من سكريبت الكتاب)' : 'شوف الإجابة');
      rev.type = 'button';
      rev.addEventListener('click', function () {
        if (done) return;
        done = true;
        var src = it.answer_source === 'ours' ? ' (معنى من عندنا)' : '';
        var w = el('div', 'hub-why ok', iso(it.answer) + src);
        w.dir = 'auto';
        box.appendChild(w);
        rev.disabled = true;
      });
      act.appendChild(rev);
      box.appendChild(act);
      return box;
    }

    function answerIndex(it, opts) {
      var a = it.answer;
      if (typeof a === 'number') return a;
      var s = String(a == null ? '' : a).trim();
      var i = opts.indexOf(s);
      if (i > -1) return i;
      var m = s.match(/^[a-dA-D]$/);
      if (m) return s.toLowerCase().charCodeAt(0) - 97;
      for (var k = 0; k < opts.length; k++) {
        if (String(opts[k]).trim().toLowerCase() === s.toLowerCase()) return k;
      }
      return -1;
    }
    function kindLabel(k) {
      return ({ exercise: 'تمرين', vocab: 'كلمة', comprehension: 'فهم', writing: 'كتابة',
        passage: 'نص', discussion: 'نقاش' })[k] || (k || 'سؤال');
    }

    [1, 2].forEach(function (t) {
      var b = chip('Term ' + ar(t), t === 1 ? 'purple' : 'teal');
      /* the pill is an RTL context, so a Latin «Term 1» laid out as «1 Term». Keeping the
         label in its own LTR run reads it the way it is written. */
      b.dir = 'ltr';
      b.addEventListener('click', function () { drawTerm(t); });
      tChips.appendChild(b);
    });

    drawTerm(savedTerm());
  }

  /* A grade page carries that grade's content and nothing from الرئيسية. Whatever else the app
     draws into this card on this route (the teacher card) is hidden here, not removed - and it
     is hidden again on every pass, because the app re-renders that block after this layer has
     already drawn. */
  function hideExtras(card, sec) {
    if (!card || !sec) return;
    [].slice.call(card.children).forEach(function (c) {
      if (c === sec || c.tagName === 'HEADER' || c.tagName === 'NAV') return;
      if (c.classList.contains('hub-credit')) return;
      if (c.classList.contains('hub-subnav')) { if (c.id !== 'fd-s3-subnav') c.style.setProperty('display', 'none', 'important'); return; }
      if (c.style.getPropertyValue('display') === 'none') return;
      c.style.setProperty('display', 'none', 'important');
    });
  }

  /* A pupil looks for a grade where the grades are: the tile grid on the home screen, and the
     strip in grade order. The chip used to be tacked on the far end of the strip, past the
     notifications bell, which is why the new grade could not be found. Both entries now sit
     directly after تالتة إعدادي, copy the neighbouring tile's own classes, and move nothing
     that was already there. */
  function after(container, href) {
    var hit = null;
    [].slice.call(container.children).forEach(function (c) {
      if ((c.getAttribute('href') || '') === href) hit = c;
    });
    return hit;
  }
  function gradeEntry() {
    var nav = document.querySelector('.hub-nav');
    if (nav && !nav.querySelector('[data-fd-sec3]')) {
      var a = document.createElement('a');
      a.href = '#/sec3';
      a.textContent = 'ثالثة ثانوي';
      a.setAttribute('data-fd-sec3', '1');
      var at = after(nav, '#/prep3');
      if (at && at.nextSibling) nav.insertBefore(a, at.nextSibling); else nav.appendChild(a);
    }
    var grid = document.querySelector('.hub-tiles');
    if (grid && !grid.querySelector('[data-fd-sec3-tile]')) {
      var ref = after(grid, '#/prep3');
      if (!ref) return;
      var t = document.createElement('a');
      t.className = ref.className;
      t.href = '#/sec3';
      t.setAttribute('data-fd-sec3-tile', '1');
      var s = document.createElement('strong'); s.textContent = 'ثالثة ثانوي عام';
      var d = document.createElement('span');
      /* every item in elmoasser-questions-sec3.json and elmoasser-typed-sec3.json carries
       src 'El-Moasser 3 Sec - 2027 T1' - the whole bank is Term 1. The card must not claim a
       term the page has nothing from. */
    d.textContent = 'الترم الأول: ١٥٩ قسمًا، ٢٨٤٦ سؤال اختيار و٣٦٧ مكتوب، مراجعات ورواية';
    if (window.FD_NUMS) FD_NUMS(d);
      t.appendChild(s); t.appendChild(d);
      grid.insertBefore(t, ref.nextSibling);
    }
  }

  var t = 0;
  function soon(ms) { clearTimeout(t); t = setTimeout(run, ms || 400); }
  function run() {
    gradeEntry();
    var r = route();
    var old = document.getElementById('fd-sec3');
    if (r[0] !== 'sec3') {
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var gone = document.getElementById('fd-s3-subnav');
      if (gone && gone.parentNode) gone.parentNode.removeChild(gone);
      return;
    }
    var card = document.querySelector('.fcard');
    syncSubnav(card);
    build();
    syncSubnav(card);
    hideExtras(card, document.getElementById('fd-sec3'));
    /* the app draws its credit line wherever the route left room for it; on a grade page it
       belongs at the foot, under the content, the way the prep grades show it. */
    var credit = card && card.querySelector('.hub-credit');
    if (credit && card.lastElementChild !== credit) card.appendChild(credit);
  }
  window.addEventListener('hashchange', function () { soon(250); setTimeout(run, 900); });
  var root = document.getElementById('root');
  if (root && window.MutationObserver) new MutationObserver(function () { soon(600); }).observe(root, { childList: true, subtree: true });
  /* A link sent to a pupil is often the first thing the browser loads: the app bundle answers an
     unknown deep hash by drawing the home screen, and it can do that after our first two passes,
     so the words screen was wiped and the pupil saw the hub under a #/sec3/... address. Keep
     asking until our own screen is actually in the page. */
  /* The app hydrates late on a slow first load and draws over our screen when it does, so a
     fixed number of retries can run out before the app has finished. The watch below keeps
     asking for as long as the pupil is on a 3ث screen and our own screen is missing or empty,
     and it stops the moment the screen is there with content in it. */
  var coldTries = 0;
  function cold() {
    if (route()[0] !== 'sec3') return;
    var mine = document.getElementById('fd-sec3');
    if (mine && (mine.innerText || '').trim().length > 40) { coldTries = 0; return; }
    run();
    if (coldTries++ < 300) setTimeout(cold, 400);
  }
  setTimeout(run, 600); setTimeout(run, 1600);
  setTimeout(cold, 900);
  document.addEventListener('DOMContentLoaded', function () { setTimeout(cold, 300); });
})();
