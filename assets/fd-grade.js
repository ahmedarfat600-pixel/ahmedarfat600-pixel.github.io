/* fd-grade.js - a game opens on the grade it was launched for.
   The twelve games all have the same lesson picker (.pickline) and they remember the last
   grade a pupil chose. So a link from «ألعاب أولى ابتدائي» can carry ?g=prim1 and the game
   picks that grade through its own picker, exactly as a pupil would tap it - no game code is
   rewritten, and a game opened without ?g= behaves exactly as it does today. */
(function () {
  'use strict';
  if (window.__fdGrade) return;
  window.__fdGrade = 1;
  var m = /[?&]g=([a-z0-9]+)/i.exec(location.search || '');
  if (!m) return;                       // no grade asked for: nothing happens at all
  var want = m[1].toLowerCase();
  var NAMES = {prim1:'أولى ابتدائي',prim2:'تانية ابتدائي',prim3:'تالتة ابتدائي',prim4:'رابعة ابتدائي',prim5:'خامسة ابتدائي',prim6:'سنة ستة ابتدائي',prep1:'أولى إعدادي',prep2:'تانية إعدادي',prep3:'تالتة إعدادي'};
  var label = NAMES[want];
  if (!label) return;
  function clean() {
    try {
      var u = location.pathname + location.hash;
      history.replaceState(null, '', u);
    } catch (e) {}
  }
  function pick() {
    var line = document.querySelector('.pickline');
    if (!line) return false;
    var opener = line.querySelector('button,a');
    if (!opener) return false;
    if (!document.querySelector('.pickpanel,.pickbox,.picklist')) { try { opener.click(); } catch (e) {} }
    var hit = null;
    var nodes = document.querySelectorAll('.pickline button,.pickline a,.pickpanel button,.pickbox button,.picklist button,button');
    for (var i = 0; i < nodes.length; i++) {
      var t = (nodes[i].textContent || '').replace(/\s+/g, ' ').trim();
      if (t === label) { hit = nodes[i]; break; }
    }
    if (!hit) return false;
    try { hit.click(); } catch (e) {}
    clean();
    return true;
  }
  var n = 0;
  var iv = setInterval(function () {
    if (pick() || ++n > 24) clearInterval(iv);
  }, 250);
})();
