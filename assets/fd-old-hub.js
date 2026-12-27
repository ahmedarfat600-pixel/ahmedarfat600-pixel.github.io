/* fd-old-hub.js — the foundation hub that the old build had is still shipped
   inside the app and still works; what changed is the way in. The تأسيس tab and
   #/foundations now land on the A1–C2 map, and fd-foundations-entry.js redirects
   the hub route to that map, so the hub has no door.

   This puts the door back: one card on the map page that opens the hub.
   Additive: it adds one block to the map page; it changes no existing element,
   no data, and no other screen. */
(function () {
  'use strict';
  if (window.__fdOldHub) return;
  window.__fdOldHub = 1;


  /* ---------- 1. the door, on the map page ---------- */
  function buildDoor() {
    var card = document.createElement('div');
    card.className = 'lead';
    card.id = 'fdOldHubCard';
    card.dir = 'rtl';

    var h = document.createElement('div');
    h.style.cssText = 'font-weight:800;font-size:16.5px;margin-bottom:2px';
    h.textContent = 'أقسام التأسيس الكاملة';
    card.appendChild(h);

    var p = document.createElement('div');
    p.className = 'small';
    p.textContent = 'كل أقسام التأسيس اللي كانت في النسخة القديمة موجودة وشغالة: الحروف، الأصوات والنطق، الحضانة، الأغاني، المحادثات، تدريب المستويات، In Use وShadowing. الخريطة فوق للمستويات، والأقسام دي جنبها.';
    card.appendChild(p);

    var cta = document.createElement('a');
    cta.href = '/index.html#/foundations?full=1';
    cta.textContent = 'افتح أقسام التأسيس';
    cta.style.cssText = 'display:block;margin:12px 0 0;padding:12px 14px;border-radius:14px;text-align:center;' +
      'text-decoration:none;font-weight:800;color:#fff;background:linear-gradient(135deg,var(--acc2),var(--acc));' +
      'box-shadow:0 4px 14px rgba(124,92,214,.35)';
    card.appendChild(cta);


    return card;
  }

  function placeDoor() {
    if (document.getElementById('fdOldHubCard')) return true;
    var app = document.getElementById('app');
    if (!app) return false;
    var chips = app.querySelector('.lvrow');
    if (!chips) return false;
    app.insertBefore(buildDoor(), chips);
    return true;
  }

  /* ---------- 2. opening the hub, and a section inside it ---------- */
  function openTab() {
    var h = location.hash || '';
    if (!/^#\/foundations\?/.test(h)) return;
    if (!/[?&]full(=|&|$)/.test(h)) return;
    var g = /[?&]go=([a-z0-9]+)/i.exec(h);
    if (!g) return;
    var tries = 0;
    (function fire() {
      tries++;
      try { window.dispatchEvent(new CustomEvent('fd-go', { detail: g[1] })); } catch (e) {}
      if (tries < 25) setTimeout(fire, 400);
    })();
  }

  function boot() {
    var isMap = /foundation(\.html)?\/?$/.test(location.pathname);
    if (isMap) {
      var n = 0;
      (function tick() {
        if (placeDoor() || n++ > 60) return;
        setTimeout(tick, 250);
      })();
      return;
    }
    openTab();
    addEventListener('hashchange', openTab);
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot);
  else boot();
})();
