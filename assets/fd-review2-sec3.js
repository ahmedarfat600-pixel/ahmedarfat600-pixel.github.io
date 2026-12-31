/* Faslna — مراجعة ٢ (Review 2) من كتاب المعاصر ثالثة ثانوي.
   Additive: adds one block to /review.html and one pill in its tab row. Nothing existing is removed
   or rewritten; the unit 5/6 content and its own rendering stay exactly as they are. */
(function(){try{
if(window.__FDR2)return;window.__FDR2=1;
var FILE='/elmoasser-review2-sec3.json';
function ar(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function lat(x){var e=el('span',null,x);e.dir='ltr';e.setAttribute('data-fd-nolatin','1');e.style.unicodeBidi='isolate';return e}
function host(){
  var h=document.getElementById('fd-r2');
  if(h)return h;
  h=el('div');h.id='fd-r2';
  var back=document.querySelector('a.back');
  if(back&&back.parentNode)back.parentNode.insertBefore(h,back);else document.body.appendChild(h);
  return h;
}
function pill(){
  var tabs=document.getElementById('tabs');
  if(!tabs||tabs.querySelector('[data-r2]'))return;
  var b=el('button','tab','مراجعة ٢');
  b.type='button';b.setAttribute('data-r2','1');
  b.onclick=function(){var h=document.getElementById('fd-r2');if(h)h.scrollIntoView({behavior:'smooth',block:'start'})};
  tabs.appendChild(b);
}
function itemLi(it){
  var li=el('li');li.style.direction='auto';li.style.listStyle='none';
  var num=el('b');num.appendChild(lat(String(it.n)+'. '));li.appendChild(num);
  li.appendChild(document.createTextNode(it.stem||''));
  if(it.cue){li.appendChild(document.createTextNode('  '));li.appendChild(el('span','t',it.cue));}
  if(it.options&&typeof it.options==='object'){
    var box=el('div');box.style.marginTop='4px';box.style.fontSize='.82rem';box.style.opacity='.9';box.dir='ltr';
    Object.keys(it.options).forEach(function(k){box.appendChild(el('div',null,k+') '+it.options[k]))});
    li.appendChild(box);
  }
  var ans=el('div','key');
  if(it.answer!=null&&String(it.answer)!==''){ans.appendChild(document.createTextNode('إجابة مشتغلة من بنك الموقع: '));ans.appendChild(lat(String(it.answer)));ans.appendChild(document.createTextNode(' — الكتاب مابيعرضش مفتاح لمراجعة ٢'));}
  else ans.textContent='الكتاب مابيديش إجابة للبند ده';
  li.appendChild(ans);
  return li;
}
function setBlock(s){
  var sec=el('section');
  var h=el('h2',null,s.title||'');h.dir='auto';sec.appendChild(h);
  var meta=el('p','note');
  meta.appendChild(lat('SB pages '+String(s.sb||'').replace(':',' : ')));
  meta.appendChild(document.createTextNode(' · صفحة الكتاب '));
  meta.appendChild(lat(String(s.printed_page||'')));
  sec.appendChild(meta);
  if(s.passage){
    var p=el('div');p.dir='ltr';
    p.style.cssText='font-size:.85rem;line-height:1.7;background:#1f1a2b;border-radius:12px;padding:10px;margin:0 0 10px;text-align:left';
    p.textContent=s.passage;sec.appendChild(p);
  }
  var fresh=(s.items||[]).filter(function(x){return !x.already_live});
  var live=(s.items||[]).filter(function(x){return x.already_live});
  if(s.passage||fresh.length){
    var ol=el('ol');
    (s.items||[]).forEach(function(it){ol.appendChild(itemLi(it))});
    sec.appendChild(ol);
    if(live.length){var lt=el('p','note',ar(live.length)+' من الأسئلة دي موجودة كمان في بنك الموقع (صفحة ');
      lt.appendChild(lat(String(live[0].bank_page||'')));
      lt.appendChild(document.createTextNode(')، ومعروضة هنا مرة واحدة بس.'));
      sec.appendChild(lt);}
  } else {
    var pt=el('p','note',ar((s.items||[]).length)+' سؤال من المجموعة دي موجود في بنك الموقع بإجاباته المشتغلة (مش إجابات الكتاب) — صفحة ');
    pt.appendChild(lat(String((s.items[0]||{}).bank_page||'')));
    pt.appendChild(document.createTextNode('.'));
    sec.appendChild(pt);
    var a=el('a',null,'افتح بنك كتاب المعاصر ›');
    a.href='/#/sec3/book';a.style.color='#b9a8ff';a.style.fontSize='.8rem';sec.appendChild(a);
  }
  return sec;
}
function draw(d){
  var h=host();h.innerHTML='';
  var head=el('section');
  var t1=el('h2',null,'مراجعة ٢ — ');
  t1.appendChild(lat('Review 2'));
  t1.appendChild(document.createTextNode(' (الوحدات ٤ و٥ و٦)'));
  head.appendChild(t1);
  var t=d.totals||{};
  var hm=el('p','note');
  hm.appendChild(lat('SB pages '+String(d.sb||'').replace(':',' : ')));
  hm.appendChild(document.createTextNode(' · '+ar(t.items||0)+' بند في '+ar((d.sets||[]).length)+' مجموعة: '+ar(t.new||0)+' جديد معروض هنا، و'+ar(t.already_live||0)+' موجودين في بنك الموقع.'));
  head.appendChild(hm);
  if(d.notice_ar) head.appendChild(el('p','note',d.notice_ar));
  h.appendChild(head);
  (d.sets||[]).forEach(function(s){h.appendChild(setBlock(s))});
  if(window.FD_NUMS)try{FD_NUMS(h)}catch(e){}
}
function boot(){
  pill();
  var h=host();
  if(h.dataset.loaded==='1')return;
  h.dataset.loaded='1';
  fetch(FILE,{cache:'force-cache'}).then(function(r){return r.ok?r.json():null}).then(function(d){
    if(!d||!d.sets){h.innerHTML='';h.appendChild(el('p','note','مراجعة ٢ مش محمّلة.'));return}
    draw(d);
  }).catch(function(){h.innerHTML='';h.appendChild(el('p','note','مراجعة ٢ مش محمّلة.'));});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
setTimeout(function(){try{pill()}catch(e){}},1200);
}catch(e){}})();
