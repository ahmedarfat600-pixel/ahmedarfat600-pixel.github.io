/* fd-words-full.js — the #/<grade>/words route shows the bundle's own word set, which for some
   grades is a fraction of the book file and for others holds words the file does not have.
   This adds a second, complete list underneath: the file's rows UNION the rows the route is
   already showing, deduplicated on the headword, with unit chips that filter that union.
   Nothing the route already shows stops showing; nothing in the file is left out. */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function stripPos(w) { return String(w || '').replace(/\s*\([^)]*\)\s*$/, '').trim(); }
  function key(w) { return stripPos(w).toLowerCase(); }
  var FILES = {
    prim1: '/words-prim1.json', prim2: '/words-prim2.json', prim3: '/words-prim3.json',
    prim4: '/words-prim4.json', prim5: '/words-prim5.json', prim6: '/words-prim6.json',
    prep1: '/words-prep1.json', prep2: '/words-prep2.json', prep3: '/words-prep3.json',
    sec3: '/elmoasser-words-sec3.json?v=7'
  };
  function say(t) {
    try { if (window.fdSay && window.fdSay(t)) return; } catch (e) {}
    try { var u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
  }
  function styles() {
    if (document.getElementById('fdwf-css')) return;
    var st = document.createElement('style'); st.id = 'fdwf-css';
    st.textContent = '#fd-words-full{padding:6px 10px 90px}'
      + '#fd-words-full .fdwf-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}'
      + '#fd-words-full .fdwf-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;'
      + 'min-height:86px;padding:10px 8px;border-radius:16px;border:1px solid var(--fd-line-soft,rgba(108,75,216,.18));'
      + 'background:var(--fd-card,#fff);box-shadow:0 3px 0 rgba(108,75,216,.10);font:inherit;cursor:pointer}'
      + '#fd-words-full .fdwf-card b{font-size:15px;line-height:1.25;color:var(--fd-purple-d,#4B2E9B);word-break:break-word}'
      + '#fd-words-full .fdwf-card span{font-size:13px;line-height:1.3;color:var(--fd-mut,#6b6480);text-align:center}';
    document.head.appendChild(st);
  }
  var CACHE = {}, BUILT = {};
  function route() { var m = /^#\/(prim[1-6]|prep[1-3]|sec3)\/words\/?$/.exec(location.hash || ''); return m ? m[1] : null; }
  function rowsOf(d) {
    var rows = Array.isArray(d) ? d : (d && (d.words || d.rows)) || [];
    return rows.map(function (r) {
      return { w: r.en || r.word || '', ar: r.ar || r.meaning || '', u: String(r.u || r.unit || '') };
    }).filter(function (r) { return r.w; });
  }
  function harvest() {
    var out = [], seen = {};
    Array.prototype.slice.call(document.querySelectorAll('.hub-card')).forEach(function (c) {
      var t = (c.innerText || '').trim().split('\n').filter(Boolean);
      if (!t.length) return;
      var w = t[0], k = key(w);
      if (!k || seen[k]) return;
      seen[k] = 1; out.push({ w: w, ar: t[1] || '', u: '' });
    });
    return out;
  }
  function build(grade) {
    var host = document.getElementById('fd-words-full');
    if (!host) { host = document.createElement('section'); host.id = 'fd-words-full'; }
    styles();
    var body = document.getElementById('root') || document.body;
    body.appendChild(host);
    var fileRows = CACHE[grade] || [];
    var all = [], seen = {};
    fileRows.concat(harvest()).forEach(function (r) {
      var k = key(r.w); if (!k || seen[k]) return;
      seen[k] = 1; all.push(r);
    });
    var units = [];
    all.forEach(function (r) { if (r.u && units.indexOf(r.u) < 0) units.push(r.u); });
    units.sort();
    host.innerHTML = '';
    var h = document.createElement('div'); h.className = 'hub-h';
    h.dir = 'auto'; h.textContent = 'كل كلمات الصف — ';
    var hn = document.createElement('span');
    hn.style.fontFamily = '"Cairo", "Cairo Variable", system-ui, sans-serif';
    hn.textContent = ar(all.length);
    h.appendChild(hn);
    h.appendChild(document.createTextNode(' كلمة'));
    host.appendChild(h);
    var note = document.createElement('div'); note.className = 'fpara'; note.dir = 'auto';
    note.textContent = 'الفهرس الكامل: كلمات الكتاب كلها، ومعاها اللي ظاهر فوق. دوس على الوحدة تفلتر.';
    host.appendChild(note);
    var chips = document.createElement('div'); chips.className = 'hub-chips';
    var grid = document.createElement('div'); grid.className = 'fdwf-grid';
    var cur = '';
    function draw() {
      grid.innerHTML = '';
      all.filter(function (r) { return !cur || r.u === cur; }).forEach(function (r) {
        var card = document.createElement('button'); card.type = 'button'; card.className = 'fdwf-card';
        var b = document.createElement('b'); b.dir = 'ltr'; b.textContent = stripPos(r.w);
        card.appendChild(b);
        if (r.ar) { var m = document.createElement('span'); m.dir = 'auto'; m.textContent = r.ar; card.appendChild(m); }
        card.addEventListener('click', function () { say(stripPos(r.w)); });
        grid.appendChild(card);
      });
    }
    function chip(label, val) {
      var c = document.createElement('button'); c.type = 'button'; c.className = 'hub-chip' + (val === cur ? ' fdm-on' : '');
      c.textContent = label;
      c.addEventListener('click', function () {
        cur = val;
        Array.prototype.slice.call(chips.children).forEach(function (x) { x.classList.remove('fdm-on'); });
        c.classList.add('fdm-on'); draw();
      });
      chips.appendChild(c);
    }
    var c0 = chip('الكل · ', '');
    if (c0) {
      var cn = document.createElement('span');
      cn.style.fontFamily = '"Cairo", "Cairo Variable", system-ui, sans-serif';
      cn.textContent = ar(all.length);
      c0.appendChild(cn);
    }
    units.forEach(function (u) { chip('وحدة ' + ar(u), u); });
    host.appendChild(chips); host.appendChild(grid);
    draw();
  }
  function run() {
    var g = route();
    if (!g) { var old = document.getElementById('fd-words-full'); if (old) old.remove(); return; }
    if (BUILT[g] && document.getElementById('fd-words-full')) return;
    if (CACHE[g]) { build(g); BUILT[g] = 1; return; }
    fetch(FILES[g], { cache: 'force-cache' }).then(function (r) { return r.json(); }).then(function (d) {
      CACHE[g] = rowsOf(d); build(g); BUILT[g] = 1;
    }).catch(function () {});
  }
  var t = null;
  function later() { clearTimeout(t); t = setTimeout(run, 900); }
  window.addEventListener('hashchange', function () { BUILT = {}; later(); });
  if (document.readyState === 'complete' || document.readyState === 'interactive') later();
  else document.addEventListener('DOMContentLoaded', later);
})();
