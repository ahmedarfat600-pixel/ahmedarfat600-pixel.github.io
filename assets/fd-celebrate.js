/* Faslna celebration v931 - a short confetti burst on a correct answer.
   Additive: it draws on its own canvas, blocks nothing, and needs no tap. */
(function(){
  if(window.__FDCeleb)return; window.__FDCeleb=1;
  var reduced=function(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
  var canvas=null,ctx=null,parts=[],raf=0,until=0;
  function ensure(){
    if(canvas)return true;
    canvas=document.createElement('canvas');canvas.id='fd-confetti';
    canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='position:fixed;inset-inline:0;top:0;width:100%;height:220px;pointer-events:none;z-index:2147483000;display:none';
    document.body.appendChild(canvas);ctx=canvas.getContext('2d');return !!ctx;
  }
  function size(){if(!canvas)return;var d=Math.min(window.devicePixelRatio||1,2);canvas.width=canvas.clientWidth*d;canvas.height=canvas.clientHeight*d;if(ctx)ctx.setTransform(d,0,0,d,0,0)}
  var COLORS=['#6a3fd1','#8b5cf6','#f59e0b','#1f7a3d','#e11d48','#0ea5e9','#facc15'];
  function burst(){
    if(reduced()){pulse();return}
    if(!ensure())return; canvas.style.display='block'; size();
    var w=canvas.clientWidth,h=canvas.clientHeight;
    var low=((navigator.hardwareConcurrency||4)<=4)||((navigator.deviceMemory||4)<=2);
    var n=low?60:110;
    parts=[];
    var balloons=1+((Math.random()*3)|0), stars=1+((Math.random()*3)|0);
    for(var b=0;b<balloons;b++){
      parts.push({k:'balloon',x:w*(0.12+Math.random()*0.76),y:h*(0.72+Math.random()*0.22),
        vx:(Math.random()-0.5)*0.7,vy:-1.1-Math.random()*0.9,g:-0.004,
        s:12+Math.random()*9,r:0,vr:0,c:COLORS[(Math.random()*COLORS.length)|0],life:0,sway:Math.random()*6.28})
    }
    for(var st=0;st<stars;st++){
      parts.push({k:'star',x:w*(0.1+Math.random()*0.8),y:h*0.1+Math.random()*30,
        vx:(Math.random()-0.5)*2.2,vy:0.6+Math.random()*1.1,g:0.02,
        s:8+Math.random()*6,r:Math.random()*6.28,vr:(Math.random()-0.5)*0.12,
        c:Math.random()<0.5?'#facc15':'#f59e0b',life:0})
    }
    for(var i=0;i<n;i++){
      parts.push({k:'conf',x:w*(0.15+Math.random()*0.7),y:h*0.12+Math.random()*20,
        vx:(Math.random()-0.5)*5.2,vy:-2.2-Math.random()*3.4,
        g:0.13+Math.random()*0.06,s:3+Math.random()*4,
        r:Math.random()*6.28,vr:(Math.random()-0.5)*0.35,
        c:COLORS[(Math.random()*COLORS.length)|0],life:0})
    }
    until=performance.now()+1300;
    if(!raf)raf=requestAnimationFrame(step);
  }
  function step(t){
    if(!ctx||!canvas){raf=0;return}
    var w=canvas.clientWidth,h=canvas.clientHeight;
    ctx.clearRect(0,0,w,h);
    var alive=0;
    for(var i=0;i<parts.length;i++){
      var p=parts[i];p.life++;
      if(p.k==='balloon'){
        p.sway+=0.05;p.x+=p.vx+Math.sin(p.sway)*0.5;p.y+=p.vy;p.vy+=p.g;
        if(p.y>-60&&p.life<150){alive++;
          ctx.save();ctx.globalAlpha=Math.max(0,1-p.life/150);
          ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1;
          ctx.beginPath();ctx.moveTo(p.x,p.y+p.s*0.9);ctx.lineTo(p.x+Math.sin(p.sway)*3,p.y+p.s*1.9);ctx.stroke();
          ctx.fillStyle=p.c;ctx.beginPath();ctx.ellipse(p.x,p.y,p.s*0.62,p.s*0.78,0,0,6.2832);ctx.fill();
          ctx.restore()}
        continue;
      }
      p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;p.vx*=0.995;p.r+=p.vr;
      if(p.y<h+20&&p.life<110){
        alive++;
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle=p.c;
        ctx.globalAlpha=Math.max(0,1-p.life/110);
        if(p.k==='star'){
          ctx.beginPath();
          for(var k=0;k<10;k++){var rr=k%2?p.s*0.45:p.s;var a=k*Math.PI/5;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}
          ctx.closePath();ctx.fill();
        }else{
          ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*0.62);
        }
        ctx.restore();
      }
    }
    if(alive&&t<until){raf=requestAnimationFrame(step)}
    else{raf=0;parts=[];ctx.clearRect(0,0,w,h);canvas.style.display='none'}
  }
  function pulse(){
    var d=document.createElement('div');d.className='fd-cheer';
    d.setAttribute('aria-hidden','true');d.textContent='✓';
    document.body.appendChild(d);
    setTimeout(function(){try{d.remove()}catch(e){}},900);
  }
  /* fire on a correct answer only: the learning engine reports every graded answer */
  function wrap(){
    if(!window.FDEngine||window.FDEngine.__celebWrapped)return false;
    var orig=window.FDEngine.recordAnswer;
    if(typeof orig!=='function')return false;
    window.FDEngine.recordAnswer=function(ok){try{if(ok===true)burst();else if(ok===false)ouch()}catch(e){}return orig.apply(this,arguments)};
    window.FDEngine.__celebWrapped=1;return true;
  }
  /* fallback: a correct option or verdict appearing in the page marks a correct answer */
  function watch(){
    var root=document.getElementById('root')||document.body;
    if(!window.MutationObserver||!root)return;
    new MutationObserver(function(muts){
      for(var i=0;i<muts.length;i++){
        var add=muts[i].addedNodes;
        for(var j=0;j<add.length;j++){
          var e=add[j];if(!e||e.nodeType!==1)continue;
          var cls=(typeof e.className==='string'?e.className:'')+'';
          if(/(^|\s)(ok|right|correct|good)(\s|$)/.test(cls)||e.getAttribute&&e.getAttribute('data-ok')==='1'){burst();return}
        }
      }
    }).observe(root,{childList:true,subtree:true});
  }
  var tries=0,iv=setInterval(function(){tries++;if(wrap()||tries>40)clearInterval(iv)},250);
  setTimeout(watch,1200);
  window.addEventListener('resize',size);

  /* wrong answer: the calm mirror - no burst, no stamp, never a score */
  var LINES=['قربت خالص، جرب تاني 💪','معلش، دي بتتحل بالتمرين 🙂','خد نفسك وفكر تاني 🤔','إحنا بنتعلم من الغلطة، كمّل 💡','حاول كمان مرة، أنت أقرب مما تتخيل ✨'];
  var lastKey=null,lastWrong=0;
  function keyOf(){try{var q=document.querySelector('.hub-qtitle,.hub-qline');return (q&&q.textContent||'').trim().slice(0,80)}catch(e){return ''}}
  function ouch(el){
    var k=keyOf(),now=Date.now();
    var second=(k&&k===lastKey&&now-lastWrong<45000);
    lastKey=k;lastWrong=now;
    var target=el||document.querySelector('.hub-opt[aria-pressed="true"],.hub-card,.hub-qline');
    if(target&&!reduced()){
      var card=target.closest?target.closest('.hub-card,.fcard,.hub-qline,.hub-qtitle')||target:target;
      card.classList.add('fd-shake');
      setTimeout(function(){try{card.classList.remove('fd-shake')}catch(e){}},520);
    }
    if(target&&target.classList){target.classList.add('fd-opt-bad');setTimeout(function(){try{target.classList.remove('fd-opt-bad')}catch(e){}},700)}
    if(second)return;   /* second miss on the same question: go straight to the answer */
    var d=document.createElement('div');d.className='fd-ouch';d.setAttribute('aria-hidden','true');
    d.innerHTML='<span class="fd-ouch-face">🤔</span><span class="fd-ouch-line"></span>';
    d.querySelector('.fd-ouch-line').textContent=LINES[(Math.random()*LINES.length)|0];
    document.body.appendChild(d);
    setTimeout(function(){try{d.remove()}catch(e){}},1100);
  }
  window.__fdOuch=ouch;
  window.__fdCelebrate=burst;
})();
