/* fd-passages-book.js — the passages screens read the book's own passage files.
   Grades: رابعة (37), خامسة (111), سنة ستة (72). Additive: inserts its own
   section, never removes the app's nodes. */
(function(){
  'use strict';
  if(window.__fdPassBook) return; window.__fdPassBook=1;
  var CFG={
    prim4:{file:'/elmoasser-passages-prim4.json',label:'رابعة ابتدائي',pick:function(d){return d.passages||[]}},
    prim5:{file:'/elmoasser-passages-prim5.json',label:'خامسة ابتدائي',pick:function(d){return d||[]}},
    prim6:{file:'/elmoasser-passages-p6.json',label:'سنة ستة ابتدائي',pick:function(d){return d||[]}},
    prep3:{file:'/elmoasser-passages-prep3.json',label:'تالتة إعدادي',pick:function(d){return d.passages||d||[]}}
  };
  var cache={}, busy={};
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function arr(v){if(Array.isArray(v))return v;if(typeof v==='string'&&v.trim().charAt(0)==='['){try{var a=JSON.parse(v);if(Array.isArray(a))return a}catch(e){}}return v?[v]:[]}

  function slugOf(t){return String(t||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,120)}
  var AUD=null;
  function audioIndex(){ if(AUD) return AUD; AUD={}; fetch('/passages-audio-index.json',{cache:'force-cache'}).then(function(r){return r.json()}).then(function(a){(a||[]).forEach(function(s){AUD[s]=1});refreshButtons()}).catch(function(){}); return AUD }
  function refreshButtons(){ try{[].slice.call(document.querySelectorAll('button.fd-listen')).forEach(function(b){var s=b.getAttribute('data-slug')||'';if(AUD&&AUD[s]){b.disabled=false;b.textContent='اسمع';b.style.opacity=''}else{b.disabled=true;b.textContent='قيد التسجيل';b.style.opacity='.65'}})}catch(e){} }
  function listenBtn(slug){
    var text=slug;
    var b=document.createElement('button'); b.type='button'; b.className='fd-listen';
    b.textContent='قيد التسجيل'; b.disabled=true; b.style.opacity='.65'; b.setAttribute('data-slug',slug); b.style.cssText='margin:6px 0;padding:8px 14px;border-radius:12px;border:2px solid #d9cdf5;background:#fff;color:#4b2e8f;font:inherit;font-weight:800;cursor:pointer';
    var au=null;
    b.onclick=function(){
      var s=slugOf(text); if(!s) return;
      if(!au){au=new Audio('/words/'+s+'.mp3'); au.onerror=function(){b.textContent='التسجيل بيتجهز'; b.disabled=true; b.style.opacity='.7'}}
      if(au.paused){b.textContent='إيقاف'; au.play().catch(function(){b.textContent='التسجيل بيتجهز';b.disabled=true;b.style.opacity='.7'})}
      else{b.textContent='اسمع'; au.pause(); au.currentTime=0}
      au.onended=function(){b.textContent='اسمع'};
    };
    return b;
  }

  function route(){var m=/^#\/(prim[456]|prep3)\/passages\/?$/.exec(location.hash||'');return m?m[1]:null}
  function text(v){return arr(v).map(function(s){return typeof s==='string'?s:''}).join('\n\n')}
  function render(){
    try{
      var g=route();
      var olds=document.querySelectorAll('.fd-passbook');
      for(var i=0;i<olds.length;i++){var o=olds[i];if(!g||o.getAttribute('data-g')!==g){if(o.parentNode)o.parentNode.removeChild(o)}}
      if(!g||busy[g]) return;
      if(document.querySelector('.fd-passbook[data-g="'+g+'"]')) return;
      var root=document.getElementById('root')||document.querySelector('main'); if(!root) return;
      busy[g]=1;
      var cfg=CFG[g];
      var box=document.createElement('section');
      box.className='fd-fix-card fd-passbook'; box.id='fd-passbook-'+g; box.setAttribute('data-g',g); box.setAttribute('dir','rtl');
      box.innerHTML='<h3>القطع — '+cfg.label+'</h3><p>بنجهّز القطع من الكتاب…</p>';
      root.appendChild(box);
      var p=cache[g]?Promise.resolve(cache[g]):fetch(cfg.file,{cache:'force-cache'}).then(function(r){return r.json()}).then(function(d){cache[g]=cfg.pick(d);return cache[g]});
      p.then(function(list){
        if(!document.body.contains(box)){busy[g]=0;return}
        if(!list||!list.length){box.innerHTML='<h3>القطع — '+cfg.label+'</h3><p>القطع مش متاحة دلوقتي.</p>';busy[g]=0;return}
        var h='<h3>القطع — '+cfg.label+' ('+list.length+' قطعة)</h3>';
        h+=list.map(function(q,i){
          var en=text(q.x), tr=text(q.tr);
          var title=(q.t&&String(q.t).trim())||q.section||q.source||'';
          var page=q.sb?(' · صفحة '+esc(q.sb)):'';
          var meta=q.k?(' · '+esc(q.k)):'';
          return '<article class="fd-passbook-item" data-u="'+esc(q.u)+'" data-slug="'+esc(slugOf(arr(q.x).join(' ')))+'" style="border-top:1px solid #e6e0f5;padding:10px 0">'+
            '<div style="font-weight:800">'+(i+1)+'. '+esc(title)+page+meta+'</div>'+
            (en?'<div dir="ltr" style="white-space:pre-wrap;margin:6px 0">'+esc(en)+'</div>':'')+
            (tr?'<details><summary style="cursor:pointer;font-weight:700">الترجمة</summary><div style="white-space:pre-wrap;margin:6px 0">'+esc(tr)+'</div></details>':'')+
            '</article>';
        }).join('');
        box.innerHTML=h; [].slice.call(box.querySelectorAll('article')).forEach(function(art){art.appendChild(listenBtn(art.getAttribute('data-slug')||''))}); audioIndex(); busy[g]=0;
      }).catch(function(){box.innerHTML='<h3>القطع — '+cfg.label+'</h3><p>تعذّر تحميل القطع.</p>';busy[g]=0});
    }catch(e){}
  }
  function boot(){setTimeout(render,900);setTimeout(render,2200);setTimeout(render,4200)}
  addEventListener('hashchange',function(){setTimeout(render,500)});
  var t=0;try{new MutationObserver(function(){clearTimeout(t);t=setTimeout(render,250)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
  if(document.readyState!=='loading') boot(); else addEventListener('DOMContentLoaded',boot);
})();
