/* The reason line, everywhere the app grades an answer.
   The question screens are drawn by the built app, which has no source in this repo, so the
   reason is attached to the rendered card instead of being rendered by the app: when a
   verdict (.hub-fb) appears, the question's own text is matched against the grade's data file
   and the row's `why` is written under it. A row without a reason gets nothing - no blank
   line, no "being written" filler. A needs-key row never reaches here, because the app never
   grades it. English inside the Arabic sentence is isolated with <bdi> so the line reads
   right-to-left without the Latin runs flipping the order. */
(function () {
  'use strict';
  var FILES = {
    prep1: ['elmoasser-questions-prep1.json', 'elmoasser-typed-prep1.json'],
    prep2: ['elmoasser-questions-prep2.json', 'elmoasser-typed-prep2.json'],
    prep3: ['elmoasser-questions-prep3.json', 'elmoasser-typed-prep3.json'],
    prim4: ['elmoasser-questions-prim4.json', 'elmoasser-typed-prim4.json'],
    prim5: ['elmoasser-questions-prim5.json', 'elmoasser-typed-prim5.json'],
    prim6: ['elmoasser-merged-p6.json'],
    sec3: ['elmoasser-questions-sec3.json', 'elmoasser-typed-sec3.json']
  };
  var CACHE = {};          /* grade -> {normPrompt: why} */
  var PENDING = {};        /* grade -> promise */

  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')      /* Arabic diacritics + tatweel */
      .replace(/[\u201C\u201D\u2018\u2019"']/g, ' ')       /* quotes around a gap or a word */
      .replace(/^\s*[0-9\u0660-\u0669]+\s*[.)\-:]?\s*/, '')  /* leading numbering */
      .replace(/[.…]+/g, ' ')                            /* dotted gaps and ellipses */
      .replace(/[\u061F?]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* Arabic sentence, Latin words kept in their own direction run */
  function rtlHtml(s) {
    var out = '', i = 0, t = String(s == null ? '' : s);
    var re = /[A-Za-z][A-Za-z0-9'’.\-]*(?:[ \u00A0][A-Za-z0-9'’.\-]+)*/g, m;
    while ((m = re.exec(t))) {
      out += esc(t.slice(i, m.index));
      out += '<bdi dir="ltr">' + esc(m[0]) + '</bdi>';
      i = m.index + m[0].length;
    }
    return out + esc(t.slice(i));
  }
  function gradeNow() {
    var r = (location.hash || '').replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
    for (var i = 0; i < r.length; i++) if (FILES[r[i]]) return r[i];
    return '';
  }
  function ensure(g) {
    if (CACHE[g]) return Promise.resolve(CACHE[g]);
    if (PENDING[g]) return PENDING[g];
    var map = {}, files = FILES[g] || [];
    PENDING[g] = Promise.all(files.map(function (f) {
      return fetch('/' + f + '?v=why1', { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    })).then(function (list) {
      list.forEach(function (rows) {
        (rows || []).forEach(function (row) {
          var why = String(row && row.why || '').trim();
          if (!why) return;
          var raw = String(row.q || row.prompt || '');
          var k = norm(raw);
          if (k && !map[k]) map[k] = why;
          /* a short prefix key catches the screen's own trimming and punctuation differences */
          if (k.length > 25 && !map['~' + k.slice(0, 25)]) map['~' + k.slice(0, 25)] = why;
          /* a block row is printed as one prompt but the screen splits it into its numbered
             lines, so each line is a key of its own: a True/False card taken out of a block
             still finds the block's reason. */
          if (raw.indexOf('\n') > -1) {
            raw.split('\n').forEach(function (ln) {
              var lk = norm(ln);
              if (lk && lk.length > 8 && !map[lk]) map[lk] = why;
            });
          }
        });
      });
      CACHE[g] = map;
      try { window.__fdWhyMap = map; } catch (e) {}
      return map;
    });
    return PENDING[g];
  }
  /* the screen trims, re-punctuates and sometimes re-splits a printed question, so an exact key
     is not always there; this walks the map once and takes the first key that starts the same
     way, which is cheap at a few thousand rows and only runs on a card that was just graded. */
  function scan(map, key) {
    var p = key.slice(0, 22);
    if (p.length < 12) return '';
    for (var k in map) {
      if (k.charAt(0) === '~') continue;
      if (k.indexOf(p) === 0 || key.indexOf(k.slice(0, 22)) === 0) return map[k];
    }
    return '';
  }
  function attach(fb) {
    var box = fb.closest ? fb.closest('.hub-q') : null;
    if (!box || box.getAttribute('data-fdwhy')) return;
    box.setAttribute('data-fdwhy', '1');
    var line = box.querySelector('.hub-qline');
    var key = norm(line ? line.textContent : '');
    /* the card prints its own label («فهم · صفحة ١٠») inside the same line as the stem, so the
       key starts at the first Latin letter - the printed stem is English on every grade. */
    var first = key.search(/[a-z]/);
    if (first > 0) key = key.slice(first);
    var g = gradeNow();
    if (!g || !key) return;
    ensure(g).then(function (map) {
      var why = map[key] || map['~' + key.slice(0, 25)] || scan(map, key);
      try { window.__fdWhyLast = { key: key, hit: !!why, size: Object.keys(map).length }; } catch (e) {}
      if (!why) return;
      if (box.querySelector('.fd-why')) return;
      var d = document.createElement('div');
      d.className = 'fd-why';
      d.dir = 'rtl';
      d.style.cssText = 'margin-top:8px;padding:8px 10px;border-radius:12px;background:#f6f1ff;font-size:14px;line-height:1.7;text-align:right';
      d.innerHTML = rtlHtml(why);
      var host = box.querySelector('.hub-fb') || fb;
      if (host && host.parentNode) host.parentNode.insertBefore(d, host.nextSibling);
      else box.appendChild(d);
    }).catch(function () {});
  }

  /* the app prints each option with its own letter («a. Hybrid»); the card now shows the letter
     in its own disc, so the printed one is dropped rather than read twice. */
  function trimLetters(root) {
    [].slice.call((root || document).querySelectorAll('.hub-opt')).forEach(function (b) {
      var n = b.firstChild;
      if (!n || n.nodeType !== 3) return;
      var t = n.nodeValue.replace(/^\s*[a-eA-E]\s*[).]\s+/, '');
      if (t !== n.nodeValue) n.nodeValue = t;
    });
  }
  function scan() {
    trimLetters(document);
    [].slice.call(document.querySelectorAll('.hub-fb')).forEach(attach);
  }
  var t = null;
  function later() { clearTimeout(t); t = setTimeout(scan, 60); }
  document.addEventListener('click', function () { setTimeout(scan, 80); setTimeout(scan, 400); }, true);
  window.addEventListener('hashchange', function () { later(); });
  if (document.readyState !== 'loading') later(); else document.addEventListener('DOMContentLoaded', later);
  try {
    new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
})();
