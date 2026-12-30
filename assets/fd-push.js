/* fd-push.js — notifications for فصلنا.
   Server: faslna-push Worker (Cloudflare free plan) + Web Push (VAPID).
   Rules: never ask on first paint, never block a page, never throw into the app. */
(function () {
  'use strict';
  var W = 'https://faslna-push.ahmedarfat600.workers.dev';
  var K = { id: 'fdp-id', asked: 'fdp-asked', cfg: 'fdp-cfg', ann: 'fdp-ann', state: 'fdp-state' };

  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  function deviceId() {
    var dev = ls('fd-device', null);
    if (dev && dev.id) return String(dev.id);
    var id = ls(K.id, null);
    if (!id) { id = 'p-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); lset(K.id, id); }
    return id;
  }

  function grade() {
    var g = raw('fd-student-grade') || raw('fdt-grade');
    if (g) return g.replace(/"/g, '');
    try {
      var s = ls('loc:session', null);
      if (s && s.uid) {
        var p = ls('loc:profiles/' + s.uid, null);
        if (p && p.grade) return p.grade;
      }
    } catch (e) {}
    return null;
  }

  function hour() {
    var r = ls('fd-remind', null);
    if (r && r.time && /^\d{1,2}:/.test(r.time)) return parseInt(r.time, 10) || 18;
    return 18;
  }

  function tz() { return -new Date().getTimezoneOffset(); }

  function todayLocal() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function stats() {
    var s = ls('fd-eng-stats-v1', null) || {};
    var days = s.days || {};
    var keys = Object.keys(days).sort();
    var t = todayLocal();
    var d = days[t] || {};
    var did = (d.a || 0) > 0 || (d.r || 0) > 0 || (d.g || 0) > 0;
    return { lastActive: keys.length ? keys[keys.length - 1] : null, doneToday: did ? t : null, answered: d.a || 0 };
  }

  function api(path, body, method) {
    return fetch(W + path, {
      method: method || (body ? 'POST' : 'GET'),
      headers: { 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    }).then(function (r) { return r.json(); });
  }

  var cfgCache = ls(K.cfg, null);
  function config() {
    if (cfgCache && cfgCache.vapid) return Promise.resolve(cfgCache);
    return api('/api/config').then(function (c) { if (c && c.vapid) { cfgCache = c; lset(K.cfg, c); } return c; });
  }

  function keyBytes(b64) {
    var s = (b64 || '').replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function supported() {
    return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window);
  }

  function status() {
    if (!supported()) return 'unsupported';
    if (Notification.permission === 'denied') return 'blocked';
    if (Notification.permission === 'default') return 'ask';
    return ls(K.state, null) && ls(K.state, null).sub ? 'on' : 'granted';
  }

  function subscribe() {
    return config().then(function (cfg) {
      if (!cfg || !cfg.vapid) throw new Error('no config');
      return navigator.serviceWorker.ready.then(function (reg) {
        return reg.pushManager.getSubscription().then(function (existing) {
          if (existing) return existing;
          return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(cfg.vapid) });
        });
      }).then(function (sub) {
        var j = sub.toJSON ? sub.toJSON() : { endpoint: sub.endpoint, keys: { p256dh: '', auth: '' } };
        return api('/api/sub', {
          id: deviceId(), endpoint: j.endpoint, keys: j.keys, grade: grade(), tz: tz(), hour: hour(),
        }).then(function () { lset(K.state, { sub: 1, at: Date.now() }); return true; });
      });
    }).catch(function () { return false; });
  }

  function sync() {
    if (!supported() || Notification.permission !== 'granted') return Promise.resolve();
    var st = stats();
    return api('/api/state', {
      id: deviceId(), grade: grade(), tz: tz(), hour: hour(),
      last_active: st.lastActive, done_today: st.doneToday, perm: 'granted',
    }).catch(function () {});
  }

  function on() { return supported() && Notification.permission === 'granted'; }

  /* ---------- small UI ---------- */

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  function card(route) {
    var c = el('div', 'fdp-card');
    var head = el('div', 'fdp-head');
    head.appendChild(el('strong', null, 'إشعارات المنصة'));
    var st = status();
    var badge = el('span', 'fdp-badge ' + (st === 'on' || st === 'granted' ? 'fdp-on' : st === 'blocked' ? 'fdp-off' : 'fdp-idle'),
      st === 'on' || st === 'granted' ? 'شغالة' : st === 'blocked' ? 'مقفولة' : st === 'unsupported' ? 'مش مدعومة' : 'مقفولة');
    head.appendChild(badge);
    c.appendChild(head);

    if (st === 'unsupported') {
      c.appendChild(el('p', 'fdp-note', 'المتصفح ده مش بيدعم إشعارات الويب. جرّب كروم على أندرويد أو ضيف الموقع للشاشة الرئيسية على الآيفون.'));
      return c;
    }
    if (st === 'blocked') {
      c.appendChild(el('p', 'fdp-note', 'الإشعارات مقفولة من إعدادات المتصفح. افتح إعدادات الموقع في المتصفح وفعّل الإشعارات، وبعدها ارجع هنا.'));
      return c;
    }
    if (st === 'on' || st === 'granted') {
      c.appendChild(el('p', 'fdp-note', 'المنصة هتبعتلك مراجعة في وقتك، وتنبيه قبل الامتحان، وإعلان لما يتضاف حاجة جديدة.'));
      var off = el('button', 'fdp-btn fdp-ghost', 'اقفل الإشعارات');
      off.addEventListener('click', function () {
        try {
          navigator.serviceWorker.ready.then(function (reg) {
            return reg.pushManager.getSubscription().then(function (s) {
              if (s) s.unsubscribe();
              return api('/api/unsub', { id: deviceId() });
            });
          }).then(function () { lset(K.state, { sub: 0, at: Date.now() }); render(); });
        } catch (e) {}
      });
      c.appendChild(off);
      return c;
    }
    c.appendChild(el('p', 'fdp-note', 'فعّل الإشعارات مرة واحدة، والمنصة هتفكرك لوحدها: مراجعة في الوقت اللي تختاره، وتنبيه قبل الامتحان، وإعلان لما يتضاف حاجة جديدة.'));
    var b = el('button', 'fdp-btn', 'فعّل الإشعارات');
    b.addEventListener('click', function () {
      b.disabled = true;
      b.textContent = 'بنفعّل...';
      Promise.resolve().then(function () {
        if (Notification.permission === 'granted') return true;
        return Notification.requestPermission().then(function (p) { return p === 'granted'; });
      }).then(function (ok) {
        if (!ok) { lset(K.asked, { at: Date.now(), result: 'no' }); render(); return; }
        return subscribe().then(function (done) { render(); if (done) sync(); });
      }).catch(function () { render(); });
    });
    c.appendChild(b);
    return c;
  }

  /* ---------- announcements from the server ---------- */

  function relTime(ms) {
    var d = Math.max(0, Date.now() - ms);
    var m = Math.floor(d / 60000);
    if (m < 1) return 'الآن';
    if (m < 60) return 'منذ ' + m + ' دقيقة';
    var h = Math.floor(m / 60);
    if (h < 24) return 'منذ ' + h + ' ساعة';
    var dd = Math.floor(h / 24);
    return dd === 1 ? 'منذ يوم' : 'منذ ' + dd + ' أيام';
  }

  function newsBlock(items) {
    var wrap = el('div', 'fdp-news');
    if (!items.length) { wrap.appendChild(el('p', 'fdp-note', 'مفيش إعلانات جديدة.')); return wrap; }
    items.slice(0, 12).forEach(function (a) {
      var row = el('div', 'fdp-item');
      row.appendChild(el('span', 'fdp-text', a.text));
      row.appendChild(el('span', 'fdp-time', relTime(a.at)));
      wrap.appendChild(row);
    });
    return wrap;
  }

  function renderNews() {
    var host = document.querySelector('.fcard');
    if (!host) return;
    var old = document.getElementById('fdp-news-host');
    if (old) old.remove();
    var box = el('section', 'fdp-card fdp-news-card');
    box.id = 'fdp-news-host';
    var head = el('div', 'fdp-head');
    head.appendChild(el('strong', null, 'إعلانات المنصة'));
    box.appendChild(head);
    var cached = ls(K.ann, null);
    if (cached && cached.items) box.appendChild(newsBlock(cached.items));
    else { var ph = el('div', 'fdp-news'); ph.appendChild(el('p', 'fdp-note', 'بنحمّل الإعلانات...')); box.appendChild(ph); }
    var anchor = host.querySelector('nav.hub-nav');
    if (anchor && anchor.nextSibling) host.insertBefore(box, anchor.nextSibling);
    else host.insertBefore(box, host.firstChild);
    api('/api/ann?grade=' + encodeURIComponent(grade() || '')).then(function (r) {
      if (r && r.items) {
        lset(K.ann, { at: Date.now(), items: r.items });
        var fresh = box.querySelector('.fdp-news');
        if (fresh) fresh.replaceWith(newsBlock(r.items));
      }
    }).catch(function () {});
  }

  /* ---------- gentle one-time ask ---------- */

  function maybeAsk() {
    if (!supported() || Notification.permission !== 'default') return;
    var asked = ls(K.asked, null);
    if (asked) return;
    lset(K.asked, { at: Date.now(), result: 'shown' });
    if (ls(K.state, null) && ls(K.state, null).sub) return;
    var bar = el('div', 'fdp-bar');
    bar.appendChild(el('span', null, 'نفعّل الإشعارات؟ هنبعتلك مراجعة وإعلانات مهمة بس.'));
    var yes = el('button', 'fdp-btn', 'فعّل');
    var no = el('button', 'fdp-btn fdp-ghost', 'مش دلوقتي');
    yes.addEventListener('click', function () {
      lset(K.asked, { at: Date.now(), result: 'asked' });
      Notification.requestPermission().then(function (p) {
        bar.remove();
        if (p === 'granted') subscribe().then(sync);
      }).catch(function () { bar.remove(); });
    });
    no.addEventListener('click', function () { lset(K.asked, { at: Date.now(), result: 'later' }); bar.remove(); });
    bar.appendChild(yes); bar.appendChild(no);
    document.body.appendChild(bar);
  }

  /* ---------- routing ---------- */

  function route() {
    var h = location.hash || '#/';
    return h.replace(/^#/, '');
  }

  var lastRoute = null;
  function render() {
    var r = route();
    lastRoute = r;
    var stale = document.querySelectorAll('#fdp-remind-host');
    for (var i = 0; i < stale.length; i++) stale[i].remove();
    if (r.indexOf('/remind') === 0) {
      var host = document.querySelector('.fcard');
      if (host) {
        var box = card(r);
        box.id = 'fdp-remind-host';
        var anchor = host.querySelector('nav.hub-nav');
        if (anchor && anchor.nextSibling) host.insertBefore(box, anchor.nextSibling);
        else host.insertBefore(box, host.firstChild);
      }
    }
    if (r.indexOf('/news') === 0) renderNews();
    else { var n = document.getElementById('fdp-news-host'); if (n) n.remove(); }
  }

  var pending = null;
  function schedule() {
    clearTimeout(pending);
    pending = setTimeout(function () { try { render(); } catch (e) {} }, 700);
  }

  function boot() {
    try {
      window.addEventListener('hashchange', schedule);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) { schedule(); sync(); } });
      schedule();
      setTimeout(function () { try { sync(); } catch (e) {} }, 3000);
      setInterval(function () { if (!document.hidden) { try { sync(); } catch (e) {} } }, 20 * 60000);
      setTimeout(maybeAsk, 45000);
      if (on()) subscribe().then(sync);
      window.fdp = { status: status, subscribe: subscribe, sync: sync, device: deviceId, grade: grade };
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
