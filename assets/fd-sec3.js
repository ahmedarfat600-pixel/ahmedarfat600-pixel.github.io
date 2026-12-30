/* fd-sec3.js — ثالثة ثانوي عام (Secondary Three, general), Term 1.
   The app has no route for this grade, so this layer renders it: a page at #/sec3 with the
   unit, its lessons and the items, drawn in the same markup the other grades use (.fd-rf-*).
   Additive only: nothing existing is restyled or removed, and no item is invented - an item
   whose answer_source is "none" is shown as an open question and never marked. */
(function () {
  'use strict';
  if (window.__fdSec3) return;
  window.__fdSec3 = 1;

  var FILES = [{ term: 'term1', unit: 1, file: 'term1-unit1.json', title: 'Inside the World of Care' }];
  var DATA = null, CUR = { lesson: 1 };

  function route() { return (location.hash || '#/').replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  function load() {
    if (DATA) return Promise.resolve(DATA);
    return Promise.all(FILES.map(function (f) {
      return fetch('/' + f.file, { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    })).then(function (list) {
      DATA = list.filter(Boolean);
      return DATA;
    });
  }

  function build() {
    var host = document.getElementById('root');
    if (!host) return;
    if (document.getElementById('fd-sec3')) return;
    load().then(function (units) {
      if (!units.length) return;
      var u = units[0];
      var items = u.items || [];
      var lessons = u.lessons || [];
      var sec = el('section', 'fd-s3');
      sec.id = 'fd-sec3';

      var head = el('div', 'fd-s3-head');
      head.appendChild(el('h1', 'fd-s3-title', 'ثالثة ثانوي عام'));
      head.appendChild(el('p', 'fd-s3-sub', 'Term 1 · Unit ' + ar(u.unit) + ' — ' + (u.unit_title || u.title || '')));
      var withOpts = items.filter(function (i) { return i.options && i.options.length; }).length;
      head.appendChild(el('p', 'fd-s3-counts',
        ar(items.length) + ' سؤالًا · ' + ar(lessons.length) + ' دروس · ' + ar(withOpts) + ' اختيار من متعدد'));
      sec.appendChild(head);

      var chips = el('div', 'fd-s3-chips');
      sec.appendChild(chips);
      var body = el('div', 'fd-s3-body');
      sec.appendChild(body);

      function drawLesson(n) {
        CUR.lesson = n;
        [].slice.call(chips.children).forEach(function (c) { c.classList.toggle('is-on', +c.dataset.n === n); });
        body.innerHTML = '';
        var title = lessonTitle(n);
        if (title) body.appendChild(el('h2', 'fd-s3-les', ar(n) + '. ' + title));
        items.filter(function (i) { return +i.lesson === n; }).forEach(function (it, idx) {
          body.appendChild(card(it, idx));
        });
      }

      function card(it, idx) {
        var box = el('div', 'fd-rf-q fd-s3-item');
        var meta = el('div', 'fd-s3-meta');
        meta.appendChild(el('span', 'fd-s3-tag', kindLabel(it.kind)));
        if (it.page) meta.appendChild(el('span', 'fd-s3-pg', 'صفحة ' + ar(it.page)));
        box.appendChild(meta);
        var q = el('div', 'fd-rf-qline', it.prompt || '');
        q.dir = 'auto';
        box.appendChild(q);
        if (it.ar) {
          var gl = el('div', 'fd-s3-ar', it.ar);
          gl.dir = 'rtl';
          gl.hidden = true;
          box.appendChild(gl);
        }
        /* a reading text, a speaking prompt and anything that needs the unpublished ministry
           audio are all "no marking" cases, and each says which it is rather than looking broken */
        var kind = String(it.kind || '');
        var noMark = it.answer_source === 'none' || it.answer == null || it.answer === '' || it.answer === 'none';
        var isText = kind === 'passage';
        var isTalk = kind === 'discussion';
        var needsAudio = it.audio_required === true;
        var open = noMark || isText || isTalk || needsAudio;
        var opts = it.options || [];
        var picked = -1, done = false;

        if (opts.length) {
          var list = el('div', 'fd-s3-opts');
          opts.forEach(function (o, j) {
            var b = el('button', 'fd-rf-opt', o);
            b.type = 'button'; b.dir = 'auto';
            b.addEventListener('click', function () {
              if (done) return;
              picked = j;
              [].slice.call(list.children).forEach(function (x) { x.classList.remove('fd-rf-sel'); });
              b.classList.add('fd-rf-sel');
            });
            list.appendChild(b);
          });
          box.appendChild(list);
        }

        var why = el('p', 'fd-rf-why');
        why.hidden = true;
        box.appendChild(why);

        var foot = el('div', 'fd-s3-foot');
        if (isText) {
          var body2 = box.querySelector('.fd-rf-qline');
          if (body2) body2.className = 'fd-s3-text';
          box.appendChild(el('p', 'fd-s3-open', 'نص للقراءة — مش سؤال'));
        } else if (needsAudio) {
          foot.appendChild(el('span', 'fd-s3-open', 'محتاج التسجيل الصوتي — مش منشور'));
          if (it.note) { why.textContent = it.note; why.hidden = false; }
        } else if (isTalk) {
          foot.appendChild(el('span', 'fd-s3-open', 'للنقاش — مفيش إجابة واحدة صح'));
          if (it.note) { why.textContent = it.note; why.hidden = false; }
        } else if (open) {
          foot.appendChild(el('span', 'fd-s3-open', 'سؤال مفتوح — مفيش إجابة واحدة صح'));
          if (it.note) { why.textContent = it.note; why.hidden = false; }
        } else if (opts.length) {
          var chk = el('button', 'fd-rf-btn', 'صحّح');
          chk.type = 'button';
          chk.addEventListener('click', function () {
            if (done) return;
            done = true;
            var right = answerIndex(it, opts);
            [].slice.call(list.children).forEach(function (b, j) {
              b.disabled = true;
              if (j === right) { b.classList.add('fd-rf-right'); b.appendChild(el('span', 'fd-rf-tag', 'صح')); }
              else if (j === picked) { b.classList.add('fd-rf-wrong'); b.appendChild(el('span', 'fd-rf-tag', 'غلط')); }
            });
            if (it.note) { why.textContent = it.note; why.hidden = false; }
            var g = box.querySelector('.fd-s3-ar'); if (g) g.hidden = false;
          });
          foot.appendChild(chk);
        } else {
          var rev = el('button', 'fd-rf-btn', 'شوف الإجابة');
          rev.type = 'button';
          rev.addEventListener('click', function () {
            if (done) return;
            done = true;
            why.textContent = it.answer + (it.note ? ' — ' + it.note : '');
            why.hidden = false;
            rev.disabled = true;
            var g = box.querySelector('.fd-s3-ar'); if (g) g.hidden = false;
          });
          foot.appendChild(rev);
        }
        box.appendChild(foot);
        return box;
      }

      function answerIndex(it, opts) {
        var a = it.answer;
        if (typeof a === 'number') return a;
        var s = String(a == null ? '' : a).trim();
        var i = opts.indexOf(s);
        if (i > -1) return i;
        var m = s.match(/^[a-dA-D]$/);
        if (m) return s.toLowerCase().charCodeAt(0) - 97;
        for (var k = 0; k < opts.length; k++) {
          if (String(opts[k]).trim().toLowerCase() === s.toLowerCase()) return k;
        }
        return -1;
      }

      function kindLabel(k) {
        return ({ exercise: 'تمرين', vocab: 'كلمة', comprehension: 'فهم', writing: 'كتابة',
          passage: 'نص', discussion: 'نقاش' })[k] || (k || 'سؤال');
      }

      /* the file lists the lessons as numbers; the titles live on the items */
      function lessonTitle(n) {
        var hit = items.filter(function (i) { return +i.lesson === n; })[0];
        return (hit && hit.lesson_title) || '';
      }
      lessons.forEach(function (l) {
        var n = +l;
        var b = el('button', 'fd-s3-chip', ar(n) + '. ' + lessonTitle(n));
        b.type = 'button';
        b.dataset.n = n;
        b.addEventListener('click', function () { drawLesson(n); });
        chips.appendChild(b);
      });

      var anchor = host.querySelector('.hub-tiles') || host.lastElementChild || host;
      (anchor.parentNode || host).appendChild(sec);
      drawLesson(lessons.length ? +lessons[0] : 1);
    });
  }

  /* a way in: one chip in the top nav, added once, pointing at this page */
  function navChip() {
    var nav = document.querySelector('.hub-nav');
    if (!nav || nav.querySelector('[data-fd-sec3]')) return;
    var a = document.createElement('a');
    a.href = '#/sec3';
    a.textContent = 'ثالثة ثانوي';
    a.setAttribute('data-fd-sec3', '1');
    nav.appendChild(a);
  }

  var t = 0;
  function soon(ms) { clearTimeout(t); t = setTimeout(run, ms || 400); }
  function run() {
    navChip();
    var r = route();
    var old = document.getElementById('fd-sec3');
    if (r[0] !== 'sec3') { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    build();
  }
  window.addEventListener('hashchange', function () { soon(250); setTimeout(run, 900); });
  var root = document.getElementById('root');
  if (root && window.MutationObserver) new MutationObserver(function () { soon(600); }).observe(root, { childList: true, subtree: true });
  setTimeout(run, 600); setTimeout(run, 1600);
})();
