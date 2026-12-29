/* fd-prep2-passages.js — item 6: the تانية إعدادي passages screen reads the
   book's own passage file instead of the bundle's short array.
   Additive: it inserts its own section and never removes the app's nodes. */
(function(){
  'use strict';
  if(window.__fdP2Passages) return; window.__fdP2Passages=1;
  var rows=null, busy=false;
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function arr(v){ if(Array.isArray(v)) return v; if(typeof v==='string'&&v.trim().charAt(0)==='['){try{var a=JSON.parse(v);if(Array.isArray(a))return a}catch(e){}} return v?[v]:[] }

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

  var NAMES={prep2:'تانية إعدادي',prep3:'تالتة إعدادي'};
  function curGrade(){var m=/^#\/(prep2|prep3)\/passages\/?$/.exec(location.hash||'');return m?m[1]:''}
  function onRoute(){return !!curGrade()}
  var rowsFor={};
  function load(){
    var g=curGrade()||'prep2';
    if(rowsFor[g]) return Promise.resolve(rowsFor[g]);
    return fetch('/elmoasser-passages-'+g+'.json',{cache:'force-cache'}).then(function(r){return r.json()})
      .then(function(d){rowsFor[g]=Array.isArray(d)?d:[];return rowsFor[g]});
  }
  function render(){
    try{
      if(!onRoute()){var old=document.getElementById('fd-p2-passages');if(old&&old.parentNode)old.parentNode.removeChild(old);return}
      if(document.getElementById('fd-p2-passages')||busy) return;
      var root=document.getElementById('root')||document.querySelector('main');
      if(!root) return;
      busy=true;
      var box=document.createElement('section');
      box.className='fd-fix-card'; box.id='fd-p2-passages'; box.setAttribute('dir','rtl');
      var GN=NAMES[curGrade()]||'تانية إعدادي';
      box.innerHTML='<h3>القطع — '+GN+'</h3><p>بنجهّز القطع من كتاب المعاصر…</p>';
      root.appendChild(box);
      load().then(function(list){
        if(!document.body.contains(box)){busy=false;return}
        if(!list.length){box.innerHTML='<h3>القطع — '+GN+'</h3><p>القطع مش متاحة دلوقتي.</p>';busy=false;return}
        var h='<h3>القطع — '+GN+' ('+list.length+' قطعة)</h3>';
        h+=list.map(function(p,i){
          var xs=arr(p.x).join('\n\n'), trs=arr(p.tr).join('\n\n');
          return '<article class="fd-p2-p" data-u="'+esc(p.u)+'" data-slug="'+esc(slugOf(arr(p.x).join(' ')))+'" style="border-top:1px solid #e6e0f5;padding:10px 0">'+
            '<div style="font-weight:800">'+(i+1)+'. '+esc(p.section||p.source||'')+' · صفحة '+esc(p.sb||'')+'</div>'+
            (xs?'<div dir="ltr" style="white-space:pre-wrap;margin:6px 0">'+esc(xs)+'</div>':'')+
            (trs?'<details><summary style="cursor:pointer;font-weight:700">الترجمة</summary><div style="white-space:pre-wrap;margin:6px 0">'+esc(trs)+'</div></details>':'')+
            '</article>';
        }).join('');
        box.innerHTML=h;
        [].slice.call(box.querySelectorAll('article')).forEach(function(art){art.appendChild(listenBtn(art.getAttribute('data-slug')||''))});
        audioIndex();
        busy=false;
      }).catch(function(){box.innerHTML='<h3>القطع — تانية إعدادي</h3><p>تعذّر تحميل القطع.</p>';busy=false});
    }catch(e){busy=false}
  }
  function boot(){setTimeout(render,900);setTimeout(render,2200);setTimeout(render,4000)}
  addEventListener('hashchange',function(){setTimeout(render,500)});
  var t=0;try{new MutationObserver(function(){clearTimeout(t);t=setTimeout(render,200)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
  if(document.readyState!=='loading') boot(); else addEventListener('DOMContentLoaded',boot);
})();
