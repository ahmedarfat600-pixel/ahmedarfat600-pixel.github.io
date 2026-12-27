/* fd-answers: one short line at the top of the Unit 4 exercise area saying the
   book prints the questions without answers, so a student does not think the
   app is broken when nothing gets checked. Nothing else on the page changes. */
(function(){
  if(window.__fdAnswers) return; window.__fdAnswers=1;
  var LINE='الكتاب بيطبع الأسئلة من غير إجابات، والتطبيق مابيخترعش إجابة — اكتب إجابتك في كراستك.';
  function pageOf(el){
    var t=(el.textContent||'').replace(/\s+/g,' ');
    var m=t.match(/صفحة\s*(\d{2,3})/);
    return m?parseInt(m[1],10):null;
  }
  function apply(){
    var qs=document.querySelectorAll('.hub-q');
    var seen={};
    for(var i=0;i<qs.length;i++){
      var q=qs[i];
      var n=pageOf(q);
      if(n===null||n<156||n>196) continue;
      var box=q.parentElement;
      if(!box||box.getAttribute('data-fdans')==='1') continue;
      box.setAttribute('data-fdans','1');
      var p=document.createElement('p');
      p.className='fd-answers-line';
      p.setAttribute('dir','rtl');
      p.textContent=LINE;
      p.style.cssText='margin:6px 0 10px;font-size:12.5px;line-height:1.7;opacity:.8;font-weight:500';
      box.insertBefore(p,box.firstChild);
    }
  }
  apply();
  setInterval(apply,900);
})();
