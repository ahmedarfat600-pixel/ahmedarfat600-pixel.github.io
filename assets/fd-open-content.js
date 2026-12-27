/* fd-open-content.js — content is open to everyone.
   A visitor on a content route is given the app's own local guest profile
   (the «تسجيل كزائر» path, driven exactly as a person would), so the content
   renders instead of a sign-in wall. Progress, the arena, records and the
   admin panel keep their own gates. Additive: nothing is removed. */
(function(){
  'use strict';
  if(window.__fdOpenContent) return; window.__fdOpenContent=1;
  var GRADES={prim1:'أولى ابتدائي',prim2:'تانية ابتدائي',prim3:'تالتة ابتدائي',prim4:'رابعة ابتدائي',prim5:'خامسة ابتدائي',prim6:'سنة ستة ابتدائي',prep1:'أولى إعدادي',prep2:'تانية إعدادي',prep3:'تالتة إعدادي'};
  var CONTENT=/^#\/(prim[1-6]|prep[1-3])(\/|\?|$)/;
  function hasSession(){try{return !!localStorage.getItem('loc:session')}catch(e){return false}}
  function setVal(el,v){try{var d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;d.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}
  function vis(el){return el&&el.offsetParent!==null}
  function exact(t){return [].slice.call(document.querySelectorAll('button,a,label,div[role=button]')).filter(function(e){return vis(e)&&(e.textContent||'').trim()===t&&!/جوجل/.test(e.textContent||'')})[0]||null}
  function gradeLabel(){var m=/^#\/(prim[1-6]|prep[1-3])/.exec(location.hash||'');return m?GRADES[m[1]]:null}
  var n=0, done=false;
  function step(){
    try{
      if(done) return;
      if(!CONTENT.test(location.hash||'')) return;
      if(hasSession()){ done=true; return }
      if(n++>24) return;
      var ins=[].slice.call(document.querySelectorAll('input')).filter(vis);
      var nameIn=ins.filter(function(i){return (i.type||'text')==='text'})[0];
      if(nameIn&&(nameIn.value||'').trim().split(/\s+/).length<2) setVal(nameIn,'زائر تلميذ');
      var lab=gradeLabel();
      if(lab){var c=exact(lab); if(c&&c.getAttribute('aria-pressed')!=='true'&&!c.classList.contains('on')) c.click()}
      var b=exact('تسجيل كزائر')||exact('أؤكد اسمي وأبدأ')||exact('كمّل كزائر');
      if(b) b.click();
      if(hasSession()&&/[?&]u=/.test(location.hash||'')){
        try{ if(sessionStorage.getItem('fd-open-reloaded')!=='1'){ sessionStorage.setItem('fd-open-reloaded','1'); location.reload() } }catch(e){}
      }
    }catch(e){}
  }
  function boot(){
    var t=[300,900,1600,2600,4000,6000,8500,11000];
    t.forEach(function(ms){setTimeout(step,ms)});
    addEventListener('hashchange',function(){n=0;done=false;t.forEach(function(ms){setTimeout(step,ms)})});
  }
  if(document.readyState!=='loading') boot(); else addEventListener('DOMContentLoaded',boot);
})();
