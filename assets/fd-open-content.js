/* fd-open-content.js — content is open to everyone.
   A visitor who lands on a content route is quietly given a local guest
   profile (the app's own «تسجيل كزائر» path, driven the way a person would),
   so the content renders instead of a sign-in wall. Sign-in still gates
   progress, the arena, records and the admin panel because those are
   separate routes. Additive: it never removes the app's nodes. */
(function(){
  'use strict';
  if(window.__fdOpenContent) return; window.__fdOpenContent=1;
  var GRADES={prim1:'أولى ابتدائي',prim2:'تانية ابتدائي',prim3:'تالتة ابتدائي',prim4:'رابعة ابتدائي',prim5:'خامسة ابتدائي',prim6:'سنة ستة ابتدائي',prep1:'أولى إعدادي',prep2:'تانية إعدادي',prep3:'تالتة إعدادي'};
  var CONTENT=/^#\/(prim[1-6]|prep[1-3])(\/|\?|$)/;
  var tries=0;
  function setVal(el,v){
    try{
      var d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
      d.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true}));
    }catch(e){}
  }
  function gradeOfRoute(){
    var m=/^#\/(prim[1-6]|prep[1-3])/.exec(location.hash||'');
    return m?m[1]:null;
  }
  function visible(el){return el&&el.offsetParent!==null}
  function byText(re){
    var els=[].slice.call(document.querySelectorAll('button,a,div[role=button],label,span'));
    return els.filter(function(e){return visible(e)&&re.test((e.textContent||'').trim())&&!/جوجل|Google/.test(e.textContent||'')})[0]||null;
  }
  function step(){
    try{
      if(!CONTENT.test(location.hash||'')) return;
      if(tries>26) return;
      tries++;
      var ins=[].slice.call(document.querySelectorAll('input')).filter(visible);
      var nameIn=ins.filter(function(i){return /text|^$/.test(i.type)})[0];
      if(nameIn && !nameIn.value) setVal(nameIn,'زائر');
      var g=gradeOfRoute(), label=g?GRADES[g]:null;
      if(label){
        var chip=[].slice.call(document.querySelectorAll('button,a,label,div[role=radio],div[role=button]')).filter(function(e){return visible(e)&&(e.textContent||'').trim()===label})[0];
        if(chip && chip.getAttribute('aria-pressed')!=='true' && !chip.classList.contains('on')) chip.click();
      }
      var b=byText(/^(تسجيل كزائر|أؤكد اسمي وأبدأ|كمّل كزائر|ابدأ كزائر)$/)||byText(/تسجيل كزائر|أؤكد اسمي/);
      if(b){ b.click(); }
    }catch(e){}
  }
  function boot(){
    var t=[0,600,1400,2600,4200,6500,9000,12000];
    t.forEach(function(ms){setTimeout(step,ms)});
    addEventListener('hashchange',function(){tries=0;t.forEach(function(ms){setTimeout(step,ms)})});
  }
  if(document.readyState!=='loading') boot(); else addEventListener('DOMContentLoaded',boot);
})();
