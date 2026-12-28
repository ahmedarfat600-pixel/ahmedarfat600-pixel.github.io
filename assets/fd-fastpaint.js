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
    (p&&p.then?p:Promise.resolve()).then(function(){waitForMap();watchCrumb()},function(){waitForMap();watchCrumb()});
  }

  /* v1146: the crumb must name the grade you are actually on, never the one you came from. */
  var NAMES={prep1:'أولى إعدادي',prep2:'تانية إعدادي',prep3:'تالتة إعدادي',prim1:'أولى ابتدائي',prim2:'تانية ابتدائي',prim3:'تالتة ابتدائي',prim4:'رابعة ابتدائي',prim5:'خامسة ابتدائي',prim6:'سادسة ابتدائي'};
  function fixCrumb(){
    if(!grade||!NAMES[grade]) return;
    var want=NAMES[grade], nodes=document.querySelectorAll('.fdm-crumb,.fd-crumb,.fd-breadcrumb');
    for(var i=0;i<nodes.length;i++){
      var el=nodes[i], t=el.textContent||'', out=t;
      Object.keys(NAMES).forEach(function(k){ if(k!==grade && NAMES[k]!==want) out=out.split(NAMES[k]).join(want) });
      if(out!==t){
        var hit=null;
        (function walk(n){ for(var j=0;j<n.children.length;j++){ var c=n.children[j]; if(c.children.length) walk(c); else if((c.textContent||'').indexOf(want)<0 && /[ء-ي]/.test(c.textContent||'')) { if(!hit) hit=c } } })(el);
        if(hit) hit.textContent=out.replace(/^[^ء-ي]*/,'').trim()||want; else el.textContent=out;
      }
    }
  }
  function watchCrumb(){
    fixCrumb();
    var n=0, t=setInterval(function(){ fixCrumb(); if(++n>20) clearInterval(t) },200);
  }
  var g=pick();
  if(g) boot(g);
  document.addEventListener('click',function(e){
    var b=e.target&&e.target.closest?e.target.closest('button.hub-chip'):null;
    if(!b) return;
    var t=(b.textContent||'').trim();
    if(t.indexOf('كلمات مش في وحدات')!==0 && t.indexOf('مسرد الكتاب')!==0) return;
    var g=pick(); if(!g) return;
    e.preventDefault(); e.stopPropagation();
    location.href='/words-outside.html?g='+g;
  },true);
  window.addEventListener('hashchange',function(){
    var n=pick();
    if(n&&n!==grade) boot(n);
  });
})();
