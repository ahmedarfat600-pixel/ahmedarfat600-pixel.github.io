/* Faslna Bottom Bar v923 — additive only: polishes the existing .fdm-bottomnav
   (created by fd-modern.js). Deletes nothing; Ahmed's photo untouched. */
(function(){try{if(window.__FDB)return;window.__FDB=1;
var LABELS={home:'الرئيسية',book:'منهجي',game:'ألعاب',found:'تأسيس',me:'أنا'};
function polish(){
  var nav=document.querySelector('.fdm-bottomnav');
  if(!nav)return false;
  nav.setAttribute('role','navigation');
  nav.setAttribute('aria-label','التنقل الرئيسي');
  nav.querySelectorAll('a').forEach(function(a){
    var k=a.dataset.k;
    if(k&&LABELS[k])a.setAttribute('aria-label',LABELS[k]);
    var svg=a.querySelector('svg');
    if(svg){svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false')}
  });
  return true;
}
/* fd-modern creates the bar after load; poll briefly until it exists, then stop */
var tries=0;
var iv=setInterval(function(){tries++;if(polish()||tries>40)clearInterval(iv)},150);
window.addEventListener('hashchange',function(){setTimeout(polish,380)});
}catch(e){}})();
/* v933: strip anything inside a tab that is not its icon or its label */
(function(){try{
  function tidy(){
    var nav=document.querySelector('.fdm-bottomnav');if(!nav)return;
    nav.querySelectorAll('a').forEach(function(a){
      [].slice.call(a.childNodes).forEach(function(n){
        if(n.nodeType===3&&n.textContent.trim()){n.textContent=''}
        else if(n.nodeType===1&&n.tagName!=='SVG'&&n.tagName!=='SPAN'){n.style.display='none'}
      });
      a.querySelectorAll('span').forEach(function(s,i){if(i>0)s.remove()});
      var sp=a.querySelector('span');var k=a.dataset.k;
      var L={home:'الرئيسية',book:'منهجي',game:'ألعاب',found:'تأسيس',me:'أنا'};
      if(sp&&k&&L[k])sp.textContent=L[k];
    });
  }
  var t=0,iv=setInterval(function(){t++;tidy();if(t>60)clearInterval(iv)},300);
  window.addEventListener('hashchange',function(){setTimeout(tidy,400)});
}catch(e){}})();
