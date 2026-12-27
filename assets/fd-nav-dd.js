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
    qa('a[href]').forEach(function(a){
      var h=a.getAttribute('href')||'';
      if(/^#\/(prim[1-6]|prep[1-3])\/?$/.test(h)){
        var t=txt(a); if(t&&!grades.some(function(g){return g.href===h})) grades.push({href:h,label:t});
      }
    });
  }
  function killPills(){
    var p=q('.hub-g');
    if(!p) return;
    var box=p.closest('nav')||p.parentElement;
    while(box&&box!==document.body&&!(box.querySelector('a[href^="#/prim"],a[href^="#/prep"]')&&!box.querySelector('.fdm-on'))){box=box.parentElement}
    if(!box||box===document.body) box=p.parentElement;
    if(box&&box.parentNode) box.parentNode.removeChild(box);
  }
  function sections(){
    var out=[];
    qa('.hub-chips a[href],.hub-subnav a[href]').forEach(function(a){
      var h=a.getAttribute('href')||''; if(h.length<3) return;
      if(!out.some(function(x){return x.href===h})) out.push({href:h,label:txt(a)});
    });
    return out.slice(0,12);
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
    if(!/^#\/(prim[1-6]|prep[1-3])/.test(location.hash||'')) return;
    qa('img,svg').forEach(function(im){
      var r=im.getBoundingClientRect();
      if(r.width>180&&r.height>100&&r.top<1200&&r.top>-200) im.style.display='none';
    });
    qa('div,section').forEach(function(d){
      var t=txt(d);
      if(t==='فصلنا'||t==='ملعب الانجليزي'||t==='ملعب الإنجليزي'){
        var b=d.parentElement; if(b&&b.getBoundingClientRect().height>60&&b.getBoundingClientRect().height<220) b.style.display='none';
      }
    });
  }
  function wire(){
    collectGrades();
    killPills();
    pad();
    stripTop();
    var nav=null,item=null;
    qa('nav a, nav button').forEach(function(a){
      var t=txt(a);
      if(t==='منهجي'&&a.getBoundingClientRect().height>=40){nav=a.closest('nav');item=a}
    });
    if(item&&!item.__fdWired){
      item.__fdWired=1;
      item.addEventListener('click',function(e){
        e.preventDefault(); e.stopPropagation();
        var p=q('#fd-dd');
        if(p&&p.getAttribute('data-open')==='1') close(); else open();
      },true);
    }
  }
  window.__fdNavOpen=open; window.__fdNavClose=close;
  var t=0;
  function boot(){clearTimeout(t);t=setTimeout(function(){try{wire()}catch(e){}},600)}
  boot();
  window.addEventListener('hashchange',function(){setTimeout(function(){try{wire()}catch(e){}},700)});
  setInterval(function(){try{pad();collectGrades()}catch(e){}},2500);
})();
