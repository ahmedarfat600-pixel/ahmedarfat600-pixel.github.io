/* Faslna Continue2 — additive only: deletes nothing, touches no photo.
 * 1) Foundation A1 unit lessons (foundation-a1u1..9.json, 404s skipped) as
 *    unit cards on #/foundations; lessons open in a bottom sheet (max 55dvh).
 * 2) Word images from word-icons.json -> /emoji/<file> next to English words.
 * 3) Live fixes: scroll-to-top on route change, منهجي -> saved grade,
 *    continue-card sheet -> exam, menus collapse, theme sync, account X,
 *    points display unified via FDUnify (fd-unify.js). */
(function () {
  'use strict';
  if (window.__FDC2) return; window.__FDC2 = 1;

  var GRADES = { prim1: 1, prim2: 1, prim3: 1, prim4: 1, prim5: 1, prim6: 1, prep1: 1, prep2: 1, prep3: 1 };
  function route() { return (location.hash || '#/').replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function speak(t) { if (window.fdSay && window.fdSay(t)) return; try { var u = new SpeechSynthesisUtterance(String(t || '')); u.lang = 'en-US'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }

  /* ---------- bottom sheet (max 55dvh, scrollable) ---------- */
  var sheet, sheetBody, sheetTitle, backBtn, backFn = null;
  function buildSheet() {
    if (sheet) return;
    var scrim = el('div', 'fdc2-scrim'); scrim.addEventListener('click', closeSheet);
    document.body.appendChild(scrim);
    sheet = el('section', 'fdc2-sheet'); sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'درس التأسيس');
    var head = el('div', 'fdc2-head');
    backBtn = el('button', 'fdc2-back', '‹'); backBtn.type = 'button';
    backBtn.setAttribute('aria-label', 'رجوع'); backBtn.style.display = 'none';
    backBtn.addEventListener('click', function () { if (backFn) backFn(); });
    sheetTitle = el('h3');
    var x = el('button', 'fdc2-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'إغلاق');
    x.addEventListener('click', closeSheet);
    head.appendChild(backBtn); head.appendChild(sheetTitle); head.appendChild(x);
    sheetBody = el('div', 'fdc2-body');
    sheet.appendChild(head); sheet.appendChild(sheetBody);
    document.body.appendChild(sheet);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  }
  function openSheet(title, node, onBack) {
    buildSheet(); backFn = onBack || null;
    backBtn.style.display = onBack ? '' : 'none';
    sheetTitle.textContent = title || '';
    sheetBody.innerHTML = ''; sheetBody.appendChild(node); sheetBody.scrollTop = 0;
    document.body.classList.add('fdc2-open');
  }
  function closeSheet() { document.body.classList.remove('fdc2-open'); backFn = null; }

  /* ---------- 1) foundation lessons ---------- */
  var unitsPromise = null;
  function loadUnits() {
    if (unitsPromise) return unitsPromise;
    var jobs = [];
    for (var n = 1; n <= 9; n++) {
      (function (n) {
        jobs.push(fetch('/foundation-a1u' + n + '.json')
          .then(function (r) { return r.ok ? r.json() : null; }) /* a1u8/a1u9 may not exist yet */
          .catch(function () { return null; }));
      })(n);
    }
    unitsPromise = Promise.all(jobs).then(function (all) {
      return all.filter(function (u) { return u && Array.isArray(u.lessons); });
    });
    return unitsPromise;
  }
  function quizNode(q, opts, answer, why) {
    var box = el('div', 'fdc2-q');
    box.appendChild(el('p', null, q));
    var row = el('div', 'fdc2-opts'); var note = el('div', 'fdc2-why');
    (opts || []).forEach(function (o, i) {
      var b = el('button', 'fdc2-opt', String(o)); b.type = 'button'; b.dir = 'auto';
      b.addEventListener('click', function () {
        row.querySelectorAll('.fdc2-opt').forEach(function (x) { x.classList.remove('fdc2-ok', 'fdc2-bad'); });
        b.classList.add(i === answer ? 'fdc2-ok' : 'fdc2-bad');
        note.textContent = (i === answer ? 'صح ✓ ' : 'جرّب تاني. ') + (why || '');
      });
      row.appendChild(b);
    });
    box.appendChild(row); box.appendChild(note); return box;
  }
  function sentNode(en, ar, who) {
    var d = el('div', 'fdc2-sent');
    if (who) d.appendChild(el('span', null, who + ': '));
    var b = el('b', null, en || ''); b.style.cursor = 'pointer';
    b.title = 'اسمعها'; b.addEventListener('click', function () { speak(en); });
    d.appendChild(b);
    if (ar) d.appendChild(el('span', null, ' — ' + ar));
    return d;
  }
  function blockNode(unit, blk) {
    var frag = document.createDocumentFragment(); var k = blk.k;
    if (k === 'intro') { frag.appendChild(el('p', null, blk.t || '')); return frag; }
    if (k === 'words' || k === 'record') {
      var grid = el('div', 'fdc2-words');
      (blk.items || []).forEach(function (w) {
        var c = el('button', 'fdc2-word'); c.type = 'button';
        if (w.i) { var im = el('img'); im.loading = 'lazy'; im.alt = w.en || ''; im.src = '/emoji/' + w.i + '.svg'; c.appendChild(im); }
        c.appendChild(el('b', null, w.en || '')); c.appendChild(el('span', null, w.ar || ''));
        c.addEventListener('click', function () { speak(w.en); });
        grid.appendChild(c);
      });
      frag.appendChild(grid); return frag;
    }
    if (k === 'sents') { (blk.items || []).forEach(function (s) { frag.appendChild(sentNode(s.en, s.ar)); }); return frag; }
    if (k === 'mcq' || k === 'listen') {
      (blk.items || []).forEach(function (q) {
        frag.appendChild(quizNode(q.q || q.en || '', q.o, q.a, q.why || q.ar || ''));
      }); return frag;
    }
    if (k === 'read' || k === 'dlg') {
      if (blk.title) frag.appendChild(el('h4', null, blk.title));
      (blk.lines || []).forEach(function (l) { frag.appendChild(sentNode(l.en, l.ar, l.who)); });
      (blk.qs || []).forEach(function (q) { frag.appendChild(quizNode(q.q, q.o, q.a, q.why || '')); });
      return frag;
    }
    if (k === 'type' || k === 'order' || k === 'write') {
      (blk.items || []).forEach(function (it) {
        var box = el('div', 'fdc2-q');
        var answer = it.a || (it.words ? it.words.join(' ') : '');
        box.appendChild(el('p', null, it.q || it.ar || 'رتّب الجملة'));
        if (it.model) box.appendChild(sentNode(it.model, it.hint || ''));
        var inp = el('input', 'fdc2-in'); inp.type = 'text'; inp.setAttribute('aria-label', 'إجابتك');
        if (it.words) inp.placeholder = it.words.slice().sort().join('  ');
        var note = el('div', 'fdc2-why');
        var chk = el('button', 'fdc2-check', 'تحقق'); chk.type = 'button';
        chk.addEventListener('click', function () {
          if (!answer) { note.textContent = 'تمام، كمّل.'; return; }
          var ok = inp.value.trim().toLowerCase().replace(/[.\s]+$/, '') ===
                   String(answer).trim().toLowerCase().replace(/[.\s]+$/, '');
          note.textContent = ok ? 'صح ✓' : 'الإجابة: ' + answer + (it.why ? ' — ' + it.why : '');
        });
        box.appendChild(inp); box.appendChild(chk); box.appendChild(note);
        frag.appendChild(box);
      }); return frag;
    }
    if (k === 'game') {
      (blk.rounds || []).forEach(function (r) {
        frag.appendChild(quizNode(r.en || '', r.o, (r.o || []).indexOf(r.ans), ''));
      }); return frag;
    }
    if (k === 'abc') {
      var g2 = el('div', 'fdc2-words');
      (unit.letters || []).forEach(function (L) {
        var c = el('button', 'fdc2-word'); c.type = 'button';
        if (L.i) { var im = el('img'); im.loading = 'lazy'; im.alt = L.ex || L.l || ''; im.src = '/emoji/' + L.i + '.svg'; c.appendChild(im); }
        c.appendChild(el('b', null, (L.l || '') + ' — ' + (L.ex || '')));
        c.appendChild(el('span', null, (L.name || '') + ' · ' + (L.sound || '') + (L.tip ? ' · ' + L.tip : '')));
        c.addEventListener('click', function () { speak(L.ex || L.l); });
        g2.appendChild(c);
      });
      frag.appendChild(g2); return frag;
    }
    if (k === 'vowels') {
      (unit.vowels || []).forEach(function (v) { frag.appendChild(sentNode(v.l + ' — ' + v.word, v.ar + ' · ' + (v.note || ''))); });
      return frag;
    }
    if (k === 'pairs') {
      (unit.pairs || []).forEach(function (p) { frag.appendChild(sentNode(p.a + ' / ' + p.b, p.ar + ' · ' + (p.note || ''))); });
      return frag;
    }
    if (k === 'project') {
      var ul = el('ul');
      (blk.items || []).forEach(function (t) { ul.appendChild(el('li', null, String(t))); });
      frag.appendChild(ul); return frag;
    }
    if (blk.t) frag.appendChild(el('p', null, blk.t));
    return frag;
  }
  function openLesson(unit, lesson) {
    var body = el('div');
    (lesson.blocks || []).forEach(function (blk) { body.appendChild(blockNode(unit, blk)); });
    var done = el('button', 'fdc2-done', 'خلصت الدرس ✓'); done.type = 'button';
    done.addEventListener('click', function () {
      try {
        var d = JSON.parse(store('fd-found-done') || '{}');
        d[(unit.code || ('A1-U' + unit.unit)) + '-' + lesson.n] = 1;
        store('fd-found-done', JSON.stringify(d));
      } catch (e) {}
      closeSheet();
    });
    body.appendChild(done);
    openSheet((lesson.type ? lesson.type + ' · ' : '') + (lesson.name || ''), body,
      function () { openUnit(unit); });
  }
  function openUnit(unit) {
    var body = el('div', 'fdc2-lessons');
    (unit.lessons || []).forEach(function (lesson) {
      var b = el('button', 'fdc2-lesson'); b.type = 'button';
      b.appendChild(el('span', null, lesson.name || ('درس ' + lesson.n)));
      if (lesson.type) b.appendChild(el('small', null, lesson.type));
      b.addEventListener('click', function () { openLesson(unit, lesson); });
      body.appendChild(b);
    });
    openSheet(unit.title || unit.titleEn || '', body, null);
  }
  function foundationsUI() {
    if (route()[0] !== 'foundations') return;
    var root = document.getElementById('root'); if (!root || root.querySelector('.fdc2-found')) return;
    loadUnits().then(function (units) {
      if (route()[0] !== 'foundations' || !units.length) return;
      var root2 = document.getElementById('root');
      if (!root2 || root2.querySelector('.fdc2-found')) return;
      var sec = el('section', 'fdc2-found');
      sec.appendChild(el('h2', null, 'دروس التأسيس A1'));
      var grid = el('div', 'fdc2-units');
      units.forEach(function (unit) {
        var c = el('button', 'fdc2-unit'); c.type = 'button';
        c.appendChild(el('b', null, unit.title || unit.titleEn || ''));
        c.appendChild(el('span', null, (unit.lessons || []).length + ' درس'));
        c.addEventListener('click', function () { openUnit(unit); });
        grid.appendChild(c);
      });
      sec.appendChild(grid);
      root2.insertBefore(sec, root2.firstChild);
    });
  }

  /* ---------- 2) word images ---------- */
  var icons = null;
  function normWord(w) { return String(w || '').toLowerCase().replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+/g, ' ').trim(); }
  function wordImages() {
    if (!icons) return;
    document.querySelectorAll('.hub-word,.fd-b-en,[data-fdc2-word]').forEach(function (w) {
      if (w.dataset.fdc2Img) return;
      var word = normWord(w.textContent); if (!word) return;
      var file = icons[word]; if (!file) { w.dataset.fdc2Img = 'none'; return; }
      var card = w.closest('.hub-card,.fd-bubble,[class*=word]') || w.parentNode;
      if (card && card.querySelector('img.hub-em[src],img.fdc2-word-img')) { w.dataset.fdc2Img = 'have'; return; }
      var im = el('img', 'fdc2-word-img');
      im.loading = 'lazy'; im.alt = w.textContent.trim(); im.src = '/emoji/' + file;
      w.dataset.fdc2Img = '1';
      w.parentNode.insertBefore(im, w);
    });
  }
  fetch('/word-icons.json', { cache: 'force-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d) { icons = d; wordImages(); } }).catch(function () {});

  /* ---------- 3) live fixes ---------- */
  function normGrade(v) {
    if (v == null) return null;
    if (typeof v === 'object') {
      return normGrade(v.grade || v.gradeId || v.class || v.year || v.level || v.g);
    }
    var s = String(v).trim().toLowerCase();
    if (GRADES[s]) return s;
    var m = s.match(/^(?:p|prim|grade\s*)?([1-6])$/) || s.match(/prim\s*([1-6])/);
    if (m) return 'prim' + m[1];
    m = s.match(/prep\s*([1-3])/); if (m) return 'prep' + m[1];
    return null;
  }
  function savedGrade() {
    var g = null;
    try { g = normGrade(JSON.parse(store('loc:session') || 'null')); } catch (e) {}
    if (g) return g;
    g = normGrade(store('fdt-grade')); if (g) return g; /* fd-topmenus/fd-simple key */
    try { var last = JSON.parse(store('fdm-last') || 'null'); /* fd-modern continue */
      if (last && last.hash) g = normGrade(String(last.hash).replace(/^#\//, '').split('/')[0]); } catch (e) {}
    if (g) return g;
    var keys = ['faslna-grade', 'fd-grade', 'student-grade', 'grade'];
    for (var i = 0; i < keys.length; i++) { g = normGrade(store(keys[i])); if (g) return g; }
    return null;
  }
  function fixBottomGrade() {
    var g = savedGrade(); if (!g) return; /* never force prim4 over a saved grade */
    if (store('fdt-grade') !== g) store('fdt-grade', g); /* fd-simple sheet reads this */
    document.querySelectorAll('.fdm-bottomnav a[data-k="book"]').forEach(function (a) {
      var href = '#/' + g;
      if (a.getAttribute('href') !== href) a.setAttribute('href', href);
    });
    var sel = document.querySelector('.fdt-grade');
    if (sel && sel.value !== g && route()[0] !== g) sel.value = g;
  }
  function fixContinue() {
    /* continue card -> unavailable worksheet sheet: send to the exam instead */
    document.querySelectorAll('.fdm-home a.fdm-cta,a[href*="/sheet"]').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var m = href.match(/^#\/(prim[1-6]|prep[1-3])\/sheet\b/);
      var card = a.closest('.fdm-card');
      if (m && card && /أكمل|كمّل/.test(card.textContent)) a.setAttribute('href', '#/' + m[1] + '/exam');
    });
    try {
      var last = JSON.parse(store('fdm-last') || 'null');
      var mm = last && String(last.hash || '').match(/^#\/(prim[1-6]|prep[1-3])\/sheet\b/);
      if (mm) { last.hash = '#/' + mm[1] + '/exam'; store('fdm-last', JSON.stringify(last)); }
    } catch (e) {}
  }
  function collapseMenus() {
    document.body.classList.remove('fdt-open', 'fd-navopen');
    var close = document.querySelector('body.fds-open .fds-close');
    if (close) close.click(); /* fd-simple's own close keeps its state consistent */
    document.querySelectorAll('.fdt-bar [aria-expanded="true"],.hub-nav [aria-expanded="true"],.hub-nav2 [aria-expanded="true"]')
      .forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    document.querySelectorAll('header details[open],nav details[open],.hub-nav details[open]')
      .forEach(function (d) { d.removeAttribute('open'); });
  }
  function syncTheme() {
    var d = store('faslna-dark'); if (d === null) d = '1';
    var dark = d === '1', name = dark ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.dataset.theme = name;
    if (document.body) {
      document.body.classList.toggle('fd-dark', dark);
      document.body.classList.toggle('dark', dark);
      document.body.dataset.theme = name;
    }
    document.documentElement.style.colorScheme = name;
  }
  function accountClose() {
    document.querySelectorAll('.auth-card,.account-panel,.profile-panel,[data-account-panel]')
      .forEach(function (panel) {
        if (panel.querySelector('.fdc2-acct-x')) return;
        if (getComputedStyle(panel).position === 'static') panel.style.position = 'relative';
        var x = el('button', 'fdc2-acct-x', '✕'); x.type = 'button';
        x.setAttribute('aria-label', 'إغلاق الحساب');
        x.addEventListener('click', function () {
          if (route()[0] === 'me' || route()[0] === 'login' || route()[0] === 'auth') location.hash = '#/';
          else panel.style.display = 'none';
        });
        panel.appendChild(x);
      });
  }
  function pointsDisplay() {
    var s = null;
    if (window.FDUnify && FDUnify.unify) { try { s = FDUnify.unify(); } catch (e) {} }
    if (!s) return; /* fd-unify.js owns canonical xp/level/streak/badges */
    document.querySelectorAll('[class*=points],[class*=score],[class*=xp]').forEach(function (e) {
      if (e.closest('.fdc2-sheet') || e.childElementCount) return;
      var t = e.textContent.trim();
      if (/^\d+$/.test(t)) e.textContent = s.xp;
      else if (/^\d+\s*(نقطة|points?)$/i.test(t)) e.textContent = s.xp + ' نقطة';
    });
    document.querySelectorAll('[class*=level]').forEach(function (e) {
      if (e.childElementCount) return;
      if (/^\d+$/.test(e.textContent.trim())) e.textContent = s.level;
    });
  }

  var ticking = false;
  function run() {
    if (ticking) return; ticking = true;
    setTimeout(function () {
      ticking = false;
      try { syncTheme(); fixBottomGrade(); fixContinue(); accountClose(); wordImages(); foundationsUI(); pointsDisplay(); } catch (e) {}
    }, 60);
  }
  window.addEventListener('hashchange', function () {
    closeSheet(); collapseMenus();
    window.scrollTo(0, 0); /* scroll-to-top on every hash route change */
    setTimeout(function () { window.scrollTo(0, 0); run(); }, 80);
  });
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest && t.closest('.dark-toggle,[aria-label*="مظهر"],[aria-label*="وضع"]')) {
      setTimeout(syncTheme, 60); setTimeout(syncTheme, 300); /* after the app toggles faslna-dark */
    }
    if (!(t.closest && t.closest('.fdt-bar,.fdt-drawer,.fds-bar,.fds-sheet,.fdc2-sheet,.hub-nav,.hub-nav2'))) {
      if (document.body.classList.contains('fdt-open') || document.body.classList.contains('fd-navopen')) collapseMenus();
    }
    setTimeout(run, 250);
  }, true);
  window.addEventListener('storage', function (e) {
    if (e.key === 'faslna-dark') syncTheme();
    run();
  });
  var root = document.getElementById('root');
  if (root && window.MutationObserver) {
    new MutationObserver(run).observe(root, { childList: true, subtree: true });
  }
  syncTheme();
  setTimeout(run, 500); setTimeout(run, 1500);
  window.FDContinue2 = { openUnit: openUnit, closeSheet: closeSheet, savedGrade: savedGrade, syncTheme: syncTheme };
})();
