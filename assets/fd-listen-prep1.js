/* Faslna — أولى إعدادي: أسئلة الاستماع اللي مالها إجابة من الكتاب
   بتفضل ظاهرة، وعليها ملاحظة واضحة، وبدون تصحيح.
   إضافة فقط — مفيش أي حاجة بتتشال. */
(function () {
  var NOTE = 'سؤال سماعي — الصوت مش متاح لسه';
  function isListen(item) {
    var b = item.querySelector('.q bdi');
    var t = b ? b.textContent : item.textContent;
    return /^\s*Listen\b/i.test(t);
  }
  function ungraded(item) {
    var badge = item.querySelector('.badge');
    return !!badge && /مش\s*متصحح/.test(badge.textContent);
  }
  function paint() {
    var items = document.querySelectorAll('#out .item');
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.getAttribute('data-fd-listen') === '1') continue;
      if (!isListen(it)) continue;
      if (!ungraded(it)) continue;
      it.setAttribute('data-fd-listen', '1');
      var note = document.createElement('div');
      note.className = 'fd-listen-note';
      note.textContent = NOTE;
      note.style.cssText = 'margin:6px 0 0;padding:6px 10px;border-radius:8px;' +
        'background:#fff4e0;color:#7a4b00;border:1px solid #f0c987;' +
        'font-size:13px;font-weight:600;text-align:right;direction:rtl';
      var q = it.querySelector('.q');
      if (q && q.parentNode) q.parentNode.insertBefore(note, q.nextSibling);
      else it.appendChild(note);
    }
  }
  function boot() {
    paint();
    var out = document.getElementById('out');
    if (out && window.MutationObserver) {
      new MutationObserver(function () { paint(); }).observe(out, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
