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
  window.fdSay = function (text) {
    try {
      if (!window.speechSynthesis) return false;
      var t = String(text == null ? '' : text);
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
