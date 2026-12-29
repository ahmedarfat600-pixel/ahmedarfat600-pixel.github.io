/* Faslna word-card pictures for the cards screen (additive; deletes nothing).
 *
 * Why the cards were blank: the card <img class="hub-em"> is filled by window.__emq from
 * cards-data.json only, and that file covers a fraction of the words on a grade's cards -
 * measured on the live site 2026-12-29: رابعة 192 of 573 cards had a picture, خامسة 189 of 619.
 * word-icons.json already maps words to the /emoji/*.svg set on disk, but nothing on this
 * screen ever read it. This layer reads it and fills only images that have no src, so a book
 * photo or an emoji that __emq already set is never replaced.
 *
 * A word with no sensible icon in the set stays bare: the map is not padded with a generic
 * picture, because a wrong picture teaches a wrong meaning. As of this layer that is 10 words
 * in رابعة (same, need, fewer, put, cage, remain, crooked, poor work, origami, oxygen tank).
 * window.FDWordPicAudit() reports the live counts. */
(function () {
  'use strict';
  if (window.__FDWORDPIC) return; window.__FDWORDPIC = 1;
  var icons = null;
  function norm(w) {
    return String(w || '').toLowerCase()
      .replace(/\s*\([^)]*\)\s*$/, '').replace(/^[^\w']+|[^\w']+$/g, '')
      .replace(/\s+/g, ' ').trim();
  }
  function srcFor(word) {
    if (!icons) return null;
    var cands = [word, norm(word), String(word).replace(/\.$/, ''), norm(word).replace(/\.$/, '')];
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      if (c && icons[c]) return '/emoji/' + icons[c];
    }
    return null;
  }
  function fill() {
    if (!icons) return;
    var words = document.querySelectorAll('.hub-card .hub-word');
    for (var i = 0; i < words.length; i++) {
      var el = words[i];
      if (el.dataset.fdwp) continue;
      var card = el.closest ? el.closest('.hub-card') : null;
      if (!card) continue;
      var im = card.querySelector('img');
      if (!im) continue;
      if (im.getAttribute('src')) { el.dataset.fdwp = 'have'; continue; }
      var src = srcFor(String(el.textContent || '').trim());
      if (!src) { el.dataset.fdwp = 'none'; continue; }
      im.onerror = function () { this.onerror = null; this.removeAttribute('src'); this.style.display = 'none'; };
      im.src = src;
      im.style.removeProperty('display');
      im.classList.add('fdwp-img');
      el.dataset.fdwp = 'icon';
    }
  }
  fetch('/word-icons.json?v=3', { cache: 'force-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d) { icons = d; fill(); } })
    .catch(function () {});
  var t = null;
  function run() { clearTimeout(t); t = setTimeout(fill, 120); }
  window.addEventListener('hashchange', run);
  document.addEventListener('click', run, true);
  var root = document.getElementById('root');
  if (root && window.MutationObserver) new MutationObserver(run).observe(root, { childList: true, subtree: true });
  setTimeout(fill, 500); setTimeout(fill, 1800);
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
