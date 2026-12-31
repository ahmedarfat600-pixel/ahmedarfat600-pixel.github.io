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
  var t = null;
  function run() { clearTimeout(t); t = setTimeout(tidy, 80); }
  document.addEventListener('DOMContentLoaded', run);
  window.addEventListener('hashchange', run);
  document.addEventListener('click', run, true);
  if (window.MutationObserver) new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
  setTimeout(run, 300); setTimeout(run, 1500); setTimeout(run, 4000);
})();
