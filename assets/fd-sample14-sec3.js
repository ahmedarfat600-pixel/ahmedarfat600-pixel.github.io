/* Faslna — Sample Test 14 من كتاب المعاصر ثالثة ثانوي (صفحة ٣٩٧-٤٠٠).
   Additive: adds one block at the end of the «كتاب المعاصر» tab and touches nothing that is there.
   The book prints no answer key for these pages, so every item says so and none is invented. */
(function(){try{
if(window.__FDS14)return;window.__FDS14=1;
var FILE='/elmoasser-sample14-sec3.json';
function ar(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
function dirOf(t){return /[\u0600-\u06FF]/.test(String(t||''))?'rtl':'ltr'}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function lat(x){var e=el('span',null,x);e.dir='ltr';e.setAttribute('data-fd-nolatin','1');e.style.unicodeBidi='isolate';return e}
function route(){return (location.hash||'#/').replace(/^#\/?/,'').split('?')[0].split('/').filter(Boolean)}
function host(){
  var h=document.getElementById('fd-s14'); if(h)return h;
  var m=document.querySelector('main')||document.getElementById('root')||document.body;
  h=el('div');h.id='fd-s14';m.appendChild(h);
  return h;
}
function itemLi(it){
  var li=el('li');li.dir=dirOf((it.stem||'')+(it.cue||''));li.style.direction=li.dir;li.style.textAlign=li.dir==='ltr'?'left':'right';li.style.listStyle='none';li.style.margin='0 0 12px';
  var num=el('b');num.appendChild(lat(String(it.n)+'. '));li.appendChild(num);
  li.appendChild(document.createTextNode(it.stem||''));
  if(it.options&&typeof it.options==='object'){
    var box=el('div');box.style.marginTop='4px';box.style.fontSize='.85rem';box.style.opacity='.9';box.dir='ltr';
    Object.keys(it.options).forEach(function(k){box.appendChild(el('div',null,k+') '+it.options[k]))});
    li.appendChild(box);
  }
  if(it.book_note){var bn=el('div');bn.style.cssText='font-size:.78rem;opacity:.8;margin-top:4px';bn.textContent=it.book_note;li.appendChild(bn)}
  var ans=el('div');ans.style.cssText='font-size:.75rem;opacity:.65;margin-top:4px';
  ans.textContent=(it.answer!=null&&String(it.answer)!=='')?('إجابة مشتغلة: '+it.answer):'الكتاب مابيديش إجابة';
  li.appendChild(ans);
  return li;
}
function draw(d){
  var h=host();h.textContent='';
  var head=el('div','hub-card');
  head.style.cssText='margin:18px 0 10px;padding:12px';
  var t=el('h2',null,'Sample Test 14 — الوحدات ١-٦ · صفحة 397-400');
  t.style.cssText='font-size:15px;margin:0 0 6px';head.appendChild(t);
  var tt=d.totals||{};
  head.appendChild(el('p',null,ar(tt.items||0)+' سؤال في '+ar(tt.sets||0)+' مجموعة، وصفحات الكتاب 397-400. '+(d.notice_ar||'')));
  h.appendChild(head);
  (d.blocks||[]).forEach(function(b){
    if(b.type==='passage'){
      var p=el('div','hub-card');p.style.cssText='margin:0 0 10px;padding:12px';
      var ph=el('div');ph.style.cssText='font-size:12px;opacity:.7;margin-bottom:6px';
      ph.appendChild(lat('SB/printed '+(b.printed_page||'')));
      p.appendChild(ph);
      var body=el('div');body.dir='ltr';body.style.cssText='font-size:.86rem;line-height:1.75;text-align:left';
      (b.paragraphs||[]).forEach(function(par){var q=el('p');q.style.margin='0 0 8px';q.textContent=par;body.appendChild(q)});
      p.appendChild(body);h.appendChild(p);
    } else {
      var s=el('div','hub-card');s.style.cssText='margin:0 0 10px;padding:12px';
      var sh=el('h3',null,b.title||'');sh.dir='auto';sh.style.cssText='font-size:14px;margin:0 0 4px';s.appendChild(sh);
      var meta=el('div');meta.style.cssText='font-size:11.5px;opacity:.7;margin:0 0 8px';
      meta.appendChild(document.createTextNode('صفحة الكتاب '));meta.appendChild(lat(String(b.printed_page||'')));
      s.appendChild(meta);
      var ol=el('ol');ol.style.margin='0';ol.style.padding='0';
      (b.items||[]).forEach(function(it){ol.appendChild(itemLi(it))});
      s.appendChild(ol);h.appendChild(s);
    }
  });
  if(window.FD_NUMS)try{FD_NUMS(h)}catch(e){}
}
function boot(){
  var r=route();
  var old=document.getElementById('fd-s14');
  if(r[0]!=='sec3'||r[1]!=='book'){if(old)old.remove();return}
  var h=host();
  if(h.dataset.loaded==='1')return;
  h.dataset.loaded='1';
  fetch(FILE,{cache:'force-cache'}).then(function(r){return r.ok?r.json():null}).then(function(d){
    if(!d||!d.blocks){h.textContent='';h.appendChild(el('p',null,'Sample Test 14 مش محمّل.'));return}
    draw(d);
  }).catch(function(){});
}
window.addEventListener('hashchange',function(){setTimeout(boot,400);setTimeout(boot,1500)});
setTimeout(boot,900);setInterval(function(){try{boot()}catch(e){}},2500);
}catch(e){}})();
