/* fd-games-guest.js — list the twelve standalone games for a visitor who has
   no profile yet, so #/games is never an empty page. Additive: only inserts
   when the route has no game links at all, and never removes anything. */
(function(){
  'use strict';
  if(window.__fdGuestGames) return; window.__fdGuestGames=1;
  var G=[['/games/word-order/','رتّب الجملة'],['/games/survival/','نجاة الكلمات'],['/games/flying-words/','كلمات بتطير'],['/games/word-sort/','صنّف الكلمة'],['/games/match-pairs/','وصل الكلمتين'],['/games/boss-battle/','معركة الزعيم'],['/games/letters/','تحدي الحروف'],['/games/listen-type/','اسمع واكتب'],['/games/millionaire/','من سيربح المليون'],['/games/3d/','غرفة الكلمات 3D'],['/games/race/','سباق العربيات'],['/games/story/','قصة تفاعلية']];
  function txt(e){return (e.textContent||'').replace(/\s+/g,' ').trim()}
  function run(){
    try{
      if(!/^#\/games\/?$/.test(location.hash||'')){var old=document.getElementById('fd-guest-games');if(old&&old.parentNode)old.parentNode.removeChild(old);return}
      if(document.getElementById('fd-guest-games')) return;
      var shown=[].slice.call(document.querySelectorAll('a[href^="/games/"]')).filter(function(a){return a.getBoundingClientRect().height>10});
      if(shown.length) return;   // the app already listed them, visibly
      var main=document.querySelector('main')||document.getElementById('root');
      if(!main) return;
      var box=document.createElement('section'); box.id='fd-guest-games'; box.setAttribute('dir','rtl');
      var h=document.createElement('h2'); h.textContent='كل الألعاب'; box.appendChild(h);
      var p=document.createElement('p'); p.textContent='تقدر تلعب من غير ما تسجّل. لو سجّلت، بيتحفظ تقدمك.'; box.appendChild(p);
      var g=document.createElement('div'); g.className='fd-gg';
      G.forEach(function(x){var a=document.createElement('a');a.href=x[0];a.textContent=x[1];g.appendChild(a)});
      box.appendChild(g);
      main.insertBefore(box,main.firstChild);
    }catch(e){}
  }
  function boot(){setTimeout(run,900);setTimeout(run,2200);setTimeout(run,4000)}
  addEventListener('hashchange',function(){setTimeout(run,600)});
  var t=0;try{new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,150)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
  if(document.readyState!=='loading') boot(); else addEventListener('DOMContentLoaded',boot);
})();
