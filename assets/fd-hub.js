/* fd-hub.js - التأسيس: one screen that leads to every section that has a real screen today.
   Additive. Tiles that have nothing behind them yet are listed as قيد الإنشاء, not as dead links. */
(function(){
  if(window.__fdHub) return; window.__fdHub=1;
  var GRADES=[['prim1','أولى ابتدائي'],['prim2','تانية ابتدائي'],['prim3','تالتة ابتدائي'],['prim4','رابعة ابتدائي'],['prim5','خامسة ابتدائي'],['prim6','سادسة ابتدائي'],['prep1','أولى إعدادي'],['prep2','تانية إعدادي'],['prep3','تالتة إعدادي']];
  function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e}
  function close(){var p=document.getElementById('fd-hub');if(p)p.remove()}
  function pick(then){
    var w=el('div');w.id='fd-hpick';w.dir='rtl';
    w.style.cssText='position:fixed;inset:0;z-index:2147482500;background:rgba(12,8,22,.62);display:flex;align-items:flex-end';
    var s=el('div');s.style.cssText='width:100%;background:var(--fdh-card,#221a35);color:inherit;border-radius:18px 18px 0 0;padding:16px 14px 22px';
    s.appendChild(el('div',null,'اختار صفك')).style.cssText='font-weight:800;font-size:17px;text-align:center;margin-bottom:12px';
    var g=el('div');g.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px';
    GRADES.forEach(function(p){
      var b=el('button',null,p[1]);b.type='button';
      b.style.cssText='padding:13px 10px;border-radius:12px;border:1.5px solid rgba(150,130,220,.45);background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer';
      b.onclick=function(){w.remove();then(p[0])};g.appendChild(b);
    });
    s.appendChild(g);
    var x=el('button',null,'إلغاء');x.type='button';
    x.style.cssText='display:block;width:100%;margin-top:10px;padding:12px;border-radius:12px;border:0;background:rgba(150,130,220,.18);color:inherit;font:inherit;font-weight:700;cursor:pointer';
    x.onclick=function(){w.remove()};s.appendChild(x);
    w.appendChild(s);w.addEventListener('click',function(e){if(e.target===w)w.remove()});
    document.body.appendChild(w);
  }
  function open(){
    close();
    var p=el('div');p.id='fd-hub';p.dir='rtl';
    var top=el('div','fdh-top');top.style.paddingTop='56px';
    top.appendChild(el('h2',null,'أقسام التأسيس'));
    var x=el('button','fdh-x','رجوع');x.onclick=function(){location.hash='#/'};top.appendChild(x);
    p.appendChild(top);
    p.appendChild(el('p','fdh-sub','كل خانة بتفتح شاشة شغالة. اللي لسه مش جاهز مكتوب عليه قيد الإنشاء بدل ما يوديك على صفحة فاضية.'));

    p.appendChild(el('h3',null,'خريطة ومحتوى'));
    var g1=el('div','fdh-grid');
    function link(label,note,fn,href){
      var a=el('a','fdh-tile',label+(note?'<span class="fdh-note">'+note+'</span>':''));
      if(href){a.href=href}else{a.href='#';a.onclick=function(ev){ev.preventDefault();fn()}}
      g1.appendChild(a);
    }
    link('خريطة التأسيس A1–C2','الخريطة كاملة بكل المستويات','','/foundation');
    link('كتاب المعاصر — أولى إعدادي','539 سؤال · 819 تمرين · 40 قطعة · 743 كلمة','','/book.html?g=prep1');
    link('كتاب المعاصر — تانية إعدادي','641 سؤال · 1199 تمرين · 40 قطعة · 689 كلمة','','/book.html?g=prep2');
    link('كتاب المعاصر — تالتة إعدادي','834 سؤال · 966 تمرين · 70 قطعة · 520 كلمة','','/book.html?g=prep3');
    link('كتاب المعاصر — رابعة ابتدائي','1600 سؤال · 590 تمرين · 73 كتابة','','/book.html?g=prim4');
    link('كتاب المعاصر — خامسة ابتدائي','1431 سؤال · 1006 تمرين · 111 قطعة · 81 كتابة · 866 كلمة','','/book.html?g=prim5');
    link('كتاب المعاصر — سادسة ابتدائي','1130 سؤال · 72 قطعة · 49 كتابة · 574 كلمة','','/book.html?g=prim6');
    link('أسئلة الكتاب درس درس','اختار الصف بعدين الوحدة والدرس',function(){pick(function(g){location.hash='#/'+g+'/lessons'})});
    link('كلمات الصف','كلمات كل وحدة ومعانيها',function(){pick(function(g){location.hash='#/'+g+'/words'})});
    link('القطع','قطع القراءة بترجمتها',function(){pick(function(g){location.hash='#/'+g+'/passages'})});
    p.appendChild(g1);

    p.appendChild(el('h3',null,'امتحانات وألعاب'));
    var g2=el('div','fdh-grid');
    var games=el('a','fdh-tile','الألعاب<span class="fdh-note">كل ألعاب المنصة</span>');games.href='#/games';g2.appendChild(games);
    var ex=el('a','fdh-tile','الامتحانات<span class="fdh-note">امتحان تجريبي لصفك</span>');
    ex.href='#';ex.onclick=function(ev){ev.preventDefault();pick(function(g){location.hash='#/'+g+'/mock'})};g2.appendChild(ex);
    p.appendChild(g2);

    p.appendChild(el('h3',null,'قيد الإنشاء'));
    var g3=el('div','fdh-grid');
    ['مهمة اليوم','مراجعة ذكية','خطة اليوم','شهادات الأساسيات','تكرار أخطاء الكورس','الكورس','Shadowing','حضانة Preschool','أغاني Songs','محادثات','ترجمة','حسّن خطك','النطق','قواعد الإملاء','ارسم واتعلم','امتحان مؤقت','ورقة الأسئلة'].forEach(function(t){
      var d=el('div','fdh-tile fdh-wait',t+'<span class="fdh-note">قيد الإنشاء</span>');g3.appendChild(d);
    });
    /* v1168: four of these have a real screen behind them today, so they move up into the grid. */
    [['قصص قصيرة','/passages.html'],['إزاي تقرأ','/foundation-basics.html#howread'],['تدريب المستويات','/foundation'],['تقرير التقدم','/index.html#/me']].forEach(function(t){
      var a=el('a','fdh-tile',t[0]+'<span class="fdh-note">افتح</span>');a.href=t[1];g2.appendChild(a);
    });
    p.appendChild(g3);
    document.body.appendChild(p);p.scrollTop=0;
  }
  function route(){ if(/^#\/hub\/?$/.test(location.hash||'')) open(); else close(); }
  window.addEventListener('hashchange',route);
  document.addEventListener('DOMContentLoaded',route);
  route();
})();
