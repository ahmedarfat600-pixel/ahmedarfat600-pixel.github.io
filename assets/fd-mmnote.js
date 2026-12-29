/* fd-mmnote: the book-section list on /mindmaps is an index of the book's own
   sections and how many questions the book has in each. It opens nothing, so it
   must not look like rows of buttons: plain text, with one line saying what it is. */
(function(){
  if(window.__fdMmNote) return; window.__fdMmNote=1;
  var CAP='أقسام كتاب المعاصر وعدد أسئلته في كل قسم — دي خريطة للكتاب، مش أزرار تتفتح';
  function apply(){
    var heads=document.querySelectorAll('h1,h2,h3,h4,h5,div,span,p,strong');
    for(var i=0;i<heads.length;i++){
      var h=heads[i];
      if(h.children.length) continue;
      var t=(h.textContent||'').trim();
      if(t!=='أقسام الكتاب في الوحدة') continue;
      var box=h.parentElement; if(!box) continue;
      var ul=box.querySelector('ul'); if(!ul) continue;
      if(ul.getAttribute('data-fdmm')==='1') continue;
      ul.setAttribute('data-fdmm','1');
      ul.style.listStyle='none'; ul.style.padding='0'; ul.style.margin='0';
      var lis=ul.querySelectorAll('li');
      for(var j=0;j<lis.length;j++){
        var li=lis[j];
        li.style.background='none'; li.style.border='0'; li.style.boxShadow='none';
        li.style.borderRadius='0'; li.style.padding='3px 0'; li.style.cursor='default';
        li.style.fontSize='13px'; li.style.opacity='0.92';
        li.style.display='flex'; li.style.alignItems='baseline'; li.style.gap='6px';
        var b=li.querySelector('b,strong');
        if(b){ b.style.fontWeight='600'; }
      }
      var cap=document.createElement('p');
      cap.className='fd-mmnote-cap';
      cap.setAttribute('dir','rtl');
      cap.textContent=CAP;
      cap.style.cssText='margin:2px 0 8px;font-size:12px;line-height:1.6;opacity:.75;font-weight:400';
      box.insertBefore(cap, ul);
    }
  }
  apply();
  setInterval(apply, 900);
})();
