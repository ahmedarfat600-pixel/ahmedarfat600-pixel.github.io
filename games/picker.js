/* shared grade -> unit -> lesson picker for the word games */
(function(){
var GN={prep1:'أولى إعدادي',prep2:'تانية إعدادي',prep3:'تالتة إعدادي',prim6:'سنة ستة ابتدائي'};
var MIN_LESSON=6,MIN_WORDS=15;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function btn(label,small){
  var b=el('button',null,label);b.type='button';
  b.style.cssText='min-height:44px;padding:6px 12px;border-radius:14px;border:2px solid #d9cdf5;background:#fff;font:inherit;font-weight:800;'+(small?'font-size:13px;':'font-size:15px;')+'color:#4b2e8f;cursor:pointer;text-align:right';
  return b;
}
function on(b){b.style.background='#7c5cd6';b.style.color='#fff';b.style.borderColor='#7c5cd6'}
function off(b){b.style.background='#fff';b.style.color='#4b2e8f';b.style.borderColor='#d9cdf5'}
function row(){var d=el('div');d.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-top:8px';return d}
function topUp(words,lessons,u,grade){
  var out=words.slice(),seen={};
  out.forEach(function(w){seen[w.en.toLowerCase()]=1});
  function add(list){list.forEach(function(w){if(out.length>=MIN_WORDS)return;var k=w.en.toLowerCase();if(seen[k])return;seen[k]=1;out.push(w)})}
  var sameUnit=[];lessons.forEach(function(l){if(String(l.u)!==String(u))return;sameUnit=sameUnit.concat(l.words)});
  add(sameUnit);
  if(out.length<MIN_WORDS){var all=[];lessons.forEach(function(l){all=all.concat(l.words)});add(all)}
  return out;
}
function unitWords(lessons,u){var out=[],seen={};lessons.forEach(function(l){if(String(l.u)!==String(u))return;l.words.forEach(function(w){var k=w.en.toLowerCase();if(seen[k])return;seen[k]=1;out.push(w)})});return out}
function label(l){
  if(!l.l||l.k==='unit')return 'وحدة '+l.u+(l.titleAr?(' · '+l.titleAr):(l.t?(' · '+l.t):''));
  var t=l.t?(' · '+(l.t.length>26?l.t.slice(0,26)+'…':l.t)):'';
  return 'وحدة '+l.u+' · درس '+l.l+t;
}
window.fgPick=function(host,data,onDone){
  host.textContent='';
  var grades=Object.keys(data).filter(function(g){return data[g]&&data[g].length});
  var grade=null,unit=null;
  var gRow=row(),uRow=row(),lRow=row();
  gRow.style.marginTop='4px';
  host.appendChild(el('div',null,'١) اختار صفك:')).style.cssText='font-weight:800;color:#6b5b8f;font-size:13px;margin-top:10px';
  host.appendChild(gRow);
  var uTitle=el('div',null,'٢) اختار الوحدة:'),lTitle=el('div',null,'٣) اختار الدرس:');
  [uTitle,uRow,lTitle,lRow].forEach(function(n){n.style.cssText='font-weight:800;color:#6b5b8f;font-size:13px;margin-top:10px';if(n===uRow||n===lRow)n.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-top:6px';n.hidden=true;host.appendChild(n)});
  function drawLessons(){
    lRow.textContent='';lTitle.hidden=false;lRow.hidden=false;
    var lessons=data[grade].filter(function(l){return String(l.u)===String(unit)}).slice().sort(function(a,b){
      var la=parseInt(a.l,10),lb=parseInt(b.l,10);
      if(isNaN(la))la=0;if(isNaN(lb))lb=0;
      if(la!==lb)return la-lb;
      return String(a.t||'').localeCompare(String(b.t||''),'ar');
    });
    var all=btn('كل دروس الوحدة',true);
    all.addEventListener('click',function(){
      var w=unitWords(data[grade],unit);
      onDone(topUp(w,data[grade],unit,grade),GN[grade]+' · وحدة '+unit);
    });
    lRow.appendChild(all);
    lessons.forEach(function(l){
      if(l.words.length<MIN_LESSON)return;
      var b=btn(label(l),true);
      b.addEventListener('click',function(){
        var own=l.words.slice(),words=topUp(own,data[grade],unit,grade);
        var lab=GN[grade]+' · '+label(l);
        if(words.length>own.length){
          var note=el('div',null,'الدرس ده قصير ('+own.length+' كلمة) — بنكمّل الكلمات من باقي دروس الوحدة عشان اللعبة تبقى '+words.length+' كلمة.');
          note.style.cssText='font-weight:800;color:#5b3bb8;font-size:13px;margin-top:8px;line-height:1.6';
          host.appendChild(note);
          setTimeout(function(){onDone(words,lab)},1200);
        }else onDone(words,lab);
      });
      lRow.appendChild(b);
    });
    if(lRow.children.length===1){
      var note=el('div',null,'دروس الوحدة دي مفيهاش كلمات كفاية لدرس لوحده ('+lessons.reduce(function(a,b){return a+b.words.length},0)+' كلمة في '+lessons.length+' دروس) — العب بالوحدة كلها.');
      note.style.cssText='font-weight:700;color:#6b5b8f;font-size:12px;margin-top:6px';
      lRow.appendChild(note);
    }
  }
  grades.forEach(function(g){
    var b=btn(GN[g]||g);
    b.addEventListener('click',function(){
      grade=g;unit=null;
      [].forEach.call(gRow.children,off);on(b);
      uRow.textContent='';uTitle.hidden=false;uRow.hidden=false;lRow.textContent='';lTitle.hidden=true;lRow.hidden=true;
      var units=[],seen={};
      data[g].forEach(function(l){if(!seen[l.u]){seen[l.u]=1;units.push(l.u)}});
      var all=btn('كل الصف',true);
      all.addEventListener('click',function(){
        var out=[],s2={};data[g].forEach(function(l){l.words.forEach(function(w){var k=w.en.toLowerCase();if(s2[k])return;s2[k]=1;out.push(w)})});
        onDone(topUp(out,data[g],'',g),GN[g]);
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
