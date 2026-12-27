/* fd-streak.js — the profile card read a different store from the one the
   missions write, so a student on three days running saw «0 يوم متالي».
   This reads the activity stores the missions and games actually write and
   puts that number on the card. Nothing else on the card is touched. */
(function(){
  'use strict';
  if(window.__fdStreak) return; window.__fdStreak=1;
  function load(k){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?null:v}catch(e){return null}}
  function dayKey(t){var d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function streakFrom(map){var n=0,t=Date.now();if(!map[dayKey(t)])t-=864e5;while(map[dayKey(t)]){n++;t-=864e5;if(n>3660)break}return n}
  function compute(){
    var days={}, L=load('fd-log');
    if(L&&L.d) Object.keys(L.d).forEach(function(k){if(L.d[k]&&L.d[k].ok)days[k]=1});
    var daily=load('fd-daily')||{};
    (Array.isArray(daily.days)?daily.days:[]).forEach(function(k){days[k]=1});
    if(daily.last)days[daily.last]=1;
    var eng=load('fd-eng-stats-v1')||{};
    Object.keys(eng.days||{}).forEach(function(k){var d=eng.days[k];if(d&&(d.a>0||d.g>0||d.r>0))days[k]=1});
    return Math.max(streakFrom(days),0);
  }
  function ar(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]})}
  function run(){
    try{
      var v=compute();
      [].forEach.call(document.querySelectorAll('div,span,p,b,strong'),function(el){
        if(el.children.length) return;
        var t=(el.textContent||'').trim();
        if(t!=='يوم متالي'&&t!=='يوم متالي ') return;
        var card=el.parentElement; if(!card) return;
        var num=null;
        [].forEach.call(card.querySelectorAll('*'),function(c){
          if(c.children.length) return;
          var s=(c.textContent||'').trim();
          if(/^[0-9٠-٩]+$/.test(s)) num=c;
        });
        if(!num) return;
        var want=ar(v);
        if(num.textContent.trim()!==want) num.textContent=want;
      });
    }catch(e){}
  }
  var t=0;function soon(){clearTimeout(t);t=setTimeout(run,200)}
  try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(e){}
  addEventListener('hashchange',function(){setTimeout(run,700)});
  setTimeout(run,1200);setTimeout(run,2600);setTimeout(run,4200);
})();
