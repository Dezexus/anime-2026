/* Иллюстрация стартового экрана: зимняя ночь с деревней, ёлка, гирлянда, подарки.
   Всё рисуется в SVG процедурно, с фиксированным зерном — картинка одинаковая при каждом заходе. */
window.Scene = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const f1 = n => +n.toFixed(1);
  const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;

  /* ================= общие градиенты и узоры ================= */
  const GIFTS = [
    {c: '#c8202a', c2: '#e8453c', r: '#f2c14e', pat: 'dots'},
    {c: '#1d4f9c', c2: '#2f6fd0', r: '#f4f6ff', pat: 'flakes'},
    {c: '#17664a', c2: '#23875f', r: '#e0383a', pat: 'stripes'},
    {c: '#e9b53b', c2: '#f7d36d', r: '#c8202a', pat: 'stars'},
    {c: '#6a2f86', c2: '#8a45ad', r: '#f2c14e', pat: 'zigzag'},
    {c: '#d9506f', c2: '#f07a93', r: '#fff3d6', pat: 'checks'},
    {c: '#0f6f7d', c2: '#18909f', r: '#f2c14e', pat: 'dots2'},
    {c: '#c4561c', c2: '#e8823c', r: '#f4f6ff', pat: 'diamonds'},
  ];
  function patternDefs() {
    return GIFTS.map((g, i) => {
      const id = `gp${i}`;
      const body = {
        dots: `<rect width="16" height="16" fill="${g.c}"/><circle cx="4" cy="4" r="2.2" fill="#fff" opacity=".85"/><circle cx="12" cy="12" r="2.2" fill="#fff" opacity=".85"/>`,
        dots2: `<rect width="16" height="16" fill="${g.c}"/><circle cx="8" cy="8" r="3.4" fill="${g.c2}"/><circle cx="0" cy="0" r="1.6" fill="#fff" opacity=".7"/><circle cx="16" cy="16" r="1.6" fill="#fff" opacity=".7"/>`,
        flakes: `<rect width="22" height="22" fill="${g.c}"/><g stroke="#fff" stroke-width="1.1" opacity=".8" stroke-linecap="round"><path d="M11 5v12M5.8 8l10.4 6M5.8 14l10.4-6"/></g><circle cx="0" cy="0" r="1.2" fill="#fff" opacity=".6"/><circle cx="22" cy="22" r="1.2" fill="#fff" opacity=".6"/>`,
        stripes: `<rect width="14" height="14" fill="${g.c}"/><path d="M-4 18L18 -4M-4 4L4 -4M10 18L18 10" stroke="#fff" stroke-width="3.2" opacity=".9"/><path d="M3 18L18 3" stroke="${g.c2}" stroke-width="2"/>`,
        stars: `<rect width="20" height="20" fill="${g.c}"/><path d="M10 4l1.6 3.6 3.9.3-3 2.5.9 3.8L10 12.2 6.6 14.2l.9-3.8-3-2.5 3.9-.3z" fill="#fff" opacity=".9"/>`,
        zigzag: `<rect width="16" height="12" fill="${g.c}"/><path d="M0 8l4-4 4 4 4-4 4 4" fill="none" stroke="#f2c14e" stroke-width="1.8"/><path d="M0 12l4-4 4 4 4-4 4 4" fill="none" stroke="${g.c2}" stroke-width="1.2"/>`,
        diamonds: `<rect width="16" height="16" fill="${g.c}"/><path d="M8 2l5 6-5 6-5-6z" fill="${g.c2}"/><path d="M8 5l2.5 3L8 11 5.5 8z" fill="#fff" opacity=".75"/>`,
        checks: `<rect width="18" height="18" fill="${g.c}"/><rect width="9" height="18" fill="#fff" opacity=".22"/><rect width="18" height="9" fill="#fff" opacity=".22"/><path d="M0 4.5h18M13.5 0v18" stroke="${g.c2}" stroke-width="1"/>`,
      }[g.pat];
      const sz = body.match(/width="(\d+)" height="(\d+)"/);
      return `<pattern id="${id}" width="${sz[1]}" height="${sz[2]}" patternUnits="userSpaceOnUse" patternTransform="rotate(${g.pat === 'checks' ? 0 : -8})">${body}</pattern>`;
    }).join('') + GIFTS.map((g, i) => `<linearGradient id="gr${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".25" stop-color="${g.r}"/><stop offset="1" stop-color="${g.r}"/></linearGradient><linearGradient id="gb${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(g.r, '#ffffff', .38)}"/><stop offset=".45" stop-color="${g.r}"/><stop offset="1" stop-color="${mix(g.r, '#3a0c14', .3)}"/></linearGradient>`).join('');
  }
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  // бант: две петли с видимой изнанкой, раздвоенные хвосты и узел. Центр узла — (0,0), ширина около 64
  function bow(i) {
    const k = i % GIFTS.length, M = `url(#gb${k})`, g = GIFTS[k], dk = mix(g.r, '#2a0a12', .42), ln = mix(g.r, '#2a0a12', .6), hi = mix(g.r, '#ffffff', .62);
    const loop = `<path d="M0,-1C-6,-13 -18,-22 -27,-19C-35,-16 -34,-4 -28,2C-21,8 -8,5 0,1Z" fill="${M}" stroke="${ln}" stroke-opacity=".35" stroke-width=".7"/>
      <path d="M-3,-1C-9,-9 -18,-14.6 -24.4,-13C-29,-11 -28,-4.6 -24,-2.4C-18,.6 -9,.6 -3,-1Z" fill="${dk}"/><path d="M-4,-1.6C-10,-6.4 -18,-9.6 -25.6,-7.4C-25.4,-5 -24.8,-3 -24,-2.4C-18,.6 -9,.6 -4,-1.6Z" fill="${g.r}" opacity=".5"/>
      <path d="M-5,-9.4C-12,-16.6 -20,-20.4 -26.6,-18" stroke="${hi}" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".9"/><path d="M-31,-11q-1.6,5.4 2,10.6" stroke="${hi}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".6"/>`;
    return `<path d="M-2,1C-7,7 -12,14 -17,24L-10.6,21.6L-7.6,27.4C-3,17 0,9 3,2Z" fill="${M}" stroke="${ln}" stroke-opacity=".35" stroke-width=".7"/><path d="M2,1C6,7 12,12 19,19.4L13,20.6L13.4,26.6C6,18 1,10 -2,3Z" fill="${M}" stroke="${ln}" stroke-opacity=".35" stroke-width=".7"/>
      <path d="M-1.6,4C-5,10 -9,16 -12,21.4M2.6,4.4C6,10 10,15 14,20" stroke="${dk}" stroke-opacity=".5" stroke-width="1" fill="none" stroke-linecap="round"/>
      ${loop}<g transform="scale(-1,1)">${loop}</g>
      <path d="M-6.4,-4.6C-4,-7 4,-7 6.4,-4.6C7.8,-1.6 7.6,2 6,4.6C3,6.8 -3,6.8 -6,4.6C-7.6,2 -7.8,-1.6 -6.4,-4.6Z" fill="${M}" stroke="${ln}" stroke-opacity=".5" stroke-width=".8"/><path d="M-3.4,-5q-1.4,5 -.4,9.6M3,-5q1.4,5 .6,9.4" stroke="${dk}" stroke-opacity=".5" stroke-width=".9" fill="none" stroke-linecap="round"/><ellipse cx="-.6" cy="-3.4" rx="3.2" ry="1.4" fill="${hi}" opacity=".85"/>`;
  }
  const bowSvg = (i, cls) => `<svg class="${cls}" viewBox="-38 -25 76 56" aria-hidden="true">${bow(i)}</svg>`;
  function installDefs() {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('width', 0); s.setAttribute('height', 0); s.setAttribute('aria-hidden', 'true');
    s.style.position = 'absolute';
    s.innerHTML = `<defs>${patternDefs()}${window.Art.defs()}
      <linearGradient id="boxIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a2c2a"/><stop offset="1" stop-color="#1c0b10"/></linearGradient><linearGradient id="tissue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d5dcf0"/></linearGradient>
      <linearGradient id="shadeSide" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
      <linearGradient id="shadeTop" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient>
      <linearGradient id="shadeFront" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
    </defs>`;
    document.body.prepend(s);
  }

  /* ================= подарок ================= */
  // коробка в косоугольной проекции: фронт, бок и верх строятся от одних и тех же точек,
  // ленты идут по центрам граней и пересекаются ровно в центре крышки — там и бант
  function gift(i) {
    const P = `url(#gp${i % GIFTS.length})`, R = `url(#gr${i % GIFTS.length})`, g = GIFTS[i % GIFTS.length];
    const DX = 24, DY = -14;                     // смещение задней грани
    const bx0 = 10, bx1 = 82, by0 = 58, by1 = 124; // корпус
    const lx0 = 6, lx1 = 86, ly0 = 44, ly1 = 61;   // крышка
    const cx = (bx0 + bx1) / 2, rw = 6.5;          // лента по центру фронта
    const pt = (x, y, t) => [x + DX * t, y + DY * t];
    const pg = pts => pts.map(p => p.map(f1).join(',')).join(' ');
    const face = (pts, fill, extra = '') => `<polygon points="${pg(pts)}" fill="${fill}" ${extra}/>`;
    const t0 = .4, t1 = .6;                        // ширина ленты по глубине
    const bc = pt(cx, ly0, .5);                    // центр крышки
    const [kx, ky] = bc;
    return `<svg class="g-svg" viewBox="0 0 120 132" aria-hidden="true">
      <ellipse cx="${f1(cx + DX / 2 + 4)}" cy="${by1 - 1}" rx="60" ry="6.4" fill="#0a1530" opacity=".34"/><ellipse cx="${f1(cx + DX / 2)}" cy="${by1 - 1}" rx="47" ry="3.6" fill="#0a1530" opacity=".4"/>
      ${face([[bx0, by0], pt(bx0, by0, 1), pt(bx1, by0, 1), [bx1, by0]], 'url(#boxIn)')}
      <path d="M${bx0 + 3},${by0 + 3}L${bx0 + 9},${by0 - 8}L${bx0 + 18},${by0 - 3}L${bx0 + 27},${by0 - 14}L${bx0 + 36},${by0 - 6}L${bx0 + 46},${by0 - 17}L${bx0 + 55},${by0 - 8}L${bx0 + 66},${by0 - 17}L${bx0 + 73},${by0 - 9}L${bx1 + DX - 6},${by0 - 15}L${bx1 + DX - 4},${by0 - 8}L${bx1},${by0 + 3}Z" fill="url(#tissue)"/><path d="M${bx0 + 18},${by0 - 3}l6,7M${bx0 + 27},${by0 - 14}l-2,14M${bx0 + 36},${by0 - 6}l8,9M${bx0 + 46},${by0 - 17}l-1,16M${bx0 + 55},${by0 - 8}l6,10M${bx0 + 66},${by0 - 17}l-2,15M${bx0 + 73},${by0 - 9}l4,8" stroke="#a9b6d8" stroke-width=".9" fill="none" stroke-linecap="round"/>
      ${face([[bx1, by0], pt(bx1, by0, 1), pt(bx1, by1, 1), [bx1, by1]], P)}
      ${face([[bx1, by0], pt(bx1, by0, 1), pt(bx1, by1, 1), [bx1, by1]], 'url(#shadeSide)')}
      ${face([pt(bx1, by0, t0), pt(bx1, by0, t1), pt(bx1, by1, t1), pt(bx1, by1, t0)], R)}
      ${face([pt(bx1, by0, t0), pt(bx1, by0, t1), pt(bx1, by1, t1), pt(bx1, by1, t0)], '#000', 'opacity=".22"')}
      <rect x="${bx0}" y="${by0}" width="${bx1 - bx0}" height="${by1 - by0}" fill="${P}"/>
      <rect x="${bx0}" y="${by0}" width="${bx1 - bx0}" height="${by1 - by0}" fill="url(#shadeFront)"/>
      <rect x="${cx - rw}" y="${by0}" width="${rw * 2}" height="${by1 - by0}" fill="${R}"/>
      <rect x="${cx - rw + 1.5}" y="${by0}" width="2" height="${by1 - by0}" fill="#fff" opacity=".35"/>
      <path d="M${bx0},${by0 + .5}H${bx1}L${bx1 + DX},${by0 + DY + .5}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1"/>
      <g class="g-lid">
        ${face([[lx1, ly0], pt(lx1, ly0, 1), pt(lx1, ly1, 1), [lx1, ly1]], P)}
        ${face([[lx1, ly0], pt(lx1, ly0, 1), pt(lx1, ly1, 1), [lx1, ly1]], 'url(#shadeSide)')}
        ${face([pt(lx1, ly0, t0), pt(lx1, ly0, t1), pt(lx1, ly1, t1), pt(lx1, ly1, t0)], R)}
        ${face([pt(lx1, ly0, t0), pt(lx1, ly0, t1), pt(lx1, ly1, t1), pt(lx1, ly1, t0)], '#000', 'opacity=".22"')}
        ${face([[lx0, ly0], pt(lx0, ly0, 1), pt(lx1, ly0, 1), [lx1, ly0]], P)}
        ${face([[lx0, ly0], pt(lx0, ly0, 1), pt(lx1, ly0, 1), [lx1, ly0]], 'url(#shadeTop)')}
        ${face([[cx - rw, ly0], pt(cx - rw, ly0, 1), pt(cx + rw, ly0, 1), [cx + rw, ly0]], R)}
        ${face([pt(lx0, ly0, t0), pt(lx1, ly0, t0), pt(lx1, ly0, t1), pt(lx0, ly0, t1)], R)}
        <rect x="${lx0}" y="${ly0}" width="${lx1 - lx0}" height="${ly1 - ly0}" fill="${P}"/>
        <rect x="${lx0}" y="${ly0}" width="${lx1 - lx0}" height="${ly1 - ly0}" fill="url(#shadeFront)"/>
        <rect x="${cx - rw}" y="${ly0}" width="${rw * 2}" height="${ly1 - ly0}" fill="${R}"/>
        <rect x="${lx0}" y="${ly1 - 2.5}" width="${lx1 - lx0}" height="2.5" fill="#000" opacity=".18"/>
        <path d="M${lx0},${ly0 + .6}H${lx1}L${lx1 + DX},${ly0 + DY + .6}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.1"/>
        <ellipse cx="${f1(kx + 2)}" cy="${f1(ky + 4)}" rx="24" ry="5" fill="#000" opacity=".16"/><g transform="translate(${f1(kx)},${f1(ky)})">${bow(i)}</g>
      </g>
    </svg>`;
  }

  /* ================= ёлка ================= */
  // открыточная ёлка: ярусы с «фестонами» внизу, снежная глазурь по краю, тень от верхнего яруса
  const TIERS = [[112, 206, 64], [160, 290, 108], [228, 380, 152], [308, 476, 196], [398, 576, 240], [492, 674, 282]];
  const CX = 300;
  const halfAt = (yt, yb, w, v) => w * (.12 + .88 * v);   // полуширина яруса на относительной высоте v
  function tierGeom(yt, yb, w) {
    const n = Math.max(3, Math.round(2 * w / 50));
    const pts = [];
    for (let j = 0; j <= n; j++) {
      const x = CX + w - 2 * w * j / n, u = (x - CX) / w;
      pts.push([x, yb + 12 * (1 - u * u) - (j === 0 || j === n ? 6 : 0)]);
    }
    const sag = 13 + w * .03;
    const bumps = (dy, thick) => {
      let d = '';
      for (let j = 1; j <= n; j++) {
        const [x0, y0] = pts[j - 1], [x1, y1] = pts[j], mx = (x0 + x1) / 2, my = Math.max(y0, y1) + sag;
        d += ` C${f1(x0 - (x0 - mx) * .15)},${f1(y0 + sag * .9 - dy - (thick ? thick(j) : 0))} ${f1(mx + (x0 - mx) * .55)},${f1(my - dy - (thick ? thick(j) : 0))} ${f1(mx)},${f1(my - dy - (thick ? thick(j) : 0))}`;
        d += ` C${f1(mx - (mx - x1) * .55)},${f1(my - dy - (thick ? thick(j) : 0))} ${f1(x1 + (mx - x1) * .15)},${f1(y1 + sag * .9 - dy - (thick ? thick(j) : 0))} ${f1(x1)},${f1(y1 - dy)}`;
      }
      return d;
    };
    const [x0, y0] = pts[0], [xn, yn] = pts[n];
    const d = `M${CX},${yt} C${f1(CX + w * .2)},${f1(yt + (yb - yt) * .42)} ${f1(CX + w * .7)},${f1(yb - (yb - yt) * .14)} ${f1(x0)},${f1(y0)}` + bumps(0) +
      ` C${f1(CX - w * .7)},${f1(yb - (yb - yt) * .14)} ${f1(CX - w * .2)},${f1(yt + (yb - yt) * .42)} ${CX},${yt}Z`;
    // глазурь: та же кромка, поднятая на 10–17 px, а ниже — сплошной снег (обрезается по ярусу)
    const ice = `M${f1(x0 + 30)},${f1(y0 - 30)} L${f1(x0 + 30)},${f1(y0 - 12)} L${f1(x0)},${f1(y0 - 12)}` + bumps(12, j => (j * 7) % 3 * 3) +
      ` L${f1(xn - 30)},${f1(yn - 12)} L${f1(xn - 30)},${f1(yb + 90)} L${f1(x0 + 30)},${f1(yb + 90)}Z`;
    const mids = [];
    for (let j = 1; j <= n; j++) mids.push([(pts[j - 1][0] + pts[j][0]) / 2, Math.max(pts[j - 1][1], pts[j][1]) + sag]);
    return {d, ice, pts, mids};
  }
  const GEOMS = TIERS.map(([yt, yb, w]) => tierGeom(yt, yb, w));
  // где лежит снег — отсюда он и осыпается, когда ёлку трясут
  function snowPoints() {
    const out = [];
    GEOMS.forEach(g => g.mids.forEach(([x, y]) => out.push([x, y - 8])));
    return out;
  }

  // короткие иголки вдоль веток: светлые слева, тёмные справа
  function needles(yt, yb, w, r) {
    let a = '', b = '';
    for (let i = 0, n = Math.round(w * 1.5); i < n; i++) {
      const v = .3 + r() * .6, h = halfAt(yt, yb, w, v) * .95, x = CX + (r() * 2 - 1) * h, y = yt + (yb - yt) * v, u = (x - CX) / w, l = 7 + r() * 8, an = Math.PI / 2 - u * 1.15 + (r() - .5) * .5;
      const d = `M${f1(x)},${f1(y)}l${f1(Math.cos(an) * l)},${f1(Math.sin(an) * l)}`;
      if (r() < .62 - u * .5) a += d; else b += d;
    }
    return `<g fill="none" stroke-linecap="round" stroke-width="1.7"><path d="${b}" stroke="#072d1c" stroke-opacity=".38"/><path d="${a}" stroke="#8fe0ab" stroke-opacity=".3"/></g>`;
  }
  // ёлочные игрушки: шары с росписью, сосулька, шишка, домик, звёздочка
  function toy(kind, x, y, rr, id, i) {
    const s = rr / 14, g = b => `<g transform="translate(${f1(x)},${f1(y)}) scale(${f1(s * 10) / 10})">${b}</g>`;
    const ball = `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="url(#${id})"/>`;
    const gl = `<ellipse cx="${f1(x - rr * .36)}" cy="${f1(y - rr * .4)}" rx="${f1(rr * .26)}" ry="${f1(rr * .15)}" fill="#fff" opacity=".85" transform="rotate(-35 ${f1(x - rr * .36)} ${f1(y - rr * .4)})"/><path d="M${f1(x + rr * .34)},${f1(y + rr * .74)}A${f1(rr * .82)},${f1(rr * .82)} 0 0 0 ${f1(x + rr * .78)},${f1(y + rr * .2)}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="${f1(rr * .1)}" stroke-linecap="round"/>`;
    if (kind === 'ice') return g(`<path d="M-6,-12Q0,-15 6,-12C7,-4 3,10 0,24C-3,10 -7,-4 -6,-12Z" fill="url(#${id})"/><path d="M-5.6,-7q5,4 11,-2M-5,-1q5,4 9.4,-2M-3.6,5q3.6,3 7,-2M-2.2,11q2.4,2 4.4,-2" stroke="#fff" stroke-opacity=".7" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M-3,-10q-1,8 1.4,18" stroke="#fff" stroke-opacity=".75" stroke-width="1.5" fill="none" stroke-linecap="round"/>`);
    if (kind === 'cone') { let c = ''; for (let k = 4; k >= 0; k--) for (let j = 0; j <= (k === 0 || k === 4 ? 1 : 2); j++) { const m = k === 0 || k === 4 ? 2 : 3, cx = (j - (m - 1) / 2) * 6.4, cy = -8 + k * 5.4; c += `<path d="M${f1(cx - 4.6)},${f1(cy - 2)}Q${f1(cx)},${f1(cy - 6)} ${f1(cx + 4.6)},${f1(cy - 2)}Q${f1(cx + 3)},${f1(cy + 5)} ${f1(cx)},${f1(cy + 6)}Q${f1(cx - 3)},${f1(cy + 5)} ${f1(cx - 4.6)},${f1(cy - 2)}Z" fill="url(#coneG)" stroke="#4d2c14" stroke-width=".7"/><path d="M${f1(cx - 2.4)},${f1(cy + 3.6)}q2.4,2 4.8,0" stroke="#fff" stroke-opacity=".8" stroke-width="1.3" fill="none" stroke-linecap="round"/>`; } return g(`<path d="M-9,-6Q0,-18 9,-6Q12,8 0,20Q-12,8 -9,-6Z" fill="#5a3318"/>${c}`); }
    if (kind === 'house') return g(`<rect x="-9" y="-4" width="18" height="16" rx="1.4" fill="url(#${id})"/><path d="M-13,-1L0,-14L13,-1Z" fill="#8f2320"/><path d="M-13.6,-1.6Q-7,-10.6 0,-16Q7,-10.6 13.6,-1.6q-2.4,1.6 -4,-1q-2,1.2 -3.4,-1.6q-2,.8 -3,-2q-1.6,1 -3.2,0q-1.6,1 -3.2,0q-1,2.8 -3,2q-1.4,2.8 -3.4,1.6q-1.6,2.6 -3.8,1z" fill="#f6f9ff"/><rect x="-5" y="1" width="10" height="7.6" rx="1" fill="#ffe08a"/><path d="M0,1v7.6M-5,4.8h10" stroke="#8a4a1c" stroke-width="1"/><path d="M-7.6,-2v12" stroke="#fff" stroke-opacity=".4" stroke-width="1.3" stroke-linecap="round"/>`);
    if (kind === 'star') return g(`<path d="${Array.from({length: 10}, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? 7 : 15; return `${k ? 'L' : 'M'}${f1(Math.cos(a) * q)},${f1(Math.sin(a) * q)}`; }).join('')}Z" fill="url(#${id})" stroke="#fff3c9" stroke-width="1" stroke-linejoin="round"/><path d="M0,0V-14M0,0L13.6,-4.4M0,0L8.4,11.6M0,0L-8.4,11.6M0,0L-13.6,-4.4" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>`);
    const deco = [
      `<path d="M${f1(x - rr * .97)},${f1(y - rr * .1)}Q${f1(x)},${f1(y + rr * .34)} ${f1(x + rr * .97)},${f1(y - rr * .1)}L${f1(x + rr * .9)},${f1(y + rr * .4)}Q${f1(x)},${f1(y + rr * .86)} ${f1(x - rr * .9)},${f1(y + rr * .4)}Z" fill="#fff" opacity=".28"/><path d="M${f1(x - rr * .97)},${f1(y - rr * .1)}Q${f1(x)},${f1(y + rr * .34)} ${f1(x + rr * .97)},${f1(y - rr * .1)}M${f1(x - rr * .9)},${f1(y + rr * .4)}Q${f1(x)},${f1(y + rr * .86)} ${f1(x + rr * .9)},${f1(y + rr * .4)}" stroke="#ffe7a6" stroke-width="${f1(rr * .11)}" fill="none"/><path d="M${f1(x - rr * .7)},${f1(y + rr * .26)}l${f1(rr * .24)},${f1(rr * .22)} ${f1(rr * .24)},${f1(-rr * .1)} ${f1(rr * .22)},${f1(rr * .22)} ${f1(rr * .24)},${f1(-rr * .22)} ${f1(rr * .24)},${f1(rr * .1)} ${f1(rr * .22)},${f1(-rr * .24)}" stroke="#fff" stroke-width="${f1(rr * .09)}" fill="none" stroke-linejoin="round"/>`,
      `<g stroke="#fff" stroke-width="${f1(rr * .1)}" stroke-linecap="round" opacity=".88"><path d="${[0, 60, 120].map(d => { const a = (d + 90) * Math.PI / 180, q = rr * .56; return `M${f1(x - Math.cos(a) * q)},${f1(y + rr * .1 - Math.sin(a) * q)}L${f1(x + Math.cos(a) * q)},${f1(y + rr * .1 + Math.sin(a) * q)}`; }).join('')}${[0, 1, 2, 3, 4, 5].map(k => { const a = (k * 60 + 90) * Math.PI / 180, p = [x + Math.cos(a) * rr * .36, y + rr * .1 + Math.sin(a) * rr * .36]; return [-.6, .6].map(e => `M${f1(p[0])},${f1(p[1])}l${f1(Math.cos(a + e) * rr * .2)},${f1(Math.sin(a + e) * rr * .2)}`).join(''); }).join('')}" fill="none"/></g>`,
      `<g fill="#fff" opacity=".8">${[-.6, -.2, .2, .6].map(q => `<circle cx="${f1(x + rr * q)}" cy="${f1(y + rr * (.34 - q * q * .5))}" r="${f1(rr * .1)}"/>`).join('')}</g><path d="M${f1(x - rr * .95)},${f1(y - rr * .2)}Q${f1(x)},${f1(y + rr * .2)} ${f1(x + rr * .95)},${f1(y - rr * .2)}" stroke="#ffe7a6" stroke-width="${f1(rr * .14)}" fill="none"/>`,
      ''][i % 4];
    return ball + deco + gl;
  }

  function tree() {
    const r = rng(1231);
    let clips = '', body = '';
    TIERS.forEach((_, k) => { clips += `<clipPath id="tc${k}"><path d="${GEOMS[k].d}"/></clipPath>`; });
    for (let k = TIERS.length - 1; k >= 0; k--) {
      const [yt, yb, w] = TIERS[k], g = GEOMS[k];
      body += `<path d="${g.d}" fill="url(#tierG)"/>`;
      // складки между фестонами
      let folds = '';
      g.pts.forEach(([x, y], j) => {
        if (j === 0 || j === g.pts.length - 1) return;
        const sx = CX + (x - CX) * .3, sy = yt + (yb - yt) * .46;
        folds += `<path d="M${f1(sx)},${f1(sy)} Q${f1(CX + (x - CX) * .78)},${f1(yb - (yb - yt) * .16)} ${f1(x)},${f1(y + 4)}"/>`;
      });
      body += `<g clip-path="url(#tc${k})"><path d="${g.d}" fill="url(#tierV)"/>
        <g fill="none" stroke="#0b3a26" stroke-opacity=".3" stroke-width="2.4" stroke-linecap="round">${folds}</g>
        <g fill="none" stroke="#7fd6a0" stroke-opacity=".18" stroke-width="2" stroke-linecap="round" transform="translate(-3,-2)">${folds}</g>
        ${needles(yt, yb, w, r)}
        <path d="${g.ice}" fill="#0a3a25" opacity=".34" transform="translate(0,-4.4)"/><path d="${g.ice}" fill="url(#iceTop)"/>
        <g fill="none" stroke="#9db2e2" stroke-opacity=".6" stroke-width="2.2" stroke-linecap="round">${g.mids.map(([x, y], j) => { const q = Math.abs(g.pts[j][0] - g.pts[j + 1][0]) * .3; return `<path d="M${f1(x - q)},${f1(y - 3.4)}q${f1(q)},3.6 ${f1(q * 2)},0"/>`; }).join('')}</g>
        <g fill="#fff" opacity=".9">${g.mids.map(([x, y], j) => `<circle cx="${f1(x - 6 + (j * 5) % 11)}" cy="${f1(y - 9 - (j * 3) % 4)}" r="${(j % 3) * .3 + .8}"/>`).join('')}</g>
        ${k > 0 ? `<path d="${GEOMS[k - 1].d}" fill="#04170e" opacity=".42" transform="translate(0,12)"/>` : ''}
      </g>`;
    }
    // бусы: золотые провисающие нитки
    let beads = '';
    [[1, .46, 1], [2, .4, -1], [3, .42, 1], [4, .38, -1], [5, .4, 1]].forEach(([k, v, s]) => {
      const [yt, yb, w] = TIERS[k], y = yt + (yb - yt) * v, h = halfAt(yt, yb, w, v) * .9;
      const x0 = CX - h * s, x1 = CX + h * .6 * s, y1 = y + 24;
      beads += `<path d="M${f1(x0)},${f1(y)} Q${f1((x0 + x1) / 2)},${f1(y1 + 30)} ${f1(x1)},${f1(y1)}" />`;
    });
    // шары: внутри ярусов и подвешенные под фестонами
    const colors = [['#ff4136', '#7d0c10'], ['#ffd25a', '#9c6510'], ['#4c8dff', '#12307d'], ['#f3f6fc', '#7f8aa6'], ['#e0457b', '#6b0d33']];
    const spots = [];
    let tries = 0;
    // сначала подвески под фестонами, потом шары внутри ярусов — чтобы никто никого не закрывал
    [1, 2, 3, 4].forEach(k => {
      const m = GEOMS[k].mids, js = k < 3 ? [1] : [1, m.length - 2];
      if (k === 2) js.push(m.length - 2);
      js.forEach(j => { if (m[j]) spots.push([m[j][0], m[j][1] + 17, 1]); });
    });
    while (spots.length < 25 && tries++ < 2400) {
      const k = 1 + Math.floor(r() * 5), [yt, yb, w] = TIERS[k], v = .5 + r() * .26, y = yt + (yb - yt) * v, h = halfAt(yt, yb, w, v) * .76;
      const x = CX + (r() * 2 - 1) * h;
      if (spots.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.15) < 56)) continue;
      spots.push([x, y, 0]);
    }
    const kinds = ['ball', 'ice', 'star', 'ice', 'cone', 'star', 'ball', 'ball', 'ball', 'house', 'ball', 'ball', 'cone', 'ball', 'ball', 'ice', 'ball', 'house', 'ball', 'ball', 'cone', 'ball', 'ball', 'star', 'ball'];
    let orn = '';
    spots.forEach(([x, y, hang], i) => {
      const kind = kinds[i % kinds.length], [c1, c2] = kind === 'ice' ? ['#cfe6ff', '#5f93da'] : kind === 'star' ? ['#ffd25a', '#b5780f'] : colors[(i * 3) % colors.length], rr = kind === 'ball' ? 14 + r() * 4.6 : 14, id = `ob${i}`;
      const top = kind === 'ball' ? rr : kind === 'cone' ? 14 : kind === 'house' ? 14 : kind === 'star' ? 15 : 13, th = hang ? 9 : 5 + r() * 5;
      orn += `<g class="orn" style="--d:${(r() * 3).toFixed(2)}s;--t:${(3.5 + r() * 2.5).toFixed(1)}s">
        <path d="M${f1(x)},${f1(y - top - th)} v${f1(th)}" stroke="#e9d9a8" stroke-width="1"/>
        <radialGradient id="${id}" cx="34%" cy="30%" r="78%"><stop offset="0" stop-color="#fff"/><stop offset=".2" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
        <circle cx="${f1(x)}" cy="${f1(y - top - 5)}" r="2" fill="none" stroke="#d9ac4a" stroke-width="1.1"/><rect x="${f1(x - 4)}" y="${f1(y - top - 4)}" width="8" height="5.4" rx="1.4" fill="url(#capG)"/>${toy(kind, x, y, rr, id, i)}</g>`;
    });
    const defs = `<defs>${clips}
      <linearGradient id="tierG" x1="0" x2="1"><stop offset="0" stop-color="#3fa86c"/><stop offset=".45" stop-color="#23824f"/><stop offset=".75" stop-color="#17663e"/><stop offset="1" stop-color="#0e4a2d"/></linearGradient>
      <linearGradient id="tierV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03170d" stop-opacity=".35"/><stop offset=".5" stop-color="#03170d" stop-opacity="0"/><stop offset="1" stop-color="#b8ffd2" stop-opacity=".1"/></linearGradient>
      <linearGradient id="iceTop" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef3ff"/><stop offset="1" stop-color="#c7d3f0"/></linearGradient>
      <linearGradient id="trunkG" x1="0" x2="1"><stop offset="0" stop-color="#8a5a35"/><stop offset="1" stop-color="#3a2212"/></linearGradient>
      <linearGradient id="coneG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c58a50"/><stop offset="1" stop-color="#7d4a22"/></linearGradient>
      <linearGradient id="capG" x1="0" x2="1"><stop offset="0" stop-color="#b9862a"/><stop offset=".5" stop-color="#ffe6a0"/><stop offset="1" stop-color="#9a6a1c"/></linearGradient>
      <linearGradient id="beadG" x1="0" x2="1"><stop offset="0" stop-color="#ffe6a0"/><stop offset="1" stop-color="#c99a2e"/></linearGradient>
      <radialGradient id="moundG" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#f7f9ff"/><stop offset=".7" stop-color="#d5def3"/><stop offset="1" stop-color="#b9c7e6" stop-opacity="0"/></radialGradient>
    </defs>`;
    return `${defs}
      <ellipse cx="300" cy="716" rx="290" ry="40" fill="url(#moundG)"/>
      <ellipse cx="300" cy="704" rx="170" ry="14" fill="#0b1838" opacity=".3"/>
      <g class="tb"><rect x="282" y="660" width="36" height="48" rx="4" fill="url(#trunkG)"/>
      ${body}
      <g fill="none" stroke="url(#beadG)" stroke-width="4.4" stroke-dasharray="0 9" stroke-linecap="round">${beads}</g>
      ${orn}</g>
      <path d="M268,712 q32,-14 64,0 q-12,10 -32,10 q-20,0 -32,-10z" fill="#f4f7ff"/>`;
  }

  /* ================= гирлянда и звезда (отдельный слой поверх ёлки) ================= */
  const BULB = ['#ff3b30', '#ffb21f', '#35d07f', '#3d8bff', '#ff5fb0'];
  function lights() {
    const r = rng(77);
    let wires = '', bulbs = '';
    const strands = [];
    [[5, .7, 1], [4, .68, -1], [3, .66, 1], [2, .64, -1], [1, .62, 1]].forEach(([k, v, dir], si) => {
      const [yt, yb, w] = TIERS[k], y = yt + (yb - yt) * v, h = halfAt(yt, yb, w, v) * .97;
      const xa = CX - h * dir, xb = CX + h * dir, ya = y - 10 * dir, yb2 = y + 10 * dir, cy = Math.max(ya, yb2) + 42;
      const d = `M${f1(xa)},${f1(ya)} Q${CX},${f1(cy)} ${f1(xb)},${f1(yb2)}`;
      wires += `<path id="wire${si}" d="${d}"/>`;
      const n = Math.round(h / 21);
      const list = [];
      for (let i = 1; i < n; i++) {
        const t = i / n, x = (1 - t) ** 2 * xa + 2 * (1 - t) * t * CX + t * t * xb, yy = (1 - t) ** 2 * ya + 2 * (1 - t) * t * cy + t * t * yb2;
        const tx = 2 * (1 - t) * (CX - xa) + 2 * t * (xb - CX), ty = 2 * (1 - t) * (cy - ya) + 2 * t * (yb2 - cy);
        const ang = Math.atan2(ty, tx) * 57.3 * .35 + (r() - .5) * 18, ci = (si * 3 + i) % BULB.length, c = BULB[ci];
        bulbs += `<g class="lb off" data-s="${si}" data-t="${t.toFixed(3)}" transform="translate(${f1(x)},${f1(yy)}) rotate(${f1(ang)})" style="--c:${c};--d:${(r() * 2).toFixed(2)}s;--tw:${(1.3 + r() * 1.6).toFixed(2)}s">
          <circle class="glow" cy="12" r="24" fill="url(#bg${ci})"/>
          <rect x="-3.2" y="-1" width="6.4" height="6" rx="1.4" fill="#1f3a2a"/>
          <path class="glass" d="M0,4 C6,6.5 7,14 0,21 C-7,14 -6,6.5 0,4Z" fill="${c}"/>
          <ellipse cx="-2" cy="10" rx="1.4" ry="3.4" fill="#fff" opacity=".55"/></g>`;
        list.push(t);
      }
      strands.push({id: `wire${si}`, dir});
    });
    const S = (R, k) => Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * k : R; return [f1(300 + Math.cos(a) * rr), f1(86 + Math.sin(a) * rr)]; });
    const outer = S(46, .42);
    let facets = '';
    for (let i = 0; i < 10; i++) {
      const p = outer[i], q = outer[(i + 1) % 10];
      facets += `<polygon class="${i % 2 ? 'fd' : 'fl'}" points="300,86 ${p.join(',')} ${q.join(',')}"/>`;
    }
    const rays = Array.from({length: 16}, (_, i) => `<path d="M300,86 L${f1(300 + Math.cos(i * Math.PI / 8) * (i % 2 ? 120 : 190))},${f1(86 + Math.sin(i * Math.PI / 8) * (i % 2 ? 120 : 190))}" />`).join('');
    return {svg: `<defs>
        <radialGradient id="starGlow"><stop offset="0" stop-color="#ffd0c4" stop-opacity=".95"/><stop offset=".35" stop-color="#ff5a4a" stop-opacity=".45"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient>
        <radialGradient id="sparkG"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fff2b0"/><stop offset=".6" stop-color="#ffc94a" stop-opacity=".5"/><stop offset="1" stop-color="#ffc94a" stop-opacity="0"/></radialGradient>
        ${BULB.map((c, i) => `<radialGradient id="bg${i}"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".2" stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
        <linearGradient id="rayG"><stop offset="0" stop-color="#fff2d0" stop-opacity=".7"/><stop offset="1" stop-color="#fff2d0" stop-opacity="0"/></linearGradient>
      </defs>
      <g class="wires" fill="none" stroke="#0a2d1d" stroke-opacity=".7" stroke-width="1.3">${wires}</g>
      ${bulbs}
      <g class="star-wrap">
        <circle class="star-glow" cx="300" cy="86" r="150" fill="url(#starGlow)"/>
        <g class="star-rays" stroke="url(#rayG)" stroke-width="5" stroke-linecap="round">${rays}</g>
        <circle class="star-ring" cx="300" cy="86" r="50" fill="none" stroke="#ffe1d6" stroke-width="4"/>
        <path d="M296,128 L300,150 L304,128Z" fill="url(#capG)"/><circle cx="300" cy="134" r="7" fill="url(#capG)"/>
        <polygon points="${outer.map(p => p.join(',')).join(' ')}" fill="none" stroke="#d9a238" stroke-width="7" stroke-linejoin="round"/>
        <g class="star-facets">${facets}</g>
        <polygon points="${outer.map(p => p.join(',')).join(' ')}" fill="none" stroke="#ffe08a" stroke-width="2.2" stroke-linejoin="round"/>
      </g>
      <g class="spark" opacity="0"><circle r="26" fill="url(#sparkG)"/><circle r="4" fill="#fff"/></g>`, strands};
  }

  /* ================= фон: зимняя ночь, деревня, лес ================= */
  function scene(opts = {}) {
    const r = rng(2027), A = window.Art;
    const soft = (cx, cy, rx, ry, id) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
    // дальние холмы, на них храм и дымчатый лес. На узком экране края рисунка не видны — всё важное ближе к середине
    const chx = opts.narrow ? 800 : 1180, chy = opts.narrow ? 590 : 568;
    const nearCh = x => Math.abs(x - chx - 16) < 74;
    let back = '';
    for (let x = -14; x < 1620; x += 19 + r() * 20) back += A.fir('B', Math.floor(r() * A.FIRV), x, 606 + r() * 10, (46 + r() * 44) * (nearCh(x) ? .62 : 1), r() < .5);
    const far = `<path d="M0,600 C200,560 380,540 560,575 C760,612 900,548 1100,560 C1300,572 1450,540 1600,566 L1600,900 L0,900Z" fill="url(#farG)"/>
      <path d="M0,602 C200,562 380,542 560,577 C760,614 900,550 1100,562 C1300,574 1450,542 1600,568" fill="none" stroke="#8ba6e8" stroke-opacity=".4" stroke-width="2"/>
      ${A.church(chx, chy)}${soft(chx + 14, chy + 5, 78, 11, 'farSnow')}${back}<rect x="0" y="540" width="1600" height="130" fill="url(#mistG)"/>`;
    // лес на среднем плане
    const firs = [];
    for (let x = -20; x < 1640; x += 25 + r() * 24) firs.push([x, 650 + r() * 20, (66 + r() * 58) * (nearCh(x) ? .66 : 1)]);
    const forest = `<path d="M0,640 C300,620 600,650 900,632 C1200,616 1400,640 1600,628 L1600,900 L0,900Z" fill="#1a2f63"/>` +
      firs.sort((a, b) => a[1] - b[1]).map(([x, y, h]) => A.fir('M', Math.floor(r() * A.FIRV), x, y, h, r() < .5)).join('');
    // деревня
    const midSnow = `<path d="M0,690 C180,672 360,696 560,684 C760,672 840,694 1040,682 C1240,670 1420,692 1600,680 L1600,900 L0,900Z" fill="url(#snowG3)"/>
      <path d="M0,691 C180,673 360,697 560,685 C760,673 840,695 1040,683 C1240,671 1420,693 1600,681" fill="none" stroke="#dfe8ff" stroke-opacity=".7" stroke-width="2.4"/>
      ${soft(160, 740, 230, 34, 'liftG')}${soft(760, 736, 190, 30, 'liftG')}${soft(1440, 738, 220, 34, 'liftG')}${soft(640, 750, 170, 18, 'dipG')}${soft(980, 748, 180, 18, 'dipG')}`;
    const village = midSnow + A.izba(300, 712, 112, 56, false, r) + A.izba(530, 705, 84, 48, true, r) + A.fence(428, 512, 714, r) +
      A.izba(1010, 705, 84, 48, false, r) + A.izba(1200, 714, 116, 58, true, r) + A.fence(1110, 1180, 714, r) +
      // жители: кот в окне и снегири (класс live — их находит клик)
      (opts.narrow ? A.cat(1052, 696.4) : A.cat(1283.5, 700.4)) + A.bird(450, 690, .31, 1) + A.bird(487, 690, .31, -1) + A.bird(1146, 690, .31, -1);
    // уголок в подвале сайта: следы от избы, снеговик, санки с мандаринами и заяц за сугробом
    let cozy = '';
    if (opts.cozy) {
      let steps = '';
      for (let i = 0; i < 13; i++) { const t = i / 12, x = 590 + 92 * t + Math.sin(t * 3) * 22, y = 728 + 92 * t, k = .55 + t * .6; steps += `<g transform="translate(${f1(x + (i % 2 ? 5 : -5) * k)},${f1(y)}) scale(${f1(k * 10) / 10})"><ellipse rx="4.4" ry="2.5" fill="#7c92cf"/><path d="M-4.4,.4a4.4,2.5 0 0 0 8.8,0" fill="none" stroke="#fff" stroke-width="1"/></g>`; }
      // когда всё найдено, из леса по светящимся следам приходит коза (класс aurora-on на странице)
      let trail = ''; for (let i = 0; i < 17; i++) { const t = i / 16, x = 742 - 250 * t + 210 * t * t - 64 * Math.sin(t * 3.1) , y = 694 + 148 * t ** 1.15, k = .34 + t * .62; trail += `<g transform="translate(${f1(x + (i % 2 ? 4 : -4) * k)},${f1(y)}) scale(${f1(k * 100) / 100})"><ellipse rx="17" ry="9" fill="url(#kidG)"/><path d="M-3.600,-1.600q2.400,-2.600 3,.6q-.4,2.600 -3,2.200zM3.600,-1.600q-2.400,-2.600 -3,.6q.4,2.600 3,2.200z" fill="#fff6cf"/></g>`; }
      cozy = `<g opacity=".8">${steps}</g><g class="kid-path"><radialGradient id="kidG"><stop offset="0" stop-color="#ffd25a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd25a" stop-opacity="0"/></radialGradient>${trail}</g><g class="live" data-k="kid">${A.at(632, 846, .74, A.kidSvg())}</g>${A.snowman(752, 838, .88)}${A.sled(880, 840, .9)}${A.hare(1081, 827, opts.narrow ? -50 : 0)}${A.bird(970, 852, .36, -1)}`;
    }
    // сугробы на переднем плане и искорки
    let glints = '';
    for (let i = 0; i < 90; i++) glints += `<circle class="glint" cx="${f1(r() * 1600)}" cy="${f1(790 + r() * 110)}" r="${f1(.8 + r() * 1.4)}" style="--gd:${(r() * 4).toFixed(1)}s;--gt:${(1.5 + r() * 2.5).toFixed(1)}s"/>`;
    const ground = `<path d="M0,770 C260,742 520,770 800,758 C1080,746 1340,772 1600,752 L1600,900 L0,900Z" fill="url(#snowG2)"/>
      <path d="M0,771 C260,743 520,771 800,759 C1080,747 1340,773 1600,753" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.4"/>
      ${soft(330, 782, 230, 20, 'liftG')}${soft(1180, 778, 250, 20, 'liftG')}${soft(620, 806, 220, 18, 'dipG')}${soft(1430, 800, 200, 18, 'dipG')}
      <path d="M0,820 C300,790 560,836 860,812 C1140,790 1400,830 1600,806 L1600,900 L0,900Z" fill="url(#snowG1)"/>
      <path d="M0,821 C300,791 560,837 860,813 C1140,791 1400,831 1600,807" fill="none" stroke="#fff" stroke-width="2.6"/>
      ${soft(300, 832, 260, 24, 'liftG')}${soft(1120, 834, 280, 24, 'liftG')}${soft(620, 862, 260, 22, 'dipG')}${soft(1420, 858, 240, 22, 'dipG')}
      <g fill="none" stroke="#a9bbe6" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"><path d="M180,850q60,-10 120,0M240,862q50,-8 96,0M470,872q70,-10 130,1M1180,856q60,-9 130,1M1250,869q44,-7 84,0M1370,846q50,-8 92,0M560,786q44,-7 88,0M1300,790q50,-8 96,0M240,796q40,-7 84,0"/></g>${cozy}${glints}`;
    // большие ели по краям кадра
    const front = A.fir('F', 1, -44, 912, 420) + A.fir('F', 0, 78, 896, 560) + A.fir('F', 0, 1650, 916, 440, true) + A.fir('F', 1, 1534, 898, 580, true);
    return `<defs>
        <linearGradient id="farG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#35529a"/><stop offset=".3" stop-color="#1e3369"/></linearGradient>
        <linearGradient id="mistG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f9ce0" stop-opacity="0"/><stop offset=".72" stop-color="#7f9ce0" stop-opacity=".26"/><stop offset="1" stop-color="#7f9ce0" stop-opacity=".1"/></linearGradient>
        <linearGradient id="snowG1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f8ff"/><stop offset="1" stop-color="#c3cfee"/></linearGradient>
        <linearGradient id="snowG3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9bce6"/><stop offset=".25" stop-color="#7a91cb"/></linearGradient>
        <linearGradient id="snowG2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7e0f6"/><stop offset="1" stop-color="#9fb0da"/></linearGradient>
        <radialGradient id="liftG"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <radialGradient id="dipG"><stop offset="0" stop-color="#7f95d2" stop-opacity=".24"/><stop offset="1" stop-color="#6b82c4" stop-opacity="0"/></radialGradient>
        <radialGradient id="farSnow"><stop offset="0" stop-color="#b9caf3" stop-opacity=".85"/><stop offset="1" stop-color="#6f8ad0" stop-opacity="0"/></radialGradient>
      </defs>
      ${opts.noMoon ? '' : `<g class="sc-moon">${A.moon(1290, 170)}</g>`}
      ${far}${forest}${village}${ground}${opts.noFront ? '' : `<g class="sc-front">${front}</g>`}`.replace(/(id="|url\(#)(farG|mistG|farSnow|liftG|dipG|snowG\d)/g, `$1${opts.id || 's'}-$2`);
  }

  return {GIFTS, bowSvg, installDefs, gift, tree, lights, scene, snowPoints};
})();
