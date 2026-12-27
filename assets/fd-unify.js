/* Faslna points/badges unification (additive; deletes no content, touches no photo).
 *
 * Systems found in the app and how they are unified here:
 *  1) Device XP  — localStorage "fd-log" {d:{day:{...ok}}, xp, t:{...}, b:[]}
 *     written by the bundle (FDEvt) and by fd-fixes record(). Level in the
 *     bundle = floor(xp/100)+1; 12 badges (FDbadges) derive from fd-log.t,
 *     fd-path, fd-exams and the mission streak (days with ok=1).
 *  2) Legacy mirrors — "fd-points"/"fd-score" read by fd-modern's profile
 *     card. fd-fixes writes fd-points, the bundle does not, so the mirror
 *     went stale and fd-modern also used level=floor(pts/500)+1 and the
 *     daily-challenge streak: three different numbers for one student.
 *  3) Account points — Firestore users/{uid}.points/weekPoints/badges[]
 *     (award() in the bundle, leaderboard in profiles/board). NOT merged
 *     into device XP: merging would double-count and inflate the ranking.
 *     This layer only reports whether an account session exists locally.
 *  4) Pre-school stars — "fd:pre:stars", a separate reward for little kids;
 *     reported, never converted into XP.
 *
 * Canonical display values: xp = max(fd-log.xp, fd-points, fd-score)
 * (a higher mirror means fd-log was lost/reset; restoring it preserves
 * earned points), level = floor(xp/100)+1 (bundle rule), streak = max of
 * mission streak, daily-challenge streak and fd-engine activity streak,
 * badges = the bundle's 12 definitions recomputed from the same sources.
 * Mirrors are rewritten from the canonical xp so every reader agrees.
 */
(function () {
  'use strict';
  if (window.__FDUNIFY) return; window.__FDUNIFY = 1;

  function load(k, dflt) {
    try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? dflt : v; }
    catch (e) { return dflt; }
  }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function num(v) { v = parseFloat(v); return isFinite(v) && v > 0 ? Math.floor(v) : 0; }
  function dayKey(t) {
    var d = new Date(t || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }
  function streakFromDays(days) { /* days: { 'YYYY-MM-DD': truthy } */
    var n = 0, t = Date.now();
    if (!days[dayKey(t)]) t -= 864e5; /* today not done yet: streak still alive */
    while (days[dayKey(t)]) { n++; t -= 864e5; if (n > 3660) break; }
    return n;
  }

  function readLog() {
    var L = load('fd-log', null);
    if (!L || typeof L !== 'object' || !L.d) L = { d: {}, xp: 0, t: {}, b: [] };
    if (!L.t) L.t = {};
    if (!Array.isArray(L.b)) L.b = [];
    L.xp = num(L.xp);
    return L;
  }

  /* The bundle's 12 badges (FDbadges), same thresholds and sources. */
  function badges(L, missionStreak) {
    var t = L.t || {};
    var path = load('fd-path', []); if (!Array.isArray(path)) path = [];
    var exams = load('fd-exams', []); if (!Array.isArray(exams)) exams = [];
    var bestExam = exams.reduce(function (m, x) { return Math.max(m, num(x && x.pct)); }, 0);
    var defs = [
      ['first', '👣', 'أول خطوة', Object.keys(t).length ? 1 : 0, 1],
      ['cards100', '🃏', '١٠٠ كارت', num(t.c), 100],
      ['q50', '❓', '٥٠ سؤال', num(t.q), 50],
      ['qc30', '🎯', 'دقة عالية', num(t.qc), 30],
      ['streak3', '🔥', '٣ أيام', missionStreak, 3],
      ['streak7', '🌋', 'أسبوع كامل', missionStreak, 7],
      ['hand10', '✍️', 'صاحب خط', num(t.h), 10],
      ['pron15', '🎤', 'نطق', num(t.pr), 15],
      ['path6', '🛤️', 'قارئ', path.length, 6],
      ['exam1', '📝', 'مختبر', num(t.ex), 1],
      ['exam90', '🏆', 'ممتاز', bestExam, 90],
      ['xp500', '💎', '٥٠٠ نقطة', L.xp, 500]
    ];
    return defs.map(function (d) {
      return { id: d[0], icon: d[1], name: d[2], value: d[3], need: d[4], earned: d[3] >= d[4] };
    });
  }

  function summary() {
    var L = readLog();
    var mirror = Math.max(num(load('fd-points', 0)), num(load('fd-score', 0)));
    var xp = Math.max(L.xp, mirror);

    var missionDays = {};
    Object.keys(L.d).forEach(function (k) { if (L.d[k] && L.d[k].ok) missionDays[k] = 1; });
    var missionStreak = streakFromDays(missionDays);

    var daily = load('fd-daily', {}) || {};
    var dailyDays = {};
    (Array.isArray(daily.days) ? daily.days : []).forEach(function (k) { dailyDays[k] = 1; });
    if (daily.last) dailyDays[daily.last] = 1;
    var dailyStreak = Math.max(num(daily.streak), streakFromDays(dailyDays));

    var eng = load('fd-eng-stats-v1', {}) || {};
    var engDays = {};
    Object.keys(eng.days || {}).forEach(function (k) {
      var d = eng.days[k]; if (d && (d.a > 0 || d.g > 0 || d.r > 0)) engDays[k] = 1;
    });
    var engineStreak = streakFromDays(engDays);

    var bl = badges({ xp: xp, t: L.t }, missionStreak);
    var session = load('loc:session', null);
    return {
      xp: xp,
      level: Math.floor(xp / 100) + 1,
      levelProgress: xp % 100,
      toNextLevel: 100 - (xp % 100),
      streak: Math.max(missionStreak, dailyStreak, engineStreak),
      streaks: { mission: missionStreak, daily: dailyStreak, activity: engineStreak },
      badges: bl,
      badgesEarned: bl.filter(function (b) { return b.earned; }).length,
      badgesTotal: bl.length,
      stars: num(localStorage.getItem('fd:pre:stars')),
      accountLinked: !!(session && session.uid),
      updatedAt: Date.now()
    };
  }

  function unify() {
    var s = summary();
    /* write canonical xp back to every device reader (never lowers a value) */
    var L = readLog();
    if (L.xp !== s.xp) { L.xp = s.xp; save('fd-log', L); }
    save('fd-points', s.xp);
    save('fd-score', s.xp);
    save('fd-unified-v1', s);

    document.querySelectorAll('[data-fd-points]').forEach(function (e) { e.textContent = s.xp; });
    document.querySelectorAll('[data-fd-level]').forEach(function (e) { e.textContent = s.level; });
    document.querySelectorAll('[data-fd-streak]').forEach(function (e) { e.textContent = s.streak; });
    document.querySelectorAll('[data-fd-badges]').forEach(function (e) {
      e.textContent = s.badgesEarned + ' / ' + s.badgesTotal;
    });
    document.querySelectorAll('[data-fd-stars]').forEach(function (e) { e.textContent = s.stars; });

    /* fd-modern profile card: same card, canonical numbers (was /500 level,
       stale fd-points mirror and daily-only streak). Adds one badges stat. */
    document.querySelectorAll('.fdm-profile').forEach(function (card) {
      var stats = card.querySelectorAll('.fdm-stat b');
      if (stats[0]) stats[0].textContent = s.xp;
      if (stats[1]) stats[1].textContent = s.streak;
      if (stats[2]) stats[2].textContent = s.level;
      var bar = card.querySelector('.fdm-progress');
      if (bar) {
        bar.setAttribute('aria-valuenow', s.levelProgress);
        var fill = bar.querySelector('i'); if (fill) fill.style.width = s.levelProgress + '%';
      }
      var p = card.querySelector('p');
      if (p && /نقطة للمستوى/.test(p.textContent)) {
        p.textContent = 'فاضل ' + s.toNextLevel + ' نقطة للمستوى اللي جاي.';
      }
      var wrap = card.querySelector('.fdm-stats');
      if (wrap && !wrap.querySelector('[data-fd-badges-stat]')) {
        var d = document.createElement('div');
        d.className = 'fdm-stat'; d.setAttribute('data-fd-badges-stat', '1');
        d.innerHTML = '<b></b><span>وسام</span>';
        wrap.appendChild(d);
      }
      var bb = card.querySelector('[data-fd-badges-stat] b');
      if (bb) bb.textContent = s.badgesEarned + '/' + s.badgesTotal;
    });

    try { window.dispatchEvent(new CustomEvent('fd-unified', { detail: s })); } catch (e) {}
    return s;
  }

  window.FDUnify = {
    unify: unify,
    summary: summary,
    points: function () { return summary().xp; },
    level: function () { return summary().level; },
    streak: function () { return summary().streak; },
    badges: function () { return summary().badges; }
  };

  /* Exact-duplicate questions inside one pool skew random selection
     (placement-pool, games-questions, question-bank). Files keep every
     question; the served pool is deduped in memory, first copy wins. */
  if (window.fetch && !window.__FDUNIFY_FETCH) {
    window.__FDUNIFY_FETCH = 1;
    var _fetch = window.fetch;
    var POOL = /(placement-pool|games-questions|question-bank|mock-pool)\.json/;
    function dedup(node) {
      if (Array.isArray(node)) {
        var seen = {}, out = [];
        node.forEach(function (item) {
          if (item && typeof item.q === 'string' && Array.isArray(item.o || item.options)) {
            var key = item.q.replace(/\s+/g, ' ').trim().toLowerCase() + '|' +
              (item.o || item.options).join('|').toLowerCase();
            if (seen[key]) return;
            seen[key] = 1;
          }
          out.push(dedup(item));
        });
        return out;
      }
      if (node && typeof node === 'object') {
        var copy = {};
        Object.keys(node).forEach(function (k) { copy[k] = dedup(node[k]); });
        return copy;
      }
      return node;
    }
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var p = _fetch.call(this, input, init);
      if (!POOL.test(url)) return p;
      return p.then(function (res) {
        if (!res || !res.ok) return res;
        return res.clone().json().then(function (data) {
          return new Response(JSON.stringify(dedup(data)), {
            status: res.status, statusText: res.statusText,
            headers: { 'Content-Type': 'application/json' }
          });
        }).catch(function () { return res; });
      });
    };
  }

  /* Dictionary count from the data itself (cards-data.json), not hard-coded. */
  function dictCount() {
    fetch('/cards-data.json', { cache: 'force-cache' }).then(function (r) { return r.json(); })
      .then(function (d) {
        var n = 0;
        Object.values(d).forEach(function (v) {
          if (Array.isArray(v)) v.forEach(function (u) {
            if (u && Array.isArray(u.w)) n += u.w.length;
          });
        });
        window.FDDictionaryCount = n;
        document.querySelectorAll('[data-fd-dict-count]').forEach(function (e) {
          e.textContent = n.toLocaleString('ar-EG');
        });
      }).catch(function () {});
  }

  addEventListener('storage', unify);
  addEventListener('hashchange', function () { setTimeout(unify, 450); });
  document.addEventListener('DOMContentLoaded', function () { unify(); dictCount(); });
  setTimeout(unify, 700);
  setInterval(unify, 4000);
})();
