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
/* v933/v934: clear stray page text from a tab, keep its icon and its own label */
(function(){try{
  var L={home:'الرئيسية',book:'منهجي',game:'ألعاب',found:'تأسيس',me:'أنا'};
  function tidy(){
    var nav=document.querySelector('.fdm-bottomnav');if(!nav)return;
    nav.querySelectorAll('a').forEach(function(a){
      [].slice.call(a.childNodes).forEach(function(n){
        if(n.nodeType===3){n.textContent=''}
      });
      var svg=a.querySelector('svg');
      if(svg){svg.style.display='';svg.style.width='24px';svg.style.height='24px'}
      var spans=[].slice.call(a.querySelectorAll('span'));
      var label=spans.filter(function(s){return !s.querySelector('svg')&&(s.textContent||'').trim().length>0})[0]||spans[spans.length-1];
      if(label){var k=a.dataset.k;if(k&&L[k])label.textContent=L[k];label.style.display='block';label.style.fontSize='11px'}
    });
  }
  var t=0,iv=setInterval(function(){t++;tidy();if(t>60)clearInterval(iv)},300);
  window.addEventListener('hashchange',function(){setTimeout(tidy,400)});
}catch(e){}})();
