/* أولى إعدادي — نص كل فصل من القصة فوق أول سؤال فيه.
   المصدر elmoasser-story-prep1.json: نص الكتاب بالحرف، مفيش حاجة مكتوبة من عندنا.
   الشكل اللي اتوافق عليه: بلوك واحد لكل فصل، بيتفتح في نفس الصفحة، والجدول جوّه البلوك،
   ويفضل مفتوح لنفس الفصل بعد كده. */
(function () {
  var ORD = { 1: 'الأول', 2: 'الثاني', 3: 'الثالث' };
  var opened = {};          /* chapter -> true, so a re-render keeps the block open */
  var BUILD = '';
  try {
    var me = document.currentScript || (function () {
      var ss = document.querySelectorAll('script[src*="fd-storytext-prep1"]');
      return ss[ss.length - 1];
    })();
    var m = me && /[?&]v=(\d+)/.exec(me.src || '');
    if (m) BUILD = m[1];
  } catch (e) {}

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function blockFor(c) {
    var ord = ORD[c.chapter_in_story] || String(c.chapter_in_story);
    var det = document.createElement('details');
    det.className = 'fd-storytext';
    det.setAttribute('data-ch', c.story + '|' + c.chapter_in_story);
    det.style.cssText = 'margin:10px 0;border:1px solid #d9cffa;border-radius:14px;background:#faf8ff;overflow:hidden';
    if (opened[det.getAttribute('data-ch')]) det.open = true;

    var sum = document.createElement('summary');
    sum.style.cssText = 'cursor:pointer;padding:10px 12px;font-weight:800;color:#3b2a72;font-size:15px;list-style:none';
    sum.innerHTML = 'نص الفصل ' + esc(ord) + ' — ' + esc(c.title) +
      '<span style="float:left;font-weight:700;font-size:12.5px;color:#6b5fa8">اقرا النص</span>';
    det.appendChild(sum);

    var body = document.createElement('div');
    body.style.cssText = 'padding:0 12px 12px';

    (c.paragraphs || []).forEach(function (p) {
      var d = document.createElement('p');
      d.dir = 'ltr';
      d.style.cssText = 'margin:0 0 9px;font-size:14px;line-height:1.75;text-align:left;direction:ltr;color:#241a45';
      d.textContent = p;
      body.appendChild(d);
    });

    if (c.glossary && c.glossary.length) {
      var t = document.createElement('table');
      t.style.color='#241a45';
      t.style.cssText = 'width:100%;border-collapse:collapse;margin-top:6px;font-size:13.5px';
      var hr = document.createElement('tr');
      ['الكلمة', 'المعنى'].forEach(function (h) {
        var th = document.createElement('th');
        th.textContent = h;
        th.style.cssText = 'text-align:right;padding:6px 8px;background:#efe8ff;color:#3b2a72;font-size:12.5px';
        hr.appendChild(th);
      });
      t.appendChild(hr);
      c.glossary.forEach(function (g) {
        var tr = document.createElement('tr');
        var a = document.createElement('td');
        a.dir = 'ltr';
        a.style.cssText = 'padding:6px 8px;border-top:1px solid #e6dfff;text-align:left;font-weight:700;color:#3b2a72';
        a.textContent = g.word;
        var b = document.createElement('td');
        b.style.cssText = 'padding:6px 8px;border-top:1px solid #e6dfff;text-align:right;color:#241a45;font-weight:600';
        b.textContent = g.ar || '';
        tr.appendChild(a); tr.appendChild(b);
        t.appendChild(tr);
      });
      body.appendChild(t);
    }

    if (c.printed_pages && c.printed_pages.length) {
      var src = document.createElement('div');
      src.style.cssText = 'margin-top:8px;font-size:11.5px;color:#6b5fa8';
      src.textContent = 'الكتاب المطبوع · صفحة ' + c.printed_pages.join(' و');
      body.appendChild(src);
    }

    det.appendChild(body);
    det.addEventListener('toggle', function () {
      if (det.open) opened[det.getAttribute('data-ch')] = true;
      else delete opened[det.getAttribute('data-ch')];
    });
    return det;
  }

  function place(chapters) {
    if (document.querySelector('.fd-storytext')) {
      /* a re-render may have removed the cards under an existing block; keep the state only */
    }
    var metas = [].slice.call(document.querySelectorAll('.meta'));
    chapters.forEach(function (c) {
      var key = c.story + '|' + c.chapter_in_story;
      if (document.querySelector('.fd-storytext[data-ch="' + key + '"]')) return;
      var prefix = 'Story: ' + c.story + ' (Chapter ' + c.chapter_in_story + ')';
      var hit = null;
      for (var i = 0; i < metas.length; i++) {
        if (String(metas[i].textContent || '').trim().indexOf(prefix) === 0) { hit = metas[i]; break; }
      }
      if (!hit) return;
      var card = hit.closest ? (hit.closest('.card,.row,.item,.q,.hub-q') || hit.parentNode.parentNode) : hit.parentNode.parentNode;
      if (!card || !card.parentNode) return;
      card.parentNode.insertBefore(blockFor(c), card);
    });
  }

  function start(d) {
    var g = (/[?&]g=([a-z0-9]+)/i.exec(location.search) || [])[1] || '';
    if (g !== 'prep1') return;
    var chapters = d.chapters || [];
    place(chapters);
    /* the page re-renders its list on every filter change; the blocks go back in */
    var host = document.body;
    var t = null;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () { place(chapters); }, 250);
    }).observe(host, { childList: true, subtree: true });
  }

  fetch('/elmoasser-story-prep1.json' + (BUILD ? '?v=' + BUILD : ''), { cache: 'force-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d && d.chapters) start(d); })
    .catch(function () {});
})();
