/* Faslna word-card pictures for the cards screen (additive; deletes nothing).
 *
 * Why the cards were blank: the card <img class="hub-em"> is filled by window.__emq from
 * cards-data.json only, and that file covers a fraction of the words on a grade's cards.
 * word-icons.json maps words to the /emoji/*.svg set on disk, but nothing on this screen
 * ever read it. This layer reads it and fills only images that have no src, so a book
 * photo or an emoji that __emq already set is never replaced.
 *
 * v7 (2026-12-31): word-photos.json (real, licensed photographs) is read first, emoji only
 * as the stand-in until a word has one.
 * v6 (2026-12-31): ثالثة ثانوي's words are printed on the card with their part of speech and
 * their book forms - "administer(ed) (v)", "kick - kicked - kicked (v)", "stitch (v) = sew,
 * mend, fasten", "clutch (v) ≠ release, let go, drop" - so a plain whole-string lookup missed
 * them all (1,375 of 1,764 cards were bare). The lookup now also tries the card's head word:
 * parentheses dropped, the "= synonyms" / "≠ antonyms" tail dropped, a "verb - past - past"
 * run cut to its first form, and the "/" alternatives tried one by one. The map was extended
 * to cover those words; every entry points at an emoji that is on disk.
 *
 * A word still with no entry stays bare rather than getting a picture that does not mean it:
 * a wrong picture teaches a wrong meaning. window.FDWordPicAudit() reports the live counts.
 */
(function () {
  'use strict';
  if (window.__FDWORDPIC) return; window.__FDWORDPIC = 1;
  var icons = null, photos = null;
  function norm(w) {
    return String(w || '').toLowerCase()
      .replace(/\s*\([^)]*\)\s*$/, '').replace(/^[^\w']+|[^\w']+$/g, '')
      .replace(/\s+/g, ' ').trim();
  }
  /* the card's head word: "administer(ed) (v)" -> "administer", "kick - kicked - kicked (v)"
     -> "kick", "stitch (v) = sew, mend, fasten" -> "stitch", "clutch (v) ≠ release" -> "clutch" */
  function base(w) {
    var s = String(w || '').toLowerCase();
    s = s.split('≠')[0].split('=')[0];
    s = s.replace(/\([^)]*\)/g, ' ');
    s = s.replace(/[–—]/g, '-');
    s = s.replace(/^([a-z']+)\s*-\s*[a-z' ,-]+$/, '$1');
    s = s.replace(/\.\.\./g, ' ');
    s = s.replace(/[^a-z0-9'\/ ]/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }
  function cands(word) {
    var raw = String(word || '').trim(), b = base(word), n = norm(word);
    var out = [raw, raw.toLowerCase(), n, b];
    if (b) {
      out.push(b.replace(/^(a|an|the)\s+/, ''));
      out.push(b.replace(/\s*\/\s*/g, ' / '));
      var parts = b.split(' / ');
      for (var i = 0; i < parts.length; i++) out.push(parts[i]);
      out.push(b.replace(/s$/, ''));
      out.push(b.replace(/es$/, ''));
      out.push(b.replace(/ing$/, ''));
      out.push(b.replace(/ed$/, ''));
      out.push(b.split(' - ')[0]);
      out.push(b.replace(/^(be|to)\s+/, ''));
      /* v8 (2026-12-31): a phrase card ("attend sessions", "build team spirit", "ups and downs")
         has nothing to match - the map holds words, not phrases - so the card stayed blank. Fall
         back to the phrase's own words, head first, and the card shows its head word's picture. */
      var toks = b.split(/[^a-z0-9']+/);
      for (var j = 0; j < toks.length; j++) {
        var t = toks[j];
        if (!t || t.length < 2) continue;
        out.push(t);
        out.push(t.replace(/es$/, ''));
        out.push(t.replace(/s$/, ''));
        out.push(t.replace(/ing$/, ''));
        out.push(t.replace(/ed$/, ''));
      }
    }
    return out;
  }
  /* a real picture beats a symbol: word-photos.json holds licensed photographs
     (Wikimedia Commons, licence and author recorded per word) - the words screen never
     read that file, so its 21 real photos were dead weight. Checked first, emoji after. */
  /* v9 (2026-12-31): the pictogram layer. A real photograph wins, then the ARASAAC pictogram the
     picture agent drew for the word (img/word-pict/<grade>/<word>.png, licence CC BY-NC-SA 4.0),
     and only then the old emoji map. The pictograms are walked as candidate URLs and an image that
     does not exist simply falls through to the next one, so a word with no PNG keeps its emoji. */
  var PICT_GRADES = ['sec3', 'phrases', 'prep1'];
  /* the manifests name the file for each word key, so the layer never guesses a slug: sec3 and
     prep1 carry "file", the phrase manifest carries the key only and its files are the key with
     the dots and spaces turned into dashes ("fill ... with" -> fill-with.png). */
  var pict = {};
  function slugKey(k) { return String(k || '').toLowerCase().replace(/\.{2,}/g, ' ').replace(/[^a-z0-9'\/ ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function addPict(folder, key, file) {
    var k = slugKey(key); if (!k || !file) return;
    if (!pict[k]) pict[k] = '/img/word-pict/' + folder + '/' + file;
  }
  function loadManifest(url, folder, fromKey) {
    return fetch(url, { cache: 'reload' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      var e = (d && d.entries) || {};
      Object.keys(e).forEach(function (k) {
        var f = e[k] && e[k].file;
        if (!f && fromKey) f = slugKey(k).replace(/ /g, '-') + '.png';
        addPict(folder, k, f);
      });
      upgrade();
    }).catch(function () {});
  }
  /* the manifests arrive after the first paint, so a card may already be showing its emoji
     fallback by the time its pictogram is known. Drop those fallbacks and fill again. */
  /* cards are painted after the manifests land (wordcard.js builds them on each route change),
     so a pass that only runs at manifest time leaves every card on its emoji. This pass looks at
     each card and swaps the emoji only when a pictogram really exists for that word: the guard
     also stops it from fighting fill() forever, because once the pictogram is in place the src no
     longer starts with /emoji/ and the card is skipped. */
  function upgrade() {
    var words = document.querySelectorAll('.hub-card .hub-word');
    for (var i = 0; i < words.length; i++) {
      var el = words[i];
      var card = el.closest ? el.closest('.hub-card') : null;
      if (!card) continue;
      var im = card.querySelector('img');
      if (!im) continue;
      var s = im.getAttribute('src') || '';
      if (s.indexOf('/emoji/') !== 0) continue;
      var list = srcList(String(el.textContent || '').trim());
      if (!list.length || list[0].indexOf('/img/word-pict/') !== 0) continue;
      im.removeAttribute('src');
      im.dataset.fdwpTry = '0';
      im.dataset.fdwpfail = '';
      el.dataset.fdwp = '';
    }
    fill();
  }
  /* a debounced pass whenever the page grows: the hub re-renders its cards on every route and
     filter change, and those cards need the same upgrade. */
  var _upT = 0;
  try {
    new MutationObserver(function () {
      clearTimeout(_upT);
      _upT = setTimeout(function () { try { upgrade(); } catch (e) {} }, 300);
    }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
  function srcList(word) {
    var c = cands(word), out = [], i, k;
    if (photos) {
      for (i = 0; i < c.length; i++) {
        k = c[i];
        if (k && photos[k] && photos[k].f) { out.push(photos[k].f); break; }
      }
    }
    for (i = 0; i < c.length && out.length < 6; i++) {
      k = slugKey(c[i]);
      if (k && pict[k] && out.indexOf(pict[k]) < 0) { out.push(pict[k]); break; }
    }
    if (icons) {
      for (i = 0; i < c.length; i++) {
        k = c[i];
        if (k && icons[k]) { out.push('/emoji/' + icons[k]); break; }
      }
    }
    return out;
  }
  function srcFor(word) {
    var l = srcList(word);
    return l.length ? l[0] : null;
  }
  /* one card image, with two retries: on a cold first load the browser fetches a couple of
     hundred small SVGs at once and a few of them come back as an error; the same file loads
     fine a moment later, so a single failure is not a reason to leave the card bare. */
  function setList(im, list) {
    var i = 0;
    im.onerror = function () {
      i++;
      if (i < list.length) { im.src = list[i]; return; }
      setSrc(im, list[list.length - 1]);
    };
    im.dataset.fdwpTry = '0';
    im.src = list[0];
  }
  function setSrc(im, src) {
    im.onerror = function () {
      var n = +(im.dataset.fdwpTry || 0);
      if (n < 3) {
        im.dataset.fdwpTry = String(n + 1);
        var again = src + (n ? '?r=' + (n + 1) : '');
        setTimeout(function () { try { im.src = again; } catch (e) {} }, 500 * (n + 1));
        return;
      }
      im.onerror = null;
      im.dataset.fdwpfail = '1';
      blank(im);
    };
    if (!im.dataset.fdwpTry) im.dataset.fdwpTry = '0';
    im.src = src;
  }
  /* a word the map has no honest picture for gets a small neutral glyph instead of a tall empty
     frame: a deliberate mark reads better than a hole, and a wrong picture would teach a wrong
     meaning. The slot shrinks, so the card does not reserve space for a picture that is not
     coming. */
  var BLANK = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="3" fill="none" stroke="#8b93a7" stroke-width="1.4"/><path d="M8 10h8M8 14h5" stroke="#8b93a7" stroke-width="1.4" stroke-linecap="round"/></svg>');
  function blank(im) {
    if (im.dataset.fdwpblank === '1') return;
    im.dataset.fdwpblank = '1';
    im.onerror = null;
    im.removeAttribute('src');
    /* a card with no picture must not reserve the picture's height: the block collapses and the
       word, the Arabic and the button move up, so the card ends where its content ends. The row
       stays level because the grid stretches the shorter card to the tallest in that row. */
    im.style.setProperty('display', 'none', 'important');
    im.classList.add('fdwp-blank');
    var card = im.closest ? im.closest('.hub-card') : null;
    if (card) card.classList.add('fdwp-nopic');
  }
  /* A card draws its picture hidden: the element that asked for the image shows it again on the
     image's load event. When the file is already in the browser cache that event can fire before
     the handler is attached, and the card stays a white hole with only the word under it. So any
     picture that really is there gets shown here, whatever put it in the card. */
  function revealOne(im) {
    if (!im || im.dataset.fdwpblank === '1') return;
    if (im.complete && im.naturalWidth > 0) { im.style.removeProperty('display'); return; }
    if (im.dataset.fdwpwatch === '1') return;
    im.dataset.fdwpwatch = '1';
    im.addEventListener('load', function () {
      if (im.dataset.fdwpblank !== '1' && im.naturalWidth > 0) im.style.removeProperty('display');
    });
  }
  function revealAll() {
    var ims = document.querySelectorAll('.hub-card img');
    for (var i = 0; i < ims.length; i++) revealOne(ims[i]);
  }
  function scheduleReveal() {
    var t = [0, 300, 900, 1800, 3500, 6000, 10000], i;
    for (i = 0; i < t.length; i++) setTimeout(revealAll, t[i]);
  }
  function fill() {
    if (!icons) return;
    var words = document.querySelectorAll('.hub-card .hub-word');
    for (var i = 0; i < words.length; i++) {
      var el = words[i];
      var card = el.closest ? el.closest('.hub-card') : null;
      if (!card) continue;
      var im = card.querySelector('img');
      if (!im) continue;
      if (im.getAttribute('src')) { el.dataset.fdwp = 'have'; revealOne(im); continue; }
      if (el.dataset.fdwp === 'none') continue;
      if (im.dataset.fdwpfail) { im.dataset.fdwpfail = ''; im.dataset.fdwpTry = '0'; }
      var list = srcList(String(el.textContent || '').trim());
      if (!list.length) { el.dataset.fdwp = 'none'; blank(im); continue; }
      setList(im, list);
      im.style.removeProperty('display');
      revealOne(im);
      im.classList.add('fdwp-img');
      el.dataset.fdwp = 'icon';
    }
    scheduleReveal();
  }
  fetch('/word-photos.json?v=2', { cache: 'reload' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d) { photos = d; fill(); } })
    .catch(function () {});
  loadManifest('/word-photos-manifest-sec3-illustrations.json', 'sec3', false);
  loadManifest('/word-photos-manifest-sec3-phrases.json', 'phrases', true);
  loadManifest('/word-photos-manifest-prep1-illustrations.json', 'prep1', false);
  loadManifest('/word-photos-manifest-prep2-illustrations.json', 'prep2', false);
  loadManifest('/word-photos-manifest-prep3-illustrations.json', 'prep3', false);
  loadManifest('/word-photos-manifest-prim6-illustrations.json', 'prim6', false);
  loadManifest('/word-photos-manifest-prim4-illustrations.json', 'prim4', false);
  loadManifest('/word-photos-manifest-prim5-illustrations.json', 'prim5', false);
  loadManifest('/word-photos-manifest-prim1-illustrations.json', 'prim1', false);
  loadManifest('/word-photos-manifest-prim2-illustrations.json', 'prim2', false);
  loadManifest('/word-photos-manifest-prim3-illustrations.json', 'prim3', false);
  fetch('/word-icons.json?v=10', { cache: 'reload' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d) { icons = d; fill(); } })
    .catch(function () {});
  var t = null;
  function run() { clearTimeout(t); t = setTimeout(fill, 120); }
  window.addEventListener('hashchange', run);
  document.addEventListener('click', run, true);
  var root = document.getElementById('root');
  if (root && window.MutationObserver) new MutationObserver(run).observe(root, { childList: true, subtree: true });
  /* a cold first load draws the cards and then asks for two hundred small SVGs at once; on a
     phone some of them come back late or as an error, and the card looked empty while the
     picture was still on its way. Sweep repeatedly for the first few seconds instead of
     trusting four fixed moments. */
  setTimeout(fill, 60);
  for (var k = 0; k < 45; k++) setTimeout(fill, 150 + k * 150);
  setTimeout(fill, 8000);
  window.FDWordPicAudit = function () {
    var o = { cards: 0, pics: 0 };
    document.querySelectorAll('.hub-card').forEach(function (c) {
      o.cards++;
      var im = c.querySelector('img');
      if (im && im.getAttribute('src')) o.pics++;
    });
    o.blank = o.cards - o.pics;
    return o;
  };
})();
