/* fd-sec3.js — ثالثة ثانوي عام (Secondary Three, general), Terms 1 and 2.
   The app has no route for this grade, so this layer renders it at #/sec3. It does not own a
   card, a heading or a chip of its own: the page is built from the components the prep grades
   already render (.fgroup, .fd-clay heading, .hub-chips/.hub-chip, .hub-sheet, .hub-q,
   .hub-opts/.hub-opt, .hub-actions, .hub-why, .hub-fb), so it reads like every other grade.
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
  var DATA_V = '12';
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
    return 'وحدة ' + ar(n);
  }
  /* the unit's printed English name, shown on its own line the way the prep grades show the
     unit banner - the chip stays as short as theirs */
  function unitName(u) {
    var n = +u.unit;
    if (n === 0) return 'Start Smart';
    if (n === 200) return 'The Novel';
    return u.unit_title || '';
  }

  var COLORS = ['purple', 'teal', 'orange', 'blue', 'pink', 'yellow'];

  function build() {
    var host = document.getElementById('root');
    if (!host) return;
    if (document.getElementById('fd-sec3')) return;
    var card = host.querySelector('.fcard') || host;

    /* section.fgroup is the grade page's own body: the same container, label and clay heading
       the prep grades carry. */
    var sec = el('section', 'fgroup');
    sec.id = 'fd-sec3';
    sec.appendChild(el('div', 'fgroup-label', 'ثالثة ثانوي عام'));
    var h2 = el('h2', 'fd-clay fd-clay--grade', 'كتاب الوزارة — ثالثة ثانوي عام');
    sec.appendChild(h2);

    function chipRow(label) {
      var d = el('div', 'hub-chips');
      d.setAttribute('role', 'group');
      d.setAttribute('aria-label', label);
      return d;
    }
    var tChips = chipRow('اختار الترم');
    var uChips = chipRow('اختار الوحدة');
    var para = el('p', 'fpara', 'بنحمّل…');
    var body = el('div');
    body.style.marginTop = '12px';
    [tChips, uChips, para, body].forEach(function (x) { sec.appendChild(x); });

    var nav = card.querySelector('.hub-nav');
    if (nav && nav.parentNode === card) card.insertBefore(sec, nav.nextSibling);
    else card.appendChild(sec);

    hideExtras(card, sec);

    var state = { units: [] };

    function chip(txt, color) {
      var b = el('button', 'hub-chip hub-' + color, txt);
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      return b;
    }
    function on(b, yes) {
      b.classList.toggle('is-on', yes);
      b.setAttribute('aria-pressed', yes ? 'true' : 'false');
    }
    function lessonTitle(u, n) {
      var hit = (u.items || []).filter(function (i) { return +i.lesson === n; })[0];
      return (hit && hit.lesson_title) || '';
    }
    function lessonsOf(u) {
      return uniq((u.items || []).map(function (i) { return +i.lesson; })).sort(function (a, b) { return a - b; });
    }

    function drawTerm(term) {
      CUR.term = term;
      [].slice.call(tChips.children).forEach(function (c, i) { on(c, i === term - 1); });
      uChips.innerHTML = ''; body.innerHTML = '';
      para.textContent = 'Term ' + ar(term) + ' · بنحمّل…';
      load(term).then(function (units) {
        state.units = units;
        if (!units.length) { para.textContent = 'Term ' + ar(term) + ' · مفيش محتوى'; return; }
        var all = [];
        units.forEach(function (u) { (u.items || []).forEach(function (i) { all.push(i); }); });
        var withOpts = all.filter(function (i) { return i.options && i.options.length; }).length;
        var noAudio = all.filter(function (i) { return i.audio_required === true; }).length;
        /* the audio items whose answer the book's own listening script gives: the number he
           checks, so it sits on the page beside the others */
        var audAns = all.filter(function (i) {
          return i.audio_required === true && i.answer != null && i.answer !== '' && i.answer !== 'none' && i.answer_source !== 'none';
        }).length;
        h2.textContent = 'كتاب الوزارة — ثالثة ثانوي عام · Term ' + ar(term);
        state.counts = ar(all.length) + ' سؤالًا · ' + ar(withOpts) + ' اختيار من متعدد' +
          (noAudio ? ' · ' + ar(noAudio) + ' محتاجة التسجيل الصوتي' +
            (audAns ? ' (منهم ' + ar(audAns) + ' معاهم إجابة)' : '') : '');
        para.textContent = state.counts;
        units.forEach(function (u, i) {
          var b = chip(unitLabel(u), COLORS[i % COLORS.length]);
          b.addEventListener('click', function () { drawUnit(i); });
          uChips.appendChild(b);
        });
        drawUnit(0);
      });
    }

    function drawUnit(ui) {
      var u = state.units[ui];
      [].slice.call(uChips.children).forEach(function (c, j) { on(c, j === ui); });
      body.innerHTML = '';
      var nm = unitName(u);
      var items = u.items || [];
      var mcq = items.filter(function (i) { return i.options && i.options.length; }).length;
      var aud = items.filter(function (i) { return i.audio_required === true; }).length;
      var line = (nm ? nm + ' — ' : '') + ar(items.length) + ' سؤالًا' +
        (mcq ? ' · ' + ar(mcq) + ' اختيار من متعدد' : '') +
        (aud ? ' · ' + ar(aud) + ' محتاجة التسجيل الصوتي' : '');
      /* the term's own totals stay on the page: they are the numbers he checks */
      para.textContent = line + ' — Term ' + ar(CUR.term) + ': ' + (state.counts || '');
      lessonsOf(u).forEach(function (n, k) { body.appendChild(sheet(u, n, k)); });
    }

    /* one accordion per lesson, the same .hub-sheet the prep grades open onto their questions */
    function sheet(u, n, k) {
      var items = (u.items || []).filter(function (i) { return +i.lesson === n; });
      var wrap = el('div', 'hub-sheet hub-sec hub-' + COLORS[k % COLORS.length]);
      wrap.style.marginBottom = '10px';
      wrap.setAttribute('data-lesson', String(n));
      var btn = el('button', 'hub-sheet-btn');
      btn.type = 'button';
      btn.setAttribute('aria-expanded', 'false');
      btn.appendChild(el('span', 'hub-secnum', ar(n)));
      var mid = el('div');
      mid.style.cssText = 'flex:1 1 0%;min-width:0;text-align:start';
      var st = el('strong', null, lessonTitle(u, n) || ('درس ' + ar(n)));
      st.dir = 'auto';
      st.style.cssText = 'display:block;text-align:start;overflow-wrap:anywhere';
      var sm = el('small', null, 'أسئلة الوزارة — ' + ar(items.length) + ' سؤال');
      sm.dir = 'rtl';
      sm.style.cssText = 'display:block;margin-top:3px;opacity:.75;font-weight:400;text-align:right';
      mid.appendChild(st); mid.appendChild(sm);
      btn.appendChild(mid);
      var cnt = el('span', null, ar(items.length) + ' سؤال');
      cnt.style.cssText = 'white-space:nowrap;flex-shrink:0';
      btn.appendChild(cnt);
      var pm = el('span', null, '+');
      pm.setAttribute('aria-hidden', 'true');
      btn.appendChild(pm);
      var bd = el('div');
      bd.style.cssText = 'padding:0 12px 12px;background:#fff;display:none';
      items.forEach(function (it) { bd.appendChild(qcard(it)); });
      btn.addEventListener('click', function () {
        var open = bd.style.display === 'none';
        bd.style.display = open ? 'block' : 'none';
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        pm.textContent = open ? '−' : '+';
      });
      wrap.appendChild(btn); wrap.appendChild(bd);
      return wrap;
    }

    function note(txt) { return el('p', 'fpara', txt); }

    /* the feedback the platform gives every marked question: the mascot and one line */
    function feedback(ok, right, idx) {
      var fb = el('div', 'hub-fb ' + (ok ? 'ok' : 'no'));
      var img = document.createElement('img');
      img.src = '/assets/mascot-BJlTcW0x.jpg';
      img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      img.width = 52; img.height = 52; img.className = 'hub-mascot';
      fb.appendChild(img);
      var d = el('div');
      d.appendChild(el('strong', null, ok ? 'برافو عليك!' : 'قريب! حاول تاني في السؤال الجاي'));
      /* the right option is named with its own letter, exactly as the prep cards name it */
      var label = idx > -1 ? String.fromCharCode(97 + idx) + '. ' + right : right;
      var x = el('div', 'hub-fbx', ok ? 'إجابة صح.' : ('الإجابة الصح: ' + iso(label)));
      x.dir = 'auto';
      d.appendChild(x);
      fb.appendChild(d);
      return fb;
    }

    function qcard(it) {
      var box = el('div', 'hub-q');
      var kind = String(it.kind || '');
      var noMark = it.answer_source === 'none' || it.answer == null || it.answer === '' || it.answer === 'none';
      var isText = kind === 'passage';
      var isTalk = kind === 'discussion';
      var needsAudio = it.audio_required === true;
      var opts = it.options || [];
      var done = false;

      var q = el('div', 'hub-qline');
      q.dir = 'auto';
      if (it.page) {
        var pg = el('small', null, kindLabel(kind) + ' · صفحة ' + ar(it.page));
        pg.style.cssText = 'display:block;opacity:.6;font-weight:400;margin-bottom:4px';
        q.appendChild(pg);
      }
      q.appendChild(document.createTextNode(it.prompt || ''));
      box.appendChild(q);

      if (opts.length && !noMark && !needsAudio && !isText && !isTalk) {
        var list = el('div', 'hub-opts');
        list.dir = 'ltr';
        opts.forEach(function (o, j) {
          var b = el('button', 'hub-opt', o);
          b.type = 'button'; b.dir = 'auto';
          b.addEventListener('click', function () {
            if (done) return;
            done = true;
            var right = answerIndex(it, opts);
            [].slice.call(list.children).forEach(function (x, k) {
              x.disabled = true;
              if (k === right) x.classList.add('is-right');
              else if (k === j) x.classList.add('is-wrong');
            });
            box.appendChild(feedback(j === right, right > -1 ? opts[right] : it.answer, right));
          });
          list.appendChild(b);
        });
        box.appendChild(list);
        return box;
      }

      if (isText) { box.appendChild(note('نص للقراءة — مش سؤال')); return box; }
      if (isTalk) { box.appendChild(note('للنقاش — مفيش إجابة واحدة صح')); return box; }
      if (needsAudio) box.appendChild(note('محتاج التسجيل الصوتي — مش منشور'));
      else if (noMark) { box.appendChild(note('سؤال مفتوح — مفيش إجابة واحدة صح')); return box; }

      var act = el('div', 'hub-actions');
      var rev = el('button', 'hub-mini', needsAudio ? 'شوف الإجابة (من سكريبت الكتاب)' : 'شوف الإجابة');
      rev.type = 'button';
      rev.addEventListener('click', function () {
        if (done) return;
        done = true;
        var src = it.answer_source === 'ours' ? ' (معنى من عندنا)' : '';
        var w = el('div', 'hub-why ok', iso(it.answer) + src);
        w.dir = 'auto';
        box.appendChild(w);
        rev.disabled = true;
      });
      act.appendChild(rev);
      box.appendChild(act);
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
      var b = chip('Term ' + ar(t), t === 1 ? 'purple' : 'teal');
      b.addEventListener('click', function () { drawTerm(t); });
      tChips.appendChild(b);
    });

    drawTerm(1);
    bookCard(card, sec);
  }

  /* A grade page carries that grade's content and nothing from الرئيسية. Whatever else the app
     draws into this card on this route (the teacher card) is hidden here, not removed - and it
     is hidden again on every pass, because the app re-renders that block after this layer has
     already drawn. */
  function hideExtras(card, sec) {
    if (!card || !sec) return;
    [].slice.call(card.children).forEach(function (c) {
      if (c === sec || c.tagName === 'HEADER' || c.tagName === 'NAV' || c.classList.contains('hub-credit')) return;
      if (c.style.getPropertyValue('display') === 'none') return;
      c.style.setProperty('display', 'none', 'important');
    });
  }

  /* المعاصر sits beside the ministry book as its own book, the way the prep grades carry it:
     a card saying what is inside and a button to the book screen. Nothing is drawn until the
     book's own files exist, so while they are absent the page is exactly as it was - no empty
     card, no zero counts, nothing to explain. */
  function bookCard(card, sec) {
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
      /* the book is being built in two halves: say which half is in, plainly */
      box.appendChild(el('div', 'fd-s3-bd', 'الوحدات ٤–٦ ومراجعة ٢ موجودة، والوحدات ١–٣ لسه بتتبني.'));
      var a = el('a', 'fd-s3-bbtn', 'افتح كتاب المعاصر');
      a.href = '/book.html?g=sec3';
      box.appendChild(a);
      sec.appendChild(box);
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
    hideExtras(document.querySelector('.fcard'), document.getElementById('fd-sec3'));
  }
  window.addEventListener('hashchange', function () { soon(250); setTimeout(run, 900); });
  var root = document.getElementById('root');
  if (root && window.MutationObserver) new MutationObserver(function () { soon(600); }).observe(root, { childList: true, subtree: true });
  setTimeout(run, 600); setTimeout(run, 1600);
})();
