/* fd-found3.js - two small finish items for «تأسيس ٢».
   1. The home page gets its own «تأسيس ٢» card beside «أولى إعدادي», so a pupil who looks on
      the home page finds it instead of having to know it lives inside الأساسيات.
   2. On the map page (/foundation.html) the bottom bar lit «الرئيسية» while the pupil was on
      the map. It now lights «تأسيس», which is the tab that owns that page.
   Additive only: nothing is removed or renamed, and both changes are skipped on any other page.
   No MutationObserver - a short retry ladder that stops by itself, like the other fd layers. */
(function () {
  'use strict';
  if (window.__fdFound3) return;
  window.__fdFound3 = 1;

  function isMap() { return /\/foundation(\.html)?$/.test(location.pathname); }

  /* 2. the map page's bottom bar */
  function fixBar() {
    if (!isMap()) return true;
    var nav = document.querySelector('.fdm-bottomnav');
    if (!nav) return false;
    nav.querySelectorAll('a').forEach(function (a) {
      var on = a.dataset.k === 'found';
      a.classList.toggle('fdm-on', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    return true;
  }

  /* 1. the home page card, right after «أولى إعدادي» */
  function addTile() {
    if ((location.hash || '#/') !== '#/' && location.hash !== '') return true;
    if (document.getElementById('fd2-home-tile')) return true;
    var tiles = document.querySelector('.hub-tiles');
    if (!tiles) return false;
    var first = null;
    for (var i = 0; i < tiles.children.length; i++) {
      var c = tiles.children[i];
      if (c.getAttribute && c.getAttribute('href') === '#/prep1') { first = c; break; }
    }
    var a = document.createElement('a');
    a.id = 'fd2-home-tile';
    a.className = 'hub-tile hub-purple';
    a.href = '/foundation.html';
    a.innerHTML = '<strong>تأسيس ٢</strong><span>الخريطة القديمة: ٦ مستويات، ٨٦ وحدة و١٠٣٢ درس وبنك ٩٣٤٦ كلمة</span>';
    if (first && first.parentNode === tiles) first.insertAdjacentElement('afterend', a);
    else tiles.appendChild(a);
    return true;
  }

  function tick() { try { fixBar(); addTile(); } catch (e) {} }
  var n = 0;
  var iv = setInterval(function () { tick(); if (++n > 40) clearInterval(iv); }, 250);
  window.addEventListener('hashchange', function () { tick(); setTimeout(tick, 400); });
  document.addEventListener('DOMContentLoaded', tick);
})();
