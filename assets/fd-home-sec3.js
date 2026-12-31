/* fd-home-sec3.js — the home hub lists nine stages and has no card for ثالثة ثانوي, so the whole
   secondary section is reachable only from the top nav. This adds the tenth tile, in the same
   markup and the same class the other nine use, and re-adds it if the home is re-rendered. */
(function () {
  'use strict';
  function home() { var h = (location.hash || '').replace(/^#/, ''); return h === '' || h === '/'; }
  function ensure() {
    if (!home()) return;
    var lists = Array.prototype.slice.call(document.querySelectorAll('.hub-tiles'));
    lists.forEach(function (list) {
      if (list.querySelector('a[href="#/sec3"]')) return;
      var a = document.createElement('a');
      a.className = 'hub-tile hub-blue';
      a.href = '#/sec3';
      var s = document.createElement('strong'); s.textContent = 'ثالثة ثانوي';
      var p = document.createElement('span'); p.textContent = 'كتاب المعاصر: ٦ وحدات، ٢٢٩٦ سؤالًا، كلمات وقطع وألعاب وامتحانات';
      a.appendChild(s); a.appendChild(p);
      list.appendChild(a);
    });
  }
  var t = null;
  function later() { clearTimeout(t); t = setTimeout(ensure, 400); }
  window.addEventListener('hashchange', later);
  document.addEventListener('DOMContentLoaded', later);
  if (document.readyState !== 'loading') later();
  setInterval(ensure, 1500);
})();
