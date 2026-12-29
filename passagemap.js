/* فصلنا passage map: put a reading lesson's passage directly above the questions
   of the sheet that asks about it. Data: passage-map.json (English text only),
   scraped from the app's own passage screens. Inserted only on a confident match;
   anything ambiguous is left untouched. */
(function () {
  if (window.__fdPassageMap) return;
  window.__fdPassageMap = 1;

  var map = null, loading = null, used = {};
  function load() {
    if (!loading) {
      loading = fetch('/passage-map.json')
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
      var c = chips[i].className || '';
      if (c.indexOf('is-on') >= 0 || /(^|\s)on(\s|$)/.test(c)) { on = chips[i]; break; }
    }
    if (!on && chips.length) on = chips[0];
    if (!on) return null;
    var t = on.innerText || '';
    var n = /(\d+)/.exec(t);
    if (!n) return null;
    return (/مراجعة|review/i.test(t) ? 'r' : 'u') + n[1];
  }

  function words(s) {
    var out = {}, m, re = /[A-Za-z]{4,}/g;
    while ((m = re.exec(s || ''))) out[m[0].toLowerCase()] = 1;
    return out;
  }

  function score(passageText, sheetText) {
    var pw = words(passageText), sw = words(sheetText), n = 0;
    for (var k in pw) if (sw[k]) n++;
    return n;
  }

  function pick(list, sheetText, lessonSheet) {
    if (!list || !list.length) return null;
    if (lessonSheet) {
      var kept = [];
      for (var q = 0; q < list.length; q++) {
        if (!/test|sample|exam|azhar/i.test(list[q].t || '')) kept.push(list[q]);
      }
      if (kept.length) list = kept;
    }
    if (list.length === 1) return list[0];
    var best = null, bestS = -1, secondS = -1, second = null;
    for (var i = 0; i < list.length; i++) {
      var s = score(list[i].x, sheetText);
      if (s > bestS) { secondS = bestS; second = best; bestS = s; best = list[i]; }
      else if (s > secondS) { secondS = s; second = list[i]; }
    }
    if (bestS >= 4 && bestS >= secondS * 1.4) return best;
    /* a sheet covering two lessons: if the best match also has clearly the longer
       reading text, it is the comprehension passage and the other is the short one */
    if (bestS >= 3 && bestS >= secondS * 1.2 && second && best.x.length >= second.x.length * 1.4) return best;
    if (bestS >= 3 && !second) return best;
    return null;
  }

  function block(entry) {
    var d = document.createElement('div');
    d.setAttribute('data-fd-passage', '1');
    d.setAttribute('dir', 'ltr');
    d.style.cssText = 'background:#fffaf0;border:2px solid #f0e2c4;border-radius:16px;padding:14px 16px;' +
      'margin:10px 0 14px;text-align:left;color:#2b2340;line-height:1.75';
    var h = document.createElement('div');
    h.setAttribute('dir', 'rtl');
    h.textContent = 'القطعة: ' + entry.t + (entry.p ? ' — صفحة ' + entry.p : '');
    h.style.cssText = 'font-weight:800;font-size:14px;color:#8a6d1f;margin-bottom:8px';
    d.appendChild(h);
    var ps = String(entry.x || '').split(/\n{2,}/);
    for (var i = 0; i < ps.length; i++) {
      if (!ps[i].trim()) continue;
      var p = document.createElement('p');
      p.textContent = ps[i].trim();
      p.style.cssText = 'margin:0 0 10px;font-size:15px';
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
    var byUnit = map[g][uk];
    if (!byUnit) return;
    var sheets = document.querySelectorAll('.hub-sheet');
    for (var i = 0; i < sheets.length; i++) {
      var s = sheets[i];
      var btn = s.querySelector(':scope > button.hub-sheet-btn');
      if (!btn) continue;
      if (s.querySelector('[data-fd-passage]')) continue;
      var head = btn.innerText || '';
      var mm = /Lessons?\s*([0-9][0-9\s&,and]*)/i.exec(head);
      var lessons = mm ? (mm[1].match(/\d+/g) || []) : [];
      var reading = /reading|passage|comprehension|القطعة|فهم القطعة/i.test(head);
      var list = null;
      if (Array.isArray(byUnit)) {
        list = byUnit;
      } else if (lessons.length === 1 && byUnit[lessons[0]]) {
        /* the sheet names one lesson: that lesson's passages are the candidates,
           and inside one lesson the longest text is the reading itself */
        var one = [];
        for (var ci = 0; ci < byUnit[lessons[0]].length; ci++) {
          var cand = byUnit[lessons[0]][ci];
          if (/writing|model|task/i.test(cand.t || '')) continue;
          one.push(cand);
        }
        if (one.length > 1) {
          one.sort(function (a, b) { return (b.x || '').length - (a.x || '').length; });
          /* the reading is the long text of the lesson; a model or a short
             dialogue in the same lesson is not the passage to show */
          if ((one[0].x || '').length >= (one[1].x || '').length * 1.4) one = one.slice(0, 1);
        }
        list = one;
      } else if (false) {
        /* the sheet names one lesson and that lesson has exactly one passage:
           the label decides, no word-overlap needed */
        list = byUnit[lessons[0]];
      } else if (lessons.length) {
        var acc = [];
        for (var li = 0; li < lessons.length; li++) {
          if (byUnit[lessons[li]]) acc = acc.concat(byUnit[lessons[li]]);
        }
        if (acc.length) list = acc;
      }
      if (!list) continue;
      var body = null;
      for (var j = 0; j < s.children.length; j++) {
        var kid = s.children[j];
        if (kid !== btn && kid.querySelector && kid.querySelector('.hub-q')) body = kid;
      }
      if (!body || body.offsetParent === null) continue;
      var bodyTxt = body.innerText || '';
      if (!reading && !/passage|according to|the text|the writer|القطعة/i.test(bodyTxt)) continue;
      var entry = pick(list, head + ' ' + bodyTxt, /^\s*\d+\s*Lesson/i.test(head));
      if (!entry) continue;
      /* one passage belongs to one question set: never show the same passage
         above two different sheets of the same unit */
      var key = g + '|' + uk + '|' + entry.t;
      used[key] = used[key] || {};
      var owners = Object.keys(used[key]);
      if (owners.length && owners.indexOf(head) < 0) continue;
      used[key][head] = 1;
      s.insertBefore(block(entry), body);
    }
  }

  load().then(apply);
  document.addEventListener('click', function () { setTimeout(apply, 120); }, true);
  try {
    new MutationObserver(apply).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();
