/* fd-party.js - one celebration layer for every answer surface.
   Right answer: fireworks behind, confetti, ribbons, a happy face, clapping hands.
   Wrong answer: a soft disappointed face and a quiet puff, never the fireworks.
   Nothing here takes a tap: every node is pointer-events:none and the whole layer
   removes itself when it is done. Sound is the app's own correct-answer sound (the
   fx layer already plays it) plus one recorded «أووووه» on a wrong answer; both are
   skipped when the app is muted (fd-fx=0). The clapping is hands on screen only. */
(function () {
  if (window.__party) return;
  var DUR = { right: 1700, wrong: 1200 };
  var overlay = null, canvas = null, ctx = null, face = null, hands = null;
  var parts = [], raf = 0, stopAt = 0, mode = '', lastAt = 0, dpr = 1;
  var audio = null;

  function node(tag, cls, css) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (css) n.style.cssText = css;
    return n;
  }
  function muted() {
    try { return localStorage.getItem('fd-fx') === '0'; } catch (e) { return false; }
  }
  function faceSvg(kind) {
    var mouth = kind === 'right'
      ? '<path d="M28 46q12 14 24 0" fill="none" stroke="#4b2e8f" stroke-width="5" stroke-linecap="round"/>'
      : '<path d="M28 52q12 -12 24 0" fill="none" stroke="#4b2e8f" stroke-width="5" stroke-linecap="round"/>';
    var eyes = kind === 'right'
      ? '<circle cx="31" cy="34" r="4.5" fill="#4b2e8f"/><circle cx="49" cy="34" r="4.5" fill="#4b2e8f"/>'
      : '<path d="M26 33q5 -5 10 0" fill="none" stroke="#4b2e8f" stroke-width="4" stroke-linecap="round"/><path d="M44 33q5 -5 10 0" fill="none" stroke="#4b2e8f" stroke-width="4" stroke-linecap="round"/>';
    var cheeks = kind === 'right'
      ? '<circle cx="21" cy="45" r="5" fill="#ffb3c7" opacity=".85"/><circle cx="59" cy="45" r="5" fill="#ffb3c7" opacity=".85"/>' : '';
    return '<svg viewBox="0 0 80 80" width="80" height="80" aria-hidden="true">' +
      '<circle cx="40" cy="40" r="34" fill="#ffe9a8"/>' +
      '<circle cx="40" cy="40" r="34" fill="none" stroke="#f0b429" stroke-width="3"/>' +
      cheeks + eyes + mouth + '</svg>';
  }
  function handsSvg() {
    return '<svg viewBox="0 0 80 40" width="80" height="40" aria-hidden="true">' +
      '<g class="fd-p-hl"><path d="M36 34q-6-10-10-16-3-5 1-8 4-2 7 3l5 8" fill="#ffd9b3" stroke="#e0a878" stroke-width="2" stroke-linejoin="round"/></g>' +
      '<g class="fd-p-hr"><path d="M44 34q6-10 10-16 3-5-1-8-4-2-7 3l-5 8" fill="#ffd9b3" stroke="#e0a878" stroke-width="2" stroke-linejoin="round"/></g>' +
      '</svg>';
  }

  function build() {
    if (overlay) return;
    overlay = node('div', 'fd-party', 'position:fixed;inset:0;z-index:2147482000;pointer-events:none;overflow:hidden');
    canvas = node('canvas', null, 'position:absolute;inset:0;width:100%;height:100%;display:block');
    overlay.appendChild(canvas);
    face = node('div', 'fd-party-face', 'position:absolute;left:50%;top:14%;transform:translateX(-50%);filter:drop-shadow(0 6px 12px rgba(0,0,0,.25))');
    overlay.appendChild(face);
    hands = node('div', 'fd-party-hands', 'position:absolute;left:50%;top:calc(14% + 84px);transform:translateX(-50%)');
    overlay.appendChild(hands);
    document.body.appendChild(overlay);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function burst(x, y) {
    var n = 34, hue = [48, 330, 265, 175][Math.floor(Math.random() * 4)];
    for (var i = 0; i < n; i++) {
      var a = (Math.PI * 2 * i) / n + Math.random() * 0.2, s = 2.2 + Math.random() * 3.4;
      parts.push({ t: 'spark', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, c: 'hsl(' + (hue + Math.random() * 24 - 12) + ',92%,62%)', r: 1.6 + Math.random() * 1.8 });
    }
  }
  function confetti(n) {
    var cs = ['#ffd166', '#ff8fab', '#7c5cd6', '#4ecdc4', '#ffb703', '#f6f7d7'];
    for (var i = 0; i < n; i++) {
      parts.push({ t: 'conf', x: Math.random() * innerWidth, y: -20 - Math.random() * 120, vx: (Math.random() - 0.5) * 1.2, vy: 1.8 + Math.random() * 2.2, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.22, w: 5 + Math.random() * 5, h: 9 + Math.random() * 7, c: cs[i % cs.length], life: 1 });
    }
  }
  function ribbons(n) {
    var cs = ['#ffd166', '#ff8fab', '#7c5cd6', '#4ecdc4'];
    for (var i = 0; i < n; i++) {
      parts.push({ t: 'rib', x: Math.random() * innerWidth, y: -40 - Math.random() * 200, vx: (Math.random() - 0.5) * 0.7, vy: 1.4 + Math.random() * 1.4, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.12, len: 26 + Math.random() * 26, c: cs[i % cs.length], life: 1 });
    }
  }
  function puff(x, y) {
    for (var i = 0; i < 16; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6, s = 0.6 + Math.random() * 1.4;
      parts.push({ t: 'dot', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, r: 2 + Math.random() * 3, c: 'rgba(124,92,214,.55)' });
    }
  }

  function frame() {
    if (!ctx) return;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      if (p.t === 'spark') {
        p.x += p.vx; p.y += p.vy; p.vy += 0.055; p.vx *= 0.985; p.vy *= 0.985; p.life -= 0.016;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      } else if (p.t === 'conf') {
        p.x += p.vx; p.y += p.vy; p.vy += 0.02; p.rot += p.vr;
        if (p.y > innerHeight + 30) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = 1; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      } else if (p.t === 'rib') {
        p.x += p.vx + Math.sin((p.y + p.len) * 0.02) * 0.5; p.y += p.vy; p.rot += p.vr;
        if (p.y > innerHeight + 60) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = 0.95; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.strokeStyle = p.c; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, -p.len / 2); ctx.quadraticCurveTo(6, 0, 0, p.len / 2); ctx.stroke(); ctx.restore();
      } else {
        p.x += p.vx; p.y += p.vy; p.life -= 0.02;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (parts.length && Date.now() < stopAt) raf = requestAnimationFrame(frame);
    else end();
  }

  function end() {
    cancelAnimationFrame(raf); raf = 0; parts = []; stopAt = 0;
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    overlay = canvas = ctx = face = hands = null;
  }

  function fire(kind) {
    if (kind !== 'right' && kind !== 'wrong') return;
    var now = Date.now();
    if (now - lastAt < 260) return;          // the same answer must not fire twice
    lastAt = now;
    if (overlay) end();                       // a fast pupil: start the new one clean
    build();
    mode = kind;
    overlay.className = 'fd-party fd-party-' + kind;
    face.innerHTML = faceSvg(kind);
    hands.innerHTML = kind === 'right' ? handsSvg() : '';
    if (kind === 'right') {
      burst(innerWidth * 0.28, innerHeight * 0.3);
      burst(innerWidth * 0.72, innerHeight * 0.24);
      confetti(52); ribbons(9);
      if (!muted()) { try { window.__fx && window.__fx.play && null; } catch (e) {} }
    } else {
      puff(innerWidth / 2, innerHeight * 0.34);
      if (!muted()) {
        try {
          if (!audio) audio = new Audio('/assets/sfx/wrong-ooh.mp3');
          audio.currentTime = 0; audio.play().catch(function () {});
        } catch (e) {}
      }
    }
    stopAt = Date.now() + DUR[kind] + 900;
    raf = requestAnimationFrame(frame);
    clearTimeout(fire._t);
    fire._t = setTimeout(end, DUR[kind]);
  }

  window.__party = fire;

  // the fx layer already decides what counts as a right or a wrong answer on every
  // surface; it publishes each one through window.__onFx, and this is the listener.
  window.__onFx = function (k) {
    try { if (k === 'ok' || k === 'win') fire('right'); else if (k === 'bad') fire('wrong'); } catch (e) {}
  };
})();
