/* fd-prim123.js — «أسئلة وتمارين» لأولى وتانية وتالتة ابتدائي.
   The bundle has no question screen for prim1-prim3, and their exercise sets are built
   outside it (prim123-prim1.json, prim123-prim2.json). This reads those files on the grade
   page and draws one question at a time, using the same .fd-rf-* markup the mock exams use
   so it looks like the rest of the platform.
   Additive only: nothing existing is removed or restyled, no tab is added for a grade whose
   file is missing or empty, and every count shown is read from the file at runtime — never
   written into this script, so replacing the JSON replaces the numbers. */
(function () {
  'use strict';
  if (window.__fdPrim123) return;
  window.__fdPrim123 = 1;

  var FILE = { prim1: 'prim123-prim1.json', prim2: 'prim123-prim2.json' };
  var GN = { prim1: 'أولى ابتدائي', prim2: 'تانية ابتدائي' };
  var CACHE = {};
  var drawn = {};          /* grade -> index of the item on screen, so a re-render keeps it */

  function route() {
    return (location.hash || '#/').replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  /* ---- the file's shape is not fixed: find the questions wherever they sit ---- */
  function allItems(d) {
    if (!d) return [];
    if (Array.isArray(d)) return d;
    var keys = ['items', 'questions', 'exercises', 'rows', 'data'];
    for (var i = 0; i < keys.length; i++) {
      if (Array.isArray(d[keys[i]]) && d[keys[i]].length) return d[keys[i]];
    }
    /* units -> exercises -> items */
    var out = [];
    var units = d.units || d.levels || d.chapters;
    if (Array.isArray(units)) {
      units.forEach(function (u) {
        var inner = u.items || u.questions || u.exercises || [];
        if (Array.isArray(inner)) inner.forEach(function (x) {
          if (x && typeof x === 'object' && !Array.isArray(x)) {
            if (!x.unit && u.n != null) x.unit = u.n;
            if (!x.unitTitle && u.title) x.unitTitle = u.title;
          }
          out.push(x);
        });
      });
    }
    return out;
  }

  function pick(obj, names) {
    for (var i = 0; i < names.length; i++) {
      if (obj && obj[names[i]] != null && obj[names[i]] !== '') return obj[names[i]];
    }
    return null;
  }

  /* one item -> {q, o:[...], a:index, why}. Anything without options still shows as a
     question with its answer behind a reveal, rather than being dropped. */
  function norm(it) {
    if (it == null) return null;
    if (typeof it === 'string') return { q: it, o: null, a: -1, why: null };
    var q = pick(it, ['q', 'question', 'prompt', 'text', 'sentence', 'stem', 'task']);
    var opts = pick(it, ['o', 'options', 'choices', 'opts', 'answers', 'mcq']);
    var ans = pick(it, ['a', 'answer', 'correct', 'key', 'right', 'answerIndex', 'a_index']);
    if (typeof q === 'object' && q) q = pick(q, ['text', 'q', 'en', 'body']) || '';
    if (!q) return null;
    var list = null, idx = -1;
    if (Array.isArray(opts)) {
      list = opts.map(function (x) {
        if (x && typeof x === 'object') return String(pick(x, ['text', 't', 'label', 'value', 'en']) || '');
        return String(x);
      });
      if (typeof ans === 'number') idx = ans;
      else if (typeof ans === 'string') {
        var li = list.indexOf(ans);
        if (li > -1) idx = li;
        else {
          var m = ans.match(/^[a-dA-D]$/);
          if (m) idx = ans.toLowerCase().charCodeAt(0) - 97;
          else if (/^\d+$/.test(ans)) idx = parseInt(ans, 10) - 1;
        }
      }
      if (idx >= list.length) idx = -1;
    }
    var why = pick(it, ['why', 'explain', 'explanation', 'note', 'hint']);
    if (why && typeof why === 'object') why = null;
    return { q: String(q), o: list, a: idx, why: why ? String(why) : null };
  }

  function load(grade) {
    if (CACHE[grade]) return Promise.resolve(CACHE[grade]);
    return fetch('/' + FILE[grade], { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (d) {
        var items = allItems(d).map(norm).filter(Boolean);
        CACHE[grade] = { raw: d, items: items };
        return CACHE[grade];
      });
  }

  function build(grade) {
    var host = document.getElementById('root');
    if (!host) return;
    var box = document.getElementById('fd-prim123');
    if (box) return;
    load(grade).then(function (d) {
      if (!d || !d.items.length) return;              /* no file, or nothing in it: no box */
      var r = route();
      if (r[0] !== grade || r.length > 1) return;     /* grade page only */
      if (document.getElementById('fd-prim123')) return;
      var sec = el('section', 'fd-rf-card');
      sec.id = 'fd-prim123';
      sec.appendChild(el('h2', null, 'أسئلة وتمارين ' + GN[grade]));
      var sub = el('p', 'fd-rf-sub');
      sec.appendChild(sub);

      var n = d.items.length;
      var withOpts = d.items.filter(function (x) { return x.o && x.o.length > 1; }).length;
      sub.textContent = ar(n) + ' سؤالًا في المنهج' +
        (withOpts === n ? '، كلها اختيار من متعدد.' : '، منها ' + ar(withOpts) + ' اختيار من متعدد.');

      var body = el('div');
      sec.appendChild(body);

      function draw() {
        var i = Math.floor(Math.random() * d.items.length);
        drawn[grade] = i;
        var x = d.items[i];
        body.innerHTML = '';
        var q = el('div', 'fd-rf-q');
        var head = el('div', 'fd-rf-qline', x.q);
        head.dir = 'auto';
        q.appendChild(head);
        var picked = -1, done = false;
        if (x.o && x.o.length > 1) {
          x.o.forEach(function (o, j) {
            var b = el('button', 'fd-rf-opt', o);
            b.type = 'button'; b.dir = 'auto';
            b.addEventListener('click', function () {
              if (done) return;
              picked = j;
              q.querySelectorAll('.fd-rf-opt').forEach(function (n2) { n2.classList.remove('fd-rf-sel'); });
              b.classList.add('fd-rf-sel');
            });
            q.appendChild(b);
          });
        }
        var why = el('p', 'fd-rf-why');
        why.hidden = true;
        q.appendChild(why);
        body.appendChild(q);

        var foot = el('div', 'fd-rf-foot');
        var chk = el('button', 'fd-rf-btn', 'صحّح');
        chk.type = 'button';
        chk.addEventListener('click', function () {
          if (done) return;
          done = true;
          var opts = q.querySelectorAll('.fd-rf-opt');
          if (x.o && x.a >= 0) {
            for (var k = 0; k < opts.length; k++) {
              opts[k].disabled = true;
              if (k === x.a) { opts[k].classList.add('fd-rf-right'); opts[k].appendChild(el('span', 'fd-rf-tag', 'صح')); }
              else if (k === picked) { opts[k].classList.add('fd-rf-wrong'); opts[k].appendChild(el('span', 'fd-rf-tag', 'غلط')); }
            }
          }
          if (x.why) { why.textContent = x.why; why.hidden = false; }
        });
        foot.appendChild(chk);
        var next = el('button', 'fd-rf-btn', 'سؤال تاني');
        next.type = 'button';
        next.addEventListener('click', draw);
        foot.appendChild(next);
        body.appendChild(foot);
      }
      draw();

      /* sit under the grade's own content, never inside its grid */
      var anchor = host.querySelector('.hub-tiles') || host.lastElementChild || host;
      var wrap = anchor.parentNode || host;
      wrap.appendChild(sec);
    });
  }

  var t = 0;
  function soon(ms) { clearTimeout(t); t = setTimeout(run, ms || 400); }
  function run() {
    var r = route(), g = r[0];
    var old = document.getElementById('fd-prim123');
    if (!FILE[g] || r.length > 1) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    build(g);
  }
  window.addEventListener('hashchange', function () { soon(250); setTimeout(run, 900); });
  var root = document.getElementById('root');
  if (root && window.MutationObserver) new MutationObserver(function () { soon(500); }).observe(root, { childList: true, subtree: true });
  setTimeout(run, 600); setTimeout(run, 1600);
})();
