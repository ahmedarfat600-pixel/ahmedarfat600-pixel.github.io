/* Faslna functional bug-fix layer (additive only; deletes no feature).
   Fixes: prep1 passages/timed/sheet routes, words list cap + TTS stop,
   prim5 home/games cards, progress recording + parent code,
   passage-less quiz questions, duplicated memory board, count/spacing text. */
(function(){try{if(window.__FDFIX)return;window.__FDFIX=1;
var PASSRE=/according to (the )?(text|passage)|as mentioned in the (text|passage)/i;
function route(){return (location.hash||'#/').replace(/^#\/?/,'').split('?')[0].split('/').filter(Boolean)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function stopSpeech(){try{if(window.__spkStop)window.__spkStop()}catch(e){}try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}

/* ---- 5. filter passage-less questions out of fetched question pools ---- */
if(window.fetch&&!window.__FDFIX_FETCH){window.__FDFIX_FETCH=1;var _fetch=window.fetch;
 window.fetch=function(input,init){var url=typeof input==='string'?input:(input&&input.url)||'';
  var p=_fetch.call(this,input,init);
  if(!/elmoasser-questions-[^/]+\.json|mock-pool\.json/.test(url))return p;
  return p.then(function(res){if(!res||!res.ok)return res;
   return res.clone().json().then(function(data){
    function bad(r){return r&&typeof r.q==='string'&&PASSRE.test(r.q)&&!(r.pass||r.qx||r.passage||r.text)}
    var changed=false;
    if(Array.isArray(data)){var f=data.filter(function(r){return !bad(r)});changed=f.length!==data.length;data=f}
    else if(data&&Array.isArray(data.q)){var f2=data.q.filter(function(r){return !bad(r)});changed=f2.length!==data.q.length;data.q=f2}
    if(!changed)return res;
    return new Response(JSON.stringify(data),{status:res.status,statusText:res.statusText,headers:{'Content-Type':'application/json'}});
   }).catch(function(){return res})})};}

/* ---- 1+6. prep1 routes that the bundle router does not define ---- */
function prep1RouteFix(){var h=location.hash||'';
 if(/^#\/prep1\/passages(\?|$|\/)/.test(h)){location.replace('#/prep1/read');return true}
 return false}
function prep1Subnav(){var r=route();if(r[0]!=='prep1')return;
 var nav=document.querySelector('.hub-subnav');if(!nav||nav.querySelector('[data-fd-prep1-extra]'))return;
 [['#/prep1/timed','امتحان بوقت'],['#/prep1/sheet','ورقة عمل PDF']].forEach(function(it){
  var a=document.createElement('a');a.href=it[0];a.textContent=it[1];a.setAttribute('data-fd-prep1-extra','1');nav.appendChild(a)})}
var prep1Q=null;
function loadPrep1Q(){if(prep1Q)return Promise.resolve(prep1Q);
 return fetch('/elmoasser-questions-prep1.json',{cache:'force-cache'}).then(function(r){return r.json()})
  .then(function(rows){prep1Q=(rows||[]).filter(function(x){return x&&x.q&&x.o&&x.o.length>1&&!PASSRE.test(x.q)});return prep1Q})
  .catch(function(){return[]})}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function prep1Page(kind){var r=route();if(!(r[0]==='prep1'&&(r[1]==='timed'||r[1]==='sheet')))return;
 var root=document.getElementById('root');if(!root||document.getElementById('fd-prep1-'+kind))return;
 var box=document.createElement('section');box.className='fd-fix-card';box.id='fd-prep1-'+kind;
 box.innerHTML='<h3>'+(kind==='timed'?'امتحان بوقت — أولى إعدادي':'ورقة عمل — أولى إعدادي')+'</h3><p>بنجهّز الأسئلة من أسئلة أولى إعدادي الموجودة في المنصة…</p>';
 root.appendChild(box);
 loadPrep1Q().then(function(rows){
  if(!document.body.contains(box))return;
  if(!rows.length){box.innerHTML='<h3>أولى إعدادي</h3><p>الأسئلة مش متاحة دلوقتي. جرّب <a href="#/prep1/exam">الامتحان التجريبي</a>.</p>';return}
  if(kind==='sheet'){
   var qs=shuffle(rows).slice(0,20);
   box.innerHTML='<h3>ورقة عمل — أولى إعدادي ('+qs.length+' سؤال)</h3>'+
    qs.map(function(x,i){return '<div class="fd-fix-q"><div dir="ltr"><b>'+(i+1)+'.</b> '+esc(x.q)+'</div>'+
     x.o.map(function(o,j){return '<div dir="ltr">'+String.fromCharCode(97+j)+') '+esc(o)+'</div>'}).join('')+'</div>'}).join('')+
    '<button type="button" class="fd-fix-btn" id="fd-sheet-print">اطبع / احفظ PDF</button>'+
    '<button type="button" class="fd-fix-btn alt" id="fd-sheet-key">إظهار الإجابات</button>'+
    '<div id="fd-sheet-answers" hidden dir="ltr">'+qs.map(function(x,i){return (i+1)+': '+esc(x.o[x.a]||'')}).join('<br>')+'</div>';
   box.querySelector('#fd-sheet-print').onclick=function(){window.print()};
   box.querySelector('#fd-sheet-key').onclick=function(){var a=box.querySelector('#fd-sheet-answers');a.hidden=!a.hidden};
   return}
  /* timed */
  box.innerHTML='<h3>امتحان بوقت — أولى إعدادي</h3><p>١٠ أسئلة من أسئلة أولى إعدادي، دقيقة لكل سؤال، والتصحيح أول ما تخلّص أو الوقت يخلص.</p>'+
   '<button type="button" class="fd-fix-btn" id="fd-timed-start">ابدأ الامتحان</button> <a class="fd-fix-btn alt" href="#/prep1/exam">الامتحان التجريبي</a><div id="fd-timed-body"></div>';
  box.querySelector('#fd-timed-start').onclick=function(){
   var qs=shuffle(rows).slice(0,10),ans={},left=qs.length*60,done=false;
   var body=box.querySelector('#fd-timed-body');
   function render(){
    body.innerHTML='<p role="timer">الوقت المتبقي: '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' · جاوبت '+Object.keys(ans).length+' من '+qs.length+'</p>'+
     qs.map(function(x,i){return '<div class="fd-fix-q"><div dir="ltr"><b>'+(i+1)+'.</b> '+esc(x.q)+'</div>'+
      x.o.map(function(o,j){var cls=done?(j===x.a?' is-right':ans[i]===j?' is-wrong':''):(ans[i]===j?' is-right':'');
       return '<button type="button" dir="ltr" class="fd-fix-opt'+cls+'" data-i="'+i+'" data-j="'+j+'"'+(done?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+
      (done&&x.why?'<p>'+esc(x.why)+'</p>':'')+'</div>'}).join('')+
     (done?'<p><b>النتيجة: '+qs.filter(function(x,i){return ans[i]===x.a}).length+' من '+qs.length+'</b></p>'
          :'<button type="button" class="fd-fix-btn" id="fd-timed-submit">سلّم الامتحان</button>');
    body.querySelectorAll('.fd-fix-opt').forEach(function(b){b.onclick=function(){ans[+b.dataset.i]=+b.dataset.j;render()}});
    var s=body.querySelector('#fd-timed-submit');if(s)s.onclick=finish}
   function finish(){if(done)return;done=true;clearInterval(timer);
    var score=qs.filter(function(x,i){return ans[i]===x.a}).length;
    record('ex',score===qs.length);record('q',score>0);
    try{var ex=JSON.parse(localStorage.getItem('fd-exams')||'[]');ex.push({ts:Date.now(),pct:Math.round(100*score/qs.length),cats:{prep1:score+'/'+qs.length}});localStorage.setItem('fd-exams',JSON.stringify(ex.slice(-50)))}catch(e){}
    render()}
   var timer=setInterval(function(){left--;if(left<=0){left=0;finish()}else{var t=body.querySelector('[role=timer]');if(t)t.textContent='الوقت المتبقي: '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' · جاوبت '+Object.keys(ans).length+' من '+qs.length}},1000);
   render()}})}
/* ---- 2. cap the all-words list (1396 rows) + stop TTS ---- */
function capWords(){var panel=document.getElementById('ws-res');if(!panel)return;
 var rows=[].slice.call(panel.querySelectorAll('.ws-row'));
 if(rows.length<=60){var old=document.getElementById('fd-ws-more');if(old)old.remove();return}
 var shown=panel.__fdShown||60;
 rows.forEach(function(row,i){row.style.display=i<shown?'':'none'});
 var btn=document.getElementById('fd-ws-more');
 if(shown>=rows.length){if(btn)btn.remove();return}
 if(!btn){btn=document.createElement('button');btn.type='button';btn.id='fd-ws-more';btn.className='fd-fix-more';
  btn.onclick=function(){panel.__fdShown=(panel.__fdShown||60)+60;capWords()};
  panel.parentNode.insertBefore(btn,panel.nextSibling)}
 btn.textContent='عرض المزيد ('+shown+' من '+rows.length+')'}
document.addEventListener('click',function(e){
 var t=e.target&&e.target.closest?e.target.closest('button,a,[role=button]'):null;
 if(t&&!/اسمع/.test(t.textContent||'')&&!t.classList.contains('hub-listen'))stopSpeech()},true);
window.addEventListener('hashchange',stopSpeech);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')stopSpeech()});
/* ---- 3. prim5 cards on home + games hub ---- */
function prim5Cards(){var r=route();
 function addTile(afterHref,href,title,sub){
  if(document.querySelector('a[href="'+href+'"]'))return;
  var after=document.querySelector('a[href="'+afterHref+'"]');if(!after||!after.parentNode)return;
  var a=document.createElement('a');a.href=href;a.className=after.className;a.setAttribute('data-fd-prim5','1');
  a.innerHTML='<strong>'+title+'</strong><span>'+sub+'</span>';
  after.parentNode.insertBefore(a,after.nextSibling)}
 if(r.length===0)addTile('#/prim4','#/prim5','خامسة ابتدائي','٦ وحدات: كلمات وقطع وألعاب وامتحانات');
 if(r[0]==='games')addTile('#/prim4/games','#/prim5/games','ألعاب خامسة ابتدائي','ألعاب من كلمات وأسئلة الوحدات')}
/* ---- 4. progress recording -> the platform's own counter (single source) ---- */
function platCtx(){
 var root=document.getElementById('root');if(!root)return null;
 var keys=Object.keys(root),k=null;
 for(var i=0;i<keys.length;i++){if(keys[i].indexOf('__reactContainer')===0){k=keys[i];break}}
 if(!k)return null;
 var seen=[],stack=[root[k],root[k].alternate],n=0;
 while(stack.length&&n<6000){var x=stack.pop();if(!x||seen.indexOf(x)>=0)continue;seen.push(x);n++;
  try{var v=x.memoizedProps&&x.memoizedProps.value;if(v&&typeof v==='object'&&typeof v.award==='function')return v}catch(e){}
  if(x.child)stack.push(x.child);if(x.sibling)stack.push(x.sibling)}
 return null}
function record(kind,ok){
 var c=platCtx();if(!c||!c.profile||!c.profile.confirmed)return false;
 var pts=1,corr=0,play=false;
 if(kind==='q'){pts=ok?3:1;corr=ok?1:0}
 else if(kind==='ex'){pts=30;play=true}
 else if(kind==='c'){pts=2}else if(kind==='pr'){pts=3}else if(kind==='h'){pts=5}else if(kind==='p'){pts=20}
 try{c.award({points:pts,correct:corr,play:play});return true}catch(e){return false}}
var seenAnswer=new WeakSet();
function watchAnswers(){var root=document.getElementById('root');if(!root||root.__fdWatch)return;root.__fdWatch=1;
 new MutationObserver(function(ms){ms.forEach(function(m){
  if(m.type==='attributes'&&m.attributeName==='class'){
   var el=m.target;if(!el.classList||seenAnswer.has(el))return;
   var right=el.classList.contains('is-right'),wrong=el.classList.contains('is-wrong');
   if((right||wrong)&&el.closest&&el.closest('.hub-opts,.hub-q,.fd-fix-q')){
    if(el.closest('.fd-fix-q'))return; /* timed page records itself */
    seenAnswer.add(el);record('q',right)}}
 })}).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})}
function parentCode(){var seed='';
 try{var s=JSON.parse(localStorage.getItem('loc:session')||'null');
  if(s)seed=String(s.name||s.displayName||s.email||s.uid||'')}catch(e){}
 if(!seed){try{seed=localStorage.getItem('fd-student-name')||''}catch(e){}}
 if(!seed)seed='faslna-student';
 var h=2166136261;for(var i=0;i<seed.length;i++){h^=seed.charCodeAt(i);h=Math.imul(h,16777619)}
 var code='FSL-'+(h>>>0).toString(36).toUpperCase().padStart(6,'0').slice(-6);
 try{localStorage.setItem('fd-parent-code',code)}catch(e){}
 return code}
function parentCard(){var r=route();if(r[0]!=='me'&&r[0]!=='report')return;
 var root=document.getElementById('root');if(!root)return;
 var code=parentCode();
 /* replace any placeholder code text wherever it was rendered */
 var walker=document.createTreeWalker(root,4,null),n;
 while(n=walker.nextNode()){if(/LOCAL[-_][\w-]*/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/LOCAL[-_][\w-]*/g,code)}
 var c=platCtx(),p=(c&&c.profile)||null;
 var sig=p?[p.points||0,p.correct||0,p.plays||0,p.streak||0].join('|'):'none';
 var card=document.getElementById('fd-parent-card');
 if(!card){
  card=document.createElement('section');card.className='fd-fix-card';card.id='fd-parent-card';
  card.innerHTML='<h3>كود ولي الأمر</h3><div class="fd-fix-code">'+code+'</div><p id="fd-parent-stats"></p>';
  root.insertBefore(card,root.firstChild)}
 if(card.getAttribute('data-sig')===sig)return;
 card.setAttribute('data-sig',sig);
 var st=card.querySelector('#fd-parent-stats');
 if(st)st.innerHTML=p?('النقاط: <b>'+(p.points||0)+'</b> · إجابات صح: <b>'+(p.correct||0)+'</b> · ألعاب: <b>'+(p.plays||0)+'</b> · أيام ورا بعض: <b>'+(p.streak||0)+'</b>'):'لسه مفيش حساب متأكد.'}
/* ---- 5b. hide passage-less question blocks already rendered without a passage ---- */
function hidePassageless(){if(document.querySelector('.hub-passage,.pp-card'))return;
 document.querySelectorAll('.hub-q').forEach(function(q){
  if(q.getAttribute('data-fd-passq'))return;
  var line=q.querySelector('.hub-qline,.hub-qtitle')||q;
  if(PASSRE.test(line.textContent||'')){q.setAttribute('data-fd-passq','1');q.style.display='none'}})}
/* ---- 7. duplicated memory board on prep1 games (feature stays once) ---- */
function dedupMemory(){var r=route();if(!(r[0]==='prep1'&&r[1]==='games'))return;
 var boards=document.querySelectorAll('.hub-mem');
 for(var i=1;i<boards.length;i++){var wrap=boards[i].parentNode;
  if(wrap&&!wrap.getAttribute('data-fd-dedup')){wrap.setAttribute('data-fd-dedup','1');wrap.style.display='none'}}}
/* ---- 8. spacing around numbers + computed counts ---- */
function fixSpacing(){var root=document.getElementById('root');if(!root)return;
 var walker=document.createTreeWalker(root,4,null),n;
 while(n=walker.nextNode()){var v=n.nodeValue;if(!v)continue;
  var out=v.replace(/منوحدة/g,'من وحدة')
           .replace(/([0-9٠-٩])(كلمة|وحدات|وحدة|سؤال|نقطة|درس)/g,'$1 $2')
           .replace(/(كلمة|وحدة|سؤال)([0-9٠-٩])/g,'$1 $2');
  if(out!==v)n.nodeValue=out}}
var countsDone={};
function computedCounts(){var r=route();
 if(r[0]==='dictionary'&&!countsDone.dict){countsDone.dict=1;
  fetch('/wordcard-dict.json',{cache:'force-cache'}).then(function(x){return x.json()}).then(function(d){
   var root=document.getElementById('root');if(!root||document.getElementById('fd-dict-count'))return;
   var card=document.createElement('section');card.className='fd-fix-card';card.id='fd-dict-count';
   card.innerHTML='<h3>القاموس — الرقمين ومعنى كل واحد</h3>'+
  '<p><b>'+Object.keys(d).length+' كلمة</b> = <b>القاموس الكامل</b> (كل الكلمات اللي البحث بيدوّر فيها، من ملف البيانات).</p>'+
  '<p><b>الرقم التاني اللي فوق في قسم البحث</b> = <b>كلمات المنهج اللي ليها معنى محفوظ</b> وبتشتغل أوفلاين. ده مش عدد القاموس.</p>'+
  '<p style="opacity:.75;font-size:13px">الرقمين مقاييس مختلفة، مش تناقض.</p>';
   root.insertBefore(card,root.firstChild)}).catch(function(){})}
 if(r[0]==='prep1'&&(r.length===1||r[1]==='book'||r[1]==='words')&&!countsDone.prep1){countsDone.prep1=1;
  fetch('/words-prep1.json',{cache:'force-cache'}).then(function(x){return x.json()}).then(function(rows){
   var per={};rows.forEach(function(w){per[w.u]=(per[w.u]||0)+1});
   var root=document.getElementById('root');if(!root||document.getElementById('fd-prep1-counts'))return;
   var card=document.createElement('section');card.className='fd-fix-card';card.id='fd-prep1-counts';
   card.innerHTML='<h3>كلمات أولى إعدادي (محسوبة من ملف الكلمات)</h3><p>الإجمالي: <b>'+rows.length+' كلمة</b> · '+
    Object.keys(per).sort().map(function(u){return 'وحدة '+u+': '+per[u]+' كلمة'}).join(' · ')+'</p>';
   root.appendChild(card)}).catch(function(){})}}

/* ---- 9. prep1 unit cards open the unit's own words + questions in the same page ---- */
var p1Cache=null;
function p1Content(){if(p1Cache)return Promise.resolve(p1Cache);
 return Promise.all([fetch('/words-prep1.json',{cache:'force-cache'}).then(function(r){return r.json()}),
  loadPrep1Q()]).then(function(res){p1Cache={w:res[0]||[],q:res[1]||[]};return p1Cache}).catch(function(){return{w:[],q:[]}})}
function say(t){try{if(window.speechSynthesis){speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.85;speechSynthesis.speak(u);return}}catch(e){}}
function openUnit(u,card,host){
 var old=document.getElementById('fd-unit-panel');if(old&&old.parentNode)old.parentNode.removeChild(old);
 var sec=document.createElement('section');sec.className='fd-fix-card';sec.id='fd-unit-panel';
 sec.innerHTML='<h3>وحدة '+u+'</h3><p>بنجهّز محتوى الوحدة…</p>';
 host.parentNode.insertBefore(sec,host.nextSibling);
 p1Content().then(function(d){
  if(!document.body.contains(sec))return;
  var ws=d.w.filter(function(w){return +w.u===u}),qs=d.q.filter(function(x){return +x.u===u});
  var tt=card.querySelector('.hub-en'),title=tt?tt.textContent:'';
  var h='<h3>وحدة '+u+(title?' — '+esc(title):'')+'</h3><p>'+ws.length+' كلمة · '+qs.length+' سؤال</p>';
  h+='<h4>كلمات الوحدة</h4><div class="fd-unit-words">'+ws.map(function(w,i){
   return '<div class="fd-unit-w"><bdi dir="ltr"><b>'+esc(w.en)+'</b></bdi> <span>'+esc(w.ar)+'</span> <button type="button" class="fd-fix-btn alt" data-say="'+i+'">اسمع</button></div>'}).join('')+'</div>';
  h+='<h4>أسئلة الوحدة</h4>'+(qs.length?qs.slice(0,20).map(function(x,i){
   return '<div class="fd-fix-q" data-i="'+i+'"><div dir="ltr"><b>'+(i+1)+'.</b> '+esc(x.q)+'</div>'+
    x.o.map(function(o,j){return '<button type="button" dir="ltr" class="fd-fix-opt" data-j="'+j+'">'+esc(o)+'</button>'}).join('')+
    '<div class="fd-unit-why" hidden></div></div>'}).join(''):'<p>مفيش أسئلة للوحدة دي لسه.</p>');
  if(qs.length>20)h+='<p>وباقي '+qs.length+' سؤال في قسم الامتحان.</p>';
  h+='<button type="button" class="fd-fix-btn" id="fd-unit-close">اقفل</button>';
  sec.innerHTML=h;
  sec.querySelectorAll('[data-say]').forEach(function(b){b.onclick=function(){var w=ws[+b.getAttribute('data-say')];if(w)say(w.en)}});
  sec.querySelectorAll('.fd-fix-q').forEach(function(qbox){
   var x=qs[+qbox.getAttribute('data-i')],done=false;
   qbox.querySelectorAll('.fd-fix-opt').forEach(function(b){b.onclick=function(){
    if(done)return;done=true;var j=+b.getAttribute('data-j'),ok=j===x.a;
    qbox.querySelectorAll('.fd-fix-opt').forEach(function(bb,k){bb.disabled=true;if(k===x.a)bb.classList.add('is-right');else if(k===j)bb.classList.add('is-wrong')});
    var wy=qbox.querySelector('.fd-unit-why');wy.hidden=false;wy.textContent=(ok?'صح! ':'غلط. ')+(x.why||('الإجابة: '+x.o[x.a]));
    record('q',ok)}})});
  var cl=sec.querySelector('#fd-unit-close');if(cl)cl.onclick=function(){if(sec.parentNode)sec.parentNode.removeChild(sec)};
 });
}
function prep1Units(){var r=route();if(r[0]!=='prep1'||r.length!==1)return;
 var host=document.querySelector('.hub-lessons');if(!host||host.getAttribute('data-fd-click'))return;
 host.setAttribute('data-fd-click','1');
 host.addEventListener('click',function(e){
  var card=e.target&&e.target.closest?e.target.closest('.hub-lesson'):null;if(!card)return;
  var b=card.querySelector('.hub-badge');var u=b?parseInt((b.textContent||'').trim(),10):0;if(!u)return;
  openUnit(u,card,host)})}

function pruneStale(){
 var r=route(),slug=r[0]||'';
 /* v704: the parent card is only for #/me and #/report. It used to stay in the DOM after the
    route changed, so the home page opened with the parent code card on top of it. */
 if(slug!=='me'&&slug!=='report'){var pc=document.getElementById('fd-parent-card');if(pc&&pc.parentNode)pc.parentNode.removeChild(pc)}
 function kill(el,reset){if(el&&el.parentNode){el.parentNode.removeChild(el)}if(reset)reset()}
 if(slug!=='prep1') kill(document.getElementById('fd-prep1-counts'),function(){countsDone.prep1=0});
 if(slug!=='dictionary') kill(document.getElementById('fd-dict-count'),function(){countsDone.dict=0});
 var pb=document.querySelectorAll('[id^="fd-passbook-"]');
 for(var i=0;i<pb.length;i++){ if(pb[i].getAttribute('data-g')!==slug) pb[i].parentNode.removeChild(pb[i]) }
 if(slug!=='prep2') kill(document.getElementById('fd-p2-passages'));
 if(slug!=='prep1') kill(document.getElementById('fd-unit-panel'));
}
var lastHash=null;
function run(force){
 var h=location.hash;
 /* v704: was running every 1.5s on every page even when nothing changed. Now it runs on a route
    change, on a real DOM change, and on a slow 5s safety tick only if the route moved. */
 if(!force&&h===lastHash)return;
 lastHash=h;
 if(prep1RouteFix())return;
 pruneStale();
 prep1Subnav();prep1Units();prep1Page(route()[1]);capWords();prim5Cards();watchAnswers();
 parentCard();hidePassageless();dedupMemory();fixSpacing();computedCounts()}
window.addEventListener('hashchange',function(){setTimeout(function(){run(true)},300)});
var rootEl=document.getElementById('root');
if(rootEl&&window.MutationObserver){var t=0;
 new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){run(true)},600)}).observe(rootEl,{childList:true,subtree:true})}
setInterval(function(){run(false)},5000);setTimeout(function(){run(true)},600);
}catch(e){}})();
