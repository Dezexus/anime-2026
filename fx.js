/* Новогодние эффекты: снег и искры поверх страницы, звёзды и салют в шапке, конфетти. */
window.FX = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // телефон и планшет: снег падает силами видеокарты, а цикл отрисовки почти всё время спит — так меньше греется и дольше живёт батарея
  const LITE = matchMedia('(max-width:700px), (hover:none) and (pointer:coarse)').matches;
  const DPR = Math.min(devicePixelRatio || 1, LITE ? 1.5 : 2);
  const PALETTE = ['#f1b84b', '#e23b2e', '#ffffff', '#ff8fb1', '#7fd3ff', '#ffe08a'];
  let enabled = !reduce && localStorage.getItem('fx') !== 'off';
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- общий холст поверх всего ---------- */
  const top = document.createElement('canvas');
  top.className = 'fx-top'; top.setAttribute('aria-hidden', 'true');
  document.body.appendChild(top);
  if (LITE) top.style.height = '100lvh';
  const tc = top.getContext('2d');
  let W = 0, H = 0;
  function size() {
    if (LITE && W === innerWidth) return; // адресная строка прячется и появляется при прокрутке — холст от этого не пересоздаём
    W = innerWidth; H = LITE ? top.clientHeight : innerHeight;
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
  const flakeCount = () => LITE ? 0 : Math.round(Math.min(170, W * H / 9000));
  for (let i = 0; i < flakeCount(); i++) flakes.push(makeFlake());

  /* лёгкий снег: три заранее нарисованных полотна с повтором, каждое едет вниз со своей скоростью и чуть покачивается */
  function liteSnow() {
    let box = document.querySelector('.fx-snow');
    if (!box) { box = document.createElement('div'); box.className = 'fx-snow'; box.setAttribute('aria-hidden', 'true'); top.before(box); }
    box.textContent = '';
    for (const [share, r0, r1, al, speed, sway] of [[.5, .8, 1.3, .5, 34, 9], [.32, 1.4, 2.4, .7, 58, 7], [.18, 2.6, 4.2, .9, 88, 5.5]]) {
      const w = W + 40, per = Math.round(H * 1.3), c = document.createElement('canvas'), x = c.getContext('2d'), n = Math.round(W * per / 7500 * share);
      c.width = w * DPR; c.height = (H + per) * DPR; c.style.cssText = `width:${w}px;height:${H + per}px;--per:${-per}px;animation-duration:${(per / speed).toFixed(1)}s`;
      x.scale(DPR, DPR); x.fillStyle = '#fff';
      for (let i = 0; i < n; i++) {
        const fx = rnd(5, w - 5), fy = rnd(0, per), r = rnd(r0, r1); x.globalAlpha = al * rnd(.75, 1.05);
        for (const y of [fy - per, fy, fy + per]) { x.beginPath(); x.arc(fx, y, r, 0, 6.283); x.fill(); }
      }
      const i = document.createElement('i'); i.style.animationDuration = `${sway}s`; i.appendChild(c); box.appendChild(i);
    }
  }
  if (LITE && !reduce) { liteSnow(); let w0 = W; addEventListener('resize', () => { if (w0 !== W) { w0 = W; liteSnow(); } }); }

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
  const BUCKETS = 6, bucketPaths = [];
  function drawTop(k) {
    tc.clearRect(0, 0, W, H);
    wind *= Math.pow(0.96, k);
    const t = performance.now() / 1000;
    while (flakes.length < flakeCount()) flakes.push(makeFlake(-10));
    tc.fillStyle = '#fff';
    // снежинки одной яркости рисуются одним контуром: шесть заливок вместо ста семидесяти
    for (let b = 0; b < BUCKETS; b++) bucketPaths[b] = new Path2D();
    for (const f of flakes) {
      f.y += f.vy * k;
      f.x += (Math.sin(t * f.sw + f.ph) * 0.4 * (0.4 + f.z) + wind * (0.5 + f.z)) * k;
      // снежинки уворачиваются от курсора
      const dx = f.x - mx, dy = f.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 3600) { f.x += dx / 30 * k; f.y += dy / 60 * k; }
      if (f.y > H + 6) Object.assign(f, makeFlake(-6));
      if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
      const p = bucketPaths[Math.min(BUCKETS - 1, Math.floor(f.z * BUCKETS))];
      p.moveTo(f.x + f.r, f.y); p.arc(f.x, f.y, f.r, 0, 6.283);
    }
    for (let b = 0; b < BUCKETS; b++) { tc.globalAlpha = 0.35 + (b + .5) / BUCKETS * 0.6; tc.fill(bucketPaths[b]); }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * k; s.y += s.vy * k; s.life -= 0.025 * k;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      tc.globalAlpha = s.life; tc.fillStyle = s.c;
      tc.beginPath(); tc.arc(s.x, s.y, s.r * s.life + .4, 0, 6.283); tc.fill();
    }
    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      const dr = Math.pow(0.985, k);
      p.vx *= dr; p.vy = p.vy * dr + 0.22 * k; p.x += p.vx * k; p.y += p.vy * k; p.rot += p.vr * k; p.life -= 0.006 * k;
      if (p.life <= 0 || p.y > H + 20) { confetti.splice(i, 1); continue; }
      const c = Math.cos(p.rot), sn = Math.sin(p.rot), fl = Math.abs(Math.cos(p.rot * 2));
      tc.setTransform(c * DPR, sn * DPR, -sn * DPR, c * DPR, p.x * DPR, p.y * DPR);
      tc.globalAlpha = Math.min(1, p.life * 2);
      tc.fillStyle = p.c; tc.fillRect(-p.w / 2, -p.h / 2 * fl, p.w, p.h * fl + .5);
    }
    tc.setTransform(DPR, 0, 0, DPR, 0, 0);
    tc.fillStyle = '#fff';
    for (let i = fall.length - 1; i >= 0; i--) {
      const p = fall[i];
      if (p.d > 0) { p.d -= k; continue; }
      p.vy = Math.min(p.vy + .06 * k, 2.6); p.x += (p.vx + Math.sin(t * 3 + p.ph) * .35) * k; p.y += p.vy * k; p.life -= .006 * k;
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
  const LV = 10, starPaths = [];
  function drawSky(now, k = 1) {
    sc.globalCompositeOperation = 'source-over';
    sc.clearRect(0, 0, SW, SH);
    const t = now / 1000;
    sc.fillStyle = '#fff';
    // звёзды с близкой яркостью — одним контуром (10 уровней на глаз не отличить от плавных)
    for (let b = 0; b < LV; b++) starPaths[b] = new Path2D();
    for (const s of stars) {
      const a = Math.abs(Math.sin(t * s.sp + s.ph)), p = starPaths[Math.min(LV - 1, Math.floor(a * LV))];
      p.moveTo(s.x + s.r, s.y); p.arc(s.x, s.y, s.r, 0, 6.283);
    }
    for (let b = 0; b < LV; b++) { sc.globalAlpha = .25 + .75 * (b + .5) / LV; sc.fill(starPaths[b]); }
    if (now > nextLaunch) { launch(); nextLaunch = now + rnd(900, 2400); }
    sc.globalCompositeOperation = 'lighter';
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y += r.vy * k; r.vy *= Math.pow(0.985, k); r.x += Math.sin(r.y / 20) * .3 * k;
      sc.globalAlpha = 1; sc.fillStyle = '#ffe9b0';
      sc.beginPath(); sc.arc(r.x, r.y, 2, 0, 6.283); sc.fill();
      sc.globalAlpha = .35; sc.fillRect(r.x - .8, r.y, 1.6, 18);
      if (r.y <= r.ty || r.vy > -1.5) { explode(r); rockets.splice(i, 1); }
    }
    sc.lineCap = 'round';
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i];
      e.px = e.x; e.py = e.y;
      const dm = Math.pow(.97, k);
      e.vx *= dm; e.vy = e.vy * dm + .05 * k; e.x += e.vx * k; e.y += e.vy * k; e.life -= e.decay * k;
      if (e.life <= 0) { embers.splice(i, 1); continue; }
      sc.globalAlpha = e.life; sc.strokeStyle = e.c; sc.lineWidth = 2.2 * e.life + .4;
      sc.beginPath(); sc.moveTo(e.px - e.vx * 2, e.py - e.vy * 2); sc.lineTo(e.x, e.y); sc.stroke();
    }
    sc.globalAlpha = 1;
  }

  /* ---------- мерцающие точки (звёзды и искорки на снегу) ----------
     один холст вместо сотни отдельно анимированных элементов.
     items: {x, y, r, a, b, T, d} — координаты в единицах рисунка, яркость ходит от a к b с периодом T после паузы d.
     place(canvas) → {k, ox, oy}: масштаб и сдвиг рисунка на холсте. */
  const twinkles = [], TW_STEP = LITE ? 60 : 30;
  function twinkle(canvas, items, place, underIntro, draw) {
    const tw = {canvas, items, draw, place, underIntro, ctx: canvas.getContext('2d'), visible: false, last: 0, t0: performance.now(), w: 0, h: 0};
    tw.fit = () => {
      tw.m = place(canvas); tw.w = canvas.clientWidth; tw.h = canvas.clientHeight;
      canvas.width = Math.round(tw.w * DPR); canvas.height = Math.round(tw.h * DPR);
      if (tw.w && tw.h) drawTwinkle(tw, performance.now());
    };
    new ResizeObserver(tw.fit).observe(canvas.parentElement);
    new IntersectionObserver(es => { tw.visible = es[es.length - 1].isIntersecting; }).observe(canvas);
    tw.fit(); twinkles.push(tw);
  }
  // холст со своей отрисовкой, но в том же неторопливом ритме
  const layer = (canvas, place, draw) => twinkle(canvas, null, place, false, draw);
  function drawTwinkle(tw, now) {
    const {ctx, m, items} = tw, t = reduce ? -1 : (now - tw.t0) / 1000, paths = [];
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, tw.w, tw.h); ctx.fillStyle = '#fff';
    if (tw.draw) { tw.draw(ctx, m, t); return; }
    for (const s of items) {
      const u = t - s.d, al = u <= 0 ? s.a : s.a + (s.b - s.a) * (1 - Math.cos(u / s.T * 6.2832)) / 2;
      const b = Math.round(al * 20), p = paths[b] || (paths[b] = new Path2D());
      const x = s.x * m.k * (m.kx || 1) + m.ox, y = s.y * m.k * (m.ky || 1) + m.oy, r = s.r * (m.kr || m.k);
      if (x < -4 || x > tw.w + 4) continue;
      p.moveTo(x + r, y); p.arc(x, y, r, 0, 6.2832);
    }
    paths.forEach((p, b) => { ctx.globalAlpha = b / 20; ctx.fill(p); });
  }

  // k — длительность кадра в долях 1/60 с: на экранах 120 Гц снег не летит вдвое быстрее, при подтормаживании не замедляется
  const docEl = document.documentElement;
  const pageCovered = () => (docEl.classList.contains('intro-on') && !docEl.classList.contains('reveal')) || document.body.classList.contains('story-open');
  let prev = 0, topLive = !LITE;
  function frame(now) {
    const k = prev ? Math.min(3, (now - prev) / 16.667) : 1; prev = now;
    const busy = !LITE || sparks.length > 0 || confetti.length > 0 || fall.length > 0;
    if (enabled && !document.hidden) {
      if (busy || topLive) { drawTop(k); if (LITE && busy !== topLive) { topLive = busy; top.style.visibility = busy ? '' : 'hidden'; } }
      // небо в шапке не видно под ёлкой и под историями — его не рисуем
      if (skyVisible && !pageCovered()) drawSky(now, k);
    }
    // мерцание медленное: тридцати кадров в секунду ему хватает
    if (!document.hidden) for (const tw of twinkles) if (tw.visible && now - tw.last > TW_STEP && !(tw.underIntro && pageCovered())) { tw.last = now; drawTwinkle(tw, now); }
    // на телефоне спешить некуда: мерцанию хватает 15 кадров, салюту в шапке — 30; полная скорость — только пока летит конфетти
    if (busy) requestAnimationFrame(frame);
    else setTimeout(() => requestAnimationFrame(frame), document.hidden ? 400 : skyVisible && !pageCovered() ? 18 : 52);
  }
  if (LITE) top.style.visibility = 'hidden';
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

  const api = {burst, shed, twinkle, layer, launchAt, setEnabled, get enabled() { return enabled; }, reduce, onBoom: null};
  return api;
})();
