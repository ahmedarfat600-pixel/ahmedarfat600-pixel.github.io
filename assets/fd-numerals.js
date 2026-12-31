/* fd-numerals.js — the app sets most text in "Playpen Arabic", a face that draws ٣ (U+0663) as a hook
   almost identical to ٢ at screen size, so a count of 1302 reads as 1202 and a score of 3 reads as 2.
   Rule: a numeral is never rendered in Playpen. FD_NUMS(root) wraps every run of Arabic-Indic digits
   in a span set in Cairo, where all ten digits are distinct. Text content is not changed. */
(function () {
  'use strict';
  if (window.FD_NUMS) return;
  var css = document.createElement('style');
  css.id = 'fd-num-css';
  css.textContent = '.fd-num{font-family:"Cairo","Cairo Variable",system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif !important;font-variant-numeric:tabular-nums}';
  (document.head || document.documentElement).appendChild(css);
  var RUN = /[\u0660-\u0669\u06F0-\u06F9]+/;
  function wrap(node) {
    var parts = node.nodeValue.split(/([\u0660-\u0669\u06F0-\u06F9]+)/);
    if (parts.length < 2) return;
    var frag = document.createDocumentFragment();
    parts.forEach(function (p, i) {
      if (!p) return;
      if (i % 2) { var s = document.createElement('span'); s.className = 'fd-num'; s.textContent = p; frag.appendChild(s); }
      else frag.appendChild(document.createTextNode(p));
    });
    node.parentNode.replaceChild(frag, node);
  }
  window.FD_NUMS = function (root) {
    root = root || document.body;
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || !RUN.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        if (n.parentNode && n.parentNode.classList && n.parentNode.classList.contains('fd-num')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var hits = [];
    while (walker.nextNode()) hits.push(walker.currentNode);
    hits.forEach(wrap);
  };

  /* App-wide enforcement: the app's screens are drawn by a prebuilt bundle we cannot edit, so the
     rule is applied to the rendered DOM instead of to each string. Every numeral run that lands
     in Playpen gets the numeral face, wherever it came from. Display only: no text is changed. */
  var busy = false, timer = null;
  function sweep() {
    if (busy || !document.body) return;
    busy = true;
    try { window.FD_NUMS(document.body); } catch (e) {}
    busy = false;
  }
  function later() { clearTimeout(timer); timer = setTimeout(sweep, 250); }
  function boot() {
    sweep();
    setTimeout(sweep, 800); setTimeout(sweep, 2500);
    if (window.MutationObserver) {
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) { if (muts[i].addedNodes && muts[i].addedNodes.length) { later(); return; } }
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
