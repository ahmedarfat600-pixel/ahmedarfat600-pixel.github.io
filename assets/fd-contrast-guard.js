/* fd-contrast-guard.js — repair: nothing renders light-on-light.
   On a dark page, any element whose background and text are both light gets a
   readable text colour; on a light page, the mirror case. Also keeps the last
   card clear of the bottom tab bar. Display-only, additive. */
(function(){
  'use strict';
  if(window.__fdContrast) return; window.__fdContrast=1;
  function lum(c){
    var m=/rgba?\(([^)]+)\)/.exec(c||''); if(!m) return null;
    var p=m[1].split(',').map(function(x){return parseFloat(x)});
    if(p.length>3&&p[3]===0) return null;
    var r=p[0]/255,g=p[1]/255,b=p[2]/255;
    return 0.2126*r+0.7152*g+0.0722*b;
  }
  function bgOf(el){
    var n=el;
    while(n&&n!==document.documentElement){
      var c=getComputedStyle(n).backgroundColor; var l=lum(c);
      if(l!==null) return l;
      n=n.parentElement;
    }
    return lum(getComputedStyle(document.body).backgroundColor)||1;
  }
  function darkPage(){
    var b=document.body;
    if(!b) return false;
    if(/(^|\s)(fd-dark|dark)(\s|$)/.test(b.className)) return true;
    var l=lum(getComputedStyle(b).backgroundColor);
    return l!==null && l<0.35;
  }
  function fix(){
    try{
      var dark=darkPage();
      var els=document.querySelectorAll('p,li,div,span,td,h1,h2,h3,h4,b,strong,small,label,a,button,summary,figcaption');
      var n=0;
      for(var i=0;i<els.length&&n<400;i++){
        var e=els[i];
        if(!e.offsetParent) continue;
        if(e.children.length>2) continue;
        var t=(e.textContent||'').trim(); if(!t) continue;
        var cs=getComputedStyle(e);
        var fg=lum(cs.color); if(fg===null) continue;
        var bg=bgOf(e);
        if(bg>0.62 && fg>0.55){ e.style.setProperty('color','#1e1830','important'); n++ }
        else if(bg<0.35 && fg<0.45){ e.style.setProperty('color','#f4f1ff','important'); n++ }
      }
      // keep the last card clear of the tab bar
      var bar=document.querySelector('.fd-bar,.fd-bottom,.fdm-bar,nav.fd-nav');
      var h=bar?Math.round(bar.getBoundingClientRect().height):72;
      var main=document.getElementById('root')||document.querySelector('main');
      if(main && !main.getAttribute('data-fdpad')){ main.style.setProperty('padding-bottom',(h+28)+'px','important'); main.setAttribute('data-fdpad','1') }
      if(window.__fdContrastFixed!==n) window.__fdContrastFixed=n;
    }catch(e){}
  }

  function dockSections(){
    try{
      var bs=document.querySelectorAll('button,a');
      for(var i=0;i<bs.length;i++){
        var b=bs[i];
        if((b.textContent||'').indexOf('الأقسام')<0) continue;
        if(b.getBoundingClientRect().height<18) continue;
        if(b.getAttribute('data-fd-docked')==='1') continue;
        b.setAttribute('data-fd-docked','1');
        b.style.setProperty('position','sticky','important');
        b.style.setProperty('top','6px','important');
        b.style.setProperty('bottom','auto','important');
        b.style.setProperty('right','auto','important');
        b.style.setProperty('left','auto','important');
        b.style.setProperty('float','left','important');
        b.style.setProperty('margin','6px 10px 8px 10px','important');
        b.style.setProperty('z-index','30','important');
      }
    }catch(e){}
  }


  var userTouched=false;
  document.addEventListener('click',function(){userTouched=true},true);
  function coldSections(){
    try{
      if(userTouched) return;
      var bs=document.querySelectorAll('button,a');
      for(var i=0;i<bs.length;i++){
        var b=bs[i];
        if((b.textContent||'').indexOf('الأقسام')<0) continue;
        if(b.getAttribute('aria-expanded')==='true'){
          b.setAttribute('aria-expanded','false');
          b.textContent='☰ الأقسام';
        }
      }
    }catch(e){}
  }


  function wrapSubnav(){
    try{
      var rows=document.querySelectorAll('.hub-subnav');
      for(var i=0;i<rows.length;i++){
        var r=rows[i];
        if(r.getAttribute('data-fdwrap')==='1') continue;
        if(r.scrollWidth<=r.clientWidth+4) continue;
        r.setAttribute('data-fdwrap','1');
        r.style.setProperty('flex-wrap','wrap','important');
        r.style.setProperty('overflow-x','visible','important');
        r.style.setProperty('overflow-y','visible','important');
        r.style.setProperty('row-gap','6px','important');
        r.style.setProperty('padding-inline','4px','important');
      }
    }catch(e){}
  }

  function boot(){setTimeout(function(){fix();dockSections();wrapSubnav()},1200);setTimeout(function(){fix();dockSections()},2600);setTimeout(function(){fix();dockSections()},5200);setInterval(function(){fix();dockSections();coldSections();wrapSubnav()},4000)}
  addEventListener('hashchange',function(){setTimeout(function(){fix();dockSections()},700)});
  if(document.readyState!=='loading') boot(); else addEventListener('DOMContentLoaded',boot);
})();
