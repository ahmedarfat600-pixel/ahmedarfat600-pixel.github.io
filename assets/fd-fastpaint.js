/* v1143: a grade page must never show another grade's numbers or name while it loads. */
(function(){
  var G=/(?:^|\/)(prep1|prep2|prep3|prim1|prim2|prim3|prim4|prim5|prim6)(?:\/|$)/;
  var root=document.documentElement, sk=null, grade=null;
  function pick(){ try{var m=G.exec(location.hash||'');return m?m[1]:null}catch(e){return null} }
  function skel(){
    if(sk||!document.body) return;
    sk=document.createElement('div'); sk.className='fd-skel'; sk.setAttribute('aria-hidden','true');
    sk.innerHTML='<div class="fd-skel-bar"></div><div class="fd-skel-bar"></div><div class="fd-skel-bar"></div>';
    document.body.appendChild(sk);
  }
  function done(){
    if(!root.classList.contains('fd-boot')) return;
    root.classList.remove('fd-boot');
    if(sk&&sk.parentNode) sk.parentNode.removeChild(sk);
    sk=null;
  }
  function waitForMap(){
    var t=setInterval(function(){
      if(document.querySelectorAll('button.hub-chip').length>2){
        clearInterval(t);
        requestAnimationFrame(function(){requestAnimationFrame(done)});
      }
    },120);
    setTimeout(function(){clearInterval(t);done()},7000);
  }
  function boot(g){
    grade=g;
    root.classList.add('fd-boot');
    if(document.body) skel(); else document.addEventListener('DOMContentLoaded',skel);
    var p;
    try{p=fetch('/words-'+g+'.json',{cache:'force-cache'})}catch(e){p=null}
    (p&&p.then?p:Promise.resolve()).then(waitForMap,waitForMap);
  }
  var g=pick();
  if(g) boot(g);
  window.addEventListener('hashchange',function(){
    var n=pick();
    if(n&&n!==grade) boot(n);
  });
})();
