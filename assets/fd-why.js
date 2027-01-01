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
      .toLowerCase()
      /* a stem that opens with a mark of its own («/ Maged : …», a dash, a bullet) has to key
         the same as the same stem without it, because the screen and the file disagree there */
      .replace(/^[^a-z\u0600-\u06FF0-9]+/, '');
  }
  /* an option set reduced to one comparable string: lower case, quotes and letters stripped,
     sorted, so the file's list and the screen's list agree whatever order they print in */
  function optSig(list) {
    if (!list || !list.length) return '';
    return list.map(function (o) {
      /* the screen prints each option with its own letter («c. -er»); the file holds the text
         alone. The letter goes before norm(), because norm() strips a leading dash but not a
         leading "c." - and the dash has to survive on both sides to compare equal. */
      return norm(String(o == null ? '' : o).replace(/^\s*[a-eA-E]\s*[).]\s+/, ''));
    }).filter(Boolean).sort().join('|');
  }
  /* a printed page number as plain Latin digits: the file holds "37", the card prints «صفحة ٣٧» */
  function pgNum(v) {
    var t = String(v == null ? '' : v).replace(/[\u0660-\u0669]/g, function (d) {
      return String(d.charCodeAt(0) - 0x0660);
    });
    var m = t.match(/[0-9]+/);
    return m ? m[0] : '';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* Arabic sentence, Latin kept in one direction run of its own.
     The run has to be the whole English stretch, not word by word: a paragraph's worth of
     separate one-word runs inside an RTL sentence comes out in reverse order, which is how
     «Healthy habits keep us strong» printed as «strong us keep habits Healthy». */
  var AR = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
  function rtlHtml(s) {
    var t = String(s == null ? '' : s), out = '', i = 0, n = t.length;
    while (i < n) {
      var isAr = AR.test(t.charAt(i)), j = i;
      while (j < n && AR.test(t.charAt(j)) === isAr) j++;
      var seg = t.slice(i, j);
      if (isAr) out += esc(seg);
      else {
        var m = seg.match(/^(\s*)([\s\S]*?)(\s*)$/);
        out += esc(m[1]) + (m[2] ? '<bdi dir="ltr">' + esc(m[2]) + '</bdi>' : '') + esc(m[3]);
      }
      i = j;
    }
    return out.replace(/\n/g, '<br>');
  }
  function arDigits(n) {
    return String(n == null ? '' : n).replace(/[0-9]/g, function (d) {
      return String.fromCharCode(0x0660 + (+d));
    });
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
    function push(key, val) { (map[key] = map[key] || []).push(val); }
    PENDING[g] = Promise.all(files.map(function (f) {
      return fetch('/' + f + '?v=why10', { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    })).then(function (list) {
      list.forEach(function (rows) {
        (rows || []).forEach(function (row) {
          var why = String(row && row.why || '').trim();
          if (!why) return;
          var oo = row.o || [];
          var aa = row.a;
          var atxt = '';
          if (aa != null) {
            var as = String(aa).trim();
            atxt = (/^[0-9]+$/.test(as) && +as < oo.length) ? String(oo[+as]) : as;
          }
          var val = { w: why, p: String(row.sb == null ? '' : row.sb).trim(), a: atxt };
          var raw = String(row.q || row.prompt || '');
          var k = norm(raw);
          if (k && !map[k]) map[k] = val;
          /* the same printed stem can appear on two pages with different options, and then the
             two rows explain different answers. A stem+options key keeps each row's reason on
             its own card; the plain stem key above stays as the fallback. */
          var sig = optSig(oo);
          /* These two keys can be shared by rows that explain different answers, so they hold a
             list and the card's own marked answer picks the right one. Storing only the first
             row was what put one question's reason under another's. */
          if (k && sig) push('\u00a7' + k + '||' + sig, val);
          var pn = pgNum(row.sb);
          if (k && pn) push('\u00b6' + k + '||' + pn, val);
          if (k && atxt) push('\u00b7' + k + '||' + norm(atxt), val);
          /* a short prefix key catches the screen's own trimming and punctuation differences */
          if (k.length > 25 && !map['~' + k.slice(0, 25)]) map['~' + k.slice(0, 25)] = val;
          /* a block row is printed as one prompt but the screen splits it into its numbered
             lines, so each line is a key of its own: a True/False card taken out of a block
             still finds the block's reason. */
          if (raw.indexOf('\n') > -1) {
            raw.split('\n').forEach(function (ln) {
              var lk = norm(ln);
              if (lk && lk.length > 8 && !map[lk]) map[lk] = val;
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
      if (k.charAt(0) === '~' || k.charAt(0) === '\u00a7' || k.charAt(0) === '\u00b6' || k.charAt(0) === '\u00b7') continue;
      if (k.indexOf(p) === 0 || key.indexOf(k.slice(0, 22)) === 0) return map[k];
    }
    return '';
  }
  function revealed(box) {
    if (box.querySelector('.hub-fb')) return true;
    var graded = box.querySelector('.hub-opt.is-right,.hub-opt.is-wrong');
    return !!graded;
  }
  function attach(box) {
    if (!box || box.getAttribute('data-fdwhy')) return;
    if (!revealed(box)) return;
    box.setAttribute('data-fdwhy', '1');
    var line = box.querySelector('.hub-qline') || box.querySelector('.hub-qtitle') || box.querySelector('.hub-en');
    var key = norm(line ? line.textContent : '');
    /* the card prints its own label («فهم · صفحة ١٠») inside the same line as the stem, so the
       key starts at the first Latin letter - the printed stem is English on every grade. */
    var first = key.search(/[a-z]/);
    if (first > 0) key = key.slice(first);
    var g = gradeNow();
    if (!g || !key) return;
    ensure(g).then(function (map) {
      var domSig = optSig([].slice.call(box.querySelectorAll('.hub-opt')).map(function (b) {
        return b.textContent || '';
      }));
      var lab = (line ? line.textContent : '') || box.textContent || '';
      var lm = lab.match(/\u0635\u0641\u062d\u0629\s*([\u0660-\u0669 0-9]+)/);
      var domPage = lm ? pgNum(lm[1]) : '';
      var rightEl = box.querySelector('.hub-opt.is-right');
      var domRight = rightEl ? norm(rightEl.textContent) : '';
      /* a candidate list is settled by the option the card marked right: the row that explains
         that answer is the row this card belongs to. One candidate means no choice to make. */
      function pick(list) {
        if (!list || !list.length) return null;
        if (list.length === 1) return list[0];
        if (domRight) {
          for (var i = 0; i < list.length; i++) if (norm(list[i].a) === domRight) return list[i];
        }
        return null;
      }
      var hit = pick(domPage && map['\u00b6' + key + '||' + domPage])
        || pick(domSig && map['\u00a7' + key + '||' + domSig])
        || pick(domRight && map['\u00b7' + key + '||' + domRight])
        || map[key] || map['~' + key.slice(0, 25)] || scan(map, key);
      var why = hit ? hit.w : '';
      try { window.__fdWhyLast = { key: key, hit: !!why, size: Object.keys(map).length, grade: g }; } catch (e) {}
      if (!why) return;
      if (box.querySelector('.fd-why')) return;
      /* رابعة's questions live baked inside the built app and, on a handful of items, that copy
         keys a different option than the source we hold. A reason printed under a screen that
         just marked the wrong option right would be worse than no reason, so the line appears
         only where the marked answer is the one the reason explains. */
      if (g === 'prim4') {
        var right = box.querySelector('.hub-opt.is-right');
        if (right && norm(right.textContent) !== norm(hit.a)) {
          try {
            window.__fdWhySkip = (window.__fdWhySkip || 0) + 1;
            window.__fdWhySkipLast = { key: key, marked: norm(right.textContent), source: norm(hit.a) };
          } catch (e) {}
          return;
        }
      }
      var d = document.createElement('div');
      d.className = 'fd-why';
      d.dir = 'rtl';
      d.style.cssText = 'margin-top:8px;padding:8px 10px;border-radius:12px;background:#f6f1ff;font-size:14px;line-height:1.7;text-align:right;word-break:normal;overflow-wrap:break-word;hyphens:none;unicode-bidi:isolate';
      /* On رابعة the answer is the book's own key, so the answer is not ours to label - the
         explanation is. The label sits above the reason and carries the printed page. */
      if (g === 'prim4') {
        var lab = document.createElement('div');
        lab.className = 'fd-why-src';
        lab.dir = 'rtl';
        lab.style.cssText = 'font-size:12px;font-weight:700;color:#5b5470;margin-bottom:4px';
        lab.textContent = 'الشرح بصياغتنا' + (hit.p ? ' · ص ' + '⁦' + arDigits(hit.p) + '⁩' : '');
        d.appendChild(lab);
      }
      d.insertAdjacentHTML('beforeend', rtlHtml(why));
      var host = box.querySelector('.hub-fb') || box.querySelector('.hub-opts') || null;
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
    [].slice.call(document.querySelectorAll('.hub-q')).forEach(function (box) {
      if (box.querySelector('.hub-fb') || box.querySelector('.hub-opt.is-right,.hub-opt.is-wrong')) attach(box);
    });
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
