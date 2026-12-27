/* fd-repairs.js — two repairs, nothing new.
   1) The «☰ الأقسام» button on grade pages flipped its own label and aria-expanded
      and showed/hid nothing. Now it really collapses the section chips, and
      picking a section closes it.
   2) The hero's A/B/C letters sit in an SVG and one is cut at the edge; clamp
      each letter inside the viewBox instead of letting it hang off the side. */
(function(){
  'use strict';
  if(window.__fdRepairs) return; window.__fdRepairs=1;
  var LS='fd-sec-closed';
  function qa(s,r){return [].slice.call((r||document).querySelectorAll(s))}
  function txt(e){return (e.textContent||'').replace(/\s+/g,' ').trim()}
  function btn(){return qa('button,a').filter(function(b){return txt(b).indexOf('الأقسام')>=0&&b.getBoundingClientRect().height>20})[0]||null}
  function chipsBox(){
    var c=qa('.fdm-chip').filter(function(e){return e.getBoundingClientRect().height>10})[0];
    if(!c) return null;
    var p=c.parentElement;
    for(var i=0;i<4&&p&&p!==document.body;i++){ if(qa('.fdm-chip',p).length>=3) return p; p=p.parentElement }
    return c.parentElement;
  }
  /* in memory only: a fresh visit always shows the sections, and the label can
     never claim the row is open while it is hidden */
  var isClosed=false, touched=false;
  function closed(){return isClosed}
  function setClosed(v){touched=true; isClosed=!!v; apply()}
  function apply(){
    /* on load we change nothing: the page renders the sections the way the app
       renders them, and only a tap on the button or a section changes the row */
    if(!touched) return;
    var b=btn();
    /* hide the chips themselves, never their row: the «الأقسام» button lives in
       that row and would go with it, leaving no way to open the sections again */
    qa('.fdm-chip').forEach(function(c){
      if(c===b||c.contains(b)) return;
      c.style.setProperty('display', closed()?'none':'','important');
    });
    if(b){
      /* the dark-mode toggle is fixed at the top right (44px at right:8); give the
         button 60px of clearance so the two never sit on each other */
      b.style.setProperty('right','60px','important'); b.style.setProperty('left','auto','important');
      b.setAttribute('aria-expanded', closed()?'false':'true');
      var t=txt(b); var want=closed()?'☰ الأقسام':'× إغلاق الأقسام';
      if(t!==want&&t.indexOf('الأقسام')>=0){ b.textContent=want } }
  }
  function wire(){
    var b=btn();
    if(b&&!b.__fdRW){ b.__fdRW=1;
      b.addEventListener('click',function(){ setTimeout(function(){ setClosed(!closed()) },0) },true);
    }
    qa('.fdm-chip').forEach(function(c){
      if(c.__fdCW) return; c.__fdCW=1;
      c.addEventListener('click',function(){ setClosed(true) },true);
    });
    apply();
  }
  function clampLetters(){
    qa('svg').forEach(function(svg){
      var r=svg.getBoundingClientRect(); if(r.width<80||r.height<40) return;
      var vb=null; try{vb=svg.viewBox.baseVal}catch(e){}
      if(!vb||!vb.width) return;
      var k=vb.width/r.width;
      qa('text',svg).forEach(function(t){
        if(!/^[ABC]$/.test(txt(t))) return;
        var tr=t.getBoundingClientRect(); if(tr.width<2) return;
        var over=0;
        if(tr.left<r.left-0.5) over=(tr.left-r.left)*k;
        else if(tr.right>r.right+0.5) over=(tr.right-r.right)*k;
        if(Math.abs(over)>0.5){
          var x=parseFloat(t.getAttribute('x')||'0');
          t.setAttribute('x',String(x-over));
        }
      });
    });
  }
  var t=0;
  function soon(){clearTimeout(t);t=setTimeout(function(){try{wire();clampLetters()}catch(e){}},180)}
  try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(e){}
  addEventListener('hashchange',function(){setTimeout(soon,600)});
  if(document.readyState!=='loading') soon(); else addEventListener('DOMContentLoaded',soon);
  setTimeout(soon,1200);setTimeout(soon,3000);
})();
