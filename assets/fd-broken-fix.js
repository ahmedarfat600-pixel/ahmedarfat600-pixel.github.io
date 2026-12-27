/* Faslna broken-fix (additive): Escape closes sheets/menus, route change
   scrolls to top, منهجي from /foundation goes to main app, games filter
   chips stay reachable. Nothing removed; Ahmed photo untouched. */
(function(){'use strict';
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape')return;
  document.body.classList.remove('fdm2-open','fdc2-open');
  document.querySelectorAll('.fdm2-scrim,.fdc2-scrim').forEach(function(n){n.style.pointerEvents='none'});
});
addEventListener('hashchange',function(){setTimeout(function(){scrollTo(0,0)},60)});
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');
  if(a&&location.pathname.indexOf('/foundation')===0){
    var h=a.getAttribute('href')||'';
    var m=h.match(/#\/(prim\d|prep\d)/);
    if(m){e.preventDefault();location.href='/#/'+m[1];}
  }
},true);
window.__fdBrokenFix=true;
})();
