/* Faslna word images + counts reconciliation (additive; deletes nothing,
 * touches no photo/content). Loaded after fd-layers-fix.
 *
 * Why prim1-3/prim5 cards + dictionary showed no pictures:
 *  - Native card <img> is filled by window.__emq from cards-data.json only
 *    (3,218 unique words); words outside it get display:none. Measured:
 *    prim1 66/173, prim2 53/102, prim3 46/97, prim5 354/717 missing there,
 *    while word-icons.json -> /emoji/*.svg covers 100% of those lists.
 *  - Dictionary results (.hw-top strong.hub-en, .hub-note b) render no
 *    <img> at all, and older layers only looked for .hub-word.
 * This layer fills an existing src-less card image in place, or inserts one
 * image before the word. An image that already has a src (book photo,
 * category art, Ahmed's photo) is never replaced. __NOPIC words stay bare.
 * Fallback chain: word-icons.json icon -> word-illus category illustration
 * (manifest fetched lazily, dictionary/foundations routes only) -> generic
 * book icon, so a card never stays blank. data-fdwi-src records which.
 *
 * Counts: dictionary numbers came from two files and disagreed in label.
 * The card on #/dictionary now shows both, computed from the data itself:
 * wordcard-dict.json entries (tap-a-word dictionary) and cards-data.json
 * unique curriculum words (total rows incl. repeats shown too). */
(function () {
  'use strict';
  if (window.__FDWORDIMG) return; window.__FDWORDIMG = 1;

  var GENERIC = '/emoji/1f4d6.svg';
  function route() { return (location.hash || '#/').replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean); }
  function norm(w) {
    return String(w || '').toLowerCase()
      .replace(/\s*\([^)]*\)\s*$/, '').replace(/^[^\w']+|[^\w']+$/g, '')
      .replace(/\s+/g, ' ').trim();
  }

  var css = document.createElement('style');
  css.textContent =
    'img.fdwi-img{object-fit:contain;vertical-align:middle}' +
    '.hw-top img.fdwi-img{width:36px;height:36px;margin-inline-end:8px}' +
    '.hub-note img.fdwi-img{width:28px;height:28px;margin-inline-end:6px}' +
    '.ws-row img.fdwi-img{width:28px;height:28px;margin-inline-end:6px}' +
    '.fd-bubble img.fdwi-img{width:34px;height:34px;display:block;margin:0 auto 2px}';
  document.head.appendChild(css);

  var icons = null, illus = null, illusLoading = false;
  function loadIllus() {
    var r0 = route()[0];
    if (illus || illusLoading) return; /* all routes: every word gets an image */
    illusLoading = true;
    fetch('/assets/word-illus/manifest.json', { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.words) { illus = d.words; fill(); } })
      .catch(function () { illusLoading = false; });
  }
  fetch('/word-icons.json', { cache: 'force-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d) { icons = d; fill(); } }).catch(function () {});

  function srcFor(word) {
    /* try the word as printed first: sentence cards ("Adel hangs out with
       his friends.") and "[be] able to" are keys in word-icons.json verbatim,
       and normalising them first would miss. */
    var cands = [word, norm(word), word.replace(/\.$/, ''), norm(word).replace(/\.$/, '')];
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      if (icons && icons[c]) return { src: '/emoji/' + icons[c], kind: 'icon' };
      if (illus && illus[c] && illus[c].image)
        return { src: '/' + illus[c].image.replace(/^\//, ''), kind: 'illus' };
    }
    return null;
  }

  function wordEls() {
    var els = document.querySelectorAll(
      '.hub-card .hub-word,.fd-bubble .fd-b-en,.ws-row .ws-en,[data-fdwi-word]');
    var list = Array.prototype.slice.call(els);
    if (route()[0] === 'dictionary') {
      /* dictionary result headword + expression rows (bundle: .hw/.hub-note) */
      document.querySelectorAll('.hw-top strong.hub-en,.hub-note b').forEach(function (e) {
        if (list.indexOf(e) < 0) list.push(e);
      });
    }
    return list;
  }

  function fill() {
    if (!icons) return;
    var onDict = route()[0] === 'dictionary';
    wordEls().forEach(function (w) {
      if (w.dataset.fdwi) return;
      var word = String(w.textContent || '').toLowerCase().replace(/\s+/g, ' ').trim();
      if (!word || !/[a-z]/.test(word)) return;
      if (window.__NOPIC && window.__NOPIC(norm(word))) { w.dataset.fdwi = 'nopic'; return; }
      var card = w.closest('.hub-card,.fd-bubble,.ws-row,.hw,.hub-note') || w.parentNode;
      if (!card) return;
      var existing = card.querySelector('img[src]:not([src=""])');
      if (existing) { w.dataset.fdwi = 'have'; return; } /* photo/art already there */
      var hit = srcFor(word);
      if (!hit) {
        if (!illus) { loadIllus(); return; }
        hit = { src: GENERIC, kind: 'generic' };
      }
      var im = card.querySelector('img:not([src]),img[src=""]');
      if (!im) {
        im = document.createElement('img');
        im.loading = 'lazy'; im.alt = '';
        if (w.parentNode) w.parentNode.insertBefore(im, w);
      }
      im.classList.add('fdwi-img');
      if (card.classList && card.classList.contains('hub-card')) im.classList.add('hub-em');
      im.setAttribute('data-fdwi-src', hit.kind);
      im.style.removeProperty('display');
      im.onerror = function () { im.onerror = null; if (im.src.indexOf(GENERIC) < 0) im.src = GENERIC; };
      im.src = hit.src;
      w.dataset.fdwi = hit.kind;
    });
  }

  /* ---------- counts reconciliation on #/dictionary ---------- */
  var counts = null, countsLoading = false;
  function loadCounts() {
    if (counts || countsLoading) return;
    countsLoading = true;
    Promise.all([
      fetch('/wordcard-dict.json', { cache: 'force-cache' }).then(function (r) { return r.ok ? r.json() : null; }),
      fetch('/cards-data.json', { cache: 'force-cache' }).then(function (r) { return r.ok ? r.json() : null; })
    ]).then(function (all) {
      var dict = all[0], cards = all[1];
      if (!dict || !cards) return;
      var uniq = {}, total = 0;
      Object.keys(cards).forEach(function (b) {
        (cards[b] || []).forEach(function (u) {
          (u.w || []).forEach(function (w) {
            total++; if (w && w.en) uniq[String(w.en).toLowerCase()] = 1;
          });
        });
      });
      counts = { dict: Object.keys(dict).length, cardsUnique: Object.keys(uniq).length, cardsTotal: total };
      window.FDDictionaryCounts = counts;
      paintCounts();
    }).catch(function () { countsLoading = false; });
  }
  function paintCounts() {
    if (!counts || route()[0] !== 'dictionary') return;
    var root = document.getElementById('root'); if (!root) return;
    var card = document.getElementById('fd-dict-count');
    if (!card) {
      card = document.createElement('section');
      card.className = 'fd-fix-card'; card.id = 'fd-dict-count';
      root.insertBefore(card, root.firstChild);
    }
    if (card.dataset.fdwiCounts) return;
    card.dataset.fdwiCounts = '1';
    card.innerHTML = '<h3>القاموس الكامل</h3><p>' +
      'كلمات قاموس النقر على الكلمة (محسوبة من ملف البيانات): <b>' + counts.dict + ' كلمة</b> · ' +
      'كلمات المنهج في الكروت: <b>' + counts.cardsUnique + ' كلمة</b> ' +
      '(' + counts.cardsTotal + ' كارت بالتكرار بين الوحدات).</p>';
  }

  var ticking = false;
  function run() {
    if (ticking) return; ticking = true;
    setTimeout(function () {
      ticking = false;
      try {
        fill();
        loadIllus(); if (route()[0] === 'dictionary') { loadCounts(); paintCounts(); }
      } catch (e) {}
    }, 80);
  }
  window.addEventListener('hashchange', run);
  var root = document.getElementById('root');
  if (root && window.MutationObserver) new MutationObserver(run).observe(root, { childList: true, subtree: true });
  setTimeout(run, 400); setTimeout(run, 1600);

  /* audit hook: coverage of what is on screen right now */
  window.FDWordImgAudit = function () {
    var out = { route: route().join('/'), words: 0, icon: 0, illus: 0, generic: 0, have: 0, nopic: 0, bare: 0 };
    wordEls().forEach(function (w) {
      out.words++;
      var k = w.dataset.fdwi;
      if (k && out[k] != null) out[k]++; else out.bare++;
    });
    return out;
  };
})();
