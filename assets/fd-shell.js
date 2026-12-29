/* fd-shell.js - v1154: one route change = one clean screen.
   The bundle mounts a screen partly when the route changes inside the app (a screen can lose
   its toolbar to a race with its own data fetch). Rather than patch that, the shell gives every
   supported route a real document load: the same fresh mount a cold visit gets, which is the one
   path we can prove is complete. Additive; routes outside the list keep the current behaviour. */
(function(){
  if(window.__fdShell) return; window.__fdShell=1;
  var GRADES={prep1:1,prep2:1,prep3:1,prim1:1,prim2:1,prim3:1,prim4:1,prim5:1,prim6:1};
  var EXTRA={games:1,dictionary:1,hub:1};
  function slug(){
    var m=/(?:^|\/)([a-z0-9]+)(?:\/|$)/.exec((location.hash||'').replace(/^#\/?/,'#/'));
    if(!m) return '';
    return m[1];
  }
  function supported(s){ return !!(GRADES[s]||EXTRA[s]) }
  var KEY='fd-shell-load';
  var stamp=Date.now();
  try{ window.__fdShellStamp=stamp }catch(e){}
  var last=0;
  function go(){
    var s=slug();
    if(!s||!supported(s)) return;
    var now=Date.now();
    if(now-last<1500) return;
    last=now;
    try{
      var prev=sessionStorage.getItem(KEY);
      sessionStorage.setItem(KEY,String(now));
      if(prev && now-Number(prev)<1500) return; /* just came from a shell load */
    }catch(e){}
    document.documentElement.classList.add('fd-boot');
    var url=location.pathname+location.hash;
    location.replace(url);
  }
  window.addEventListener('hashchange',function(){ setTimeout(go,0) });
})();
