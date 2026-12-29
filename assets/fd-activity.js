/* fd-activity.js — the report card told a student with 400 points, 40 questions,
   two exams and a three-day streak that «لسه مفيش نشاط متسجل». It reads the same
   stores the streak fix reads, and only replaces that sentence when there really
   is activity; an empty profile keeps the original line untouched. */
(function(){
  'use strict';
  if(window.__fdActivity) return; window.__fdActivity=1;
  function load(k){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?null:v}catch(e){return null}}
  function n(v){v=parseFloat(v);return isFinite(v)&&v>0?Math.floor(v):0}
  function dayKey(t){var d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function streak(map){var c=0,t=Date.now();if(!map[dayKey(t)])t-=864e5;while(map[dayKey(t)]){c++;t-=864e5;if(c>3660)break}return c}
  function ar(s){return String(s).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]})}
  function activity(){
    var L=load('fd-log')||{}, t=L.t||{}, days={};
    Object.keys(L.d||{}).forEach(function(k){if(L.d[k]&&L.d[k].ok)days[k]=1});
    var daily=load('fd-daily')||{};
    (Array.isArray(daily.days)?daily.days:[]).forEach(function(k){days[k]=1});
    if(daily.last)days[daily.last]=1;
    var eng=load('fd-eng-stats-v1')||{};
    Object.keys(eng.days||{}).forEach(function(k){var d=eng.days[k];if(d&&(d.a>0||d.g>0||d.r>0))days[k]=1});
    var ex=load('fd-exams'); if(!Array.isArray(ex))ex=[];
    /* the app's own card counts exams from fd-log.t.ex; use whichever is larger so
       the two cards can never disagree */
    return {xp:Math.max(n(L.xp),n(load('fd-points')),n(load('fd-score'))),q:n(t.q),qc:n(t.qc),exams:Math.max(ex.length,n(t.ex)),streak:streak(days)};
  }
  function run(){
    try{
      var a=activity();
      if(!a.xp&&!a.q&&!a.exams&&!a.streak) return;      /* genuinely empty: leave the line alone */
      var line='نشاطك: '+ar(a.xp)+' نقطة · '+ar(a.q)+' سؤال'+(a.qc?' ('+ar(a.qc)+' صح)':'')+' · '+ar(a.exams)+' امتحان · '+ar(a.streak)+' يوم متتالي';
      [].forEach.call(document.querySelectorAll('div,p,span'),function(el){
        if(el.children.length) return;
        var t=(el.textContent||'');
        if(t.indexOf('لسه مفيش نشاط متسجل')<0) return;
        if(el.getAttribute('data-fd-activity')==='1'&&el.textContent===line) return;
        el.textContent=line; el.setAttribute('data-fd-activity','1');
      });
    }catch(e){}
  }
  var t=0;function soon(){clearTimeout(t);t=setTimeout(run,220)}
  try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(e){}
  addEventListener('hashchange',function(){setTimeout(run,700)});
  setTimeout(run,1300);setTimeout(run,2800);setTimeout(run,4500);
})();
