/* القواعد — ثالثة ثانوي: one section of its own in the sec3 row, drawn straight from
   elmoasser-grammar-sec3.json. Every heading, rule, example and page number is the book's own;
   the only thing this file decides is the order on the screen. Where the book prints no key the
   item says so, in the book's own note, instead of passing our answer off as the book's. */
(function () {
  'use strict';
  if (window.__fdGramSec3) return;
  window.__fdGramSec3 = 1;
  var BUILD = (document.currentScript && /[?&]v=([^&]+)/.exec(document.currentScript.src) || [])[1] || '1';
  var GR = null, unit = 1;
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  /* Latin digits belong inside English text, so every English line this page draws is marked
     data-fd-nolatin: the numeral rule skips it instead of turning "Mini Test 1" into "Mini Test ١". */
  function ltr(e) { e.dir = 'ltr'; e.style.textAlign = 'left'; e.setAttribute('data-fd-nolatin', ''); return e; }

  function block(b) {
    var box = el('div', 'blk');
    var label = b.label || (b.n != null ? (typeof b.n === 'number' ? ar(b.n) + '. ' : b.n + ' ') + (b.rule_ar || '') : '');
    if (b.label || b.n != null) {
      var l = el('p', 'lbl');
      if (b.label) l.textContent = b.label;
      else l.textContent = (typeof b.n === 'number' ? ar(b.n) + '. ' : String(b.n) + ' ') + (b.rule_ar || '');
      box.appendChild(l);
    }
    if (b.rule_ar && b.label) box.appendChild(el('p', 'ar', b.rule_ar));
    if (b.sub) box.appendChild(el('p', 'ar', b.sub));
    if (b.rule_en) box.appendChild(ltr(el('p', 'en', b.rule_en)));
    if (b.examples && b.examples.length) {
      var ul = el('ul', 'ex'); ul.setAttribute('data-fd-nolatin', '');
      b.examples.forEach(function (x) { ul.appendChild(el('li', null, x)); });
      box.appendChild(ul);
    }
    return box;
  }


  /* خريطة القواعد: a drawn map of the unit's grammar, built only from what the book already gave us -
     the headings of its explanation sections, the printed page each sits on, and the first lines of
     each rule box. Any topic the book lists that has no section of its own gets its own branch with
     no page, so no heading of the book is dropped to make the map look tidy. */
  function mapNode(unit, u) {
    var box = el('div', 'gmap');
    var root = el('div', 'gmap-root');
    root.appendChild(el('div', 'gmap-ut', 'خريطة قواعد الوحدة ' + ar(unit)));
    root.appendChild(el('div', 'gmap-sub', ar((u.explanation || []).length) + ' قاعدة · عناوين الكتاب وصفحاته'));
    box.appendChild(root);
    var list = el('div', 'gmap-branches');
    var heads = [];
    (u.explanation || []).forEach(function (sec) {
      heads.push(String(sec.heading || '').toLowerCase());
      var br = el('div', 'gmap-br');
      var head = el('div', 'gmap-bh');
      head.appendChild(el('span', 'gmap-dot'));
      head.appendChild(ltr(el('span', 'gmap-h', sec.heading || '')));
      if (sec.printed_page) head.appendChild(el('span', 'pg', 'ص ' + ar(sec.printed_page)));
      br.appendChild(head);
      var leaves = el('div', 'gmap-leaves');
      (sec.blocks || []).slice(0, 4).forEach(function (b) {
        var txt = b.label || b.rule_en || b.rule_ar || '';
        var full = String(txt).replace(/\s+/g, ' ');
        txt = full.length > 96 ? full.slice(0, 96).replace(/\s+\S*$/, '') + '…' : full;
        if (!txt) return;
        var lf = el('div', 'gmap-lf');
        if (b.label || b.rule_en) { lf.dir = 'ltr'; lf.style.textAlign = 'left'; lf.setAttribute('data-fd-nolatin', ''); }
        lf.textContent = txt;
        leaves.appendChild(lf);
      });
      if (leaves.children.length) br.appendChild(leaves);
      list.appendChild(br);
    });
    /* A topic counts as covered when its words are the heading's words. The book prints the two
       slightly differently ("The difference between the present perfect simple and the present
       perfect continuous" as a topic, "4 The difference between the present perfect simple and
       continuous" as a heading), so exact string matching drew the same branch twice. */
    function words(x) {
      return String(x).toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(function (w) {
        return w && ['the', 'a', 'an', 'and', 'of', 'to', 'in', 'on', 'for', 'with'].indexOf(w) < 0;
      });
    }
    (u.topics || []).forEach(function (t) {
      var tw = words(t);
      var covered = heads.some(function (h) {
        var hw = words(h);
        if (!hw.length || !tw.length) return false;
        var hit = tw.filter(function (w) { return hw.indexOf(w) > -1; }).length;
        return hit / tw.length >= 0.85;
      });
      if (covered) return;
      var br = el('div', 'gmap-br gmap-br--topic');
      var head = el('div', 'gmap-bh');
      head.appendChild(el('span', 'gmap-dot'));
      head.appendChild(ltr(el('span', 'gmap-h', t)));
      br.appendChild(head);
      list.appendChild(br);
    });
    box.appendChild(list);
    return box;
  }

  function render() {
    var body = document.getElementById('body');
    body.innerHTML = '';
    if (!GR) { body.appendChild(el('p', 'note', 'بنحمّل…')); return; }
    var u = GR.units[String(unit)];
    if (!u) { body.appendChild(el('p', 'note', 'الوحدة دي لسه مش متاحة')); return; }

    var card = el('div', 'u');
    var h2 = ltr(el('h2', null, u.unit_title || ''));
    card.appendChild(h2);
    var bits = ['الوحدة ' + ar(unit)];
    if (u.printed_pages) bits.push('صفحات المعاصر ' + ar(u.printed_pages));
    if (u.sb_pages) bits.push('كتاب الوزارة ' + ar(String(u.sb_pages).replace(/\s*[:–—]\s*/g, ' - ').replace(/\s*-\s*/g, '-')));
    card.appendChild(el('p', 'meta', bits.join(' · ')));

    card.appendChild(mapNode(unit, u));

    (u.explanation || []).forEach(function (s) {
      var sec = el('div', 'sec');
      var h3 = ltr(el('h3', null, s.heading || ''));
      if (s.printed_page) h3.appendChild(el('span', 'pg', 'ص ' + ar(s.printed_page)));
      sec.appendChild(h3);
      (s.blocks || []).forEach(function (b) { sec.appendChild(block(b)); });
      card.appendChild(sec);
    });
    body.appendChild(card);

    var printedNote = GR.printed_note_ar || 'إجابة مطبوعة في الكتاب';
    var workedNote = GR.worked_note_ar || 'الكتاب مابيعرضش إجابة للتمرين ده، والإجابة اللي فوق إحنا اللي حليناها';
    (u.exercises || []).forEach(function (set) {
      var box = el('div', 'u');
      var t = ltr(el('div', 'settitle', (set.title || 'تمرين') + (set.instruction ? ' — ' + set.instruction : '')));
      if (set.printed_page) t.appendChild(el('span', 'pg', 'ص ' + ar(set.printed_page)));
      box.appendChild(t);
      var done = 0, right = 0, counter = el('p', 'meta', '');
      function tick() { counter.textContent = 'صح ' + ar(right) + ' من ' + ar(done); }
      (set.items || []).forEach(function (it) {
        var q = el('div', 'q');
        var qn = el('span', 'qn', ar(it.n != null ? it.n : 0));
        q.appendChild(qn);
        q.appendChild(ltr(el('div', 'stem', it.stem || '')));
        var src = el('p', 'src', '');
        var picked = false;
        var keys = it.options ? Object.keys(it.options) : [];
        keys.forEach(function (k) {
          var b = el('button', 'opt', k + ') ' + it.options[k]);
          b.type = 'button';
          b.addEventListener('click', function () {
            if (picked) return;
            picked = true;
            done++;
            var ok = (it.answer === k);
            if (ok) { b.classList.add('right'); right++; }
            else {
              b.classList.add('wrong');
              [].slice.call(q.querySelectorAll('.opt')).forEach(function (o) {
                if (o.textContent.slice(0, 1) === String(it.answer)) o.classList.add('right');
              });
            }
            src.textContent = 'الإجابة: ' + it.answer + ' — ' + (it.answer_source === 'printed' ? printedNote : workedNote);
            tick();
          });
          q.appendChild(b);
        });
        q.appendChild(src);
        box.appendChild(q);
      });
      tick();
      box.appendChild(counter);
      body.appendChild(box);
    });
  }

  function chips() {
    var row = document.getElementById('units');
    row.innerHTML = '';
    Object.keys(GR.units || {}).sort(function (a, b) { return +a - +b; }).forEach(function (k) {
      var b = el('button', 'chip' + (+k === unit ? ' on' : ''), 'وحدة ' + ar(k));
      b.type = 'button';
      b.addEventListener('click', function () {
        unit = +k;
        [].slice.call(row.children).forEach(function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        render();
        window.scrollTo(0, 0);
      });
      row.appendChild(b);
    });
  }

  fetch('/elmoasser-grammar-sec3.json?v=' + BUILD, { cache: 'force-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { GR = d; if (GR && GR.units) { chips(); render(); } else { document.getElementById('body').appendChild(el('p', 'note', 'مفيش بيانات قواعد')); } })
    .catch(function () { document.getElementById('body').appendChild(el('p', 'note', 'مش قدرنا نحمّل القواعد')); });
})();
