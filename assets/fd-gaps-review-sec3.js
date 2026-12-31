/* Faslna — the review-page gap sets of Al-Moasser ثالثة ثانوي (pages 76, 138, 198, 199, 264).
   Additive: appends blocks to /review and pills to its tab row; nothing already on the page moves.
   Only rows the files flag as not already live are rendered, and no answer is invented. */
(function(){try{
if(window.__FDGR)return;window.__FDGR=1;
var FILE='/elmoasser-gaps-review-sec3.json';
function ar(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
function dirOf(t){return /[\u0600-\u06FF]/.test(String(t||''))?'rtl':'ltr'}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function lat(x){var e=el('span',null,x);e.dir='ltr';e.setAttribute('data-fd-nolatin','1');e.style.unicodeBidi='isolate';return e}
function host(){
  var h=document.getElementById('fd-gaps'); if(h)return h;
  h=el('div');h.id='fd-gaps';
  var back=document.querySelector('a.back');
  if(back&&back.parentNode)back.parentNode.insertBefore(h,back);else document.body.appendChild(h);
  return h;
}
function meta(p){var d=el('div');d.style.cssText='font-size:11.5px;opacity:.7;margin:0 0 8px';d.appendChild(document.createTextNode('صفحة الكتاب '));d.appendChild(lat(String(p||'')));return d}
function stemLine(it){
  var li=el('li');li.dir=dirOf(it.stem||'');li.style.cssText='direction:'+li.dir+';text-align:'+(li.dir==='ltr'?'left':'right')+';list-style:none;margin:0 0 10px';
  var n=el('b');n.appendChild(lat(String(it.n)+'. '));li.appendChild(n);
  var s=String(it.stem||''), tg=String(it.target||'');
  var idx=tg?s.toLowerCase().indexOf(tg.toLowerCase()):-1;
  if(idx>=0){li.appendChild(document.createTextNode(s.slice(0,idx)));li.appendChild(el('span','t',s.slice(idx,idx+tg.length)));li.appendChild(document.createTextNode(s.slice(idx+tg.length)));}
  else li.appendChild(document.createTextNode(s));
  var a=el('div');a.style.cssText='font-size:.75rem;opacity:.6;margin-top:3px';
  a.textContent=(it.answer!=null&&String(it.answer)!=='')?('إجابة مشتغلة: '+it.answer):'الكتاب مابيديش إجابة';
  li.appendChild(a);
  return li;
}
function setBlock(s){
  var box=el('div','hub-card');box.style.cssText='margin:0 0 10px;padding:12px';
  var h=el('h3',null,s.title||'');h.dir='auto';h.style.cssText='font-size:14px;margin:0 0 4px';box.appendChild(h);
  box.appendChild(meta(s.printed_page));
  if(s.note)box.appendChild(el('p','note',s.note));
  var ol=el('ol');ol.style.cssText='margin:0;padding:0';
  if(s.kind==='terminology_table'){
    var t=el('table');t.style.cssText='width:100%;border-collapse:collapse;font-size:.82rem';
    (s.items||[]).forEach(function(it){
      var tr=el('tr');
      var c1=el('td');c1.style.cssText='border-bottom:1px solid rgba(128,128,128,.2);padding:6px;vertical-align:top';
      var b=el('b',null,it.term||'');b.dir='auto';c1.appendChild(b);
      if(it.ar)c1.appendChild(el('div',null,it.ar));
      var c2=el('td');c2.style.cssText='border-bottom:1px solid rgba(128,128,128,.2);padding:6px;vertical-align:top;direction:ltr;text-align:left';
      if(it.definition)c2.appendChild(el('div',null,it.definition));
      if(it.definition_ar){var d2=el('div',null,it.definition_ar);d2.dir='rtl';d2.style.textAlign='right';c2.appendChild(d2)}
      tr.appendChild(c1);tr.appendChild(c2);t.appendChild(tr);
    });
    box.appendChild(t);
  } else if(s.kind==='vocabulary_list'){
    var g=el('div');g.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px';
    (s.items||[]).forEach(function(it){
      var w=el('div');w.style.cssText='background:rgba(124,92,255,.12);border-radius:10px;padding:8px;text-align:center';
      var b=el('b',null,it.word||'');b.dir='ltr';b.style.display='block';w.appendChild(b);
      w.appendChild(el('span',null,it.ar||''));g.appendChild(w);
    });
    box.appendChild(g);
  } else if(s.kind==='teaching_block'){
    if(s.heading||s.definition){
      var hb=el('div');hb.style.cssText='background:rgba(124,92,255,.10);border-radius:12px;padding:10px;margin:0 0 10px';
      if(s.heading){var hh=el('b',null,s.heading);hh.dir='ltr';hh.style.display='block';hb.appendChild(hh)}
      if(s.heading_ar)hb.appendChild(el('div',null,s.heading_ar));
      if(s.definition){var dd=el('div',null,s.definition);dd.dir='ltr';dd.style.fontSize='.85rem';hb.appendChild(dd)}
      if(s.definition_ar)hb.appendChild(el('div',null,s.definition_ar));
      box.appendChild(hb);
    }
    (s.items||[]).forEach(function(it){
      var row=el('div');row.style.cssText='margin:0 0 10px;font-size:.86rem;line-height:1.7';
      var p=el('b',null,(it.part||'')+(it.part_ar?(' — '+it.part_ar):''));
      p.style.display='block';row.appendChild(p);
      if(it.text){var tx=el('div',null,it.text);tx.dir='ltr';tx.style.textAlign='left';row.appendChild(tx)}
      if(it.text_ar)row.appendChild(el('div',null,it.text_ar));
      box.appendChild(row);
    });
  } else {
    (s.items||[]).forEach(function(it){ol.appendChild(stemLine(it))});
    box.appendChild(ol);
  }
  return box;
}
function draw(d){
  var h=host();h.textContent='';
  (d.blocks||[]).forEach(function(b){
    var wrap=el('div');wrap.id='fd-gap-'+b.id;
    var head=el('div','hub-card');head.style.cssText='margin:18px 0 10px;padding:12px';
    var t=el('h2',null,'مراجعة '+(b.unit||'')+' — '+(b.new_items||0)+' بند جديد · صفحة '+(b.printed_pages||''));
    t.style.cssText='font-size:15px;margin:0 0 6px';head.appendChild(t);
    if(b.notice_ar)head.appendChild(el('p',null,b.notice_ar));
    wrap.appendChild(head);
    (b.sets||[]).forEach(function(s){wrap.appendChild(setBlock(s))});
    h.appendChild(wrap);
  });
  if(window.FD_NUMS)try{FD_NUMS(h)}catch(e){}
  pills(d);
}
function pills(d){
  var tabs=document.getElementById('tabs'); if(!tabs)return;
  (d.blocks||[]).forEach(function(b){
    if(tabs.querySelector('[data-gap="'+b.id+'"]'))return;
    var btn=el('button','tab',b.pill||('مراجعة '+b.unit));
    btn.type='button';btn.setAttribute('data-gap',b.id);
    btn.onclick=function(){var t=document.getElementById('fd-gap-'+b.id);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})};
    tabs.appendChild(btn);
  });
}
function boot(){
  if(location.pathname.indexOf('/review')!==0)return;
  var h=host();
  if(h.dataset.loaded==='1')return;
  h.dataset.loaded='1';
  fetch(FILE,{cache:'force-cache'}).then(function(r){return r.ok?r.json():null}).then(function(d){
    if(!d||!d.blocks){h.textContent='';h.appendChild(el('p',null,'مراجعات الوحدات مش محمّلة.'));return}
    draw(d);
  }).catch(function(){});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
setTimeout(boot,1200);setInterval(function(){try{boot()}catch(e){}},3000);
}catch(e){}})();
