/* faslna — أسئلة كتاب الوزارة والتقييمات والمعاصر لأولى/تانية/تالتة ابتدائي.
   Additive layer: reads /prim123-<grade>.json and renders it inside the grade page.
   Touches no existing file except its own <script>/<link> lines in index.html. */
(function () {
  'use strict';
  var GRADES = { prim1: 'أولى ابتدائي', prim2: 'تانية ابتدائي', prim3: 'تالتة ابتدائي' };
  var DATA = {}, STATE = {}, mounted = null, route = '';

  function curRoute() {
    var h = (location.hash || '').replace(/^#/, '');
    var m = h.match(/^\/(prim[123])(\/|$)/);
    return m ? m[1] : '';
  }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function load(g, cb) {
    if (DATA[g]) return cb(DATA[g]);
    /* the data URL carries its own version: a browser that opened the grade before its file
       existed cached the app's HTML fallback for this path under force-cache, and kept serving
       it as a 200 afterwards, so the grade looked empty for good. A new URL is never poisoned. */
    fetch('/prim123-' + g + '.json?v=2', { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j) DATA[g] = j; cb(j); })
      .catch(function () { cb(null); });
  }
  function countItems(d) {
    var n = 0, q = 0;
    (d.units || []).forEach(function (u) {
      (u.ex || []).forEach(function (e) {
        n++;
        (e.items || []).forEach(function (it) { if (it.k !== 'practice') q++; });
      });
    });
    return { ex: n, q: q };
  }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/[’']/g, "'").replace(/[.!?؟]+$/g, '').replace(/\s+/g, ' ').trim(); }

  function itemNode(it, i, h) {
    if (h) it._h = h;
    var box = el('div', 'p123-it');
    var head = el('div', 'p123-ithead');
    head.appendChild(el('span', 'p123-n', String(i + 1)));
    if (it.t && it.t !== (it._h || '')) {
      var q = el('bdi', 'p123-q');
      q.setAttribute('dir', 'ltr');
      q.textContent = it.t;
      head.appendChild(q);
    }
    box.appendChild(head);

    function done(msg, ok) {
      var fb = el('div', 'p123-fb' + (ok === true ? ' ok' : ok === false ? ' no' : ''), msg);
      box.appendChild(fb);
    }
    if (it.k === 'mcq' || it.k === 'pick' || it.k === 'tf') {
      var opts = it.k === 'tf' ? ['✓', '✗'] : (it.o || []);
      var row = el('div', 'p123-opts');
      row.setAttribute('dir', it.k === 'tf' ? 'ltr' : 'ltr');
      opts.forEach(function (o, j) {
        var b = el('button', 'p123-opt', o);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (row.dataset.done) return;
          row.dataset.done = '1';
          [].forEach.call(row.children, function (c, k) {
            c.disabled = true;
            if (k === it.a) c.classList.add('is-right');
            else if (k === j) c.classList.add('is-wrong');
          });
          done(j === it.a ? 'صح ✔' : 'الإجابة الصح: ' + (opts[it.a] != null ? opts[it.a] : ''), j === it.a);
        });
        row.appendChild(b);
      });
      box.appendChild(row);
      return box;
    }
    if (it.k === 'order') {
      var words = String(it.t || '').replace(/^\s*\d+\s*[.)]\s*/, '').split(/\s+-\s+/).filter(function (w) { return w.trim(); });
      var pool = words.map(function (w, j) { return { w: w, j: j }; });
      // deterministic shuffle so the same item looks the same on every visit
      var seed = 0; for (var ci = 0; ci < (it.t || '').length; ci++) seed = (seed * 31 + it.t.charCodeAt(ci)) % 9973;
      for (var si = pool.length - 1; si > 0; si--) { seed = (seed * 1103515245 + 12345) % 2147483648; var sj = seed % (si + 1); var tp = pool[si]; pool[si] = pool[sj]; pool[sj] = tp; }
      var build = el('div', 'p123-build'); build.setAttribute('dir', 'ltr');
      var bank = el('div', 'p123-bank'); bank.setAttribute('dir', 'ltr');
      var picked = [];
      function paint() {
        build.textContent = '';
        if (!picked.length) build.appendChild(el('span', 'p123-ph', 'اضغط الكلمات بالترتيب'));
        picked.forEach(function (w) { build.appendChild(el('span', 'p123-chip p123-chip-in', w)); });
        [].forEach.call(bank.children, function (c) { c.disabled = picked.indexOf(c.textContent) >= 0 && c.dataset.used === '1'; });
      }
      pool.forEach(function (o) {
        var b = el('button', 'p123-chip', o.w); b.type = 'button';
        b.addEventListener('click', function () {
          if (build.dataset.done) return;
          picked.push(o.w); b.dataset.used = '1'; b.disabled = true; paint();
        });
        bank.appendChild(b);
      });
      var bar = el('div', 'p123-write');
      var chk2 = el('button', 'p123-btn', 'تحقق'); chk2.type = 'button';
      var clr = el('button', 'p123-btn p123-reveal', 'مسح'); clr.type = 'button';
      clr.addEventListener('click', function () {
        if (build.dataset.done) return;
        picked = []; [].forEach.call(bank.children, function (c) { c.disabled = false; c.dataset.used = ''; }); paint();
      });
      chk2.addEventListener('click', function () {
        if (!picked.length || build.dataset.done) return;
        build.dataset.done = '1';
        var ok = norm(picked.join(' ')) === norm(it.a);
        chk2.disabled = true; clr.disabled = true;
        done(ok ? 'صح ✔' : 'الجملة الصح: ' + it.a, ok);
      });
      paint();
      box.appendChild(build); box.appendChild(bank);
      bar.appendChild(chk2); bar.appendChild(clr);
      box.appendChild(bar);
      return box;
    }
    if (it.k === 'write') {
      var wrap = el('div', 'p123-write');
      var inp = el('input', 'p123-inp');
      inp.type = 'text';
      inp.setAttribute('dir', 'ltr');
      inp.setAttribute('autocomplete', 'off');
      inp.setAttribute('inputmode', 'text');
      var chk = el('button', 'p123-btn', 'تحقق');
      chk.type = 'button';
      chk.addEventListener('click', function () {
        if (!inp.value.trim()) return;
        var ok = norm(inp.value) === norm(it.a);
        inp.disabled = true; chk.disabled = true;
        inp.classList.add(ok ? 'is-right' : 'is-wrong');
        done(ok ? 'صح ✔' : 'الإجابة: ' + it.a, ok);
      });
      wrap.appendChild(inp); wrap.appendChild(chk);
      box.appendChild(wrap);
      return box;
    }
    // find / listen / practice: no gradable answer, reveal the book's answer
    var b2 = el('button', 'p123-btn p123-reveal', it.k === 'practice' ? 'إيه المطلوب؟' : 'شوف الإجابة');
    b2.type = 'button';
    b2.addEventListener('click', function () {
      b2.disabled = true;
      var txt = it.a || (it.k === 'practice'
        ? 'تمرين كتابة أو ترديد على الورق في الكتاب — مفيش إجابة مطبوعة.'
        : 'الكتاب مش مطبوع فيه إجابة للسؤال ده.');
      done(txt, null);
    });
    box.appendChild(b2);
    return box;
  }

  function exNode(e, g) {
    var card = el('div', 'p123-ex');
    var h = el('div', 'p123-exh');
    var t = el('bdi', 'p123-h');
    t.setAttribute('dir', 'ltr');
    t.textContent = e.h || '';
    h.appendChild(t);
    if (e.bp) {
      var pg = el('span', 'p123-pg', 'صفحة ' + e.bp);
      h.appendChild(pg);
    }
    card.appendChild(h);
    if (e.pg) {
      var ib = el('button', 'p123-imgbtn');
      ib.type = 'button';
      var im = el('img', 'p123-thumb');
      im.loading = 'lazy';
      im.alt = 'صفحة ' + (e.bp || e.pg) + ' من الكتاب';
      im.src = '/prim123-img/' + g + '/' + (e.src || 'sb') + '/' + String(e.pg).padStart(3, '0') + '.jpg';
      /* the book pictures are still arriving; until one is in place the sheet button hides
         itself instead of leaving a broken box on the card */
      im.addEventListener('error', function () { if (ib.parentNode) ib.parentNode.removeChild(ib); });
      ib.appendChild(im);
      ib.appendChild(el('span', 'p123-imglbl', 'ورقة الكتاب'));
      ib.addEventListener('click', function () { overlay(im.src); });
      card.appendChild(ib);
    }
    var list = el('div', 'p123-items');
    (e.items || []).forEach(function (it, i) { list.appendChild(itemNode(it, i, e.h)); });
    card.appendChild(list);
    return card;
  }

  function overlay(src) {
    var ov = el('div', 'p123-ov');
    var img = el('img', 'p123-ovimg');
    img.src = src;
    ov.appendChild(img);
    ov.addEventListener('click', function () { ov.remove(); });
    document.body.appendChild(ov);
  }

  function render(g) {
    var host = document.querySelector('.hub-subnav');
    if (!host) return false;
    var page = host.parentElement;
    if (!page) return false;
    var existing = page.querySelector('#p123');
    if (existing) existing.remove();

    var d = DATA[g];
    var sec = el('section', 'p123');
    sec.id = 'p123';
    sec.setAttribute('dir', 'rtl');
    var head = el('div', 'p123-head');
    head.appendChild(el('h2', 'p123-title', 'أسئلة الكتاب والتقييمات'));
    var c = countItems(d);
    head.appendChild(el('p', 'p123-sub', 'أسئلة الكتاب زي ما هي مطبوعة، بنفس ترتيب الدروس وصفحة الكتاب، وإجاباتها. ' +
      c.ex + ' تمرين · ' + c.q + ' سؤال.'));
    sec.appendChild(head);

    var st = STATE[g] || (STATE[g] = { src: (d.sources && d.sources[0] && d.sources[0].id) || 'sb', u: 1 });
    // source chips
    var sc = el('div', 'p123-chips');
    (d.sources || []).forEach(function (s) {
      var has = (d.units || []).some(function (u) { return (u.ex || []).some(function (e) { return e.src === s.id; }); });
      if (!has) return;
      var b = el('button', 'p123-chip' + (st.src === s.id ? ' is-on' : ''), s.name);
      b.type = 'button';
      b.addEventListener('click', function () { st.src = s.id; render(g); });
      sc.appendChild(b);
    });
    sec.appendChild(sc);
    // unit chips
    var uc = el('div', 'p123-chips');
    (d.units || []).forEach(function (u) {
      var has = (u.ex || []).some(function (e) { return e.src === st.src; });
      if (!has) return;
      var b = el('button', 'p123-chip p123-u' + (st.u === u.u ? ' is-on' : ''), String(u.u));
      b.type = 'button';
      b.title = u.title || '';
      b.addEventListener('click', function () { st.u = u.u; render(g); });
      uc.appendChild(b);
    });
    sec.appendChild(uc);

    var unit = (d.units || []).filter(function (u) { return u.u === st.u; })[0];
    if (unit) {
      if (unit.title) sec.appendChild(el('h3', 'p123-unittitle', unit.u + ' · ' + unit.title));
      var lastLesson = null;
      (unit.ex || []).forEach(function (e) {
        if (e.src !== st.src) return;
        if (e.lesson && e.lesson !== lastLesson) {
          lastLesson = e.lesson;
          sec.appendChild(el('h4', 'p123-lesson', (e.l ? 'درس ' + e.l + ' · ' : '') + e.lesson));
        }
        sec.appendChild(exNode(e, g));
      });
    }
    page.insertBefore(sec, page.querySelector('.hub-credit') || null);
    return true;
  }

  function tick() {
    var g = curRoute();
    if (!g) { if (mounted) { mounted.remove(); mounted = null; } route = ''; return; }
    if (route !== g) { route = g; STATE[g] = null; }
    load(g, function (d) {
      if (!d) return;
      if (!STATE[g]) STATE[g] = { src: (d.sources && d.sources[0] && d.sources[0].id) || 'sb', u: 1 };
      render(g);
    });
  }

  function boot() {
    tick();
    var mo = new MutationObserver(function () {
      if (curRoute() && !document.querySelector('#p123')) tick();
    });
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('hashchange', function () { route = ''; setTimeout(tick, 60); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
