/* fd-sprite.js - the sprite lookup the cards were missing.
   foundation.html has always played a word from the sprite packs when the pack holds it, but
   cards.html went straight to /words/<slug>.mp3 and then to the device voice, so a word with a good
   recording in the pack could be spoken by the robot voice on the cards. This file is the same
   lookup, in one place, for any page that wants it: exact key first, punctuation-insensitive key
   only as a fallback, the clip seeked before it starts and ended by a timer from its own duration.
   fdSpritePlay(text, onFail) returns true when it will handle the word and calls onFail() when the
   packs do not hold it, so the caller keeps its own mp3 and voice path. */
(function () {
  'use strict';
  if (window.fdSpritePlay) return;
  var LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
  var man = {}, loads = {}, audio = null, timer = null;
  function key(t) { return String(t == null ? '' : t).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function loose(t) { return String(t == null ? '' : t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function load(l) {
    if (man[l] || loads[l]) return loads[l] || Promise.resolve(man[l]);
    loads[l] = fetch('/assets/audio-sprites/sprite-' + l + '.json', { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { man[l] = d; return d; })
      .catch(function () { return null; });
    return loads[l];
  }
  function pick(d, w) {
    if (!d) return null;
    var sets = [['short_clips', 'short_sprite'], ['clips', 'sprite']], passes = [key, loose];
    for (var p = 0; p < passes.length; p++) {
      var k = passes[p](w); if (!k) continue;
      for (var i = 0; i < sets.length; i++) {
        var arr = d[sets[i][0]] || [], file = d[sets[i][1]];
        for (var j = 0; j < arr.length; j++) {
          if (passes[p](arr[j].en) !== k) continue;
          var f = arr[j].file || file; if (!f) continue;
          return { file: f, start: +arr[j].start || 0, dur: +arr[j].dur || 0, level: d.level || '' };
        }
      }
    }
    return null;
  }
  function playClip(c) {
    try {
      if (timer) { clearTimeout(timer); timer = null; }
      try { if (audio) audio.pause(); } catch (e) {}
      var a = new Audio('/assets/audio-sprites/' + c.file); audio = a;
      var started = false;
      var stop = function () { if (timer) { clearTimeout(timer); timer = null; } try { a.pause(); } catch (e) {} };
      var begin = function () {
        if (started) return; started = true;
        try { a.currentTime = c.start; } catch (e) {}
        try { var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
        if (c.dur) timer = setTimeout(stop, Math.round(c.dur * 1000) + 60);
      };
      a.addEventListener('loadedmetadata', begin, { once: true });
      a.addEventListener('canplay', begin, { once: true });
      a.addEventListener('ended', stop);
      if (a.readyState >= 1) begin();
      window.__fdSpriteInfo = { file: c.file, start: c.start, dur: c.dur, level: c.level };
      return true;
    } catch (e) { return false; }
  }
  window.fdSpritePlay = function (text, onFail) {
    var w = String(text == null ? '' : text);
    if (!w) { if (onFail) onFail(); return false; }
    var i = 0;
    function step() {
      if (i >= LEVELS.length) { if (onFail) onFail(); return; }
      var l = LEVELS[i++];
      load(l).then(function (d) {
        var c = pick(d, w);
        if (c && playClip(c)) return;
        step();
      }).catch(step);
    }
    step();
    return true;
  };
})();
