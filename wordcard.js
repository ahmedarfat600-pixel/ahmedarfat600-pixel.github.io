/* فصلنا word card: tap an English word while reading -> meaning + pronunciation.
   Standalone: no DOM mutation, no React coupling. */
(function () {
  if (window.__fdWordCard) return;
  window.__fdWordCard = 1;

  var dict = null, loading = null;
  function loadDict() {
    if (!loading) {
      loading = fetch('/wordcard-dict.json', { cache: 'force-cache' })
        .then(function (r) { return r.json(); })
        .then(function (j) { dict = j || {}; return dict; })
        .catch(function () { dict = {}; return dict; });
    }
    return loading;
  }

  var SKIP = 'input,textarea,select,button,a,[contenteditable],.auth,.hub-mem,.hub-memc,.fc,.hub-score,.hub-nav2,.hub-chips,#fx-tg';

  function rectOf(node, start, len) {
    try {
      var r = document.createRange();
      r.setStart(node, start); r.setEnd(node, start + len);
      var b = r.getBoundingClientRect();
      if (!b || (!b.width && !b.height)) return null;
      return { left: b.left, top: b.top, width: b.width, height: b.height };
    } catch (e) { return null; }
  }

  function hit(x, y) {
    var node = null, off = 0;
    if (document.caretRangeFromPoint) {
      var r = document.caretRangeFromPoint(x, y);
      if (r) { node = r.startContainer; off = r.startOffset; }
    } else if (document.caretPositionFromPoint) {
      var p = document.caretPositionFromPoint(x, y);
      if (p) { node = p.offsetNode; off = p.offset; }
    }
    if (!node || node.nodeType !== 3) return null;
    var parent = node.parentElement;
    if (!parent || parent.closest(SKIP)) return null;
    /* inside a question's answer options: the wrong spellings and wrong words
       there are deliberate, so the card stays closed and reveals nothing */
    if (parent.closest('.hub-opts, .hub-opt, .opt')) return null;
    var text = node.nodeValue || '';
    if (!/[A-Za-z]/.test(text)) return null;
    var re = /[A-Za-z][A-Za-z'\u2019-]*/g, m = null;
    while ((m = re.exec(text))) {
      if (off >= m.index && off <= m.index + m[0].length) break;
      m = null;
    }
    if (!m) {
      re.lastIndex = 0;
      while ((m = re.exec(text))) {
        if (Math.abs(m.index - off) <= 2) break;
        m = null;
      }
    }
    if (!m) return null;
    var word = m[0].replace(/^[-']+|[-']+$/g, '');
    if (word.length < 1) return null;
    return { word: word, rect: rectOf(node, m.index, word.length) };
  }

  var css = document.createElement('style');
  css.textContent =
    '#fdwc{position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:#fff;color:#241c3a;border-radius:18px;box-shadow:0 12px 34px rgba(40,20,80,.28);' +
    'border:2px solid #e4dbf7;padding:14px 16px 16px;direction:rtl;font-family:"Baloo Bhaijaan 2",system-ui,sans-serif}' +
    '#fdwc .fdwc-top{display:flex;align-items:center;gap:10px}' +
    '#fdwc .fdwc-w{flex:1;font:800 24px/1.2 "Patrick Hand","Baloo Bhaijaan 2",system-ui;direction:ltr;text-align:left;' +
    'color:#5a3fb5;word-break:break-word}' +
    '#fdwc .fdwc-x{border:0;background:#f1ecfb;color:#5a3fb5;width:34px;height:34px;border-radius:50%;font-size:20px;line-height:1;cursor:pointer}' +
    '#fdwc .fdwc-ar{margin-top:8px;font-size:19px;font-weight:700;color:#2b2340}' +
    '#fdwc .fdwc-ar.na{color:#8a7fa6;font-weight:600;font-size:16px}' +
    '#fdwc .fdwc-play{margin-top:12px;display:inline-flex;align-items:center;gap:8px;border:0;border-radius:14px;' +
    'background:#7c5cd6;color:#fff;font:700 17px/1 "Baloo Bhaijaan 2",system-ui;padding:12px 20px;cursor:pointer}' +
    '#fdwc .fdwc-hl{position:fixed;z-index:2147482999;border-radius:6px;background:rgba(124,92,214,.22);' +
    'box-shadow:0 0 0 2px rgba(124,92,214,.45);pointer-events:none}';
  document.head.appendChild(css);

  var hl = null, card = null, openWord = '';

  function close() {
    if (card && card.parentNode) card.parentNode.removeChild(card);
    if (hl && hl.parentNode) hl.parentNode.removeChild(hl);
    card = null; hl = null; openWord = '';
  }

  /* Pronunciation is a recorded clip only. The phone's own voice is never used:
     it is silent on the owner's phone and he asked for it gone. A word with no
     recording gets no sound button, rather than a button that does nothing. */
  var CLIPS = {}, clipsLoading = null, player = null;
  var GRADES = ['prep1', 'prep2', 'prep3', 'prim4', 'prim5', 'prim6'];
  function loadClips() {
    if (!clipsLoading) {
      clipsLoading = Promise.all(GRADES.map(function (g) {
        return fetch('/words-audio-' + g + '.json', { cache: 'force-cache' })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (j) {
            if (!j) return;
            for (var k in j) if (!CLIPS[k] && j[k]) CLIPS[k] = j[k];
          })
          .catch(function () {});
      })).then(function () { return CLIPS; });
    }
    return clipsLoading;
  }
  function clipFor(word) {
    var w = String(word || '').toLowerCase();
    if (!w) return null;
    if (CLIPS[w]) return CLIPS[w];
    if (IRREG[w] && CLIPS[IRREG[w]]) return CLIPS[IRREG[w]];
    for (var i = 0; i < SUFFIX.length; i++) {
      var suf = SUFFIX[i];
      if (!suf) continue;
      if (w.length > suf.length + 2 && w.slice(-suf.length) === suf) {
        var base = w.slice(0, -suf.length);
        if (CLIPS[base]) return CLIPS[base];
        if (CLIPS[base + 'e']) return CLIPS[base + 'e'];
        if (CLIPS[base + 'y']) return CLIPS[base + 'y'];
      }
    }
    if (/ies$/.test(w) && CLIPS[w.slice(0, -3) + 'y']) return CLIPS[w.slice(0, -3) + 'y'];
    return null;
  }
  function speak(w) {
    try {
      if (window.__spk && window.__spk(w)) return true;
    } catch (e) {}
    var src = clipFor(w);
    if (!src) return false;
    try {
      if (!player) player = new Audio();
      player.pause();
      player.src = src;
      player.currentTime = 0;
      var pr = player.play();
      if (pr && pr.catch) pr.catch(function () {});
      return true;
    } catch (e) { return false; }
  }

  var NAMES = ('salma tarek ayman ahmed joury talia maged luxor alexandria giza cairo fayoum aswan ' +
    'nada noura zeina lina leila layla omar nader gamal hany azer magdi yacoub mostafa said benban galala ' +
    'fuji japan morocco egypt sudan sinai nile zamalek maadi helwan minya sohag qena luxor aswan damietta ' +
    'portsaid ismailia suez tanta mansoura zagazig beni banha khalili khan').split(' ');
  var IRREG = { took: 'take', bought: 'buy', has: 'have', have: 'have', am: 'be', is: 'be', are: 'be',
    was: 'be', were: 'be', been: 'be', did: 'do', does: 'do', done: 'do', children: 'child',
    women: 'woman', men: 'man', feet: 'foot', teeth: 'tooth', mice: 'mouse', people: 'person',
    geese: 'goose', going: 'go', gone: 'go', known: 'know', shown: 'show', grown: 'grow',
    drawn: 'draw', blown: 'blow', flown: 'fly', thrown: 'throw', broken: 'break', spoken: 'speak',
    chosen: 'choose', driven: 'drive', eaten: 'eat', fallen: 'fall', forgotten: 'forget',
    hidden: 'hide', ridden: 'ride', risen: 'rise', shaken: 'shake', stolen: 'steal',
    taken: 'take', written: 'write', worn: 'wear', worn2: 'wear', said: 'say', went: 'go', saw: 'see', made: 'make',
    gave: 'give', came: 'come', knew: 'know', thought: 'think', told: 'tell', found: 'find', ran: 'run',
    ate: 'eat', wrote: 'write', spoke: 'speak', broke: 'break', chose: 'choose', drove: 'drive', felt: 'feel',
    kept: 'keep', left: 'leave', lost: 'lose', met: 'meet', paid: 'pay', sent: 'send', sat: 'sit',
    slept: 'sleep', spent: 'spend', stood: 'stand', swam: 'swim', taught: 'teach', understood: 'understand',
    won: 'win', wore: 'wear', began: 'begin', became: 'become', brought: 'bring', built: 'build', caught: 'catch',
    chose2: 'choose', drank: 'drink', fell: 'fall', flew: 'fly', forgot: 'forget', grew: 'grow', heard: 'hear',
    held: 'hold', hid: 'hide', hit: 'hit', hurt: 'hurt', lent: 'lend', lay: 'lie', led: 'lead', meant: 'mean',
    rode: 'ride', rose: 'rise', sold: 'sell', sang: 'sing', sank: 'sink', shook: 'shake', shut: 'shut',
    spoke2: 'speak', stole: 'steal', stuck: 'stick', swept: 'sweep', threw: 'throw', woke: 'wake' };

  function isName(word) {
    return NAMES.indexOf(word.toLowerCase().replace(/[^a-z]/g, '')) >= 0;
  }

  /* look a word up, falling back to the base form its suffixes point at */
  var SUFFIX = ['', 's', 'es', 'ed', 'ing', 'd', 'al', 'ly', 'tion', 'sion', 'ment', 'ness', 'ful', 'less',
    'able', 'ible', 'ive', 'er', 'est', 'y', 'ies', 'ied', 'ally', 'ically', 'ally'];
  function lookup(word) {
    if (!dict) return null;
    var w = word.toLowerCase();
    if (w.length > 3 && /['\u2019]s$/.test(w)) w = w.slice(0, -2);
    if (dict[w]) return dict[w];
    if (IRREG[w] && dict[IRREG[w]]) return dict[IRREG[w]];
    for (var i = 0; i < SUFFIX.length; i++) {
      var suf = SUFFIX[i];
      if (!suf) continue;
      if (w.length > suf.length + 2 && w.slice(-suf.length) === suf) {
        var base = w.slice(0, -suf.length);
        if (dict[base]) return dict[base];
        if (dict[base + 'e']) return dict[base + 'e'];
        if (dict[base + 'y']) return dict[base + 'y'];
      }
    }
    if (/ies$/.test(w) && dict[w.slice(0, -3) + 'y']) return dict[w.slice(0, -3) + 'y'];
    return null;
  }

  function show(word, rect) {
    close();
    openWord = word;
    if (rect) {
      hl = document.createElement('div');
      hl.className = 'fdwc-hl';
      hl.style.left = rect.left - 2 + 'px';
      hl.style.top = rect.top - 2 + 'px';
      hl.style.width = rect.width + 4 + 'px';
      hl.style.height = rect.height + 4 + 'px';
      document.body.appendChild(hl);
    }
    card = document.createElement('div');
    card.id = 'fdwc';
    card.setAttribute('dir', 'rtl');
    var ar = null;
    if (dict) {
      var e = lookup(word);
      if (e) ar = e.ar;
    }
    var top = document.createElement('div'); top.className = 'fdwc-top';
    var w = document.createElement('div'); w.className = 'fdwc-w'; w.textContent = word;
    var x = document.createElement('button'); x.className = 'fdwc-x'; x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق'); x.textContent = '×';
    top.appendChild(w); top.appendChild(x);
    var m = document.createElement('div');
    if (ar) { m.className = 'fdwc-ar'; m.textContent = ar; }
    else { m.className = 'fdwc-ar na'; m.textContent = isName(word) ? 'اسم علم' : 'المعنى مش متاح لسه'; }
    card.appendChild(top); card.appendChild(m);
    document.body.appendChild(card);
    x.addEventListener('click', function (ev) { ev.stopPropagation(); close(); });
    function soundBtn() {
      if (!card || card.querySelector('.fdwc-play')) return;
      if (!clipFor(word)) return;
      var b = document.createElement('button'); b.className = 'fdwc-play'; b.type = 'button';
      b.textContent = '🔊 اسمع';
      b.addEventListener('click', function (ev) { ev.stopPropagation(); speak(word); });
      card.appendChild(b);
    }
    soundBtn();
    loadClips().then(function () { if (card && openWord === word) soundBtn(); });
    card.addEventListener('click', function (ev) { ev.stopPropagation(); });
    loadDict().then(function () {
      if (!card || openWord !== word) return;
      var e2 = lookup(word);
      if (e2 && e2.ar) { m.className = 'fdwc-ar'; m.textContent = e2.ar; }
      else if (isName(word)) { m.className = 'fdwc-ar na'; m.textContent = 'اسم علم'; }
    });
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (card && (t === card || (t.closest && t.closest('#fdwc')))) return;
    if (t && t.closest && t.closest(SKIP)) { if (card) close(); return; }
    var h = hit(ev.clientX, ev.clientY);
    if (h && h.word) { ev.preventDefault(); show(h.word, h.rect); }
    else if (card) close();
  }, true);

  /* load the dictionary up front so the first tap already knows the meaning */
  if (document.readyState === 'complete') { loadDict(); loadClips(); }
  else window.addEventListener('load', function () { loadDict(); loadClips(); });
  setTimeout(function () { loadDict(); loadClips(); }, 1200);

  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && card) close(); });
  window.addEventListener('scroll', function () { if (card) close(); }, { passive: true });
})();
