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
    /* an explicit door to the old foundation hub carries ?full=1: the hub is
       the app's own #/foundations route, so drop the query and let the router
       match it - and remember not to redirect that hash when it arrives. */
    if(/[?&]full(=|&|$)/.test(h)){
      try{sessionStorage.setItem('fd-hub-open','1')}catch(e){}
      try{history.replaceState(null,'',location.pathname+(location.search||'')+'#/foundations')}catch(e){}
      if(location.hash!=='#/foundations'){location.hash='#/foundations'}
      return;
    }
    var hub=false;
    try{hub=sessionStorage.getItem('fd-hub-open')==='1'}catch(e){}
    if(hub && /^#\/foundations\/?$/.test(h)) return;      /* the hub was asked for by name: stay */
    if(hub){ try{sessionStorage.removeItem('fd-hub-open')}catch(e){} }  /* left the hub: normal rules again */
    var m=/^#\/foundations\/([A-C][12])/i.exec(h);
    var lvl=m?m[1].toUpperCase():'';
    try{ location.replace('/foundation.html'+(lvl?('#/'+lvl):'')+''); }catch(e){ location.href='/foundation.html' }
  }
  addEventListener('hashchange',go);
  if(document.readyState!=='loading') go(); else addEventListener('DOMContentLoaded',go);
  setTimeout(go,600);
})();
