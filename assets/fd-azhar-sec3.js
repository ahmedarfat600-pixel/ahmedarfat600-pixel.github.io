/* Faslna — بنك أسئلة الأزهر، الوحدة ٢، من كتاب المعاصر ثالثة ثانوي (صفحة ١٤٨-١٤٩).
   Additive: adds one block to the «كتاب المعاصر» tab, after whatever is already there. The book
   prints no answer key for these pages, so each item says so and no answer is invented. */
(function(){try{
if(window.__FDAZH)return;window.__FDAZH=1;
var FILE='/elmoasser-azhar-sec3.json';
function ar(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
function dirOf(t){return /[\u0600-\u06FF]/.test(String(t||''))?'rtl':'ltr'}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function lat(x){var e=el('span',null,x);e.dir='ltr';e.setAttribute('data-fd-nolatin','1');e.style.unicodeBidi='isolate';return e}
function route(){return (location.hash||'#/').replace(/^#?\/?/,'').split('?')[0].split('/').filter(Boolean)}
function host(){
  var h=document.getElementById('fd-azhar'); if(h)return h;
  var m=document.querySelector('main')||document.getElementById('root')||document.body;
  h=el('div');h.id='fd-azhar';m.appendChild(h);
  return h;
}
function turn(txt){
  var p=el('div');p.dir='auto';
  p.style.cssText='font-size:.88rem;line-height:1.7;margin:0 0 6px';
  p.textContent=txt||'';
  return p;
}
function itemLi(it){
  var li=el('li');li.dir=dirOf((it.stem||'')+(it.cue||''));li.style.direction=li.dir;li.style.textAlign=li.dir==='ltr'?'left':'right';li.style.listStyle='none';li.style.margin='0 0 10px';
  var n=el('b');n.appendChild(lat(String(it.n)+'. '));li.appendChild(n);
  li.appendChild(document.createTextNode(it.stem||''));
  if(it.cue){li.appendChild(document.createTextNode('  '));li.appendChild(el('span','t',it.cue));}
  var ans=el('div');ans.style.cssText='font-size:.75rem;opacity:.65;margin-top:3px';
  ans.textContent=(it.answer!=null&&String(it.answer)!=='')?('إجابة مشتغلة: '+it.answer):'الكتاب مابيديش إجابة';
  li.appendChild(ans);
  return li;
}
function draw(d){
  var h=host();h.textContent='';
  var head=el('div','hub-card');head.style.cssText='margin:18px 0 10px;padding:12px';
  var t=el('h2',null,d.title_ar||'بنك أسئلة الأزهر');t.style.cssText='font-size:15px;margin:0 0 6px';head.appendChild(t);
  var tt=d.totals||{};
  head.appendChild(el('p',null,ar(tt.items||0)+' بند في '+ar(tt.sets||0)+' مجموعات، صفحة الكتاب 148-149. '+(d.notice_ar||'')));
  h.appendChild(head);
  (d.blocks||[]).forEach(function(b){
    var s=el('div','hub-card');s.style.cssText='margin:0 0 10px;padding:12px';
    var sh=el('h3',null,b.title||'');sh.dir='auto';sh.style.cssText='font-size:14px;margin:0 0 4px';s.appendChild(sh);
    var meta=el('div');meta.style.cssText='font-size:11.5px;opacity:.7;margin:0 0 8px';
    meta.appendChild(document.createTextNode('صفحة الكتاب '));meta.appendChild(lat(String(b.printed_page||'')));
    s.appendChild(meta);
    if(b.dialogue&&b.dialogue.length){
      var box=el('div');box.style.cssText='background:rgba(124,92,255,.10);border-radius:12px;padding:10px;margin:0 0 10px';
      b.dialogue.forEach(function(t){box.appendChild(turn(t))});
      s.appendChild(box);
    }
    var ol=el('ol');ol.style.margin='0';ol.style.padding='0';
    (b.items||[]).forEach(function(it){ol.appendChild(itemLi(it))});
    s.appendChild(ol);h.appendChild(s);
  });
  if(window.FD_NUMS)try{FD_NUMS(h)}catch(e){}
}
function boot(){
  var r=route(), old=document.getElementById('fd-azhar');
  if(r[0]!=='sec3'||r[1]!=='book'){if(old)old.remove();return}
  var h=host();
  if(h.dataset.loaded==='1')return;
  h.dataset.loaded='1';
  fetch(FILE,{cache:'force-cache'}).then(function(r){return r.ok?r.json():null}).then(function(d){
    if(!d||!d.blocks){h.textContent='';h.appendChild(el('p',null,'بنك أسئلة الأزهر مش محمّل.'));return}
    draw(d);
  }).catch(function(){});
}
window.addEventListener('hashchange',function(){setTimeout(boot,400);setTimeout(boot,1500)});
setTimeout(boot,900);setInterval(function(){try{boot()}catch(e){}},2500);
}catch(e){}})();
