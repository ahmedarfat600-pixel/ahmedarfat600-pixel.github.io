/* fd-nav-dd: one navigation layer. The bottom bar is the navigation; «منهجي» opens a
   small one-column list upward with the grade and the sections, current choice marked.
   The old pill stack is removed from the page, not hidden. Nothing is renamed. */
(function(){
  if(window.__fdNavDD) return; window.__fdNavDD=1;
  var LS_G='fd-nav-grade', LS_S='fd-nav-sec';
  function q(s,r){return (r||document).querySelector(s)}
  function qa(s,r){return [].slice.call((r||document).querySelectorAll(s))}
  function txt(e){return (e.textContent||'').replace(/\s+/g,' ').trim()}
  var grades=[];
  function collectGrades(){
    grades=[];
    var ORD={'prim1':1,'prim2':2,'prim3':3,'prim4':4,'prim5':5,'prim6':6,'prep1':7,'prep2':8,'prep3':9};
    var bar=null; qa('nav a').forEach(function(a){if(txt(a)==='منهجي'&&a.getBoundingClientRect().height>=40)bar=a.closest('nav')});
    qa('a[href]').forEach(function(a){
      if(bar&&bar.contains(a)) return;
      var h=a.getAttribute('href')||'';
      var m=h.match(/^#\/(prim[1-6]|prep[1-3])\/?$/);
      if(!m) return;
      var t=txt(a);
      if(!/ابتدائي|إعدادي/.test(t)) return;
      if(grades.some(function(g){return g.href.replace(/\/$/,'')===h.replace(/\/$/,'')})) return;
      grades.push({href:h.replace(/\/$/,''),label:t,ord:ORD[m[1]]||99});
    });
    grades.sort(function(a,b){return a.ord-b.ord});
    if(grades.length<9){
      var FIX=[['#/prim1','أولى ابتدائي'],['#/prim2','تانية ابتدائي'],['#/prim3','تالتة ابتدائي'],['#/prim4','رابعة ابتدائي'],['#/prim5','خامسة ابتدائي'],['#/prim6','سنة ستة ابتدائي'],['#/prep1','أولى إعدادي'],['#/prep2','تانية إعدادي'],['#/prep3','تالتة إعدادي']];
      grades=FIX.map(function(x,i){return {href:x[0],label:x[1],ord:i+1}});
    }
  }
  function killPills(){
    var p=q('.hub-g');
    if(!p) return;
    var box=p.closest('nav')||p.parentElement;
    while(box&&box!==document.body&&!(box.querySelector('a[href^="#/prim"],a[href^="#/prep"]')&&!box.querySelector('.fdm-on'))){box=box.parentElement}
    if(!box||box===document.body) box=p.parentElement;
    if(box&&box.parentNode) box.parentNode.removeChild(box);
  }

  function ownGrade(){
    var g='';
    try{
      var s=JSON.parse(localStorage.getItem('loc:session')||'null');
      if(s&&s.uid){ var u=JSON.parse(localStorage.getItem('loc:users/'+s.uid)||'null'); if(u&&u.grade) g=String(u.grade); }
      if(!g&&s&&s.grade) g=String(s.grade);
    }catch(e){}
    if(!g){ try{ var last=localStorage.getItem(LS_G)||''; if(/^#\/(prim[1-6]|prep[1-3])$/.test(last)) g=last.replace('#\/',''); }catch(e){} }
    if(!g){ var m=(location.hash||'').match(/^#\/(prim[1-6]|prep[1-3])/); if(m) g=m[1]; }
    return g;
  }
  function sections(){
    var out=[];
    qa('.hub-chips a[href],.hub-subnav a[href]').forEach(function(a){
      var h=a.getAttribute('href')||''; if(h.length<3) return;
      if(!out.some(function(x){return x.href===h})) out.push({href:h,label:txt(a)});
    });
    return out;
  }
  function curGrade(){
    var m=(location.hash||'').match(/^#\/(prim[1-6]|prep[1-3])/);
    return m?m[0]:'';
  }
  function pad(){
    var bar=q('.fd-bottom-bar')||q('nav a[href="#/games"]');
    var nav=bar?bar.closest('nav'):null;
    if(!nav) return;
    var h=Math.round(nav.getBoundingClientRect().height)||68;
    var main=q('main')||document.body;
    main.style.paddingBottom=(h+18)+'px';
    window.__fdBarH=h;
  }
  function panel(){
    var p=q('#fd-dd');
    if(p) return p;
    p=document.createElement('div'); p.id='fd-dd'; p.setAttribute('dir','rtl');
    p.style.display='none';
    document.body.appendChild(p);
    return p;
  }
  function build(){
    var p=panel(); p.innerHTML='';
    var head=document.createElement('div'); head.className='fd-dd-head'; head.textContent='منهجي'; p.appendChild(head);
    var gwrap=document.createElement('div'); gwrap.className='fd-dd-group';
    var gl=document.createElement('div'); gl.className='fd-dd-lab'; gl.textContent='الصف'; gwrap.appendChild(gl);
    var cg=curGrade()||localStorage.getItem(LS_G)||'';
    grades.forEach(function(g){
      if(txt({textContent:g.label})==='منهجي') return;
      var b=document.createElement('button'); b.type='button'; b.className='fd-dd-item'+(g.href===cg?' is-on':'');
      b.textContent=g.label; b.setAttribute('data-href',g.href);
      b.onclick=function(){localStorage.setItem(LS_G,g.href);location.hash=g.href;close()};
      gwrap.appendChild(b);
    });
    p.appendChild(gwrap);
    var secs=sections();
    if(secs.length){
      var sw=document.createElement('div'); sw.className='fd-dd-group';
      var sl=document.createElement('div'); sl.className='fd-dd-lab'; sl.textContent='الأقسام'; sw.appendChild(sl);
      var cur=(location.hash||'');
      secs.forEach(function(s){
        var b=document.createElement('button'); b.type='button'; b.className='fd-dd-item'+(cur===s.href?' is-on':'');
        b.textContent=s.label; b.setAttribute('data-href',s.href);
        b.onclick=function(){localStorage.setItem(LS_S,s.href);location.hash=s.href;close()};
        sw.appendChild(b);
      });
      p.appendChild(sw);
    }
  }
  function open(){
    var p=panel(); build();
    var h=(window.__fdBarH||68);
    p.style.display='block';
    p.style.bottom=(h+8)+'px';
    p.style.maxHeight=Math.max(200,Math.min(420,window.innerHeight-h-40))+'px';
    p.setAttribute('data-open','1');
  }
  function close(){var p=q('#fd-dd'); if(p){p.style.display='none';p.removeAttribute('data-open')}}
  function stripTop(){
    var isGrade=/^#\/(prim[1-6]|prep[1-3])/.test(location.hash||'');
    try{document.body.classList.toggle('fd-grade',isGrade)}catch(e){}
    if(!isGrade) return;
    // the welcome hero (logo block + illustration) belongs to الرئيسية, not to منهجي
    qa('.fdm-hero,.auth-brand').forEach(function(h){if(h.parentNode)h.parentNode.removeChild(h)});
    qa('.fd-bg').forEach(function(b){b.style.setProperty('background-image','none','important')});
    // 1) the blocks that push the units below the fold: logo block, today's challenge, welcome card
    function hideBlock(test){
      var hit=null;
      qa('div,section,a').forEach(function(d){
        if(hit) return;
        var t=txt(d);
        if(!test(t)) return;
        var r=d.getBoundingClientRect();
        if(r.height<40||r.height>420) return;
        hit=d;
      });
      if(!hit) return;
      var up=hit, best=hit;
      for(var i=0;i<4&&up&&up!==document.body;i++){
        var rr=up.getBoundingClientRect();
        if(rr.height>420) break;
        if(txt(up).length<=txt(hit).length+12) best=up;
        up=up.parentElement;
      }
      best.style.setProperty('display','none','important');
    }
    // logo block: anything carrying the tagline, or the word فصلنا on its own
    qa('div,section,a,span,p').forEach(function(d){
      var t=txt(d);
      if(t.indexOf('ملعب الانجليزي')<0&&t.indexOf('ملعب الإنجليزي')<0&&t!=='فصلنا') return;
      var up=d,best=null;
      for(var i=0;i<6&&up&&up!==document.body;i++){
        var r=up.getBoundingClientRect();
        if(r.height>=40&&r.height<=420) best=up;
        up=up.parentElement;
      }
      if(best) best.style.setProperty('display','none','important');
    });
    // a big decorative panel painted with a background image (the open-book illustration)
    qa('div,section').forEach(function(d){
      var r=d.getBoundingClientRect();
      if(r.height<150||r.width<300||r.top>1500) return;
      var cs=null; try{cs=getComputedStyle(d)}catch(e){}
      if(cs&&cs.backgroundImage&&cs.backgroundImage!=='none') d.style.setProperty('display','none','important');
    });
    hideBlock(function(t){return t.indexOf('تحدي اليوم')===0&&t.length<160});
    hideBlock(function(t){return t.indexOf('أهلًا بيك في فصلنا')===0||t.indexOf('اهلا بيك في فصلنا')===0});
    // 2) the review card becomes one slim line with its button inline
    qa('div,section').forEach(function(c){
      var t=txt(c);
      if(t.indexOf('مراجعة أخطائي')!==0||t.length>240) return;
      if(c.getAttribute('data-fd-slim')==='1') return;
      c.setAttribute('data-fd-slim','1');
      c.style.setProperty('display','flex','important');
      c.style.setProperty('align-items','center','important');
      c.style.setProperty('justify-content','space-between','important');
      c.style.setProperty('gap','10px','important');
      c.style.setProperty('padding','8px 12px','important');
      c.style.setProperty('min-height','0','important');
      qa('p',c).forEach(function(pp){pp.style.setProperty('display','none','important')});
      qa('button,a',c).forEach(function(b){
        b.style.setProperty('font-size','12.5px','important');
        b.style.setProperty('padding','6px 12px','important');
        b.style.setProperty('margin','0','important');
        b.style.setProperty('width','auto','important');
      });
      qa('h2,h3,h4,strong,div',c).forEach(function(h){
        if(txt(h).indexOf('مراجعة أخطائي')===0){
          h.style.setProperty('font-size','14px','important');
          h.style.setProperty('margin','0','important');
        }
      });
    });
  }
  function wire(){
    collectGrades();
    // the app injects the current grade as its own bar item, which takes the
    // slot of «تأسيس» and prints a grade chip inside the bar. One navigation
    // layer: the bar keeps its five items, the grade lives in «منهجي».
    qa('.fdm-bottomnav a,.fdm-bottomnav button').forEach(function(a){
      if(a.querySelector('strong')&&!a.__fdHidden){a.__fdHidden=1;a.style.setProperty('display','none','important')}
    });
    if(/^#\/(prim[1-6]|prep[1-3])/.test(location.hash||'')) killPills();
    pad();
    stripTop();
    var nav=null,item=null;
    qa('nav a, nav button').forEach(function(a){
      var t=txt(a);
      if(t==='منهجي'&&a.getBoundingClientRect().height>=40){nav=a.closest('nav');item=a}
    });
    if(item&&!item.__fdWired){
      item.__fdWired=1;
      /* the tab must go somewhere: the student's own grade, not the hardcoded
         #/prep1 the app puts on the anchor. The sections list stays reachable
         by long-press, so nothing the dropdown offered is lost. */
      item.addEventListener('click',function(e){
        e.preventDefault(); e.stopPropagation();
        var g=ownGrade();
        var href='#/'+(g||'prep1');
        if((location.hash||'')!==href) location.hash=href; else { try{window.dispatchEvent(new HashChangeEvent('hashchange'))}catch(err){} }
        close();
      },true);
      item.addEventListener('contextmenu',function(e){ e.preventDefault(); var p=q('#fd-dd'); if(p&&p.getAttribute('data-open')==='1') close(); else open(); });
      var pt=null;
      item.addEventListener('touchstart',function(){ pt=setTimeout(function(){ open() },550) },{passive:true});
      item.addEventListener('touchend',function(){ if(pt) clearTimeout(pt) },{passive:true});
    }
  }
  window.__fdNavOpen=open; window.__fdNavClose=close;
  var t=0;
  function boot(){clearTimeout(t);t=setTimeout(function(){try{wire()}catch(e){}},600)}
  try{
    var mo=new MutationObserver(function(){try{
      if(!/^#\/(prim[1-6]|prep[1-3])/.test(location.hash||'')) return;
      qa('.fdm-hero,.auth-brand').forEach(function(h){if(h.parentNode)h.parentNode.removeChild(h)});
      qa('.fd-bg').forEach(function(b){if(b.style.backgroundImage!=='none')b.style.setProperty('background-image','none','important')});
    }catch(e){}});
    mo.observe(document.body,{childList:true,subtree:true});
  }catch(e){}
  boot();
  window.addEventListener('hashchange',function(){setTimeout(function(){try{wire()}catch(e){}},700)});
  setInterval(function(){try{pad();collectGrades();stripTop()}catch(e){}},2000);
})();
