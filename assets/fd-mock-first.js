/* fd-mock-first.js — the mock/assessments card must be the first thing on its
   route, not buried under the sign-in panel. Ahmed opened a page, saw a
   sign-in form and called the app empty; same complaint as the games tab.
   Additive: re-orders the card to the top of its own parent, nothing removed. */
(function(){
  'use strict';
  if(window.__fdMockFirst) return; window.__fdMockFirst=1;
  function run(){
    try{
      var cards=document.querySelectorAll('.fd-rf-card');
      if(!cards.length) return;
      [].forEach.call(cards,function(c){
        var p=c.parentElement; if(!p) return;
        var crumb=p.querySelector('.fdm-crumb');
        var want=crumb&&crumb.nextSibling?crumb.nextSibling:p.firstChild;
        if(c===want) return;
        if(crumb&&crumb.nextSibling===c) return;
        p.insertBefore(c, crumb?crumb.nextSibling:p.firstChild);
      });
    }catch(e){}
  }
  var t=0;
  function soon(){clearTimeout(t);t=setTimeout(run,120)}
  addEventListener('hashchange',soon);
  try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(e){}
  if(document.readyState!=='loading') soon(); else addEventListener('DOMContentLoaded',soon);
  setTimeout(run,1500);setTimeout(run,3000);
})();
