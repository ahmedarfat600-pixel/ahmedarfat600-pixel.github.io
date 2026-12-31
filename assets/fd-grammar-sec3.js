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

    /* the mind map: the book's own topic headings for this unit, nothing added to them */
    var map = el('div', 'map');
    map.appendChild(ltr(el('div', 'root', (u.unit_title || '') + ' — ' + (GR.units[String(unit)].topics || []).length + ' topics')));
    (u.topics || []).forEach(function (t) { var br = el('div', 'br', t); br.setAttribute('data-fd-nolatin', ''); map.appendChild(br); });
    card.appendChild(map);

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
