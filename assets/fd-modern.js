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
 var pts=0,streak=0;try{var d=JSON.parse(localStorage.getItem('fd-daily')||'{}');streak=d.streak||0;var p=JSON.parse(localStorage.getItem('fd-points')||localStorage.getItem('fd-score')||'0');pts=typeof p==='number'?p:(p.points||p.total||0)}catch(e){}
 var level=Math.floor(pts/500)+1,pct=Math.min(100,Math.round((pts%500)/5));
 var c=el('section','fdm-card fdm-profile','<h3>تقدمك</h3><div class="fdm-stats"><div class="fdm-stat"><b>'+pts+'</b><span>نقطة</span></div><div class="fdm-stat"><b>'+streak+'</b><span>يوم متتالي</span></div><div class="fdm-stat"><b>'+level+'</b><span>المستوى</span></div></div><div class="fdm-progress" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+pct+'%"></i></div><p style="margin-top:8px">فاضل '+(500-(pts%500))+' نقطة للمستوى اللي جاي.</p>');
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
