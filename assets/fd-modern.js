/* Faslna Modern Layer v922 — additive only: adds nav/cards/filters/badges, deletes nothing */
(function(){try{if(window.__FDM)return;window.__FDM=1;
var GRADES={prim1:'أولى ابتدائي',prim2:'تانية ابتدائي',prim3:'تالتة ابتدائي',prim4:'رابعة ابتدائي',prim5:'خامسة ابتدائي',prim6:'سادسة ابتدائي',prep1:'أولى إعدادي',prep2:'تانية إعدادي',prep3:'تالتة إعدادي'};
var SECS={words:'الكلمات',passages:'القطع',read:'القراءة',grammar:'القواعد',book:'كتاب المدرسة',gem:'Gem',games:'الألعاب',exam:'الامتحان',timed:'امتحان مؤقت',sheet:'ورقة عمل',assess:'التقييمات',foundations:'التأسيس',dictionary:'القاموس',daily:'تحدي اليوم',weekly:'التحدي الأسبوعي',arena:'الحلبة',quiz:'الكويز',me:'حسابي',report:'التقرير',homework:'الواجب',mindmaps:'الخرائط الذهنية',materials:'المواد',news:'الأخبار',notifications:'الإشعارات',ai:'المساعد',remind:'التذكير',schedule:'الجدول'};
var ICONS={home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',book:'<path d="M4 4h13v16H4z"/><path d="M4 16h13"/>',game:'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v4M5 13h4"/><circle cx="16" cy="11" r=".5"/><circle cx="18.5" cy="14" r=".5"/>',found:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M5 11v5c0 2 14 2 14 0v-5"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 5-6 8-6s7 2 8 6"/>'};
function route(){return (location.hash||'#/').replace(/^#\/?/,'').split('?')[0].split('/').filter(Boolean)}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* bottom nav (added, existing nav untouched) */
function nav(){if(document.querySelector('.fdm-bottomnav'))return;
 var items=[['home','الرئيسية','#/'],['book','منهجي','#/prim4'],['game','ألعاب','#/games'],['found','تأسيس','#/foundations'],['me','أنا','#/me']];
 var n=el('nav','fdm-bottomnav');n.setAttribute('aria-label','التنقل الرئيسي');
 items.forEach(function(it){var a=el('a',null,'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICONS[it[0]]+'</svg><span>'+it[1]+'</span>');a.href=it[2];a.dataset.k=it[0];n.appendChild(a)});
 document.body.appendChild(n);markNav()}
function markNav(){var r=route(),k='home';
 if(r[0]==='games'||r[0]==='arena')k='game';else if(r[0]==='foundations')k='found';else if(r[0]==='me'||r[0]==='report')k='me';else if(GRADES[r[0]])k='book';
 document.querySelectorAll('.fdm-bottomnav a').forEach(function(a){a.classList.toggle('fdm-on',a.dataset.k===k);if(a.dataset.k===k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}
/* remember last lesson for continue card */
function remember(){var r=route();if(GRADES[r[0]]&&r[1]){try{localStorage.setItem('fdm-last',JSON.stringify({hash:location.hash,label:(GRADES[r[0]]||r[0])+' — '+(SECS[r[1]]||r[1]),t:Date.now()}))}catch(e){}}}
/* home additions: continue + daily + onboarding tip */
function home(){var r=route();if(r.length)return;var root=document.getElementById('root');if(!root||root.querySelector('.fdm-home'))return;
 var wrap=el('section','fdm-home');var last=null;try{last=JSON.parse(localStorage.getItem('fdm-last')||'null')}catch(e){}
 if(last&&last.hash){var c=el('div','fdm-card','<h3>أكمل من حيث وقفت</h3><p>'+esc(last.label)+'</p>');var a=el('a','fdm-cta','كمّل دلوقتي');a.href=last.hash;c.appendChild(a);wrap.appendChild(c)}
 var d=el('div','fdm-card','<h3>تحدي اليوم</h3><p>خمس أسئلة سريعة تحافظ على سلسلتك وتزود نقاطك.</p>');var da=el('a','fdm-cta','ابدأ التحدي');da.href='#/daily';d.appendChild(da);wrap.appendChild(d);
 var seen=false;try{seen=localStorage.getItem('fdm-tip')==='1'}catch(e){}
 if(!seen){var t=el('div','fdm-card fdm-tip','<h3>أهلًا بيك في فصلنا</h3><p>اختار صفك من «منهجي»، ذاكر كلمات الدرس، العب لعبة الدرس، وبعدين حل التقييم. كل حاجة من كتبك: المعاصر وGem وكتاب المدرسة والتقييمات.</p>');
  var b=el('button','fdm-cta','فهمت، يلا بينا');b.type='button';b.onclick=function(){try{localStorage.setItem('fdm-tip','1')}catch(e){}t.remove()};t.appendChild(b);wrap.appendChild(t)}
 root.insertBefore(wrap,root.firstChild)}
/* games organizer: search + category filter over existing cards (hides nothing permanently; filter is user-controlled) */
var CATS=[['all','الكل'],['words','كلمات'],['grammar','قواعد'],['listening','استماع'],['speed','سرعة'],['memory','ذاكرة']];
var KEYS={words:/كلم|معنى|ترجم|وصّل|وصل|matching|vocab/i,grammar:/قواعد|زمن|جملة|رتب|صحح|grammar|sentence/i,listening:/اسمع|سمع|نطق|listen/i,speed:/سرعة|ثانية|سباق|race|timed|بالون/i,memory:/ذاكرة|memory|توأم|بطاق/i};
function games(){var r=route();if(!(r[0]==='games'||r[1]==='games'))return;var root=document.getElementById('root');if(!root||root.querySelector('.fdm-games-tools'))return;
 var cards=[].slice.call(root.querySelectorAll('a,button')).filter(function(e){return e.textContent.trim().length>2&&e.closest('.gx-tile,.hub-card,[class*=game],[class*=tile]')||/gx-tile/.test(e.className||'')});
 if(cards.length<4)cards=[].slice.call(root.querySelectorAll('.gx-tile'));
 if(cards.length<4)return;
 var tools=el('div','fdm-card fdm-games-tools','<h3>نظّم ألعابك</h3><p>ابحث أو صفّي حسب نوع اللعبة — كل الألعاب موجودة زي ما هي.</p>');
 var inp=el('input','fdm-search');inp.type='search';inp.placeholder='ابحث عن لعبة…';inp.setAttribute('aria-label','ابحث عن لعبة');tools.appendChild(inp);
 var chips=el('div','fdm-chips');var cur='all';
 function apply(){var q=inp.value.trim().toLowerCase();cards.forEach(function(c){var txt=c.textContent.toLowerCase();var ok=(!q||txt.indexOf(q)>-1)&&(cur==='all'||KEYS[cur].test(c.textContent));c.style.display=ok?'':'none'})}
 CATS.forEach(function(cat){var b=el('button','fdm-chip'+(cat[0]==='all'?' fdm-on':''),cat[1]);b.type='button';b.onclick=function(){cur=cat[0];chips.querySelectorAll('.fdm-chip').forEach(function(x){x.classList.remove('fdm-on')});b.classList.add('fdm-on');apply()};chips.appendChild(b)});
 inp.addEventListener('input',apply);tools.appendChild(chips);
 var host=cards[0].parentNode;host.parentNode.insertBefore(tools,host)}
/* curricula breadcrumb + source badges (added above content) */
function crumb(){var r=route();if(!GRADES[r[0]])return;var root=document.getElementById('root');if(!root||root.querySelector('.fdm-crumb'))return;
 var src=r[1]==='gem'?['gem','Gem']:r[1]==='book'?['school','كتاب المدرسة']:r[1]==='assess'?['assess','التقييمات']:['moasser','المعاصر'];
 var c=el('div','fdm-crumb','<span>منهجي</span><span>‹</span><b>'+esc(GRADES[r[0]])+'</b>'+(r[1]?'<span>‹</span><span>'+esc(SECS[r[1]]||r[1])+'</span>':'')+'<span class="fdm-badge fdm-badge-'+src[0]+'">'+src[1]+'</span>');
 root.insertBefore(c,root.firstChild)}
/* profile/progress presentation additions */
function profile(){var r=route();if(r[0]!=='me'&&r[0]!=='report')return;var root=document.getElementById('root');if(!root||root.querySelector('.fdm-profile'))return;
 /* one number, one level rule: read the canonical summary fd-unify writes
    (same xp the bundle and the arena use), never a second counter. */
 var pts=0,streak=0,level=1;try{var u=JSON.parse(localStorage.getItem('fd-unified-v1')||'null');
  if(u&&typeof u.xp==='number'){pts=u.xp;streak=u.streak||0;level=u.level||(Math.floor(pts/100)+1)}
  else{var L2=JSON.parse(localStorage.getItem('fd-log')||'{}');pts=Math.floor(L2.xp||0)||0;level=Math.floor(pts/100)+1;
   var dd=JSON.parse(localStorage.getItem('fd-daily')||'{}');streak=dd.streak||0}
 }catch(e){}
 var pct=Math.max(0,Math.min(100,Math.round(pts%100)));
 var c=el('section','fdm-card fdm-profile','<h3>تقدمك</h3><div class="fdm-stats"><div class="fdm-stat"><b>'+pts+'</b><span>نقطة</span></div><div class="fdm-stat"><b>'+streak+'</b><span>يوم متتالي</span></div><div class="fdm-stat"><b>'+level+'</b><span>المستوى</span></div></div><div class="fdm-progress" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+pct+'%"></i></div><p style="margin-top:8px">فاضل '+(100-(pts%100))+' نقطة للمستوى اللي جاي.</p><p style="margin-top:4px;opacity:.75;font-size:13px">نفس رقم شاشة النقاط والمسابقة: المستوى كل 100 نقطة.</p>');
 root.insertBefore(c,root.firstChild)}
function run(){nav();markNav();remember();home();games();crumb();profile()}
window.addEventListener('hashchange',function(){setTimeout(run,350)});
var root=document.getElementById('root');
if(root&&window.MutationObserver){var t=0;new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,400)}).observe(root,{childList:true})}
setTimeout(run,600);
}catch(e){}})();
/* foundation organizer: level filter + search + progress (additive) */
(function(){try{
function run(){var r=(location.hash||'');var onFound=/foundations/.test(r)||/foundation\.html/.test(location.pathname);
 if(!onFound)return;var root=document.getElementById('root')||document.body;
 if(root.querySelector('.fdm-found-tools'))return;
 var cards=[].slice.call(root.querySelectorAll('a,button,li,.card,[class*=lesson],[class*=unit]')).filter(function(e){return /A1|A2|B1|B2|C1|C2|وحدة|درس|مستوى/.test(e.textContent)&&e.textContent.trim().length>2});
 if(cards.length<4)return;
 var tools=document.createElement('div');tools.className='fdm-card fdm-found-tools';
 tools.innerHTML='<h3>نظّم التأسيس</h3><p>صفّي حسب المستوى من A1 لحد C2 أو ابحث عن وحدة ودرس — كل الدروس موجودة زي ما هي.</p>';
 var inp=document.createElement('input');inp.className='fdm-search';inp.type='search';inp.placeholder='ابحث في التأسيس…';inp.setAttribute('aria-label','ابحث في التأسيس');tools.appendChild(inp);
 var chips=document.createElement('div');chips.className='fdm-chips';var cur='all';
 function apply(){var q=inp.value.trim().toLowerCase();cards.forEach(function(c){var ok=(!q||c.textContent.toLowerCase().indexOf(q)>-1)&&(cur==='all'||c.textContent.indexOf(cur)>-1);c.style.display=ok?'':'none'})}
 ['all','A1','A2','B1','B2','C1','C2'].forEach(function(lv){var b=document.createElement('button');b.type='button';b.className='fdm-chip'+(lv==='all'?' fdm-on':'');b.textContent=lv==='all'?'الكل':lv;
  b.onclick=function(){cur=lv;chips.querySelectorAll('.fdm-chip').forEach(function(x){x.classList.remove('fdm-on')});b.classList.add('fdm-on');apply()};chips.appendChild(b)});
 inp.addEventListener('input',apply);tools.appendChild(chips);
 var done=0;try{done=Object.keys(JSON.parse(localStorage.getItem('fd-found-done')||'{}')).length}catch(e){}
 var bar=document.createElement('div');bar.className='fdm-progress';bar.innerHTML='<i style="width:'+Math.min(100,done)+'%"></i>';tools.appendChild(bar);
 root.insertBefore(tools,root.firstChild)}
window.addEventListener('hashchange',function(){setTimeout(run,400)});setTimeout(run,900);
}catch(e){}})();
/* expressive illustrations (crafted SVG, no faces) + hero shapes, additive */
(function(){try{
var MAP={'':'home','games':'games','foundations':'foundation','prim4':'grades','prim5':'grades','prim6':'grades','prep1':'grades','prep2':'grades','prep3':'grades','dictionary':'home','daily':'games','arena':'games'};
var ALT={home:'رسم تعبيري لكتاب إنجليزي مفتوح',games:'رسم تعبيري ليد تحكم ألعاب',foundation:'رسم تعبيري لدرجات صاعدة ونجمة',grades:'رسم تعبيري لقبعة تخرج'};
function run(){var r=(location.hash||'#/').replace(/^#\/?/,'').split('?')[0].split('/').filter(Boolean);
 var key=MAP[r[0]||''];if(!key)return;var root=document.getElementById('root');if(!root||root.querySelector('.fdm-hero'))return;
 var h=document.createElement('div');h.className='fdm-hero';
 var img=document.createElement('img');img.src='/assets/fd-illus/'+key+'.svg';img.alt=ALT[key]||'';img.loading='lazy';img.width=640;img.height=360;
 h.appendChild(img);root.insertBefore(h,root.firstChild)}
window.addEventListener('hashchange',function(){setTimeout(run,400)});setTimeout(run,900);
}catch(e){}})();
/* Faslna logo on home (additive; Ahmed's picture/assets untouched) */
(function(){try{function run(){var r=(location.hash||'#/').replace(/^#\/?/,'').split('?')[0];
 if(r)return;var root=document.getElementById('root');if(!root||root.querySelector('.fdm-logo'))return;
 var d=document.createElement('div');d.className='fdm-logo';d.style.cssText='text-align:center;margin:10px 0 2px';
 var img=document.createElement('img');img.src='/assets/fd-logo.svg';img.alt='شعار فصلنا — ملعب الإنجليزي';img.width=260;img.height=90;img.style.maxWidth='78%';img.style.height='auto';
 d.appendChild(img);root.insertBefore(d,root.firstChild)}
window.addEventListener('hashchange',function(){setTimeout(run,400)});setTimeout(run,1000)}catch(e){}})();
/* grades 1-3 (prim1/2/3): home cards + routed screens (map, words, assessments, game) */
(function(){try{
var G={prim1:'أولى ابتدائي',prim2:'تانية ابتدائي',prim3:'تالتة ابتدائي'};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function slug(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
function route(){return (location.hash||'#/').replace(/^#\/?/,'').split('?')[0].split('/').filter(Boolean)}
var cache={}, ICONS=null, PHOTOS=null;
function icons(){if(ICONS)return ICONS;ICONS=fetch('/word-icons.json').then(function(r){return r.json()}).catch(function(){return{}});return ICONS}
function photos(){if(PHOTOS)return PHOTOS;PHOTOS=fetch('/word-photos.json').then(function(r){return r.json()}).catch(function(){return{}});return PHOTOS}
function load(g){if(cache[g])return Promise.resolve(cache[g]);
 return Promise.all([icons(),photos(),
  fetch('/book-'+g+'.json').then(function(r){return r.json()}).catch(function(){return null}),
  fetch('/words-'+g+'.json').then(function(r){return r.json()}).catch(function(){return []}),
  fetch('/assess-'+g+'.json').then(function(r){return r.json()}).catch(function(){return null})
 ]).then(function(d){cache[g]={icons:d[0]||{},photos:d[1]||{},book:d[2],words:d[3]||[],assess:d[4]};return cache[g]})}
function homeCards(){var r=route();if(r.length)return;var root=document.getElementById('root');
 if(!root||root.querySelector('.fdm-prim123'))return;
 var wrap=document.createElement('section');wrap.className='fdm-card fdm-prim123';
 var h='<h3>صفوف أولى وتانية وتالتة ابتدائي</h3><p>وحدات كتاب المدرسة وكلماتها بالمعنى العربي (ترجمة قياسية).</p><div class="fdm-chips">';
 Object.keys(G).forEach(function(g){h+='<a class="fdm-chip" style="display:inline-flex;align-items:center;text-decoration:none" href="#/'+g+'">'+G[g]+'</a>'});
 wrap.innerHTML=h+'</div>';root.appendChild(wrap)}
var TABS=[['','خريطة المنهج'],['words','الكلمات'],['assess','التقييمات'],['games','ألعاب']];
function tabs(g,cur){var h='<div class="fdm-chips" style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 12px">';
 TABS.forEach(function(t){var href='#/'+g+(t[0]?'/'+t[0]:'');h+='<a class="fdm-chip'+(t[0]===cur?' fdm-on':'')+'" style="display:inline-flex;align-items:center;text-decoration:none" href="'+href+'">'+t[1]+'</a>'});
 return h+'</div>'}
function audioBtn(en){return '<button type="button" class="fdm-chip" data-say="'+esc(slug(en))+'" data-txt="'+esc(String(en||''))+'" style="padding:2px 8px">🔊</button>'}
var ABASE=null;
function abase(){if(ABASE)return ABASE;ABASE=fetch('/audio-base.json').then(function(r){return r.json()}).catch(function(){return{}});return ABASE}
function wireAudio(p){p.querySelectorAll('[data-say]').forEach(function(b){b.onclick=function(){try{
  var say=b.dataset.say,txt=b.dataset.txt||say;
  /* same chain as window.__spk: the recording, then the audio map, then the base form,
     then the device voice. The button dims only when no path at all is left. */
  function tts(){if(window.fdSay&&window.fdSay(txt))return;try{if(!window.speechSynthesis){b.style.opacity='.4';return}var u=new SpeechSynthesisUtterance(String(txt));u.lang='en-US';u.rate=.9;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){b.style.opacity='.4'}}
  if(window.__spk&&window.__spk(txt))return;
  var C=[say];
  try{var mp=window.__AUDIOMAP&&window.__AUDIOMAP[say];if(mp){C=[mp]}}catch(e){}
  abase().then(function(m){var base=m&&m[say];if(base)C.push(base);
   var mm=say.match(/^(.*?)(ing|ied|ed|es|s|d)$/);if(mm&&mm[1].length>2){C.push(mm[1]+(mm[2]==='ied'?'y':''));C.push(mm[1]);}
   var i=0;(function nx(){if(i>=C.length){tts();return}var u=C[i++];var a=new Audio('/words/'+u+'.mp3');
    var f=function(){nx()};a.onerror=f;var pr=a.play();if(pr&&pr.catch)pr.catch(f)})();
  }).catch(function(){tts()});
}catch(e){}}})}
function renderMap(p,g,d){var book=d.book||{},words=d.words||[];
 var h='<h2 style="margin:6px 0 2px">'+G[g]+'</h2><p style="margin:0 0 10px;opacity:.75">وحدات كتاب المدرسة — '+words.length+' كلمة. المعاني ترجمة قياسية.</p>';
 h+='<div class="fdm-card"><h3>الوحدات والدروس</h3>';
 (book.units||[]).forEach(function(un,i){
  var ws=words.filter(function(w){return w.u===i+1}).length;
  h+='<div style="border:1px solid var(--fdm-border,#ddd6f5);border-radius:14px;padding:10px;margin:8px 0">'
   +'<b>الوحدة '+(i+1)+': '+esc(un.title)+'</b> <small style="opacity:.7">('+ws+' كلمة)</small><div style="margin-top:6px;opacity:.85">'
   +(un.lessons||[]).map(function(l){return 'درس '+esc(l.l)+': '+esc(l.title)}).join(' • ')
   +'</div><div style="margin-top:8px"><a class="fdm-chip" style="display:inline-flex;text-decoration:none" href="#/'+g+'/words?u='+(i+1)+'">كلمات الوحدة</a></div></div>'});
 h+='</div>';
 if(!(book.units||[]).length)h+='<p>مفيش بيانات كتاب للصف ده.</p>';
 return h}
function renderWords(p,g,d,u){var words=(d.words||[]).filter(function(w){return !u||w.u===u});
 var h='<h2 style="margin:6px 0 2px">'+G[g]+' — الكلمات</h2><div class="fdm-chips" style="margin:8px 0">'
  +'<a class="fdm-chip'+(u?'':' fdm-on')+'" style="display:inline-flex;text-decoration:none" href="#/'+g+'/words">كل الوحدات</a>';
 for(var i=1;i<=6;i++)h+='<a class="fdm-chip'+(u===i?' fdm-on':'')+'" style="display:inline-flex;text-decoration:none" href="#/'+g+'/words?u='+i+'">وحدة '+i+'</a>';
 h+='</div><p style="opacity:.75;margin:0 0 8px">'+words.length+' كلمة</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">';
 var ic=d.icons||{}, ph=d.photos||{};
 h+=words.map(function(w){var key=String(w.en||'').toLowerCase(), f=ic[key], p=ph[key];
  var cred=p?'<small style="position:absolute;inset-inline-start:0;bottom:0;width:100%;opacity:.5;font-size:9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" dir="ltr">'+esc(String(p.by||'').replace(/[.،]$/,'').split(' from ')[0])+' · '+esc(p.lic)+'</small>':'';
  var media='<div style="position:relative;height:104px;margin:0 0 8px">'+(p?'<img src="'+esc(p.f)+'" alt="" loading="lazy" style="width:100%;height:84px;object-fit:contain;background:rgba(0,0,0,.06);border-radius:10px;display:block">':(f?'<img src="/emoji/'+esc(f)+'" alt="" loading="lazy" style="width:54px;height:54px;display:block;margin:15px auto 0">':''))+cred+'</div>';
  return '<div style="border:1px solid var(--fdm-border,#ddd6f5);border-radius:14px;padding:10px">'
   +media
   +'<b dir="ltr" style="display:block;text-align:left">'+esc(w.en)+'</b><span>'+esc(w.ar)+'</span><small style="display:block;opacity:.65">وحدة '+esc(w.u)+(w.l?' • درس '+esc(w.l):'')+'</small>'+audioBtn(w.en)+'</div>'}).join('');
 return h+'</div>'}
function renderAssess(p,g,d){var A=d.assess;
 var h='<h2 style="margin:6px 0 2px">'+G[g]+' — التقييمات</h2>';
 if(!A||!A.length)return h+'<div class="fdm-card"><p>مفيش ملف تقييمات للصف ده على المنصة لحد دلوقتي. اللي موجود: كلمات ووحدات كتاب المدرسة.</p></div>';
 h+='<p style="opacity:.75;margin:0 0 10px">محتوى كراسة التقييمات زي ما هو، '+A.length+' وحدة.</p>';
 A.forEach(function(un,i){
  h+='<div class="fdm-card"><h3>الوحدة '+esc(un.n!=null?un.n:i+1)+(un.title?': '+esc(un.title):'')+'</h3>';
  (un.blocks||[]).forEach(function(b,j){
   h+='<details style="margin:6px 0"><summary style="cursor:pointer">'+esc(b.h||('ورقة '+(j+1)))+'</summary><pre style="white-space:pre-wrap;font-family:inherit;margin:8px 0 0">'+esc(b.t||'')+'</pre></details>'});
  h+='</div>'});
 return h}
function renderGame(p,g,d){var words=(d.words||[]);if(words.length<4)return '<p>مفيش كلمات كفاية للعبة.</p>';
 var h='<h2 style="margin:6px 0 2px">'+G[g]+' — لعبة الكلمات</h2><div id="fdm-p123-game"><p style="opacity:.75">اختار المعنى الصح للكلمة.</p><div id="fdm-g-q" style="font-size:22px;margin:12px 0" dir="ltr"></div><div id="fdm-g-opts" style="display:grid;gap:8px"></div><p id="fdm-g-score" style="opacity:.75"></p></div>';
 setTimeout(function(){startGame(p,g,words)},60);return h}
function startGame(p,g,words){var box=p.querySelector('#fdm-g-q');if(!box)return;var score=0,n=0,cur=null;
 function next(){n++;var pool=words.slice();cur=pool[Math.floor(Math.random()*pool.length)];
  var opts=[cur];while(opts.length<4&&pool.length>1){var c=pool[Math.floor(Math.random()*pool.length)];if(opts.every(function(o){return o.ar!==c.ar}))opts.push(c)}
  opts.sort(function(){return Math.random()-.5});
  box.textContent=cur.en;
  var o=p.querySelector('#fdm-g-opts');o.innerHTML='';
  opts.forEach(function(w){var b=document.createElement('button');b.type='button';b.className='fdm-chip';b.style.padding='10px';b.textContent=w.ar;
   b.onclick=function(){if(w.ar===cur.ar){score++;b.style.background='#2e9e5b'}else{b.style.background='#b4392f'}
    p.querySelector('#fdm-g-score').textContent='صح '+score+' من '+n;setTimeout(next,700)};o.appendChild(b)});
  p.querySelector('#fdm-g-score').textContent='صح '+score+' من '+(n-1)}
 next()}
function render(p,g,sub,q){p.dataset.g=g;p.dataset.sub=sub||'';p.dataset.q=q||'';
 var u=q&&q.indexOf('u=')===0?Number(q.slice(2)):0;
 p.style.cssText='position:fixed;inset:0;z-index:60;overflow:auto;background:var(--fdm-bg,#f6f3ff);color:var(--fdm-ink,#241b3a);padding:78px 14px 96px;font-family:inherit';
 p.innerHTML='<div style="max-width:760px;margin:0 auto"><a class="fdm-chip" style="display:inline-flex;align-items:center;text-decoration:none" href="#/">‹ الرئيسية</a>'
  +'<a class="fdm-chip" style="display:inline-flex;align-items:center;text-decoration:none;margin-inline-start:8px" href="#/'+g+'">'+G[g]+'</a>'
  +tabs(g,sub||'')+'<div id="fdm-p123-body"><p>بيحمّل…</p></div></div>';
 var body=p.querySelector('#fdm-p123-body');
 load(g).then(function(d){
  if(sub==='words')body.innerHTML=renderWords(p,g,d,u);
  else if(sub==='assess')body.innerHTML=renderAssess(p,g,d);
  else if(sub==='games')body.innerHTML=renderGame(p,g,d);
  else body.innerHTML=renderMap(p,g,d);
  wireAudio(p);
 }).catch(function(){body.innerHTML='<p>مش قادر يحمّل بيانات الصف. اتأكد إنك على النت وجرب تاني.</p>'})}
function panel(){var r=route(),g=r[0],sub=r[1]||'',q=(location.hash.split('?')[1]||'');
 var old=document.getElementById('fdm-prim123-panel');
 if(!G[g]){if(old)old.remove();return}
 if(!old){old=document.createElement('div');old.id='fdm-prim123-panel';document.body.appendChild(old)}
 if(old.dataset.g===g&&old.dataset.sub===sub&&old.dataset.q===q)return;
 render(old,g,sub,q)}
function picker(){
 try{
  var anchors=[].slice.call(document.querySelectorAll('a,button')).filter(function(e){return (e.textContent||'').trim()==='رابعة ابتدائي'});
  anchors.forEach(function(a){var par=a.parentNode;if(!par||par.dataset.fdp123==='1')return;par.dataset.fdp123='1';
   var names={prim1:'أولى ابتدائي',prim2:'تانية ابتدائي',prim3:'تالتة ابتدائي'};
   Object.keys(names).forEach(function(g){
    var c=a.cloneNode(true);
    (function(){var done=false;var kids=[].slice.call(c.querySelectorAll('*'));
     kids.forEach(function(e){if(done)return;if(e.children.length===0&&(e.textContent||'').trim()==='رابعة ابتدائي'){e.textContent=names[g];done=true}});
     if(!done){for(var i=0;i<c.childNodes.length;i++){var nd=c.childNodes[i];if(nd.nodeType===3&&(nd.nodeValue||'').trim()){nd.nodeValue=names[g];done=true;break}}}
     if(!done)c.textContent=names[g];})();
    if(c.tagName==='A')c.setAttribute('href','#/'+g);else c.onclick=function(){location.hash='#/'+g};
    c.dataset.fdp123g=g;par.insertBefore(c,a)});
   var mark=function(){par.querySelectorAll('[data-fdp123g]').forEach(function(c){var on=(location.hash||'').replace(/^#\/?/,'').split('/')[0]===c.dataset.fdp123g;c.style.outline=on?'2px solid currentColor':'none'})};
   window.addEventListener('hashchange',mark);mark()});
 }catch(e){}}
function navClear(){try{
 var r=route(),g=r[0]||'';
 var bookish=/^(prep1|prep2|prep3|prim1|prim2|prim3)$/.test(g);
 document.body.classList.toggle('fdm-scrollnav',bookish);
 var subs=[].slice.call(document.querySelectorAll('.hub-subnav'));
 if(!bookish){document.body.classList.remove('fdm-secnav-on');var b0=document.getElementById('fdm-secnav-btn');if(b0)b0.style.display='none';subs.forEach(function(e){e.style.display=''});return}
 var open=false;try{open=localStorage.getItem('fdm-secnav-open')==='1'}catch(e){}
 document.body.classList.toggle('fdm-secnav-on',open);
 var b=document.getElementById('fdm-secnav-btn');
 if(!b){b=document.createElement('button');b.id='fdm-secnav-btn';b.type='button';
  b.onclick=function(){var on=document.body.classList.toggle('fdm-secnav-on');try{localStorage.setItem('fdm-secnav-open',on?'1':'0')}catch(e){};sync()};
  document.body.appendChild(b)}
 b.style.display='';
 function sync(){
  var on=document.body.classList.contains('fdm-secnav-on');
  b.textContent=on?'× إغلاق الأقسام':'☰ الأقسام';
  b.setAttribute('aria-expanded',on?'true':'false');
  [].slice.call(document.querySelectorAll('.hub-subnav')).forEach(function(e){
   e.style.display=on?'':'none';
   e.style.position=on?'static':'';
  });
 }
 sync();
}catch(e){}}
function darkFix(){try{
 if(!document.body.classList.contains('fd-dark')&&!document.documentElement.classList.contains('dark'))return;
 var nodes=document.querySelectorAll('#root *');
 for(var i=0;i<nodes.length;i++){var e=nodes[i];if(e.dataset.fddfx==='1')continue;
  var bg=getComputedStyle(e).backgroundColor;
  var cls=(e.className||'').toString();
  if(cls===''&&(bg==='rgb(255, 255, 255)'||/rgba\(255, 255, 255/.test(bg))){
   e.style.setProperty('background-color','#1b1430','important');
   e.style.setProperty('color','#f3eeff','important');
   e.dataset.fddfx='1';}
  var bt=getComputedStyle(e).borderTopColor, bw=parseFloat(getComputedStyle(e).borderTopWidth)||0;
  if(bw>0&&(bt==='rgb(255, 255, 255)'||/rgba\(255, 255, 255/.test(bt))){
   e.style.setProperty('border-color','#4b3a72','important');
   e.dataset.fddfx='1';}}
}catch(e){}}
function fdStats(){try{
 if(location.hash.indexOf('foundations')<0)return;
 var all=document.querySelectorAll('*'),chip=null,best=1e9,i;
 for(i=0;i<all.length;i++){var e=all[i];var tx=e.textContent||'';
  if(tx.indexOf('تقدمك:')>=0&&tx.length<best&&tx.length<90){chip=e;best=tx.length}}
 if(!chip)return;
 var o=window.__fdOpen;
 if(o&&window.__fdProgText){var want=window.__fdProgText();
  if(want&&chip.textContent!==want){var cn=chip.childNodes&&chip.childNodes[0];
   if(cn&&cn.nodeType===3){cn.nodeValue=want}else{chip.textContent=want}}}
 if(!o||!o.units)return;
 var host=chip.parentNode;if(!host)return;
 var d=host.querySelector('.fd-lvlstats');
 if(!d){d=document.createElement('span');d.className='fd-lvlstats';d.dir='rtl';
  d.style.cssText='padding:4px 10px;border-radius:999px;font-weight:800;font-size:12px;background:#e7f7ee;color:#12603a;border:2px solid #9ad9b4;white-space:nowrap';
  if(chip.nextSibling)host.insertBefore(d,chip.nextSibling);else host.appendChild(d)}
 var want2=o.units+' وحدات شغالة من '+o.unitsTotal;
 if(d.textContent!==want2)d.textContent=want2;
}catch(e){}}
function mapWire(){try{
 if(window.__fdMapWire)return;window.__fdMapWire=1;
 document.addEventListener('click',function(e){
  var n=e.target;var guard=0;
  while(n&&guard++<4){
   var t=(n.textContent||'').replace(/\s+/g,' ').trim();
   if(n.tagName==='BUTTON'&&/^خريطة A1[–-]C2$/.test(t)){e.preventDefault();e.stopPropagation();location.href='/foundation.html';return}
   if(n.tagName==='BUTTON'&&location.hash.indexOf('foundations')>=0){
    var dest=null;
    if(t==='ابدأ')dest='/foundation.html#lesson/1/1';
    else if(t==='تعلّم')dest='/foundation.html';
    else if(t==='تدرّب')dest='/practice.html';
    else if(t==='العب')dest='#/games';
    else if(t==='تابع')dest='#/me';
    if(dest){e.preventDefault();e.stopPropagation();if(dest.charAt(0)==='#'){location.hash=dest}else{location.href=dest}return}}
   n=n.parentNode}
 },true);
}catch(e){}}
function run(){homeCards();panel();picker();navClear();darkFix();mapWire()}
window.addEventListener('hashchange',function(){setTimeout(run,200)});setTimeout(run,600);setInterval(function(){darkFix();fdStats()},800);
var root=document.getElementById('root');
if(root&&window.MutationObserver){var t=0;new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,450)}).observe(root,{childList:true})}
}catch(e){}})();

/* mind maps for the five primary grades: same shape as the four that exist */
(function(){try{
if(!document.getElementById('fd-mm-css')){var st=document.createElement('style');st.id='fd-mm-css';
 st.textContent='#fd-mm-panel{background:#f6f3ff;color:#241b3a}'
 +'#fd-mm-panel .fd-mm-card{background:#fff;border:1px solid #ddd6f5;border-radius:16px;padding:12px}'
 +'#fd-mm-panel .fd-mm-w{background:#fff;border:1px solid #ddd6f5;border-radius:14px;padding:10px;text-align:center}'
 +'#fd-mm-panel{opacity:1!important;filter:none!important;isolation:isolate;mix-blend-mode:normal!important}'
 +'#fd-mm-panel *{mix-blend-mode:normal!important}'
;
 document.head.appendChild(st)}
var MG={prim1:'أولى ابتدائي',prim2:'تانية ابتدائي',prim3:'تالتة ابتدائي',prim4:'رابعة ابتدائي',prim5:'خامسة ابتدائي'};
function esc2(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function r2(){return (location.hash||'#/').replace(/^#\/?/,'').split('?')[0].split('/').filter(Boolean)}
var D={};
function data(g){if(D[g])return Promise.resolve(D[g]);D[g]=fetch('/mindmaps-'+g+'.json').then(function(r){return r.json()}).catch(function(){return null});return D[g]}
function panel(g,u){
 var el=document.getElementById('fd-mm-panel');
 if(!el){el=document.createElement('div');el.id='fd-mm-panel';document.body.appendChild(el)}
 el.dataset.g=g;el.dataset.u=u||'';
 el.style.cssText='position:fixed;inset:0;z-index:60;overflow:auto;padding:78px 14px 96px;font-family:inherit';
 el.innerHTML='<div style="max-width:760px;margin:0 auto"><a class="fdm-chip" style="display:inline-flex;text-decoration:none" href="#/mindmaps">‹ خرائط ذهنية</a>'
  +'<h2 style="margin:12px 0 6px">خريطة الوحدة — '+MG[g]+'</h2><div id="fd-mm-body"><p>بيحمّل…</p></div></div>';
 data(g).then(function(d){
  var body=el.querySelector('#fd-mm-body');if(!body)return;
  if(!d||!d.units){body.innerHTML='<p>مفيش بيانات للصف ده.</p>';return}
  var cur=d.units.filter(function(x){return String(x.n)===String(u)})[0]||d.units[0];
  var chips='<div class="fdm-chips" style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px">';
  d.units.forEach(function(x){chips+='<a class="fdm-chip'+(x.n===cur.n?' fdm-on':'')+'" style="display:inline-flex;text-decoration:none" href="#/mindmaps/'+g+'/'+x.n+'">'+(x.n?('وحدة '+x.n):'بدون وحدة')+'</a>'});
  chips+='</div>';
  var words=(cur.words||[]).map(function(w){
    return '<div class="fd-mm-w">'
     +(w.i?'<img src="/emoji/'+esc2(w.i)+'" alt="" loading="lazy" style="width:44px;height:44px;display:block;margin:0 auto 6px">':'')
     +'<b dir="ltr" style="display:block">'+esc2(w.en)+'</b><span style="font-size:13px;opacity:.85">'+esc2(w.ar)+'</span></div>'}).join('');
  body.innerHTML=chips+'<div class="fd-mm-card"><h3 style="margin:0 0 4px">'+(cur.n?('الوحدة '+cur.n):'بدون وحدة')+(cur.title?': '+esc2(cur.title):'')+'</h3>'
   +'<small style="opacity:.7"> · '+cur.words.length+' كلمة</small>'
   +'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin-top:10px">'+words+'</div></div>';
 })}
function chips(){
 var r=r2();if(r[0]!=='mindmaps')return;
 var nodes=[].slice.call(document.querySelectorAll('button,a')),tpl=null;
 for(var i=0;i<nodes.length;i++){var t=(nodes[i].textContent||'').replace(/\s+/g,' ').trim();
  if(/^(أولى|تانية|تالتة) إعدادي$|^ستة ابتدائي$/.test(t)){if(!tpl||t==='أولى إعدادي')tpl=nodes[i]}}
 if(!tpl)return;
 var row=tpl.parentNode;if(!row||row.dataset.fdmm==='1')return;
 row.dataset.fdmm='1';
 Object.keys(MG).reverse().forEach(function(g){
  var a=document.createElement(tpl.tagName.toLowerCase()==='a'?'a':'button');
  a.className=String(tpl.className||'').split(/\s+/).filter(function(c){return c&&!/(^|-)(on|active|sel|current|chosen)($|-)/.test(c)}).join(' ');
  a.setAttribute('style',String(tpl.getAttribute('style')||'').replace(/outline[^;]*;?/g,''));
  if(a.tagName==='A'){a.href='#/mindmaps/'+g}else{a.type='button';a.onclick=function(){location.hash='#/mindmaps/'+g}}
  a.textContent=MG[g];row.insertBefore(a,row.firstChild)});
}
function run(){var r=r2();
 if(r[0]==='mindmaps'&&MG[r[1]]){panel(r[1],r[2])}
 else{var el=document.getElementById('fd-mm-panel');if(el)el.remove()}
 chips()}
window.addEventListener('hashchange',function(){setTimeout(run,220);setTimeout(run,1200)});setTimeout(run,900);
setInterval(function(){try{run()}catch(e){}},1500);
}catch(e){}})();
