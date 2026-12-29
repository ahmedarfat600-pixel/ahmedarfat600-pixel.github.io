/* fd-navfix: make the bottom bar reach the student's own grade, and keep it working on /foundation.
   Additive: touches only the bar's links and adds its own picker sheet. */
(function(){
  if(window.__fdNavFix) return; window.__fdNavFix=1;
  var GR=[['prim1','أولى ابتدائي'],['prim2','تانية ابتدائي'],['prim3','تالتة ابتدائي'],['prim4','رابعة ابتدائي'],
          ['prim5','خامسة ابتدائي'],['prim6','سادسة ابتدائي'],['prep1','أولى إعدادي'],['prep2','تانية إعدادي'],['prep3','تالتة إعدادي']];
  var onFoundation=(location.pathname||'').replace(/\/+$/,'').indexOf('/foundation')===0;
  function bar(){return document.querySelector('.fdm-bottomnav')}
  function myGrade(){
    try{var s=JSON.parse(localStorage.getItem('loc:session')||'{}');var g=s.grade||s.g||s['الصف']||'';
      if(typeof g==='string'&&/^(prim|prep)[1-6]$/.test(g))return g;}catch(e){}
    try{var d=JSON.parse(localStorage.getItem('fd-grade')||'null');if(typeof d==='string'&&/^(prim|prep)[1-6]$/.test(d))return d}catch(e){}
    return '';
  }
  function go(g){ if(onFoundation){location.href='/#/'+g} else {location.hash='#/'+g} }
  function picker(){
    var old=document.getElementById('fd-gpick'); if(old){old.remove();return}
    var w=document.createElement('div'); w.id='fd-gpick'; w.dir='rtl';
    w.style.cssText='position:fixed;inset:0;z-index:2147482000;background:rgba(12,8,22,.62);display:flex;align-items:flex-end';
    var s=document.createElement('div');
    s.style.cssText='width:100%;background:var(--fd-card,#221a35);color:inherit;border-radius:18px 18px 0 0;padding:16px 14px 22px;box-shadow:0 -8px 30px rgba(0,0,0,.35)';
    var h=document.createElement('div'); h.textContent='اختار صفك'; h.style.cssText='font-weight:800;font-size:17px;margin-bottom:12px;text-align:center';
    s.appendChild(h);
    var grid=document.createElement('div'); grid.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px';
    GR.forEach(function(p){
      var b=document.createElement('button'); b.type='button'; b.textContent=p[1];
      b.style.cssText='padding:13px 10px;border-radius:12px;border:1.5px solid rgba(150,130,220,.45);background:transparent;color:inherit;font:inherit;font-weight:700;font-size:15px;cursor:pointer';
      b.onclick=function(){w.remove();go(p[0])};
      grid.appendChild(b);
    });
    s.appendChild(grid);
    var x=document.createElement('button'); x.type='button'; x.textContent='إلغاء';
    x.style.cssText='display:block;width:100%;margin-top:10px;padding:12px;border-radius:12px;border:0;background:rgba(150,130,220,.18);color:inherit;font:inherit;font-weight:700;cursor:pointer';
    x.onclick=function(){w.remove()};
    s.appendChild(x);
    w.appendChild(s); w.addEventListener('click',function(e){if(e.target===w)w.remove()});
    document.body.appendChild(w);
  }
  function fix(){
    var n=bar(); if(!n) return false;
    n.querySelectorAll('a').forEach(function(a){
      var k=a.dataset&&a.dataset.k;
      if(!k) return;
      if(onFoundation){ /* a hash link inside /foundation cannot move the app: make them absolute */
        a.setAttribute('href','/#'+({home:'/',book:'/grades',game:'/games',found:'/foundation',me:'/me'}[k]||'/'));
      }
      if(k==='book'){
        var g=myGrade();
        if(onFoundation){a.setAttribute('href','/#/'+(g||'grades'))}
        else{a.setAttribute('href',g?('#/'+g):'#/grades')}
        a.onclick=function(ev){ if(!g){ev.preventDefault();picker();} };
      }
    });
    return true;
  }

  /* the app routes bar taps itself, so intercept in the capture phase before it does */
  window.addEventListener('click',function(ev){
    var a=ev.target&&ev.target.closest?ev.target.closest('.fdm-bottomnav a'):null;
    if(!a) return;
    var k=a.dataset&&a.dataset.k; if(!k) return;
    if(onFoundation){
      ev.preventDefault(); ev.stopPropagation();
      location.href='/#'+({home:'/',book:'/'+(myGrade()||''),game:'/games',found:'/foundation',me:'/me'}[k]||'/');
      return;
    }
    if(k==='book'){
      ev.preventDefault(); ev.stopPropagation();
      var g=myGrade(); if(g){location.hash='#/'+g} else {picker()}
    }
  },true);

  var t=0,iv=setInterval(function(){t++;if(fix()||t>60)clearInterval(iv)},250);
  window.addEventListener('hashchange',function(){setTimeout(fix,400)});
  window.addEventListener('popstate',function(){setTimeout(fix,400)});
  /* keep the inline «أكّد اسمك» signup block off the grade pages for a guest; it stays on the home page */
  function tidyOnboarding(){
    var onGrade=/^#\/(prim|prep)[1-6](\/|$)/.test(location.hash||'');
    document.querySelectorAll('#root section, #root div').forEach(function(el){
      if(!onGrade) return;
      var t2=(el.innerText||'').trim();
      if(/^(الخطوة الأخيرة\s*)?أكّد اسمك/.test(t2) && el.offsetHeight>40){
        el.style.setProperty('display','none','important');
      }
    });
  }
  setInterval(tidyOnboarding,900);
})();

/* v1150: routes that render nothing but the site blurb must not be offered as doors. */
(function(){
  var DEAD={'#/arena':1,'#/daily':1,'#/weekly':1,'#/quiz':1,'#/mindmaps':1};
  function sweep(){
    var as=document.querySelectorAll('a[href]');
    for(var i=0;i<as.length;i++){
      var a=as[i], h=(a.getAttribute('href')||'');
      var tail=h.replace(/^.*?#/,'#');
      if(!DEAD[tail]) continue;
      if(a.getAttribute('data-fd-dead')) continue;
      a.setAttribute('data-fd-dead','1');
      a.removeAttribute('href');
      a.setAttribute('aria-disabled','true');
      a.style.opacity='.55';
      a.style.pointerEvents='none';
      var tag=document.createElement('span');
      tag.textContent=' قيد الإنشاء';
      tag.style.fontSize='11px';tag.style.opacity='.8';
      a.appendChild(tag);
    }
  }
  function start(){sweep();setInterval(sweep,1200)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* v1163: #/<grade>/games renders a heading and nothing else on every grade. Send it to the
   games index, which is real and lets him pick his grade there. */
(function(){
  function go(){
    var m=/^#\/(prep1|prep2|prep3|prim1|prim2|prim3|prim4|prim5|prim6)\/games\/?(\?|$)/.exec(location.hash||'');
    if(!m) return;
    try{ sessionStorage.setItem('fd-grade-games',m[1]) }catch(e){}
    location.replace('/index.html#/games');
  }
  addEventListener('hashchange',go);
  if(document.readyState!=='loading') go(); else addEventListener('DOMContentLoaded',go);
  setTimeout(go,300);
})();

/* v1164: prim1/prim2/prim3 have no route in this bundle - their words files do exist.
   Send those three doors to a real words screen built from the grade's own file. */
(function(){
  function go(){
    var m=/^#\/(prim1|prim2|prim3)\/?(\?|$)/.exec(location.hash||'');
    if(!m) return;
    location.replace('/grade.html?g='+m[1]);
  }
  addEventListener('hashchange',go);
  if(document.readyState!=='loading') go(); else addEventListener('DOMContentLoaded',go);
  setTimeout(go,300);
})();

/* v1181: #/<grade>/book never existed as a hash route - send it to the real book page */
(function(){
  function go(){
    var m=/^#\/(prep[123]|prim[456])\/book\b/.exec(location.hash||'');
    if(m) location.replace('/book.html?g='+m[1]);
  }
  addEventListener('hashchange',go);
  if(document.readyState!=='loading') setTimeout(go,0); else addEventListener('DOMContentLoaded',go);
})();

/* v1174/v1177: the Al-Moasser book screens. Prep 1, 2 and 3 each get a card on their grade
   page that opens the book built from that grade's own files. Additive. */
(function(){
  var DATA={
    prep1:{name:'أولى إعدادي',n:[539,819,40,42,743]},
    prep2:{name:'تانية إعدادي',n:[641,1199,40,39,689]},
    prep3:{name:'تالتة إعدادي',n:[834,966,70,41,520]},
    prim4:{name:'رابعة ابتدائي',n:[1600,590,null,73,null]},
    prim5:{name:'خامسة ابتدائي',n:[1431,1006,111,81,866]},
    prim6:{name:'سادسة ابتدائي',n:[1130,null,72,49,574]}
  };
  function desc(n){
    var p=[];
    if(n[0])p.push(n[0]+' سؤال اختيار');
    if(n[1])p.push(n[1]+' تمرين مكتوب');
    if(n[2])p.push(n[2]+' قطعة');
    if(n[3])p.push(n[3]+' كتابة');
    if(n[4])p.push(n[4]+' كلمة');
    return p.join(' · ')+'. كلها من كتاب الصف نفسه.';
  }
  function go(){
    var m=/^#\/(prep[123]|prim[456])\/?(\?|$)/.exec(location.hash||'');
    if(!m) return;
    var g=m[1], d=DATA[g], id='fd-book-card-'+g;
    if(document.getElementById(id)) return;
    var root=document.getElementById('root'); if(!root) return;
    var box=document.createElement('section');
    box.id=id; box.dir='rtl';
    box.style.cssText='margin:14px 0;padding:14px;border-radius:16px;background:var(--fdm-surface,#221a35);border:1.6px solid #5b36c4;color:inherit';
    box.innerHTML='<div style="font-weight:800;font-size:16px;margin-bottom:6px">كتاب المعاصر — '+d.name+'</div>'+
      '<div style="font-size:13.5px;opacity:.85;line-height:1.7;margin-bottom:10px">'+desc(d.n)+'</div>'+
      '<a href="/book.html?g='+g+'" style="display:block;text-align:center;text-decoration:none;background:#5b36c4;color:#fff;font-weight:800;padding:11px;border-radius:12px">افتح كتاب '+d.name+'</a>';
    root.appendChild(box);
  }
  addEventListener('hashchange',function(){setTimeout(go,400)});
  if(document.readyState!=='loading') setTimeout(go,600); else addEventListener('DOMContentLoaded',function(){setTimeout(go,600)});
  setInterval(go,2500);
})();
