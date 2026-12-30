/* fd-sec3.js — ثالثة ثانوي عام (Secondary Three, general), Terms 1 and 2.
   The app has no route for this grade, so this layer renders it at #/sec3: term chips, unit
   chips, lessons and items, in the same markup the other grades use (.fd-rf-*).
   Additive only. Nothing is invented: an item is never marked when its answer_source is "none",
   when it is a reading text, a discussion prompt, or when it needs the ministry audio that was
   never published - and each of those says which it is. */
(function () {
  'use strict';
  if (window.__fdSec3) return;
  window.__fdSec3 = 1;

  var T1 = ['term1-start-smart.json', 'term1-unit1.json', 'term1-unit2.json', 'term1-unit3.json',
    'term1-unit4.json', 'term1-unit5.json', 'term1-unit6.json', 'term1-review1.json',
    'term1-review2.json', 'term1-novel.json'];
  var T2 = 'term2.json';
  var DATA = {}, CUR = { term: 1 };

  function route() { return (location.hash || '#/').replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); }
  /* answers can carry "3ث" inside an English sentence; without an isolate the Arabic run and
     the digits either side of it swap places. */
  function iso(x) { return String(x == null ? '' : x).replace(/3ث/g, '\u2066$&\u2069'); }
  /* the data files are replaced in place, so they carry their own version: without it a pupil
     who has loaded the page once keeps the old JSON forever behind force-cache. Bump this line
     whenever a file is swapped. */
  var DATA_V = '10';
  function get(f) {
    return fetch('/' + f + '?v=' + DATA_V, { cache: 'force-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  /* term is the outer grouping: both terms have a unit 200 (their novel), so the sort key
     alone would collide. Within a term, section_order wins where the file carries one. */
  function load(term) {
    if (DATA[term]) return Promise.resolve(DATA[term]);
    var p = term === 1
      ? Promise.all(T1.map(get)).then(function (list) {
          return list.filter(Boolean).sort(function (a, b) { return (+a.unit || 0) - (+b.unit || 0); });
        })
      : get(T2).then(function (j) {
          if (!j) return [];
          var order = (j.section_order || []).map(Number);
          var byUnit = {};
          (j.items || []).forEach(function (i) { (byUnit[+i.unit] = byUnit[+i.unit] || []).push(i); });
          var keys = order.filter(function (u) { return byUnit[u]; });
          Object.keys(byUnit).map(Number).forEach(function (u) {
            if (keys.indexOf(u) === -1) keys.push(u);   /* nothing vanishes if the order forgets it */
          });
          return keys.map(function (u) {
            return { term: 2, unit: u, unit_title: byUnit[u][0].unit_title || '', items: byUnit[u] };
          });
        });
    return p.then(function (u) { DATA[term] = u; return u; });
  }

  function unitLabel(u) {
    var n = +u.unit;
    if (n === 0) return 'Start Smart';
    if (n === 101) return 'مراجعة ١';
    if (n === 102) return 'مراجعة ٢';
    if (n === 103) return 'مراجعة ٣';
    if (n === 104) return 'مراجعة ٤';
    if (n === 200) return 'الرواية';
    return 'وحدة ' + ar(n) + (u.unit_title ? ' · ' + u.unit_title : '');
  }

  function build() {
    var host = document.getElementById('root');
    if (!host) return;
    if (document.getElementById('fd-sec3')) return;

    var sec = el('section', 'fd-s3');
    sec.id = 'fd-sec3';
    var head = el('div', 'fd-s3-head');
    head.appendChild(el('h1', 'fd-s3-title', 'ثالثة ثانوي عام'));
    var sub = el('p', 'fd-s3-sub');
    var counts = el('p', 'fd-s3-counts');
    head.appendChild(sub); head.appendChild(counts);
    sec.appendChild(head);

    var tChips = el('div', 'fd-s3-chips fd-s3-tchips');
    sec.appendChild(tChips);
    var uChips = el('div', 'fd-s3-chips fd-s3-uchips');
    sec.appendChild(uChips);
    var chips = el('div', 'fd-s3-chips');
    sec.appendChild(chips);
    var body = el('div', 'fd-s3-body');
    sec.appendChild(body);

    var state = { units: [] };

    function lessonTitle(u, n) {
      var hit = (u.items || []).filter(function (i) { return +i.lesson === n; })[0];
      return (hit && hit.lesson_title) || '';
    }
    function lessonsOf(u) {
      return uniq((u.items || []).map(function (i) { return +i.lesson; })).sort(function (a, b) { return a - b; });
    }

    function drawTerm(term) {
      CUR.term = term;
      [].slice.call(tChips.children).forEach(function (c, i) { c.classList.toggle('is-on', i === term - 1); });
      uChips.innerHTML = ''; chips.innerHTML = ''; body.innerHTML = '';
      sub.textContent = 'Term ' + ar(term) + ' · بنحمّل…';
      counts.textContent = '';
      load(term).then(function (units) {
        state.units = units;
        if (!units.length) { sub.textContent = 'Term ' + ar(term); counts.textContent = 'مفيش محتوى'; return; }
        var all = [];
        units.forEach(function (u) { (u.items || []).forEach(function (i) { all.push(i); }); });
        var withOpts = all.filter(function (i) { return i.options && i.options.length; }).length;
        var noAudio = all.filter(function (i) { return i.audio_required === true; }).length;
        sub.textContent = 'Term ' + ar(term) + ' · ' + ar(units.length) + ' أقسام';
        counts.textContent = ar(all.length) + ' سؤالًا · ' + ar(withOpts) + ' اختيار من متعدد' +
          (noAudio ? ' · ' + ar(noAudio) + ' محتاجة التسجيل الصوتي' : '');
        units.forEach(function (u, i) {
          var b = el('button', 'fd-s3-chip', unitLabel(u));
          b.type = 'button';
          b.addEventListener('click', function () { drawUnit(i); });
          uChips.appendChild(b);
        });
        drawUnit(0);
      });
    }

    function drawUnit(ui) {
      var u = state.units[ui];
      [].slice.call(uChips.children).forEach(function (c, j) { c.classList.toggle('is-on', j === ui); });
      chips.innerHTML = '';
      lessonsOf(u).forEach(function (n) {
        var b = el('button', 'fd-s3-chip', ar(n) + '. ' + lessonTitle(u, n));
        b.type = 'button';
        b.dataset.n = n;
        b.addEventListener('click', function () { drawLesson(ui, n); });
        chips.appendChild(b);
      });
      var ls = lessonsOf(u);
      drawLesson(ui, ls.length ? ls[0] : 1);
    }

    function drawLesson(ui, n) {
      var u = state.units[ui];
      [].slice.call(chips.children).forEach(function (c) { c.classList.toggle('is-on', +c.dataset.n === n); });
      body.innerHTML = '';
      var t = lessonTitle(u, n);
      if (t) body.appendChild(el('h2', 'fd-s3-les', ar(n) + '. ' + t));
      var items = (u.items || []).filter(function (i) { return +i.lesson === n; });
      if (!items.length) { body.appendChild(el('p', 'fd-s3-open', 'مفيش أسئلة في الدرس ده.')); return; }
      items.forEach(function (it) { body.appendChild(card(it)); });
    }

    function card(it) {
      var box = el('div', 'fd-rf-q fd-s3-item');
      var meta = el('div', 'fd-s3-meta');
      meta.appendChild(el('span', 'fd-s3-tag', kindLabel(it.kind)));
      if (it.page) meta.appendChild(el('span', 'fd-s3-pg', 'صفحة ' + ar(it.page)));
      box.appendChild(meta);

      var q = el('div', 'fd-rf-qline', it.prompt || '');
      q.dir = 'auto';
      box.appendChild(q);

      var kind = String(it.kind || '');
      var noMark = it.answer_source === 'none' || it.answer == null || it.answer === '' || it.answer === 'none';
      var isText = kind === 'passage';
      var isTalk = kind === 'discussion';
      var needsAudio = it.audio_required === true;
      var open = noMark || isText || isTalk || needsAudio;
      var opts = it.options || [];
      var picked = -1, done = false;

      if (it.ar) {
        var gl = el('div', 'fd-s3-ar', it.ar + (it.ar_source === 'ours' ? ' (معنى من عندنا)' : ''));
        gl.dir = 'rtl'; gl.hidden = true;
        box.appendChild(gl);
      }

      var list = null;
      if (opts.length && !open) {
        list = el('div', 'fd-s3-opts');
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
      /* the note field is editorial provenance - exercise number, script name, book page, cue
         line - and it quotes the script, which gives the answer away. It is never drawn for a
         pupil. The card shows the question, the audio flag, and the answer behind its button. */
      why.dir = 'auto';
      why.hidden = true;
      box.appendChild(why);

      /* An item can need the recording and still have an answer: the ministry audio was never
         published, but the Gem book prints the listening script, so the answer is known. Those
         show the audio flag AND a way to see the answer - the flag stays, because a pupil still
         cannot answer it by ear, and nothing pretends the audio exists. */
      function reveal(label) {
        var rev = el('button', 'fd-rf-btn', label || 'شوف الإجابة');
        rev.type = 'button';
        rev.addEventListener('click', function () {
          if (done) return;
          done = true;
          var src = it.answer_source === 'ours' ? ' (معنى من عندنا)' : '';
          why.classList.add('fd-s3-ans');
          /* the label and the answer are separate lines: one paragraph holding both puts the
             Arabic label at the wrong end of an English sentence. */
          why.textContent = '';
          why.appendChild(el('span', 'fd-s3-anslab', 'الإجابة'));
          var ansTxt = el('div', 'fd-s3-ansbody', iso(it.answer) + src);
          ansTxt.dir = 'auto';
          why.appendChild(ansTxt);
          why.hidden = false;
          rev.disabled = true;
          var g = box.querySelector('.fd-s3-ar'); if (g) g.hidden = false;
        });
        foot.appendChild(rev);
      }
      var foot = el('div', 'fd-s3-foot');
      if (isText) {
        box.appendChild(el('p', 'fd-s3-open', 'نص للقراءة — مش سؤال'));
      } else if (needsAudio) {
        foot.appendChild(el('span', 'fd-s3-open', 'محتاج التسجيل الصوتي — مش منشور'));
        if (!noMark) reveal('شوف الإجابة (من سكريبت الكتاب)');
      } else if (isTalk) {
        foot.appendChild(el('span', 'fd-s3-open', 'للنقاش — مفيش إجابة واحدة صح'));
      } else if (open) {
        foot.appendChild(el('span', 'fd-s3-open', 'سؤال مفتوح — مفيش إجابة واحدة صح'));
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
            var g = box.querySelector('.fd-s3-ar'); if (g) g.hidden = false;
        });
        foot.appendChild(chk);
      } else {
        var rev = el('button', 'fd-rf-btn', 'شوف الإجابة');
        rev.type = 'button';
        rev.addEventListener('click', function () {
          if (done) return;
          done = true;
          var src = it.answer_source === 'ours' ? ' (معنى من عندنا)' : '';
          why.classList.add('fd-s3-ans');
          /* the label and the answer are separate lines: one paragraph holding both puts the
             Arabic label at the wrong end of an English sentence. */
          why.textContent = '';
          why.appendChild(el('span', 'fd-s3-anslab', 'الإجابة'));
          var ansTxt = el('div', 'fd-s3-ansbody', iso(it.answer) + src);
          ansTxt.dir = 'auto';
          why.appendChild(ansTxt);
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

    [1, 2].forEach(function (t) {
      var b = el('button', 'fd-s3-chip', 'Term ' + ar(t));
      b.type = 'button';
      b.addEventListener('click', function () { drawTerm(t); });
      tChips.appendChild(b);
    });

    var anchor = host.querySelector('.hub-tiles') || host.lastElementChild || host;
    (anchor.parentNode || host).appendChild(sec);
    drawTerm(1);
    bookCard(sec);
  }

  /* المعاصر sits beside the ministry book as its own book, the way the prep grades carry it:
     a card saying what is inside and a button to the book screen. Nothing is drawn until the
     book's own files exist, so while they are absent the page is exactly as it was - no empty
     card, no zero counts, nothing to explain. */
  function bookCard(host) {
    if (document.getElementById('fd-s3-book')) return;
    fetch('/elmoasser-questions-sec3.json', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw 0;
      return r.json();
    }).then(function (d) {
      var rows = Array.isArray(d) ? d : (d.items || d.rows || []);
      if (!rows.length) throw 0;
      var mcq = rows.filter(function (r) { return (r.options || r.o || []).length; }).length;
      var box = el('section', 'fd-s3-bookcard');
      box.id = 'fd-s3-book';
      box.dir = 'rtl';
      var line = ar(rows.length) + ' سؤالًا';
      if (mcq) line += ' · ' + ar(mcq) + ' اختيار من متعدد';
      if (rows.length - mcq) line += ' · ' + ar(rows.length - mcq) + ' تمرين مكتوب';
      box.appendChild(el('div', 'fd-s3-bt', 'كتاب المعاصر — ثالثة ثانوي'));
      box.appendChild(el('div', 'fd-s3-bd', line + '. كلها من كتاب المعاصر نفسه.'));
      var a = el('a', 'fd-s3-bbtn', 'افتح كتاب المعاصر');
      a.href = '/book.html?g=sec3';
      box.appendChild(a);
      host.appendChild(box);
    }).catch(function () {});
  }

  /* A pupil looks for a grade where the grades are: the tile grid on the home screen, and the
     strip in grade order. The chip used to be tacked on the far end of the strip, past the
     notifications bell, which is why the new grade could not be found. Both entries now sit
     directly after تالتة إعدادي, copy the neighbouring tile's own classes, and move nothing
     that was already there. */
  function after(container, href) {
    var hit = null;
    [].slice.call(container.children).forEach(function (c) {
      if ((c.getAttribute('href') || '') === href) hit = c;
    });
    return hit;
  }
  function gradeEntry() {
    var nav = document.querySelector('.hub-nav');
    if (nav && !nav.querySelector('[data-fd-sec3]')) {
      var a = document.createElement('a');
      a.href = '#/sec3';
      a.textContent = 'ثالثة ثانوي';
      a.setAttribute('data-fd-sec3', '1');
      var at = after(nav, '#/prep3');
      if (at && at.nextSibling) nav.insertBefore(a, at.nextSibling); else nav.appendChild(a);
    }
    var grid = document.querySelector('.hub-tiles');
    if (grid && !grid.querySelector('[data-fd-sec3-tile]')) {
      var ref = after(grid, '#/prep3');
      if (!ref) return;
      var t = document.createElement('a');
      t.className = ref.className;
      t.href = '#/sec3';
      t.setAttribute('data-fd-sec3-tile', '1');
      var s = document.createElement('strong'); s.textContent = 'ثالثة ثانوي عام';
      var d = document.createElement('span');
      d.textContent = 'الترم الأول والتاني: ٢٠ قسمًا، ١٨٤٤ سؤالًا، مراجعات ورواية';
      t.appendChild(s); t.appendChild(d);
      grid.insertBefore(t, ref.nextSibling);
    }
  }

  var t = 0;
  function soon(ms) { clearTimeout(t); t = setTimeout(run, ms || 400); }
  function run() {
    gradeEntry();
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
