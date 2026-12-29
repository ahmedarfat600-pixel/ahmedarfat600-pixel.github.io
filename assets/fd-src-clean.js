/* Faslna Clean v923 — hide/shorten excessive source text in UI (Ahmed's explicit exception).
   Keeps data internally; hides only small source-label elements, never lesson content. */
(function(){try{if(window.__FDC)return;window.__FDC=1;
var SRC=/^\s*(المصدر|مصدر|source)\s*[:：]/i;
var SRC_ONLY=/^\s*(المعاصر|Gem|كتاب المدرسة|التقييمات|من المعاصر|من Gem)\s*$/i;
function clean(root){
  (root||document).querySelectorAll('span,small,p,div,li').forEach(function(e){
    if(e.children.length>2)return;
    var t=(e.textContent||'').trim();
    if(!t||t.length>90)return;
    if(SRC.test(t)||(SRC_ONLY.test(t)&&/badge|chip|tag|src|source/i.test(e.className||''))){
      e.classList.add('fd-src-hidden');
    }
  });
}
function run(){clean(document)}
window.addEventListener('hashchange',function(){setTimeout(run,380)});
var root=document.getElementById('root');
if(root&&window.MutationObserver){var t=0;new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,450)}).observe(root,{childList:true,subtree:true})}
setTimeout(run,700);
}catch(e){}})();
