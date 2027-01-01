/* Faslna — the book's teaching and reference pages for ثالثة ثانوي, verbatim (18 printed pages).
   Additive: appends one reference section to the «كتاب المعاصر» tab, in the book's page order.
   These pages carry no questions and no answers; nothing is summarised and nothing is invented. */
(function(){try{
if(window.__FDREF)return;window.__FDREF=1;
var FILE='/elmoasser-teaching-pages-sec3.json?v=685';
function ar(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function lat(x){var e=el('span',null,x);e.dir='ltr';e.setAttribute('data-fd-nolatin','1');e.style.unicodeBidi='isolate';return e}
function route(){return (location.hash||'#/').replace(/^#?\/?/,'').split('?')[0].split('/').filter(Boolean)}
function host(){
  var h=document.getElementById('fd-ref'); if(h)return h;
  var m=document.querySelector('main')||document.getElementById('root')||document.body;
  h=el('div');h.id='fd-ref';m.appendChild(h);
  return h;
}
function draw(d){
  var h=host();h.textContent='';
  var head=el('div','hub-card');head.style.cssText='margin:18px 0 10px;padding:12px';
  var t=el('h2',null,'صفحات الشرح والمراجع — ثالثة ثانوي');t.style.cssText='font-size:15px;margin:0 0 6px';head.appendChild(t);
  head.appendChild(el('p',null,ar((d.pages||[]).length)+' صفحة من الكتاب كما هي: شرح مهارات الكتابة، جداول المصطلحات، ملخصات الوحدات ونماذج الكتابة. مفيش أسئلة ومفيش إجابات.'));
  h.appendChild(head);
  (d.pages||[]).forEach(function(p){
    var box=el('div','hub-card');box.style.cssText='margin:0 0 10px;padding:12px';
    var m=el('div');m.style.cssText='font-size:11.5px;opacity:.7;margin:0 0 6px';
    m.appendChild(document.createTextNode('صفحة الكتاب '));m.appendChild(lat(String(p.printed_page||'')));
    if(p.section){m.appendChild(document.createTextNode(' · '+p.section))}
    box.appendChild(m);
    if(p.title){var tt=el('h3',null,p.title);tt.dir='auto';tt.style.cssText='font-size:14px;margin:0 0 6px';box.appendChild(tt)}
    (p.blocks||[]).forEach(function(b){
      if(b.heading){var bh=el('b',null,b.heading);bh.dir='auto';bh.style.cssText='display:block;margin:8px 0 4px';box.appendChild(bh)}
      (b.lines||[]).forEach(function(ln){
        var t2=typeof ln==='string'?ln:(ln.text||ln.en||'');
        var row=el('div');row.dir='auto';row.style.cssText='font-size:.86rem;line-height:1.7;margin:0 0 4px';
        row.textContent=t2;box.appendChild(row);
      });
    });
    h.appendChild(box);
  });
  if(window.FD_NUMS)try{FD_NUMS(h)}catch(e){}
}
function boot(){
  var r=route(), old=document.getElementById('fd-ref');
  if(r[0]!=='sec3'||r[1]!=='book'){if(old)old.remove();return}
  var h=host();
  if(h.dataset.loaded==='1')return;
  h.dataset.loaded='1';
  fetch(FILE,{cache:'force-cache'}).then(function(r){return r.ok?r.json():null}).then(function(d){
    if(!d||!d.pages){h.textContent='';h.appendChild(el('p',null,'صفحات الشرح مش محمّلة.'));return}
    draw(d);
  }).catch(function(){});
}
window.addEventListener('hashchange',function(){setTimeout(boot,400);setTimeout(boot,1500)});
setTimeout(boot,900);setInterval(function(){try{boot()}catch(e){}},2500);
}catch(e){}})();
