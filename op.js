'use strict';
/* Заставка после «Ёлочка, гори!». Одним кадром, внутри самой сцены:
   из зажёгшейся звезды вырываются постеры всего, что компания посмотрела за год,
   обвивают ёлку лентой, складываются в небе в «20 ★ 26», год сменяется на «20 ★ 27»,
   и постеры разлетаются по подаркам — каждому его тайтлы.
   Играет один раз, пропускается нажатием. Проверить заново: ?op в адресе.
   Лист постеров собирает scripts/build_op_atlas.py. */
const OP_VER = document.currentScript && document.currentScript.src.split('?')[1]; // номер версии (scripts/stamp.py): лист постеров берём той же версии, что и список к нему
window.makeOP = ({Y, $, SND, tree}) => {
  const A = window.OP_ATLAS, force = new URLSearchParams(location.search).has('op');
  const pl = (n, [a, b, c]) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d >= 2 && d <= 4 && (h < 12 || h > 14) ? b : c; };
  const able = () => !FX.reduce && FX.enabled;
  const LITE = matchMedia('(max-width:700px), (hover:none) and (pointer:coarse)').matches; // телефон или планшет — как в fx.js
  const [FILE, TW, TH] = A ? (LITE ? A.small : A.big) : ['', 1, 1];
  let atlas = null;
  const may = () => A && able() && (force || !localStorage.getItem('op'));
  const want = () => !!(may() && atlas);
  const preload = () => {
    if (!may()) return;
    const im = new Image(); im.decoding = 'async'; im.src = OP_VER ? `${FILE}?${OP_VER}` : FILE;
    // Лист перекладываем на холст: он живёт в памяти видеокарты, и рисовать с него сотни карточек за кадр дёшево.
    // С обычной картинки браузер на каждую карточку заново сверяется с кэшем изображений — на телефоне это съедало кадр целиком
    (im.decode ? im.decode() : new Promise(r => { im.onload = r; })).then(() => {
      const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
      cv.getContext('2d').drawImage(im, 0, 0); atlas = cv;
    }).catch(() => {});
    document.fonts && document.fonts.load('400 100px "Dela Gothic One"', '2026');
  };
  if (document.readyState === 'complete') preload(); else addEventListener('load', preload);

  // чей это постер: тайтл достаётся тому из смотревших, у кого пока меньше всех карточек
  const N = A ? A.ids.length : 0, owner = new Int16Array(N);
  if (A) {
    const who = {}, load = Y.users.map(() => 0);
    Y.users.forEach((u, k) => u.titles.forEach(t => (who[t.id] ||= []).push(k)));
    A.ids.map((id, i) => [i, who[id] || [0]]).sort((a, b) => a[1].length - b[1].length).forEach(([i, w]) => { const k = w.reduce((m, x) => load[x] < load[m] ? x : m, w[0]); load[k]++; owner[i] = k; });
  }
  const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(20261231);
  const eio = u => u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2, eo = u => 1 - (1 - u) ** 3, cl = u => u < 0 ? 0 : u > 1 ? 1 : u;

  /* Цифры из клеток: рисуем «20» и «26» шрифтом сайта и берём клетки, которые они накрывают.
     Потом год сменяется: у клеток шестёрки, которых нет в семёрке, появляется новое место (to). */
  function slots(W, H, st, count, ar) {
    const land = W / H > 1.05, font = s => `400 ${s}px "Dela Gothic One","Arial Black",Impact,sans-serif`;
    const w2 = W >> 1, h2 = H >> 1; // растр вдвое мельче экрана: быстрее читать
    const mc = document.createElement('canvas').getContext('2d'); mc.font = font(100);
    const m = mc.measureText('20'), w100 = m.width, up = m.actualBoundingBoxAscent || 72, w26 = mc.measureText('26').width;
    const partsOf = last => { // [текст, левый край, базовая линия, кегль]
      if (land) {
        const gap = Math.max(W * .055, st.r * 3.6), room = st.x - gap - W * .035, fs = Math.min(room / w100 * 100, H * .5 / up * 100), top = Math.max(H * .05, st.y - fs * up / 100 * .42);
        return [['20', st.x - gap - w100 * fs / 100, top + up * fs / 100, fs], ['2' + last, st.x + gap, top + up * fs / 100, fs]];
      }
      const fs = Math.min(W * .84 / w100 * 100, H * .2 / up * 100), h = up * fs / 100, top = Math.max(H * .07, st.y - h * .4);
      return [['20', (W - w100 * fs / 100) / 2, top + h, fs], ['2' + last, (W - w26 * fs / 100) / 2, top + h * 2.12, fs]];
    };
    const raster = parts => {
      const cv = document.createElement('canvas'); cv.width = w2; cv.height = h2;
      const c = cv.getContext('2d', {willReadFrequently: true}); c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.scale(.5, .5);
      for (const [s, x, y, fs] of parts) { c.font = font(fs); c.fillText(s, x, y); }
      const px = c.getImageData(0, 0, w2, h2).data;
      return (x, y) => (x >>= 1, y >>= 1, x >= 0 && y >= 0 && x < w2 && y < h2 && px[(y * w2 + x) * 4 + 3] > 128);
    };
    const p6 = partsOf('6'), fsz = p6[0][3], bb = [Math.min(p6[0][1], p6[1][1]) - 4, Math.min(p6[0][2], p6[1][2]) - up * fsz / 100 - 4, Math.max(p6[0][1], p6[1][1]) + w100 * fsz / 100 * 1.15 + 4, Math.max(p6[0][2], p6[1][2]) + fsz * .08]; // клетки ищем только там, где стоят цифры
    const grid = (cw, on) => {
      const ch = cw / ar, out = [], ix1 = Math.min(Math.ceil(W / cw), Math.ceil(bb[2] / cw)), iy1 = Math.min(Math.ceil(H / ch), Math.ceil(bb[3] / ch));
      for (let iy = Math.max(0, bb[1] / ch | 0); iy < iy1; iy++) for (let ix = Math.max(0, bb[0] / cw | 0); ix < ix1; ix++) {
        const x = (ix + .5) * cw, y = (iy + .5) * ch;
        let k = 0; for (const [dx, dy] of [[0, 0], [-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) k += on(x + dx * cw, y + dy * ch);
        if (k >= 3) out.push({x, y, k, w: cw - 1, h: ch - 1, id: ix + ':' + iy, to: null});
      }
      return out;
    };
    let best, come, inB;
    const cells = () => {
    const onA = raster(p6);
    let lo = Math.max(4, W / 260), hi = 64; best = grid(lo, onA);
    for (let i = 0; i < 11; i++) { const mid = (lo + hi) / 2, g = grid(mid, onA); if (g.length >= count) { lo = mid; best = g; } else hi = mid; }
    best.sort((a, b) => b.k - a.k); best.length = Math.min(best.length, count);
    // 2027: те же клетки, где цифры совпадают; остальным карточкам шестёрки — свободные клетки семёрки
    const next = grid(best[0].w + 1, raster(partsOf('7'))), inA = new Set(best.map(q => q.id)); inB = new Set(next.map(q => q.id));
    const byPos = (a, b) => a.y - b.y || a.x - b.x, leave = best.filter(q => !inB.has(q.id)).sort(byPos);
    come = next.filter(q => !inA.has(q.id));
    if (come.length > leave.length) { come.sort((a, b) => b.k - a.k); come.length = leave.length; }
    come.sort(byPos); if (come.length) leave.forEach((q, i) => { q.to = come[i * come.length / leave.length | 0]; });
    return best;
    };
    // мягкое золотое свечение под цифрами — по самим клеткам, чтобы совпадало точно
    const glowOf = cells => {
      const flat = document.createElement('canvas'); flat.width = w2; flat.height = h2;
      const f = flat.getContext('2d'); f.scale(.5, .5); f.fillStyle = '#f2c14e';
      for (const q of cells) f.fillRect(q.x - q.w / 2 - 1, q.y - q.h / 2 - 1, q.w + 2, q.h + 2);
      const glow = document.createElement('canvas'); glow.width = w2; glow.height = h2;
      const g = glow.getContext('2d');
      if (!land) { g.shadowColor = '#040818'; g.shadowBlur = Math.max(12, W * .035); g.drawImage(flat, 0, 0); g.drawImage(flat, 0, 0); } // цифры лежат поверх ёлки — приглушаем её под ними
      g.shadowColor = '#ffd76a'; g.shadowBlur = Math.max(5, W * .0045); g.drawImage(flat, 0, 0);
      return glow;
    };
    return {cells, glowA: () => glowOf(best), glowB: () => glowOf(best.map(q => q.to || q).filter(q => q.to !== null || inB.has(q.id) || !come.length))};
  }

  /* Холсты ставим в сцену заранее, в момент «гори!»: там рисунок и так перерисовывается целиком.
     Вставь мы их, когда загорается звезда, — первый кадр заставки ждал бы эту перерисовку */
  let stage = null;
  const mkStage = () => {
    const intro = $('intro'), W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, W * H > 2.6e6 ? 1 : 2);
    const mk = cls => { const c = document.createElement('canvas'); c.className = cls; c.width = W * dpr; c.height = H * dpr; c.setAttribute('aria-hidden', 'true'); return c; };
    const sg = {W, dpr, back: mk('op-cv op-back'), front: mk('op-cv op-front'), mos: mk('')};
    intro.querySelector('.tree-wrap').before(sg.back); intro.append(sg.front);
    return sg;
  };
  const prep = () => { if (!stage && want()) stage = mkStage(); };

  /* full — вся заставка; иначе звезда просто вспыхивает. fin зажигает салют, заголовок и музыку */
  function hit(full, fin) {
    if (!able()) { fin(); return; }
    const intro = $('intro'), st = tree.star(), W = innerWidth, H = innerHeight;
    // всё, что читаем со страницы, читаем сразу: после первых же изменений такой вопрос заставил бы браузер пересчитать раскладку
    const tm = $('tree').getScreenCTM(), spots = full ? Y.users.map((u, k) => { const g = intro.querySelector(`.gift[data-u="${k}"]`), v = g && g.querySelector('.g-vis'), r = v && v.getBoundingClientRect(); return {g, x: r ? r.left + r.width / 2 : st.x, y: r ? r.top + r.height * .45 : H * .9, n: 0, got: 0, t: 0}; }) : [];
    const flare = document.createElement('div'); flare.className = 'op-flare'; flare.style.left = st.x + 'px'; flare.style.top = st.y + 'px'; flare.innerHTML = '<i></i><i></i><b></b>';
    intro.appendChild(flare); flare.addEventListener('animationend', e => { if (e.target === flare) flare.remove(); });
    intro.classList.add('star-on'); SND.sparkle(.012); SND.bell(SND.N.E6, 0, 2.6, .014);
    if (!full || !atlas || !N) { fin(); return; }

    if (stage && stage.W !== W) { stage.back.remove(); stage.front.remove(); stage = null; }
    const sg = stage || mkStage(); stage = null;
    let dpr = sg.dpr;
    const {back, front, mos} = sg, bx = back.getContext('2d'), fx = front.getContext('2d'), mx = mos.getContext('2d');
    const ui = document.createElement('div'); ui.className = 'op-ui';
    const word = pl(N, ['тайтл', 'тайтла', 'тайтлов']);
    ui.innerHTML = `<p class="op-cap"><span class="script">Всё, что мы посмотрели за год</span><b>0</b><em>${word}</em></p><button class="op-skip" tabindex="-1">Пропустить ›</button>`;
    intro.append(ui);
    const cap = ui.firstChild, num = cap.querySelector('b');

    // куда лететь: место в цифрах и свой подарок
    const ar = TW / TH;
    const gifts = spots;
    const order = gifts.map((_, k) => k).sort((a, b) => gifts[a].x - gifts[b].x); order.forEach((k, n) => { gifts[k].t = n * .12; });
    const tk = tm ? tm.a : H / 900, foot = tm ? tm.f + 742 * tk : H * .85, half = 262 * tk; // ёлка на экране: низ и полуширина
    const base = Math.max(26, Math.min(54, half * .2)), TURNS = 2.8;
    const emit = [...Array(N).keys()].sort(() => rnd() - .5);
    const T_EMIT = 2.5, TB = 3.5, TM = TB + 2.4, TC = TM + 2.05; // лента, цифры, смена года, разлёт по подаркам
    const cards = Array.from({length: N}, (_, i) => {
      const k = owner[i], g = gifts[k]; g.n++;
      return {i, sx: (i % A.cols) * TW, sy: (i / A.cols | 0) * TH, e: .12 + (emit[i] / N) ** .8 * T_EMIT, f: .04 + .96 * (1 - emit[i] / N), arm: 0, jr: (rnd() - .5) * .1, jy: (rnd() - .5) * base * .3, ph: rnd() * 6.283,
        s: null, s2: null, tm: TM + rnd() * .3, tb: 1e9, k, tc: TC + g.t + rnd() * .38, bend: (rnd() - .5) * W * .16, st: 0, z: 0, X: 0, Y: 0, S: 0, F: 1, Rt: 0, Al: 0, hi: 0};
    });
    const draw = [...cards];
    // места в цифрах и свечение готовим позже, по частям между кадрами ленты: первый кадр заставки выходит без задержки
    let x0 = 0, x1 = 1, glow = null, glow2 = null;
    const plan = slots(W, H, st, N, ar);
    const stages = [.5, () => {
      const list = plan.cells(), free = list.map((_, i) => i).sort(() => rnd() - .5), xs = list.map(s => s.x); x0 = Math.min(...xs); x1 = Math.max(...xs);
      for (const c of cards) { const s = c.s = list[free[c.i % free.length]]; c.s2 = s.to; c.tb = TB + (s.x - x0) / (x1 - x0 || 1) * .75 + rnd() * .15; }
    }, 1.1, () => { glow = plan.glowA(); }, 1.7, () => { glow2 = plan.glowB(); }];
    const scale = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6'].map(n => SND.N[n]);
    let over = false, raf = 0, t0 = performance.now(), last = -1, note = 0, spark = 0, did = {};
    /* Собранные цифры не перерисовываем по карточке: вставшая на место карточка печатается на отдельный холст (mos),
       и вся мозаика идёт на экран одной картинкой. Улетая, карточка стирает свою клетку. */
    let baked = 0, backOn = true, thin = 1, ema = 0, prev = 0, slow = 0;
    const cell = q => [(q.x - q.w / 2) * dpr, (q.y - q.w / ar / 2) * dpr, q.w * dpr, q.w / ar * dpr];
    const bake = (c, q, st) => { const [x, y, w, h] = cell(q); mx.drawImage(atlas, c.sx, c.sy, TW, TH, x, y, w, h); c.st = st; baked++; };
    const unbake = (c, q) => { const [x, y, w, h] = cell(q), d = dpr * .5; mx.clearRect(x - d, y - d, w + 2 * d, h + 2 * d); c.st = 0; baked--; };
    // слабому устройству — меньше точек на холсте; до сборки цифр это ничего не ломает
    const shrink = () => { dpr = Math.max(1, dpr * .7); for (const c of [back, front, mos]) { c.width = W * dpr; c.height = H * dpr; } };
    const once = (key, t, at, fn) => { if (t >= at && !did[key]) { did[key] = 1; fn(); } };
    const popGift = k => { const q = gifts[k]; if (!q.g || q.pop) return; q.pop = 1; q.g.classList.add('op-in'); FX.burst(q.x, q.y + 20, 22, .4, ['#ffffff', '#fff6cf', '#f2c14e'], true); SND.pop(.02); SND.tine(scale[(order.indexOf(k) * 2) % scale.length], 0, .018); };

    function frame(now) {
      if (over) return;
      const t = (now - t0) / 1000;
      // следим за плавностью, пока идёт лента: не успеваем — рисуем ленту через одну карточку, потом уменьшаем холст
      if (prev && t < TB) { ema = ema ? ema * .9 + (now - prev) * .1 : now - prev; if (t > .5 && ema > 24 && ++slow > 12) { slow = 0; ema = 0; if (thin < 3) thin++; else if (dpr > 1.05) shrink(); } else if (ema <= 24) slow = 0; }
      prev = now;
      if (stages.length && t >= stages[0]) { stages.shift(); stages.shift()(); }
      once('noback', t, TB + 1.6, () => { backOn = false; back.remove(); });
      // звук и подпись
      const born = cl((t - .12) / T_EMIT) ** 1.25 * N | 0;
      if (born !== last) { last = born; num.textContent = born; }
      if (t < T_EMIT + .2 && t > note) { note = t + .11 - Math.min(.05, t * .02); SND.tine(scale[(t * 5.5 | 0) % scale.length], 0, .011, .9); }
      if (t < T_EMIT && t > spark) { spark = t + .07; FX.burst(st.x, st.y, 3, .5, ['#ffe08a', '#fff6cf', '#ffffff'], true); }
      once('cap', t, .25, () => cap.classList.add('on')); once('ui', t, .6, () => ui.classList.add('on'));
      once('whoosh', t, .1, () => SND.whoosh(true, 1.6, .02));
      once('gather', t, TB + .1, () => SND.whoosh(false, 1.2, .016));
      once('chord', t, TB + 1.25, () => { ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => SND.bell(SND.N[n], i * .07, 2.6, .016)); SND.jingle(.1, .006, 10); });
      once('year', t, TM, () => { SND.tick(.012); SND.bell(SND.N.C4, 0, 1.8, .02); });
      once('chord2', t, TM + .8, () => { ['E5', 'G5', 'C6', 'E6'].forEach((n, i) => SND.bell(SND.N[n], i * .06, 2.8, .016)); SND.jingle(.05, .007, 12); });
      once('shine', t, TM + 1, () => SND.sparkle(.01));
      once('capoff', t, TB - .1, () => cap.classList.remove('on'));
      once('fall', t, TC, () => SND.whoosh(false, 1.3, .02));
      once('fin', t, TC + 1.15, done);

      const shineX = x0 - 80 + (x1 - x0 + 160) * cl((t - TM - .95) / .9), gl = cl((t - TB - .5) / .9) * (1 - cl((t - TC) / .5)), turn = cl((t - TM - .15) / .8);
      for (const c of cards) {
        if (c.st) { // стоит в цифрах: трогаем, только когда пора лететь дальше
          if (c.st === 1 && c.s2 && t >= c.tm) unbake(c, c.s); else if (t >= c.tc) unbake(c, c.st === 2 ? c.s2 : c.s); else continue;
        }
        const a = t - c.e; if (a < 0) { c.Al = 0; continue; }
        // лента: карточки сходят со звезды и обвивают ёлку второй гирляндой, вся лента медленно вращается
        const f = c.f * eo(cl(a / 1.7)), th = c.arm + TURNS * 6.283 * f - t * .85, r = (.12 + f * (1.2 + c.jr)) * half, z = Math.sin(th), dp = z * .5 + .5;
        let X = st.x + r * Math.cos(th), Yy = st.y + f * (foot - st.y) * .96 + c.jy * f + r * z * .1, S = base * (.45 + .55 * cl(a / .5)) * (.72 + .42 * dp) / TW, F = .16 + .84 * Math.abs(z), Rt = LITE ? 0 : -.16 * Math.cos(th), Al = cl(a / .12) * (.55 + .45 * dp), Z = z, hi = 0;
        // цифры
        const u = cl((t - c.tb) / 1.05);
        if (u > 0 && c.s) {
          const e = eio(u), s = c.s;
          // год сменяется: карточки шестёрки перелетают на места семёрки
          let px = s.x, py = s.y, hop = 0, m2 = 0;
          if (c.s2) { const m = m2 = eio(cl((t - c.tm) / .8)); if (m > 0) { hop = Math.sin(m * 3.1416); px += (c.s2.x - px) * m; py += (c.s2.y - py) * m - hop * s.h * 1.5; } }
          X += (px - X) * e; Yy += (py - Yy) * e; S += (s.w / TW * (1 + hop * .7) - S) * e; F += (1 - F) * e; Rt = Rt * (1 - e) + hop * (c.ph - 3.14) * .22; Al += (1 - Al) * e; if (u > .45) Z = 2 + hop;
          hi = u < 1 ? Math.max(0, 1 - Math.abs(u - .92) * 9) * .55 : 0;
          if (u >= 1 && t < c.tc && (c.s2 ? m2 >= 1 || t < c.tm : true)) { bake(c, m2 >= 1 ? c.s2 : s, m2 >= 1 ? 2 : 1); continue; }
          // в подарок
          const v = cl((t - c.tc) / .8);
          if (v > 0) {
            const q = gifts[c.k], w = v * v, m = 1 - w, cx = (px + q.x) / 2 + c.bend, cy = Math.min(py, q.y) - H * .1;
            X = m * m * px + 2 * m * w * cx + w * w * q.x; Yy = m * m * py + 2 * m * w * cy + w * w * q.y;
            S *= 1 + Math.sin(v * 3.1416) * .55 - w * .35; Rt = (c.ph - 3.14) * .5 * Math.sin(v * 3.1416); Al = 1 - cl((v - .82) / .18); hi = 0;
            if (v >= 1 && !c.in) { c.in = 1; if (++q.got >= q.n * .35) popGift(c.k); }
          }
        }
        c.X = X; c.Y = Yy; c.S = S; c.F = F; c.Rt = Rt; c.Al = thin > 1 && u <= 0 && c.i % thin ? 0 : Al; c.z = Z; c.hi = hi;
      }
      draw.sort((p, q) => p.z - q.z);
      if (backOn) { bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, back.width, back.height); }
      fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, front.width, front.height);
      if (gl > 0 && glow && glow2) { if (turn < 1) { fx.globalAlpha = gl * .5 * (1 - turn); fx.drawImage(glow, 0, 0, front.width, front.height); } if (turn > 0) { fx.globalAlpha = gl * .5 * turn; fx.drawImage(glow2, 0, 0, front.width, front.height); } }
      if (baked > 0) {
        fx.globalAlpha = 1; fx.drawImage(mos, 0, 0);
        if (t > TM + .95 && t < TM + 1.9) { // блик по цифрам: одна светлая полоса поверх уже нарисованного
          const x = (shineX - 70) * dpr, g = fx.createLinearGradient(x, 0, x + 140 * dpr, 0);
          g.addColorStop(0, '#fff0'); g.addColorStop(.5, '#ffffffa6'); g.addColorStop(1, '#fff0');
          fx.globalCompositeOperation = 'source-atop'; fx.fillStyle = g; fx.fillRect(x, 0, 140 * dpr, front.height); fx.globalCompositeOperation = 'source-over';
        }
      }
      // свободные карточки. Без поворота — прямым прямоугольником: так дешевле, чем менять матрицу на каждую
      let aB = -1, aF = -1;
      for (const c of draw) {
        if (c.st || c.Al <= .01) continue;
        const bk = c.z < 0 && backOn, x = bk ? bx : fx, al = Math.round(c.Al * 16) / 16;
        if (bk ? al !== aB : al !== aF) { x.globalAlpha = al; if (bk) aB = al; else aF = al; }
        if (c.Rt > .02 || c.Rt < -.02) {
          const co = Math.cos(c.Rt) * dpr * c.S, si = Math.sin(c.Rt) * dpr * c.S;
          x.setTransform(co * c.F, si * c.F, -si, co, c.X * dpr, c.Y * dpr); x.drawImage(atlas, c.sx, c.sy, TW, TH, -TW / 2, -TH / 2, TW, TH);
          if (c.hi > .02) { x.globalAlpha = c.hi * al; x.fillStyle = '#fff'; x.fillRect(-TW / 2, -TH / 2, TW, TH); x.globalAlpha = al; }
          x.setTransform(1, 0, 0, 1, 0, 0);
        } else {
          const w = TW * c.S * c.F * dpr, h = TH * c.S * dpr, l = c.X * dpr - w / 2, tp = c.Y * dpr - h / 2;
          x.drawImage(atlas, c.sx, c.sy, TW, TH, l, tp, w, h);
          if (c.hi > .02) { x.globalAlpha = c.hi * al; x.fillStyle = '#fff'; x.fillRect(l, tp, w, h); x.globalAlpha = al; }
        }
      }
      if (t > TC + 2.2) { end(); return; }
      raf = requestAnimationFrame(frame);
    }
    let finished = false;
    function done() { // подарки на месте — салют, заголовок, музыка
      if (finished) return; finished = true;
      localStorage.setItem('op', '1'); ui.remove(); fin();
    }
    function end() {
      if (over) return; over = true; cancelAnimationFrame(raf);
      removeEventListener('keydown', onKey); removeEventListener('resize', onSize);
      gifts.forEach((_, k) => popGift(k)); done();
      for (const c of [back, front]) { c.classList.add('out'); setTimeout(() => c.remove(), 450); }
      mos.width = mos.height = 0;
    }
    const onKey = e => { if (e.key === 'Escape') end(); };
    const onSize = () => { if (innerWidth !== W) end(); }; // на телефоне высота меняется, когда прячется адресная строка, — это не повод обрывать
    ui.addEventListener('click', e => { e.stopPropagation(); end(); });
    addEventListener('keydown', onKey); addEventListener('resize', onSize);
    raf = requestAnimationFrame(frame);
  }
  return {want, prep, hit};
};
