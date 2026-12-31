/* Faslna — خرائط ذهنية للابتدائي.
   Additive only: adds one section to the mindmaps page and touches nothing that is already there.
   The mindmaps page in the app offers أولى/تانية/تالتة إعدادي only; the six primary grades have
   mindmap files (mindmaps-prim1..prim5.json + mindmaps-p6.json) that nothing was reading. */
(function(){try{
if(window.__FDMMP)return;window.__FDMMP=1;
var G=[['prim1','أولى ابتدائي'],['prim2','تانية ابتدائي'],['prim3','تالتة ابتدائي'],['prim4','رابعة ابتدائي'],['prim5','خامسة ابتدائي'],['prim6','سادسة ابتدائي']];
var FILE={prim6:'p6'};
var D={},state={g:'',u:''},box=null,last='',lastHash='';
function route(){return (location.hash||'#/').replace(/^#\/?/,'').split('?')[0].split('/').filter(Boolean)}
function param(k){var m=new RegExp('[?&]'+k+'=([^&]*)').exec(location.hash||'');try{return m?decodeURIComponent(m[1]):''}catch(e){return ''}}
function data(k){if(D[k])return D[k];D[k]=fetch('/mindmaps-'+(FILE[k]||k)+'.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null});return D[k]}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function pill(t,on,fn){var b=el('button','hub-chip hub-purple'+(on?' is-on':''),t);b.type='button';b.setAttribute('aria-pressed',on?'true':'false');b.onclick=fn;return b}
function host(){
  if(box&&document.body.contains(box))return box;
  var cards=[].slice.call(document.querySelectorAll('.fcard')),anchor=null;
  for(var i=0;i<cards.length;i++){var ch=cards[i].querySelector('.hub-chips');if(ch&&/إعدادي/.test(ch.textContent)){anchor=cards[i];break}}
  if(!anchor)return null;
  box=el('div','fcard');box.id='fd-mmp';
  anchor.parentNode.insertBefore(box,anchor.nextSibling);
  return box;
}
function draw(){
  var r=route();
  if(r[0]!=='mindmaps'){var old=document.getElementById('fd-mmp');if(old)old.remove();box=null;return}
  var b=host();if(!b)return;
  if((location.hash||'')!==lastHash){lastHash=location.hash||'';var q=param('g');for(var i=0;i<G.length;i++)if(G[i][0]===q){state.g=q;state.u=''}}
  if(!state.g)state.g=G[0][0];
  var sec=el('section','fgroup');
  sec.appendChild(el('h3','hub-h','خرائط ذهنية — المرحلة الابتدائية'));
  sec.appendChild(el('p','hub-empty','اختار السنة والوحدة، وهتشوف كلمات الوحدة في خريطة واحدة.'));
  var gr=el('div','hub-chips');
  G.forEach(function(x){gr.appendChild(pill(x[1],x[0]===state.g,function(){if(state.g!==x[0]){state.g=x[0];state.u=''}draw()}))});
  sec.appendChild(gr);
  var body=el('div');body.id='fd-mmp-body';sec.appendChild(body);
  b.textContent='';b.appendChild(sec);
  body.appendChild(el('p','hub-empty','بيحمّل…'));
  var want=state.g,wantU=state.u;
  data(want).then(function(d){
    if(!document.body.contains(b)||state.g!==want)return;
    if(!d||!d.units||!d.units.length){body.textContent='';body.appendChild(el('p','hub-empty','مفيش بيانات للصف ده.'));return}
    var units=d.units,cur=null;
    for(var i=0;i<units.length;i++)if(String(units[i].n)===String(wantU))cur=units[i];
    if(!cur)cur=units[0];
    state.u=cur.n;
    body.textContent='';
    var ur=el('div','hub-chips');
    units.forEach(function(x){ur.appendChild(pill(x.n?('وحدة '+x.n):'بدون وحدة',String(x.n)===String(cur.n),function(){state.u=x.n;draw()}))});
    body.appendChild(ur);
    var card=el('div','hub-card');
    var h=el('h3');h.style.margin='0 0 4px';
    h.textContent=(cur.n?('الوحدة '+cur.n):'بدون وحدة')+(cur.title?': '+cur.title:'');
    card.appendChild(h);
    var n=(cur.words||[]).length;
    var sm=el('small',null,' · '+n+' كلمة');sm.style.opacity='.7';card.appendChild(sm);
    var grid=el('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;margin-top:10px';
    (cur.words||[]).forEach(function(w){
      var c=el('div');c.style.cssText='background:#fff;border:1px solid #e6e0f7;border-radius:14px;padding:8px 6px;text-align:center';
      if(w.i){var im=document.createElement('img');im.src='/emoji/'+w.i;im.alt='';im.loading='lazy';im.style.cssText='width:40px;height:40px;display:block;margin:0 auto 6px';c.appendChild(im)}
      var en=el('b',null,w.en);en.setAttribute('dir','ltr');en.style.display='block';c.appendChild(en);
      var ar=el('span',null,w.ar);ar.style.cssText='font-size:13px;opacity:.85';c.appendChild(ar);
      grid.appendChild(c);
    });
    card.appendChild(grid);
    body.appendChild(card);
  });
}
function tabs(){
  var r=route(),g=r[0];
  if(!/^prim[1-6]$/.test(g)||r.length>1)return;
  var sub=document.querySelector('.hub-subnav');
  if(!sub)return;
  var want='#/mindmaps?g='+g;
  var have=sub.querySelector('[data-fdmmp="1"]');
  if(have){
    if(have.getAttribute('href')!==want)have.setAttribute('href',want);
    if(sub.children[1]!==have)sub.insertBefore(have,sub.children[1]||null);
    return;
  }
  var tpl=sub.children[sub.children.length-1];
  if(!tpl)return;
  var a=document.createElement(tpl.tagName.toLowerCase()==='a'?'a':'button');
  a.className=String(tpl.className||'');
  a.setAttribute('data-fdmmp','1');
  if(a.tagName==='A'){a.href=want}else{a.type='button';a.onclick=function(){location.hash=want}}
  a.textContent='خريطة المنهج';
  sub.insertBefore(a,sub.children[1]||null);
}
function run(){try{var k=(location.hash||'')+'|'+(document.getElementById('fd-mmp')?1:0);if(k!==last){last=k;draw()}}catch(e){}try{tabs()}catch(e){}}
window.addEventListener('hashchange',function(){last='';lastHash='';setTimeout(run,300);setTimeout(run,1300)});
setTimeout(run,900);setInterval(run,2500);
}catch(e){}})();
