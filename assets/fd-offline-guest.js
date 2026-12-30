/* fd-offline-guest.js - a pupil opening the app with no network and no session
   must still reach the content. When the device is offline and there is no stored
   session, this drives the app's own guest path (the «تسجيل كزائر» button) exactly
   as a person would, then stops. With a network, or with a stored session, it does
   nothing at all - the sign-in screen stays the gate there.
   Bounded on purpose: a fixed ladder of checks, no DOM observer, no endless interval. */
(function () {
  'use strict';
  if (window.__fdOfflineGuest) return;
  window.__fdOfflineGuest = 1;
  function hasSession() { try { return !!localStorage.getItem('loc:session'); } catch (e) { return false; } }
  function vis(el) { return el && el.offsetParent !== null; }
  function setVal(el, v) {
    try {
      var d = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      d.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (e) {}
  }
  function exact(t) {
    return [].slice.call(document.querySelectorAll('button,a,label,div[role=button]'))
      .filter(function (e) { return vis(e) && (e.textContent || '').trim() === t && !/جوجل/.test(e.textContent || ''); })[0];
  }
  var n = 0, done = false;
  function step() {
    if (done) return;
    if (navigator.onLine !== false) { done = true; return; }
    if (n++ > 70) { done = true; return; }
    var txt = document.body ? document.body.innerText : '';
    /* finish only when real content is on screen - a session key, or a blank
       frame between renders, is not proof the pupil is past the gate. */
    if (document.querySelector('.hub-tile, .hub-q, .hub-chip, nav a')) { done = true; return; }
    var ins = [].slice.call(document.querySelectorAll('input')).filter(vis);
    ins.forEach(function (i) {
      if ((i.type || 'text') !== 'text') return;
      if ((i.value || '').trim().split(/\s+/).length < 2) setVal(i, 'زائر تلميذ');
    });
    var b = exact('تسجيل كزائر');
    if (b) { b.click(); return; }
    /* the app's last step asks for a grade; use the one this device already had,
       otherwise leave the choice to the pupil - never invent a grade. */
    var g = lastGrade();
    if (g) {
      var LAB = { prim1: 'أولى ابتدائي', prim2: 'تانية ابتدائي', prim3: 'تالتة ابتدائي', prim4: 'رابعة ابتدائي', prim5: 'خامسة ابتدائي', prim6: 'ستة ابتدائي', prep1: 'أولى إعدادي', prep2: 'تانية إعدادي', prep3: 'تالتة إعدادي' };
      var chip = exact(LAB[g]);
      if (chip) { chip.click(); return; }
    }
    var go = exact('أؤكد اسمي وأبدأ') || exact('كمّل كزائر') || exact('ابدأ') || exact('يلا بينا') || exact('تم');
    if (!go) {
      go = [].slice.call(document.querySelectorAll('button')).filter(function (b) {
        return vis(b) && /^(أؤكد|أكد|ابدأ|كمّل|يلا)/.test((b.textContent || '').trim());
      })[0];
    }
    if (go) { go.click(); return; }
  }
  /* remember the grade this device already used, so a returning pupil is never
     asked again offline. Written once, read before the guest flow needs it. */
  function rememberGrade() {
    try {
      var s = JSON.parse(localStorage.getItem('loc:session') || 'null');
      if (!s || !s.uid) return;
      var pr = JSON.parse(localStorage.getItem('loc:profiles/' + s.uid) || 'null');
      if (pr && pr.grade) localStorage.setItem('fd:lastGrade', pr.grade);
    } catch (e) {}
  }
  function lastGrade() { try { return localStorage.getItem('fd:lastGrade') || null; } catch (e) { return null; } }
  function ladder() { step(); if (!done && n <= 70) setTimeout(ladder, 700); }
  function boot() { rememberGrade(); setTimeout(ladder, 400); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
