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
    }).join('') + GIFTS.map((g, i) => `<linearGradient id="gr${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".25" stop-color="${g.r}"/><stop offset="1" stop-color="${g.r}"/></linearGradient>`).join('');
  }
  function installDefs() {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('width', 0); s.setAttribute('height', 0); s.setAttribute('aria-hidden', 'true');
    s.style.position = 'absolute';
    s.innerHTML = `<defs>${patternDefs()}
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
      <ellipse cx="${f1(cx + DX / 2)}" cy="${by1 - 1}" rx="58" ry="6" fill="#0a1530" opacity=".35"/>
      ${face([[bx1, by0], pt(bx1, by0, 1), pt(bx1, by1, 1), [bx1, by1]], P)}
      ${face([[bx1, by0], pt(bx1, by0, 1), pt(bx1, by1, 1), [bx1, by1]], 'url(#shadeSide)')}
      ${face([pt(bx1, by0, t0), pt(bx1, by0, t1), pt(bx1, by1, t1), pt(bx1, by1, t0)], R)}
      ${face([pt(bx1, by0, t0), pt(bx1, by0, t1), pt(bx1, by1, t1), pt(bx1, by1, t0)], '#000', 'opacity=".22"')}
      <rect x="${bx0}" y="${by0}" width="${bx1 - bx0}" height="${by1 - by0}" fill="${P}"/>
      <rect x="${bx0}" y="${by0}" width="${bx1 - bx0}" height="${by1 - by0}" fill="url(#shadeFront)"/>
      <rect x="${cx - rw}" y="${by0}" width="${rw * 2}" height="${by1 - by0}" fill="${R}"/>
      <rect x="${cx - rw + 1.5}" y="${by0}" width="2" height="${by1 - by0}" fill="#fff" opacity=".35"/>
      <rect x="${bx0}" y="${ly1 - 1}" width="${bx1 - bx0 + DX * .2}" height="5" fill="#000" opacity=".2"/>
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
        <path d="M${f1(kx - 2)},${f1(ky + 1)} L${f1(kx - 13)},${f1(ky + 21)} L${f1(kx - 8)},${f1(ky + 18)} L${f1(kx - 6)},${f1(ky + 24)} L${f1(kx + 2)},${f1(ky + 2)}Z" fill="${g.r}"/>
        <path d="M${f1(kx + 1)},${f1(ky + 1)} L${f1(kx + 12)},${f1(ky + 19)} L${f1(kx + 13)},${f1(ky + 13)} L${f1(kx + 18)},${f1(ky + 16)} L${f1(kx + 5)},${f1(ky)}Z" fill="${g.r}"/>
        <path d="M${f1(kx)},${f1(ky)} C${f1(kx - 10)},${f1(ky - 19)} ${f1(kx - 30)},${f1(ky - 18)} ${f1(kx - 26)},${f1(ky - 5)} C${f1(kx - 23)},${f1(ky + 3)} ${f1(kx - 10)},${f1(ky + 2)} ${f1(kx)},${f1(ky)}Z" fill="${R}" stroke="#000" stroke-opacity=".15" stroke-width="1"/>
        <path d="M${f1(kx)},${f1(ky)} C${f1(kx + 10)},${f1(ky - 19)} ${f1(kx + 30)},${f1(ky - 18)} ${f1(kx + 26)},${f1(ky - 5)} C${f1(kx + 23)},${f1(ky + 3)} ${f1(kx + 10)},${f1(ky + 2)} ${f1(kx)},${f1(ky)}Z" fill="${R}" stroke="#000" stroke-opacity=".15" stroke-width="1"/>
        <path d="M${f1(kx - 3)},${f1(ky - 2)} C${f1(kx - 10)},${f1(ky - 12)} ${f1(kx - 22)},${f1(ky - 12)} ${f1(kx - 21)},${f1(ky - 5)}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M${f1(kx + 3)},${f1(ky - 2)} C${f1(kx + 10)},${f1(ky - 12)} ${f1(kx + 22)},${f1(ky - 12)} ${f1(kx + 21)},${f1(ky - 5)}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="${f1(kx)}" cy="${f1(ky)}" rx="6.5" ry="5.2" fill="${g.r}" stroke="#000" stroke-opacity=".15"/>
        <ellipse cx="${f1(kx - 1.8)}" cy="${f1(ky - 1.6)}" rx="2.6" ry="1.6" fill="#fff" opacity=".55"/>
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
        <path d="${g.ice}" fill="url(#iceTop)"/>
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
    while (spots.length < 16 && tries++ < 900) {
      const k = 1 + Math.floor(r() * 5), [yt, yb, w] = TIERS[k], v = .5 + r() * .3, y = yt + (yb - yt) * v, h = halfAt(yt, yb, w, v) * .72;
      const x = CX + (r() * 2 - 1) * h;
      if (spots.some(([a, b]) => Math.hypot(a - x, b - y) < 58)) continue;
      spots.push([x, y, 0]);
    }
    [2, 3, 4, 5].forEach(k => {
      const m = GEOMS[k].mids;
      [1, m.length - 2].forEach(j => { if (m[j]) spots.push([m[j][0], m[j][1] + 26, 1]); });
    });
    let orn = '';
    spots.forEach(([x, y, hang], i) => {
      const [c1, c2] = colors[i % colors.length], rr = hang ? 13 : 13 + r() * 5, id = `ob${i}`;
      const th = hang ? 24 : 6 + r() * 6;
      orn += `<g class="orn" style="--d:${(r() * 3).toFixed(2)}s;--t:${(3.5 + r() * 2.5).toFixed(1)}s">
        <path d="M${f1(x)},${f1(y - rr - th)} v${f1(th)}" stroke="#e9d9a8" stroke-width="1"/>
        <radialGradient id="${id}" cx="34%" cy="30%" r="78%"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
        <rect x="${f1(x - 4.5)}" y="${f1(y - rr - 5)}" width="9" height="6" rx="1.6" fill="url(#capG)"/>
        <circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="url(#${id})"/>`;
      if (i % 3 === 0) orn += `<path d="M${f1(x - rr * .97)},${f1(y + 1)} Q${f1(x)},${f1(y + rr * .42)} ${f1(x + rr * .97)},${f1(y + 1)}" stroke="#ffe7a6" stroke-opacity=".85" stroke-width="${f1(rr * .18)}" fill="none"/>`;
      if (i % 3 === 1) orn += `<g fill="#fff" opacity=".75"><circle cx="${f1(x - rr * .42)}" cy="${f1(y + rr * .18)}" r="1.5"/><circle cx="${f1(x)}" cy="${f1(y + rr * .34)}" r="1.5"/><circle cx="${f1(x + rr * .42)}" cy="${f1(y + rr * .18)}" r="1.5"/></g>`;
      orn += `<ellipse cx="${f1(x - rr * .36)}" cy="${f1(y - rr * .38)}" rx="${f1(rr * .24)}" ry="${f1(rr * .14)}" fill="#fff" opacity=".85" transform="rotate(-35 ${f1(x - rr * .36)} ${f1(y - rr * .38)})"/></g>`;
    });
    const defs = `<defs>${clips}
      <linearGradient id="tierG" x1="0" x2="1"><stop offset="0" stop-color="#3fa86c"/><stop offset=".45" stop-color="#23824f"/><stop offset=".75" stop-color="#17663e"/><stop offset="1" stop-color="#0e4a2d"/></linearGradient>
      <linearGradient id="tierV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03170d" stop-opacity=".35"/><stop offset=".5" stop-color="#03170d" stop-opacity="0"/><stop offset="1" stop-color="#b8ffd2" stop-opacity=".1"/></linearGradient>
      <linearGradient id="iceTop" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef3ff"/><stop offset="1" stop-color="#c7d3f0"/></linearGradient>
      <linearGradient id="trunkG" x1="0" x2="1"><stop offset="0" stop-color="#8a5a35"/><stop offset="1" stop-color="#3a2212"/></linearGradient>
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
    const r = rng(2027);
    const fir = (x, y, h, fill, snowy) => {
      const w = h * .42; let d = '', s = '';
      for (let k = 0; k < 4; k++) {
        const t = y - h + k * h * .22, b = t + h * .38, ww = w * (.45 + k * .2);
        d += `M${f1(x)},${f1(t)} L${f1(x + ww)},${f1(b)} L${f1(x - ww)},${f1(b)}Z`;
        if (snowy) s += `M${f1(x - ww * .55)},${f1(b - h * .05)} Q${f1(x)},${f1(b - h * .13)} ${f1(x + ww * .7)},${f1(b - h * .03)}`;
      }
      return `<path d="${d}" fill="${fill}"/>${snowy ? `<path d="${s}" stroke="${snowy}" stroke-width="${f1(h * .035)}" fill="none" stroke-linecap="round"/>` : ''}`;
    };
    // дальние холмы с церковью
    let far = `<path d="M0,600 C200,560 380,540 560,575 C760,612 900,548 1100,560 C1300,572 1450,540 1600,566 L1600,900 L0,900Z" fill="url(#farG)"/>`;
    const ch = (x, y) => `<g class="poke" data-k="church" fill="#2a3f78">
        <rect x="${x - 34}" y="${y - 40}" width="68" height="40"/><path d="M${x - 40},${y - 40} L${x},${y - 62} L${x + 40},${y - 40}Z" fill="#c9d6f2"/>
        <rect x="${x - 14}" y="${y - 86}" width="28" height="46"/><rect x="${x + 44}" y="${y - 30}" width="40" height="30"/>
        <path d="M${x - 16},${y - 86} C${x - 16},${y - 104} ${x},${y - 108} ${x},${y - 122} C${x},${y - 108} ${x + 16},${y - 104} ${x + 16},${y - 86}Z" fill="#3b5aa0"/>
        <path d="M${x},${y - 122} v-14 M${x - 5},${y - 131} h10" stroke="#e8c46a" stroke-width="2"/>
        <path d="M${x + 52},${y - 30} C${x + 52},${y - 42} ${x + 64},${y - 44} ${x + 64},${y - 52} C${x + 64},${y - 44} ${x + 76},${y - 42} ${x + 76},${y - 30}Z" fill="#3b5aa0"/>
        <rect class="win" x="${x - 4}" y="${y - 74}" width="8" height="12" rx="4" style="--wd:2.6s"/><rect class="win" x="${x - 20}" y="${y - 30}" width="8" height="12" rx="4" style="--wd:2.9s"/><rect class="win" x="${x + 12}" y="${y - 30}" width="8" height="12" rx="4" style="--wd:3.1s"/>
      </g>`;
    far += opts.narrow ? ch(800, 592) : ch(1180, 566); // на узком экране края рисунка не видны — всё важное ближе к середине
    // лес на среднем плане
    let forest = '';
    for (let x = -20; x < 1640; x += 22 + r() * 18) forest += fir(x, 652 + r() * 14, 60 + r() * 60, '#15295a', r() < .7 ? '#3c5592' : '');
    forest = `<path d="M0,640 C300,620 600,650 900,632 C1200,616 1400,640 1600,628 L1600,900 L0,900Z" fill="#1a2f63"/>` + forest;
    // деревня: избы фасадом к нам — бревенчатый сруб с торцами брёвен, резной фронтон, наличники со ставнями
    const izba = (x, y, w, h, flip) => {
      const gh = w * .46, ry = y - h, logs = Math.floor(h / 8);
      let L = '', ends = '';
      for (let i = 0; i < logs; i++) {
        const ly = ry + 8 * i + 4;
        L += `<rect x="${x}" y="${f1(ly - 4)}" width="${w}" height="8" rx="4" fill="${i % 2 ? '#5b3b2b' : '#644231'}"/>`;
        ends += `<circle cx="${x - 2}" cy="${f1(ly)}" r="4.2"/><circle cx="${x + w + 2}" cy="${f1(ly)}" r="4.2"/>`;
      }
      const win = (wx, wy, ww, hh) => `<g>
          <rect x="${f1(wx - ww / 2 - 9)}" y="${f1(wy)}" width="9" height="${hh}" fill="#2f5fa8"/><rect x="${f1(wx + ww / 2)}" y="${f1(wy)}" width="9" height="${hh}" fill="#2f5fa8"/>
          <path d="M${f1(wx - ww / 2 - 4.5)},${f1(wy + 3)} v${hh - 6} M${f1(wx + ww / 2 + 4.5)},${f1(wy + 3)} v${hh - 6}" stroke="#f1f4fb" stroke-width="1.2"/>
          <rect class="win" x="${f1(wx - ww / 2)}" y="${f1(wy)}" width="${ww}" height="${hh}" style="--wd:${(2.4 + r() * 1.6).toFixed(2)}s"/>
          <path d="M${f1(wx)},${f1(wy)} v${hh} M${f1(wx - ww / 2)},${f1(wy + hh * .42)} h${ww}" stroke="#f1f4fb" stroke-width="1.6"/>
          <rect x="${f1(wx - ww / 2)}" y="${f1(wy)}" width="${ww}" height="${hh}" fill="none" stroke="#f1f4fb" stroke-width="2.4"/>
          <path d="M${f1(wx - ww / 2 - 4)},${f1(wy - 2)} Q${f1(wx)},${f1(wy - 16)} ${f1(wx + ww / 2 + 4)},${f1(wy - 2)}Z" fill="#f1f4fb"/>
          <circle cx="${f1(wx)}" cy="${f1(wy - 8)}" r="2" fill="#2f5fa8"/>
          <rect x="${f1(wx - ww / 2 - 5)}" y="${f1(wy + hh)}" width="${ww + 10}" height="4" fill="#f1f4fb"/>
          <path d="M${f1(wx - ww / 2 - 5)},${f1(wy + hh + 4)} q${f1((ww + 10) / 4)},5 ${f1((ww + 10) / 2)},0 q${f1((ww + 10) / 4)},5 ${f1((ww + 10) / 2)},0" fill="#f4f7ff"/></g>`;
      const chx = flip ? x + w * .2 : x + w * .72, chy = ry - gh * (flip ? .45 : .5);
      const nwin = w > 100 ? [x + w * .3, x + w * .7] : [x + w / 2];
      return `<g>
        <g class="poke" data-k="chimney"><rect x="${f1(chx)}" y="${f1(chy - 26)}" width="12" height="34" fill="#3b2c2e"/><rect x="${f1(chx - 2)}" y="${f1(chy - 30)}" width="16" height="6" rx="3" fill="#f4f7ff"/></g>
        <circle class="smoke" cx="${f1(chx + 6)}" cy="${f1(chy - 34)}" r="7" style="--sd:${(r() * 4).toFixed(1)}s"/>
        <circle class="smoke" cx="${f1(chx + 6)}" cy="${f1(chy - 34)}" r="6" style="--sd:${(2 + r() * 4).toFixed(1)}s"/>
        ${L}<g fill="#7a5340" stroke="#3a261c" stroke-width="1.2">${ends}</g>
        <path d="M${x - 2},${ry} L${x + w / 2},${f1(ry - gh)} L${x + w + 2},${ry}Z" fill="#4a3127"/>
        <g stroke="#3a261c" stroke-width="1">${Array.from({length: 7}, (_, i) => { const bx = x + w * (i + 1) / 8; const top = ry - gh * (1 - Math.abs(bx - x - w / 2) / (w / 2 + 2)); return `<path d="M${f1(bx)},${f1(top + 2)} V${ry}"/>`; }).join('')}</g>
        <path d="M${f1(x + w / 2 - 9)},${f1(ry - gh * .38)} a9,9 0 0 1 18,0 v8 h-18z" fill="#f1f4fb"/>
        <path class="win" d="M${f1(x + w / 2 - 6)},${f1(ry - gh * .38)} a6,6 0 0 1 12,0 v6 h-12z" style="--wd:3s"/>
        <path d="M${x - 2},${ry} H${x + w + 2}" stroke="#f1f4fb" stroke-width="3"/>
        <path d="M${x + 2},${ry + 2} ${Array.from({length: 8}, (_, i) => `q${f1(w / 16)},7 ${f1(w / 8)},0`).join(' ')}" fill="none" stroke="#f1f4fb" stroke-width="2"/>
        <path d="M${x - 16},${ry + 8} L${x + w / 2},${f1(ry - gh - 8)} L${x + w + 16},${ry + 8}" fill="none" stroke="#2b1d1a" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M${x - 18},${ry + 2} L${x + w / 2},${f1(ry - gh - 14)} L${x + w + 18},${ry + 2}" fill="none" stroke="#f4f7ff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
        <g fill="#f4f7ff">${[.2, .55, .85].map(t => `<ellipse cx="${f1(x - 18 + (w / 2 + 18) * t)}" cy="${f1(ry + 2 - (gh + 16) * t + 5)}" rx="3" ry="5"/><ellipse cx="${f1(x + w + 18 - (w / 2 + 18) * t)}" cy="${f1(ry + 2 - (gh + 16) * t + 5)}" rx="3" ry="4"/>`).join('')}</g>
        <path d="M${f1(x + w / 2)},${f1(ry - gh - 16)} l-5,-9 h10z" fill="#e8c46a"/>
        ${nwin.map(wx => win(wx, y - h * .7, 20, 22)).join('')}
        <path d="M${x - 12},${y + 2} q${w / 2 + 12},-14 ${w + 24},0 v8 h${-w - 24}z" fill="#e4ebfb"/>
      </g>`;
    };
    const fence = (x0, x1, y) => {
      let p = '';
      for (let x = x0; x < x1; x += 10) p += `<rect x="${x}" y="${y - 20}" width="6" height="20" fill="#3a2a2a"/><path d="M${x - .5},${y - 20} q3.5,-5 7,0z" fill="#f4f7ff"/>`;
      return `<rect x="${x0}" y="${y - 14}" width="${x1 - x0}" height="3" fill="#2e1f1a"/>${p}`;
    };
    const midSnow = `<path d="M0,690 C180,672 360,696 560,684 C760,672 840,694 1040,682 C1240,670 1420,692 1600,680 L1600,900 L0,900Z" fill="url(#snowG3)"/>`;
    let village = midSnow + izba(300, 712, 112, 56) + fence(424, 520, 712) + izba(530, 704, 84, 44, true) + izba(1010, 704, 84, 44) + fence(1104, 1190, 712) + izba(1200, 714, 116, 58, true);
    // жители: кот в окне и снегири на заборах (класс live — их находит клик)
    const cat = (x, y) => `<g class="live" data-k="cat"><g fill="#17131c"><path d="M${x - 6.5},${y} q-1.2,-9 3,-11.5 h7 q4.2,2.5 3,11.5z"/><circle cx="${x}" cy="${y - 13}" r="5.2"/><path d="M${x - 5},${y - 15} l-.4,-6 4,2.4z M${x + 5},${y - 15} l.4,-6 -4,2.4z"/></g>
      <g class="cat-eyes" fill="#ffe27a"><ellipse cx="${x - 2}" cy="${y - 13.4}" rx="1.1" ry="1.4"/><ellipse cx="${x + 2}" cy="${y - 13.4}" rx="1.1" ry="1.4"/></g>
      <path class="cat-tail" d="M${x + 5},${y - 1} q6,0 4.4,-7" fill="none" stroke="#17131c" stroke-width="2.2" stroke-linecap="round"/></g>`;
    const bird = (x, y, dir, d) => `<g class="live" data-k="bird"><g class="bird" style="--bd:${d}s"><g transform="translate(${x},${y}) scale(${dir},1)">
      <path d="M-5,-4 L-13,-1 L-12,-3.4 L-6,-7.5Z" fill="#20222e"/><ellipse cx="0" cy="-6.4" rx="7" ry="6" fill="#7d8aa5"/><path d="M-1,-1 C5,-.4 8.4,-4 7.6,-9 C4,-10 0,-7 -1,-1Z" fill="#e2473a"/>
      <path d="M-6.5,-6 Q-3,-9.5 1,-8 Q-1,-3.4 -6,-3.6Z" fill="#343a4d"/><circle cx="5" cy="-11.4" r="4" fill="#191b25"/><path d="M8.2,-12 l3,1.4 -3,1.2z" fill="#191b25"/><circle cx="6.2" cy="-12.2" r=".8" fill="#fff"/><path d="M-1,-.8 v2 M2,-.8 v2" stroke="#3a2a2a" stroke-width="1"/></g></g></g>`;
    const life = (opts.narrow ? cat(1052, 704 - 44 * .7 + 22) + bird(808, 763, -1, 1.2) : cat(1200 + 116 * .7, 714 - 58 * .7 + 22)) + bird(455, 691, 1, 0) + bird(472, 691, -1, 2.3) + bird(1152, 691, -1, 4.1);
    // уголок в подвале сайта: следы от избы, снеговик и санки с мандаринами
    let cozy = '';
    if (opts.cozy) {
      let steps = '';
      for (let i = 0; i < 15; i++) { const t = i / 14, x = 590 + 118 * t + Math.sin(t * 3) * 22, y = 724 + 92 * t; steps += `<ellipse cx="${f1(x + (i % 2 ? 4 : -4))}" cy="${f1(y)}" rx="${f1(2.2 + t * 1.6)}" ry="${f1(1.2 + t)}"/>`; }
      const man = (x, y, c) => `<circle cx="${x}" cy="${y}" r="7.6" fill="#f58a1f"/><path d="M${x - 5},${y - 3.6} q3,-3.4 7,-2.4" stroke="#ffc07a" stroke-width="1.6" fill="none" stroke-linecap="round"/>${c ? `<path d="M${x},${y - 7} q5,-6 10,-3 q-4,5 -10,3z" fill="#2f8a52"/>` : ''}`;
      cozy = `<g fill="#8fa3d6" opacity=".75">${steps}</g>
        <ellipse cx="756" cy="836" rx="46" ry="7" fill="#8fa3d6" opacity=".45"/><ellipse cx="868" cy="838" rx="62" ry="6" fill="#8fa3d6" opacity=".4"/>
        <g class="live" data-k="snowman">
          <path d="M726,782 l-24,-16 m6,4 l-2,-9 m2,9 l-9,1 M786,782 l22,-19 m-6,5 l0,-9 m0,9 l9,-1" stroke="#4a3127" stroke-width="3" stroke-linecap="round" fill="none"/>
          <circle cx="756" cy="810" r="29" fill="url(#smG)"/><circle cx="756" cy="770" r="21" fill="url(#smG)"/><circle cx="756" cy="739" r="15.5" fill="url(#smG)"/>
          <path d="M742,751 q14,9 28,0 l1,7 q-15,9 -30,0z" fill="#d6322b"/><path d="M765,756 l9,24 -9,3 -6,-24z" fill="#d6322b"/><path d="M769,772 l-7,2.4 M771.6,777.6 l-7,2.4" stroke="#fff" stroke-width="1.6"/>
          <circle cx="750.5" cy="736" r="1.9" fill="#1a1622"/><circle cx="761.5" cy="736" r="1.9" fill="#1a1622"/><path d="M756,739.5 l15,3 -15,2.4z" fill="#f58a1f"/><path d="M749,745.4 q7,4.6 13,.4" stroke="#1a1622" stroke-width="1.5" fill="none" stroke-linecap="round"/>
          <circle cx="756" cy="766" r="2" fill="#1a1622"/><circle cx="756" cy="776" r="2" fill="#1a1622"/>
          <g class="sm-hat"><path d="M743,729 l3,-20 h20 l3,20z" fill="#5c6f9c"/><path d="M741,729 h30" stroke="#7d90bd" stroke-width="3.4" stroke-linecap="round"/><path d="M746,712 q10,-13 20,0" stroke="#8fa2cc" stroke-width="1.4" fill="none"/><path d="M746,710 q10,-6 20,0 l0,2 h-20z" fill="#f4f7ff"/></g>
        </g>
        <g class="poke" data-k="sled"><rect x="826" y="770" width="104" height="68" fill="transparent"/>${[[842, 808], [856, 808, 1], [870, 808], [884, 808, 1], [898, 808], [849, 797, 1], [863, 797], [877, 797, 1], [891, 797], [856, 786], [870, 786, 1], [884, 786]].map(q => `<g class="mand">${man(...q)}</g>`).join('')}
          <path d="M828,815 h84" stroke="#b5793f" stroke-width="6" stroke-linecap="round"/><path d="M842,818 v14 M898,818 v14 M870,818 v14" stroke="#7a4a24" stroke-width="4"/>
          <path d="M826,834 h84 q20,0 20,-20" stroke="#c8423a" stroke-width="4.4" fill="none" stroke-linecap="round"/></g>
        <g class="live" data-k="hare"${opts.narrow ? ' transform="translate(-56,0)"' : ''}><g class="hare"><g fill="#dfe6f8" stroke="#a9b8de" stroke-width="1.4"><path d="M1073,806 q-9,-28 -1,-32 q8,1 8,30z"/><path d="M1085,804 q2,-29 10,-29 q6,6 -3,32z"/><circle cx="1081" cy="817" r="15"/></g>
          <path d="M1074,800 q-5,-18 -1,-21 q4,3 4,20z M1087,799 q2,-18 6,-19 q2,5 -2,20z" fill="#eeb2bd"/><circle cx="1075.5" cy="814" r="2" fill="#1a1622"/><circle cx="1087" cy="814" r="2" fill="#1a1622"/><path d="M1079,820 h4.6 l-2.3,2.8z" fill="#d8707f"/></g>
          <linearGradient id="hareSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7ff"/><stop offset=".74" stop-color="#dfe7fb"/><stop offset="1" stop-color="#dfe7fb" stop-opacity="0"/></linearGradient><path d="M996,856 C1042,854 1046,803 1082,803 C1118,803 1124,854 1170,856Z" fill="url(#hareSnow)"/></g>`;
    }
    // сугробы на переднем плане и искорки
    let glints = '';
    for (let i = 0; i < 90; i++) glints += `<circle class="glint" cx="${f1(r() * 1600)}" cy="${f1(790 + r() * 110)}" r="${f1(.8 + r() * 1.4)}" style="--gd:${(r() * 4).toFixed(1)}s;--gt:${(1.5 + r() * 2.5).toFixed(1)}s"/>`;
    village += life;
    const ground = `<path d="M0,770 C260,742 520,770 800,758 C1080,746 1340,772 1600,752 L1600,900 L0,900Z" fill="url(#snowG2)"/>
      <path d="M0,820 C300,790 560,836 860,812 C1140,790 1400,830 1600,806 L1600,900 L0,900Z" fill="url(#snowG1)"/>${cozy}${glints}`;
    // большие ели по краям кадра
    const bigFir = (x, y, h) => {
      let d = '';
      for (let k = 0; k < 6; k++) {
        const t = y - h + k * h * .15, b = t + h * .26, ww = h * (.13 + k * .055), n = 5 + k;
        d += `<path d="M${x},${f1(t)} L${f1(x + ww)},${f1(b)} ${Array.from({length: n}, (_, j) => `L${f1(x + ww - (2 * ww) * (j + .5) / n)},${f1(b - 10)} L${f1(x + ww - 2 * ww * (j + 1) / n)},${f1(b)}`).join(' ')} Z" fill="#0d1d42"/>
          <path d="M${f1(x - ww * .8)},${f1(b - 6)} Q${x},${f1(b - h * .1)} ${f1(x + ww * .9)},${f1(b - 4)}" stroke="#dfe7fb" stroke-width="${f1(h * .028)}" fill="none" stroke-linecap="round"/>`;
      }
      return `<rect x="${x - 12}" y="${y - 10}" width="24" height="40" fill="#1a1420"/>${d}`;
    };
    const front = bigFir(70, 880, 520) + bigFir(-40, 900, 380) + bigFir(1540, 885, 540) + bigFir(1650, 905, 400);
    return `<defs>
        <radialGradient id="moonHalo"><stop offset="0" stop-color="#dbe7ff" stop-opacity=".35"/><stop offset="1" stop-color="#dbe7ff" stop-opacity="0"/></radialGradient>
        <radialGradient id="moonG" cx="40%" cy="38%" r="70%"><stop offset="0" stop-color="#fffdf2"/><stop offset="1" stop-color="#e3dcc0"/></radialGradient>
        <linearGradient id="farG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c4583"/><stop offset=".3" stop-color="#1e3369"/></linearGradient>
 <radialGradient id="smG" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef3ff"/><stop offset="1" stop-color="#b9c7e8"/></radialGradient>
        <linearGradient id="snowG1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f8ff"/><stop offset="1" stop-color="#c3cfee"/></linearGradient>
        <linearGradient id="snowG3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aaedb"/><stop offset=".25" stop-color="#6f86c0"/></linearGradient>
        <linearGradient id="snowG2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7e0f6"/><stop offset="1" stop-color="#9fb0da"/></linearGradient>
      </defs>
      ${opts.noMoon ? '' : `      <g class="sc-moon"><circle cx="1290" cy="170" r="210" fill="url(#moonHalo)"/>
      <circle class="poke" data-k="moon" cx="1290" cy="170" r="56" fill="url(#moonG)"/>
      <g fill="#b9b08f" opacity=".25"><circle cx="1272" cy="158" r="9"/><circle cx="1306" cy="184" r="6"/><circle cx="1300" cy="150" r="4"/></g>
      <g class="moon-face" fill="none" stroke="#8a7f55" stroke-width="3.4" stroke-linecap="round"><path d="M1262,160 q8,8 16,0 M1302,160 q8,8 16,0 M1272,184 q18,17 36,0"/><g stroke="none" fill="#e8a37c" opacity=".55"><circle cx="1256" cy="178" r="7"/><circle cx="1324" cy="178" r="7"/></g></g></g>`}
      ${far}${forest}${village}${ground}${opts.noFront ? '' : `<g class="sc-front">${front}</g>`}`.replace(/(id="|url\(#)(moonHalo|moonG|farG|smG|snowG\d)/g, `$1${opts.id || 's'}-$2`);
  }

  return {GIFTS, installDefs, gift, tree, lights, scene, snowPoints};
})();
