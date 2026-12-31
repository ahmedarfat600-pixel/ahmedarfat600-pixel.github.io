/* fd-numerals.js — two facts drive this file.
   1. The app writes LATIN digits in its DOM; "Playpen Arabic" maps them to Arabic-Indic glyphs and
      draws ٣ (U+0663) as a hook that reads as ٢, while Cairo shows Latin digits as Latin. So the
      same number looks Arabic-Indic on one element and Latin on the next, and ٣ is misread.
   2. The rule: a number inside an Arabic sentence is Arabic-Indic; Latin digits stay only inside
      text that is itself English (the book's own headings, SB page numbers, file names).
   HOW IT WORKS, and why it is written this way: the first version replaced each number with a
   <span>, and that broke React — the framework still held the old text node, so when a value
   changed (a quiz counter going 0 to 1) React wrote into a node that was no longer on screen and
   the number stayed frozen. So the text is converted IN PLACE, in the same text node, never
   replaced, and the observer also watches characterData so a React re-render that writes Latin
   back gets converted again. Only the font of a pure-number element is changed, by a class.
   Deliberately NOT touched: attributes (href, src, data-*, value), hash routes, query strings,
   storage keys, <script>/<style>/<code>/<pre>, inputs and other editable controls, and text whose
   sentence holds no Arabic letter. */
(function () {
  'use strict';
  if (window.FD_NUMS) return;
  var css = document.createElement('style');
  css.id = 'fd-num-css';
  css.textContent = '.fd-num{font-family:"Cairo","Cairo Variable",system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif !important;font-variant-numeric:tabular-nums}';
  (document.head || document.documentElement).appendChild(css);

  var AR_LETTER = /[\u0621-\u064A\u0660-\u0669\u06F0-\u06F9]/;
  var LAT_RUN = /[0-9]+/g;
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1, OPTION: 1, SVG: 1, CANVAS: 1 };
  var SKIP_ROLES = { textbox: 1, searchbox: 1, combobox: 1, spinbutton: 1 };

  function skip(el) {
    for (var n = el; n && n.nodeType === 1; n = n.parentNode) {
      if (SKIP_TAGS[n.tagName]) return true;
      if (n.isContentEditable) return true;
      var r = n.getAttribute && n.getAttribute('role');
      if (r && SKIP_ROLES[r]) return true;
      if (n.hasAttribute && (n.hasAttribute('data-fd-nolatin') || n.hasAttribute('contenteditable'))) return true;
      if (n.tagName === 'BODY') break;
    }
    return false;
  }

  function arabicIndic(s) { return s.replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }

  function convertNode(node) {
    var text = node.nodeValue;
    if (!text || !/[0-9]/.test(text)) return;
    if (!AR_LETTER.test(text.replace(/[0-9]/g, ''))) {
      var pt = node.parentNode ? (node.parentNode.textContent || '') : '';
      if (!AR_LETTER.test(pt.replace(/[0-9]/g, ''))) return;
    }
    /* A lone 0 is a dot and a lone 5 is a ring at screen size: unreadable where a pupil reads a
       score, a count or a mark. Those two are written as words. A 0 or 5 inside a longer number
       (10, 1451) or beside a time/percent mark (5:30, 5%) is left as a digit. */
    var out = text.replace(LAT_RUN, function (run, idx) {
      var before = text.charAt(idx - 1), after = text.charAt(idx + run.length);
      if (/[A-Za-z0-9]/.test(before) || /[A-Za-z]/.test(after)) return run;
      if (/[:\/.,\-\u2013%+]/.test(before) || /[:\/.,\-\u2013%+]/.test(after)) return arabicIndic(run);
      /* words only where the number IS the value a pupil reads (a score, a count, a mark), not
         where a word beside it already carries the meaning, like a unit chip «وحدة 5». */
      var pEl = node.parentNode, pTxt = pEl ? (pEl.textContent || '').trim() : '';
      var isValue = /\u0627\u0644\u0646\u062a\u064a\u062c\u0629|\u0627\u0644\u0646\u0642\u0627\u0637|\u0627\u0644\u062f\u0631\u062c\u0629|\u062a\u0645 \u062d\u0644/.test(pTxt) || pTxt === run;
      if (isValue && run === '0') return '\u0635\u0641\u0631';
      if (isValue && run === '5') return '\u062e\u0645\u0633\u0629';
      return arabicIndic(run);
    });
    if (out === text) return;
    node.nodeValue = out;
    var el = node.parentNode;
    if (el && el.nodeType === 1 && /^[\s\u0660-\u0669.,:·%\-\/]+$/.test(el.textContent || '')) el.classList.add('fd-num');
  }

  window.FD_NUMS = function (root) {
    root = root || document.body;
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var hits = [];
    while (walker.nextNode()) {
      var n = walker.currentNode;
      if (skip(n.parentNode)) continue;
      hits.push(n);
    }
    hits.forEach(convertNode);
  };

  var busy = false, timer = null;
  function sweep() {
    if (busy || !document.body) return;
    busy = true;
    try { window.FD_NUMS(document.body); } catch (e) {}
    busy = false;
  }
  function later() { clearTimeout(timer); timer = setTimeout(sweep, 300); }
  function boot() {
    sweep();
    setTimeout(sweep, 900); setTimeout(sweep, 2600);
    if (window.MutationObserver) {
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          if (muts[i].type === 'characterData') {
            if (muts[i].target && /[0-9]/.test(muts[i].target.nodeValue || '')) { later(); return; }
            continue;
          }
          var a = muts[i].addedNodes;
          if (a && a.length) {
            for (var j = 0; j < a.length; j++) {
              if (a[j].nodeType === 1 || (a[j].nodeType === 3 && /[0-9]/.test(a[j].nodeValue || ''))) { later(); return; }
            }
          }
        }
      }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
