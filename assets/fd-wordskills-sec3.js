/* مهارات الكلمات — ثالثة ثانوي. The book groups its word work under its own exercise headings
   (Definitions/Synonyms & Antonyms, Derivatives, Collocations, Expressions, Prepositions, Clear the
   Confusion, Vocabulary Study). Those 580 items already sit in the sec3 bank; this page gives them
   the section they never had. Section names, pages and keys are the book's; the Arabic why-line is
   ours and says so. */
(function () {
  'use strict';
  if (window.__fdWSsec3) return;
  window.__fdWSsec3 = 1;
  var BUILD = (document.currentScript && /[?&]v=([^&]+)/.exec(document.currentScript.src) || [])[1] || '1';
  var ROWS = null, unit = 1;
  var WANT = /synonym|antonym|definition|deriv|vocabulary study|collocation|expression|preposition|clear the confusion/i;
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ltr(e) { e.dir = 'ltr'; e.style.textAlign = 'left'; e.setAttribute('data-fd-nolatin', ''); return e; }
  /* The book's own section names, kept apart: several of its sets share the long heading
     "Exercise On Definitions, Synonyms & Antonyms", and only the tail after the dash says which
     of the three it is. Read the tail first, or every set collapses into Antonyms. */
  function grp(r) {
    var s = r.section || '';
    var tail = (/[-–—]\s*(.+)$/.exec(s) || [])[1] || '';
    if (/clear the confusion/i.test(s)) return 'Vocabulary Study — Clear the Confusion';
    if (/deriv/i.test(s)) return 'Vocabulary Study — Derivatives';
    if (/colloc/i.test(s)) return 'Vocabulary Study — Collocations';
    if (/expression/i.test(s)) return 'Vocabulary Study — Expressions';
    if (/preposition/i.test(s)) return 'Vocabulary Study — Prepositions';
    if (/antonym/i.test(tail)) return 'Definitions, Synonyms & Antonyms — Antonyms';
    if (/synonym/i.test(tail)) return 'Definitions, Synonyms & Antonyms — Synonyms';
    if (/definition/i.test(tail)) return 'Definitions, Synonyms & Antonyms — Definitions';
    /* no tail: the heading is the book's heading, printed as it prints it */
    if (/antonym|synonym|definition/i.test(s)) return s;
    return s || 'Vocabulary Study';
  }
  function render() {
    var body = document.getElementById('body'); body.innerHTML = '';
    if (!ROWS) { body.appendChild(el('p', 'note', 'بنحمّل…')); return; }
    var mine = ROWS.filter(function (r) { return +r.u === unit; });
    if (!mine.length) { body.appendChild(el('p', 'note', 'الوحدة دي لسه مش متاحة')); return; }
    body.appendChild(affixBox(unit));
    var order = [], by = {};
    mine.forEach(function (r) { var k = grp(r); if (!by[k]) { by[k] = []; order.push(k); } by[k].push(r); });
    order.forEach(function (k) {
      var list = by[k], pages = {};
      list.forEach(function (r) { if (r.sb) pages[r.sb] = 1; });
      var box = el('div', 'sec');
      var h = ltr(el('h2', null, k));
      h.appendChild(el('span', 'pg', 'ص ' + ar(Object.keys(pages).join('، '))));
      box.appendChild(h);
      box.appendChild(el('p', 'meta', ar(list.length) + ' سؤال · وحدة ' + ar(unit) + ' · ' + (list[0].l ? 'الدرس ' + ar(list[0].l) : '')));
      list.forEach(function (r, i) {
        var q = el('div', 'q');
        q.appendChild(el('span', 'qn', ar(i + 1)));
        q.appendChild(ltr(el('div', 'stem', r.q || '')));
        var why = el('p', 'why', ''), picked = false;
        (r.o || []).forEach(function (opt, j) {
          var b = el('button', 'opt', String.fromCharCode(97 + j) + ') ' + opt);
          b.type = 'button';
          b.addEventListener('click', function () {
            if (picked) return;
            picked = true;
            var ok = j === r.a;
            b.classList.add(ok ? 'right' : 'wrong');
            if (!ok) [].slice.call(q.querySelectorAll('.opt')).forEach(function (o, k2) { if (k2 === r.a) o.classList.add('right'); });
            why.textContent = 'الإجابة: ' + (r.o[r.a] || '') + (r.why ? ' — ' + r.why : '');
          });
          q.appendChild(b);
        });
        q.appendChild(why);
        box.appendChild(q);
      });
      body.appendChild(box);
    });
  }
  /* The book prints a Prefixes & Suffixes table on its word-skills pages. Those tables are read off
     the printed pages into wordskills-affixes-sec3.json - the book's own word, affix, Function column
     and example. Nothing is added to them here, and a unit whose tables are not read yet says so
     rather than showing an empty box. */
  var AFF = null;
  /* Units 4-6 tables were read against the wrong PDF (a Grade 7 book), so their pages are unverified.
     The rows stay in wordskills-affixes-sec3.json untouched; only the display is held back until they
     are read again from the real 3rd-secondary book. */
  var VERIFIED_AFFIX = [1, 2, 3];
  function affixBox(u) {
    var box = el('div', 'sec');
    var h = el('h2', null, 'السوابق واللواحق — جدول الكتاب');
    box.appendChild(h);
    var tables = (VERIFIED_AFFIX.indexOf(+u) >= 0) ? (AFF && AFF.units && AFF.units[String(u)]) : null;
    if (!tables || !tables.length) {
      box.appendChild(el('p', 'meta', 'جداول الوحدة دي لسه ما اتقرتش من صفحات الكتاب.'));
      return box;
    }
    tables.forEach(function (t) {
      var cap = el('p', 'meta', 'صفحة ' + ar(t.printed_page) + ' · ' + ar(t.rows.length) + ' كلمة');
      box.appendChild(cap);
      var tb = el('table', 'aff');
      var hr = el('tr');
      ['Word', 'Prefix / Suffix', 'Function', 'Example'].forEach(function (x) { hr.appendChild(el('th', null, x)); });
      tb.appendChild(hr);
      t.rows.forEach(function (r) {
        var tr = el('tr');
        var c1 = el('td'); c1.appendChild(ltr(el('span', 'w', r.word))); c1.appendChild(el('span', 'wa', r.word_ar || '')); tr.appendChild(c1);
        var c2 = el('td'); c2.appendChild(ltr(el('span', 'af', r.affix))); tr.appendChild(c2);
        var c3 = el('td'); c3.appendChild(el('span', 'fn', r.function_ar || '')); tr.appendChild(c3);
        var c4 = el('td'); c4.appendChild(ltr(el('span', 'w', r.example))); c4.appendChild(el('span', 'wa', r.example_ar || '')); tr.appendChild(c4);
        tb.appendChild(tr);
      });
      box.appendChild(tb);
    });
    return box;
  }

  fetch('/elmoasser-questions-sec3.json?v=' + BUILD, { cache: 'force-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      ROWS = (d || []).filter(function (r) { return WANT.test(r.section || ''); });
      fetch('/wordskills-affixes-sec3.json?v=' + BUILD, { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (a) { AFF = a; render(); })
        .catch(function () { AFF = null; });
      if (!ROWS.length) { document.getElementById('body').appendChild(el('p', 'note', 'مفيش محتوى')); return; }
      var units = Object.keys(ROWS.reduce(function (m, r) { m[r.u] = 1; return m; }, {})).sort(function (a, b) { return +a - +b; });
      var row = document.getElementById('units'); row.innerHTML = '';
      units.forEach(function (u, i) {
        var b = el('button', 'chip' + (+u === unit ? ' on' : ''), 'وحدة ' + ar(u));
        b.type = 'button';
        b.addEventListener('click', function () {
          unit = +u;
          [].slice.call(row.children).forEach(function (c) { c.classList.remove('on'); });
          b.classList.add('on'); render(); window.scrollTo(0, 0);
        });
        row.appendChild(b);
      });
      render();
    })
    .catch(function () { document.getElementById('body').appendChild(el('p', 'note', 'مش قدرنا نحمّل التمارين')); });
})();
