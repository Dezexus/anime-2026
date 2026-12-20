/* Тайная поляна: награда за все найденные мандарины. Подгружается из app.js при первом входе.
   Всё подвижное рисуется на одном холсте из заранее подготовленных кусочков (glade-art.js).
   Мир меряется в «единицах»: (0,0) — снег под ёлкой, x вправо, y — вглубь (минус) и на зрителя (плюс), z — высота над снегом. */
window.Glade = (() => {
  const G = window.GladeArt, A = window.Art, {HEAD, LEG} = G, TAU = Math.PI * 2, NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const out = t => 1 - (1 - t) ** 3, inout = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, hump = t => Math.sin(Math.PI * clamp(t, 0, 1));
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- кто во что одет и где на аватаре лицо: [x, y, сторона] в долях картинки ---------- */
  const LOOK = {
    'xDezexus': ['knit', [.06, -.02, .84]], 'Mr.Anderson': ['ushanka', [.44, -.1, .5]], 'alexk_2006fort': ['', [.08, .02, .84]], 'МакКайла Лейн': ['papakha', [.42, -.02, .58]],
    'Sovchek': ['cap', [.13, -.06, .74]], 'evgen116rus': ['knit', [.2, .2, .62]], 'CrazyScribe': ['ushanka', [.06, -.2, .72]], 'Drakonalex': ['hood', [.1, .06, .66]],
  };
  const HATS = ['knit', 'ushanka', 'papakha', 'cap', 'hood'];
  const TS = .692, STAR = {x: 0, y: (86 - 708) * TS}; // масштаб главной ёлки и место звезды на ней

  let C = null; // то, что передал app.js: {Y, SND, FX, GIFTS, POSTMARK, close}
  let V = null, wrap, bg, mid, front, ctx, DPR = 1, raf = 0, last = 0, T = 0, art = null, alive = false, first = true;
  let cues = [], parts = [], actors = [], friends = [], S = {}, seq = 0;
  let trace = null, tg = null; // следы на снегу: отдельный слой, который понемногу заметает
  let CAM = {x: 0, y: 0, z: 1, vx: 0, vy: 0, vz: 0}, CV = [0, 0, 1], ZS = 1, layers = []; // камера: точка кадра и приближение; ZS — запас резкости задника

  /* ================= подготовка картинок ================= */
  let meter = null, defMap = null;
  const uniq = s => { const p = `q${seq++}_`; return s.replace(/(id="|url\(#|href="#)(g[A-Z]\w*|goG|goF|mo[FE]|tc\d+|ob\d+)(?=["')])/g, `$1${p}$2`); };
  function needed(body) { // общие градиенты, которые встречаются в рисунке
    if (!defMap) { defMap = new Map(); const s = document.createElementNS(NS, 'svg'); s.innerHTML = `<defs>${A.defs()}</defs>`; for (const n of s.firstChild.children) defMap.set(n.id, n.outerHTML); }
    return [...new Set([...body.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)].map(m => m[1] || m[2]))].map(k => defMap.get(k) || '').join('');
  }
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = no; i.src = src; });
  const svgImg = (body, x, y, w, h, q, defs = '') => load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="${NS}" width="${Math.ceil(w * q)}" height="${Math.ceil(h * q)}" viewBox="${x} ${y} ${w} ${h}"><defs>${defs}</defs>${body}</svg>`));
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  /* все кусочки кладём на один лист и превращаем в картинку за раз — в разы быстрее, чем сотня отдельных */
  async function sheet(list, q) { // list: {имя: svg}
    if (!meter) { meter = document.createElementNS(NS, 'svg'); meter.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden'; document.body.appendChild(meter); }
    const items = Object.entries(list).map(([k, s]) => {
      const g = document.createElementNS(NS, 'g'); g.innerHTML = s; meter.appendChild(g); const b = g.getBBox(), p = 4; g.remove();
      return {k, s: uniq(s), x: b.x - p, y: b.y - p, w: b.width + p * 2, h: b.height + p * 2};
    }).sort((a, b) => b.h - a.h);
    const W = 3600 / q; let x = 0, y = 0, row = 0;
    for (const i of items) { if (x + i.w > W) { x = 0; y += row + 2; row = 0; } i.X = Math.ceil(x * q) / q; i.Y = Math.ceil(y * q) / q; x = i.X + i.w + 2; row = Math.max(row, i.h); }
    const body = items.map(i => `<g transform="translate(${i.X - i.x},${i.Y - i.y})">${i.s}</g>`).join('');
    const img = await svgImg(body, 0, 0, W, y + row, q, needed(body)), res = {};
    for (const i of items) { const c = canvas(i.w * q, i.h * q); c.getContext('2d').drawImage(img, -Math.round(i.X * q), -Math.round(i.Y * q)); res[i.k] = {c, x: i.x, y: i.y, w: c.width / q, h: c.height / q}; }
    return res;
  }
  const put = (g, p) => g.drawImage(p.c, p.x, p.y, p.w, p.h);
  const at = (g, p, x, y, rot = 0, sx = 1, sy = sx) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx !== 1 || sy !== 1) g.scale(sx, sy); put(g, p); g.restore(); };
  const glowSpot = (size, stops) => { const c = canvas(size, size), g = c.getContext('2d'), m = size / 2, r = g.createRadialGradient(m, m, 0, m, m, m); for (const [o, col] of stops) r.addColorStop(o, col); g.fillStyle = r; g.fillRect(0, 0, size, size); return c; };
  const soft = (col, a) => glowSpot(128, [[0, col + a], [.5, col + '40'], [1, col + '00']]);

  async function build() {
    const q = clamp(V.k * DPR * 1.45, 1.7, 3), L = {}, Y = C.Y, GC = C.GIFTS;
    Y.users.forEach((u, i) => {
      const g = GC[i % GC.length], look = LOOK[u.nick] || [HATS[i % HATS.length]];
      Object.assign(L, {[`boot${i}`]: G.boot(i % 2 ? '#6a6f86' : '#8d8f9c'), [`coat${i}`]: G.coat(i % 4, g.c, g.c2, g.r), [`col${i}`]: G.collar(i % 2, g.r), [`mitt${i}`]: G.mitt(g.r)});
      if (look[0]) L[`hat${i}`] = G.hat(look[0], g.c, g.c2, g.r);
      if (G.POM[look[0]]) L[`pom${i}`] = G.pom(0, 0, G.POM[look[0]][2], look[0] === 'cap' ? '#fdfbf6' : g.r);
      if (i % 2) L[`tail${i}`] = G.scarfTail(g.r);
      if (look[0] === 'hood') L[`hb${i}`] = G.hoodBack(g.c, g.c2);
    });
    const s = G.santa; Object.assign(L, {sBoots: s.boots, sCoat: s.coat, sHead: s.head, staff: s.staff, sMitt: G.mitt('#3f66b8'), sack: G.sack, duga: G.duga, bell: G.bell, slBack: G.sleigh.back, slSide: G.sleigh.side, slRun: G.sleigh.run});
    [['#e9ecf6', '#aab4d4', 1], ['#8a5232', '#2c1c18', 0], ['#414a70', '#1b1d2c', 0]].forEach((h, i) => { const p = G.horse(...h); for (const k in p) L[`h${i}${k}`] = p[k]; });
    for (const k in A.kid) L['k_' + k] = A.kid[k];
    // жители с сайта: те же рисунки, только каждый сам по себе
    const grab = (svg, drop = '') => { const r = document.createElementNS(NS, 'svg'); r.innerHTML = svg; if (drop) r.querySelectorAll(drop).forEach(n => n.remove()); return r; };
    const sm = grab(A.snowman(0, 0), '.sm-sh'), arm1 = sm.querySelector('.sm-ar'), hat1 = sm.querySelector('.sm-hatw'); L.smArm = arm1.outerHTML; L.smHat = hat1.outerHTML; arm1.remove(); hat1.remove(); L.snowman = sm.innerHTML;
    const cat = grab(A.cat(0, 0, 1)), tail = cat.querySelector('.cat-tail'); L.catTail = tail.outerHTML; tail.remove(); L.cat = cat.innerHTML;
    const ha = grab(A.hare(0, 0)); ha.querySelector('[data-k=hare]').lastElementChild.remove(); L.hare = ha.innerHTML;
    L.mound = '<path d="M-60,18C-34,17 -30,-12 0,-12C30,-12 36,17 60,18Z" fill="url(#aMound)"/>';
    const mo = grab(A.mouse()).firstElementChild; L.mouse = mo.innerHTML;
    L.bird = grab(A.bird(0, 0, .42, 1), '.b-fly').innerHTML;
    const wings = up => { const r = grab(A.bird(0, 0, .42, 1), '.b-wing,.b-legs'); r.querySelectorAll('.b-fly').forEach(n => n.setAttribute('transform', up ? 'rotate(16 50 44)' : 'translate(0,80) scale(1,-.8)')); return r.innerHTML; };
    L.birdU = wings(1); L.birdD = wings(0);
    L.sled = grab(A.sled(0, 0, 1), 'rect[fill=transparent]').innerHTML;
    const moonOf = drop => grab(A.moon(0, 0), drop + ',[fill="url(#aHalo)"],[fill="url(#aHalo2)"]').innerHTML; L.moon = moonOf('.m-sleep,.m-cap,.m-wink'); L.moonW = moonOf('.m-sleep,.m-cap,.m-eye');
    const gs = grab(A.goat(), '.poke,.go-cut').firstElementChild; L.stars = gs.innerHTML;
    L.heart = '<path d="M0,10C-11,2 -13,-4 -10.6,-8C-8,-11.6 -2.6,-11.6 0,-6.6C2.6,-11.6 8,-11.6 10.6,-8C13,-4 11,2 0,10Z" fill="#ff6f7d"/><path d="M-7.6,-6q1.6,-3 4,-2.4" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    L.star = '<path d="M0,-10l2.9,6.1 6.7,.8 -5,4.5 1.4,6.6 -6,-3.4 -6,3.4 1.4,-6.6 -5,-4.5 6.7,-.8z" fill="#ffd25a" stroke="#fff3c4" stroke-width="1" stroke-linejoin="round"/>';
    const tq = q * TS, light = window.Scene.lights().svg, css = on => `<style>.glow,.star-glow,.star-rays,.star-ring,.spark{display:none}${on ? '.fl{fill:#ff6a57}.fd{fill:#b5121b}' : '.glass{fill:#3b4150}.fl{fill:#5b272a}.fd{fill:#341416}'}</style>`;
    const faces = Y.users.map(u => load(u.avatar).catch(() => null));
    const [res, tr, l0, l1] = await Promise.all([sheet(L, q), svgImg(window.Scene.tree(), 0, 0, 600, 780, tq), svgImg(css(0) + light, 0, 0, 600, 780, tq), svgImg(css(1) + light, 0, 0, 600, 780, tq)]);
    const flat = i => { const c = canvas(600 * tq, 780 * tq); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return {c, x: -300 * TS, y: -708 * TS, w: 600 * TS, h: 780 * TS}; };
    res.tree = flat(tr); res.l0 = flat(l0); res.l1 = flat(l1);
    // голова: капюшон, аватар в круге с тенью от шапки, шапка
    for (let i = 0; i < Y.users.length; i++) {
      const w = 112, h = 118, c = canvas(w * q, h * q), g = c.getContext('2d'), im = await faces[i], crop = (LOOK[Y.users[i].nick] || [0, [0, 0, 1]])[1], R = HEAD.r;
      g.scale(q, q); g.translate(w / 2, 176); if (res[`hb${i}`]) put(g, res[`hb${i}`]);
      g.save(); g.beginPath(); g.arc(0, HEAD.y, R, 0, TAU); g.fillStyle = '#20243f'; g.fill(); g.clip();
      if (im) { const n = im.naturalWidth, k = R * 2 / (crop[2] * n); g.imageSmoothingQuality = 'high'; g.drawImage(im, -R - crop[0] * n * k, HEAD.y - R - crop[1] * n * k, n * k, im.naturalHeight * k); }
      let sh = g.createLinearGradient(0, HEAD.y - R, 0, HEAD.y - 4); sh.addColorStop(0, '#0a0f2ca0'); sh.addColorStop(1, '#0a0f2c00'); g.fillStyle = sh; g.fillRect(-R, HEAD.y - R, R * 2, R);
      sh = g.createRadialGradient(-6, HEAD.y - 4, R * .62, 0, HEAD.y, R); sh.addColorStop(0, '#0a0f2c00'); sh.addColorStop(1, '#0a0f2c70'); g.fillStyle = sh; g.fillRect(-R, HEAD.y - R, R * 2, R * 2); g.restore();
      g.lineWidth = 2; g.strokeStyle = '#fff3df'; g.beginPath(); g.arc(0, HEAD.y, R, 0, TAU); g.stroke();
      if (res[`hat${i}`]) put(g, res[`hat${i}`]);
      res[`head${i}`] = {c, x: -w / 2, y: -176, w, h};
    }
    res.fwc = {}; res.dimR = Math.hypot(V.W, V.H); res.dim = glowSpot(1024, [[0, '#050a3000'], [Math.min(.3, 105 * V.k / res.dimR), '#050a3000'], [Math.min(.9, 400 * V.k / res.dimR), '#050a3080'], [1, '#050a3080']]); for (const k of ['band', 'bandH']) { const h = k === 'band', c = res[k] = h ? canvas(8, 64) : canvas(64, 8), g = c.getContext('2d'), r = h ? g.createLinearGradient(0, 64, 0, 0) : g.createLinearGradient(0, 0, 64, 0); r.addColorStop(0, '#050a30e0'); r.addColorStop(.55, '#050a3088'); r.addColorStop(1, '#050a3000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); } // подложки карточек: снизу вверх и слева направо
    res.dusk = glowSpot(128, [[0, '#060a24b8'], [.55, '#060a2468'], [1, '#060a2400']]); res.shade = soft('#4a60a8', 'a0'); res.warm = soft('#ffc56a', 'b0'); res.white = soft('#ffffff', 'ff'); res.red = soft('#ff5a4a', 'a0');
    res.spots = {}; res.tint = {}; res.bulbs = [...light.matchAll(/data-s="\d" data-t="[\d.]+" transform="translate\(([-\d.]+),([-\d.]+)\) rotate\(([-\d.]+)\)" style="--c:(#\w+)/g)].map(m => {
      const a = m[3] * Math.PI / 180; res.spots[m[4]] ||= glowSpot(96, [[0, '#ffffffe6'], [.2, m[4] + 'bf'], [1, m[4] + '00']]); res.tint[m[4]] ||= soft(m[4], 'c8');
      return {x: (+m[1] - 12 * Math.sin(a) - 300) * TS, y: (+m[2] + 12 * Math.cos(a) - 708) * TS, c: m[4], T: rnd(1.3, 2.9), d: rnd(0, 6)};
    });
    // лампочки гирлянд — готовыми картинками: заливка фигур в каждом кадре стоит видеокарте трети кадров
    res.dots = {}; for (const c of [...Object.keys(res.spots), '#39415c']) { const d = res.dots[c] = canvas(32, 46), g = d.getContext('2d'); g.fillStyle = c; g.beginPath(); g.ellipse(16, 23, 16, 23, 0, 0, TAU); g.fill(); }
    { const c = res.cast = canvas(160, 64), g = c.getContext('2d'); g.translate(26, 32); g.scale(1, .42); const r = g.createRadialGradient(0, 0, 0, 46, 0, 70); r.addColorStop(0, '#1c2a74d8'); r.addColorStop(.4, '#26367f80'); r.addColorStop(1, '#2b3c8600'); g.fillStyle = r; g.fillRect(-26, -80, 160, 160); } // длинная тень: густая у ног, тает вдаль
    const rim = (p, d, R) => { // тёплая кромка с той стороны, где ёлка
      const c = canvas(p.c.width, p.c.height), g = c.getContext('2d'), k = c.width / p.w, r = g.createLinearGradient((-p.x + d * R) * k, 0, -p.x * k, 0); r.addColorStop(0, '#ffc878e0'); r.addColorStop(.3, '#ffc87878'); r.addColorStop(1, '#ffc87800');
      g.drawImage(p.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = r; g.fillRect(0, 0, c.width, c.height); return {...p, c};
    };
    for (const [k, R] of [...Y.users.flatMap((_, i) => [[`coat${i}`, 40], [`head${i}`, 34]]), ['sCoat', 58], ['sHead', 38]]) { res[k + 'L'] = rim(res[k], -1, R); res[k + 'R'] = rim(res[k], 1, R); }
    art = res;
  }

  /* ================= кадр и задник ================= */
  function view(W, H) {
    const k = Math.min(W / 540, H / 880), hw = W / 2 / k, tall = H / W > 1.15, v = {W, H, k, hw, tall, wide: hw > 740, cx: W / 2, cy: H * (!tall ? .68 : H / k < 1000 ? .585 : .62)};
    v.up = v.cy / k; v.dn = (H - v.cy) / k; v.RX = Math.min(240, hw - 46); if (!tall) v.RX = clamp(hw - 310, v.RX, 250); v.RY = tall ? 118 : 100; // на широком экране круг шире ёлки, чтобы за ней никто не терялся
    v.moon = tall ? [hw * .66, -v.up + 128, .8] : [Math.min(hw * .64, 560), -v.up + 138, 1.05];
    v.sky = tall ? [-hw + 14, -v.up + 96, .72] : [-Math.min(hw * .86, 720), -v.up + 54, 1.15]; // созвездие козы: левый верхний угол и масштаб
    return v;
  }
  const dep = y => 1 + y * .0016; // ближе — крупнее
  function scenery(v) { // весь неподвижный лес: {back, front}
    const r = A.rng(4127), f1 = G.f1, x0 = -v.hw - 10, x1 = v.hw + 10, w = x1 - x0, y0 = -v.up - 10, h = v.up + v.dn + 20;
    const spot = (x, y, rx, ry, id) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${id})"/>`, hill = (pts, yb) => `${A.spline(pts, false)}L${x1},${yb}L${x0},${yb}Z`;
    const wave = (y, amp, n, sd) => { const q = A.rng(sd); return Array.from({length: n + 1}, (_, i) => [x0 + w * i / n, y + (q() - .5) * amp]); };
    let stars = ''; for (let i = 0; i < w * v.up / 3200; i++) stars += `<circle cx="${f1(x0 + r() * w)}" cy="${f1(y0 + r() * (v.up - 190))}" r="${f1(.5 + r() * r() * 1.5)}" opacity="${f1(.3 + r() * .7)}"/>`;
    const gap = x => 1 - .34 * Math.exp(-((x / 190) ** 2)); // за ёлкой лес ниже, чтобы она читалась
    let far = '', side = ''; const M = [];
    for (let x = x0 - 10; x < x1 + 20; x += 15 + r() * 17) far += A.fir('B', Math.floor(r() * A.FIRV), x, -196 + r() * 10, (84 + r() * 74) * gap(x), r() < .5);
    for (let x = x0 - 20; x < x1 + 30; x += 25 + r() * 25) M.push([x, -176 + r() * 18, (112 + r() * 92) * gap(x)]);
    const mids = M.sort((a, b) => a[1] - b[1]).map(([x, y, q]) => A.fir('M', Math.floor(r() * A.FIRV), x, y, q, r() < .5)).join('');
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (v.RX + 190 + i * 88 + r() * 40), y = -150 + i * 9 + r() * 10, q = 205 + i * 28 + r() * 50; if (Math.abs(x) < v.hw + 90) side += A.fir('F', i % 2, x, y, q, s > 0); }
    let tread = ''; for (let i = 0; i < 84; i++) { const a = i / 84 * TAU + r() * .05, q = 1 + (r() - .5) * .16; tread += `<ellipse cx="${f1(Math.cos(a) * v.RX * q)}" cy="${f1(Math.sin(a) * v.RY * q)}" rx="${f1(5 + r() * 2.5)}" ry="${f1(2.4 + r())}"/>`; }
    let glint = ''; for (let i = 0; i < w * v.dn / 5200; i++) glint += `<circle cx="${f1(x0 + r() * w)}" cy="${f1(-120 + r() * (v.dn + 120))}" r="${f1(.6 + r() * 1.2)}" opacity="${f1(.4 + r() * .6)}"/>`;
    const lines = Array.from({length: 12}, () => { const x = x0 + r() * w, y = v.RY + 30 + r() * (v.dn - v.RY - 40), l = 40 + r() * 60; return `<path d="M${f1(x)},${f1(y)}q${f1(l / 2)},-8 ${f1(l)},0"/>`; }).join('');
    const [mx, my, ms] = v.moon, rim = wave(-158, 13, 9, 29);
    const back = `${G.gr('gSky', 1, [0, '#070b24'], [.5, '#121c4c'], [.82, '#274087'], [1, '#4a67b4'])}${G.gr('gSn1', 1, [0, '#8ea4d8'], [.3, '#c6d3f1'], [.62, '#eef3ff'], [1, '#d3ddf5'])}${G.gr('gMist', 1, [0, '#7f9ce0', 0], [.7, '#8fabea', .34], [1, '#8fabea', 0])}${G.ra('gLift', .5, .5, .5, [0, '#fff', .7], [1, '#fff', 0])}${G.ra('gDip', .5, .5, .5, [0, '#7f95d2', .4], [1, '#6b82c4', 0])}
      <rect x="${x0}" y="${y0}" width="${w}" height="${v.up - 120}" fill="url(#gSky)"/><g fill="#fff">${stars}</g>
      <g transform="translate(${f1(mx)},${f1(my)}) scale(${ms})"><circle r="210" fill="url(#aHalo)"/><circle r="82" fill="url(#aHalo2)"/></g>
      <path d="${hill(wave(-214, 36, 7, 91), 0)}" fill="#22397a"/>${far}<rect x="${x0}" y="-300" width="${w}" height="150" fill="url(#gMist)"/><path d="${hill(wave(-182, 14, 8, 17), 0)}" fill="#1b2f66"/>${mids}
      <path d="${hill(rim, v.dn + 20)}" fill="url(#gSn1)"/><path d="${A.spline(rim, false)}" fill="none" stroke="#e6edff" stroke-opacity=".75" stroke-width="2.2"/>${spot(-v.RX - 130, -110, 190, 26, 'gLift')}${spot(v.RX + 150, -104, 200, 26, 'gLift')}${side}
      ${spot(0, 6, v.RX * 1.5, v.RY * 1.5, 'gLift')}${spot(0, 4, 214, 46, 'gDip')}<g fill="#8fa5da" opacity=".5">${tread}</g>${spot(-v.RX - 40, v.RY + 60, 260, 24, 'gDip')}${spot(v.RX + 80, v.RY + 90, 260, 24, 'gDip')}${spot(-60, v.RY + 120, 320, 30, 'gLift')}
      <g fill="none" stroke="#a9bbe6" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round">${lines}</g><g fill="#fff">${glint}</g>`;
    const b = v.dn + 14, e = v.hw, big = v.tall ? .74 : 1;
    const near = `${G.gr('gSn2', 1, [0, '#ffffff'], [1, '#c3cfee'])}${A.fir('F', 1, -e - 34, b + 12, 430 * big)}${A.fir('F', 0, -e + 64 * big, b + 26, 250 * big)}${A.fir('F', 0, e + 30, b + 14, 450 * big, true)}${A.fir('F', 1, e - 70 * big, b + 26, 240 * big, true)}
      <path d="M${-e - 12},${b + 10}L${-e - 12},${b - 46}C${-e + 70},${b - 60} ${-e + 120},${b - 22} ${-e + 230 * big},${b - 14}C-60,${b - 2} 60,${b - 2} ${e - 230 * big},${b - 14}C${e - 120},${b - 24} ${e - 70},${b - 58} ${e + 12},${b - 44}L${e + 12},${b + 10}Z" fill="url(#gSn2)"/>`;
    return {back, near, box: [x0, y0, w, h]};
  }
  async function paintScenery(v, cBack, cFront, dpr) {
    const s = scenery(v), q = v.k * dpr, [x, y, w, h] = s.box, pics = await Promise.all([s.back, s.near].map(b => svgImg(b, x, y, w, h, q, A.defs())));
    [cBack, cFront].forEach((c, i) => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.drawImage(pics[i], (v.cx + x * v.k) * dpr, (v.cy + y * v.k) * dpr, w * q, h * q); });
  }

  /* ================= следы на снегу ================= */
  const mark = (x, y, rx, ry, a = .5) => { if (!tg) return; tg.globalAlpha = a; tg.beginPath(); tg.ellipse(V.cx + x * V.k, V.cy + y * V.k, rx * V.k, ry * V.k, 0, 0, TAU); tg.fill(); };
  const rut = (x0, x1, y, w = 2.4) => { if (!tg || x0 === x1) return; tg.globalAlpha = .42; tg.lineWidth = w * V.k * dep(y); tg.beginPath(); tg.moveTo(V.cx + x0 * V.k, V.cy + y * V.k); tg.lineTo(V.cx + x1 * V.k, V.cy + y * V.k); tg.stroke(); }; // колея от полоза
  function snowIn() { if (!tg) return; tg.globalCompositeOperation = 'destination-out'; tg.globalAlpha = .03; tg.fillRect(0, 0, V.W, V.H); tg.globalCompositeOperation = 'source-over'; } // снег понемногу заметает следы
  const breath = (p, n = 1) => { const s = dep(p.y) * p.s, d = (p.i + Math.floor(T)) % 2 ? 1 : -1; for (let i = 0; i < n; i++) spawn({k: 'br', x: p.x + d * (9 + i * 6) * s, y: p.y + 1, z: (p.kind === 'santa' ? 112 : 90) * s + p.z + i * 3, vx: d * rnd(9, 22), vz: rnd(7, 15), life: rnd(1.1, 1.6), r: rnd(5, 8) * s}); }; // пар изо рта

  /* ================= частицы ================= */
  const spawn = q => { if (parts.length < 420) parts.push({vx: 0, vy: 0, vz: 0, g: 0, z: 0, w: 0, a: rnd(0, 6), t: 0, ...q}); };
  function puff(x, y, n, z = 2) { for (let i = 0; i < n; i++) spawn({k: 's', x: x + rnd(-16, 16), y: y + rnd(-4, 5), z: z + rnd(0, 6), vx: rnd(-64, 64), vz: rnd(24, 95), g: 210, life: rnd(.5, .95), r: rnd(1.6, 4.4)}); }
  const starBurst = (p, n, z, vx, vz) => { for (let i = 0; i < n; i++) spawn({k: 'star', x: p.x, y: p.y + 2, z, vx: rnd(-vx, vx), vz: rnd(vz * .35, vz), g: 250, life: rnd(1, 1.5), r: rnd(.5, 1.2), w: rnd(-5, 5)}); };
  function salute(x, z, c) { // залп в небе: z — высота над снегом
    const n = 60, round = Math.random() < .4; for (let i = 0; i < n; i++) { const a = i / n * TAU, v = round ? 135 : rnd(40, 160); spawn({k: 'fw', x, y: -150, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, g: 34, drag: 1.3, life: rnd(1.1, 1.8), r: rnd(1.8, 3.2), c: i % 3 ? c[0] : c[1]}); }
    for (let i = 0; i < 12; i++) { const a = rnd(0, TAU), v = rnd(15, 62); spawn({k: 'fw', x, y: -150, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, g: 20, drag: 1.6, life: rnd(.7, 1.2), r: rnd(1.2, 2), c: '#ffffff'}); } // светлая сердцевина
    spawn({k: 'glow', x, y: -150, z, life: .25, r: 8}); C.SND.boom(.026); S.quake = T;
  }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.t += dt; if (p.t >= p.life) { parts.splice(i, 1); if (p.end) p.end(p); continue; }
      if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= p.g * dt; p.z += p.vz * dt; p.a += p.w * dt; if (p.z < 0 && p.k === 's') { p.z = 0; p.vx *= .7; }
    }
  }
  function drawParts(g, what) { // слои: 'fw' — салют за ёлкой, 'glow' — то, что светится и в темноте, '' — остальное
    if (what === 'fw') g.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      if ((p.k === 'fw' || p.k === 'glow' ? p.k : '') !== what) continue; const X = V.cx + p.x * V.k, Yy = V.cy + (p.y - p.z) * V.k, u = p.t / p.life, r = p.r * V.k; g.globalAlpha = clamp((1 - u) * 1.8, 0, 1);
      if (p.k === 's') { g.fillStyle = '#fff'; g.beginPath(); g.arc(X, Yy, r, 0, TAU); g.fill(); }
      else if (p.k === 'ball') { g.globalAlpha = 1; for (const [c, o, q] of [['#a9bbe6', 0, 1], ['#fff', -.16, .84]]) { g.fillStyle = c; g.beginPath(); g.arc(X + r * o, Yy + r * o, r * q, 0, TAU); g.fill(); } }
      else if (p.k === 'fw') { const q = r * (3.4 + Math.sin(p.t * 23 + p.a * 9) * .8), s = art.fwc[p.c] ||= glowSpot(48, [[0, '#ffffffd8'], [.22, p.c + 'b0'], [1, p.c + '00']]); g.drawImage(s, X - q, Yy - q, q * 2, q * 2); g.strokeStyle = p.c; g.lineWidth = r; g.lineCap = 'round'; g.beginPath(); g.moveTo(X - p.vx * .075 * V.k, Yy + p.vz * .075 * V.k); g.lineTo(X, Yy); g.stroke(); } // искра: свечение и хвост
      else if (p.k === 'z') { g.font = `${p.r * V.k * 1.3 * (.6 + u * .7)}px Lobster, cursive`; g.textAlign = 'center'; g.fillStyle = '#fff3cf'; g.strokeStyle = '#0a1030c0'; g.lineWidth = 3; g.lineJoin = 'round'; g.globalAlpha = hump(u); g.strokeText('z', X, Yy); g.fillText('z', X, Yy); }
      else if (p.k === 'glow') g.drawImage(art.white, X - r * 4, Yy - r * 4, r * 8, r * 8);
      else if (p.k === 'br') { const q = r * (1 + u * 1.9); g.globalAlpha = hump(u) * .3; g.drawImage(art.white, X - q, Yy - q, q * 2, q * 2); }
      else { const s = p.r * V.k * (p.k === 'heart' ? .5 + Math.min(1, u * 4) * .5 : 1); g.save(); g.translate(X, Yy); g.rotate(p.k === 'star' ? p.a : Math.sin(p.t * 4) * .2); g.scale(s, s); put(g, art[p.k]); g.restore(); }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  /* ================= люди ================= */
  // рука: плечо → варежка, мягкий локоть наружу
  /* рука: плечо → локоть → варежка. Длина постоянная (ARM), рука не тянется: дальше не достаёт — значит, не достаёт */
  const ARM = [54, 68], shoulder = p => p.kind === 'santa' ? [30, -98, ARM[1]] : [23, -74, ARM[0]];
  function arm(g, side, hx, hy, col, mitt, sy = -74, w = 15, sx = 23) {
    const x0 = side * sx, dx = hx - x0, dy = hy - sy, R = w > 16 ? ARM[1] : ARM[0], d = Math.hypot(dx, dy) || 1, L = Math.min(d, R - .5), b = Math.sqrt(R * R - L * L) / 2 * .85; let nx = -dy / d, ny = dx / d; if (nx * side + ny * .6 < 0) { nx = -nx; ny = -ny; } // локоть — наружу и вниз
    const ex = x0 + dx * .5 + nx * b, ey = sy + dy * .5 + ny * b, mx = 2 * ex - (x0 + hx) / 2, my = 2 * ey - (sy + hy) / 2, line = (c, lw, ox, oy) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x0 + ox, sy + oy); g.quadraticCurveTo(mx + ox, my + oy, hx + ox, hy + oy); g.stroke(); };
    g.lineCap = 'round'; line(col[2], w, 0, 1.5); line(side < 0 ? col[1] : col[0], w - 3, 0, 0); line('#ffffff38', 2.2, -3, -3);
    g.save(); g.translate(hx, hy); g.rotate(Math.atan2(hy - ey, hx - ex) + Math.PI / 2); if (side < 0) g.scale(-1, 1); put(g, mitt); g.restore();
  }
  /* длинная тень: до огней — от луны, влево и на зрителя; когда ёлка горит — от ёлки во все стороны */
  function cast(g, x, y, w, h, a = 1, moon) {
    const G = S.glow || 0, one = (dx, dy, len, al) => { if (al < .02 || len < 6) return; const sx = len * V.k / 116, sy = w * V.k / 54; g.save(); g.globalAlpha = al; g.translate(V.cx + x * V.k, V.cy + y * V.k); g.rotate(Math.atan2(dy, dx)); g.drawImage(art.cast, -26 * sx, -32 * sy, 160 * sx, 64 * sy); g.restore(); };
    if (G < 1) one(-.92, .36, h * .95, (1 - G) * .85 * a);
    if (G > 0 && !moon) { const d = Math.hypot(x, y * 2.4) || 1, dx = x / d, dy = y * 2.4 / d * .45; one(dx, dy, clamp(h * d / 300, 0, h * 1.5) * Math.hypot(dx, dy), G * a * clamp(1.25 - d / 800, .3, .8)); }
  }
  const CAST = {friend: [38, 150], santa: [52, 190], kid: [38, 78], snowman: [52, 140], cat: [26, 62], hare: [26, 48], sled: [58, 56]};
  function casts(g) {
    cast(g, 0, 6, 190, 440, 1, true);
    for (const p of actors) {
      const c = CAST[p.kind], s = (p.s || 1) * dep(p.y);
      if (p.kind === 'troika') { if (!p.gone && !(S.group && g !== ctx)) { cast(g, p.x - 10, p.y + 2, 120 * s, 105 * s); cast(g, p.x + 250 * s, p.y + 2, 120 * s, 150 * s); } }
      else if (c && !p.hid && !p.on && p.mode !== 'ride') cast(g, p.x, p.y, c[0] * s, c[1] * s, 1 - (p.z + (p.o?.z || 0)) / 200);
    }
  }
  function shadow(g, x, y, w, a = 1) { if (a <= 0) return; g.globalAlpha = Math.min(1, a) * .8; g.drawImage(art.shade, V.cx + (x - w) * V.k, V.cy + (y - w * .18) * V.k, w * 2 * V.k, w * .36 * V.k); g.globalAlpha = 1; }
  function person(i, u) {
    const c = C.GIFTS[i % C.GIFTS.length];
    return {kind: 'friend', person: 1, i, u, col: [c.c, c.c2, G.mix(c.c, '#10142e', .5)], x: 0, y: 0, z: 0, s: 1, rot: 0, sq: 0, mv: 0, ph: i * 1.7, mode: 'ride', al: [-32, -27], ar: [32, -27], wl: [-32, -27], wr: [32, -27], o: {}, h: 150, r: 34, step: stepPerson, draw: drawPerson};
  }
  function drawPerson(p, g) {
    const san = p.kind === 'santa', i = p.i, o = p.o, s = V.k * dep(p.y) * p.s, gl = (S.glow || 0) * .95, rl = gl * clamp(p.x / 130, 0, 1), rr = gl * clamp(-p.x / 130, 0, 1);
    const rim = (k, x = 0, y = 0) => { if (rl > .02) { g.globalAlpha = rl; at(g, art[k + 'L'], x, y); } if (rr > .02) { g.globalAlpha = rr; at(g, art[k + 'R'], x, y); } g.globalAlpha = 1; };
    g.save(); g.translate(V.cx + p.x * V.k, V.cy + (p.y - p.z - (o.z || 0)) * V.k); g.scale(s, s);
    if (o.lie) { g.translate(0, o.lieY || 0); g.scale(1, o.lie); }
    g.rotate(p.rot + (o.rot || 0)); g.scale(o.sx ?? 1, (o.sy ?? 1) * (1 + p.sq));
    const l = Math.max(0, Math.sin(p.ph)) * 7 * p.mv + (o.lk || 0), r = Math.max(0, -Math.sin(p.ph)) * 7 * p.mv, leg = o.leg || 0, sw = p.sw || 0, pm = art['pom' + i], pk = pm && G.POM[LOOK[p.u.nick]?.[0] || HATS[i % HATS.length]];
    if (san) {
      at(g, art.sBoots, 0, -Math.max(l, r) * .4); put(g, art.sCoat); rim('sCoat');
      if (p.staff) at(g, art.staff, p.ar[0] + 2, p.staffY || 0, (p.ar[0] - 52) * .006);
      arm(g, -1, ...p.al, p.col, art.sMitt, -98, 19, 30); arm(g, 1, ...p.ar, p.col, art.sMitt, -98, 19, 30);
      at(g, art.sHead, o.head || 0, o.hy || 0); rim('sHead', o.head || 0, o.hy || 0);
    } else {
      at(g, art['boot' + i], -13 - leg, -l, leg * .02, -1, 1); at(g, art['boot' + i], 13 + leg, -r, -leg * .02); g.save(); g.transform(1, 0, sw * .07, 1, sw * 5.95, 0); put(g, art['coat' + i]); rim('coat' + i); g.restore(); // пола шубы отстаёт от движения
      g.save(); g.translate(o.head || 0, (o.hy || 0) + HEAD.y + 22); g.rotate(o.hr || 0); g.translate(0, -HEAD.y - 22); if (pk && pk[0] < 20) at(g, pm, pk[0] + sw * 4, pk[1] + Math.abs(sw) * 1.5, sw * .3); put(g, art['head' + i]); rim('head' + i); if (pk && pk[0] >= 20) at(g, pm, pk[0] + sw * 3.5, pk[1] + Math.abs(sw) * 3, sw * .4); g.restore(); put(g, art['col' + i]);
      if (art['tail' + i]) { g.save(); g.translate(...G.SCARF); g.rotate(sw * .6 + Math.sin(T * 8 + i) * .07 * p.mv); g.translate(-G.SCARF[0], -G.SCARF[1]); put(g, art['tail' + i]); g.restore(); }
      arm(g, -1, ...p.al, p.col, art['mitt' + i]); arm(g, 1, ...p.ar, p.col, art['mitt' + i]);
    }
    g.restore();
  }
  const reach = (p, q) => { const [sx, sy, R] = shoulder(p); for (const [a, b, d] of [[p.al, p.wl, -1], [p.ar, p.wr, 1]]) { a[0] += (b[0] - a[0]) * q; a[1] += (b[1] - a[1]) * q; const dx = a[0] - d * sx, dy = a[1] - sy, L = Math.hypot(dx, dy); if (L > R - 1) { a[0] = d * sx + dx * (R - 1) / L; a[1] = sy + dy * (R - 1) / L; } } }; // варежка идёт к цели плавно и не дальше длины руки
  function stepPerson(p, dt) {
    const san = p.kind === 'santa', [rl, rr] = san ? [[-44, -38], p.staff ? [52, -70] : [46, -40]] : [[-32, -27], [32, -27]], o = p.o = {}; if (p.mode === 'ride') return;
    if (p.mode === 'jump') {
      const j = p.j, t = Math.min(1, (T - j.t) / j.d); p.x = lerp(j.x0, j.x1, t); p.y = lerp(j.y0, j.y1, t); p.z = lerp(j.z0, 0, t) + hump(t) * j.h; p.s = lerp(j.s0, 1, t); p.rot = Math.sin(t * Math.PI) * j.spin; p.wl = [-40, -112]; p.wr = [40, -112]; o.leg = hump(t) * 6;
      if (t >= 1) { p.mode = j.next; p.z = p.rot = 0; p.land = T; puff(p.x, p.y, 9); C.SND.pop(.014); }
    } else {
      const [tx, ty] = p.goal ? p.goal() : [p.x, p.y], dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy * 1.5), max = (p.run || 250) * dt, m = d > max ? max / d : 1;
      p.x += dx * m; p.y += dy * m; p.mv = lerp(p.mv, dt ? Math.min(1, d * m / dt / 70) : 0, .18); p.ph += Math.min(d * m, 14) / 15; p.far = d > 12;
      if (dt) {
        const vx = dx * m / dt, sg = Math.sin(p.ph) > 0; p.lean = lerp(p.lean || 0, clamp(vx / 120, -1, 1), 1 - Math.exp(-dt * 6)); // наклон по ходу движения
        p.swv = (p.swv || 0) + ((-clamp(vx / 170, -1, 1) - (p.sw || 0)) * 70 - (p.swv || 0) * 6.5) * dt; p.sw = clamp((p.sw || 0) + p.swv * dt, -1.6, 1.6); // пружинка: всё, что висит, отстаёт и качается
        if (sg !== p.sg) { p.sg = sg; if (p.mv > .35 && !san) mark(p.x + (sg ? -13 : 13) * dep(p.y), p.y + 2, 6.5 * dep(p.y), 2.8 * dep(p.y)); else if (p.mv > .35) mark(p.x + (sg ? -18 : 18), p.y + 2, 9, 3.6); }
        if (T > (p.nb ??= T + rnd(.4, 3))) { p.nb = T + rnd(2.4, 4.6); breath(p); }
      }
      p.z = Math.abs(Math.sin(p.ph)) * 5 * p.mv; p.rot = Math.sin(p.ph) * .055 * p.mv + (p.lean || 0) * .1;
      const br = Math.sin(T * 2.2 + p.i * 1.3), beat = Math.sin(T / .6 * Math.PI); p.sq = br * .008; o.hy = br * .8; o.hr = Math.sin(T * 1.1 + p.i * 2.1) * .03;
      if (S.beat) { o.z = Math.abs(beat) * 4.5 * (1 - p.mv * .5); o.hr += beat * .05; }
      { const sw = Math.sin(p.ph) * 10 * p.mv, id = Math.sin(T * 1.7 + p.i * 2.3) * 1.6; if (!(p.hold & 1)) p.wl = [rl[0] - sw * .7 + id, rl[1] - Math.max(0, sw) * .9]; if (!(p.hold & 2)) p.wr = p.staff ? rr : [rr[0] - sw * .7 - id, rr[1] - Math.max(0, -sw) * .9]; } // шаг — руки по очереди идут вперёд
      if (T < p.cheer) { const a = T * 8.5 + p.i * 1.9, q = Math.sin(a) * 11, e = Math.cos(a) * 4; p.wl = [-36 + q, -122 + e]; p.wr = [36 + q, -122 - e]; o.z = Math.abs(Math.sin(T * 7 + p.i)) * 13; } // машут над головой из стороны в сторону
      if (S.sad && !san) { o.hy = 4.5; o.hr = p.i % 2 ? .13 : -.13; p.sq = -.03; p.wl = [-27, -22]; p.wr = [27, -22]; } else if (S.sad) o.hy = 3; if (S.look) { o.hr = V.sky[0] < 0 ? -.2 : .2; o.hy = -2; } // осечка: поникли; потом все смотрят на небо
      if (p.pose !== undefined) pose(p);
      stage(p); if (p.act) ACTS[p.act.k].f(p, (T - p.act.t) * p.act.sp, o, p.act);
      if (p.land && T - p.land < .3) p.sq = -.2 * hump((T - p.land) / .3);
    }
    reach(p, 1 - Math.exp(-dt * 13));
  }
  function pose(p) { // позы для общего снимка
    const q = Math.sin(T * 5 + p.i) * 5; if (p.kind === 'santa') { p.wl = [-58, -128 + q * .5]; return; }
    [p.wl, p.wr] = [[[-32, -27], [40 + q, -128]], [[-42, -122 + q], [42, -122 - q]], [[-27, -50], [27, -50]], [[-40 - q, -128], [32, -27]], [[-32, -27], [32, -27]]][p.pose % 5];
  }

  /* ---------- у каждого своя шалость, по цифрам года; слов за людей нет, только причина ---------- */
  const once = (a, k, c) => c && !a[k] ? (a[k] = 1, true) : false;
  const tickOf = (a, n) => a.n !== n ? (a.n = n, true) : false;
  const ACTS = {
    sleep: {d: 5.2, f(p, t, o, a) {
      if (t < 1) { p.wl = [-36, -134]; p.wr = [36, -134]; o.hy = -3 * hump(t); o.hr = -.14 * hump(t); o.sy = 1 + .05 * hump(t); return; }
      const f = clamp((t - 1) / .55, 0, 1), b = clamp((t - 4.6) / .4, 0, 1), k = f * f * (1 - out(b)); o.rot = k * 1.42; o.z = -k * 6; p.wl = [-30, -50]; p.wr = [30, -50]; o.sy = 1 + Math.sin(T * 2.6) * .025 * k;
      if (once(a, 'a', t > 1.5)) { puff(p.x + 60, p.y, 22); C.SND.pop(.03); C.SND.paper(.014, .2, .03); }
      if (t > 2 && t < 4.5 && tickOf(a, Math.floor(t * 1.6))) spawn({k: 'z', x: p.x + 112, y: p.y, z: 44, vx: 13, vz: 27, life: 1.9, r: 17 + a.n % 3 * 5});
      if (once(a, 'b', t > 4.6)) { C.SND.tick(.01); puff(p.x + 20, p.y, 8); }
    }},
    shake: {d: 2.9, f(p, t, o, a) { const e = hump(t / 2.9); p.wl = [-25, -50]; p.wr = [25, -50]; o.head = Math.sin(t * 9.5) * 8 * e; o.hr = Math.sin(t * 9.5) * .12 * e; o.lk = t % .5 < .12 && t > .4 ? 5 : 0; if (once(a, 'a', t > .3) || once(a, 'b', t > 1.2)) C.SND.pop(.014); }},
    spin: {d: 2.8, f(p, t, o, a) {
      const q = Math.cos(15 * t * t * (1 - t / 5)), b = rnd(0, TAU); o.sx = (q < 0 ? -1 : 1) * Math.max(.2, Math.abs(q)); p.wl = [-62, -84]; p.wr = [62, -84]; o.z = hump(t / 2.8) * 20; if (t > 2.45) { o.sx = 1; o.rot = Math.sin((t - 2.45) * 22) * .12; }
      if (Math.random() < .6) spawn({k: 's', x: p.x + Math.cos(b) * 42, y: p.y + Math.sin(b) * 13, z: rnd(0, 70), vx: -Math.sin(b) * 90, vy: Math.cos(b) * 28, vz: 34, life: .7, r: rnd(1.5, 3.5)}); if (once(a, 'a', t > .1)) C.SND.whoosh(true, 1.6, .02);
    }},
    sport: {d: 3.6, f(p, t, o, a) { const b = t / .6, j = Math.abs(Math.sin(b * Math.PI)), odd = Math.floor(b) % 2; o.z = j * 22; o.sy = 1 - (1 - j) * .16; o.leg = j * 9; p.wl = odd ? [-62, -82] : [-30, -136]; p.wr = odd ? [62, -82] : [30, -136]; if (tickOf(a, Math.floor(b))) { puff(p.x, p.y, 4); C.SND.tick(.006); } }},
    hearts: {d: 3.2, f(p, t, o, a) { const q = Math.sin(t * 8) * 3; p.wl = [-9, -66 + q]; p.wr = [9, -66 + q]; o.hr = Math.sin(t * 4) * .13; if (t < 2.6 && tickOf(a, Math.floor(t * 4))) { spawn({k: 'heart', x: p.x + rnd(-18, 18), y: p.y, z: 98, vx: rnd(-20, 20), vz: rnd(44, 66), life: 1.9, r: rnd(.8, 1.4)}); C.SND.bell(C.SND.N[['E5', 'G5', 'A5', 'C6'][a.n % 4]], 0, 1.2, .008); } }},
    tens: {d: 3, f(p, t, o, a) { const c = t % 1, up = c > .35; p.wl = up ? [-46, -126] : [-20, -44]; p.wr = up ? [46, -126] : [20, -44]; o.sy = up ? 1 : .94; o.z = up ? hump((c - .35) / .5) * 12 : 0; if (up && tickOf(a, Math.floor(t))) { starBurst(p, 12, 124, 130, 190); C.SND.arp(['E6', 'G6'], .06, .009); } }},
    snowball: {d: 2.6, f(p, t, o, a) {
      const sm = S.snowman, dir = sm.x < p.x ? -1 : 1, key = dir < 0 ? 'wl' : 'wr'; p[dir < 0 ? 'wr' : 'wl'] = [-dir * 34, -42];
      if (t < .5) { p[key] = [dir * 34, -20]; o.sy = .88; } else if (t < .95) { p[key] = [-dir * 4, -138]; o.rot = -dir * .12; } else { p[key] = [dir * 66, -88]; o.rot = dir * .1 * hump((t - .95) / .6); }
      if (once(a, 'a', t > 1)) { const x = p.x + dir * 40, d = clamp(Math.hypot(sm.x - p.x, sm.y - p.y) / 620, .45, .9); C.SND.whoosh(true, .35, .014); spawn({k: 'ball', x, y: p.y, z: 110, vx: (sm.x - x) / d, vy: (sm.y + 2 - p.y) / d, vz: 130 * d, g: 260, life: d, r: 8, end: b => { puff(b.x, b.y, 16, 100); sm.hit = T; C.SND.pop(.04); C.SND.paper(.02, .12); }}); }
    }},
    angel: {d: 4.4, f(p, t, o, a) {
      const f = clamp(t / .5, 0, 1), k = f * f * (1 - out(clamp((t - 3.9) / .4, 0, 1))), on = t > .6 && t < 3.9, q = on ? (1 - Math.cos((t - .6) * 6)) / 2 : 0; o.lie = 1 - k * .46; o.lieY = k * 10;
      p.wl = [-60, -52 - q * 66]; p.wr = [60, -52 - q * 66]; o.leg = k * (3 + q * 11); if (t > .5) S.angel = {x: p.x, y: p.y, s: dep(p.y), t: T};
      if (once(a, 'a', t > .45)) { puff(p.x, p.y - 8, 20, 20); C.SND.pop(.024); } if (on && tickOf(a, Math.floor(t * 1.9))) C.SND.paper(.01, .2);
    }},
  };
  function roles(Y) { // кому какая шалость: победитель в своей цифре, каждому одна
    const left = new Set(Y.users.map((_, i) => i)), R = {}, early = u => { const h = u.s.hoursOfDay || [], a = h.reduce((x, y) => x + y, 0); return a ? (h[5] + h[6] + h[7] + h[8]) / a : 0; };
    const RULES = [
      ['sleep', u => u.s.hours, () => 'больше всех часов за год'], ['shake', u => u.x?.biasN >= 15 ? -u.x.bias : u.s.avg ? -u.s.avg / 100 - 50 : -99, () => 'самые строгие оценки'], ['spin', u => u.s.busiest?.episodes || 0, u => `${u.s.busiest?.episodes || 0} серий за один день`], ['sport', early, () => 'серии с шести утра по Москве'],
      ['hearts', u => u.x?.biasN >= 15 ? u.x.bias : -99, u => Y.users.every(o => !(o.x?.biasN >= 15) || o.x.bias <= u.x?.bias) ? 'самые добрые оценки' : Y.users.every(o => (o.s.avg || 0) <= u.s.avg) ? 'самый высокий средний балл' : 'не жалеет высоких оценок'], ['tens', u => u.s.dist?.[10] || 0, u => `десяток за год: ${u.s.dist?.[10] || 0}`], ['snowball', u => u.s.allTimeRates || 0, () => 'самый длинный список аниме'], ['angel', u => -u.s.dropped, u => u.s.dropped ? 'снежный ангел' : 'ничего не бросает на полпути'],
    ];
    for (const [k, f, why] of RULES) { if (!left.size) break; const w = [...left].sort((a, b) => f(Y.users[b]) - f(Y.users[a]))[0]; left.delete(w); R[w] = {k, why: why(Y.users[w])}; }
    for (const i of left) R[i] = {k: 'angel', why: 'снежный ангел'};
    return R;
  }
  function play(p, say = true) { // выбегает из хоровода вперёд, шалит и возвращается на своё место
    if (S.stage || !S.free || S.group || p.mode !== 'dance' || p.far) return false; const r = S.roles[p.i], side = p.x < 0 ? -1 : 1, spot = [r.k === 'sleep' ? -V.RX * .42 : clamp(p.x, -V.RX * .36, V.RX * .36), V.RY + 40], home = p.goal;
    p.pend = {k: r.k, d: ACTS[r.k].d, home, spot}; p.run = 300; S.stage = spot; p.goal = via(p, spot);
    if (say) { p.lab = {t: T, d: 99, a: p.u.nick, b: r.why, low: !V.tall, dx: r.k === 'sleep' && !V.tall ? 50 : 0}; C.SND.tick(.012); } return true;
  }
  const via = (p, spot) => { const side = p.x < 0 ? -1 : 1; let round = p.y > 24; return () => { if (!round && p.y > 24) round = true; return round ? spot : [side * (V.RX + 12), 34]; }; }; // из-за ёлки — обходя её сбоку
  function stage(p) { // дошёл — начал, закончил — домой
    if (p.pend && !p.act && Math.hypot(p.x - p.pend.spot[0], p.y - p.pend.spot[1]) < 3) { p.act = {k: p.pend.k, t: T, d: p.pend.d, sp: p.pend.sp || 1}; if (p.lab) p.lab.d = T - p.lab.t + p.act.d + .5; }
    if (p.pend && p.act && T - p.act.t > p.act.d) { const done = p.pend.done; p.goal = p.pend.home; p.act = p.pend = S.stage = null; if (done) { if (p.lab) p.lab.d = T - p.lab.t + .3; done(); } } // на бис подпись уходит сразу, чтобы не лечь на следующую
  }

  /* ================= тройка ================= */
  const SEATS = [[-92, 40], [-54, 41], [-16, 41], [22, 41], [-75, 21], [-37, 21], [1, 21], [39, 21]], SSEAT = [76, 30];
  function drawTroika(t, g) {
    const s = V.k * dep(t.y), on = Math.min(1, t.v / 260), idle = 1 - on, X = V.cx + t.x * V.k, Yy = V.cy + t.y * V.k; if (t.gone) return;
    const horse = (n, dx, dy, off) => {
      const f = t.ph + off, rear = t.rear && n === 0 ? hump((T - t.rear) / .9) * .2 : 0;
      shadow(g, t.x + (dx + 4) * dep(t.y), t.y + dy, 98);
      g.save(); g.translate(X + dx * s, Yy + dy * V.k - Math.abs(Math.sin(f)) * 9 * on * s); g.scale(s, s); g.translate(-50, -70); g.rotate(Math.sin(f) * .05 * on + Math.sin(T * .9 + n * 2) * .012 * idle - rear); g.translate(50, 70);
      const leg = (x, y, a, far, fore) => { // бедро и голень: шаг — маятник, голень поджимается на выносе
        const q = -Math.sin(a) * .62 * on - (fore ? rear * 3.4 : 0), b = Math.max(0, Math.cos(a)) * 1.05 * on + (fore ? rear * 6 : 0);
        g.save(); g.translate(x, y); g.rotate(q); put(g, art[`h${n}up${far ? 'F' : ''}`]); g.translate(0, LEG); g.rotate(b); put(g, art[`h${n}lo${far ? 'F' : ''}`]); g.restore();
      };
      leg(-44, -76, f + 2.6, 1); leg(44, -76, f + .7, 1, 1); at(g, art[`h${n}tail`], -68, -96, Math.sin(T * 1.7 + n) * .08 * idle + on * (.55 + Math.sin(f) * .12)); put(g, art[`h${n}body`]); leg(-54, -76, f + 3.3, 0); leg(34, -74, f, 0, 1);
      if (n === 0) { put(g, art.duga); at(g, art.bell, 44, -219, Math.sin(t.ph * 1.5) * .4 * on + Math.sin(T * 2) * .03); }
      g.restore();
    };
    horse(1, 248, -24, 1.1);
    g.lineCap = 'round'; for (const [c, w] of [['#4a2f1e', 6], ['#a97c53', 2.6]]) { g.strokeStyle = c; g.lineWidth = w * s; g.beginPath(); g.moveTo(X + 92 * s, Yy - 44 * s); g.quadraticCurveTo(X + 200 * s, Yy - 78 * s, X + 318 * s, Yy - 94 * s); g.stroke(); }
    horse(0, 258, 0, 0); horse(2, 236, 22, 2.1); shadow(g, t.x, t.y + 3, 150);
    const rock = Math.sin(t.ph * .5) * .012 * on; g.save(); g.translate(X, Yy); g.scale(s, s); g.rotate(rock); put(g, art.slBack); if (t.sack) at(g, art.sack, -108, -62, -.12, .78); g.restore();
    const sits = friends.filter(p => p.mode === 'ride').sort((a, b) => SEATS[b.i % 8][1] - SEATS[a.i % 8][1]), san = S.santa.mode === 'ride'; if (san) sits.push(S.santa);
    for (const p of sits) {
      const st = p === S.santa ? SSEAT : SEATS[p.i % 8], wv = on > .4 && p !== S.santa; p.x = t.x + st[0] * dep(t.y); p.y = t.y; p.z = (st[1] + Math.abs(Math.sin(t.ph + p.i * 1.1)) * 5 * on) * dep(t.y); p.s = .74; p.rot = Math.sin(t.ph * .5 + p.i) * .06 * on;
      const q = Math.sin(T * 8 + p.i) * 11; p.wl = p === S.santa ? [-20, -86] : wv && p.i % 3 === 0 ? [-36 + q, -124] : [-30, -52]; p.wr = p === S.santa ? [60, -92] : wv && p.i % 3 === 1 ? [36 + q, -124] : [30, -52]; reach(p, .2); drawPerson(p, g);
    }
    g.save(); g.translate(X, Yy); g.scale(s, s); put(g, art.slRun); g.rotate(rock); put(g, art.slSide); g.restore();
    const hx = san ? 122 : 104, hy = san ? -100 : -84; g.strokeStyle = '#7d1216'; g.lineWidth = 2 * s; // вожжи
    for (const [dx, dy] of [[339, -166], [349, -142], [327, -120]]) { g.beginPath(); g.moveTo(X + hx * s, Yy + hy * s); g.quadraticCurveTo(X + (hx + dx) / 2 * s, Yy + (-86 - 10 * on) * s, X + dx * s, Yy + dy * s); g.stroke(); }
  }
  function stepTroika(t, dt) {
    const x = t.x; if (t.go) { const u = clamp((T - t.go.t) / t.go.d, 0, 1); t.x = lerp(t.go.a, t.go.b, t.go.e(u)); if (u >= 1) { t.go = null; t.gone = t.leave; } }
    t.v = lerp(t.v, dt ? Math.abs(t.x - x) / dt : 0, .25); t.ph += Math.min(t.v, 620) * dt / 46; if (t.gone) return;
    if (t.x !== x) { const d = dep(t.y); rut(x - 112 * d, t.x - 112 * d, t.y + 3); rut(x - 112 * d, t.x - 112 * d, t.y + 10); if (Math.random() < Math.abs(t.x - x) / 16) mark(t.x + rnd(150, 330) * d, t.y + rnd(-24, 24), 5, 2.3, .4); }
    if (t.v > 40) {
      if (Math.random() < t.v / 500) for (const [dx, dy] of [[-126, 4], [rnd(170, 320), rnd(-16, 24)]]) spawn({k: 's', x: t.x + dx, y: t.y + dy, z: 2, vx: -t.v * rnd(.1, .35), vz: rnd(40, 130), g: 230, life: rnd(.4, .8), r: rnd(2, 5)});
      if (T > (t.nj || 0)) { t.nj = T + .34; C.SND.jingle(0, .0038 * Math.min(1, t.v / 400), 3); [0, .09, .17].forEach(a => C.SND.pop(.006, a)); }
    } else if (T > (t.ns || 3)) { t.ns = T + rnd(3, 6); for (let i = 0; i < 5; i++) spawn({k: 's', x: t.x + 366 * dep(t.y) + rnd(0, 8), y: t.y, z: 136 * dep(t.y), vx: rnd(14, 40), vz: rnd(-6, 12), life: 1.2, r: rnd(3, 7)}); } // пар из ноздрей
  }

  /* ================= коза ================= */
  function drawKid(p, g) {
    if (p.hid) return; const s = V.k * dep(p.y) * 1.12, f = p.ph, on = p.mv, K = A.KID;
    g.save(); g.translate(V.cx + p.x * V.k, V.cy + (p.y - p.z) * V.k); g.scale(s * p.dir, s); g.rotate(-Math.sin(f) * .16 * on); g.scale(1 - p.sq * .5, 1 + p.sq);
    const leg = (q, a, far) => at(g, far ? art.k_legF : art.k_leg, q[0], q[1], Math.sin(f + a) * .75 * on);
    leg(K.far[0], .5, 1); leg(K.far[1], 3, 1); at(g, art.k_tail, ...K.tail, Math.sin(T * 9) * .16 * (Math.sin(T * .9) > .2 ? 1 : .1)); leg(K.hips[0], 0); leg(K.hips[1], 2.5); put(g, art.k_body);
    g.translate(...K.neck); g.rotate(Math.sin(f + 1) * .1 * on + Math.sin(T * 1.3) * .04); g.translate(-K.neck[0], -K.neck[1]); put(g, art.k_head); g.restore();
  }
  function stepKid(p, dt) {
    if (p.hid) return; const [tx, ty] = p.goal ? p.goal() : [p.x, p.y], dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy * 1.5), max = (p.run || 190) * dt, m = d > max ? max / d : 1; p.x += dx * m; p.y += dy * m;
    if (Math.abs(dx * m) > .15) p.dir = dx > 0 ? 1 : -1; p.mv = lerp(p.mv, dt ? Math.min(1, d * m / dt / 50) : 0, .2); if (p.mv > .05) p.ph += dt * 10.47; p.z = Math.abs(Math.sin(p.ph / 2 + .6)) * 20 * p.mv; p.sq = 0;
    const fn = Math.floor(p.ph / Math.PI); if (fn !== p.fn) { p.fn = fn; if (p.mv > .4) mark(p.x - p.dir * 8, p.y + 1, 3.6, 1.8, .4); }
    if (p.hop && T - p.hop < .55) { const u = (T - p.hop) / .55; p.z += hump(u) * 54; p.sq = u > .9 ? -.12 : .06; }
    if (p.mv > .5 && Math.random() < .25) spawn({k: 'glow', x: p.x - p.dir * 20, y: p.y, z: rnd(6, 46), vz: 12, life: .8, r: rnd(.8, 2)});
  }

  /* ================= остальные жители ================= */
  const mover = o => ({s: 1, x: 0, y: 0, z: 0, sq: 0, ph: 0, r: 34, h: 80, step: null, ...o});
  function hopTo(p, dt, speed, high, beat) { // передвижение прыжками
    const [tx, ty] = p.goal ? p.goal() : [p.x, p.y], dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy * 1.5), u0 = p.ph % 1; p.moving = d > 2; if (!p.moving && u0 < .12) { p.z = 0; p.ph = 0; return; }
    const n0 = Math.floor(p.ph); p.ph += dt / beat; const u = p.ph % 1, air = u > .12 && u < .88, v = air ? speed * dt * 1.32 : 0, m = d > v ? v / d : 1; if (p.moving) { p.x += dx * m; p.y += dy * m; }
    p.z = air ? hump((u - .12) / .76) * high : 0; p.sq = air ? .05 : -.14; if (Math.floor(p.ph) !== n0) { puff(p.x, p.y, 3); mark(p.x, p.y + 2, p.r * .62, p.r * .2, .34); if (p.thud) C.SND.pop(p.thud); if (!p.moving) p.ph = 0; }
  }
  const sprite = (g, p, f) => { const s = V.k * dep(p.y) * p.s; g.save(); g.translate(V.cx + p.x * V.k, V.cy + (p.y - p.z) * V.k); g.scale(s, s * (1 + p.sq)); f(); g.restore(); };
  const spotAt = (g, a, x, y, s) => { g.save(); g.translate(V.cx + x * V.k, V.cy + y * V.k); g.scale(V.k * s, V.k * s); put(g, a); g.restore(); };
  function drawSnowman(p, g) {
    const h = p.hit ? T - p.hit : 9, j = h < .8 ? hump(h / .8) : 0, wob = h < 1 ? Math.sin(h * 16) * .09 * (1 - h) : 0, wv = p.wave && T - p.wave < 1.6 ? Math.sin((T - p.wave) * 13) * .3 - .12 : 0; shadow(g, p.x + 8, p.y + 2, 56);
    sprite(g, p, () => { g.rotate(wob + (p.moving ? Math.sin(p.ph * TAU) * .04 : S.beat ? Math.sin(T / .6 * Math.PI) * .03 : 0)); put(g, art.snowman); g.save(); g.translate(18, -70); g.rotate(wv); g.translate(-18, 70); put(g, art.smArm); g.restore(); at(g, art.smHat, j * 8, -j * 34, j * .5); });
  }
  function drawHare(p, g) { shadow(g, p.x, p.y + 2, 24); sprite(g, p, () => { g.translate(0, -15); g.scale(1.15, 1.15); put(g, art.hare); }); }
  function drawCat(p, g) { if (p.hid) return; if (!p.on) shadow(g, p.x, p.y + 1, 24); sprite(g, p, () => { g.scale(.86, .86); g.save(); g.translate(14, -5); g.rotate(Math.sin(T * 2.1) * .16); g.translate(-14, 5); put(g, art.catTail); g.restore(); put(g, art.cat); }); }
  const drawSled = (p, g) => sprite(g, p, () => { g.scale(1.05, 1.05); put(g, art.sled); });
  function drawMouse(p, g) {
    if (p.up > .02) { const s = V.k * dep(p.y) * 1.05, X = V.cx + p.x * V.k, Yy = V.cy + p.y * V.k; g.save(); g.beginPath(); g.rect(X - 40 * s, Yy - 70 * s, 80 * s, 70 * s); g.clip(); g.translate(X, Yy + (-42 + (1 - p.up) * 46) * s); g.scale(s, s); at(g, art.mouse, -24, 0); g.restore(); }
    spotAt(g, art.mound, p.x, p.y, 1);
  }
  function drawBird(p, g) { if (p.hid) return; const s = V.k * p.s; g.save(); g.translate(V.cx + p.x * V.k, V.cy + (p.y - p.z) * V.k); g.scale(s * p.dir, s); if (p.fl) { g.translate(0, -16); g.rotate(p.vr || 0); put(g, Math.floor(T * 15) % 2 ? art.birdU : art.birdD); } else { const b = p.bob && T - p.bob < .5 ? hump((T - p.bob) / .5) : 0; g.translate(0, -b * 7); put(g, art.bird); } g.restore(); }
  const flyTo = (p, c, d = 2.2) => { const [x, z] = c(); p.fl = {t: T, d, a: [p.x, p.z], b: [(p.x + x) / 2, Math.max(p.z, z) + 120], c}; p.hid = false; };
  function stepBird(p) {
    if (!p.fl) { if (!p.hid && T > (p.nx || 0)) { p.nx = T + rnd(1.2, 4); if (Math.random() < .4) p.dir *= -1; else p.bob = T; } return; }
    const f = p.fl, u = clamp((T - f.t) / f.d, 0, 1), q = 1 - u, c = f.c(), ox = p.x, oz = p.z; p.x = q * q * f.a[0] + 2 * q * u * f.b[0] + u * u * c[0]; p.z = q * q * f.a[1] + 2 * q * u * f.b[1] + u * u * c[1]; p.y = c[2]; if (p.x !== ox) p.dir = p.x > ox ? 1 : -1; p.vr = clamp(-(p.z - oz) * .05, -.4, .4); if (u >= 1) { p.fl = null; p.bob = T; }
  }

  /* ================= ёлка и небо ================= */
  function drawTree(g) {
    const sh = S.shake ? T - S.shake : 9, lit = S.lit ? T - S.lit : -1, k = clamp(lit / 1.7, 0, 1), tr = !S.lit && S.try, tu = tr ? T - tr.t : 0;
    g.save(); g.translate(V.cx, V.cy); g.scale(V.k, V.k); if (sh < .9) g.rotate(Math.sin(sh * 22) * .014 * (1 - sh / .9)); put(g, art.tree); put(g, art.l0);
    if (tr && tu < tr.d) { // осечка: огни ползут снизу, мигают и гаснут
      const yt = lerp(10, -500, out(clamp(tu / (tr.d * .55), 0, 1)) * tr.h), a = tu < tr.d * .55 ? 1 : (Math.sin(tu * 47) > -.2 ? 1 : .15) * clamp((tr.d - tu) / (tr.d * .4), 0, 1);
      g.save(); g.beginPath(); g.rect(-230, yt, 460, 800); g.clip(); g.globalAlpha = a; put(g, art.l1); g.globalCompositeOperation = 'lighter'; for (const b of art.bulbs) if (b.y > yt) { g.globalAlpha = a * .8; g.drawImage(art.spots[b.c], b.x - 17, b.y - 17, 34, 34); } g.restore();
    }
    if (k > 0) { // огни бегут от звезды вниз
      const yt = lerp(-440, 30, k); g.save(); g.beginPath(); g.rect(-230, -560, 460, yt + 560); g.clip(); put(g, art.l1); g.globalCompositeOperation = 'lighter';
      for (const b of art.bulbs) if (b.y < yt) { g.globalAlpha = (.62 + .3 * Math.cos((T - b.d) / b.T * TAU)) * .9; g.drawImage(art.spots[b.c], b.x - 17, b.y - 17, 34, 34); }
      g.restore();
      { // звезда: сияние и лучи — она загорается первой
        const p = Math.min(1, lit / .45), q = 130 * (1 + Math.sin(T * 2) * .06); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .85 * p; g.drawImage(art.red, -q, STAR.y - q, q * 2, q * 2); g.translate(0, STAR.y); g.rotate(T * .12); g.strokeStyle = '#ffe6bb'; g.lineCap = 'round'; g.lineWidth = 2.4; g.globalAlpha = .26 * p;
        for (let i = 0; i < 12; i++) { const l = i % 2 ? 58 : 100, c = Math.cos(i * TAU / 12), n = Math.sin(i * TAU / 12); g.beginPath(); g.moveTo(c * 30, n * 30); g.lineTo(c * l, n * l); g.stroke(); }
      }
    }
    g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function celestial(g) { // луна и созвездие
    const q = g.globalAlpha, pic = (p, [x, y, s], a = 1) => { g.save(); g.globalAlpha = a * q; g.translate(V.cx + x * V.k, V.cy + y * V.k); g.scale(s * V.k, s * V.k); put(g, p); g.restore(); };
    pic(S.wink && T - S.wink < .5 ? art.moonW : art.moon, V.moon); if (S.sky > 0) pic(art.stars, V.sky, S.sky);
  }
  function drawSky(g) {
    celestial(g);
    // гирлянды от звезды к лесу
    const ex = Math.min(V.hw + 20, 640), on = S.lit ? clamp((T - S.lit - 1.2) * 1.6, 0, 1) : 0, n = V.tall ? 9 : 17, cs = Object.keys(art.spots), y0 = STAR.y + 34, y1 = STAR.y + (V.tall ? 92 : 70), cy = y1 + (V.tall ? 70 : 116);
    for (const d of [-1, 1]) {
      const x1 = d * ex, cx = x1 * .5; g.strokeStyle = '#0b1534'; g.lineWidth = 1.6 * V.k; g.beginPath(); g.moveTo(V.cx, V.cy + y0 * V.k); g.quadraticCurveTo(V.cx + cx * V.k, V.cy + cy * V.k, V.cx + x1 * V.k, V.cy + y1 * V.k); g.stroke();
      for (let i = 1; i < n; i++) {
        const t = i / n, q = 1 - t, px = V.cx + (2 * q * t * cx + t * t * x1) * V.k, py = V.cy + (q * q * y0 + 2 * q * t * cy + t * t * y1 + 5) * V.k, c = cs[(i + (d > 0 ? 2 : 0)) % cs.length], r = 4.4 * V.k; g.drawImage(art.dots[on ? c : '#39415c'], px - r * .8, py - r * 1.15, r * 1.6, r * 2.3);
        if (on) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = on * (.55 + .35 * Math.sin(T * 2 + i * 1.7)); g.drawImage(art.spots[c], px - r * 4, py - r * 4, r * 8, r * 8); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      }
    }
  }
  function drawAngel(g) { // след снежного ангела тает
    const q = S.angel, a = q ? clamp((14 - (T - q.t)) / 3, 0, 1) : 0; if (!a) return;
    g.save(); g.globalAlpha = .5 * a; g.translate(V.cx + q.x * V.k, V.cy + (q.y + 4) * V.k); g.scale(V.k * q.s, V.k * q.s * .54); g.fillStyle = '#8fa5da';
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 14, -78); g.quadraticCurveTo(d * 78, -138, d * 80, -52); g.quadraticCurveTo(d * 46, -40, d * 18, -50); g.fill(); g.beginPath(); g.moveTo(0, -50); g.quadraticCurveTo(d * 30, -20, d * 46, 8); g.quadraticCurveTo(d * 16, 18, 0, 8); g.fill(); }
    g.beginPath(); g.ellipse(0, -100, 30, 30, 0, 0, TAU); g.fill(); g.restore();
  }
  function label(g, p) {
    const l = p.lab; if (!l) return; const u = T - l.t; if (u > l.d) { p.lab = null; return; } const s = V.k * dep(p.y), fs = clamp(21 * V.k, 18, 26), f1 = `${fs}px Lobster, cursive`, f2 = `800 ${clamp(fs * .58, 12.5, 14)}px Manrope, sans-serif`, e = out(clamp(u / .3, 0, 1)), Yy = l.low ? Math.min(V.cy + p.y * V.k + 36 * s, CV[1] + V.H / 2 / CV[2] - 30) + (1 - e) * 10 : V.cy + (p.y - p.z) * V.k - (l.h || 166) * s - (l.b ? 14 : 0) + (1 - e) * 10;
    const txt = (f, t, y, lw, c) => { g.font = f; g.lineWidth = lw; g.strokeText(t, X, y); g.fillStyle = c; g.fillText(t, X, y); };
    g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = '#070c28d0'; g.font = f1; let w = g.measureText(l.a).width / 2; if (l.b) { g.font = f2; w = Math.max(w, g.measureText(l.b).width / 2); } const hv = V.W / 2 / CV[2], X = clamp(V.cx + (p.x + (l.dx || 0)) * V.k, CV[0] - hv + w + 10, Math.max(CV[0] - hv + w + 10, CV[0] + hv - w - 10));
    g.globalAlpha = e * clamp((l.d - u) / .4, 0, 1); txt(f1, l.a, Yy, 5, '#fff3cf'); if (l.b) txt(f2, l.b, Yy + 17, 4, '#fff'); g.globalAlpha = 1;
  }
  /* титульная карточка героя: крупное имя в свободной половине кадра (на телефоне — внизу).
     Текст и подложка готовятся заранее картинками: крупный текст с обводкой, нарисованный впервые прямо в кадре, даёт заминку */
  function cardPic(a, b) {
    const W = V.W, low = V.tall, fs = clamp(W * (low ? .085 : .05), 30, 76), f2 = clamp(fs * .34, 14, 24), m = canvas(1, 1).getContext('2d'); m.font = `${fs}px Lobster, cursive`; const wa = m.measureText(a).width, k = Math.min(1, W * (low ? .9 : .42) / wa); m.font = `800 ${f2}px Manrope, sans-serif`;
    const w = Math.max(wa * k, m.measureText(b).width) + fs, h = fs * 1.5 + f2 * 2.4, c = canvas(w * DPR, h * DPR), g = c.getContext('2d'); g.scale(DPR, DPR); g.translate(w / 2, fs * 1.1); g.textAlign = 'center'; g.lineJoin = 'round';
    g.save(); g.scale(k, k); g.font = `${fs}px Lobster, cursive`; g.lineWidth = fs * .14; g.strokeStyle = '#7d0f12'; g.strokeText(a, 0, 0); g.fillStyle = '#fff3cf'; g.fillText(a, 0, 0); g.restore();
    g.font = `800 ${f2}px Manrope, sans-serif`; g.lineWidth = 4; g.strokeStyle = '#070c28d8'; g.strokeText(b, 0, f2 * 2.1); g.fillStyle = '#fff'; g.fillText(b, 0, f2 * 2.1); return {c, w, h};
  }
  function card(g) {
    const c = S.card; if (!c) return; const u = T - c.t; if (u > c.d) { S.card = null; return; }
    const e = out(clamp(u / .3, 0, 1)), W = V.W, H = V.H, low = !c.side, x = low ? W / 2 : W * (c.side > 0 ? .75 : .25), y = low ? H * .82 : H * .5, p = c.pic; g.save(); g.globalAlpha = e * clamp((c.d - u) / .25, 0, 1);
    const top = low && !V.tall, yy = top ? H * .24 : y; // у снежка камера шире и герой внизу кадра — карточка сверху
    g.save(); if (!low) { if (c.side > 0) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(art.bandH, 0, 2, 64, 4, 0, 0, W / 2, H); } else { if (top) { g.translate(0, H * .46); g.scale(1, -1); } g.drawImage(art.band, 2, 0, 4, 64, 0, top ? 0 : H * .6, W, top ? H * .46 : H * .4); } g.restore(); // тёмная подложка от края кадра к середине
    g.drawImage(p.c, x - p.w / 2 + (low ? 0 : c.side * (1 - e) * 50), yy - p.h / 2 + (low ? (top ? -1 : 1) * (1 - e) * 26 : 0), p.w, p.h); g.restore();
  }
  function words(g) { // «Раз! Два! Три!» — как на заставке
    const w = S.word; if (!w) return; const u = (T - w.t) / w.d; if (u > 1) { S.word = null; return; }
    const s = u < .16 ? lerp(.5, 1.08, u / .16) : 1 + (1 - Math.min(1, (u - .16) / .1)) * .08; g.save(); g.globalAlpha = clamp(u / .1, 0, 1) * clamp((1 - u) / .25, 0, 1); g.translate(V.W / 2, S.group ? Math.max(70, V.H * .17) : clamp(toScreen(0, -190)[1], 90, V.H * .6)); g.scale(s, s); // над головами, куда бы ни смотрела камера
    g.font = `${clamp(V.W * .11, 46, 104)}px Lobster, cursive`; g.textAlign = 'center'; g.lineJoin = 'round'; { const fs = clamp(V.W * .11, 46, 104), hw = g.measureText(w.a).width / 2 + fs * .9, a = g.globalAlpha; g.globalAlpha = a * .9; g.drawImage(art.dusk, -hw, -fs * 1.25, hw * 2, fs * 1.9); g.globalAlpha = a; } g.lineWidth = 12; g.strokeStyle = '#7d0f12'; g.strokeText(w.a, 0, 0); g.fillStyle = '#fff3cf'; g.fillText(w.a, 0, 0); g.restore();
  }

  /* ================= кадр ================= */
  function step(dt) {
    while (cues.length && cues[0][0] <= T) cues.shift()[1]();
    ring(dt); for (const p of [...actors]) if (p.step) p.step(p, dt); hands(); stepParts(dt);
    S.dark = lerp(S.dark, S.lit ? 0 : .94, 1 - Math.exp(-dt * (S.lit ? 2.6 : 1.2))); S.glow = S.lit ? clamp((T - S.lit) / 1.6, 0, 1) : 0; stepCam(dt);
    if (T > (S.nsnow || 0)) { S.nsnow = T + 1.5; snowIn(); } const star = friends.find(p => p.act); if (star) S.dimP = star; S.dim = lerp(S.dim || 0, star ? (star.act.k === 'snowball' ? .45 : 1) : 0, 1 - Math.exp(-dt * 4));
  }
  /* в темноте задник и ближние ели рисуются на том же холсте: тогда ночь можно наложить умножением на всё сразу — снег синеет, а тёмное не выцветает.
     Горит ёлка — холст снова прозрачный, под ним неподвижный задник */
  function paint(g, night = S.dark > .012) {
    if (night) g.drawImage(bg, 0, 0, V.W, V.H);
    drawSky(g); drawParts(g, 'fw'); if (S.lit) {
      g.globalAlpha = clamp((T - S.lit) / 2, 0, 1) * .62; g.drawImage(art.warm, V.cx - 420 * V.k, V.cy - 130 * V.k, 840 * V.k, 290 * V.k);
      const cs = Object.keys(art.tint), R = V.RX / 240; // цветные отсветы гирлянды на снегу, дышат вместе с огнями
      for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * Math.PI, r = (200 + i % 3 * 42) * R, x = Math.cos(a) * r, y = 16 + Math.sin(a) * r * .4; g.globalAlpha = S.glow * (.3 + .14 * Math.sin(T * 1.6 + i * 2.4)); g.drawImage(art.tint[cs[i * 2 % cs.length]], V.cx + (x - 92) * V.k, V.cy + (y - 30) * V.k, 184 * V.k, 60 * V.k); }
      g.globalAlpha = 1;
    } drawAngel(g); if (night && g === ctx) g.drawImage(trace, 0, 0, V.W, V.H); casts(g); // при огнях следы лежат отдельным слоем под холстом, ночью рисуем их сюда
    for (const p of actors) if ((p.person && p.mode !== 'ride') || (p.kind === 'kid' && !p.hid)) shadow(g, p.x, p.y, 36 * p.s * dep(p.y), 1 - (p.z + (p.o?.z || 0)) / 260);
    for (const p of actors.filter(p => p.draw && !(p.person && p.mode === 'ride') && !(S.group && g !== ctx && (p.kind === 'troika' || p.kind === 'staff'))).sort((a, b) => a.y - b.y)) p.draw(p, g);
    drawParts(g, '');
    if (S.dim > .02 && g === ctx) { // луч на того, кто шалит: вокруг темнеет
      const p = S.dimP, R = art.dimR; g.globalAlpha = S.dim; g.drawImage(art.dim, V.cx + p.x * V.k - R, V.cy + (p.y - 62) * V.k - R, R * 2, R * 2); g.globalAlpha = 1; // готовой картинкой: круговой градиент во весь кадр, созданный на ходу, давал заминку в 160 мс
    }
    if (!night) { drawParts(g, 'glow'); return; }
    g.drawImage(front, 0, 0, V.W, V.H); const n = g.createRadialGradient(V.cx, V.cy, 60 * V.k, V.cx, V.cy, Math.hypot(V.W, V.H) * .6); n.addColorStop(0, '#6f83d6'); n.addColorStop(1, '#1d2a72');
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = Math.min(1, S.dark); g.fillStyle = n; g.fillRect(0, 0, V.W, V.H); g.globalCompositeOperation = 'lighter';
    const halo = (x, y, r, a, c = art.white) => { g.globalAlpha = a * S.dark; g.drawImage(c, V.cx + (x - r) * V.k, V.cy + (y - r) * V.k, r * 2 * V.k, r * 2 * V.k); };
    halo(V.moon[0], V.moon[1], 190 * V.moon[2], .3); if (!S.kid.hid) { halo(S.kid.x, S.kid.y - S.kid.z - 40, 130, .34); } // светятся луна и коза
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = S.dark; celestial(g); if (!S.kid.hid) { g.globalAlpha = S.dark * .8; drawKid(S.kid, g); } g.globalAlpha = 1; drawParts(g, 'glow');
  }
  function render() {
    const night = S.dark > .012, lit = S.glow > 0; if (render.n !== night) { render.n = night; wrap.classList.toggle('night', night); } if (render.l !== lit) { render.l = lit; wrap.classList.toggle('lit', lit); }
    const [fx, fy, z] = CV = camNow(), ox = V.W / 2 - fx * z, oy = V.H / 2 - fy * z, css = z === 1 ? '' : `translate(${ox.toFixed(2)}px,${oy.toFixed(2)}px) scale(${z.toFixed(4)})`;
    if (css !== render.css) { render.css = css; for (const n of layers) n.style.transform = css; } // задник, сияние и ближние ели едут вместе с камерой
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, V.W, V.H); ctx.setTransform(DPR * z, 0, 0, DPR * z, DPR * ox, DPR * oy); paint(ctx); for (const p of actors) label(ctx, p);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); card(ctx); words(ctx);
  }
  /* ================= камера =================
     Сцена рисуется как раньше, во весь кадр; камера только увеличивает его часть. Цель задаёт S.cam: () => [x, y, приближение] в единицах мира */
  const wideY = () => (V.H / 2 - V.cy) / V.k, zc = z => V.tall ? 1 + (z - 1) * .55 : z; // на телефоне фигурки и так крупные — наезд мягче
  const shot = (f, t = .9) => { S.cam = f; S.camT = t; }, cut = f => { shot(f); stepCam(0, true); }; // cut — склейка: камера встаёт сразу
  function damp(c, k, to, t, dt) { const w = 2 / t, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = c[k] - to, q = (c['v' + k] + w * d) * dt; c['v' + k] = (c['v' + k] - w * q) * e; c[k] = to + (d + q) * e; }
  function stepCam(dt, snap) {
    if (C.FX.reduce) { Object.assign(CAM, {x: V.W / 2, y: V.H / 2, z: 1}); return; }
    const a = S.cam ? S.cam() : [0, wideY(), 1], z = Math.max(1, a[2] + (S.punch ? Math.sin(clamp((T - S.punch) / .45, 0, 1) * Math.PI) * .03 : 0)), hx = V.W / 2 / z, hy = V.H / 2 / z, x = clamp(V.cx + a[0] * V.k, hx, V.W - hx), y = clamp(V.cy + a[1] * V.k, hy, V.H - hy);
    if (snap) Object.assign(CAM, {x, y, z, vx: 0, vy: 0, vz: 0}); else { const t = S.camT || .9; damp(CAM, 'x', x, t, dt); damp(CAM, 'y', y, t, dt); damp(CAM, 'z', z, t, dt); }
  }
  function camNow() { // за край рисунка не выезжаем
    const z = Math.max(1, CAM.z), hx = V.W / 2 / z, hy = V.H / 2 / z, q = S.quake ? Math.max(0, 1 - (T - S.quake) / .45) : 0;
    return [clamp(CAM.x + Math.sin(T * 61) * 5 * q * V.k, hx, V.W - hx), clamp(CAM.y + Math.cos(T * 53) * 4 * q * V.k, hy, V.H - hy), z];
  }
  const toScreen = (x, y) => [(V.cx + x * V.k - CV[0]) * CV[2] + V.W / 2, (V.cy + y * V.k - CV[1]) * CV[2] + V.H / 2];
  function stageCam() { const k = friends.find(p => p.pend)?.pend.k, sm = S.snowman; return k === 'snowball' ? [(S.stage[0] + sm.x) / 2, S.stage[1] - (V.tall ? 110 : 84), zc(1.22)] : [S.stage[0] + (S.card?.off ?? (k === 'sleep' ? 50 : 0)), S.stage[1] - (V.tall ? 96 : S.card ? 78 : 62), zc(1.5)]; }
  function danceCam() { // хоровод: камера чуть ближе и медленно плавает; шалость — крупным планом
    if (S.stage && friends.some(p => p.pend)) return stageCam();
    return V.tall ? [0, wideY(), 1] : [Math.sin(T * .11) * 18, wideY() + 22 + Math.sin(T * .07) * 8, 1.075 + Math.sin(T * .09) * .02];
  }
  function frame(now) { if (!alive) return; raf = requestAnimationFrame(frame); const dt = clamp((now - last) / 1000 || 0, 0, .05); last = now; if (document.hidden) return; T += dt; step(dt); render(); }

  /* ================= хоровод ================= */
  const DANCE = [['l', 8.4], ['in', 4.8], ['r', 8.4], ['in', 4.8]], TURN = DANCE.reduce((a, b) => a + b[1], 0);
  function ring(dt) {
    const R = S.ring, busy = friends.some(p => p.pend); let w = 0, c = 1, up = 0;
    if (S.free && !S.group) {
      if (!busy) R.t += dt; let t = R.t % TURN, k = 0; while (t > DANCE[k][1]) t -= DANCE[k++][1]; const [ph, len] = DANCE[k];
      if (ph === 'in') { up = (1 - Math.cos(t / 2.4 * TAU)) / 2; c = 1 - up * .2; } else if (!busy) w = (ph === 'l' ? 1 : -1) * .46 * clamp(Math.min(t, (len - t) / .8), 0, 1);
      if (R.t > 13.2 && first && !S.shot) { S.shot = true; groupPhoto(); }
    }
    const q = r => 1 - Math.exp(-dt * r); R.w = lerp(R.w, w, q(5)); R.a += R.w * dt; R.c = lerp(R.c, c, q(8)); R.up = lerp(R.up, up, q(8));
  }
  const slot = n => () => { const R = S.ring, a = R.a + n / S.order.length * TAU; return [Math.cos(a) * V.RX * R.c, Math.sin(a) * V.RY * R.c]; };
  function hands() { // соседи берутся за руки, когда дотягиваются друг до друга и никто не отвлёкся; не дотягиваются — руки свободны
    const O = S.order, n = O.length, ok = p => p.mode === 'dance' && !p.pend && !p.far && !(T < p.cheer); for (const p of O) p.hold = 0; if (!S.free || S.group) return;
    for (let i = 0; i < n; i++) {
      const a = O[i], b = O[(i + 1) % n]; if (!ok(a) || !ok(b)) continue;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, h = 60 + S.ring.up * 52 + Math.abs(Math.sin(T / .6 * Math.PI)) * 4, aim = (p, o) => { const s = dep(p.y), d = o.x < p.x ? -1 : 1; return [d, d * Math.max(14, Math.abs(mx - p.x) / s), (my - p.y + p.z) / s - h]; };
      const far = (p, [d, hx, hy]) => { const [sx, sy, R] = shoulder(p); return Math.hypot(hx - d * sx, hy - sy) > R + 8; }, ta = aim(a, b), tb = aim(b, a); if (far(a, ta) || far(b, tb)) continue;
      a[ta[0] < 0 ? 'wl' : 'wr'] = [ta[1], ta[2]]; b[tb[0] < 0 ? 'wl' : 'wr'] = [tb[1], tb[2]]; a.hold |= ta[0] < 0 ? 1 : 2; b.hold |= tb[0] < 0 ? 1 : 2; // 1 — занята левая рука, 2 — правая
    }
  }

  /* ================= сценарий ================= */
  const cue = (t, f) => { cues.push([T + t, f]); cues.sort((a, b) => a[0] - b[0]); };
  // кто где стоит, когда не танцует
  const spots = () => V.tall
    ? {snow: [-V.hw + 108, V.RY + 112], sled: [-46, Math.max(V.RY + 178, V.dn - 76)], cat: [V.hw - 62, V.RY + 74], hare: [124, Math.max(V.RY + 146, V.dn - 100)], mouse: [-V.hw + 104, Math.min(V.RY + 226, V.dn - 46)], birds: [[-V.hw + 58, 138, V.RY + 113], [104, 0, Math.max(V.RY + 206, V.dn - 56)], [V.hw - 88, 0, V.RY + 122]], troika: V.RY + 46, stop: 36}
    : {snow: [-V.RX - 110, 46], sled: [Math.max(-V.hw + 90, -V.RX - 236), 104], cat: [-V.RX - 96, 136], hare: [-V.RX - 20, 176], mouse: [V.RX - 10, V.RY + 92], birds: [[-V.RX - 162, 134, 47], [-V.RX - 170, 0, 168], [V.RX + 40, 0, 140]], troika: !V.wide ? V.RY + 52 : V.hw - 440 < V.RX + 170 ? -64 : 16, stop: V.wide ? clamp(V.hw - 440, 300, V.RX + 240) : V.RX * .55}; // на широком экране тройка встаёт целиком в кадре; если рядом с кругом тесно — в глубине, за ним
  const staffAt = () => ({kind: 'staff', x: V.tall ? 84 : 92, y: 30, draw(p, g) { g.save(); g.translate(V.cx + p.x * V.k, V.cy + p.y * V.k); g.scale(V.k, V.k); g.rotate(.05); put(g, art.staff); g.restore(); spotAt(g, art.mound, p.x, p.y + 5, .4); }});
  const glide = (p, to, d, o = {}) => { const a = [p.x, p.y, p.z], t0 = T + (o.wait || 0); p.step = () => { const u = clamp((T - t0) / d, 0, 1), e = inout(u); p.x = lerp(a[0], to[0], e); p.y = lerp(a[1], to[1], e); p.z = lerp(a[2], 0, u) + (o.hops ? Math.abs(Math.sin(u * Math.PI * o.hops)) * 18 : 0); if (u >= 1) { p.step = null; p.z = 0; if (o.done) o.done(); } }; };
  function reset(show) {
    T = 0; cues = []; parts = []; const P = spots(), N = C.SND;
    S = {dark: 1, roles: roles(C.Y), ring: {a: Math.PI / 2 - Math.ceil(C.Y.users.length / 2) / (C.Y.users.length + 1) * TAU, w: 0, c: 1, up: 0, t: 0}, nextAct: 1e9, lit: 0, sky: .85, free: false};
    friends = C.Y.users.map((u, i) => person(i, u));
    const santa = S.santa = {...person(0, null), kind: 'santa', i: 8, col: ['#cf2a26', '#ef5147', '#5c0c12'], al: [-50, -64], ar: [52, -70], staff: false, h: 190, r: 44};
    S.order = [...friends]; S.order.splice(Math.ceil(friends.length / 2), 0, santa);
    const tr = S.troika = {kind: 'troika', x: -V.hw - 620, y: P.troika, v: 0, ph: 0, sack: true, step: stepTroika, draw: drawTroika}, far = -V.hw;
    const sm = S.snowman = mover({kind: 'snowman', x: far - 90, y: P.snow[1], h: 150, r: 44, thud: .02, step: (p, dt) => hopTo(p, dt, 210, 22, .46), draw: drawSnowman});
    const sled = S.sled = mover({kind: 'sled', x: far - 240, y: P.sled[1], h: 90, r: 60, draw: drawSled}), cat = S.cat = mover({kind: 'cat', x: P.cat[0], y: P.cat[1], h: 72, r: 24, hid: true, draw: drawCat});
    const hare = S.hare = mover({kind: 'hare', x: far - 110, y: P.hare[1], h: 56, r: 24, step: (p, dt) => hopTo(p, dt, 230, 30, .34), draw: drawHare});
    const mouse = S.mouse = mover({kind: 'mouse', x: P.mouse[0], y: P.mouse[1], up: 0, to: 0, h: 40, r: 24, step: (p, dt) => { p.up = lerp(p.up, p.to, 1 - Math.exp(-dt * 9)); }, draw: drawMouse});
    const birds = S.birds = P.birds.map((_, i) => mover({kind: 'bird', x: V.hw + 60, z: 420 - i * 40, y: 140, hid: true, dir: -1, s: .95, h: 34, r: 20, step: stepBird, draw: drawBird}));
    const kid = S.kid = {kind: 'kid', x: V.tall ? -96 : -118, y: V.RY + 46, z: 0, s: 1, sq: 0, dir: 1, ph: 0, mv: 0, hid: true, h: 92, r: 40, step: stepKid, draw: drawKid}; S.kidGoal = () => { if (S.stage) return [(S.stage[0] > 0 ? -1 : 1) * V.RX * .72, V.RY + 40]; const a = T * .5; return [Math.sin(a) * V.RX * (V.tall ? .56 : .84), V.RY + 46 + Math.cos(a * 2) * 5]; };
    actors = [...friends, santa, tr, sm, sled, cat, hare, mouse, ...birds, kid, {kind: 'fir', y: 0, draw: (_, g) => drawTree(g)}];
    S.cam = null; S.camT = .9; S.glow = 0; if (tg) { tg.setTransform(DPR, 0, 0, DPR, 0, 0); tg.clearRect(0, 0, V.W, V.H); tg.fillStyle = tg.strokeStyle = '#7f95d2'; tg.lineCap = 'round'; }
    if (!show) { // не в первый раз: все уже на поляне
      shot(danceCam, 1.1); S.glow = 1;
      santa.mode = 'dance'; S.order.forEach((p, n) => { p.mode = 'dance'; p.goal = slot(n); [p.x, p.y] = p.goal(); }); actors.push(staffAt()); tr.sack = false; tr.x = P.stop; tr.gone = !V.wide;
      [sm.x, sm.y] = P.snow; [sled.x, sled.y] = P.sled; cat.hid = false; [hare.x, hare.y] = P.hare; mouse.to = 1; birds.forEach((b, i) => { b.hid = false; [b.x, b.z, b.y] = P.birds[i]; }); kid.hid = false; kid.goal = S.kidGoal; S.lit = -3; S.beat = S.free = true; S.sky = .16; S.nextAct = 6; return;
    }
    // тройка
    S.pics = friends.map(p => cardPic(p.u.nick, S.roles[p.i].why)); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = .02; for (const q of [...S.pics.map(q => q.c), art.band, art.bandH]) ctx.drawImage(q, 0, 0, 8, 8); ctx.restore(); // показываем заранее крошечными, пока кадр ещё тёмный
    const IN = 3.4; S.cam = () => [V.moon[0], V.moon[1] + 26, zc(1.75)]; cue(.5, () => wrap.classList.add('ttl')); cue(1.2, () => { S.wink = T; N.bell(N.N.G5, 0, 2.4, .014); N.bell(N.N.E5, .3, 2.6, .014); }); cue(1.9, () => shot(null, 2.6)); cue(3.6, () => wrap.classList.remove('ttl')); // начинаем с луны: она подмигивает, камера отъезжает и открывает поляну
    tr.go = {t: T + 1 + IN, d: 4.2, a: tr.x, b: P.stop, e: t => 1 - (1 - t) ** 2.1}; N.jingle(IN - 1.6, .0014, 6); N.jingle(IN - .4, .002, 8);
    cue(.9 + IN, () => shot(() => [tr.x + 120, tr.y - 96, zc(1.42)], .9)); // сначала пустая поляна и бубенцы издалека; потом камера встречает тройку и едет с ней
    cue(5.1 + IN, () => { tr.rear = T; N.jingle(0, .008, 10); N.whoosh(false, .5, .014); puff(tr.x + 300, tr.y, 14); puff(tr.x - 110, tr.y, 14); });
    const landX = i => V.wide ? V.RX + 50 - i % 3 * 30 : tr.x - 132 + i % 4 * 26, landY = i => V.wide ? 74 - i % 4 * 18 : V.RY - 8;
    const GAP = 1.25, eps = n => `${n} ${['серия', 'серии', 'серий'][n % 100 > 10 && n % 100 < 20 ? 2 : n % 10 === 1 ? 0 : n % 10 >= 2 && n % 10 <= 4 ? 1 : 2]} за год`;
    cue(5.5 + IN, () => { S.fx = tr.x - 40; shot(() => [S.fx, (tr.y + landY(0)) / 2 - 80, zc(1.6)], .7); }); // высадка крупным планом: кадр слегка тянется за тем, кто прыгает
    friends.forEach((p, i) => cue(6.1 + IN + i * GAP, () => {
      p.j = {t: T, d: .72, x0: p.x, y0: p.y, z0: p.z, s0: p.s, x1: landX(i), y1: landY(i), h: 92, spin: i % 2 ? .5 : -.5, next: 'dance'}; p.mode = 'jump'; p.goal = slot(S.order.indexOf(p)); p.lab = {t: T, d: GAP + .1, a: p.u.nick, b: eps(p.u.s.episodes || 0), h: 164}; p.run = 330; S.fx = lerp(tr.x - 40, landX(i), .6);
      N.tine(N.N[['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'][i % 8]], 0, .016); N.paper(.01, .12);
    }));
    const t1 = 6.3 + IN + friends.length * GAP;
    cue(t1, () => { santa.j = {t: T, d: .7, x0: santa.x, y0: santa.y, z0: santa.z, s0: santa.s, x1: landX(0) - 10, y1: landY(0) + 14, h: 56, spin: 0, next: 'stand'}; santa.mode = 'jump'; santa.goal = slot(S.order.indexOf(santa)); santa.run = 260; tr.sack = false; S.fx = landX(0) - 10; });
    cue(t1 + .75, () => { santa.staff = true; N.tick(.012); puff(santa.x, santa.y, 12); });
    if (!V.wide) cue(t1 + 1.2, () => { tr.leave = true; tr.go = {t: T, d: 2.6, a: tr.x, b: V.hw + 500, e: t => t * t}; });
    // лесные гости: снеговик скачет сам, заяц везёт санки с мандаринами, на них кот
    const t2 = t1 + 1.3; cue(t2, () => { sm.goal = () => P.snow; shot(() => V.tall ? [0, wideY(), 1] : [-V.RX * .5, wideY() + 30, 1.1], 1.3); }); // лесные гости: общий план в их сторону
    cue(t2 + 1.2, () => {
      const x0 = sled.x, t0 = T; cat.hid = false; cat.on = true; const hops = hare.step; hare.step = p => { const x = p.x; p.x = sled.x + 122; p.y = sled.y + 4; p.ph += (p.x - x) / 62; p.z = Math.abs(Math.sin(p.ph * Math.PI)) * 24; p.sq = p.z > 4 ? .05 : -.12; }; N.jingle(.2, .003, 6);
      cat.step = p => { p.x = sled.x + 4; p.y = sled.y + .5; p.z = 72; };
      sled.step = p => { const u = clamp((T - t0) / 3, 0, 1), px = p.x; p.x = lerp(x0, P.sled[0], inout(u)); rut(px - 52, p.x - 52, p.y + 2, 2); rut(px - 52, p.x - 52, p.y + 9, 2); if (u < 1) return; p.step = null; hare.step = hops; hare.ph = 0; hare.goal = () => P.hare; cat.on = false; glide(cat, P.cat, .7, {hops: 1}); N.meow(); };
    });
    birds.forEach((b, i) => cue(t2 + 2.2 + i * .5, () => flyTo(b, () => P.birds[i], 2.6)));
    cue(t2 + 4, () => { mouse.to = 1; N.squeak(); });
    /* «Раз! Два! Три!» — и осечка: огни добегают до середины ёлки и гаснут. Дед Мороз стучит посохом ещё — без толку.
       Тогда с неба сходит коза из созвездия, касается звезды — и огни бегут от макушки вниз */
    const t4 = t2 + 5.2, [gx, gy, gs] = V.sky, A0 = [gx + 110 * gs, -(gy + 100 * gs)], ZT = -STAR.y;
    const knock = hard => { santa.staffY = -16; cue(.12, () => { santa.staffY = 0; puff(santa.x + 54, santa.y, hard ? 14 : 8); S.shake = T; N.pop(hard ? .04 : .026); }); };
    ['Раз!', 'Два!', 'Три!'].forEach((w, i) => cue(t4 + i * .95, () => {
      S.word = {t: T, d: .9, a: w}; S.punch = T; shot(() => [0, -84, zc(1.07 + i * .07)], .55); knock(); N.bell(N.N[['C5', 'E5', 'G5'][i]], .12, 1.8, .034); N.jingle(.12, .005, 4 + i * 2); friends.forEach(p => { p.cheer = T + .5; breath(p, 3); p.nb = T + 2; }); breath(santa, 3);
    }));
    cue(t4 + 3, () => { S.try = {t: T, d: 2, h: .6}; ['C5', 'D5', 'E5'].forEach((n, i) => N.bell(N.N[n], i * .24, 1.1, .022)); shot(() => [0, -70, zc(1.22)], 2.4); });
    cue(t4 + 4.3, () => { N.arp(['E5', 'C5', 'A4', 'F4', 'D4'], .12, .02); N.whoosh(false, .8, .012); });
    cue(t4 + 4.9, () => { S.sad = true; });
    cue(t4 + 6, () => { knock(); S.try = {t: T, d: .7, h: .16}; });
    cue(t4 + 7, () => { knock(true); S.try = {t: T, d: .5, h: .1}; N.jingle(0, .005, 6); C.FX.shed(window.Scene.snowPoints().map(([x, y]) => { const q = toScreen((x - 300) * TS, (y - 708) * TS); return {x: q[0], y: q[1], k: V.k * TS * CV[2]}; })); }); // стукнул сильнее — с ёлки только снег посыпался
    const salutes = [['#ff6f6a', '#ffe08a', -.62, .62], ['#7fd3ff', '#ffffff', .56, .7], ['#8ff0b8', '#ffe08a', -.28, .8], ['#ff9bd0', '#ffffff', .74, .5], ['#ffd25a', '#ff6f6a', .2, .82], ['#c9a2ff', '#ffffff', -.5, .74, 3.1], ['#ffe08a', '#ff9bd0', .4, .86, 3.4], ['#7fd3ff', '#8ff0b8', -.05, .96, 3.8]];
    const ignite = () => { // звезда загорелась
      S.lit = T; S.beat = true; S.sad = S.look = false; shot(null, 2.2); ['C6', 'A5', 'G5', 'E5', 'D5', 'C5'].forEach((n, i) => N.bell(N.N[n], i * .2, 2, .024)); N.sparkle(.02);
      C.FX.burst(...toScreen(0, STAR.y), 120, 1.2, ['#ffe08a', '#fff6cf', '#f2c14e', '#ffffff']); friends.forEach(p => { p.cheer = T + 2.6; }); santa.staffY = 0;
      cue(1.9, () => { N.arp(['C4', 'G4', 'C5', 'E5', 'G5'], .05, .03); N.jingle(.2, .007, 14); salutes.forEach((q, i) => cue(q[4] ?? .3 + i * .5, () => salute(q[2] * Math.min(V.hw, 760), (V.up - 170) * q[3], q))); cue(3, () => { friends.forEach(p => { p.cheer = T + 1.6; }); }); }); // пять залпов по одному и тройной в конце
      cue(7.6, heroes);
    };
    cue(t4 + 8.3, () => {
      const t0 = T, comet = {y: -999}, zl = 40 - kid.y; let lit = false; S.sad = false; S.look = true; S.cx = [A0[0], -A0[1]]; cut(() => [S.cx[0], S.cx[1], zc(1.7)]); S.camT = .4; N.sparkle(.016); N.arp(['C6', 'A5', 'G5', 'E5', 'C5'], .2, .014); actors.push(comet);
      comet.step = () => {
        const a = T - t0, u = clamp((a - .9) / 1.25, 0, 1), w = clamp((a - 2.75) / .85, 0, 1), q = 1 - u, r = 1 - w; let x, z;
        if (!w) { x = q * q * A0[0] + 2 * q * u * A0[0] * .35; z = q * q * A0[1] + 2 * q * u * (A0[1] + 70) + u * u * ZT; } else { x = 2 * r * w * kid.x * .4 + w * w * kid.x; z = r * r * ZT + 2 * r * w * (ZT + 50) + w * w * zl; }
        S.sky = u > 0 ? lerp(1, .16, u) : .85 + .15 * Math.sin(a * 16); if (!lit) S.cx = [x, -z];
        if (u > 0) for (let i = 0; i < (u < 1 || w ? 3 : 1); i++) spawn({k: 'glow', x: x + rnd(-5, 5), z: z + rnd(-5, 5), y: 0, vx: rnd(-14, 14), vz: rnd(-20, 6), life: rnd(.4, 1), r: rnd(1.5, 5)});
        if (u >= 1 && !lit) { lit = true; ignite(); }
        if (w < 1) return; actors.splice(actors.indexOf(comet), 1); kid.hid = false; kid.hop = T; kid.lab = {t: T, d: 1.8, a: 'ме-е-е!', h: 118}; N.meh(); puff(kid.x, kid.y, 22); starBurst(kid, 22, 40, 150, 180);
      };
    });
    /* «Герои года»: все встают в ряд перед ёлкой, каждый по очереди делает шаг вперёд и показывает свою шалость — быстрее, чем обычно */
    const lineY = V.RY + 40, sp = Math.min(V.hw > 560 ? 90 : 80, (V.hw - 44) / 3.5), line = []; let ORD = []; const hostX = () => Math.min((line.length - 1) / 2 * sp + 86, V.hw - 130), home = S.order.indexOf(santa);
    const finale = () => { // Дед Мороз возвращается, втыкает посох у ёлки и встаёт в круг
      const st = staffAt(); wrap.classList.remove('cine'); S.card = null; S.enc = false; kid.goal = S.kidGoal; S.free = true; friends.forEach(p => { p.run = 250; p.goal = slot(S.order.indexOf(p)); }); santa.run = 320; santa.goal = () => [st.x - 50, st.y + 4]; S.nextAct = T + 40; shot(danceCam, 1.6); cue(1.2, () => ui('free'));
      cue(V.tall ? .5 : 1.5, () => { santa.staff = false; actors.push(st); N.tick(.012); santa.run = 250; if (!S.group) { santa.mode = 'dance'; santa.goal = slot(home); } });
    };
    const perform = j => {
      const p = line[ORD[j]]; if (!p) return finale(); const r = S.roles[p.i], d = ACTS[r.k].d, len = Math.min(d, r.k === 'sleep' ? 3 : r.k === 'angel' ? 2.8 : 2.5), spot = [(V.tall ? 0 : p.lx) - (r.k === 'sleep' ? 36 : 0), lineY + (V.tall ? 78 : 66)]; // на узком экране ряд тесный — выходят в середину
      p.pend = {k: r.k, d: len, sp: d / len, home: p.goal, spot, done: () => cue(.1, () => perform(j + 1))}; S.stage = spot; S.encX = spot[0]; p.goal = () => spot; const side = V.tall || r.k === 'snowball' ? 0 : p.lx < 0 ? 1 : -1; S.card = {t: T, d: len + .45, pic: S.pics[p.i], side, off: side * V.hw / zc(1.5) * .4}; N.tick(.012); stepCam(0, true); // склейка: герой в трети кадра, имя — в свободной половине
    };
    function heroes() {
      S.enc = true; S.encX = 0; S.word = {t: T, d: 1.6, a: 'Герои года!'}; N.arp(['G4', 'C5', 'E5', 'G5'], .07, .02); N.music.start(); line.push(...[...friends].sort((a, b) => a.x - b.x));
      ORD = line.map((_, j) => j % 2 ? line.length - 1 - (j >> 1) : j >> 1); line.forEach((p, j) => { const spot = [(j - (line.length - 1) / 2) * sp, lineY + j % 2 * 30]; p.lx = spot[0]; p.run = 340; p.goal = via(p, spot); });
      if (!V.tall) { santa.run = 300; santa.goal = () => [hostX(), lineY - 6]; } // Дед Мороз — ведущий: встаёт сбоку от ряда, а не прячется за ним
      kid.run = 260; kid.goal = () => V.tall ? [V.hw - 74, lineY + 112] : [Math.min(hostX() + 84, V.hw - 46), lineY + 14]; shot(() => S.stage ? stageCam() : [S.encX, lineY - 30, zc(1.4)], .8); cue(2.1, () => perform(0));
    }
  }

  /* ================= общий снимок ================= */
  function groupPhoto() {
    if (S.group || !S.free) return; S.group = T; ui('snap'); shot(() => V.tall ? [0, wideY(), 1] : [0, -40, 1.32], 1); const sq = V.hw < 280 ? (V.hw - 78) / 202 : 1, even = (n, w, i) => n < 2 ? 0 : -w + 2 * w * i / (n - 1);
    const L = [...friends].sort((a, b) => a.x - b.x), B = L.filter((_, j) => j % 2 === 0), F = L.filter((_, j) => j % 2); // задний ряд расступается вокруг Деда Мороза
    B.forEach((p, j) => { const x = even(B.length, 148, j); p.gp = [(Math.abs(x) < 78 ? Math.sign(x || 1) * 80 : x) * sq, 20]; p.gb = 1; p.ge = Math.abs(x) > 120 ? Math.sign(x) : 0; }); F.forEach((p, j) => { const x = even(F.length, 120, j); p.gp = [x * sq, 112]; p.gb = 0; p.ge = Math.abs(x) > 90 ? Math.sign(x) : 0; });
    S.stage = null; friends.forEach(p => { p.act = p.pend = null; p.lab = null; p.mode = 'stand'; p.goal = () => p.gp; p.run = 300; }); S.santa.mode = 'stand'; S.santa.goal = () => [0, 16]; S.santa.run = 300; S.kid.goal = () => [-4, 152]; const smx = Math.min(256 * sq, V.hw - 64); S.snowman.goal = () => [smx, 92]; S.hare.goal = () => [-96 * sq, 160];
    glide(S.sled, [-212 * sq, 118], 1.8); glide(S.cat, [96 * sq, 156], 1.5, {hops: 4, wait: .3}); S.mouse.to = 0; S.birds.forEach((b, i) => cue(.4 + i * .3, () => flyTo(b, () => [[smx + 4, 141, 93], [-212 * sq + 44, 62, 119], [176 * sq, 0, 150]][i], 1.6)));
    S.word = {t: T, d: 1.5, a: 'Общий снимок!'}; C.SND.arp(['G4', 'C5', 'E5'], .08, .02); const pre = prepCard(); pre.catch(() => {});
    cue(2.3, () => { friends.forEach((p, i) => { p.pose = p.ge ? (p.ge > 0 ? 0 : 3) : p.gb ? 1 : 2 + i % 2 * 2; }); S.santa.pose = 0; S.kid.dir = 1; S.mouse.x = 40 * sq; S.mouse.y = 168; S.mouse.to = 1; }); ['3', '2', '1'].forEach((w, i) => cue(2.7 + i * .75, () => { S.word = {t: T, d: .7, a: w}; C.SND.tick(.016); }));
    cue(5.1, async () => { C.SND.pop(.05); C.SND.paper(.02, .1); const f = wrap.querySelector('.gl-flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); try { const r = await makeCard(await pre); if (alive) showCard(r); } catch (e) { ungroup(); } });
    if (C.FX.reduce) { for (let i = 0; i < 312; i++) { T += 1 / 60; step(1 / 60); } render(); } // без движения: все сразу на местах
  }
  function ungroup() {
    if (!S.group) return; const P = spots(); S.group = 0; shot(danceCam, 1.2); S.order.forEach((p, n) => { p.pose = undefined; p.mode = 'dance'; p.goal = slot(n); }); S.kid.goal = S.kidGoal; S.snowman.goal = () => P.snow; S.hare.goal = () => P.hare; glide(S.sled, P.sled, 1.8); glide(S.cat, P.cat, 1.6, {hops: 4});
    S.mouse.to = 0; cue(.7, () => { [S.mouse.x, S.mouse.y] = P.mouse; S.mouse.to = 1; }); S.birds.forEach((b, i) => flyTo(b, () => P.birds[i], 1.8)); S.nextAct = T + 7; ui('free');
  }
  /* карточка: снимок, подпись, марка со штемпелем. Рисуется заново в своём размере и от экрана не зависит */
  const CW = 1080, CH = 1320, PW = 972, PH = 900;
  async function prepCard() {
    const k = 1.36, hw = PW / 2 / k, v = {...V, W: PW, H: PH, k, cx: PW / 2, cy: 484 * k, hw, tall: false}; v.up = v.cy / k; v.dn = (PH - v.cy) / k; v.moon = [hw - 78, -v.up + 62, .62]; v.sky = [-hw + 16, -v.up + 14, .7];
    const b = canvas(PW, PH), f = canvas(PW, PH); await paintScenery(v, b, f, 1);
    const m = await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(C.POSTMARK.replace('<svg class="st-mark"', `<svg xmlns="${NS}" width="450" height="240" color="#1b2a5e"`))).catch(() => canvas(1, 1)); return {v, b, m};
  }
  async function makeCard(pre) {
    const c = canvas(CW, CH), g = c.getContext('2d'), ph = canvas(PW, PH), p = ph.getContext('2d'), keep = V; p.drawImage(pre.b, 0, 0);
    const aurora = (x, y, r, col) => { const q = p.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, col + '66'); q.addColorStop(1, col + '00'); p.save(); p.globalCompositeOperation = 'lighter'; p.translate(x, y); p.scale(1.7, .62); p.fillStyle = q; p.fillRect(-r, -r, r * 2, r * 2); p.restore(); }; aurora(230, 170, 260, '#3ee6a6'); aurora(700, 190, 280, '#8a6cff');
    V = pre.v; try { paint(p, false); } finally { V = keep; } const vg = p.createRadialGradient(PW / 2, PH * .56, PH * .4, PW / 2, PH * .56, PH * .85); vg.addColorStop(0, '#03061a00'); vg.addColorStop(1, '#03061a66'); p.fillStyle = vg; p.fillRect(0, 0, PW, PH);
    const gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, '#fffdf7'); gr.addColorStop(1, '#f4ead7'); g.fillStyle = gr; g.fillRect(0, 0, CW, CH); g.save(); g.shadowColor = '#0004'; g.shadowBlur = 14; g.shadowOffsetY = 3; g.drawImage(ph, 54, 54); g.restore();
    await Promise.all([document.fonts.load('80px Lobster', 'Вся'), document.fonts.load('800 26px Manrope', 'Вся')]).catch(() => {});
    g.textAlign = 'left'; g.fillStyle = '#b8231f'; g.font = '82px Lobster, cursive'; g.fillText('Вся компания в сборе', 58, 1050);
    let x = 60, y = 1106; g.font = '800 25px Manrope, sans-serif'; C.Y.users.forEach((u, i) => { const m = g.measureText(u.nick).width + 52; if (x + m > 770) { x = 60; y += 40; } g.fillStyle = C.GIFTS[i % C.GIFTS.length].c; g.beginPath(); g.arc(x + 7, y - 8, 7, 0, TAU); g.fill(); g.fillStyle = '#4a3f55'; g.fillText(u.nick, x + 22, y); x += m; });
    g.font = '600 24px Manrope, sans-serif'; g.fillStyle = '#8a7f92'; g.fillText(`Тайная поляна, ${new Date().toLocaleDateString('ru-RU', {day: 'numeric', month: 'long', year: 'numeric'}).replace(/\s?г\.?$/, '')} года`, 60, 1266);
    const SW = 178, SH = 216; g.save(); g.translate(922, 1150); g.rotate(.07); g.save(); g.shadowColor = '#0005'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.fillStyle = '#fffaf0'; g.beginPath(); // зубчики марки
    g.moveTo(-SW / 2, -SH / 2); const teeth = (n, dx, dy, a) => { const l = Math.hypot(dx, dy) / n; let [px, py] = teeth.p; for (let i = 0; i < n; i++) { const nx = px + dx / n, ny = py + dy / n; g.lineTo(px + dx / n * .2, py + dy / n * .2); g.arc((px + nx) / 2, (py + ny) / 2, l * .3, a + Math.PI, a, true); px = nx; py = ny; } teeth.p = [px, py]; }; teeth.p = [-SW / 2, -SH / 2]; teeth(11, SW, 0, 0); teeth(13, 0, SH, Math.PI / 2); teeth(11, -SW, 0, Math.PI); teeth(13, 0, -SH, -Math.PI / 2); g.closePath(); g.fill(); g.restore();
    g.strokeStyle = g.fillStyle = '#c8202a'; g.lineWidth = 4; g.strokeRect(-SW / 2 + 17, -SH / 2 + 17, SW - 34, SH - 34); g.textAlign = 'center'; g.font = '36px Lobster, cursive'; ['Почта', 'Деда', 'Мороза'].forEach((s, i) => g.fillText(s, 0, -42 + i * 40)); g.font = '800 24px Manrope, sans-serif'; g.fillStyle = '#4a3f55'; g.fillText(C.Y.year, 0, 76); g.restore();
    g.save(); g.translate(838, 1138); g.rotate(-.22); g.globalAlpha = .82; g.drawImage(pre.m, -150, -80, 300, 160); g.restore();
    try { return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('empty')), 'image/png')); } catch (e) { return c; } // с диска (file://) браузер не отдаёт картинку с аватарами — показываем сам холст
  }
  let shut = () => {};
  function showCard(res) {
    const el = wrap.querySelector('.gl-card'), pic = el.querySelector('.gl-pic'), save = el.querySelector('.gl-save'); let url = null; pic.textContent = '';
    if (res instanceof Blob) { const i = new Image(); i.src = url = URL.createObjectURL(res); i.alt = 'Общий снимок компании на поляне'; pic.appendChild(i); } else pic.appendChild(res);
    el.hidden = false; void el.offsetWidth; el.classList.add('on'); C.SND.whoosh(false, .5, .014); save.hidden = !url; (url ? save : el.querySelector('.gl-back2')).focus({preventScroll: true});
    save.onclick = async () => {
      const f = new File([res], `kompaniya-${C.Y.year}.png`, {type: 'image/png'}); C.SND.tick(.012);
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({files: [f]})) { try { await navigator.share({files: [f]}); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = url; a.download = f.name; a.click();
    };
    shut = () => { shut = () => {}; el.classList.remove('on'); setTimeout(() => { el.hidden = true; if (url) URL.revokeObjectURL(url); }, 350); first = false; if (C.FX.reduce) { el.hidden = true; start(false); } else ungroup(); };
  }

  /* ================= нажатия ================= */
  function hit(x, y) {
    x = (x - V.W / 2) / CV[2] + CV[0]; y = (y - V.H / 2) / CV[2] + CV[1]; const wx = (x - V.cx) / V.k, wy = (y - V.cy) / V.k, m = Math.max(0, 22 / V.k / CV[2] - 20); // m — запас для пальца на мелких
    for (const p of actors.filter(p => p.h && !p.hid && p.mode !== 'ride' && !(p.kind === 'mouse' && p.up < .5)).sort((a, b) => b.y - a.y)) { const s = dep(p.y) * p.s; if (Math.abs(wx - p.x) < p.r * s + m && wy < p.y - p.z + 8 + m && wy > p.y - p.z - p.h * s - m) return p; }
    const t = S.troika, [mx, my, ms] = V.moon; if (!t.gone && wx > t.x - 130 && wx < t.x + 372 && wy < t.y + 20 && wy > t.y - 190) return t;
    if (Math.hypot(wx - mx, wy - my) < 62 * ms) return {kind: 'moon'}; return wy < 0 && wy > -470 && Math.abs(wx) < (470 + wy) * .44 ? {kind: 'fir'} : null;
  }
  const TAPS = {
    friend(p) { if (play(p)) S.nextAct = T + 14; else if (!p.pend && p.mode !== 'jump') p.lab = {t: T, d: 1.8, a: p.u.nick}; },
    santa(p, say, N) { p.cheer = T + 1.2; say('с наступающим!', 206); N.jingle(0, .007, 9); starBurst(p, 6, 150, 90, 150); },
    kid(p, say, N) { if (p.hop && T - p.hop < .7) return; p.hop = T; say('ме-е-е!', 118); N.meh(); },
    snowman(p, say, N) { p.wave = T; say('привет!', 166); N.pop(.03); },
    cat(p, say, N) { say('мяу', 84); N.meow(); },
    mouse(p, say, N) { say('пи!', 60); N.squeak(); p.to = 0; cue(2.6, () => { p.to = 1; }); },
    hare(p, say, N) { if (p.moving || !p.goal) return; const g = p.goal, [x, y] = [p.x, p.y]; N.pop(.02); N.pop(.016, .3); p.goal = () => [x + 60, y + 10]; cue(.9, () => { p.goal = g; }); },
    bird(p, say, N) { if (p.fl) return; const {x, z, y} = p; for (let k = 0; k < 5; k++) N.paper(.012, .07, k * .11); flyTo(p, () => [x + (x > 0 ? -150 : 150), 260, y], 1.2); cue(1.25, () => flyTo(p, () => [x, z, y], 1.5)); },
    sled(p, say, N) { say('полные санки!', 104); N.jingle(0, .005, 5); },
    troika(p, say, N) { p.rear = T; p.ns = 0; N.jingle(0, .009, 12); },
    moon(p, say, N) { S.wink = T; N.bell(N.N.G5, 0, 2.4, .014); N.bell(N.N.E5, .3, 2.6, .014); },
    fir(p, say, N) { S.shake = T; N.jingle(0, .005, 6); C.FX.shed(window.Scene.snowPoints().map(([x, y]) => { const q = toScreen((x - 300) * TS, (y - 708) * TS); return {x: q[0], y: q[1], k: V.k * TS * CV[2]}; })); },
  };
  function tap(e) { if (C.FX.reduce || !art || !S.troika) return; const p = hit(e.clientX, e.clientY); if (p && !S.group) TAPS[p.kind](p, (a, h) => { p.lab = {t: T, d: 1.9, a, h}; }, C.SND); }

  /* ================= окно ================= */
  const IC = {cam: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20a1.5 1.5 0 0 1 1.5 1.5v8A1.500 1.500 0 0 1 20 19H4a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 4 8z"/><circle cx="12" cy="13.3" r="3.6"/>', again: '<path d="M5 12a7 7 0 1 0 2.3-5.200M5 4.500V8h3.800"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>'};
  const btn = (k, t, l) => `<button class="gl-b" data-b="${k}" title="${t}" aria-label="${l}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></button>`;
  function dom() {
    wrap = document.createElement('div'); wrap.className = 'glade'; wrap.hidden = true; for (const [k, v] of [['role', 'dialog'], ['aria-modal', 'true'], ['aria-label', 'Тайная поляна: хоровод всей компании вокруг ёлки']]) wrap.setAttribute(k, v);
    wrap.innerHTML = `<canvas class="gl-back" aria-hidden="true"></canvas><div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div><canvas class="gl-trace" aria-hidden="true"></canvas><canvas class="gl-mid" aria-hidden="true"></canvas><canvas class="gl-front" aria-hidden="true"></canvas><canvas class="gl-vig" width="256" height="256" aria-hidden="true"></canvas><div class="gl-flash"></div><div class="gl-bar t" aria-hidden="true"></div><div class="gl-bar b" aria-hidden="true"></div><div class="gl-title" aria-hidden="true"><b>Тайная поляна</b><i>новогодняя история · ${C.Y.year}</i></div>
      <div class="gl-ctl"><button class="gl-skip">Пропустить</button>${btn('cam', 'Общий снимок', 'Сделать общий снимок')}${btn('again', 'Показать сначала', 'Показать сначала')}${btn('x', 'Закрыть', 'Уйти с поляны')}</div>
      <div class="gl-card" hidden><div class="gl-pic"></div><div class="gl-acts"><button class="gl-save">Сохранить снимок</button><button class="gl-back2">Вернуться на поляну</button></div></div>`;
    document.body.appendChild(wrap); [bg, mid, front] = ['.gl-back', '.gl-mid', '.gl-front'].map(q => wrap.querySelector(q)); trace = wrap.querySelector('.gl-trace'); layers = [bg, front, trace, wrap.querySelector('.aurora'), wrap.querySelector('.gl-vig')]; ctx = mid.getContext('2d'); const on = (q, f) => { wrap.querySelector(q).onclick = f; };
    on('.gl-skip', () => { if (!S.free) start(false); }); on('[data-b=cam]', groupPhoto); on('[data-b=again]', () => { first = true; start(true); }); on('[data-b=x]', () => C.close()); on('.gl-back2', () => shut()); on('.gl-card', e => { if (e.target === e.currentTarget) shut(); }); mid.onclick = tap;
    let mt = 0; mid.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.timeStamp - mt < 80 || !art || !S.troika) return; mt = e.timeStamp; mid.style.cursor = !S.group && hit(e.clientX, e.clientY) ? 'pointer' : ''; }, {passive: true});
    addEventListener('keydown', e => { if (!alive || e.key !== 'Escape') return; if (wrap.querySelector('.gl-card.on')) shut(); else C.close(); });
    let rt = 0; addEventListener('resize', () => { if (!alive || !V) return; clearTimeout(rt); rt = setTimeout(async () => { if (!alive || (innerWidth === V.W && Math.abs(innerHeight - V.H) < 90)) return; const show = !S.free; await fit(); if (alive) start(show); }, 250); });
  }
  const ui = k => { wrap.classList.toggle('free', k === 'free'); wrap.classList.toggle('snap', k === 'snap'); };
  async function fit() {
    DPR = Math.min(devicePixelRatio || 1, 2); V = view(innerWidth, innerHeight); ZS = C.FX.reduce ? 1 : clamp(Math.sqrt(7e6 / (V.W * V.H * DPR * DPR)), 1, 1.4); // задник рисуем с запасом, чтобы наезд камеры не мылил
    for (const c of [bg, mid, front]) { const q = c === mid ? DPR : DPR * ZS; c.width = Math.round(V.W * q); c.height = Math.round(V.H * q); } trace.width = Math.round(V.W * DPR); trace.height = Math.round(V.H * DPR); tg = trace.getContext('2d'); { // края поляны остаются ночными, когда ёлка горит; небо и луну не гасим
      const g = wrap.querySelector('.gl-vig').getContext('2d'), y = V.cy / V.H * 256, r = g.createRadialGradient(128, y, 0, 128, y, 256), m = g.createLinearGradient(0, 0, 0, 256); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 256, 256);
      r.addColorStop(.3, '#070c3a00'); r.addColorStop(.52, '#070c3a66'); r.addColorStop(.8, '#060a30b0'); g.save(); g.translate(128, y); g.scale(1, .8); g.translate(-128, -y); g.fillStyle = r; g.fillRect(0, -80, 256, 420); g.restore();
      m.addColorStop(.26, '#0000'); m.addColorStop(.54, '#000'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 256, 256);
    }
    await Promise.all([build(), paintScenery(V, bg, front, DPR * ZS)]);
  }
  function start(show) {
    cancelAnimationFrame(raf); const el = wrap.querySelector('.gl-card'); el.hidden = true; el.classList.remove('on'); shut = () => {}; if (!show) first = false; wrap.classList.remove('ttl'); wrap.classList.toggle('cine', !!show && !C.FX.reduce); reset(show); stepCam(0, true); ui(show ? '' : 'free'); last = performance.now(); if (!show) C.SND.music.start();
    if (C.FX.reduce) { T = 30; S.nextAct = 1e9; S.lit = 1; S.dark = 0; wrap.classList.add('still'); for (let i = 0; i < 40; i++) step(.02); S.dark = 0; render(); return; } raf = requestAnimationFrame(frame);
  }
  const tickF = () => new Promise(r => { requestAnimationFrame(() => setTimeout(r)); setTimeout(r, 300); });
  async function warm() { // браузер растрирует картинку при первом показе: показываем всё заранее крошечным, чтобы потом не было заминок
    const all = Object.values(art).flatMap(v => v.c || (v.getContext ? v : [])).concat(Object.values(art.spots), bg, front); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = .02;
    for (let i = 0; i < all.length; i += 24) { for (const c of all.slice(i, i + 24)) ctx.drawImage(c, 0, 0, 8, 8); await tickF(); if (!alive) return; } ctx.globalAlpha = 1; ctx.clearRect(0, 0, 9, 9);
  }
  async function open(c, seen) {
    C = c; if (!wrap) dom(); wrap.hidden = false; void wrap.offsetWidth; wrap.classList.add('in'); alive = true; first = !seen; await Promise.all([document.fonts.load('40px Lobster', 'Раз').catch(() => {}), fit()]); if (alive) await warm(); if (!alive) return;
    wrap.classList.add('ready'); start(!seen && !c.FX.reduce); wrap.querySelector('[data-b=x]').focus({preventScroll: true});
  }
  function close() { alive = false; cancelAnimationFrame(raf); wrap.classList.remove('in', 'ready', 'free', 'snap', 'cine', 'ttl'); setTimeout(() => { if (alive) return; wrap.hidden = true; art = null; for (const q of [bg, mid, front, trace]) q.width = q.height = 1; tg = null; }, 600); }
  // run и look нужны проверкам: промотать сцену без ожидания
  return {open, close, play, run(sec, dt = 1 / 60) { for (let i = 0; i < sec / dt; i++) { T += dt; step(dt); } }, look: () => render(), get state() { return {T, S, V, friends, actors, parts}; }};
})();
