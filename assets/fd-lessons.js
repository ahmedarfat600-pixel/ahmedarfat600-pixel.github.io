/* fd-lessons.js - كتاب المعاصر: أسئلة الكتاب درس درس (additive screen) */
(function(){
  if(window.__fdLessons) return; window.__fdLessons=1;
  var NAMES={prep1:'أولى إعدادي',prep2:'تانية إعدادي',prep3:'تالتة إعدادي',prim4:'رابعة ابتدائي',prim5:'خامسة ابتدائي',prim6:'سادسة ابتدائي'};
  var AR=['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function ar(n){return String(n)}  /* ordinary digits on this screen: 5 and 0 must never be confusable */
  var cache={},idxCache=null,curCache={};
  function indexOf(g){
    if(!curCache[g]) curCache[g]=fetch('/curriculum/'+g+'.json',{cache:'force-cache'}).then(function(r){return r.json()}).catch(function(){return null});
    return curCache[g];
  }
  function unitCount(g){
    if(!idxCache){idxCache=fetch('/curriculum-index.json',{cache:'force-cache'}).then(function(r){return r.json()}).catch(function(){return {}})}
    return idxCache.then(function(ix){
      var v=ix&&ix[g]&&ix[g].units;
      if(!v) return 6;
      var n=Object.keys(v).filter(function(k){return /^[0-9]+$/.test(k)}).length;
      return n||6;
    });
  }
  var QFILE={prim4:'elmoasser-questions-prim4.json',prim5:'elmoasser-questions-prim5.json',prim6:'elmoasser-questions-p6.json',
              prep1:'elmoasser-questions-prep1.json',prep2:'elmoasser-questions-prep2.json',prep3:'elmoasser-questions-prep3.json'};
  function load(g){
    var f=QFILE[g]||('/elmoasser-questions-'+g+'.json');
    if(!cache[g]) cache[g]=fetch('/'+f,{cache:'force-cache'}).then(function(r){return r.json()}).catch(function(){return []});
    return cache[g];
  }
  /* lesson label as the book prints it: "3" or a pair "1-2". Junk (0, empty) becomes '' -> غير محدد */
  function pair(a,b){a=+a;b=+b;if(!(a>0))return '';if(!(b>0)||b===a)return String(a);return a+'-'+b}
  function normL(v){var m=/^([0-9]{1,2})\s*(?:[-&و+]|and)\s*([0-9]{1,2})$/i.exec(String(v).trim());return m?pair(m[1],m[2]):String(v).trim()}
  function lessonOf(r){
    var lf=(r&&r.l!==undefined&&r.l!==null)?String(r.l).trim():'';
    if(lf){
      var m1=lf.match(/^([0-9]{1,2})\s*(?:[-&و+]|and)\s*([0-9]{1,2})$/i);
      if(m1){var v1=pair(m1[1],m1[2]);if(v1)return v1}
      else if(/^[0-9]{1,2}$/.test(lf)&&+lf>0) return String(+lf);
    }
    var ln=(r&&r.ln!==undefined&&r.ln!==null)?String(r.ln).trim():'';
    /* some grades store a book PAGE in ln (values well above any lesson count);
       never let a page number pose as a lesson. */
    if(ln && /^[0-9]{1,3}$/.test(ln) && +ln>20) ln='';
    if(ln){
      var m2=ln.match(/^([0-9]{1,2})\s*(?:[-&و+]|and)\s*([0-9]{1,2})$/i);
      if(m2){var v=pair(m2[1],m2[2]);if(v)return v}
      else if(/^[0-9]{1,2}$/.test(ln)&&+ln>0) return String(+ln);
    }
    var s=String((r&&r.section)||'');
    var m3=s.match(/Lessons?\s+([0-9]{1,2})\s*(?:&|and|و|-|–)\s*([0-9]{1,2})/i);
    if(m3){var v3=pair(m3[1],m3[2]);if(v3)return v3}
    var m=s.match(/(?:^|[^A-Za-z])Lesson\s+([0-9]{1,2})(?![0-9])/i);
    if(m && +m[1]>0) return String(+m[1]);
    return '';
  }
  function lkey(l){var m=String(l).split('-');return (+m[0]||99)*10+(+(m[1]||0))}
  function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e}
  function close(){var p=document.getElementById('fd-lessons');if(p)p.remove();document.documentElement.classList.remove('fdl-open')}
  function open(g){
    close();
    var p=el('div');p.id='fd-lessons';p.dir='rtl';
    var top=el('div','fdl-top');
    var h=el('h2',null,'أسئلة كتاب المعاصر — '+NAMES[g]);
    var x=el('button','fdl-x','رجوع');x.onclick=function(){location.hash='#/'+g};
    top.appendChild(h);top.appendChild(x);p.appendChild(top);
    var note=el('div','fdl-meta','اختر الوحدة، بعدين الدرس، وهتلاقي أسئلة الكتاب بنفس ترتيبها.');
    p.appendChild(note);
    var unitsRow=el('div','fdl-row');p.appendChild(unitsRow);
    var lessRow=el('div','fdl-row');p.appendChild(lessRow);
    var list=el('div');p.appendChild(list);
    document.body.appendChild(p);
    document.documentElement.classList.add('fdl-open');
    p.scrollTop=0;
    load(g).then(function(rows){
      rows=rows||[];
      if(!rows.length){list.appendChild(el('div','fdl-empty','الأسئلة مش متاحة دلوقتي.'));return}
      unitCount(g).then(function(N){
      indexOf(g).then(function(IX){
      var units=[],hasUnknown=false,lessonsOf={};
      for(var i=1;i<=N;i++) units.push(i);
      if(IX&&IX.units){ Object.keys(IX.units).forEach(function(u){lessonsOf[u]=Object.keys(IX.units[u].lessons||{})}) }
      var hasReview=false;
      rows.forEach(function(r){var u=+r.u||0;if(!(u>=1&&u<=N)){ if(u>N) hasReview=true; else hasUnknown=true }});
      function inUnit(r){var u=+r.u||0;if(u>=1&&u<=N) return u;return (u>N)?'R':'?'}
      var curU=units.length?units[0]:'?',curL='all';
      function drawLessons(){
        lessRow.innerHTML='';
        var ls=[];
        if(curU!=='?' && lessonsOf[curU] && lessonsOf[curU].length){
          ls=lessonsOf[curU].map(function(x){var v=normL(x==='none'?'':x);return /^[0-9]{1,2}(-[0-9]{1,2})?$/.test(v)?v:''})
        }
        rows.forEach(function(r){if(inUnit(r)!==curU)return;var l=lessonOf(r);if(ls.indexOf(l)<0)ls.push(l)});
        ls.sort(function(a,b){return lkey(a)-lkey(b)});
        ls=ls.map(function(l){return l==='none'?'':l});
        ls=ls.filter(function(l,i){return ls.indexOf(l)===i});
        ls=ls.filter(function(l){return l}).concat(ls.indexOf('')>=0?['']:[]);
        var all=el('button','fdl-chip','كل دروس الوحدة');all.setAttribute('aria-pressed',curL==='all');
        all.onclick=function(){curL='all';drawLessons();drawList()};lessRow.appendChild(all);
        ls.forEach(function(l){
          var b=el('button','fdl-chip',l? 'درس '+(l.indexOf('-')>=0? '<span dir="ltr">'+ar(l)+'</span>' : ar(l)) : 'غير محدد');
          b.setAttribute('aria-pressed',curL===l);
          b.onclick=function(){curL=l;drawLessons();drawList()};lessRow.appendChild(b);
        });
      }
      function drawList(){
        list.innerHTML='';
        var pick=rows.filter(function(r){return inUnit(r)===curU && (curL==='all'||lessonOf(r)===curL)});
        var pg=pick.map(function(r){return String(r.sb||'').trim()}).filter(function(v){return v});
        var pgTxt=pg.length? ' · صفحات الكتاب <span dir="ltr">'+ar(pg[0])+(pg.length>1&&pg[pg.length-1]!==pg[0]?'–'+ar(pg[pg.length-1]):'')+'</span>' : '';
        var uLabel=(curU==='?')?'أسئلة بدون وحدة':(curU==='R'?'مراجعات وامتحانات':'الوحدة '+ar(curU));
        var meta=uLabel+' · '+ar(pick.length)+' سؤال'+pgTxt;
        list.appendChild(el('div','fdl-meta',meta));
        pick.forEach(function(r,i){
          var card=el('div','fdl-q');
          var head=el('div','fdl-qh');
          head.appendChild(el('span','fdl-n',ar(i+1)+'.'));
          var pgv=r.sb||((/^[0-9]{1,3}$/.test(String(r.ln||''))&&+r.ln>20)?r.ln:'');
          if(pgv){var sv=ar(String(pgv).replace(/\s+/g,''));head.appendChild(el('span','fdl-pg','صفحة '+(sv.indexOf('-')>=0?'<span dir="ltr">'+sv+'</span>':sv)))}
          card.appendChild(head);
          card.appendChild(el('p',null,String(r.q||'').replace(/</g,'&lt;')));
          var o=r.o||[];
          for(var k=0;k<o.length;k++) card.appendChild(el('div','fdl-o',String(o[k]).replace(/</g,'&lt;')));
          list.appendChild(card);
        });
        if(!pick.length) list.appendChild(el('div','fdl-empty','مفيش أسئلة في الدرس ده.'));
        var hasPage=rows.some(function(r){return r.sb});
        if(!hasPage) list.appendChild(el('div','fdl-note','أرقام صفحات الكتاب مش موجودة في ملف أسئلة الصف ده.'));
      }
      function addUnitChip(u,label){
        var b=el('button','fdl-chip',label);
        b.setAttribute('aria-pressed',u===curU);
        b.onclick=function(){curU=u;curL='all';
          [].forEach.call(unitsRow.children,function(c){c.setAttribute('aria-pressed',false)});
          b.setAttribute('aria-pressed',true);drawLessons();drawList()};
        unitsRow.appendChild(b);
      }
      units.forEach(function(u){addUnitChip(u,'الوحدة '+ar(u))});
      if(hasReview) addUnitChip('R','مراجعات وامتحانات');
      if(hasUnknown) addUnitChip('?','أسئلة بدون وحدة');
      drawLessons();drawList();
      });
      });
    });
  }
  function route(){
    var m=(location.hash||'').match(/^#\/(prep[123]|prim[456])\/lessons/);
    if(m){open(m[1]);return}
    close();
  }
  window.addEventListener('hashchange',route);
  document.addEventListener('DOMContentLoaded',route);
  route();
  /* chip on the grade pages */
  function chip(){
    var m=(location.hash||'').match(/^#\/(prep[123]|prim[456])\/?$/);
    var old=document.getElementById('fd-lessons-chip');
    if(!m){if(old)old.remove();return}
    if(old)return;
    var host=document.querySelector('#root .hub-h')||document.querySelector('#root h1')||document.querySelector('#root');
    if(!host)return;
    var a=document.createElement('a');
    a.id='fd-lessons-chip';a.href='#/'+m[1]+'/lessons';
    a.textContent='أسئلة الكتاب درس درس';
    a.style.cssText='display:inline-block;margin:10px 0;padding:11px 16px;border-radius:12px;background:#5b36c4;color:#fff;font-weight:800;text-decoration:none';
    host.parentNode.insertBefore(a,host.nextSibling);
  }
  window.addEventListener('hashchange',function(){setTimeout(chip,300)});
  setInterval(chip,1200);
})();
