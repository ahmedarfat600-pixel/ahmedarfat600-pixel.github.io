/* fd-book-s3.js — the 3ث book screen wears the same clothes as the rest of the platform.
   book.html draws the questions itself; this only adds the platform's own option row: the
   printed «a. » prefix becomes a letter in its own disc, so a pupil reads one letter and not
   two, exactly as the words card does it. Nothing is removed and no text is changed. */
(function () {
  if (window.__FDBOOKS3) return; window.__FDBOOKS3 = 1;
  function tidy() {
    var lis = document.querySelectorAll('.opts > li');
    for (var i = 0; i < lis.length; i++) {
      var li = lis[i];
      if (li.dataset.fddisc) continue;
      var b = li.querySelector('bdi') || li;
      var t = b.textContent || '';
      var m = /^\s*([A-Za-z])[.)\-:]\s*/.exec(t);
      var letter = m ? m[1].toUpperCase() : String.fromCharCode(65 + (+li.dataset.j || 0));
      if (m) b.textContent = t.slice(m[0].length);
      var d = document.createElement('i');
      d.className = 'fd-disc';
      d.textContent = letter;
      d.setAttribute('aria-hidden', 'true');
      li.insertBefore(d, li.firstChild);
      li.dataset.fddisc = '1';
      li.classList.add('fd-opt');
    }
  }
  /* the platform writes its numbers in Arabic-Indic digits; this page printed them in Latin.
     Only the page's own chrome is converted - the question stems and the options keep their
     Latin digits, because they are English text. */
  function digits() {
    var sel = '.sum,.chips,.ctl,header,.tabs,.meta';
    var nodes = document.querySelectorAll(sel);
    for (var i = 0; i < nodes.length; i++) {
      var w = document.createTreeWalker(nodes[i], NodeFilter.SHOW_TEXT, null);
      var n;
      while ((n = w.nextNode())) {
        var t = n.nodeValue;
        if (!t || !/[0-9]/.test(t)) continue;
        var v = t.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
        if (v !== t) n.nodeValue = v;
      }
    }
    var opts = document.querySelectorAll('#pgsel option');
    for (var j = 0; j < opts.length; j++) {
      var o = opts[j];
      if (o.dataset.fdar) continue;
      o.textContent = o.textContent.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
      o.dataset.fdar = '1';
    }
  }
  var t = null;
  function run() { clearTimeout(t); t = setTimeout(function () { tidy(); digits(); }, 80); }
  document.addEventListener('DOMContentLoaded', run);
  window.addEventListener('hashchange', run);
  document.addEventListener('click', run, true);
  if (window.MutationObserver) new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
  setTimeout(run, 300); setTimeout(run, 1500); setTimeout(run, 4000); setTimeout(run, 8000);
})();
