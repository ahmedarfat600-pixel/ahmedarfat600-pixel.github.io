/* Faslna Routes Fix — additive only; deletes nothing, touches no photo.
   The bundle router has no /<grade>/mock, no /<grade>/assessments, no
   prim1-prim3 routes and no prep1/assess, so those hashes rendered blank;
   prep1 words can also render header-only. This layer renders those routes
   from the platform's existing data files, and keeps منهجي pointed at the
   student's own grade (profile "(سنتك)" tile / session) instead of prim4.
   Loaded BEFORE fd-layers-fix so the layers fix stays last. */
(function () {
  'use strict';
  if (window.__FDRF) return; window.__FDRF = 1;

  var GN = { prim1: 'أولى ابتدائي', prim2: 'تانية ابتدائي', prim3: 'تالتة ابتدائي',
    prim4: 'رابعة ابتدائي', prim5: 'خامسة ابتدائي', prim6: 'سادسة ابتدائي',
    prep1: 'أولى إعدادي', prep2: 'تانية إعدادي', prep3: 'تالتة إعدادي' };
  /* existing question files; prim1-3 have none -> word-card questions below */
  var QFILE = { prim4: 'elmoasser-questions-prim4.json', prim5: 'elmoasser-questions-prim5.json',
    prim6: 'elmoasser-questions-p6.json', prep1: 'elmoasser-questions-prep1.json',
    prep2: 'elmoasser-questions-prep2.json', prep3: 'elmoasser-questions-prep3.json' };
  /* existing assessment booklets (p1-p3 = prep, p4-p6 = prim) */
  var AFILE = { prim1: 'assess-prim1.json', prim2: 'assess-prim2.json', prim4: 'assess-p4.json',
    prim5: 'assess-p5.json', prim6: 'assess-p6.json', prep1: 'assess-p1.json',
    prep2: 'assess-p2.json', prep3: 'assess-p3.json' };
  var PASSRE = /according to (the )?(text|passage)|as mentioned in the (text|passage)/i;

  function route() { return (location.hash || '#/').replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean); }
  function query() { var q = {}; (location.hash.split('?')[1] || '').split('&').forEach(function (p) {
    var kv = p.split('='); if (kv[0]) q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); }); return q; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls;
    if (text != null) e.textContent = text; return e; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v); } catch (e) { return null; } }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fetchJSON(url) { return fetch('/' + url, { cache: 'force-cache' })
    .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function speak(t) { if (window.fdSay && window.fdSay(t)) return; try { var u = new SpeechSynthesisUtterance(String(t || ''));
    u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }

  /* ---------- منهجي -> student's own grade, never forced prim4 ---------- */
  function normGrade(v, depth) {
    if (v == null || depth > 3) return null;
    if (typeof v === 'object') {
      var keys = ['grade', 'gradeId', 'class', 'year', 'profile', 'student', 'user'];
      for (var i = 0; i < keys.length; i++) { var g = normGrade(v[keys[i]], depth + 1); if (g) return g; }
      return null;
    }
    var s = String(v).trim().toLowerCase();
    if (GN[s]) return s;
    var m = s.match(/prep\s*([1-3])/) || s.match(/^(?:p|prim|grade\s*)?([1-6])$/) || s.match(/prim\s*([1-6])/);
    if (m) return (s.indexOf('prep') > -1 ? 'prep' : 'prim') + m[1];
    for (var k in GN) if (s === GN[k]) return k;
    return null;
  }
  function studentGrade() {
    /* the home tile for the student's own year is labelled "(سنتك)" */
    var links = document.querySelectorAll('a[href^="#/"]');
    for (var i = 0; i < links.length; i++) {
      if ((links[i].textContent || '').indexOf('سنتك') > -1) {
        var g = normGrade((links[i].getAttribute('href') || '').replace(/^#\//, '').split('/')[0], 0);
        if (g) return g;
      }
    }
    try { var g2 = normGrade(JSON.parse(store('loc:session') || 'null'), 0); if (g2) return g2; } catch (e) {}
    return normGrade(store('fd-student-grade'), 0);
  }
  function syncStudentGrade() {
    var g = studentGrade(); if (!g) return;
    if (store('fd-student-grade') !== g) store('fd-student-grade', g);
    /* fd-menus-final / fd-simple / fd-topmenus all read fdt-grade for منهجي */
    if (store('fdt-grade') !== g) store('fdt-grade', g);
    document.querySelectorAll('.fdm-bottomnav a[data-k="book"]').forEach(function (a) {
      if (a.getAttribute('href') !== '#/' + g) a.setAttribute('href', '#/' + g); });
  }

  /* ---------- shared MCQ builder (mock + prim1-3 word assessments) ---------- */
  function mcqBox(title, sub, questions, grade, kind) {
    var box = el('section', 'fd-rf-card');
    box.appendChild(el('h2', null, title));
    var subEl = null;
    if (sub) { subEl = el('p', 'fd-rf-sub', sub); box.appendChild(subEl); }
    function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
    var W=['صفر','سؤال واحد','سؤالان','ثلاثة أسئلة','أربعة أسئلة','خمسة أسئلة','ستة أسئلة','سبعة أسئلة','ثمانية أسئلة','تسعة أسئلة','عشرة أسئلة','أحد عشر سؤالًا','اثنا عشر سؤالًا','ثلاثة عشر سؤالًا','أربعة عشر سؤالًا','خمسة عشر سؤالًا'];
    function wq(n){return W[n]||ar(n)+' سؤالًا'}
    var body = el('div'); box.appendChild(body);
    function render() {
      var qs = shuffle(questions).slice(0, 15), ans = {}, done = false;
      // the header must state the number the student actually gets
      if (subEl) subEl.textContent = wq(qs.length) + ' من منهج ' + GN[grade] + '، والتصحيح أول ما تسلّم.';
      body.innerHTML = '';
      var list = el('div'); body.appendChild(list);
      qs.forEach(function (x, i) {
        var q = el('div', 'fd-rf-q');
        var line = el('div', 'fd-rf-qline', (i + 1) + '. ' + x.q); line.dir = 'auto'; q.appendChild(line);
        x.o.forEach(function (o, j) {
          var b = el('button', 'fd-rf-opt', o); b.type = 'button'; b.dir = 'auto';
          b.addEventListener('click', function () {
            if (done) return; ans[i] = j;
            q.querySelectorAll('.fd-rf-opt').forEach(function (n) { n.classList.remove('fd-rf-sel'); });
            b.classList.add('fd-rf-sel');
          });
          q.appendChild(b);
        });
        var why = el('p', 'fd-rf-why'); why.hidden = true; q.appendChild(why);
        list.appendChild(q);
      });
      var foot = el('div', 'fd-rf-foot'); body.appendChild(foot);
      var submit = el('button', 'fd-rf-btn', 'سلّم الامتحان'); submit.type = 'button';
      submit.addEventListener('click', function () {
        if (done) return; done = true;
        var score = 0;
        qs.forEach(function (x, i) {
          if (ans[i] === x.a) score++;
          var q = list.children[i];
          q.querySelectorAll('.fd-rf-opt').forEach(function (b, j) {
            b.disabled = true;
            var tag = null;
            if (j === x.a) { b.classList.add('fd-rf-right'); tag = 'صح'; }
            else if (ans[i] === j) { b.classList.add('fd-rf-wrong'); tag = 'غلط'; }
            /* colour is not a label: say it in words too */
            if (tag) {
              var old = b.querySelector('.fd-rf-tag'); if (old && old.parentNode) old.parentNode.removeChild(old);
              var sp = el('span', 'fd-rf-tag', tag);
              b.appendChild(sp);
            }
          });
          if (x.why) { var w = q.querySelector('.fd-rf-why'); w.textContent = x.why; w.hidden = false; }
        });
        try { var ex = JSON.parse(store('fd-exams') || '[]');
          var cats = {}; cats[grade] = score + '/' + qs.length;
          ex.push({ ts: Date.now(), pct: Math.round(100 * score / qs.length), cats: cats, kind: kind });
          store('fd-exams', JSON.stringify(ex.slice(-50))); } catch (e) {}
        foot.innerHTML = '';
        foot.appendChild(el('p', 'fd-rf-score', 'النتيجة: ' + score + ' من ' + qs.length));
        /* the score belongs where he is looking, not at the bottom of a 4,900px card */
        var old=box.querySelector('.fd-rf-result'); if(old&&old.parentNode)old.parentNode.removeChild(old);
        var pct=Math.round(100*score/qs.length);
        var panel=el('div','fd-rf-result');
        panel.style.cssText='margin:12px 0 4px;padding:14px 16px;border-radius:16px;background:rgba(29,158,98,.12);border:1px solid rgba(29,158,98,.35);text-align:center';
        var big=el('div','fd-rf-score','النتيجة: '+ar(score)+' من '+ar(qs.length)+' — '+ar(pct)+'٪');
        big.style.cssText='font-size:22px;font-weight:900;line-height:1.5';
        panel.appendChild(big);
        panel.appendChild(el('p','fd-rf-why','يعني '+ar(score)+' إجابة صح من '+wq(qs.length).replace(/^سؤال/,'')+'، والتصحيح تحت كل سؤال.'));
        var anchor=subEl?subEl.nextSibling:box.children[1]||null;
        box.insertBefore(panel, anchor);
        panel.scrollIntoView({block:'center'});
        var again = el('button', 'fd-rf-btn', 'امتحان جديد'); again.type = 'button';
        again.addEventListener('click', render); foot.appendChild(again);
        window.scrollTo(0, 0);
      });
      foot.appendChild(submit);
    }
    render();
    return box;
  }
  function wordQuestions(rows) {
    var clean = (rows || []).filter(function (w) { return w && w.en && w.ar; });
    return clean.map(function (w) {
      var opts = shuffle(clean.filter(function (x) { return x.ar !== w.ar; })).slice(0, 3)
        .map(function (x) { return x.ar; });
      opts.push(w.ar); opts = shuffle(opts);
      return { q: 'What does "' + w.en + '" mean?', o: opts, a: opts.indexOf(w.ar),
        why: w.en + ' = ' + w.ar };
    }).filter(function (x) { return x.o.length > 1; });
  }
  function loadQuestions(grade) {
    if (QFILE[grade]) return fetchJSON(QFILE[grade]).then(function (rows) {
      return (rows || []).filter(function (x) {
        return x && x.q && x.o && x.o.length > 1 && typeof x.a === 'number' && !PASSRE.test(x.q); });
    });
    return fetchJSON('words-' + grade + '.json').then(wordQuestions);
  }

  /* ---------- #/<grade>/mock ---------- */
  function mockPage(grade) {
    var root = document.getElementById('root');
    if (!root || document.getElementById('fd-rf-mock')) return;
    var box = el('section', 'fd-rf-card'); box.id = 'fd-rf-mock';
    box.appendChild(el('h2', null, 'امتحان تجريبي — ' + GN[grade]));
    box.appendChild(el('p', 'fd-rf-sub', 'بنجهّز الأسئلة من أسئلة ' + GN[grade] + ' الموجودة في المنصة…'));
    root.appendChild(box);
    loadQuestions(grade).then(function (qs) {
      if (!document.body.contains(box) || route()[1] !== 'mock') return;
      if (!qs.length) { box.innerHTML = '';
        box.appendChild(el('h2', null, 'امتحان تجريبي — ' + GN[grade]));
        var p = el('p', null, 'الأسئلة مش متاحة دلوقتي. ');
        var a = el('a', null, 'ارجع لصفك'); a.href = '#/' + grade; p.appendChild(a);
        box.appendChild(p); return; }
      var built = mcqBox('امتحان تجريبي — ' + GN[grade],
        '١٥ سؤال من منهج ' + GN[grade] + '، والتصحيح أول ما تسلّم.', qs, grade, 'mock');
      built.id = 'fd-rf-mock';
      box.parentNode.replaceChild(built, box);
    });
  }

  /* ---------- #/<grade>/assessments (+ routes the bundle lacks) ---------- */
  function assessPage(grade) {
    var root = document.getElementById('root');
    if (!root || document.getElementById('fd-rf-assess')) return;
    var box = el('section', 'fd-rf-card'); box.id = 'fd-rf-assess';
    box.appendChild(el('h2', null, 'التقييمات — ' + GN[grade]));
    box.appendChild(el('p', 'fd-rf-sub', 'بنجهّز كراسة التقييمات…'));
    root.appendChild(box);
    if (!AFILE[grade]) { /* prim3: no booklet file yet -> word assessment, labelled as such */
      fetchJSON('words-' + grade + '.json').then(function (rows) {
        if (!document.body.contains(box)) return;
        var qs = wordQuestions(rows);
        if (!qs.length) { box.querySelector('.fd-rf-sub').textContent = 'التقييمات مش متاحة دلوقتي.'; return; }
        var built = mcqBox('تقييم كلمات — ' + GN[grade],
          'كراسة تقييمات ' + GN[grade] + ' لسه بتتجهّز، وده تقييم من كلمات المنهج لحد ما تنزل.',
          qs, grade, 'assess');
        built.id = 'fd-rf-assess';
        box.parentNode.replaceChild(built, box);
      });
      return;
    }
    var ansFile = AFILE[grade].replace('.json', '-ans.json');
    Promise.all([fetchJSON(AFILE[grade]), fetchJSON(ansFile)]).then(function (res) {
      if (!document.body.contains(box)) return;
      var units = Array.isArray(res[0]) ? res[0] : [], answers = res[1] || {};
      box.innerHTML = '';
      box.appendChild(el('h2', null, 'التقييمات — ' + GN[grade]));
      if (!units.length) { box.appendChild(el('p', null, 'التقييمات مش متاحة دلوقتي.')); return; }
      var chips = el('div', 'fd-rf-chips'), body = el('div');
      box.appendChild(chips); box.appendChild(body);
      function show(unit) {
        chips.querySelectorAll('.fd-rf-chip').forEach(function (c) {
          c.classList.toggle('fd-rf-on', +c.dataset.n === unit.n); });
        body.innerHTML = '';
        body.appendChild(el('h3', null, 'وحدة ' + unit.n + (unit.title ? ' — ' + unit.title : '')));
        (unit.blocks || []).forEach(function (blk, bi) {
          var d = el('div', 'fd-rf-block');
          if (blk.h) d.appendChild(el('h4', null, blk.h));
          if (blk.t) { var t = el('div', 'fd-rf-text', blk.t); t.dir = 'auto'; d.appendChild(t); }
          var key = unit.n + '.' + bi, items = answers[key];
          if (Array.isArray(items) && items.length) {
            var btn = el('button', 'fd-rf-btn fd-rf-alt', 'إظهار الإجابات'); btn.type = 'button';
            var list = el('div', 'fd-rf-answers'); list.hidden = true;
            items.forEach(function (it) {
              var a = Array.isArray(it.a) ? it.a.join(' / ')
                : (it.o && typeof it.a === 'number' ? it.o[it.a] : it.a);
              var line = el('p', null, (it.q ? it.q + ' ← ' : '') + (a == null ? '' : a));
              line.dir = 'auto'; list.appendChild(line);
            });
            btn.addEventListener('click', function () { list.hidden = !list.hidden;
              btn.textContent = list.hidden ? 'إظهار الإجابات' : 'إخفاء الإجابات'; });
            d.appendChild(btn); d.appendChild(list);
          }
          body.appendChild(d);
        });
      }
      units.forEach(function (unit) {
        var c = el('button', 'fd-rf-chip', 'وحدة ' + unit.n); c.type = 'button'; c.dataset.n = unit.n;
        c.addEventListener('click', function () { show(unit); }); chips.appendChild(c);
      });
      var want = +query().u;
      show(units.filter(function (u) { return u.n === want; })[0] || units[0]);
    });
  }

  /* ---------- word cards when the bundle renders header-only ---------- */
  function bundleCards() {
    var mine=document.getElementById('fd-rf-words');
    var n=0;
    document.querySelectorAll('#root .hub-word, #root .ws-row').forEach(function(e){
      if(mine && mine.contains(e)) return;
      n++;
    });
    return n;
  }
  /* v1161: if the bundle's own list shows up after our fallback did, the fallback leaves. */
  function watchBundleList(grade){
    var iv=setInterval(function(){
      var mine=document.getElementById('fd-rf-words');
      if(!mine){clearInterval(iv);return}
      if(bundleCards()>=3){
        var r=route();
        if(r[0]===grade && r[1]==='words') mine.remove();
        clearInterval(iv);
      }
    },400);
    setTimeout(function(){clearInterval(iv)},20000);
  }
  function wordsPage(grade) {
    var root = document.getElementById('root');
    if (!root || document.getElementById('fd-rf-words')) return;
    if (bundleCards() >= 3) return; /* bundle rendered its own cards: keep them */
    /* v1161: give the bundle its own time to paint before standing in for it */
    setTimeout(function(){
      var r0=route();
      if(r0[0]!==grade || r0[1]!=='words') return;
      if(bundleCards()>=3 || document.getElementById('fd-rf-words')) return;
      wordsPageNow(grade);
    },2500);
    /* v1162: the bundle's word list sometimes collapses to a handful of cards seconds after it
       paints. Watch for that and stand the full list back up from the grade's own file. */
    var iv=setInterval(function(){
      var r0=route();
      if(r0[0]!==grade || r0[1]!=='words'){clearInterval(iv);return}
      if(document.getElementById('fd-rf-words')){clearInterval(iv);return}
      if(bundleCards()<30){ wordsPageNow(grade); clearInterval(iv) }
    },1000);
    setTimeout(function(){clearInterval(iv)},25000);
  }
  function wordsPageNow(grade) {
    var u = query().u;
    fetchJSON('words-' + grade + '.json').then(function (rows) {
      var r = route();
      if (r[0] !== grade || r[1] !== 'words') return;
      var root2 = document.getElementById('root');
      if (!root2 || document.getElementById('fd-rf-words') || bundleCards() >= 3) return;
      var all = (rows || []).filter(function (w) { return w && w.en; });
      var list = u ? all.filter(function (w) { return String(w.u) === String(u); }) : all;
      var box = el('section', 'fd-rf-card'); box.id = 'fd-rf-words';
      box.appendChild(el('h2', null, 'كلمات ' + GN[grade] + (u && list.length ? ' — وحدة ' + u : '')));
      if (!list.length) {
        box.appendChild(el('p', null, all.length
          ? 'مفيش كلمات للوحدة دي، دي كل كلمات الصف:' : 'الكلمات مش متاحة دلوقتي.'));
        list = all;
      }
      box.appendChild(el('p', 'fd-rf-sub', list.length + ' كلمة · دوس على الكارت عشان تسمع النطق'));
      var units = [];
      all.forEach(function (w) { if (w.u != null && units.indexOf(w.u) < 0) units.push(w.u); });
      units.sort(function (a, b) { return a - b; });
      if (units.length > 1) {
        var chips = el('div', 'fd-rf-chips');
        units.forEach(function (n) {
          var a = el('a', 'fd-rf-chip' + (String(n) === String(u) ? ' fd-rf-on' : ''), 'وحدة ' + n);
          a.href = '#/' + grade + '/words?u=' + n; chips.appendChild(a);
        });
        box.appendChild(chips);
      }
      var grid = el('div', 'fd-rf-grid'); box.appendChild(grid);
      var shown = 0;
      function more() {
        list.slice(shown, shown + 60).forEach(function (w) {
          var c = el('button', 'fd-rf-word'); c.type = 'button';
          c.appendChild(fdPic(w.en));
          var en = el('b', 'hub-word', w.en); en.dir = 'ltr'; c.appendChild(en);
          if (w.ar) c.appendChild(el('span', null, w.ar));
          c.setAttribute('aria-label', w.en + (w.ar ? ' — ' + w.ar : ''));
          c.addEventListener('click', function () { speak(w.en); });
          grid.appendChild(c);
        });
        shown = Math.min(shown + 60, list.length);
        var old = box.querySelector('.fd-rf-more'); if (old) old.remove();
        if (shown < list.length) {
          var b = el('button', 'fd-rf-btn fd-rf-more',
            'عرض المزيد (' + shown + ' من ' + list.length + ')'); b.type = 'button';
          b.addEventListener('click', more); box.appendChild(b);
        }
      }
      more();
      root2.appendChild(box);
      watchBundleList(grade);
    });
  }


  /* word pictures: the app maps a word to its emoji through cards-data.json.
     These cards had no image slot at all, which is what made every primary-grade
     word card pictureless. Same lookup, same asset. */
  var FD_EMMAP = null;
  function fdEmMap() {
    if (FD_EMMAP) return FD_EMMAP;
    FD_EMMAP = {};
    fetch('/cards-data.json', { cache: 'force-cache' }).then(function (r) { return r.json() }).then(function (d) {
      ['gem', 'moasser', 'extra', 'p6', 'prims'].forEach(function (b) {
        ((d && d[b]) || []).forEach(function (u) {
          (u.w || []).forEach(function (w) {
            var k = String(w.en || '').toLowerCase();
            if (k && !FD_EMMAP[k]) FD_EMMAP[k] = w.i;
          });
        });
      });
      try { document.dispatchEvent(new Event('fd-emmap-ready')) } catch (e) {}
    }).catch(function () { FD_EMMAP = null; });   /* a failed fetch must not poison the map for good */
    return FD_EMMAP;
  }
  function fdPic(en) {
    var img = document.createElement('img');
    img.className = 'hub-em'; img.alt = ''; img.setAttribute('aria-hidden', 'true');
    img.style.cssText = 'width:56px;height:56px;display:block;margin:0 auto 6px';
    var f = fdEmMap()[String(en || '').toLowerCase()];
    if (f) img.src = /\.svg$/.test(f) ? '/emoji/' + f : '/emoji/' + f + '.svg';
    else img.style.display = 'none';
    return img;
  }


  function fdFillPics() {
    try {
      var map = fdEmMap();
      if (!map || !Object.keys(map).length) { FD_EMMAP = null; map = fdEmMap(); }
      [].slice.call(document.querySelectorAll('button.fd-rf-word img.hub-em')).forEach(function (img) {
        var cur = img.getAttribute('src') || '';
        if (!cur || cur.indexOf('data:') === 0) {          /* a lazy-load placeholder is not a picture */
          var b = img.parentNode && img.parentNode.querySelector('.hub-word');
          var k = String((b && b.textContent) || '').toLowerCase();
          var f = map[k];
          if (f) img.src = /\.svg$/.test(f) ? '/emoji/' + f : '/emoji/' + f + '.svg';
        }
        var s2 = img.getAttribute('src') || '';
        if (s2 && s2.indexOf('data:') !== 0) {             /* inline !important beats the app's hiding CSS */
          img.style.setProperty('display', 'block', 'important');
          img.style.setProperty('width', '56px', 'important');
          img.style.setProperty('height', '56px', 'important');
          img.style.setProperty('aspect-ratio', 'auto', 'important');
          img.style.setProperty('object-fit', 'contain', 'important');
        }
      });
    } catch (e) {}
  }
  document.addEventListener('fd-emmap-ready', fdFillPics);
  setInterval(fdFillPics, 1500);

  function run() {
    syncStudentGrade();
    var r = route(), grade = r[0];
    if (!GN[grade]) return;
    if (r[1] === 'mock' || r[1] === 'mock-exam') mockPage(grade);
    else if (r[1] === 'assessments' || r[1] === 'assessment' ||
             (r[1] === 'assess' && ['prep1', 'prim1', 'prim2', 'prim3'].indexOf(grade) > -1)) assessPage(grade);
    else if (r[1] === 'words') wordsPage(grade);
  }
  var t = 0;
  function soon(ms) { clearTimeout(t); t = setTimeout(run, ms || 350); }
  window.addEventListener('hashchange', function () { soon(250); setTimeout(run, 900); });
  var root = document.getElementById('root');
  if (root && window.MutationObserver) {
    new MutationObserver(function () { soon(450); }).observe(root, { childList: true, subtree: true });
  }
  setTimeout(run, 500); setTimeout(run, 1400);
  window.FDRoutesFix = { run: run, studentGrade: studentGrade, syncStudentGrade: syncStudentGrade };
})();
