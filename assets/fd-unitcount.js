/* fd-unitcount: reviews are not units. On the prep grade maps the two review
   entries (7 and 8) are labelled مراجعة instead of counting as units.
   Additive: it only relabels those chips and the summary line. */
(function(){
  if(window.__fdUnitCount) return; window.__fdUnitCount=1;
  function grade(){var m=/^#\/(prim[1-6]|prep[1-3])\b/.exec(location.hash||'');return m?m[1]:''}
  /* the summary line: count only real units (1..6) */
  function wrapHead(){
    if(typeof window.__fdmaphead!=='function'||window.__fdmaphead.__wrapped) return;
    var orig=window.__fdmaphead;
    window.__fdmaphead=function(tot,ucnt,units){
      var real=(units||[]).filter(function(u){return u.n>=1&&u.n<=6});
      var un=0;(units||[]).forEach(function(u){if(!(u.n>=1&&u.n<=6))un+=u.c||0});
      var placed=tot-un;
      return 'خريطة المنهج (ملف الكلمات): '+tot+' كلمة · '+placed+' في '+real.length+' وحدات'+(un?(' · '+un+' في المراجعات'):'');
    };
    window.__fdmaphead.__wrapped=1;
  }
  function relabel(){
    var g=grade(); if(!g) return;
    var wordless=(g==='prim4')?'مسرد الكتاب':'كلمات مش في وحدات الكتاب';
    document.querySelectorAll('button.hub-chip').forEach(function(b){
      var t=(b.textContent||'').trim();
      var m=/^(\d+)\s*·\s*(\d+)$/.exec(t);
      if(!m) return;
      var n=+m[1];
      if(n>6) b.textContent='مراجعة '+(n-6)+' · '+m[2];
    });
    document.querySelectorAll('button.hub-chip').forEach(function(b){
      var t=(b.textContent||'').trim(), m0=/^بدون وحدة\s*·\s*(\d+)$/.exec(t);
      if(m0) b.textContent=wordless+' · '+m0[1];
    });
    document.querySelectorAll('.fd-allcards-h').forEach(function(h){
      var t=(h.textContent||'');
      var m=/(\d+)\s*في\s*(\d+)\s*وحدات/.exec(t);
      if(m&&+m[2]>6) h.textContent=t.replace(/(\d+)\s*في\s*(\d+)\s*وحدات/,'$1 في 6 وحدات');
      h.textContent=(h.textContent||'').replace(/بدون وحدة/g, (g==='prim4'?'مسرد الكتاب':'كلمات مش في وحدات الكتاب'));
    });
  }
  wrapHead();
  setInterval(function(){wrapHead();relabel()},500);
  window.addEventListener('hashchange',function(){setTimeout(relabel,600)});
})();
