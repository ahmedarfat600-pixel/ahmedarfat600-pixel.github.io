/* fd-games-tidy.js — item 5: the games tab opens with the games.
   Hides the welcome/title strip on #/games only (the same strip the grade
   pages already drop). Display-only: nothing is removed from the document,
   and every other route is untouched. */
(function(){
  'use strict';
  if(window.__fdGamesTidy) return; window.__fdGamesTidy=1;
  var st=document.createElement('style'); st.id='fd-games-tidy-css';
  st.textContent='body.fd-games .fd-hero.fd-title-hero,body.fd-games .fd-title-hero{display:none!important}';
  (document.head||document.documentElement).appendChild(st);
  function run(){
    try{
      var on=/^#\/games\/?$/.test(location.hash||'');
      document.body.classList.toggle('fd-games',on);
    }catch(e){}
  }
  addEventListener('hashchange',function(){setTimeout(run,200)});
  var t=0;try{new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,150)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
  if(document.readyState!=='loading') run(); else addEventListener('DOMContentLoaded',run);
  setTimeout(run,900);setTimeout(run,2200);
})();

/* v1167: the games page carried a section label «ألعاب جديدة» directly above the
   «ألعاب لكل الصفوف» heading - a promise of new games over a grades button.
   Display-only: the label is hidden when it is that duplicate; the heading stays. */
(function(){
  function sweep(){
    var labels=document.querySelectorAll('.fgroup-label');
    for(var i=0;i<labels.length;i++){
      var l=labels[i];
      if(!/ألعاب جديدة/.test(l.textContent||'')) continue;
      var par=l.parentElement;
      var h2=par?par.querySelector('h2') : null;
      var near=h2||l.nextElementSibling;
      if(near && /ألعاب لكل الصفوف/.test(near.textContent||'')) l.style.display='none';
    }
  }
  function start(){sweep();setInterval(sweep,1000)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
