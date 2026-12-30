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
  function faceImg(kind) {
    var src = kind === 'right' ? '/assets/face/ahmed-happy.webp' : '/assets/face/ahmed-annoyed.webp';
    return '<img src="' + src + '" width="76" height="76" alt="" ' +
      'style="width:76px;height:76px;border-radius:50%;display:block;background:#fff;' +
      'border:3px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,.3)">';
  }
  function handsSvg() {
    var finger = function (x, y, h, rot) {
      return '<rect x="' + x + '" y="' + y + '" width="11" height="' + h + '" rx="5.5" fill="#ffd9b3" stroke="#e0a878" stroke-width="2.6" transform="rotate(' + rot + ' ' + (x + 5.5) + ' ' + (y + h) + ')"/>';
    };
    var hand = function (side) {
      var f = '';
      f += finger(34, 20, 30, -16);
      f += finger(46, 14, 36, -6);
      f += finger(58, 14, 36, 4);
      f += finger(70, 20, 30, 14);
      f += '<path d="M34 46q0-12 20-12t20 12q2 16-20 16T34 46Z" fill="#ffd9b3" stroke="#e0a878" stroke-width="2.6"/>';
      f += '<path d="M40 62h28" stroke="#e0a878" stroke-width="2.6" stroke-linecap="round"/>';
      return '<g class="fd-p-h' + side + '">' + f + '</g>';
    };
    return '<svg viewBox="0 0 160 80" width="160" height="80" aria-hidden="true">' +
      '<g transform="translate(0,0)">' + hand('l') + '</g>' +
      '<g transform="translate(160,0) scale(-1,1)">' + hand('r') + '</g></svg>';
  }

  function faceTop() {
    var bottom = 0, rows = document.querySelectorAll('.hub-chips, .hub-subnav, .fd-nav, .hub-unit');
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i].getBoundingClientRect();
      if (r.height && r.bottom > bottom && r.top < innerHeight * 0.7) bottom = r.bottom;
    }
    var t = bottom ? bottom + 10 : innerHeight * 0.4;
    return Math.round(Math.min(Math.max(t, 130), innerHeight * 0.52));
  }
  function build() {
    if (overlay) return;
    overlay = node('div', 'fd-party', 'position:fixed;inset:0;z-index:2147482000;pointer-events:none;overflow:hidden');
    canvas = node('canvas', null, 'position:absolute;inset:0;width:100%;height:100%;display:block');
    overlay.appendChild(canvas);
    face = node('div', 'fd-party-face', 'position:absolute;left:50%;top:' + faceTop() + 'px;transform:translateX(-50%);filter:drop-shadow(0 6px 12px rgba(0,0,0,.25))');
    overlay.appendChild(face);
    hands = node('div', 'fd-party-hands', 'position:absolute;left:50%;top:' + (faceTop() + 108) + 'px;transform:translateX(-50%)');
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
    face.innerHTML = faceImg(kind);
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
    var right = k === 'ok' || k === 'win', wrong = k === 'bad';
    if (!right && !wrong) return;
    var state = right ? 'ok' : 'bad';
    try { fire(right ? 'right' : 'wrong'); } catch (e) {}
    // the app's own encouragement toast, with a line from its own bank, so every
    // surface that scores an answer shows his face and a line he has not just seen
    try {
      if (window.__fdjy && window.__fdjypick) window.__fdjy(state, window.__fdjypick(state));
    } catch (e) {}
  };
})();
