/* Faslna — picture credits, one small line at the foot of the page.
   The illustrations are CC BY-NC-SA 4.0 and the photographs carry their own licences, so the
   platform must name its sources and stay free. Additive: appends one footer, changes nothing. */
(function () {
  'use strict';
  if (window.__FDCREDITS) return; window.__FDCREDITS = 1;
  function draw() {
    if (document.getElementById('fd-credits')) return;
    var d = document.createElement('div');
    d.id = 'fd-credits';
    d.style.cssText = 'margin:26px 12px 84px;padding-top:12px;border-top:1px solid rgba(128,128,128,.25);' +
      'font-size:11px;line-height:1.8;opacity:.72;text-align:center;direction:rtl';
    d.textContent = 'صور الكلمات: ويكيميديا كومنز، بتراخيصها ومؤلفيها كما هي مسجلة مع كل صورة. ' +
      'الرسوم التوضيحية: Sergio Palao / ARASAAC — Government of Aragon، بترخيص CC BY-NC-SA 4.0. ' +
      'المنصة مجانية، والترخيص ده مش بيسمح باستخدام تجاري.';
    document.body.appendChild(d);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', draw); else draw();
  setTimeout(draw, 1500);
})();
