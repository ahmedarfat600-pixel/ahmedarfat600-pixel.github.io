/* fd-numerals.js — two facts drive this file.
   1. The app writes LATIN digits in its DOM; "Playpen Arabic" maps them to Arabic-Indic glyphs and
      draws ٣ (U+0663) as a hook that reads as ٢, while Cairo shows Latin digits as Latin. So the
      same number looks Arabic-Indic on one element and Latin on the next, and ٣ is misread.
   2. The rule we want: a number inside an Arabic sentence is Arabic-Indic; Latin digits stay only
      inside text that is itself English (the book's own headings, SB page numbers, file names).
   This file converts the characters themselves (display only) and sets them in Cairo, so no glyph
   depends on which face paints it.
   Deliberately NOT touched: attributes of any kind (href, src, data-*, value), hash routes, query
   strings, storage keys, <script>/<style>/<code>/<pre>, and inputs and other editable controls.
   Buttons are converted, because their label is what a pupil reads; each one is checked by hand on
   the live site afterwards (chips, quiz answers, counters) so a control that parses its own text
   would be caught. Text with no Arabic letter is left alone. A digit run glued to a Latin
   letter ("mp3", "A1", "SB68") is left alone. */
(function () {
  'use strict';
  if (window.FD_NUMS) return;
  var css = document.createElement('style');
  css.id = 'fd-num-css';
  css.textContent = '.fd-num{font-family:"Cairo","Cairo Variable",system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif !important;font-variant-numeric:tabular-nums}';
  (document.head || document.documentElement).appendChild(css);

  var AR_DIGIT = /[\u0660-\u0669\u06F0-\u06F9]+/;
  var LAT_RUN = /[0-9]+/g;
  var AR_LETTER = /[\u0621-\u064A\u0660-\u0669\u06F0-\u06F9]/;
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1, OPTION: 1, SVG: 1, CANVAS: 1 };
  var SKIP_ROLES = { button: 1, textbox: 1, searchbox: 1, combobox: 1, spinbutton: 1 };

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

  function convert(node) {
    var text = node.nodeValue;
    if (!text || !/[0-9]/.test(text)) return;
    /* React renders a number as its own text node inside an Arabic sentence ("(", "1451", " سؤال)"),
       so a node with no Arabic letter of its own is judged by the sentence it sits in. Inside English
       text the parent holds no Arabic letter either and the node is left alone. */
    if (!AR_LETTER.test(text.replace(/[0-9]/g, ''))) {
      var parentText = node.parentNode ? (node.parentNode.textContent || '') : '';
      if (!AR_LETTER.test(parentText.replace(/[0-9]/g, ''))) return;
    }
    var out = '', last = 0, changed = false;
    text.replace(LAT_RUN, function (run, idx) {
      var before = text.charAt(idx - 1), after = text.charAt(idx + run.length);
      if (/[A-Za-z0-9]/.test(before) || /[A-Za-z]/.test(after)) return run; /* glued to a Latin word */
      out += text.slice(last, idx) + '\u0000' + arabicIndic(run) + '\u0001';
      last = idx + run.length; changed = true;
      return run;
    });
    if (!changed) return;
    out += text.slice(last);
    var frag = document.createDocumentFragment();
    out.split('\u0000').forEach(function (chunk) {
      var parts = chunk.split('\u0001');
      if (parts[0]) frag.appendChild(document.createTextNode(parts[0]));
      if (parts[1] != null) {
        var sp = document.createElement('span');
        sp.className = 'fd-num';
        sp.textContent = parts[1];
        frag.appendChild(sp);
      }
    });
    node.parentNode.replaceChild(frag, node);
  }

  window.FD_NUMS = function (root) {
    root = root || document.body;
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var hits = [];
    while (walker.nextNode()) {
      var n = walker.currentNode;
      if (n.parentNode && n.parentNode.classList && n.parentNode.classList.contains('fd-num')) continue;
      if (skip(n.parentNode)) continue;
      hits.push(n);
    }
    hits.forEach(convert);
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
          var a = muts[i].addedNodes;
          if (a && a.length) {
            for (var j = 0; j < a.length; j++) {
              if (a[j].nodeType === 1 || (a[j].nodeType === 3 && a[j].nodeValue && /[0-9]/.test(a[j].nodeValue))) { later(); return; }
            }
          }
        }
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
