/* fd-grade.js - a game opens on the grade and lesson it was launched for.
   The picker works in three steps: a grade chip, then a unit, then a lesson. Choosing the grade
   alone does not commit - the game keeps its previous lesson until a lesson is chosen, which is
   why a link that only set the grade looked broken. This walks the same three steps a pupil
   would, through the game's own picker: nothing in the game's code is rewritten, and a game
   opened without ?g= behaves exactly as it does today. */
(function () {
  'use strict';
  if (window.__fdGrade) return;
  window.__fdGrade = 1;
  var m = /[?&]g=([a-z0-9]+)/i.exec(location.search || '');
  if (!m) return;                       // no grade asked for: nothing happens at all
  var want = m[1].toLowerCase();
  var NAMES = {prim1:'أولى ابتدائي',prim2:'تانية ابتدائي',prim3:'تالتة ابتدائي',prim4:'رابعة ابتدائي',prim5:'خامسة ابتدائي',prim6:'سنة ستة ابتدائي',prep1:'أولى إعدادي',prep2:'تانية إعدادي',prep3:'تالتة إعدادي',sec3:'ثالثة ثانوي'};
  var label = NAMES[want];
  if (!label) return;
  var step = 0, tries = 0;

  function chipByText(t) {
    var chips = document.querySelectorAll('.chip,button');
    for (var i = 0; i < chips.length; i++) {
      if ((chips[i].textContent || '').replace(/\s+/g, ' ').trim() === t) return chips[i];
    }
    return null;
  }
  function openPanel() {
    var line = document.querySelector('.pickline');
    if (!line) return false;
    var opener = line.querySelector('button,a');
    if (!opener) return false;
    opener.click();
    return true;
  }
  function clean() {
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
  }
  function run() {
    if (step === 0) {                       // open the picker
      if (!document.querySelector('.chip')) { openPanel(); return false; }
      step = 1; return false;
    }
    if (step === 1) {                       // the grade
      var g = chipByText(label);
      if (!g) { openPanel(); return false; }
      g.click();
      step = 2; return false;
    }
    if (step === 2) {                       // the unit: «كل الصف» where the picker offers it
      var alls = [].slice.call(document.querySelectorAll('.chip,button')).filter(function (b) {
        return (b.textContent || '').replace(/\s+/g, ' ').trim() === 'كل الصف';
      });
      if (alls.length) { alls[0].click(); step = 3; return false; }
      var unit = chipByText('وحدة ١') || chipByText('وحدة 1');
      if (!unit) return false;
      unit.click();
      step = 3; return false;
    }
    if (step === 3) {                       // the lesson: the picker's own «كل الصف» if present
      var all2 = [].slice.call(document.querySelectorAll('.chip,button')).filter(function (b) {
        return (b.textContent || '').replace(/\s+/g, ' ').trim() === 'كل الصف';
      });
      if (all2.length > 1) { all2[all2.length - 1].click(); step = 4; return false; }
      var btns = document.querySelectorAll('button');
      for (var i = 0; i < btns.length; i++) {
        var t = (btns[i].textContent || '').replace(/\s+/g, ' ').trim();
        if (/^درس\s/.test(t)) { btns[i].click(); step = 4; return false; }
      }
      return false;
    }
    if (step === 4) {                       // close the panel behind us
      var cancel = chipByText('إلغاء');
      if (cancel) { cancel.click(); }
      step = 5;
      return false;
    }
    return true;                            // done
  }
  var iv = setInterval(function () {
    var done = false;
    try { done = run(); } catch (e) {}
    if (done || ++tries > 40) { clearInterval(iv); clean(); }
  }, 300);
})();
