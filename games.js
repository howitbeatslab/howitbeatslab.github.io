// How It Beats — Machine Arcade: 10 one-button pixel games where the mechanism plays the beat.
// Uses audio(), AC, NB from the page script. Canvas 160x160, scaled with crisp pixels.
'use strict';
(() => {
  const cv = document.getElementById('arcade');
  if (!cv) return;
  const g = cv.getContext('2d');
  const W = 160, H = 160, TAU = Math.PI * 2;
  const C = { bg: '#0a0e26', navy: '#0E1330', y: '#FFD23F', gold: '#C7871A', r: '#FF3D5E', c: '#45CBFF', mint: '#2FB5A5', mintD: '#1d7f74', s: '#CDD6E6', d: '#7C879E', w: '#FFFFFF', denim: '#3f5f94', brown: '#7a4a2c', orange: '#ff8a3d' };
  const P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const TX = (t, x, y, c = C.w, size = 8, align = 'left') => { g.font = `${size}px "Press Start 2P", monospace`; g.textAlign = align; g.textBaseline = 'top'; g.fillStyle = c; g.fillText(t, Math.round(x), Math.round(y)); };
  const ring = (cx, cy, r, c, step = 3) => { for (let i = 0; i < 360; i += step) { const a = (i * Math.PI) / 180; P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2, 2, c); } };
  const disc = (cx, cy, r, c) => { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); P(cx - w, cy + y, w * 2 + 1, 1, c); } };
  const line = (x1, y1, x2, y2, c, w = 2) => { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) | 0; for (let i = 0; i <= n; i++) { const t = n ? i / n : 0; P(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, w, w, c); } };
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ── sounds ──
  const A = () => (typeof audio === 'function' ? audio() : null);
  function tone(n, d = 0.12, v = 0.08, type = 'square') { const ac = A(); if (!ac) return; const t = ac.currentTime + 0.005; const o = ac.createOscillator(), gn = ac.createGain(); o.type = type; o.frequency.value = 440 * Math.pow(2, n / 12); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(v, t + 0.004); gn.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(gn).connect(ac.destination); o.start(t); o.stop(t + d + 0.02); }
  function thump(v = 0.7) { const ac = A(); if (!ac) return; kick(ac.currentTime + 0.005); }
  function hiss(d = 0.05, f = 7000, v = 0.15, type = 'highpass') { const ac = A(); if (!ac) return; noise(ac.currentTime + 0.005, d, f, v, type); }
  const bang = () => { thump(); hiss(0.25, 900, 0.4, 'lowpass'); };
  const click = () => hiss(0.03, 5000, 0.25);
  const fail = () => { tone(-24, 0.25, 0.12, 'sawtooth'); tone(-25, 0.25, 0.08, 'square'); };
  const good = (n = 12) => tone(n, 0.1, 0.07);

  function lockSetup(s) { s.cur = 0; s.pins = Array.from({ length: 5 }, () => ({ w: rnd(1.6, 3.2) * (1 + s.level * 0.15), ph: rnd(0, TAU), set: false })); }
  function jetWhine(s, on) {
    const ac = A(); if (!ac) return;
    if (on && !s.osc) { s.osc = ac.createOscillator(); s.og = ac.createGain(); s.osc.type = 'sawtooth'; s.og.gain.value = 0.025; s.osc.connect(s.og).connect(ac.destination); s.osc.start(); }
    if (!on && s.osc) { s.osc.stop(); s.osc = null; }
  }

  // ── the 10 games ──
  const GAMES = [
    {
      id: 'stitch', name: 'STITCH', how: 'Tap when the needle hits the cloth.',
      init(s) { s.p = 0; s.v = 0.7; s.hits = 0; s.tapped = -1; s.checked = -1; s.feed = 0; },
      step(s, dt) {
        s.p += s.v * dt; const cyc = Math.floor(s.p), fr = s.p - cyc;
        if (fr > 0.68 && s.checked !== cyc) { s.checked = cyc; if (s.tapped !== cyc) miss(s, 'MISS'); }
        s.feed = Math.max(0, s.feed - dt * 4);
      },
      tap(s) {
        const cyc = Math.floor(s.p), fr = s.p - cyc; if (s.tapped === cyc) return; s.tapped = cyc;
        if (fr > 0.68) return miss(s, 'EARLY');
        const d = Math.abs(fr - 0.5);
        if (d < 0.07) hit(s, 3, 'PERFECT'); else if (d < 0.15) hit(s, 1, 'GOOD'); else return miss(s, d < 0.3 ? 'EARLY' : 'MISS');
        thump(); good([0, 3, 7, 10, 12][s.hits % 5]); s.hits++; s.feed = 1;
        if (s.hits % 8 === 0) { s.v *= 1.25; say(s, 'FASTER!', C.r); }
      },
      draw(s) {
        const fr = s.p - Math.floor(s.p), tip = 66 + 44 * (1 - Math.cos(TAU * fr)) / 2;
        P(52, 0, 56, 30, C.mint); P(52, 28, 56, 4, C.mintD);
        P(0, 106, 160, 10, C.denim); P(0, 116, 160, 44, C.mint);
        const off = (s.hits * 10 + (1 - s.feed) * 10) % 10;
        for (let x = -10; x < 170; x += 10) P(x - off, 105, 6, 2, C.r);
        if (Math.abs(fr - 0.5) < 0.15) P(70, 102, 20, 2, C.y);
        P(78, 32, 4, tip - 44, C.d); P(79, tip - 14, 2, 14, C.w); P(81, 32, 1, tip - 32, C.r);
      },
    },
    {
      id: 'engine', name: 'ENGINE', how: 'Fire the spark when the piston is at the top.',
      init(s) { s.a = Math.PI; s.rpm = 900; s.fired = null; s.flame = 0; s.lives = 3; },
      step(s, dt) {
        const rev = 0.5 + s.rpm / 3000; s.a += TAU * rev * dt;
        s.rpm = Math.max(600, s.rpm - 140 * dt); s.score = Math.max(s.score, Math.round(s.rpm));
        s.flame = Math.max(0, s.flame - dt * 3);
      },
      tap(s) {
        const k = Math.round(s.a / TAU); if (s.fired === k) return; s.fired = k;
        const d = Math.abs(s.a / TAU - k);
        if (d < 0.06) { s.rpm += 700; s.flame = 1; bang(); say(s, 'BANG!', C.y); }
        else if (d < 0.12) { s.rpm += 350; s.flame = 0.6; bang(); say(s, 'GOOD', C.c); }
        else { s.rpm = Math.max(600, s.rpm - 500); miss(s, 'BACKFIRE'); }
        if (s.rpm > 9000) say(s, 'REDLINE!', C.r);
      },
      draw(s) {
        const top = 40 + 30 * (1 - Math.cos(s.a)) / 2;
        P(50, 16, 6, 110, C.d); P(104, 16, 6, 110, C.d); P(50, 12, 60, 6, C.d); P(76, 4, 8, 10, C.s);
        if (s.flame > 0) { P(56, 18, 48, top - 18, s.flame > 0.5 ? C.y : C.orange); P(64, 22, 32, Math.max(2, top - 28), C.w); }
        P(57, top, 46, 18, C.s); P(57, top + 4, 46, 2, C.d);
        const px = 80 + 14 * Math.sin(s.a), py = 136 - 14 * Math.cos(s.a);
        line(80, top + 18, px, py, C.s, 3); ring(80, 136, 14, C.gold, 6); disc(px, py, 3, C.y);
        const bar = Math.min(1, s.rpm / 9000); P(126, 30, 10, 100, C.navy); P(126, 130 - bar * 100, 10, bar * 100, bar > 0.85 ? C.r : C.c);
        TX(String(Math.round(s.rpm)), 131, 134, C.y, 6, 'center');
      },
    },
    {
      id: 'lock', name: 'LOCKPICK', how: 'Set each pin when its gap meets the line.',
      init(s) { s.level = 1; lockSetup(s); },
      step(s) { for (const p of s.pins) if (!p.set) p.y = 70 + 20 * Math.sin(s.t * p.w + p.ph); },
      tap(s) {
        const p = s.pins[s.cur];
        if (Math.abs(p.y - 70) < 4.5) { p.set = true; p.y = 70; click(); good(7 + s.cur * 2); s.cur++; s.score += 10 * s.level;
          if (s.cur === 5) { s.score += 50 * s.level; s.level++; say(s, 'UNLOCKED!', C.y); tone(19, 0.3); setTimeout(() => lockSetup(s), 700); } }
        else { miss(s, 'JAMMED'); s.pins.forEach((q) => (q.set = false)); s.cur = 0; }
      },
      draw(s) {
        P(20, 24, 120, 100, C.y); P(20, 24, 120, 6, C.gold); P(74, 128, 12, 18, C.gold); P(77, 132, 6, 10, C.navy);
        for (let i = 0; i < 5; i++) {
          const p = s.pins[i], x = 34 + i * 22, y = p.y ?? 70;
          P(x, 30, 12, y - 30, p.set ? C.c : C.r); P(x, y, 12, 120 - y, C.s); P(x, y - 1, 12, 2, C.navy);
          if (i === s.cur) { P(x + 3, 14, 6, 6, C.w); }
        }
        for (let x = 22; x < 138; x += 6) P(x, 69, 3, 2, C.mint);
        TX('LV ' + s.level, 80, 150, C.y, 6, 'center');
      },
    },
    {
      id: 'watch', name: 'WATCH', how: 'Stop the second hand exactly on 12.',
      init(s) { s.ang = rnd(60, 300); s.w = 220; s.stop = 0; s.res = ''; },
      step(s, dt) { if (s.stop > 0) { s.stop -= dt; if (s.stop <= 0) { s.ang = rnd(60, 300); s.w *= 1.12; } } else s.ang = (s.ang + s.w * dt) % 360; },
      tap(s) {
        if (s.stop > 0) return; s.stop = 1; const e = Math.min(s.ang, 360 - s.ang);
        if (e < 5) hit(s, 10, 'PERFECT'); else if (e < 15) hit(s, 5, 'CLOSE'); else if (e < 30) hit(s, 2, 'OK'); else return miss(s, Math.round(e) + '° OFF');
        thump(); good(e < 5 ? 19 : 12);
      },
      draw(s) {
        P(66, 0, 28, 30, C.brown); P(66, 132, 28, 28, C.brown);
        disc(80, 82, 52, C.s); disc(80, 82, 46, C.w);
        for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; P(80 + Math.sin(a) * 40 - 1, 82 - Math.cos(a) * 40 - 1, 3, 3, i === 0 ? C.r : C.navy); }
        const a = (s.ang * Math.PI) / 180; line(80, 82, 80 + Math.sin(a) * 40, 82 - Math.cos(a) * 40, C.r, 2); disc(80, 82, 3, C.navy);
      },
    },
    {
      id: 'zipper', name: 'ZIPPER', how: 'Tap as fast as you can. 10 seconds.', noLives: true,
      init(s) { s.time = 10; },
      step(s, dt) { s.time -= dt; if (s.time <= 0) { s.time = 0; over(s); } },
      tap(s) { s.score++; click(); tone([0, 2, 4, 7, 9][s.score % 5] + 12 * ((s.score / 5 | 0) % 2), 0.05, 0.05); if (s.score % 25 === 0) say(s, s.score + '!', C.y); },
      draw(s) {
        const top = 150 - (s.score % 36) * 3.8;
        for (let y = 8; y < 152; y += 6) { const closed = y >= top; P(closed ? 72 : 62 - (top - y) * 0.15, y, 8, 4, C.y); P(closed ? 80 : 90 + (top - y) * 0.15, y + 3, 8, 4, C.y); }
        P(68, top - 10, 24, 12, C.s); P(76, top + 2, 8, 12, C.d);
        P(10, 8, 6, 140, C.navy); P(10, 148 - (s.time / 10) * 140, 6, (s.time / 10) * 140, C.c);
        TX(s.time.toFixed(1), 140, 140, C.y, 6, 'center');
      },
    },
    {
      id: 'jet', name: 'JET', how: 'Hold to spool up. Stay in the green zone.', hold: true,
      init(s) { s.n = 25; s.held = false; s.acc = 0; },
      step(s, dt) {
        jetWhine(s, true);
        s.n = Math.max(0, s.n + (s.held ? 24 + s.n * 0.5 : -26) * dt);
        s.bc = 55 + 25 * Math.sin(s.t * 0.45) + 8 * Math.sin(s.t * 1.3);
        if (Math.abs(s.n - s.bc) < 8) { s.acc += dt * 10; s.score = Math.floor(s.acc); }
        if (s.n >= 100) { s.n = 30; miss(s, 'FLAMEOUT'); }
        if (s.osc) s.osc.frequency.setTargetAtTime(90 + s.n * 9, A().currentTime, 0.05);
        s.spin = (s.spin || 0) + s.n * dt * 0.25;
      },
      tap(s) { s.held = true; }, up(s) { s.held = false; },
      end(s) { jetWhine(s, false); },
      draw(s) {
        disc(66, 80, 52, C.d); disc(66, 80, 46, C.navy);
        for (let i = 0; i < 10; i++) { const a = s.spin + (i * TAU) / 10; line(66, 80, 66 + Math.cos(a) * 44, 80 + Math.sin(a) * 44, C.s, 2); }
        disc(66, 80, 9, C.c); disc(66, 80, 4, C.navy);
        P(132, 20, 14, 120, C.navy); const by = 140 - (s.bc / 100) * 120; P(132, by - 9.6, 14, 19.2, C.mint); P(132, 20, 14, 10, C.r);
        P(128, 140 - (s.n / 100) * 120 - 1, 22, 3, C.y);
      },
    },
    {
      id: 'heart', name: 'HEART', how: 'Listen to 4 beats, then tap on every beat.',
      init(s) { s.bpm = 72; s.next = 1.0; s.idx = 0; s.hitThis = false; s.played = false; s.pulse = 0; s.trace = []; },
      step(s, dt) {
        if (s.t >= s.next && !s.played) { s.played = true; s.pulse = 1; if (s.idx < 4) thump(); }
        if (s.t > s.next + 0.2) { if (s.idx >= 4 && !s.hitThis) miss(s, 'MISSED'); s.next += 60 / s.bpm; s.idx++; s.hitThis = false; s.played = false; if (s.idx > 4 && s.idx % 8 === 0) { s.bpm += 8; say(s, s.bpm + ' BPM', C.c); } }
        s.pulse = Math.max(0, s.pulse - dt * 3);
      },
      tap(s) {
        if (s.idx < 4 || s.hitThis) return; s.hitThis = true; const e = Math.abs(s.t - s.next); thump();
        if (e < 0.07) hit(s, 3, 'PERFECT'); else if (e < 0.15) hit(s, 1, 'GOOD'); else miss(s, 'OFF BEAT');
      },
      draw(s) {
        const k = 1 + s.pulse * 0.25, rows = ['..RR....RR..', '.RRRR..RRRR.', 'RRRRRRRRRRRR', 'RRRRWRRRRRRR', 'RRRRRRRRRRRR', '.RRRRRRRRRR.', '..RRRRRRRR..', '...RRRRRR...', '....RRRR....', '.....RR.....'];
        const px = 6 * k, ox = 80 - 6 * px, oy = 62 - 5 * px;
        rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') P(ox + x * px, oy + y * px, px + 0.5, px + 0.5, ch === 'W' ? C.w : C.r); }));
        for (let x = 0; x < 160; x++) { const tt = s.t - (160 - x) / 80, b = 60 / s.bpm, ph = ((tt - 1) % b + b) % b / b; let dy = 0; if (ph < 0.06) dy = -ph / 0.06 * 14; else if (ph < 0.12) dy = -14 + (ph - 0.06) / 0.06 * 20; else if (ph < 0.16) dy = 6 - (ph - 0.12) / 0.04 * 6; P(x, 132 + dy, 1, 2, C.r); }
        TX(s.idx < 4 ? 'LISTEN ' + (4 - s.idx) : 'YOUR TURN', 80, 146, s.idx < 4 ? C.c : C.y, 6, 'center');
      },
    },
    {
      id: 'musicbox', name: 'MUSIC BOX', how: 'Tap a lane when its pin reaches the comb.',
      init(s) { s.pins = []; s.spawn = 0.6; s.vy = 46; },
      step(s, dt) {
        s.spawn -= dt; if (s.spawn <= 0) { s.pins.push({ lane: (Math.random() * 3) | 0, y: -6 }); s.spawn = Math.max(0.32, 1.1 - s.score * 0.02); }
        s.vy = 46 + s.score * 1.2;
        for (const p of s.pins) p.y += s.vy * dt;
        for (const p of s.pins) if (p.y > 140 && !p.gone) { p.gone = true; miss(s, 'MISS'); }
        s.pins = s.pins.filter((p) => !p.gone);
      },
      tap(s, x) {
        let lane = x == null ? null : x < 53 ? 0 : x < 107 ? 1 : 2;
        const near = s.pins.filter((p) => Math.abs(p.y - 124) < 12 && (lane == null || p.lane === lane)).sort((a, b) => Math.abs(a.y - 124) - Math.abs(b.y - 124))[0];
        if (!near) return; near.gone = true; s.score++; tone([0, 4, 7][near.lane] + (s.score % 4 === 0 ? 12 : 0), 0.3, 0.09, 'triangle'); say(s, 'DING', C.y);
      },
      draw(s) {
        P(14, 0, 132, 120, C.gold); for (let y = (s.t * s.vy) % 12; y < 120; y += 12) P(14, y, 132, 1, C.brown);
        for (let l = 0; l < 3; l++) { const x = 30 + l * 50; P(x - 1, 0, 2, 120, 'rgba(10,14,38,.25)'); }
        for (const p of s.pins) P(30 + p.lane * 50 - 4, p.y - 4, 8, 8, C.y);
        P(10, 120, 140, 6, C.s); for (let l = 0; l < 3; l++) P(30 + l * 50 - 6, 126, 12, 18, C.s);
        TX('1', 30, 148, C.d, 6, 'center'); TX('2', 80, 148, C.d, 6, 'center'); TX('3', 130, 148, C.d, 6, 'center');
      },
    },
    {
      id: 'press', name: 'PRESS', how: 'Stamp each part when it is under the press.',
      init(s) { s.parts = []; s.gap = 0; s.vx = 34; s.ram = 0; },
      step(s, dt) {
        s.gap -= dt; if (s.gap <= 0) { s.parts.push({ x: -12, done: false }); s.gap = Math.max(0.55, 1.6 - s.score * 0.04) * rnd(0.85, 1.25); }
        s.vx = 34 + s.score * 1.6;
        for (const p of s.parts) p.x += s.vx * dt;
        for (const p of s.parts) if (p.x > 168 && !p.done && !p.out) { p.out = true; miss(s, 'MISSED'); }
        s.parts = s.parts.filter((p) => p.x < 175); s.ram = Math.max(0, s.ram - dt);
      },
      tap(s) {
        if (s.ram > 0) return; s.ram = 0.22; const p = s.parts.find((q) => !q.done && Math.abs(q.x - 80) < 9);
        if (p) { p.done = true; s.score++; bang(); say(s, 'STAMP', C.y); } else miss(s, 'EMPTY HIT');
      },
      draw(s) {
        P(60, 0, 40, 14, C.d); const down = s.ram > 0 ? Math.sin((1 - s.ram / 0.22) * Math.PI) : 0;
        P(74, 14, 12, 40 + down * 38, C.s); P(64, 50 + down * 38, 32, 10, C.d);
        P(0, 104, 160, 10, C.navy); for (let x = -(s.t * s.vx) % 10; x < 160; x += 10) P(x, 106, 5, 6, C.d);
        P(70, 102, 20, 2, 'rgba(255,210,63,.5)');
        for (const p of s.parts) { P(p.x - 8, 92, 16, 12, C.s); if (p.done) { P(p.x - 3, 96, 6, 4, C.y); } }
        P(0, 114, 160, 46, C.mintD);
      },
    },
    {
      id: 'pendulum', name: 'PENDULUM', how: 'Tap at each end of the swing to keep the clock alive.',
      init(s) { s.amp = 0.8; s.side = 0; },
      step(s, dt) { s.amp -= 0.11 * dt; if (s.amp < 0.12) { say(s, 'STOPPED', C.r); over(s); } s.th = s.amp * Math.sin((TAU / 1.4) * s.t); },
      tap(s) {
        const ph = Math.sin((TAU / 1.4) * s.t), side = ph > 0 ? 1 : -1;
        if (Math.abs(ph) > 0.82 && side !== s.side) { s.side = side; s.amp = Math.min(1, s.amp + 0.17); s.score++; tone(side > 0 ? 7 : 0, 0.08, 0.08); click(); say(s, side > 0 ? 'TICK' : 'TOCK', C.y); }
        else { s.amp -= 0.1; tone(-12, 0.1, 0.06); say(s, 'OFF', C.r); }
      },
      draw(s) {
        P(44, 4, 72, 152, C.brown); P(50, 10, 60, 140, '#5a3520');
        disc(80, 34, 20, C.w); ring(80, 34, 20, C.gold, 4);
        const ha = s.t * 0.5, ma = s.t * 3; line(80, 34, 80 + Math.sin(ha) * 10, 34 - Math.cos(ha) * 10, C.navy, 2); line(80, 34, 80 + Math.sin(ma) * 16, 34 - Math.cos(ma) * 16, C.r, 1);
        const th = s.th || 0, bx = 80 + Math.sin(th) * 70, by = 58 + Math.cos(th) * 70;
        line(80, 58, bx, by, C.gold, 2); disc(bx, by, 8, C.y); disc(80, 58, 3, C.s);
        P(52, 148, 56 * Math.max(0, s.amp), 4, s.amp < 0.3 ? C.r : C.c);
      },
    },
  ];

  // ── shared game state helpers ──
  function say(s, t, c = C.w) { s.msg = t; s.msgC = c; s.msgT = 0.7; }
  function hit(s, pts, t) { s.score += pts; say(s, t, pts >= 3 ? C.y : C.c); }
  function miss(s, t) { if (s.mode !== 'play') return; say(s, t, C.r); fail(); if (!s.game.noLives) { s.lives--; if (s.lives <= 0) over(s); } }
  function over(s) { if (s.mode !== 'play') return; s.mode = 'over'; s.overT = 0; s.game.end?.(s); const k = 'hib-best-' + s.game.id; try { const b = +(localStorage.getItem(k) || 0); if (s.score > b) { localStorage.setItem(k, s.score); s.newBest = true; } s.best = Math.max(b, s.score); } catch (e) { s.best = s.score; } }

  let S = null, cur = 0;
  function load(i) {
    if (S && S.mode === 'play') S.game.end?.(S);
    cur = i; const game = GAMES[i];
    S = { game, mode: 'ready', t: 0, score: 0, lives: 3, msg: '', msgT: 0, best: 0 };
    try { S.best = +(localStorage.getItem('hib-best-' + game.id) || 0); } catch (e) {}
    game.init(S);
    document.querySelectorAll('.pick').forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    document.getElementById('arc-how').textContent = game.how;
    document.getElementById('arc-tap').textContent = game.hold ? 'HOLD' : 'TAP';
  }
  function start() { const game = S.game; S = { game, mode: 'play', t: 0, score: 0, lives: 3, msg: '', msgT: 0, best: S.best }; game.init(S); }
  function press(x) {
    A()?.resume?.();
    if (S.mode === 'ready') return start();
    if (S.mode === 'over') { if (S.overT > 0.6) start(); return; }
    S.game.tap(S, x);
  }
  function release() { if (S && S.mode === 'play') S.game.up?.(S); }

  // picker
  const picker = document.getElementById('picker');
  GAMES.forEach((game, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pick';
    b.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b><span>${game.name}</span>`;
    b.onclick = () => { load(i); cv.focus({ preventScroll: true }); };
    picker.append(b);
  });

  // input
  const toX = (e) => { const r = cv.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * W; };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); press(toX(e)); });
  addEventListener('pointerup', release);
  const tapBtn = document.getElementById('arc-tap');
  tapBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); press(null); });
  tapBtn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(null); } });
  tapBtn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') release(); });
  cv.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(null); }
    if (['1', '2', '3'].includes(e.key) && S.game.id === 'musicbox') press([27, 80, 133][+e.key - 1]);
  });
  cv.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') release(); });

  // loop: runs only while the arcade is on screen
  let visible = false, last = null;
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0.1 }).observe(cv);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || !S) { last = now; return; }
    const dt = Math.min(0.05, (now - (last ?? now)) / 1000); last = now;
    if (S.mode === 'play') { S.t += dt; S.game.step(S, dt); }
    else if (S.mode === 'over') S.overT += dt;
    else S.t += dt;
    S.msgT = Math.max(0, S.msgT - dt);
    g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    S.game.draw(S);
    TX(String(S.score), 4, 4, C.y, 8);
    if (!S.game.noLives) for (let i = 0; i < 3; i++) P(156 - (i + 1) * 9, 5, 6, 6, i < S.lives ? C.r : '#2a3270');
    if (S.msgT > 0 && S.mode === 'play') { g.globalAlpha = Math.min(1, S.msgT * 3); TX(S.msg, 80, 18 - (0.7 - S.msgT) * 10, S.msgC, 8, 'center'); g.globalAlpha = 1; }
    if (S.mode !== 'play') {
      g.fillStyle = 'rgba(10,14,38,.78)'; g.fillRect(0, 40, W, 80);
      if (S.mode === 'ready') { TX(S.game.name, 80, 52, C.y, 10, 'center'); TX('TAP TO START', 80, 76, C.w, 7, 'center'); TX('BEST ' + S.best, 80, 98, C.c, 6, 'center'); }
      else { TX(S.newBest ? 'NEW BEST!' : 'GAME OVER', 80, 50, S.newBest ? C.y : C.r, 9, 'center'); TX('SCORE ' + S.score, 80, 72, C.w, 7, 'center'); TX('BEST ' + S.best, 80, 88, C.c, 6, 'center'); if (S.overT > 0.6) TX('TAP TO RETRY', 80, 104, C.y, 6, 'center'); }
    }
  }
  document.fonts.ready.then(() => { load(0); requestAnimationFrame(frame); });
})();
