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
      /* v1184: the number must count the list under this heading, not a shared total.
         Two maps on a grade used to print the same file total over different lists. */
      var list=units||[];
      var sum=list.reduce(function(a,u){return a+(u.c||0)},0);
      var T=list.length?sum:tot;
      var real=list.filter(function(u){return u.n>=1&&u.n<=6});
      var un=0,zero=0;
      list.forEach(function(u){
        if(u.n===0)zero+=u.c||0;
        else if(!(u.n>=1&&u.n<=6))un+=u.c||0;
      });
      var placed=T-un-zero;
      return 'خريطة المنهج: '+T+' كلمة · '+placed+' في '+real.length+' وحدات'+
        (un?(' · '+un+' في المراجعات'):'')+(zero?(' · '+zero+' بدون وحدة'):'');
    };
    window.__fdmaphead.__wrapped=1;
  }
  var cntCache={};
  function counts(g){
    var f='/words-'+g+'.json';
    if(!cntCache[f]) cntCache[f]=fetch(f,{cache:'force-cache'}).then(function(r){return r.json()}).catch(function(){return null});
    return cntCache[f].then(function(d){
      if(!d) return null;
      var rows=Array.isArray(d)?d:(d.words||[]);
      var total=rows.length,inU=0,rev=0,home=0,grps={};
      var NAMES={7:'مراجعة 1',8:'مراجعة 2',9:'القصة 1',10:'القصة 2'};
      rows.forEach(function(r){
        var u=+r.u;
        if(r.u===''||r.u===null||r.u===undefined||isNaN(u)||u===0){home++;if(r.grp)grps[r.grp]=(grps[r.grp]||0)+1;return}
        if(u>=1&&u<=6) inU++;
        else {rev++; var k=NAMES[u]||('مراجعة '+(u-6)); grps[k]=(grps[k]||0)+1}
      });
      return {total:total,inUnits:inU,reviews:rev,home:home,grps:grps};
    });
  }

  function chipKey(t){
    t=(t||'').trim();
    var m=/^(\d)\s*·/.exec(t); if(m) return +m[1];
    if(t.indexOf('مراجعة 1')===0) return 7;
    if(t.indexOf('مراجعة 2')===0) return 8;
    if(t.indexOf('القصة 1')===0) return 9;
    if(t.indexOf('القصة 2')===0) return 10;
    return 99;
  }
  function orderChips(){
    var chips=[].slice.call(document.querySelectorAll('button.hub-chip'));
    var graded=chips.filter(function(b){return /^(\d)\s*·\s*\d+$/.test((b.textContent||'').trim())||/^(مراجعة|القصة)\s*[12]\s*·/.test((b.textContent||'').trim())});
    if(graded.length<2) return;
    var box=graded[0].parentElement; if(!box) return;
    var mine=chips.filter(function(b){return b.parentElement===box});
    if(mine.length<2) return;
    var sorted=mine.slice().sort(function(a,b){return chipKey(a.textContent)-chipKey(b.textContent)});
    var same=mine.every(function(b,i){return b===sorted[i]});
    if(same) return;
    sorted.forEach(function(b){box.appendChild(b)});
  }
  function relabel(){
    var g=grade(); if(!g) return;
    var wordless=(g==='prim4')?'مسرد الكتاب':'كلمات مش في وحدات';
    document.querySelectorAll('button.hub-chip').forEach(function(b){
      var t=(b.textContent||'').trim();
      var m=/^(\d+)\s*·\s*(\d+)$/.exec(t);
      if(!m) return;
      var n=+m[1];
      var NM={7:'مراجعة 1',8:'مراجعة 2',9:'القصة 1',10:'القصة 2'};
      if(n>6) b.textContent=(NM[n]||('مراجعة '+(n-6)))+' · '+m[2];
    });
    document.querySelectorAll('button.hub-chip').forEach(function(b){
      var t=(b.textContent||'').trim(), m0=/^بدون وحدة\s*·\s*(\d+)$/.exec(t);
      if(m0) b.textContent=wordless+' · '+m0[1];
    });
    orderChips();
    counts(g).then(function(c){
      if(!c) return;
      var wordless=(g==='prim4')?'مسرد الكتاب':'كلمات مش في وحدات';
      document.querySelectorAll('.fd-allcards-h').forEach(function(h){
        h.style.setProperty('white-space','normal','important');
        h.style.setProperty('overflow','visible','important');
        h.style.setProperty('max-height','none','important');
        h.style.setProperty('height','auto','important');
        var card=h.closest('.fdm-card')||h.parentElement;
        if(card){card.style.setProperty('height','auto','important');card.style.setProperty('max-height','none','important');card.style.setProperty('overflow','visible','important')}
        var order=['مراجعة 1','مراجعة 2','القصة 1','القصة 2','كلمات من تمارين الكتاب','كلمات مش في الكتاب','كلمات من صفحات الملحق'];
        var extra='';
        order.forEach(function(k){ if(c.grps&&c.grps[k]) extra+=' · '+c.grps[k]+' '+k });
        var otherHome=c.home;
        if(c.grps){Object.keys(c.grps).forEach(function(k){otherHome-=c.grps[k]})}
        if(otherHome>0) extra+=' · '+otherHome+' '+wordless;
        /* v1188: count THIS card's own chips. A grade can show two maps side by side -
           the words file and the book's unit structure - and the words-file total used
           to be stamped on both, so a heading claimed 209 over a list of 214. */
        var mine=card?card.querySelectorAll('button.hub-chip'):[];
        var nums=[];
        [].forEach.call(mine,function(b){
          var m=/·\s*([0-9]+)\s*$/.exec((b.textContent||'').trim());
          if(m) nums.push(+m[1]);
        });
        var sum=nums.length?nums.reduce(function(a,b){return a+b},0):c.total;
        if(sum===c.total){
          h.textContent='قائمة كلمات الصف (مش كلمات الكتاب): '+c.total+' كلمة · '+c.inUnits+' في 6 وحدات'+extra;
        } else {
          h.textContent='قائمة الكلمات: '+sum+' كلمة · '+nums.length+' أقسام';
        }
      });
    });
  }
  /* v1191: a grade page can render the same map twice; keep one card */
  function dedupeMaps(){
    var seen={};
    [].forEach.call(document.querySelectorAll('.fd-allcards-h'),function(h){
      var card=h.closest('.fdm-card')||h.parentElement;
      if(!card) return;
      var chips=[].map.call(card.querySelectorAll('button.hub-chip'),function(b){return (b.textContent||'').trim()}).join(',');
      var key=(h.textContent||'').trim()+'|'+chips;
      if(seen[key]){ card.style.setProperty('display','none','important'); }
      else seen[key]=1;
    });
  }
  wrapHead();
  setInterval(function(){wrapHead();relabel();dedupeMaps()},500);
  window.addEventListener('hashchange',function(){setTimeout(relabel,600)});
})();
