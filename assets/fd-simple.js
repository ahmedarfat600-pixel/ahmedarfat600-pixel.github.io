/* Faslna Simple v925 — ONE bottom bar; menus emerge from it as compact sheets
   (max 55dvh, backdrop visible, scroll inside, drag handle, close on
   select/outside/Escape/drag-down). Additive only: hides duplicate chrome,
   deletes nothing; every route reachable from the sheets, incl. links cloned
   from the hidden original nav rows. Content/games/photo untouched. */
(function(){try{if(window.__FDS)return;window.__FDS=1;
var isFound=/foundation\.html/.test(location.pathname);
var GRADES=[['prim1','أولى ابتدائي'],['prim2','تانية ابتدائي'],['prim3','تالتة ابتدائي'],
 ['prim4','رابعة ابتدائي'],['prim5','خامسة ابتدائي'],['prim6','سادسة ابتدائي'],
 ['prep1','أولى إعدادي'],['prep2','تانية إعدادي'],['prep3','تالتة إعدادي']];
var GRADE_NAMES={};GRADES.forEach(function(g){GRADE_NAMES[g[0]]=g[1]});
var SECTIONS=[['words','الكلمات'],['passages','القطع'],['read','القراءة'],
 ['grammar','القواعد'],['book','كتاب المدرسة'],['gem','Gem'],['games','الألعاب'],
 ['exam','الامتحان'],['timed','امتحان مؤقت'],['sheet','ورقة عمل'],['assess','التقييمات']];
var LEVELS=['A1','A2','B1','B2','C1','C2'];
var FSECTIONS=[['','الخريطة'],['words','بنك الكلمات'],['grammar','الجرامر'],
 ['clinic','العيادة'],['readings','القراءات'],['dialogues','الحوارات'],
 ['games','الألعاب'],['bank','بنك الأسئلة']];
var TABS=[['home','الرئيسية'],['book','منهجي'],['game','ألعاب'],['found','تأسيس'],['me','أنا']];
var ICONS={home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
 book:'<path d="M4 4h13v16H4z"/><path d="M4 16h13"/>',
 game:'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v4M5 13h4"/><circle cx="16" cy="11" r=".5"/><circle cx="18.5" cy="14" r=".5"/>',
 found:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M5 11v5c0 2 14 2 14 0v-5"/>',
 me:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 5-6 8-6s7 2 8 6"/>'};

function route(){return (location.hash||'#/').replace(/^#\/?/,'').split('?')[0].split('/').filter(Boolean)}
function app(hash){return isFound?'/'+hash:hash}            /* route in main app */
function found(hash){return isFound?hash:'/foundation.html'+hash}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
var selGrade=null,selLevel=null; /* in-sheet picks win over the page route */
function grade(){if(selGrade)return selGrade;var r=route();
 if(!isFound&&GRADE_NAMES[r[0]])return r[0];
 var g=store('fdt-grade');return GRADE_NAMES[g]?g:'prim4'}
function level(){if(selLevel)return selLevel;
 var m=(location.hash||'').match(/\/(A1|A2|B1|B2|C1|C2)\b/);
 if(isFound&&m)return m[1];var l=store('fds-level');return LEVELS.indexOf(l)>-1?l:'A1'}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;
 if(text!=null)e.textContent=text;return e}

/* theme: same key the app uses; foundation gets the same choice */
function applyTheme(){var d=store('faslna-dark');if(d===null)d='1';
 document.documentElement.classList.toggle('dark',d==='1');
 if(document.body)document.body.classList.toggle('fd-dark',d==='1');return d==='1'}

/* ---------- bar + sheet skeleton ---------- */
var bar,sheet,scrim,sheetTitle,sheetBody,openTab=null,lastFocus=null;
function build(){
 if(document.querySelector('.fds-bar'))return;
 if(isFound)document.body.classList.add('fds-found');
 applyTheme();
 bar=el('nav','fds-bar');bar.setAttribute('aria-label','التنقل الرئيسي');
 TABS.forEach(function(t){
  var b=el('button','fds-tab');b.type='button';b.dataset.k=t[0];
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+ICONS[t[0]]+'</svg><span>'+t[1]+'</span>'
   +(t[0]==='home'?'':'<span class="fds-caret" aria-hidden="true">▴</span>');
  b.setAttribute('aria-label',t[1]);
  if(t[0]!=='home'){b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false')}
  b.addEventListener('click',function(){onTab(t[0],b)});
  bar.appendChild(b);
 });
 document.body.appendChild(bar);

 scrim=el('div','fds-scrim');scrim.addEventListener('click',closeSheet);
 document.body.appendChild(scrim);

 sheet=el('section','fds-sheet');sheet.setAttribute('role','dialog');
 sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-labelledby','fds-title');
 var grab=el('div','fds-grab');
 grab.appendChild(el('div','fds-handle'));
 var head=el('div','fds-head');
 sheetTitle=el('h2',null,'');sheetTitle.id='fds-title';head.appendChild(sheetTitle);
 var x=el('button','fds-close','✕');x.type='button';x.setAttribute('aria-label','إغلاق القائمة');
 x.addEventListener('click',closeSheet);head.appendChild(x);
 grab.appendChild(head);sheet.appendChild(grab);
 sheetBody=el('div','fds-body');sheet.appendChild(sheetBody);
 document.body.appendChild(sheet);
 drag(grab);
 document.addEventListener('keydown',function(e){if(e.key==='Escape')closeSheet()});
 markTab();
}
function onTab(k,btn){
 if(k==='home'){closeSheet();
  if(isFound)location.href='/';
  else if(route().length)location.hash='#/';
  else window.scrollTo({top:0,behavior:'smooth'});
  return}
 if(openTab===k){closeSheet();return}
 openSheet(k,btn);
}
function openSheet(k,btn){
 openTab=k;lastFocus=btn||document.activeElement;
 sheetTitle.textContent={book:'منهجي',game:'الألعاب',found:'التأسيس',me:'حسابي والمزيد'}[k]||'';
 render(k);
 document.body.classList.add('fds-open');
 document.body.style.overflow='hidden';
 bar.querySelectorAll('.fds-tab').forEach(function(t){
  t.setAttribute('aria-expanded',t.dataset.k===k?'true':'false')});
 sheetBody.scrollTop=0;
 var f=sheet.querySelector('.fds-primary')||sheet.querySelector('.fds-close');
 if(f)setTimeout(function(){f.focus({preventScroll:true})},60);
}
function closeSheet(){
 if(!openTab)return;openTab=null;
 document.body.classList.remove('fds-open');
 document.body.style.overflow='';
 sheet.style.transform='';scrim.style.opacity='';
 if(bar)bar.querySelectorAll('.fds-tab').forEach(function(t){t.setAttribute('aria-expanded','false')});
 if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});
 markTab();
}
function drag(grab){
 var y0=null,dy=0;
 grab.addEventListener('pointerdown',function(e){y0=e.clientY;dy=0;
  sheet.classList.add('fds-dragging');grab.setPointerCapture(e.pointerId)});
 grab.addEventListener('pointermove',function(e){if(y0===null)return;
  dy=Math.max(0,e.clientY-y0);
  sheet.style.transform='translate(-50%,'+dy+'px)';
  scrim.style.opacity=String(Math.max(0,1-dy/260))});
 function end(){if(y0===null)return;y0=null;sheet.classList.remove('fds-dragging');
  if(dy>70)closeSheet();else{sheet.style.transform='';scrim.style.opacity=''}dy=0}
 grab.addEventListener('pointerup',end);grab.addEventListener('pointercancel',end);
}
function markTab(){
 if(!bar)return;var r=route(),k='home';
 if(isFound)k='found';
 else if(r[0]==='games'||r[0]==='arena'||r[0]==='daily'||r[0]==='weekly'||r[0]==='quiz')k='game';
 else if(r[0]==='foundations')k='found';
 else if(r[0]==='me'||r[0]==='report')k='me';
 else if(GRADE_NAMES[r[0]])k='book';
 bar.querySelectorAll('.fds-tab').forEach(function(t){
  var on=t.dataset.k===(openTab||k);t.classList.toggle('fds-on',on);
  if(t.dataset.k===k&&!openTab)t.setAttribute('aria-current','page');
  else t.removeAttribute('aria-current')});
}

/* ---------- sheet content ---------- */
function primary(href,label){var a=el('a','fds-primary',label);a.href=href;
 a.addEventListener('click',closeSheet);return a}
function group(label){return el('div','fds-group',label)}
function row(href,label,on){var a=el('a','fds-row'+(on?' fds-on':''));
 a.appendChild(el('span',null,label));a.appendChild(el('span','fds-arrow','‹'));
 a.href=href;a.addEventListener('click',closeSheet);return a}
function rows(items){var d=el('div','fds-rows');
 items.forEach(function(it){d.appendChild(row(it[0],it[1],it[2]))});return d}
function chips(items,current,onPick){var d=el('div','fds-chips');
 items.forEach(function(it){
  var b=el('button','fds-chip'+(it[0]===current?' fds-on':''),it[1]);b.type='button';
  b.setAttribute('aria-pressed',it[0]===current?'true':'false');
  b.addEventListener('click',function(){onPick(it[0])});d.appendChild(b)});
 return d}
/* links cloned from hidden original nav/footer so no route is ever lost */
function extraLinks(covered){
 var out=[],seen={};
 document.querySelectorAll('.hub-nav a[href],.hub-nav2 a[href],.hub-subnav a[href],footer a[href]')
 .forEach(function(a){var href=a.getAttribute('href'),label=(a.textContent||'').trim();
  if(!href||!label||label.length>42||seen[href]||covered[href])return;
  if(!/^(#\/|\/)/.test(href))return;seen[href]=1;
  out.push([isFound&&href.charAt(0)==='#'?'/'+href:href,label])});
 return out;
}
function render(k){
 sheetBody.innerHTML='';var g=grade(),lv=level(),r=route();
 if(k==='book'){
  sheetBody.appendChild(primary(app('#/'+g),'افتح '+GRADE_NAMES[g]));
  sheetBody.appendChild(group('الصف'));
  sheetBody.appendChild(chips(GRADES,g,function(v){selGrade=v;store('fdt-grade',v);render('book')}));
  sheetBody.appendChild(group('أقسام '+GRADE_NAMES[g]));
  sheetBody.appendChild(rows(SECTIONS.map(function(s){
   return [app('#/'+g+'/'+s[0]),s[1],!isFound&&r[0]===g&&r[1]===s[0]]})));
  var covered={};GRADES.forEach(function(x){covered['#/'+x[0]]=1});
  SECTIONS.forEach(function(s){covered['#/'+g+'/'+s[0]]=1});
  var ex=extraLinks(covered);
  if(ex.length){sheetBody.appendChild(group('روابط إضافية'));sheetBody.appendChild(rows(ex))}
 }
 if(k==='game'){
  sheetBody.appendChild(primary(app('#/games'),'كل الألعاب'));
  sheetBody.appendChild(rows([
   [app('#/mindmaps'),'الخرائط الذهنية']]));
  var pend=el('div','fds-group');pend.textContent='قيد الإنشاء';
  sheetBody.appendChild(pend);
  sheetBody.appendChild(el('p','fds-note','الحلبة · تحدي اليوم · التحدي الأسبوعي · الكويز - لسه مش شغالة، ومش بنحط لينك بيفتح صفحة فاضية.'));
  sheetBody.appendChild(group('ألعاب صفك'));
  var d=el('div','fds-chips');
  GRADES.forEach(function(x){var a=el('a','fds-chip'+(x[0]===g?' fds-on':''),x[1]);
   a.href=app('#/'+x[0]+'/games');a.addEventListener('click',closeSheet);d.appendChild(a)});
  sheetBody.appendChild(d);
 }
 if(k==='found'){
  sheetBody.appendChild(primary(found(''),'خريطة التأسيس A1–C2'));
  sheetBody.appendChild(group('المستوى'));
  sheetBody.appendChild(chips(LEVELS.map(function(l){return [l,l]}),lv,
   function(v){selLevel=v;store('fds-level',v);render('found')}));
  sheetBody.appendChild(group('أقسام '+lv));
  sheetBody.appendChild(rows(FSECTIONS.map(function(s){
   var h=s[0]?('#'+s[0]+'/'+lv):'';
   return [found(h),s[1],isFound&&location.hash===h]})));
  sheetBody.appendChild(group('كمان'));
  sheetBody.appendChild(rows([[app('#/foundations'),'التأسيس في المنصة'],
   [app('#/dictionary'),'القاموس']]));
 }
 if(k==='me'){
  sheetBody.appendChild(primary(app('#/me'),'حسابي'));
  sheetBody.appendChild(rows([
   [app('#/report'),'التقرير'],[app('#/homework'),'الواجب'],
   [app('#/materials'),'المواد'],[app('#/schedule'),'الجدول'],
   [app('#/remind'),'التذكير'],[app('#/notifications'),'الإشعارات'],
   [app('#/news'),'الأخبار'],[app('#/ai'),'المساعد'],
   [app('#/dictionary'),'القاموس']]));
  sheetBody.appendChild(group('المظهر'));
  var dark=applyTheme();
  var t=el('button','fds-row');t.type='button';
  t.appendChild(el('span',null,dark?'الوضع الداكن':'الوضع الفاتح'));
  t.appendChild(el('span','fds-arrow',dark?'☾':'☀'));
  t.addEventListener('click',function(){
   store('faslna-dark',applyTheme()?'0':'1');applyTheme();render('me')});
  sheetBody.appendChild(t);
 }
}

/* ---------- per-screen declutter (reversible, content untouched) ---------- */
function declutter(){
 var r=route();
 document.body.classList.toggle('fds-fmap',isFound&&!location.hash.replace('#',''));
 /* home: one primary card only (continue, else daily); duplicates hidden */
 var home=document.querySelector('.fdm-home');
 if(home){var cards=home.querySelectorAll('.fdm-card'),kept=false;
  cards.forEach(function(c){if(!kept&&!c.classList.contains('fdm-tip')){kept=true;
    c.classList.remove('fds-hide')}else c.classList.add('fds-hide')})}
 var p123=document.querySelector('.fdm-prim123');
 if(p123)p123.classList.add('fds-hide'); /* grades 1-3 live in منهجي sheet */
 /* games/foundation tool cards: search+filters behind one toggle */
 document.querySelectorAll('.fdm-games-tools,.fdm-found-tools').forEach(function(card){
  if(isFound&&card.classList.contains('fdm-found-tools')){card.classList.add('fds-hide');return}
  if(card.dataset.fdsTools)return;card.dataset.fdsTools='1';
  card.classList.add('fds-tools-closed');
  var h=card.querySelector('h3');if(h)h.classList.add('fds-hide');
  var b=el('button','fds-toggle','بحث وتصفية ▾');b.type='button';
  b.setAttribute('aria-expanded','false');
  b.addEventListener('click',function(){
   var closed=card.classList.toggle('fds-tools-closed');
   b.setAttribute('aria-expanded',closed?'false':'true');
   b.textContent=closed?'بحث وتصفية ▾':'إخفاء ▴'});
  card.insertBefore(b,card.firstChild);
 });
 /* long chip rows (unit/lesson pickers): first 8 + one «المزيد» toggle */
 document.querySelectorAll('.hub-chips').forEach(function(grp){
  if(grp.children.length<=8)return;
  if(!grp.classList.contains('fds-collapsed'))grp.classList.add('fds-collapsed');
  var next=grp.nextElementSibling;
  if(next&&next.classList.contains('fds-more'))return;
  var b=el('button','fds-toggle fds-more','المزيد ▾');b.type='button';
  b.setAttribute('aria-expanded','false');
  b.addEventListener('click',function(){
   var closed=grp.classList.toggle('fds-collapsed');
   b.setAttribute('aria-expanded',closed?'false':'true');
   b.textContent=closed?'المزيد ▾':'أقل ▴'});
  if(grp.parentNode)grp.parentNode.insertBefore(b,grp.nextSibling);
 });
 markTab();
}
function run(){build();declutter()}
window.addEventListener('hashchange',function(){selGrade=null;selLevel=null;closeSheet();setTimeout(run,380)});
var rootEl=document.getElementById('root')||document.getElementById('app');
if(rootEl&&window.MutationObserver){var t=0;
 new MutationObserver(function(){clearTimeout(t);t=setTimeout(declutter,450)})
 .observe(rootEl,{childList:true,subtree:true})}
setTimeout(run,650);setTimeout(run,1600);
}catch(e){}})();
