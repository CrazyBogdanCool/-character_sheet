'use strict';
const FX = (() => {
  const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ✦✧';
  const NOTES = ['♪', '♫', '♩', '♬'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const TAU = Math.PI * 2;

  let canvas, ctx, w = 0, h = 0, dpr = 1, parts = [], layers = [], raf = 0, last = 0, enabled = true, gSpeed = 1, gDensity = 1;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const colorOf = L => L.colors ? pick(L.colors) : (L.color || '#ffffff');

  const T = {
    motes: {
      init(p, L, first) {
        p.x = rnd(0, w); p.y = first ? rnd(0, h) : h + 10; p.r = rnd(0.8, 2.4);
        p.vy = L.rise ? rnd(-0.5, -0.9) : rnd(-0.12, -0.38); p.ph = rnd(0, TAU); p.a = rnd(0.25, 0.7);
      },
      step(p, dt) { p.y += p.vy * dt; p.ph += 0.012 * dt; p.x += Math.sin(p.ph) * 0.3 * dt; return p.y > -12; },
      draw(p) {
        ctx.globalAlpha = p.a * 0.25; dot(p.x, p.y, p.r * 3.2, p.c);
        ctx.globalAlpha = p.a; dot(p.x, p.y, p.r, p.c);
      }
    },
    leaves: {
      init(p, L, first) {
        p.x = rnd(-20, w); p.y = first ? rnd(-h, h) : -20; p.s = rnd(5, 11); p.vy = rnd(0.35, 0.9);
        p.rot = rnd(0, TAU); p.vr = rnd(-0.03, 0.03); p.ph = rnd(0, TAU); p.amp = rnd(0.3, 1.1); p.a = rnd(0.55, 0.9);
      },
      step(p, dt) { p.y += p.vy * dt; p.ph += 0.018 * dt; p.x += Math.sin(p.ph) * p.amp * dt + 0.15 * dt; p.rot += p.vr * dt; return p.y < h + 20 && p.x < w + 30; },
      draw(p) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.42, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = p.a * 0.5; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(-p.s, 0); ctx.lineTo(p.s, 0); ctx.stroke(); ctx.restore();
      }
    },
    petals: {
      init(p, L, first) { T.leaves.init(p, L, first); p.s = rnd(4, 8); p.flip = rnd(0, TAU); },
      step(p, dt) { p.flip += 0.05 * dt; return T.leaves.step(p, dt); },
      draw(p) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.abs(Math.sin(p.flip)) * 0.8 + 0.2);
        ctx.globalAlpha = p.a; ctx.fillStyle = p.c; ctx.beginPath();
        ctx.moveTo(0, -p.s); ctx.quadraticCurveTo(p.s, 0, 0, p.s); ctx.quadraticCurveTo(-p.s, 0, 0, -p.s); ctx.fill(); ctx.restore();
      }
    },
    fireflies: {
      glow: true,
      init(p) { p.x = rnd(0, w); p.y = rnd(0, h); p.ang = rnd(0, TAU); p.sp = rnd(0.15, 0.5); p.ph = rnd(0, TAU); p.ps = rnd(0.02, 0.05); },
      step(p, dt) {
        p.ang += rnd(-0.15, 0.15) * dt; p.x += Math.cos(p.ang) * p.sp * dt; p.y += Math.sin(p.ang) * p.sp * dt; p.ph += p.ps * dt;
        if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10; if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10; return true;
      },
      draw(p) {
        const a = 0.15 + 0.85 * Math.max(0, Math.sin(p.ph));
        ctx.globalAlpha = a * 0.18; dot(p.x, p.y, 9, p.c); ctx.globalAlpha = a * 0.35; dot(p.x, p.y, 4, p.c);
        ctx.globalAlpha = a; dot(p.x, p.y, 1.6, p.c);
      }
    },
    bubbles: {
      init(p, L, first) { p.x = rnd(0, w); p.y = first ? rnd(0, h) : h + 12; p.r = rnd(1.5, 6.5); p.vy = -rnd(0.35, 1.1) * (0.6 + p.r / 8); p.ph = rnd(0, TAU); p.a = rnd(0.25, 0.6); },
      step(p, dt) { p.y += p.vy * dt; p.ph += 0.05 * dt; p.x += Math.sin(p.ph) * 0.35 * dt; return p.y > -12; },
      draw(p) {
        ctx.globalAlpha = p.a; ctx.strokeStyle = p.c; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.stroke();
        ctx.globalAlpha = p.a * 0.8; dot(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.25, p.c);
      }
    },
    embers: {
      glow: true,
      init(p, L, first) { p.x = rnd(0, w); p.y = first ? rnd(0, h) : h + rnd(0, 30); p.r = rnd(0.8, 2.4); p.vy = -rnd(0.5, 1.7); p.vx = rnd(-0.3, 0.3); p.life = first ? rnd(40, 400) : rnd(200, 500); p.ph = rnd(0, TAU); },
      step(p, dt) { p.y += p.vy * dt; p.ph += 0.2 * dt; p.x += (p.vx + Math.sin(p.ph * 0.2) * 0.3) * dt; p.life -= dt; return p.life > 0 && p.y > -10; },
      draw(p) {
        const a = Math.min(1, p.life / 80) * (0.6 + 0.4 * Math.sin(p.ph));
        ctx.globalAlpha = a * 0.25; dot(p.x, p.y, p.r * 4, p.c); ctx.globalAlpha = a; dot(p.x, p.y, p.r, p.c);
      }
    },
    sparks: {
      glow: true,
      init(p, L, first) { p.x = rnd(0, w); p.y = first ? rnd(h * 0.3, h) : h + 5; const ang = rnd(-Math.PI * 0.8, -Math.PI * 0.2); const sp = rnd(1.5, 4); p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp; p.life = first ? rnd(0, 90) : rnd(50, 110); p.max = p.life; p.delay = first ? rnd(0, 120) : rnd(0, 80); },
      step(p, dt) { if (p.delay > 0) { p.delay -= dt; return true; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.025 * dt; p.vx *= 0.995; p.life -= dt; return p.life > 0; },
      draw(p) {
        if (p.delay > 0) return; const a = p.life / p.max; ctx.globalAlpha = a; ctx.strokeStyle = p.c; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 3, p.y - p.vy * 3); ctx.stroke();
      }
    },
    snow: {
      init(p, L, first) {
        p.x = rnd(0, w); p.y = first ? rnd(0, h) : -10; p.r = rnd(0.8, 3); p.rain = !!L.rain;
        p.vy = p.rain ? rnd(5, 9) : rnd(0.3, 0.6) + p.r * 0.25; p.ph = rnd(0, TAU); p.a = rnd(0.4, 0.9) * (p.rain ? 0.4 : 1);
      },
      step(p, dt) { p.y += p.vy * dt; p.ph += 0.02 * dt; p.x += (p.rain ? -1.2 : Math.sin(p.ph) * 0.5) * dt; return p.y < h + 10; },
      draw(p) {
        ctx.globalAlpha = p.a;
        if (p.rain) { ctx.strokeStyle = p.c; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 1.8, p.y - 12); ctx.stroke(); }
        else dot(p.x, p.y, p.r, p.c);
      }
    },
    sand: {
      init(p, L, first) { p.x = first ? rnd(0, w) : -30; p.y = rnd(0, h); p.len = rnd(6, 22); p.vx = rnd(2, 5); p.vy = rnd(-0.2, 0.3); p.a = rnd(0.12, 0.38); },
      step(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; return p.x < w + 30; },
      draw(p) { ctx.globalAlpha = p.a; ctx.strokeStyle = p.c; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.len, p.y - p.vy * 4); ctx.stroke(); }
    },
    stars: {
      init(p) { p.x = rnd(0, w); p.y = rnd(0, h); p.r = rnd(0.3, 1.5); p.ph = rnd(0, TAU); p.sp = rnd(0.01, 0.05); },
      step(p, dt) { p.ph += p.sp * dt; return true; },
      draw(p) { ctx.globalAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(p.ph)); dot(p.x, p.y, p.r, p.c); }
    },
    shoot: {
      glow: true,
      init(p) { p.delay = rnd(120, 900); p.x = rnd(w * 0.1, w * 0.9); p.y = rnd(0, h * 0.4); p.vx = rnd(7, 12) * (Math.random() < 0.5 ? -1 : 1); p.vy = rnd(2.5, 4.5); p.life = 50; },
      step(p, dt) { if (p.delay > 0) { p.delay -= dt; return true; } p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; return p.life > 0; },
      draw(p) {
        if (p.delay > 0) return; ctx.globalAlpha = Math.min(1, p.life / 20); ctx.strokeStyle = p.c; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 7, p.y - p.vy * 7); ctx.stroke();
      }
    },
    notes: {
      init(p, L, first) { p.x = rnd(0, w); p.y = first ? rnd(0, h) : h + 20; p.g = pick(NOTES); p.s = rnd(14, 28); p.vy = -rnd(0.3, 0.7); p.ph = rnd(0, TAU); p.rot = rnd(-0.3, 0.3); p.a = rnd(0.35, 0.75); },
      step(p, dt) { p.y += p.vy * dt; p.ph += 0.02 * dt; p.x += Math.sin(p.ph) * 0.6 * dt; return p.y > -30; },
      draw(p) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + Math.sin(p.ph) * 0.2);
        ctx.globalAlpha = p.a * Math.min(1, (h - p.y) / 120 + 0.1); ctx.fillStyle = p.c; ctx.font = `${p.s}px serif`; ctx.fillText(p.g, 0, 0); ctx.restore();
      }
    },
    runes: {
      glow: true,
      init(p, L, first) { p.x = rnd(0, w); p.y = rnd(0, h); p.g = pick([...RUNES]); p.s = rnd(16, 34); p.life = p.max = rnd(200, 420); if (first) p.life = rnd(0, p.max); },
      step(p, dt) { p.life -= dt; p.y -= 0.15 * dt; return p.life > 0; },
      draw(p) { ctx.globalAlpha = Math.sin(Math.PI * (p.life / p.max)) * 0.55; ctx.fillStyle = p.c; ctx.font = `${p.s}px serif`; ctx.fillText(p.g, p.x, p.y); }
    },
    rain: {
      init(p, L, first) { T.snow.init(p, { ...L, rain: true }, first); },
      step(p, dt) { return T.snow.step(p, dt); },
      draw(p) { T.snow.draw(p); }
    },
    fire: {
      glow: true,
      init(p, L, first) {
        const a = L.anchor ? L.anchor() : { x: w / 2, y: h * 0.9, s: 1 }; const s = a.s || 1;
        p.x = a.x + rnd(-14, 14) * s; p.y = a.y - rnd(0, 6) * s; p.s = s; p.r = rnd(3, 7) * s;
        p.vy = -rnd(0.6, 1.5) * Math.sqrt(s); p.vx = rnd(-0.25, 0.25); p.life = p.max = rnd(30, 70); if (first) p.life = rnd(1, p.max);
        p.ember = Math.random() < 0.12; if (p.ember) { p.r = rnd(0.8, 1.8) * s; p.life = p.max = rnd(80, 160); p.vy *= 1.3; }
        p.ph = rnd(0, TAU);
      },
      step(p, dt) { p.y += p.vy * dt; p.ph += 0.15 * dt; p.x += (p.vx + Math.sin(p.ph) * (p.ember ? 0.6 : 0.25)) * dt; p.life -= dt; return p.life > 0; },
      draw(p) {
        const k = p.life / p.max;
        if (p.ember) { ctx.globalAlpha = k; dot(p.x, p.y, p.r, '#ffb347'); return; }
        const col = k > 0.7 ? '#fff3b0' : k > 0.45 ? '#ffb347' : k > 0.2 ? '#ff6a1a' : '#9b2c10';
        ctx.globalAlpha = k * 0.22; dot(p.x, p.y, p.r * 2.6 * (0.5 + k), col);
        ctx.globalAlpha = k * 0.75; dot(p.x, p.y, p.r * (0.4 + k * 0.8), col);
      }
    },
    smoke: {
      init(p, L, first) { p.x = rnd(-100, w + 100); p.y = first ? rnd(0, h) : h + 160; p.r = rnd(80, 190); p.vy = -rnd(0.08, 0.3); p.vx = rnd(-0.15, 0.15); p.a = rnd(0.06, 0.14); },
      step(p, dt) { p.y += p.vy * dt; p.x += p.vx * dt; return p.y > -p.r - 20; },
      draw(p) {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, p.c); g.addColorStop(1, 'transparent');
        ctx.globalAlpha = p.a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      }
    }
  };

  function dot(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }

  function make(L, first) {
    const p = { type: L.type, L, c: colorOf(L) };
    T[L.type].init(p, L, first); return p;
  }

  function spawnAll() {
    parts = [];
    const scale = Math.min(1.5, Math.max(0.35, (w * h) / (1440 * 860)));
    layers.forEach(L => { if (!T[L.type]) return; const n = Math.round(L.n * (L.type === 'fire' ? 1 : scale) * gDensity); for (let i = 0; i < n; i++) parts.push(make(L, true)); });
  }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function frame(t) {
    raf = 0;
    if (!active()) { ctx.clearRect(0, 0, w, h); return; }
    const dt = Math.min(3, (t - (last || t)) / 16.67); last = t;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < parts.length; i++) {
      let p = parts[i];
      const def = T[p.type];
      if (!def.step(p, dt * gSpeed * (p.L.speed || 1))) { p = parts[i] = make(p.L, false); }
      ctx.globalCompositeOperation = def.glow ? 'lighter' : 'source-over';
      def.draw(p);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    raf = requestAnimationFrame(frame);
  }

  const active = () => enabled && !reduce.matches && !document.hidden && layers.length > 0;
  function start() { if (!raf && active()) { last = 0; raf = requestAnimationFrame(frame); } else if (!active()) ctx && ctx.clearRect(0, 0, w, h); }

  return {
    init(el) {
      canvas = el; ctx = canvas.getContext('2d'); resize();
      let to; window.addEventListener('resize', () => { clearTimeout(to); to = setTimeout(() => { resize(); spawnAll(); }, 150); });
      document.addEventListener('visibilitychange', start);
      reduce.addEventListener?.('change', start);
    },
    set(newLayers) {
      layers = newLayers || [];
      canvas.style.opacity = '0';
      setTimeout(() => { spawnAll(); canvas.style.opacity = ''; start(); }, 350);
    },
    setEnabled(v) { enabled = v; start(); },
    setGlobal({ speed = 1, density = 1 } = {}) { const respawn = density !== gDensity; gSpeed = speed; gDensity = density; if (respawn && canvas) { spawnAll(); start(); } },
    types: () => Object.keys(T),
    resize() { if (canvas) { resize(); spawnAll(); } }
  };
})();
