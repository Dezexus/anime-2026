/* Новогодние эффекты: снег и искры поверх страницы, звёзды и салют в шапке, конфетти. */
window.FX = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = Math.min(devicePixelRatio || 1, 2);
  const PALETTE = ['#f1b84b', '#e23b2e', '#ffffff', '#ff8fb1', '#7fd3ff', '#ffe08a'];
  let enabled = !reduce && localStorage.getItem('fx') !== 'off';
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- общий холст поверх всего ---------- */
  const top = document.createElement('canvas');
  top.className = 'fx-top'; top.setAttribute('aria-hidden', 'true');
  document.body.appendChild(top);
  const tc = top.getContext('2d');
  let W = 0, H = 0;
  function size() {
    W = innerWidth; H = innerHeight;
    top.width = W * DPR; top.height = H * DPR;
    tc.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  size(); addEventListener('resize', size);

  // снег: три слоя глубины — дальние мелкие и медленные, ближние крупные и размытые
  const flakes = [];
  const makeFlake = (y) => {
    const z = Math.random();
    return {x: rnd(0, W), y: y ?? rnd(-H, H), z, r: 0.8 + z * z * 3.6, vy: 0.35 + z * 1.3, ph: rnd(0, 6.28), sw: rnd(0.4, 1.2), a: 0.35 + z * 0.6};
  };
  const flakeCount = () => Math.round(Math.min(170, W * H / 9000));
  for (let i = 0; i < flakeCount(); i++) flakes.push(makeFlake());

  let wind = 0, mx = -99, my = -99, lastMx = null;
  const sparks = [], confetti = [], fall = [];
  addEventListener('pointermove', e => {
    if (lastMx !== null) wind += (e.clientX - lastMx) * 0.004;
    lastMx = e.clientX; mx = e.clientX; my = e.clientY;
    if (enabled && e.pointerType === 'mouse' && Math.random() < 0.5) {
      sparks.push({x: mx, y: my, vx: rnd(-.6, .6), vy: rnd(-.2, .9), life: 1, r: rnd(1, 2.4), c: Math.random() < .5 ? '#ffe08a' : '#fff'});
    }
  }, {passive: true});

  function burst(x, y, n = 90, spread = 1, colors = PALETTE, small = false) {
    if (!enabled) return;
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), v = rnd(3, 11) * spread;
      confetti.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - rnd(2, 6) * spread, w: small ? rnd(2, 4) : rnd(5, 10), h: small ? rnd(2, 4) : rnd(3, 6), rot: rnd(0, 6.28), vr: rnd(-.3, .3), c: colors[i % colors.length], life: small ? .5 : 1});
    }
  }

  // снег, слетающий с веток: комочки падают с лёгким покачиванием и тают у земли
  function shed(points) {
    if (!enabled) return;
    for (const p of points) {
      const n = 3 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) fall.push({x: p.x + rnd(-14, 14) * p.k, y: p.y + rnd(-4, 4), vx: rnd(-.5, .5), vy: rnd(-.6, .4), r: rnd(1, 2.8) * Math.max(.6, p.k * 1.2), ph: rnd(0, 6.28), life: rnd(.8, 1.2), d: rnd(0, 18)});
    }
  }
  function drawTop() {
    tc.clearRect(0, 0, W, H);
    wind *= 0.96;
    const t = performance.now() / 1000;
    while (flakes.length < flakeCount()) flakes.push(makeFlake(-10));
    tc.fillStyle = '#fff';
    for (const f of flakes) {
      f.y += f.vy;
      f.x += Math.sin(t * f.sw + f.ph) * 0.4 * (0.4 + f.z) + wind * (0.5 + f.z);
      // снежинки уворачиваются от курсора
      const dx = f.x - mx, dy = f.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 3600) { f.x += dx / 30; f.y += dy / 60; }
      if (f.y > H + 6) Object.assign(f, makeFlake(-6));
      if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
      tc.globalAlpha = f.a;
      tc.beginPath(); tc.arc(f.x, f.y, f.r, 0, 6.283); tc.fill();
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.life -= 0.025;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      tc.globalAlpha = s.life; tc.fillStyle = s.c;
      tc.beginPath(); tc.arc(s.x, s.y, s.r * s.life + .4, 0, 6.283); tc.fill();
    }
    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.22; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 0.006;
      if (p.life <= 0 || p.y > H + 20) { confetti.splice(i, 1); continue; }
      tc.save(); tc.globalAlpha = Math.min(1, p.life * 2); tc.translate(p.x, p.y); tc.rotate(p.rot);
      tc.fillStyle = p.c; tc.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.rot * 2)), p.w, p.h * Math.abs(Math.cos(p.rot * 2)) + .5);
      tc.restore();
    }
    tc.fillStyle = '#fff';
    for (let i = fall.length - 1; i >= 0; i--) {
      const p = fall[i];
      if (p.d > 0) { p.d--; continue; }
      p.vy = Math.min(p.vy + .06, 2.6); p.x += p.vx + Math.sin(t * 3 + p.ph) * .35; p.y += p.vy; p.life -= .006;
      if (p.life <= 0 || p.y > H + 10) { fall.splice(i, 1); continue; }
      tc.globalAlpha = Math.min(1, p.life * 1.6) * .95;
      tc.beginPath(); tc.arc(p.x, p.y, p.r, 0, 6.283); tc.fill();
    }
    tc.globalAlpha = 1;
  }

  /* ---------- небо в шапке: звёзды и салют ---------- */
  const sky = document.getElementById('sky');
  const sc = sky.getContext('2d');
  let SW = 0, SH = 0, stars = [], skyVisible = true;
  const rockets = [], embers = [];
  function sizeSky() {
    const r = sky.getBoundingClientRect();
    SW = r.width; SH = r.height;
    sky.width = SW * DPR; sky.height = SH * DPR;
    sc.setTransform(DPR, 0, 0, DPR, 0, 0);
    stars = Array.from({length: Math.round(SW * SH / 2600)}, () => ({x: rnd(0, SW), y: rnd(0, SH * .85), r: rnd(.3, 1.4), ph: rnd(0, 6.28), sp: rnd(.6, 2.2)}));
  }
  sizeSky(); new ResizeObserver(sizeSky).observe(sky);
  new IntersectionObserver(es => { skyVisible = es[0].isIntersecting; }).observe(sky);

  let nextLaunch = 0;
  function launch(x, y, user) {
    rockets.push({x: x ?? rnd(SW * .1, SW * .9), y: SH, ty: y ?? rnd(SH * .12, SH * .45), vy: -rnd(7, 10), c: PALETTE[Math.floor(rnd(0, PALETTE.length))], user});
  }
  function explode(r) {
    if (r.user && api.onBoom) api.onBoom();
    const n = Math.round(rnd(60, 110)), ring = Math.random() < .35, c2 = PALETTE[Math.floor(rnd(0, PALETTE.length))];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, v = ring ? 4.2 : rnd(1, 5.2);
      embers.push({x: r.x, y: r.y, px: r.x, py: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: rnd(.009, .016), c: i % 3 ? r.c : c2});
    }
  }
  function drawSky(now) {
    sc.globalCompositeOperation = 'source-over';
    sc.clearRect(0, 0, SW, SH);
    const t = now / 1000;
    sc.fillStyle = '#fff';
    for (const s of stars) {
      sc.globalAlpha = .25 + .75 * Math.abs(Math.sin(t * s.sp + s.ph));
      sc.beginPath(); sc.arc(s.x, s.y, s.r, 0, 6.283); sc.fill();
    }
    if (now > nextLaunch) { launch(); nextLaunch = now + rnd(900, 2400); }
    sc.globalCompositeOperation = 'lighter';
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y += r.vy; r.vy *= 0.985; r.x += Math.sin(r.y / 20) * .3;
      sc.globalAlpha = 1; sc.fillStyle = '#ffe9b0';
      sc.beginPath(); sc.arc(r.x, r.y, 2, 0, 6.283); sc.fill();
      sc.globalAlpha = .35; sc.fillRect(r.x - .8, r.y, 1.6, 18);
      if (r.y <= r.ty || r.vy > -1.5) { explode(r); rockets.splice(i, 1); }
    }
    sc.lineCap = 'round';
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i];
      e.px = e.x; e.py = e.y;
      e.vx *= .97; e.vy = e.vy * .97 + .05; e.x += e.vx; e.y += e.vy; e.life -= e.decay;
      if (e.life <= 0) { embers.splice(i, 1); continue; }
      sc.globalAlpha = e.life; sc.strokeStyle = e.c; sc.lineWidth = 2.2 * e.life + .4;
      sc.beginPath(); sc.moveTo(e.px - e.vx * 2, e.py - e.vy * 2); sc.lineTo(e.x, e.y); sc.stroke();
    }
    sc.globalAlpha = 1;
  }

  function frame(now) {
    if (enabled) {
      if (!document.hidden) drawTop();
      if (skyVisible && !document.hidden) drawSky(now);
    }
    requestAnimationFrame(frame);
  }
  if (!reduce) requestAnimationFrame(frame);
  else drawSkyStatic();
  function drawSkyStatic() { drawSky(0); }

  function setEnabled(v) {
    enabled = v && !reduce;
    localStorage.setItem('fx', enabled ? 'on' : 'off');
    if (!enabled) { tc.clearRect(0, 0, W, H); confetti.length = 0; drawSkyStatic(); }
    document.documentElement.classList.toggle('fx-off', !enabled);
  }
  document.documentElement.classList.toggle('fx-off', !enabled);
  const launchAt = (cx, cy) => { if (!enabled) return; const r = sky.getBoundingClientRect(); launch(cx - r.left, cy - r.top, true); };

  const api = {burst, shed, launchAt, setEnabled, get enabled() { return enabled; }, reduce, onBoom: null};
  return api;
})();
