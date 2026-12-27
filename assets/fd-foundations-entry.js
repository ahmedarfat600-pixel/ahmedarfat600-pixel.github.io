/* fd-foundations-entry.js — the تأسيس tab lands on the foundation content.
   #/foundations and #/foundations/<level> are empty shells in this build; the
   real A1-C2 map is /foundation.html. Send the tab there instead of to a
   dead end, and carry the level through. Additive. */
(function(){
  'use strict';
  if(window.__fdFoundEntry) return; window.__fdFoundEntry=1;
  function go(){
    var h=location.hash||'';
    if(!/^#\/foundations(\/|$|\?)/.test(h)) return;
    /* an explicit door to the old foundation hub carries ?full=1 */
    if(/[?&]full(=|&|$)/.test(h)) return;
    var m=/^#\/foundations\/([A-C][12])/i.exec(h);
    var lvl=m?m[1].toUpperCase():'';
    try{ location.replace('/foundation.html'+(lvl?('#/'+lvl):'')+''); }catch(e){ location.href='/foundation.html' }
  }
  addEventListener('hashchange',go);
  if(document.readyState!=='loading') go(); else addEventListener('DOMContentLoaded',go);
  setTimeout(go,600);
})();
