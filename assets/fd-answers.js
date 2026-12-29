/* fd-answers: one short line at the top of the Unit 4 exercise area saying the
   book prints the questions without answers, so a student does not think the
   app is broken when nothing gets checked. It sits under the Unit 4 heading in
   the book section and nowhere else; nothing else on the page changes. */
(function(){
  if(window.__fdAnswers) return; window.__fdAnswers=1;
  var LINE='الكتاب بيطبع الأسئلة من غير إجابات، والتطبيق مابيخترعش إجابة — اكتب إجابتك في كراستك.';
  function apply(){
    var hs=document.querySelectorAll('#fd-book-native h3');
    for(var i=0;i<hs.length;i++){
      var h=hs[i];
      if((h.textContent||'').indexOf('٤')<0) continue;
      if((h.textContent||'').indexOf('كتاب المعاصر')<0) continue;
      var n=h.nextElementSibling;
      if(n&&n.className==='fd-answers-line') continue;
      var p=document.createElement('p');
      p.className='fd-answers-line';
      p.setAttribute('dir','rtl');
      p.textContent=LINE;
      p.style.cssText='margin:2px 0 10px;font-size:12.5px;line-height:1.7;opacity:.8;font-weight:500';
      h.parentNode.insertBefore(p,h.nextSibling);
      return;
    }
  }
  apply();
  setInterval(apply,900);
})();
