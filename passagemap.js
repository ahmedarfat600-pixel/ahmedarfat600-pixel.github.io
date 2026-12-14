/* فصلنا passage map: on a question sheet that belongs to a reading lesson, show that
   lesson's passage above its questions. Data comes from passage-map.json (scraped from
   the app's own passage screens). Only inserted when exactly one passage matches
   grade + unit + lesson; anything ambiguous is left untouched. */
(function () {
  if (window.__fdPassageMap) return;
  window.__fdPassageMap = 1;

  var map = null, loading = null;
  function load() {
    if (!loading) {
      loading = fetch('/passage-map.json', { cache: 'force-cache' })
        .then(function (r) { return r.json(); })
        .then(function (j) { map = j || {}; return map; })
        .catch(function () { map = {}; return map; });
    }
    return loading;
  }

  function grade() {
    var m = /#\/(prep1|prep2|prep3|prim6)\b/.exec(location.hash);
    return m ? m[1] : null;
  }

  function unitKey() {
    var chips = document.querySelectorAll('.hub-chips button');
    var on = null;
    for (var i = 0; i < chips.length; i++) {
      if (chips[i].className.indexOf('is-on') >= 0 || chips[i].className.indexOf('on') >= 0) { on = chips[i]; break; }
    }
    if (!on && chips.length) on = chips[0];
    if (!on) return null;
    var t = on.innerText || '';
    var n = /(\d+)/.exec(t);
    if (!n) return null;
    var review = /مراجعة|review/i.test(t);
    return (review ? 'r' : 'u') + n[1];
  }

  function style(el, s) { for (var k in s) el.style[k] = s[k]; }

  function block(entry) {
    var d = document.createElement('div');
    d.setAttribute('data-fd-passage', '1');
    d.setAttribute('dir', 'ltr');
    style(d, { background: '#fffaf0', border: '2px solid #f0e2c4', borderRadius: '16px',
      padding: '14px 16px', margin: '10px 0 14px', textAlign: 'left', color: '#2b2340',
      fontFamily: 'inherit', lineHeight: '1.75' });
    var h = document.createElement('div');
    h.setAttribute('dir', 'rtl');
    h.textContent = 'القطعة: ' + entry.title + (entry.page ? ' — صفحة ' + entry.page + ' في كتاب الطالب' : '');
    style(h, { fontWeight: '800', fontSize: '14px', color: '#8a6d1f', marginBottom: '8px' });
    d.appendChild(h);
    var ps = String(entry.text || '').split(/\n{2,}/);
    for (var i = 0; i < ps.length; i++) {
      var seg = ps[i].trim();
      if (!seg) continue;
      var ar = (seg.match(/[\u0600-\u06FF]/g) || []).length;
      if (ar > seg.length * 0.35) continue;
      var p = document.createElement('p');
      p.textContent = seg;
      style(p, { margin: '0 0 10px', fontSize: '15px' });
      d.appendChild(p);
    }
    return d;
  }

  function apply() {
    if (!map) return;
    var g = grade();
    if (!g || !map[g]) return;
    var uk = unitKey();
    if (!uk) return;
    var byLesson = map[g][uk];
    if (!byLesson) return;
    var sheets = document.querySelectorAll('.hub-sheet');
    for (var i = 0; i < sheets.length; i++) {
      var s = sheets[i];
      var btn = s.querySelector(':scope > button.hub-sheet-btn');
      if (!btn) continue;
      var m = /Lesson\s*(\d+)/i.exec(btn.innerText || '');
      if (!m) continue;
      var list = byLesson[m[1]];
      if (!list || list.length !== 1) continue;
      var entry = list[0];
      var body = null;
      for (var j = 0; j < s.children.length; j++) {
        if (s.children[j] !== btn && s.children[j].querySelector && s.children[j].querySelector('.hub-q')) body = s.children[j];
      }
      if (!body || body.offsetParent === null) continue;
      var bodyTxt = (body.innerText || '');
      if (!/passage|according to|the text|the writer|القطعة|Read the/i.test(bodyTxt)) continue;
      if (s.querySelector('[data-fd-passage]')) continue;
      s.insertBefore(block(entry), body);
    }
  }

  load().then(apply);
  try {
    new MutationObserver(apply).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();
