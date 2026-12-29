/* Faslna games, dark theme (additive).
   1) reads the same theme key the app uses;
   2) on dark, re-surfaces any white panel a game hardcodes in its own CSS, so a game
      page never shows a light card on a dark page. Only backgrounds that are near-white
      are touched, and the highlighted/selected states are left alone. */
(function(){
  try{ if(localStorage.getItem('faslna-dark')==='1') document.documentElement.classList.add('dark'); }catch(e){}
  function dark(){ return document.documentElement.classList.contains('dark'); }
  var SURF='#241A3F', INK='#F3EEFF';
  function isWhite(c){
    var m=/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(c||'');
    if(!m) return false;
    if(m[4]!==undefined && parseFloat(m[4])<0.5) return false;
    return +m[1]>235 && +m[2]>235 && +m[3]>235;
  }
  function pass(){
    if(!dark()) return;
    var root=document.getElementById('app')||document.body;
    var els=root.querySelectorAll('div,button,a,section,li,span,p');
    var n=0;
    for(var i=0;i<els.length && n<400;i++){
      var el=els[i], cls=String(el.className||'');
      if(/(^|\s)(now|on|sel|active|chosen|picked|right|wrong)(\s|$)/.test(cls)) continue;
      var st=getComputedStyle(el);
      if(!isWhite(st.backgroundColor)) continue;
      el.style.setProperty('background',SURF,'important');
      el.style.setProperty('background-color',SURF,'important');
      var kids=[el].concat([].slice.call(el.querySelectorAll('*')));
      for(var k=0;k<kids.length && k<60;k++){
        var kc=getComputedStyle(kids[k]).color||'';
        var cm=/rgb\((\d+),\s*(\d+),\s*(\d+)/.exec(kc);
        if(!cm) continue;
        var luma=(0.299*+cm[1]+0.587*+cm[2]+0.114*+cm[3])/255;
        if(luma<0.45) kids[k].style.setProperty('color',INK,'important');
      }
      n++;
    }
  }
  function boot(){ pass(); setTimeout(pass,600); setTimeout(pass,1600);
    if(window.MutationObserver){var t=0;new MutationObserver(function(){clearTimeout(t);t=setTimeout(pass,350)}).observe(document.body,{childList:true,subtree:true});}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
