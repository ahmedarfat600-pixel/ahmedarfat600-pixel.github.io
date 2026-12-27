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
