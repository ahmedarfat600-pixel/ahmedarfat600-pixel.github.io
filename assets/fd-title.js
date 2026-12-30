(function(){'use strict';
var SCENE='<svg class="fd-scene" viewBox="0 0 800 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
+'<defs><radialGradient id="fdSun" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff7cc"/><stop offset="55%" stop-color="#fcd34d"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>'
+'<linearGradient id="fdHill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c3aed" stop-opacity=".55"/><stop offset="1" stop-color="#2a1660" stop-opacity=".9"/></linearGradient>'
+'<linearGradient id="fdHill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#db2777" stop-opacity=".45"/><stop offset="1" stop-color="#4c1d95" stop-opacity=".95"/></linearGradient></defs>'
+'<circle cx="660" cy="70" r="120" fill="url(#fdSun)"/><circle cx="660" cy="70" r="42" fill="#fde68a"/>'
+'<g fill="#ffffff" opacity=".85"><ellipse cx="120" cy="62" rx="58" ry="17"/><ellipse cx="160" cy="50" rx="42" ry="15"/><ellipse cx="430" cy="44" rx="48" ry="14"/></g>'
+'<g fill="#fff"><path d="M90 120l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/><path d="M720 160l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="M250 88l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></g>'
+'<path d="M0 250 Q200 180 420 238 T800 225 V340 H0Z" fill="url(#fdHill1)"/>'
+'<path d="M0 292 Q260 232 520 282 T800 272 V340 H0Z" fill="url(#fdHill2)"/>'
+'<g font-family="Arial Black,Arial" font-weight="900"><text x="58" y="72" font-size="42" fill="#fcd34d" transform="rotate(-10 58 72)">A</text>'
+'<text x="714" y="60" font-size="38" fill="#f9a8d4" transform="rotate(9 714 60)">B</text>'
+'<text x="596" y="86" font-size="24" fill="#ffffff" opacity=".9">C</text></g></svg>';
function route(){return (location.hash||'#/').replace(/^#/,'')}
function isHomeGames(){var r=route();return r==='/'||r===''||r.indexOf('/games')===0}
function hero(){
  var root=document.getElementById('root');if(!root)return;
  var old=document.querySelector('.fd-title-hero');
  if(!isHomeGames()){if(old)old.remove();return}
  if(old){if(root.firstElementChild!==old)root.insertBefore(old,root.firstElementChild);return}
  var h=document.createElement('section');h.className='fd-hero fd-title-hero';h.setAttribute('aria-label','ملعب الإنجليزي');
  h.innerHTML=SCENE+'<div class="fd-lockup"><img src="/assets/fd-icon.svg" alt="فصلنا" width="52" height="52"><span class="fd-brand">فصلنا</span></div>'
    +'<h1>ملعب الإنجليزي</h1>';
  root.insertBefore(h,root.firstChild);
}
function heroSub(){
  /* Ahmed asked for the one short line directly under the hero title to go.
     Scoped: only the hero's own immediate next sibling, once. */
  var h=document.querySelector('.fd-hero');if(!h)return;
  var n=h.nextElementSibling;
  if(!n)return;
  if(!/^(P|SMALL|SPAN|DIV)$/.test(n.tagName))return;
  if(n.querySelector('button,a,input'))return;
  var t=(n.textContent||'').trim();
  if(!t||t.length>160)return;
  n.classList.add('fd-hero-sub');
}

function dropPlainTitle(){
  /* the hero carries the title now, so the plain heading and its one-line description under it go -
     only on the two pages that carry the hero, and only that heading plus its own paragraph */
  if(!document.querySelector('.fd-title-hero'))return;
  var root=document.getElementById('root');if(!root)return;
  var heads=root.querySelectorAll('h1,h2');
  for(var i=0;i<heads.length;i++){
    var el=heads[i];
    if(el.closest('.fd-title-hero'))continue;
    var t=(el.textContent||'').trim();
    if(t!=='ملعب الإنجليزي'&&t!=='ملعب الانجليزي')continue;
    var n=el.nextElementSibling;
    el.classList.add('fd-title-dupe');
    /* Ahmed: the description sentence is the only place the home says what the platform is,
       so it stays, under the banner rather than inside it. */
    if(n&&/^(P|SMALL|DIV|SPAN)$/.test(n.tagName)&&!n.querySelector('button,a,input')&&(n.textContent||'').trim().length<220){
      n.classList.add('fd-hero-desc');
    }
  }
}
var t;function run(){clearTimeout(t);t=setTimeout(function(){hero();heroSub();dropPlainTitle()},120)}
addEventListener('hashchange',run);
var root=document.getElementById('root');
if(root&&window.MutationObserver)new MutationObserver(run).observe(root,{childList:true,subtree:true});
run();
})();
