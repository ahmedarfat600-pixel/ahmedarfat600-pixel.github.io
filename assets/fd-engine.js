/* Faslna Learning Engine v1 — additive only, deletes nothing.
   1) Mistake review / spaced repetition (1 -> 3 -> 7 days, mastered after 2 correct reviews)
   2) Real progress tracking (sessions, answers, accuracy, games, streak, per-grade)
   3) Performance guards (lazy cap for very long lists, debounced plain search inputs)
   Capture is honest: only verdicts the app itself marks in the DOM are recorded
   (.hub-opt.is-right / .is-wrong inside .hub-q, and exam feedback .hub-fb.no).
   Games that advance without marking a verdict are never guessed. */
(function () {
  'use strict';
  if (window.__FDE) return; window.__FDE = 1;

  var DAY = 864e5;
  var K_MIS = 'fd-eng-mistakes-v1';
  var K_STA = 'fd-eng-stats-v1';
  var GRADES = { prim1: 'أولى ابتدائي', prim2: 'تانية ابتدائي', prim3: 'تالتة ابتدائي', prim4: 'رابعة ابتدائي', prim5: 'خامسة ابتدائي', prim6: 'سادسة ابتدائي', prep1: 'أولى إعدادي', prep2: 'تانية إعدادي', prep3: 'تالتة إعدادي', foundations: 'التأسيس' };
  var SECS = { words: 'الكلمات', passages: 'القطع', read: 'القراءة', grammar: 'القواعد', book: 'كتاب المدرسة', gem: 'Gem', games: 'الألعاب', exam: 'الامتحان', timed: 'امتحان مؤقت', sheet: 'ورقة عمل', assess: 'التقييمات', foundations: 'التأسيس', dictionary: 'القاموس', daily: 'تحدي اليوم', weekly: 'التحدي الأسبوعي', arena: 'الحلبة', quiz: 'الكويز', review: 'مراجعة أخطائي' };

  /* ---------- storage helpers ---------- */
  function load(k, dflt) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? dflt : v; } catch (e) { return dflt; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* quota: keep app running */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function txt(el) { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function route() { return (location.hash || '#/').replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean); }
  function gradeOf(r) { r = r || route(); for (var i = 0; i < r.length; i++) if (GRADES[r[i]]) return r[i]; return ''; }
  function sectionOf(r) { r = r || route(); for (var i = 0; i < r.length; i++) if (SECS[r[i]]) return r[i]; return r[0] || ''; }
  function dayKey(t) { var d = new Date(t || Date.now()); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function hashId(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return 'm' + h.toString(36); }

  /* ---------- stats ---------- */
  function blankStats() {
    return { v: 1, sessions: 0, answered: 0, correct: 0, games: 0, reviews: 0,
      days: {}, perGrade: {}, perSection: {}, firstSeen: Date.now(), lastSeen: Date.now() };
  }
  var stats = load(K_STA, null);
  if (!stats || stats.v !== 1) stats = blankStats();
  function saveStats() { stats.lastSeen = Date.now(); save(K_STA, stats); }
  function today() { var k = dayKey(); if (!stats.days[k]) stats.days[k] = { a: 0, c: 0, g: 0, r: 0 }; return stats.days[k]; }
  function bucket(map, k) { if (!k) return null; if (!map[k]) map[k] = { a: 0, c: 0, g: 0, v: 0 }; return map[k]; }

  /* one session per tab-session (reload in same tab does not inflate) */
  try {
    if (!sessionStorage.getItem('fd-eng-session')) {
      sessionStorage.setItem('fd-eng-session', '1');
      stats.sessions += 1; today(); saveStats();
    }
  } catch (e) { stats.sessions += 1; saveStats(); }

  function streak() {
    var n = 0, t = Date.now();
    function active(k) { var d = stats.days[k]; return d && (d.a > 0 || d.g > 0 || d.r > 0); }
    if (!active(dayKey(t))) t -= DAY; /* today not started yet: streak still alive from yesterday */
    while (active(dayKey(t))) { n++; t -= DAY; if (n > 3660) break; }
    return n;
  }
  function bestStreak() {
    var keys = Object.keys(stats.days).filter(function (k) { var d = stats.days[k]; return d.a > 0 || d.g > 0 || d.r > 0; }).sort();
    var best = 0, cur = 0, prev = null;
    keys.forEach(function (k) {
      var t = new Date(k + 'T12:00:00').getTime();
      cur = (prev !== null && Math.round((t - prev) / DAY) === 1) ? cur + 1 : 1;
      if (cur > best) best = cur; prev = t;
    });
    return best;
  }
  function recordAnswer(ok, grade, section) {
    stats.answered += 1; if (ok) stats.correct += 1;
    var d = today(); d.a += 1; if (ok) d.c += 1;
    var g = bucket(stats.perGrade, grade || gradeOf()); if (g) { g.a += 1; if (ok) g.c += 1; }
    var s = bucket(stats.perSection, section || sectionOf()); if (s) { s.a += 1; if (ok) s.c += 1; }
    saveStats();
  }
  function recordGame(label) {
    stats.games += 1; today().g += 1;
    var g = bucket(stats.perGrade, gradeOf()); if (g) g.g += 1;
    var s = bucket(stats.perSection, sectionOf()); if (s) s.g += 1;
    saveStats();
  }
  function recordVisit() {
    var g = bucket(stats.perGrade, gradeOf()); if (g) { g.v += 1; saveStats(); }
  }

  /* ---------- mistakes ---------- */
  var mistakes = load(K_MIS, []);
  if (!Array.isArray(mistakes)) mistakes = [];
  function saveMistakes() { save(K_MIS, mistakes.slice(-400)); mistakes = mistakes.slice(-400); }
  function dueList(now) {
    now = now || Date.now();
    return mistakes.filter(function (m) { return !m.done && m.due && m.due <= now; })
      .sort(function (a, b) { return a.due - b.due; });
  }
  function openList() { return mistakes.filter(function (m) { return !m.done; }); }

  /* Public hook: any present/future activity can report a mistake explicitly. */
  function recordMistake(q, correct, options, picked, meta) {
    q = String(q || '').replace(/\s+/g, ' ').trim();
    correct = String(correct || '').replace(/\s+/g, ' ').trim();
    if (!q || !correct) return null;
    var opts = (options || []).map(function (o) { return String(o).replace(/\s+/g, ' ').trim(); })
      .filter(function (o, i, a) { return o && a.indexOf(o) === i; }).slice(0, 6);
    if (opts.indexOf(correct) < 0) opts.push(correct);
    var id = hashId(q + '|' + correct);
    var m = null;
    for (var i = 0; i < mistakes.length; i++) if (mistakes[i].id === id) { m = mistakes[i]; break; }
    var now = Date.now();
    if (!m) {
      m = { id: id, q: q.slice(0, 400), correct: correct.slice(0, 200), options: opts,
        picked: String(picked || '').slice(0, 200), grade: (meta && meta.grade) || gradeOf(),
        section: (meta && meta.section) || sectionOf(), hash: location.hash || '',
        first: now, last: now, wrongs: 0, rights: 0, stage: 0, due: now + DAY,
        mastered: false, confirm: false, done: false };
      mistakes.push(m);
    } else {
      m.last = now; m.picked = String(picked || m.picked || '').slice(0, 200);
      if (opts.length >= 2) m.options = opts;
      m.rights = 0; m.stage = 0; m.mastered = false; m.confirm = false; m.done = false;
      m.due = now + DAY; /* spaced repetition restarts: review tomorrow */
    }
    m.wrongs += 1;
    saveMistakes();
    return m;
  }

  /* ---------- capture from the app's own verdict marks ---------- */
  var lastSigAt = {};
  function captureQuestion(box) {
    if (!box || box.closest('.fde-overlay')) return;
    var opts = [].slice.call(box.querySelectorAll('.hub-opt'));
    if (opts.length < 2) return;
    var right = box.querySelector('.hub-opt.is-right');
    var wrong = box.querySelector('.hub-opt.is-wrong');
    if (!right && !wrong) return;
    var qEl = box.querySelector('.hub-qline') || box.querySelector('.hub-qtitle');
    var q = txt(qEl);
    if (!q) return;
    var correct = txt(right);
    var picked = wrong ? txt(wrong) : correct;
    var sig = q + '|' + correct + '|' + picked;
    var clickAt = Number(box.getAttribute('data-fde-click') || 0);
    var countedClick = Number(box.getAttribute('data-fde-counted') || 0);
    var now = Date.now();
    /* count once per answer instance: a fresh click, or first sighting of this verdict */
    if (clickAt && clickAt <= countedClick) return;
    if (!clickAt && lastSigAt[sig] && now - lastSigAt[sig] < 4000) return;
    if (box.getAttribute('data-fde-sig') === sig && !clickAt) return;
    box.setAttribute('data-fde-sig', sig);
    if (clickAt) box.setAttribute('data-fde-counted', String(clickAt));
    lastSigAt[sig] = now;
    var ok = !wrong;
    recordAnswer(ok, gradeOf(), sectionOf());
    if (!ok && correct) {
      recordMistake(q, correct, opts.map(txt), picked);
      toast('اتسجلت في «مراجعة أخطائي» — هتراجعها بكرة عشان تثبت.');
      refreshCards();
    }
  }
  function captureExamFeedback(fb) {
    if (!fb || fb.closest('.fde-overlay') || fb.getAttribute('data-fde-seen')) return;
    fb.setAttribute('data-fde-seen', '1');
    var isNo = fb.classList.contains('no');
    var isOk = fb.classList.contains('ok');
    if (!isNo && !isOk) return;
    /* find the question container: nearest ancestor holding a question line or options */
    var box = fb, q = '', opts = [];
    for (var i = 0; i < 5 && box; i++) {
      box = box.parentElement; if (!box) break;
      var qEl = box.querySelector(':scope .hub-qline, :scope .hub-qtitle');
      if (qEl && txt(qEl)) { q = txt(qEl); opts = [].slice.call(box.querySelectorAll('.hub-opt')).map(txt); break; }
    }
    var m = txt(fb).match(/الإجابة الصح[:：]?\s*(?:[a-eA-E]\s*[).]\s*)?(.+)$/) ||
            txt(fb).match(/Answer[:：]?\s*(.+)$/i);
    var correct = m ? m[1].trim() : '';
    /* toggling "show answer" recreates the node: do not recount the same verdict */
    var sig = 'fb|' + q + '|' + (isOk ? 'ok' : correct);
    var now = Date.now();
    if (q && lastSigAt[sig] && now - lastSigAt[sig] < 6000) return;
    if (q) lastSigAt[sig] = now;
    recordAnswer(isOk, gradeOf(), sectionOf() || 'exam');
    if (isNo) {
      if (q && correct) {
        recordMistake(q, correct, opts, '');
        toast('اتسجلت في «مراجعة أخطائي» — هتراجعها بكرة عشان تثبت.');
        refreshCards();
      }
    }
  }
  function scanVerdicts(rootEl) {
    if (!rootEl || rootEl.nodeType !== 1) return;
    if (rootEl.classList && (rootEl.classList.contains('hub-q'))) captureQuestion(rootEl);
    if (rootEl.querySelectorAll) {
      var qs = rootEl.querySelectorAll('.hub-q');
      for (var i = 0; i < qs.length && i < 40; i++) captureQuestion(qs[i]);
      var fbs = rootEl.querySelectorAll('.hub-fb.no, .hub-fb.ok');
      for (var j = 0; j < fbs.length && j < 40; j++) captureExamFeedback(fbs[j]);
    }
    if (rootEl.classList && rootEl.classList.contains('hub-fb')) captureExamFeedback(rootEl);
  }

  /* clicks: stamp the question box + count game starts */
  var lastGameAt = {};
  document.addEventListener('click', function (ev) {
    try {
      var t = ev.target;
      var opt = t.closest && t.closest('.hub-opt');
      if (opt && !opt.closest('.fde-overlay')) {
        var box = opt.closest('.hub-q');
        if (box) box.setAttribute('data-fde-click', String(Date.now()));
      }
      var tile = t.closest && t.closest('.gx-tile, a[href*="games/"], a[href*="arena"]');
      var r = route();
      if (!tile && (r.indexOf('games') > -1 || r[0] === 'arena')) {
        tile = t.closest && t.closest('.hub-tile');
      }
      if (tile && !tile.closest('.fde-overlay')) {
        var label = txt(tile).slice(0, 60) || 'game';
        var now = Date.now();
        if (!lastGameAt[label] || now - lastGameAt[label] > 8000) {
          lastGameAt[label] = now; recordGame(label);
        }
      }
    } catch (e) { /* never break the app */ }
  }, true);

  /* ---------- toast ---------- */
  var toastEl = null, toastTimer = 0, lastToast = 0;
  function toast(msg) {
    var now = Date.now();
    if (now - lastToast < 6000) return;
    lastToast = now;
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'fde-toast'; toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('fde-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('fde-show'); }, 4200);
  }

  /* ---------- review overlay (مراجعة أخطائي) ---------- */
  var overlay = null, session = null;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function normAns(s) {
    return String(s || '').toLowerCase().replace(/[ً-ٰٟـ]/g, '')
      .replace(/[^a-z0-9\u0600-\u06ff ]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function closeOverlay() { if (overlay) { overlay.remove(); overlay = null; session = null; refreshCards(); } }
  function openReview(early) {
    closeOverlay();
    var due = dueList();
    var queue = due.length ? due : (early ? openList().sort(function (a, b) { return (a.due || 0) - (b.due || 0); }) : []);
    session = { queue: queue.slice(0, 20), i: 0, right: 0, early: !due.length && !!early, answered: false };
    overlay = document.createElement('div');
    overlay.className = 'fde-overlay';
    overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'مراجعة أخطائي');
    document.body.appendChild(overlay);
    renderReview();
  }
  function overlayShell(inner) {
    overlay.innerHTML =
      '<div class="fde-sheet">' +
      '<div class="fde-sheet-head"><h2>مراجعة أخطائي</h2>' +
      '<button type="button" class="fde-close" aria-label="اقفل المراجعة">✕</button></div>' +
      inner + '</div>';
    overlay.querySelector('.fde-close').onclick = closeOverlay;
    overlay.onclick = function (ev) { if (ev.target === overlay) closeOverlay(); };
  }
  function fmtDue(ts) {
    if (!ts) return '';
    var d = Math.ceil((ts - Date.now()) / DAY);
    if (d <= 0) return 'مستحقة دلوقتي';
    if (d === 1) return 'بكرة';
    return 'بعد ' + d + ' أيام';
  }
  function renderReview() {
    if (!overlay) return;
    var open = openList(), due = dueList();
    var mastered = mistakes.filter(function (m) { return m.mastered || m.done; }).length;
    if (!session.queue.length) {
      var next = open.slice().sort(function (a, b) { return (a.due || 0) - (b.due || 0); })[0];
      overlayShell(
        '<div class="fde-empty"><img src="/assets/fd-illus/empty.svg" alt="رسم تعبيري لعدسة بحث وزرعة صغيرة" width="320" height="180">' +
        (open.length
          ? '<h3>مفيش مراجعة مستحقة دلوقتي</h3><p>عندك ' + open.length + ' غلطة محفوظة، وأقرب مراجعة ' + fmtDue(next && next.due) + '. المراجعة المتباعدة بتثبّت المعلومة أكتر من الحفظ مرة واحدة.</p>'
          : '<h3>لسه مفيش أخطاء محفوظة</h3><p>حل كويز أو امتحان أو لعبة، وأي سؤال تغلط فيه هيتسجل هنا تلقائيًا ويرجعلك بعد يوم، وبعدين ٣ أيام، وبعدين ٧ أيام لحد ما تتقنه.</p>') +
        (mastered ? '<p class="fde-meta">أتقنت لحد دلوقتي: ' + mastered + ' سؤال.</p>' : '') +
        (open.length ? '<button type="button" class="fde-cta" data-act="early">اتدرّب دلوقتي برضه (' + open.length + ')</button>' : '') +
        '</div>');
      var b = overlay.querySelector('[data-act="early"]');
      if (b) b.onclick = function () { openReview(true); };
      return;
    }
    if (session.i >= session.queue.length) {
      overlayShell(
        '<div class="fde-empty"><img src="/assets/fd-illus/foundation.svg" alt="رسم تعبيري لدرجات صاعدة ونجمة" width="320" height="180">' +
        '<h3>خلصت مراجعة النهاردة</h3><p>جاوبت صح ' + session.right + ' من ' + session.queue.length + '.' +
        (dueList().length ? ' لسه فيه ' + dueList().length + ' مستحقة.' : ' اللي جاوبته صح هيرجع بعد ٣ أيام، وبعدين تأكيد أخير بعد ٧ أيام.') + '</p>' +
        '<button type="button" class="fde-cta" data-act="close">تمام، اقفل</button></div>');
      overlay.querySelector('[data-act="close"]').onclick = closeOverlay;
      return;
    }
    var m = session.queue[session.i];
    session.answered = false;
    var meta = [GRADES[m.grade] || '', SECS[m.section] || ''].filter(Boolean).join(' — ');
    var opts = (m.options || []).filter(function (o) { return o; });
    var isMcq = opts.length >= 2 && opts.indexOf(m.correct) > -1;
    var head =
      '<p class="fde-meta">' + (session.early ? 'تدريب مبكر • ' : '') +
      'سؤال ' + (session.i + 1) + ' من ' + session.queue.length +
      (m.confirm ? ' • تأكيد أخير' : '') + (meta ? ' • ' + esc(meta) : '') +
      ' • غلطت فيه ' + m.wrongs + ' مرة</p>' +
      '<div class="fde-progress" role="progressbar" aria-valuenow="' + Math.round(session.i / session.queue.length * 100) + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + Math.round(session.i / session.queue.length * 100) + '%"></i></div>' +
      '<h3 class="fde-q" dir="auto">' + esc(m.q) + '</h3>';
    if (isMcq) {
      overlayShell(head + '<div class="fde-opts">' +
        shuffle(opts).map(function (o) {
          return '<button type="button" class="fde-opt" dir="auto" data-v="' + esc(o) + '">' + esc(o) + '</button>';
        }).join('') + '</div><div class="fde-fb" aria-live="polite"></div>');
      [].forEach.call(overlay.querySelectorAll('.fde-opt'), function (btn) {
        btn.onclick = function () { answerReview(m, btn.getAttribute('data-v'), btn); };
      });
    } else {
      overlayShell(head +
        '<label class="fde-label" for="fde-typed">اكتب الإجابة الصح</label>' +
        '<input id="fde-typed" class="fde-input" dir="auto" autocomplete="off" placeholder="اكتب إجابتك هنا">' +
        '<div class="fde-actions"><button type="button" class="fde-cta" data-act="check">تحقق</button>' +
        '<button type="button" class="fde-ghost" data-act="reveal">مش عارف، شوف الإجابة</button></div>' +
        '<div class="fde-fb" aria-live="polite"></div>');
      var inp = overlay.querySelector('#fde-typed');
      overlay.querySelector('[data-act="check"]').onclick = function () {
        if (session.answered) return;
        var ok = normAns(inp.value) && normAns(inp.value) === normAns(m.correct);
        answerReview(m, ok ? m.correct : (inp.value || ''), null);
      };
      overlay.querySelector('[data-act="reveal"]').onclick = function () {
        if (!session.answered) answerReview(m, '', null);
      };
      inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') overlay.querySelector('[data-act="check"]').click(); });
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
    }
  }
  function answerReview(m, picked, btn) {
    if (!session || session.answered) return;
    session.answered = true;
    var ok = picked === m.correct;
    var now = Date.now();
    recordAnswer(ok, m.grade, 'review');
    stats.reviews += 1; today().r += 1; saveStats();
    if (ok) {
      session.right += 1;
      if (m.confirm) { m.done = true; m.due = null; m.confirm = false; }
      else {
        m.rights += 1; m.stage += 1;
        if (m.rights >= 2) { m.mastered = true; m.confirm = true; m.due = now + 7 * DAY; }
        else m.due = now + 3 * DAY;
      }
    } else {
      m.wrongs += 1; m.rights = 0; m.stage = 0;
      m.mastered = false; m.confirm = false; m.done = false;
      m.picked = String(picked || '').slice(0, 200);
      m.due = now + DAY;
    }
    m.last = now;
    saveMistakes();
    /* paint verdict */
    [].forEach.call(overlay.querySelectorAll('.fde-opt'), function (b) {
      b.disabled = true;
      if (b.getAttribute('data-v') === m.correct) b.classList.add('is-right');
      else if (b === btn) b.classList.add('is-wrong');
    });
    var fb = overlay.querySelector('.fde-fb');
    if (fb) {
      fb.innerHTML = '<p class="' + (ok ? 'fde-ok' : 'fde-no') + '">' +
        (ok
          ? (m.done ? 'صح! أتقنت السؤال ده خلاص.' : m.mastered ? 'صح للمرة التانية! هيجيلك تأكيد أخير بعد ٧ أيام.' : 'صح! هيرجعلك بعد ٣ أيام عشان يثبت.')
          : 'الإجابة الصح: <b dir="auto">' + esc(m.correct) + '</b> — هيرجعلك بكرة.') + '</p>' +
        '<button type="button" class="fde-cta" data-act="next">' +
        (session.i + 1 >= session.queue.length ? 'شوف النتيجة' : 'السؤال اللي بعده') + '</button>';
      fb.querySelector('[data-act="next"]').onclick = function () { session.i += 1; renderReview(); };
    }
  }

  /* ---------- report / parent summary ---------- */
  function pct(a, c) { return a ? Math.round(c / a * 100) : 0; }
  function summary() {
    var due = dueList().length, open = openList().length;
    var mastered = mistakes.filter(function (m) { return m.mastered || m.done; }).length;
    return { sessions: stats.sessions, answered: stats.answered, correct: stats.correct,
      accuracy: pct(stats.answered, stats.correct), games: stats.games, reviews: stats.reviews,
      streak: streak(), bestStreak: bestStreak(), due: due, open: open, mastered: mastered };
  }
  function exportText() {
    var s = summary();
    var lines = ['تقرير تقدم فصلنا — ' + dayKey(), ''];
    lines.push('جلسات المذاكرة: ' + s.sessions);
    lines.push('أسئلة اتجاوبت: ' + s.answered + ' (صح ' + s.correct + ' — ' + s.accuracy + '٪)');
    lines.push('ألعاب اتلعبت: ' + s.games);
    lines.push('أيام متتالية: ' + s.streak + ' (أحسن سلسلة: ' + s.bestStreak + ')');
    lines.push('مراجعة الأخطاء: ' + s.open + ' محفوظة، ' + s.due + ' مستحقة النهاردة، ' + s.mastered + ' اتقنت');
    var gs = Object.keys(stats.perGrade).filter(function (g) { return stats.perGrade[g].a > 0; });
    if (gs.length) {
      lines.push('', 'حسب الصف:');
      gs.forEach(function (g) {
        var b = stats.perGrade[g];
        lines.push('- ' + (GRADES[g] || g) + ': ' + b.a + ' سؤال، ' + pct(b.a, b.c) + '٪ صح، ' + b.g + ' لعبة');
      });
    }
    var weak = openList().slice().sort(function (a, b) { return b.wrongs - a.wrongs; }).slice(0, 5);
    if (weak.length) {
      lines.push('', 'أكتر أسئلة بيغلط فيها:');
      weak.forEach(function (m) { lines.push('- ' + m.q + ' ← الصح: ' + m.correct); });
    }
    lines.push('', 'من منصة فصلنا — ملعب الإنجليزي');
    return lines.join('\n');
  }

  /* ---------- cards on home / me / report ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function reviewCard() {
    var s = summary();
    var c = el('section', 'fde-card fde-review-card',
      '<h3>مراجعة أخطائي' + (s.due ? ' <span class="fde-badge">' + s.due + ' مستحقة</span>' : '') + '</h3>' +
      '<p>' + (s.open
        ? 'عندك ' + s.open + ' سؤال غلطت فيهم محفوظين، و' + s.due + ' منهم مستحقين المراجعة النهاردة. جاوب صح مرتين وتتقن السؤال.'
        : 'أي سؤال تغلط فيه في كويز أو امتحان أو لعبة هيتسجل هنا ويرجعلك بعد يوم، وبعدين ٣، وبعدين ٧ أيام لحد ما تتقنه.') +
      (s.mastered ? ' أتقنت ' + s.mastered + ' سؤال لحد دلوقتي.' : '') + '</p>');
    var b = el('button', 'fde-cta', s.due ? 'راجع المستحق دلوقتي' : (s.open ? 'افتح المراجعة' : 'اعرف بتشتغل إزاي'));
    b.type = 'button'; b.onclick = function () { openReview(false); };
    c.appendChild(b);
    return c;
  }
  function reportCard() {
    var s = summary();
    var c = el('section', 'fde-card fde-report-card', '<h3>تقرير تقدمي</h3>');
    if (!s.answered && !s.games) {
      c.innerHTML += '<p>لسه مفيش نشاط متسجل. أول ما تحل أسئلة أو تلعب، التقرير هيتبني هنا من نشاطك الحقيقي: أسئلة، نسبة صح، ألعاب، وأيام متتالية.</p>';
    } else {
      c.innerHTML += '<div class="fde-stats">' +
        [['جلسة', s.sessions], ['سؤال اتجاوب', s.answered], ['نسبة الصح', s.accuracy + '٪'],
         ['لعبة', s.games], ['يوم متتالي', s.streak], ['أحسن سلسلة', s.bestStreak]]
          .map(function (x) { return '<div class="fde-stat"><b>' + x[1] + '</b><span>' + x[0] + '</span></div>'; }).join('') +
        '</div>';
      /* last 7 days */
      var bars = '', max = 1, vals = [];
      for (var i = 6; i >= 0; i--) {
        var k = dayKey(Date.now() - i * DAY), d = stats.days[k] || { a: 0, g: 0 };
        vals.push({ k: k, v: d.a + d.g }); if (d.a + d.g > max) max = d.a + d.g;
      }
      bars = vals.map(function (x) {
        return '<div class="fde-bar" title="' + x.k + ': ' + x.v + '"><i style="height:' + Math.max(4, Math.round(x.v / max * 100)) + '%"></i><span>' + x.k.slice(8) + '</span></div>';
      }).join('');
      c.innerHTML += '<p class="fde-meta">نشاط آخر ٧ أيام (أسئلة + ألعاب)</p><div class="fde-bars">' + bars + '</div>';
      /* per grade */
      var gs = Object.keys(stats.perGrade).filter(function (g) { return stats.perGrade[g].a > 0 || stats.perGrade[g].g > 0; });
      if (gs.length) {
        c.innerHTML += '<p class="fde-meta">حسب الصف</p>' + gs.map(function (g) {
          var b = stats.perGrade[g], p = pct(b.a, b.c);
          return '<div class="fde-grade"><span>' + esc(GRADES[g] || g) + '</span>' +
            '<div class="fde-progress"><i style="width:' + p + '%"></i></div>' +
            '<b>' + (b.a ? p + '٪' : '—') + '</b><small>' + b.a + ' سؤال • ' + b.g + ' لعبة</small></div>';
        }).join('');
      }
    }
    var row = el('div', 'fde-actions');
    var copy = el('button', 'fde-cta', 'انسخ تقرير لولي الأمر'); copy.type = 'button';
    copy.onclick = function () {
      var t = exportText();
      function done() { toast('اتنسخ التقرير — الصقه في واتساب أو أي مكان.'); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(done, function () { fallbackCopy(t); done(); });
      } else { fallbackCopy(t); done(); }
    };
    row.appendChild(copy);
    if (navigator.share) {
      var sh = el('button', 'fde-ghost', 'شارك التقرير'); sh.type = 'button';
      sh.onclick = function () { navigator.share({ title: 'تقرير تقدم فصلنا', text: exportText() }).catch(function () {}); };
      row.appendChild(sh);
    }
    var dl = el('button', 'fde-ghost', 'نزّل التقرير'); dl.type = 'button';
    dl.onclick = function () {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([exportText()], { type: 'text/plain;charset=utf-8' }));
      a.download = 'faslna-report-' + dayKey() + '.txt';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    };
    row.appendChild(dl);
    c.appendChild(row);
    return c;
  }
  function fallbackCopy(t) {
    var ta = document.createElement('textarea');
    ta.value = t; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }
  function refreshCards() {
    [].forEach.call(document.querySelectorAll('.fde-review-card, .fde-report-card'), function (n) { n.remove(); });
    injectCards();
  }
  function injectCards() {
    var r = route(), root = document.getElementById('root');
    if (!root) return;
    if (r.length === 0) {
      if (!root.querySelector('.fde-review-card')) root.insertBefore(reviewCard(), root.firstChild);
    } else if (r[0] === 'me' || r[0] === 'report') {
      if (!root.querySelector('.fde-report-card')) root.insertBefore(reportCard(), root.firstChild);
      if (!root.querySelector('.fde-review-card')) root.insertBefore(reviewCard(), root.firstChild);
    }
  }

  /* ---------- performance: lazy cap for very long lists ---------- */
  var LAZY_CAP = 60, LAZY_MIN = 80;
  function lazyGuard(scope) {
    try {
      var containers = (scope || document).querySelectorAll(
        '.hub-cards, .hub-tiles, .gx-tiles, .hub-lessons, .hub-wslist, [class*="word-list"], [class*="cards-grid"]');
      [].forEach.call(containers, function (box) {
        if (box.closest('.fde-overlay') || box.closest('.hub-q')) return;
        var kids = [].filter.call(box.children, function (k) {
          return !k.classList.contains('fde-more') && k.tagName !== 'SCRIPT';
        });
        if (kids.length < LAZY_MIN) return;
        var shown = Number(box.getAttribute('data-fde-shown') || LAZY_CAP);
        if (shown >= kids.length) {
          kids.forEach(function (k) {
            if (k.getAttribute('data-fde-hidden')) { k.style.display = ''; k.removeAttribute('data-fde-hidden'); }
          });
          var oldBtn = box.querySelector(':scope > .fde-more');
          if (oldBtn) oldBtn.remove();
          return;
        }
        kids.forEach(function (k, i) {
          if (i >= shown) { k.style.display = 'none'; k.setAttribute('data-fde-hidden', '1'); }
          else if (k.getAttribute('data-fde-hidden')) { k.style.display = ''; k.removeAttribute('data-fde-hidden'); }
        });
        box.classList.add('fde-lazy');
        var btn = box.querySelector(':scope > .fde-more');
        if (!btn) {
          btn = el('button', 'fde-cta fde-more', '');
          btn.type = 'button';
          btn.onclick = function () {
            var cur = Number(box.getAttribute('data-fde-shown') || LAZY_CAP) + LAZY_CAP;
            box.setAttribute('data-fde-shown', String(cur));
            lazyGuard(document);
            var total = [].filter.call(box.children, function (k) {
              return !k.classList.contains('fde-more') && k.tagName !== 'SCRIPT';
            }).length;
            if (cur >= total) btn.remove();
          };
          box.appendChild(btn);
        }
        btn.textContent = 'عرض المزيد (' + (kids.length - shown) + ' باقي)';
      });
    } catch (e) { /* guard must never break rendering */ }
  }
  function uncapAll() {
    [].forEach.call(document.querySelectorAll('[data-fde-hidden]'), function (k) {
      k.style.display = ''; k.removeAttribute('data-fde-hidden');
    });
    [].forEach.call(document.querySelectorAll('.fde-lazy'), function (b) {
      b.setAttribute('data-fde-shown', '100000');
    });
    [].forEach.call(document.querySelectorAll('.fde-more'), function (b) { b.remove(); });
  }

  /* debounce plain (non-React) search inputs; React-controlled inputs are left
     untouched because re-dispatching input events fights their value tracking. */
  function debounceSearch() {
    [].forEach.call(document.querySelectorAll('input[type="search"], input.fdm-search'), function (inp) {
      if (inp.getAttribute('data-fde-deb')) return;
      var isReact = Object.keys(inp).some(function (k) { return k.indexOf('__react') === 0; });
      inp.setAttribute('data-fde-deb', isReact ? 'react-skip' : '1');
      if (isReact) return;
      var timer = 0, replaying = false;
      inp.addEventListener('input', function (ev) {
        if (replaying) return;
        ev.stopImmediatePropagation();
        clearTimeout(timer);
        timer = setTimeout(function () {
          replaying = true;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          replaying = false;
          if (inp.value.trim()) uncapAll(); /* searching must see every item */
        }, 180);
      }, true);
    });
  }

  /* ---------- wiring ---------- */
  var scanTimer = 0;
  function scheduleScan() {
    clearTimeout(scanTimer);
    scanTimer = setTimeout(function () {
      var root = document.getElementById('root') || document.body;
      scanVerdicts(root);
      injectCards();
      lazyGuard(document);
      debounceSearch();
    }, 250);
  }
  function start() {
    var root = document.getElementById('root') || document.body;
    if (window.MutationObserver && root) {
      new MutationObserver(function (muts) {
        var need = false;
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === 'attributes' && m.target.classList &&
              (m.target.classList.contains('is-right') || m.target.classList.contains('is-wrong') ||
               m.target.classList.contains('hub-fb'))) { scanVerdicts(m.target.closest('.hub-q') || m.target); }
          else need = true;
        }
        if (need) scheduleScan();
      }).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }
    window.addEventListener('hashchange', function () {
      recordVisit();
      setTimeout(scheduleScan, 350);
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && overlay) closeOverlay();
    });
    recordVisit();
    setTimeout(scheduleScan, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  /* public API for future activities / integration */
  window.FDEngine = {
    version: 1,
    openReview: openReview,
    closeReview: closeOverlay,
    recordMistake: recordMistake,
    recordAnswer: recordAnswer,
    recordGame: recordGame,
    summary: summary,
    exportText: exportText,
    mistakes: function () { return mistakes.slice(); },
    due: function () { return dueList().slice(); },
    stats: function () { return JSON.parse(JSON.stringify(stats)); }
  };
})();
