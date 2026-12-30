/* Shows the text a bank question depends on, above the question itself.
   Data: docs/prim4-passages-inline.json (question text -> passage or page note). */
(function () {
  var MAP = {}, ready = false, t = null;
  function norm(s) { return (s || '').replace(/\s+/g, ' ').replace(/[.\u2026]+$/, '').trim(); }
  function build(e) {
    var d = document.createElement('div');
    d.className = 'fd-passage' + (e.missing ? ' is-missing' : '');
    var h = document.createElement('div');
    h.className = 'fd-passage-head';
    if (e.missing) { h.textContent = 'النص مطبوع في صفحة ' + e.page + ' من الكتاب'; d.appendChild(h); return d; }
    h.textContent = (e.title ? e.title + ' · ' : '') + 'صفحة ' + e.page;
    d.appendChild(h);
    var b = document.createElement('div');
    b.className = 'fd-passage-body';
    b.dir = 'ltr';
    (e.lines || []).forEach(function (l) {
      var p = document.createElement('p');
      p.textContent = l;
      b.appendChild(p);
    });
    d.appendChild(b);
    return d;
  }
  function scan() {
    if (!ready) return;
    var qs = document.querySelectorAll('.hub-q');
    for (var i = 0; i < qs.length; i++) {
      var el = qs[i], prev = el.previousElementSibling;
      if (prev && prev.classList && prev.classList.contains('fd-passage')) continue;
      var line = el.querySelector('.hub-qline') || el.querySelector('.hub-qtitle .hub-en') || el.querySelector('.hub-qtitle bdi') || el.querySelector('.hub-qtitle');
      if (!line) continue;
      var e = MAP[norm(line.textContent)];
      if (!e) continue;
      el.parentNode.insertBefore(build(e), el);
    }
  }
  function boot() {
    fetch('/docs/prim4-passages-inline.json', { cache: 'force-cache' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        (d || []).forEach(function (e) { MAP[norm(e.q)] = e; });
        ready = true;
        scan();
      })
      .catch(function () {});
    var mo = new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () { t = null; scan(); }, 120);
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
