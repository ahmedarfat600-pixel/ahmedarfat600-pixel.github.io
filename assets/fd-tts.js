/* fd-tts.js - one English voice and one speed for every text-to-speech call on the site.
   Before this file the pages each built their own utterance: some set rate .85, some .9, some left
   the default, and none named a voice, so the browser picked whatever it liked - on an Arabic phone
   that can be an Arabic voice reading English letters. fdSay() picks a voice whose language starts
   with "en" (the accent stays whatever the device gives, en-US or en-GB), keeps the rate at 0.9
   everywhere, and returns false when speech is unavailable so each caller can keep its own
   fallback. Nothing else in the app is touched. */
(function () {
  'use strict';
  if (window.fdSay) return;
  var voice = null, tried = false;
  function pick() {
    try {
      var vs = window.speechSynthesis.getVoices() || [];
      for (var i = 0; i < vs.length; i++) { if (/^en/i.test(vs[i].lang || '')) return vs[i]; }
    } catch (e) {}
    return null;
  }
  window.fdVoice = function () { if (!voice && !tried) { voice = pick(); tried = true; } return voice; };
  try {
    if (window.speechSynthesis && speechSynthesis.addEventListener) {
      speechSynthesis.addEventListener('voiceschanged', function () { voice = pick(); tried = true; });
    }
  } catch (e) {}
  /* v1257: what is spoken is not always what is on screen. A slash is read as "or" (a minimal pair
     like can/can't), an equals sign is a gloss marker and becomes a comma, an ellipsis and any
     bracket are punctuation the voice should not name, and four acronyms the curriculum uses are
     spelled out as letters instead of being read as a word. Nothing here touches what is displayed;
     it only cleans the string handed to the voice. */
  var ACR = { 'ICT': 'I C T', 'AI': 'A I', 'PE': 'P E', 'GEM': 'G E M' };
  window.fdClean = function (text) {
    var t = String(text == null ? '' : text);
    if (!t) return '';
    t = t.replace(/\bP\.?\s?E\.?\b\.?/g, 'P E');
    t = t.replace(/\bICT\b/g, 'I C T').replace(/\bAI\b/g, 'A I').replace(/\bGEM\b/g, 'G E M');
    t = t.replace(/\s*\/\s*/g, ' or ');
    t = t.replace(/\s*=\s*/g, ', ');
    t = t.replace(/\.{2,}/g, ', ');
    t = t.replace(/[()\[\]{}]/g, ' ');
    t = t.replace(/\s*[,;]\s*/g, ', ').replace(/\s{2,}/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '');
    return t;
  };
  window.fdSay = function (text) {
    try {
      if (!window.speechSynthesis) return false;
      var t = window.fdClean ? window.fdClean(text) : String(text == null ? '' : text);
      if (!t) return false;
      var u = new SpeechSynthesisUtterance(t);
      var v = window.fdVoice();
      u.lang = (v && v.lang) ? v.lang : 'en-US';
      if (v) u.voice = v;
      u.rate = 0.9;
      u.pitch = 1;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  };
})();
