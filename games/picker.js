/* shared grade -> unit -> lesson picker for the word games */
(function(){
var GN={prep1:'أولى إعدادي',prep2:'تانية إعدادي',prep3:'تالتة إعدادي',prim6:'سنة ستة ابتدائي',prim4:'رابعة ابتدائي',prim5:'خامسة ابتدائي',prim1:'أولى ابتدائي',prim2:'تانية ابتدائي',prim3:'تالتة ابتدائي',sec3:'ثالثة ثانوي'};
var MIN_WORDS=15;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function btn(label,small){
  var b=el('button',null,label);b.type='button';
  b.style.cssText='min-height:44px;padding:6px 12px;border-radius:14px;border:2px solid #d9cdf5;background:#fff;font:inherit;font-weight:800;'+(small?'font-size:13px;':'font-size:15px;')+'color:#4b2e8f;cursor:pointer;text-align:right';
  return b;
}
function on(b){b.style.background='#7c5cd6';b.style.color='#fff';b.style.borderColor='#7c5cd6'}
function off(b){b.style.background='#fff';b.style.color='#4b2e8f';b.style.borderColor='#d9cdf5'}
function row(){var d=el('div');d.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-top:8px';return d}
function grid(){var d=el('div');d.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px';return d}
function lessonBtn(main,sub){
  var b=el('button');b.type='button';
  b.style.cssText='min-height:52px;padding:7px 10px;border-radius:14px;border:2px solid #d9cdf5;background:#fff;font:inherit;color:#4b2e8f;cursor:pointer;text-align:right;display:flex;flex-direction:column;justify-content:center;gap:1px';
  var a=el('span',null,main);a.style.cssText='font-weight:800;font-size:14px;line-height:1.3';
  var s=el('span',null,sub);s.style.cssText='font-weight:700;font-size:11.5px;color:#6b5b8f;line-height:1.3';
  b.appendChild(a);b.appendChild(s);
  b.setAttribute('aria-label',main+' · '+sub);
  return b;
}
function valid(w){return !!(w&&w.en&&w.ar)}
function dedupe(list){
  var out=[],seen={};
  (list||[]).forEach(function(w){if(!valid(w))return;var k=String(w.en).toLowerCase();if(seen[k])return;seen[k]=1;out.push(w)});
  return out;
}
function unitWords(lessons,u){
  var all=[];
  lessons.forEach(function(l){if(String(l.u)!==String(u))return;all=all.concat(l.words||[])});
  return dedupe(all);
}
function topUp(own,lessons,u){
  var out=own.slice(),seen={};
  out.forEach(function(w){seen[String(w.en).toLowerCase()]=1});
  var fromUnit=0,fromGrade=0;
  function add(list,hit){
    list.forEach(function(w){
      if(out.length>=MIN_WORDS)return;
      if(!valid(w))return;
      var k=String(w.en).toLowerCase();
      if(seen[k])return;
      seen[k]=1;out.push(w);hit();
    });
  }
  var same=[];
  lessons.forEach(function(l){if(String(l.u)!==String(u))return;same=same.concat(l.words||[])});
  add(same,function(){fromUnit++});
  if(out.length<MIN_WORDS){
    var all=[];
    lessons.forEach(function(l){all=all.concat(l.words||[])});
    add(all,function(){fromGrade++});
  }
  return {words:out,added:fromUnit+fromGrade,fromGrade:fromGrade};
}
function noteText(own,added,fromGrade,total){
  if(typeof window.faslnaLessonNote==='function')return window.faslnaLessonNote(own,added,fromGrade,total);
  var ar=function(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]})};
  var src=fromGrade?(added>fromGrade?'من باقي الوحدة ومن وحدات تانية في نفس الصف':'من وحدات تانية في نفس الصف'):'من باقي الوحدة';
  return 'الدرس ده فيه '+ar(own)+' كلمة. كمّلنا '+src+' لحد '+ar(total)+'. كلمات الدرس بتيجي الأول.';
}
window.fgPick=function(host,data,onDone){
  host.textContent='';
  var grades=Object.keys(data).filter(function(g){return data[g]&&data[g].length});
  var grade=null,unit=null;
  var gRow=row(),uRow=row(),lRow=el('div');
  gRow.style.marginTop='4px';
  host.appendChild(el('div',null,'١) اختار صفك:')).style.cssText='font-weight:800;color:#6b5b8f;font-size:13px;margin-top:10px';
  host.appendChild(gRow);
  var uTitle=el('div',null,'٢) اختار الوحدة:'),lTitle=el('div',null,'٣) اختار الدرس:');
  uTitle.style.cssText='font-weight:800;color:#6b5b8f;font-size:13px;margin-top:10px';
  lTitle.style.cssText='font-weight:800;color:#6b5b8f;font-size:13px;margin-top:10px';
  uTitle.hidden=true;lTitle.hidden=true;
  host.appendChild(uTitle);host.appendChild(uRow);host.appendChild(lTitle);host.appendChild(lRow);
  function play(words,lab){
    var r=topUp(words,data[grade],unit);
    if(r.words.length>words.length){
      var note=el('div',null,noteText(words.length,r.added,r.fromGrade,r.words.length));
      note.style.cssText='font-weight:800;color:#5b3bb8;font-size:13px;margin-top:8px;line-height:1.6';
      host.appendChild(note);
      setTimeout(function(){onDone(r.words,lab)},1500);
    }else onDone(r.words,lab);
  }
  function drawLessons(){
    lRow.textContent='';lTitle.hidden=false;lRow.hidden=false;
    var lessons=data[grade].filter(function(l){return String(l.u)===String(unit)});
    var groups={},order=[];
    lessons.forEach(function(l){
      var key=String(l.l||'');
      if(!key)return;
      if(!groups[key]){groups[key]=[];order.push(key)}
      groups[key].push(l);
    });
    order.sort(function(a,b){
      var na=parseInt(a,10),nb=parseInt(b,10);
      if(isNaN(na)&&isNaN(nb))return a<b?-1:a>b?1:0;
      if(isNaN(na))return 1;
      if(isNaN(nb))return -1;
      return na-nb;
    });
    var whole=unitWords(lessons,unit);
    if(!order.length){
      var only=btn('كل كلمات الوحدة ('+whole.length+' كلمة)',true);
      only.addEventListener('click',function(){play(whole,GN[grade]+' · وحدة '+unit)});
      lRow.appendChild(only);
      return;
    }
    var all=btn('كل دروس الوحدة',true);
    all.addEventListener('click',function(){play(whole,GN[grade]+' · وحدة '+unit)});
    lRow.appendChild(all);
    var g=grid();
    order.forEach(function(key){
      var parts=groups[key];
      var list=[];
      parts.forEach(function(e){list=list.concat(e.words||[])});
      var ws=dedupe(list);
      if(!ws.length)return;
      var num=parseInt(key,10);
      var name=isNaN(num)?(/story/i.test(key)?'القصة':'ملحق الكتاب'):'درس '+key;
      var b=lessonBtn(name,ws.length+' كلمة');
      b.addEventListener('click',function(){
        play(ws,GN[grade]+' · وحدة '+unit+' · '+name);
      });
      g.appendChild(b);
    });
    lRow.appendChild(g);
  }
  grades.forEach(function(gname){
    var b=btn(GN[gname]||gname);
    b.addEventListener('click',function(){
      grade=gname;unit=null;
      [].forEach.call(gRow.children,off);on(b);
      uRow.textContent='';uTitle.hidden=false;uRow.hidden=false;lRow.textContent='';lTitle.hidden=true;lRow.hidden=true;
      var units=[],seen={};
      data[gname].forEach(function(l){if(!seen[l.u]){seen[l.u]=1;units.push(l.u)}});
      var all=btn('كل الصف',true);
      all.addEventListener('click',function(){
        var out=[],s2={};
        data[gname].forEach(function(l){(l.words||[]).forEach(function(w){if(!valid(w))return;var k=String(w.en).toLowerCase();if(s2[k])return;s2[k]=1;out.push(w)})});
        play(out,GN[gname]);
      });
      uRow.appendChild(all);
      units.forEach(function(u){
        var ub=btn('وحدة '+u,true);
        ub.addEventListener('click',function(){unit=u;[].forEach.call(uRow.children,off);on(ub);drawLessons()});
        uRow.appendChild(ub);
      });
    });
    gRow.appendChild(b);
  });
};
})();
