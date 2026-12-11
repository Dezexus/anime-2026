/* Рисунки жителей и построек. Каждый нарисован в своих координатах, точка (0,0) — место, где предмет стоит на снегу.
   Свет везде один: холодный сверху слева, тени синие, от окон — тёплый отсвет.
   Градиенты общие на всю страницу, их ставит Scene.installDefs(). */
window.Art = (() => {
  const f1 = n => +n.toFixed(1);
  const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // плавная кривая через точки
  function spline(p, closed = true) {
    const n = p.length, at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    let d = `M${f1(p[0][0])},${f1(p[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      d += `C${f1(b[0] + (c[0] - a[0]) / 6)},${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)},${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])},${f1(c[1])}`;
    }
    return d + (closed ? 'Z' : '');
  }
  // неровный снежный ком
  function blob(cx, cy, rx, ry, jit, seed, n = 11) {
    const r = rng(seed);
    return spline(Array.from({length: n}, (_, i) => { const a = i / n * Math.PI * 2, k = 1 + (r() - .5) * jit; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; }));
  }
  const at = (x, y, s, body, extra = '') => `<g transform="translate(${f1(x)},${f1(y)})${s === 1 ? '' : ` scale(${s})`}"${extra}>${body}</g>`;
  const stop = (o, c, a) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`;
  const lin = (id, v, ...s) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">${s.map(q => stop(...q)).join('')}</linearGradient>`;
  const rad = (id, cx, cy, r, ...s) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${s.map(q => stop(...q)).join('')}</radialGradient>`;

  /* ================= ели ================= */
  // ярусы из опущенных лап; на каждой лапе лежит подушка снега, правая сторона в тени
  function firShape(seed, n, fill, snow, shade, fat = 1, dense = 0) {
    const r = rng(seed); let out = '';
    const T = Array.from({length: n}, (_, k) => { const yt = -100 + k * (76 / n), w = (4 + 24 * ((k + 1) / n) ** .9) * (.93 + r() * .14); return [yt, yt + 12 + 12 * (k + 1) / n + 60 / n * .35, w]; });
    out += `<path d="M-2.2,-12 h4.4 l.8,14 h-6z" fill="#1c1526"/>`;
    for (let k = n - 1; k >= 0; k--) {
      const [yt, yb, w] = T[k], m = 2 + Math.round((k + 1) * (dense ? .95 : .7)), tips = [];
      for (let j = 0; j <= m; j++) { const u = 1 - 2 * j / m; tips.push([w * u + (j && j < m ? (r() - .5) * w / m * .7 : 0), yb + 4.2 * (1 - u * u) + (r() - .5) * 1.6]); }
      const seg = (a, b) => { const dx = a[0] - b[0], ny = Math.min(a[1], b[1]) - Math.min(4.4, dx * .42), mx = (a[0] + b[0]) / 2; return `Q${f1(a[0] - dx * .16)},${f1(ny + 1.6)} ${f1(mx)},${f1(ny)}Q${f1(b[0] + dx * .16)},${f1(ny + 1.6)} ${f1(b[0])},${f1(b[1])}`; };
      let d = `M0,${f1(yt)}C${f1(w * .2)},${f1(yt + (yb - yt) * .5)} ${f1(w * .58)},${f1(yb - (yb - yt) * .24)} ${f1(tips[0][0])},${f1(tips[0][1])}`;
      for (let j = 1; j <= m; j++) d += seg(tips[j - 1], tips[j]);
      const L = tips[m];
      d += `C${f1(-w * .58)},${f1(yb - (yb - yt) * .24)} ${f1(-w * .2)},${f1(yt + (yb - yt) * .5)} 0,${f1(yt)}Z`;
      out += `<path d="${d}" fill="${fill}"/>`;
      // тень справа
      const half = tips.filter(t => t[0] > w * .12);
      let s = `M${f1(w * .05)},${f1(yt + 2)}C${f1(w * .2)},${f1(yt + (yb - yt) * .5)} ${f1(w * .58)},${f1(yb - (yb - yt) * .24)} ${f1(tips[0][0])},${f1(tips[0][1])}`;
      for (let j = 1; j < half.length; j++) s += seg(half[j - 1], half[j]);
      out += `<path d="${s}L${f1(w * .12)},${f1(yb - 4)}Z" fill="${shade}"/>`;
      // снежные шапки на концах лап: лежат почти горизонтально и свисают наружу
      tips.forEach((t, j) => {
        if (r() < .12 && k > 1) return;
        const u = Math.max(-1, Math.min(1, t[0] / w)), edge = Math.abs(u) > .86, L = w / m * (edge ? .62 : .86 + r() * .3) * fat, an = edge ? Math.sign(u) * .66 : u * .5 + (r() - .5) * .16, th = Math.min(4.4, 1.9 + L * .3) * fat;
        const cx = edge ? t[0] - Math.sign(u) * L * .8 : t[0] * (.97 - .1 * Math.abs(u)), cy = edge ? t[1] - L * .62 - .5 : t[1] - th * .5 - 1.2 - Math.abs(u) * .6, p = (q, v) => [cx + q * L * Math.cos(an) - v * Math.sin(an), cy + q * L * Math.sin(an) + v * Math.cos(an)];
        out += `<path d="${spline([p(-1, .5), p(-.62, -th * .55), p(0, -th * (.85 + r() * .3)), p(.66, -th * .5), p(1, .6), p(.55, th * .36), p(.15, th * .04), p(-.3, th * .42), p(-.68, th * .12)])}" fill="${u > .22 ? snow[1] : snow[0]}"/>`;
      });
      if (k === 0) out += `<path d="M0,${f1(yt - .8)}q1.9,3 2.2,6.4q-1.1,1.5 -2.2,.5q-1.1,1 -2.2,-.5q.3,-3.4 2.2,-6.4z" fill="${snow[0]}"/>`;
    }
    return out;
  }
  const FIRV = 5;
  const firDefs = () => {
    let s = '';
    for (let i = 0; i < FIRV; i++) {
      s += `<g id="firB${i}">${firShape(311 + i * 97, 5 + i % 2, '#22407d', ['#6583c6', '#4a68ae'], '#1b3469')}</g>`;
      s += `<g id="firM${i}">${firShape(1511 + i * 131, 6 + i % 2, 'url(#aFirM)', ['#b7c7ee', '#7890cc'], '#0c1c42')}</g>`;
    }
    for (let i = 0; i < 2; i++) s += `<g id="firF${i}">${firShape(77 + i * 41, 9, 'url(#aFirF)', ['url(#aPad)', 'url(#aPadS)'], '#060f28', .86, 1)}</g>`;
    return s;
  };
  const fir = (kind, i, x, y, h, flip) => `<use href="#fir${kind}${i}" transform="translate(${f1(x)},${f1(y)}) scale(${(flip ? -1 : 1) * f1(h) / 100},${f1(h) / 100})"/>`;

  /* ================= изба ================= */
  function izba(x, y, w, h, flip, r) {
    const gh = w * .46, ry = y - h, cx = x + w / 2, n = Math.round(h / 8), lh = h / n;
    let logs = '', ends = '';
    for (let i = 0; i < n; i++) {
      const ly = ry + lh * i;
      logs += `<rect x="${x - 1}" y="${f1(ly)}" width="${w + 2}" height="${f1(lh + .3)}" rx="3.4" fill="url(#aLog${(i * 7 + n) % 3})"/>`;
      for (const ex of [x - 3, x + w + 3]) ends += `<circle cx="${ex}" cy="${f1(ly + lh / 2)}" r="4.7" fill="url(#aEnd)"/><circle cx="${f1(ex + .3)}" cy="${f1(ly + lh / 2 + .2)}" r="2.7" fill="none" stroke="#7d5136" stroke-width=".7"/><circle cx="${f1(ex + .3)}" cy="${f1(ly + lh / 2 + .2)}" r="1" fill="#7d5136"/>`;
    }
    // редкие трещинки на брёвнах
    let grain = ''; for (let i = 0; i < n * 2; i++) { const gx = x + 8 + r() * (w - 26), gy = ry + lh * Math.floor(r() * n) + 2.6 + r() * 2.4; grain += `M${f1(gx)},${f1(gy)}h${f1(4 + r() * 12)}`; }
    const win = (wx, wy) => {
      const W = 21, H = 24, a = wx - W / 2, b = wx + W / 2;
      const sh = s => `<g><rect x="${f1(s)}" y="${f1(wy - 1)}" width="9.4" height="${H + 2}" rx=".8" fill="url(#aShut)"/><rect x="${f1(s + 1.7)}" y="${f1(wy + 1.2)}" width="6" height="8.8" fill="none" stroke="#a9c6f2" stroke-width=".7"/><rect x="${f1(s + 1.7)}" y="${f1(wy + 12.6)}" width="6" height="9.2" fill="none" stroke="#a9c6f2" stroke-width=".7"/><path d="M${f1(s + 4.7)},${f1(wy + 2.8)}l1.8,2.8 -1.8,2.8 -1.8,-2.8zM${f1(s + 4.7)},${f1(wy + 14.2)}l1.8,3 -1.8,3 -1.8,-3z" fill="#f4f7ff"/></g>`;
      return `<g><ellipse class="wglow" cx="${f1(wx)}" cy="${f1(wy + 12)}" rx="34" ry="30" fill="url(#aWarm)"/>
        ${sh(a - 11.4)}${sh(b + 2)}
        <rect x="${f1(a - 2.4)}" y="${f1(wy - 2.4)}" width="${W + 4.8}" height="${H + 4.8}" rx="1" fill="url(#aFrame)"/>
        <rect class="win" x="${f1(a)}" y="${f1(wy)}" width="${W}" height="${H}" style="--wd:${(2.4 + r() * 1.6).toFixed(2)}s"/>
        <rect class="wglow" x="${f1(a)}" y="${f1(wy)}" width="${W}" height="${H}" fill="url(#aGlass)"/>
        <g fill="#fffaf0" opacity=".8"><path d="M${f1(a)},${f1(wy)}h${W}v2.6q-2.6,2.2 -5.2,0q-2.6,2.2 -5.3,0q-2.6,2.2 -5.3,0q-2.6,2.2 -5.2,0z"/><path d="M${f1(a)},${f1(wy + 2)}q5.4,1 5.6,3.4q-.6,5 -5.6,7.4zM${f1(b)},${f1(wy + 2)}q-5.4,1 -5.6,3.4q.6,5 5.6,7.4z"/></g>
        <path d="M${f1(wx)},${f1(wy)}v${H}M${f1(a)},${f1(wy + 10)}h${W}" stroke="#f4f7ff" stroke-width="1.7"/>
        <rect x="${f1(a + .5)}" y="${f1(wy + .5)}" width="${W - 1}" height="${H - 1}" fill="none" stroke="#3a2418" stroke-opacity=".35"/>
        <path d="M${f1(a - 5)},${f1(wy - 2)}h${W + 10}l-2.4,-3.4q-4,.4 -6.4,-3q-3.4,-4.6 -6.7,-4.6q-3.3,0 -6.7,4.6q-2.4,3.4 -6.4,3z" fill="url(#aFrame)"/>
        <circle cx="${f1(wx)}" cy="${f1(wy - 6.8)}" r="2.1" fill="#3a6fc4"/><path d="M${f1(wx - 9)},${f1(wy - 4)}h5M${f1(wx + 4)},${f1(wy - 4)}h5" stroke="#3a6fc4" stroke-width=".9" stroke-linecap="round"/>
        <path d="M${f1(wx - 8.4)},${f1(wy - 8)}q3,-6.4 8.4,-6.6q5.4,.2 8.4,6.6q-4,-4.6 -8.4,-4.4q-4.4,-.2 -8.4,4.4z" fill="#fff"/>
        <rect x="${f1(a - 5)}" y="${f1(wy + H + 2)}" width="${W + 10}" height="3" rx="1" fill="#c9d5f0"/><path d="M${f1(a - 5.6)},${f1(wy + H + 2.6)}q2,-3.4 7,-2.8q9,-2 16,0q6,-.8 9.2,2.8z" fill="#fff"/>
        <path d="M${f1(a - 3)},${f1(wy + H + 5)}q3.4,5 6.8,0q3.4,5 6.7,0q3.3,5 6.7,0q3.4,5 6.8,0z" fill="url(#aFrame)"/></g>`;
    };
    // труба
    const chx = flip ? x + w * .17 : x + w * .7, chy = ry - gh * (flip ? .4 : .47);
    let br = ''; for (let i = 0; i < 6; i++) br += `M${f1(chx)},${f1(chy - 23 + i * 5)}h14M${f1(chx + (i % 2 ? 4 : 9))},${f1(chy - 23 + i * 5)}v5`;
    const chimney = `<g class="poke" data-k="chimney"><rect x="${f1(chx)}" y="${f1(chy - 26)}" width="14" height="38" fill="url(#aBrick)"/><path d="${br}" stroke="#e6c3ae" stroke-opacity=".32" stroke-width=".8" fill="none"/><rect x="${f1(chx - 2)}" y="${f1(chy - 30)}" width="18" height="5" rx="1" fill="#8d4a37"/><path d="M${f1(chx - 3.4)},${f1(chy - 29)}q-1.4,-5.6 5,-6.4q5,-3.2 10,-.4q7,.4 5.8,6.8q-2.6,1.8 -5,.2q-3,2.4 -6,.2q-3.4,2 -6,-.2q-2.4,.8 -3.8,-.2z" fill="url(#aSnowT)"/></g>
      <circle class="smoke" cx="${f1(chx + 7)}" cy="${f1(chy - 38)}" r="9" style="--sd:${(r() * 4).toFixed(1)}s"/><circle class="smoke" cx="${f1(chx + 7)}" cy="${f1(chy - 38)}" r="8" style="--sd:${(2 + r() * 4).toFixed(1)}s"/>`;
    // крыша: доска-причелина с резьбой, сверху толстый снег с наплывами и сосульками
    const eL = [x - 19, ry + 7], ap = [cx, ry - gh - 9], eR = [x + w + 19, ry + 7];
    const side = (a, b, off, t) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], p = lerp(a, b, t); return [p[0] + d[1] * off, p[1] - d[0] * off]; };
    const N = Math.round(w / 12), outer = [], inner = [];
    for (let i = 0; i <= N; i++) { const t = i / N; outer.push(side(eL, ap, 11.5 + r() * 2.4 - t * 2, t * .97)); inner.push(side(eL, ap, (i % 2 ? -2.6 : 1.6) - r() * 1.6, t * .98)); }
    for (let i = 1; i <= N; i++) { const t = i / N; outer.push(side(ap, eR, 9.5 + r() * 2.4 + t * 2, .03 + t * .97)); inner.push(side(ap, eR, (i % 2 ? -2.6 : 1.6) - r() * 1.6, .02 + t * .98)); }
    const snow = spline([[eL[0] - 4, eL[1] - 3], ...outer, [eR[0] + 4, eR[1] - 3], ...inner.reverse()]);
    let ice = '';
    for (const [p, q, ts] of [[eL, ap, [.03, .1, .16, .34, .58]], [ap, eR, [.4, .63, .82, .9, .97]]]) for (const t of ts) { const s = side(p, q, -1, t), l = 5 + r() * 7; ice += `M${f1(s[0] - 1.7)},${f1(s[1])}q1.4,${f1(l * .7)} 1.7,${f1(l)}q.3,${f1(-l * .3)} 1.7,${f1(-l)}z`; }
    const slope = `M${f1(eL[0])},${f1(eL[1])}L${f1(ap[0])},${f1(ap[1])}L${f1(eR[0])},${f1(eR[1])}`;
    const boards = Array.from({length: 9}, (_, i) => { const bx = x + w * (i + 1) / 10, top = ry - gh * (1 - Math.abs(bx - cx) / (w / 2 + 2)); return `M${f1(bx)},${f1(top + 2)}V${ry}`; }).join('');
    const nwin = w > 100 ? [x + w * .28, x + w * .72] : [cx];
    return `<g><ellipse cx="${f1(cx + 10)}" cy="${y + 5}" rx="${f1(w * .78)}" ry="9" fill="#3f5598" opacity=".45"/>${chimney}
      ${logs}<path d="${grain}" stroke="#2c1a12" stroke-opacity=".4" stroke-width=".7" stroke-linecap="round"/>${ends}
      <path d="M${x - 2},${ry}L${cx},${f1(ry - gh)}L${x + w + 2},${ry}Z" fill="url(#aGable)"/><path d="${boards}" stroke="#24150e" stroke-opacity=".65" stroke-width=".9"/>
      <rect x="${x - 1}" y="${f1(ry)}" width="${w + 2}" height="9" fill="url(#aShadeV)"/>
      <path d="M${f1(cx - 8.6)},${f1(ry - gh * .2)}v-10a8.6,8.6 0 0 1 17.2,0v10z" fill="url(#aFrame)"/><path class="win" d="M${f1(cx - 5.8)},${f1(ry - gh * .2 - 2.4)}v-7.6a5.8,5.8 0 0 1 11.6,0v7.6z" style="--wd:3s"/>
      <path class="wglow" d="M${f1(cx - 5.8)},${f1(ry - gh * .2 - 2.4)}v-7.6a5.8,5.8 0 0 1 11.6,0v7.6z" fill="url(#aGlass)"/><path d="M${f1(cx)},${f1(ry - gh * .2 - 2.4)}v-13M${f1(cx - 5.6)},${f1(ry - gh * .2 - 9.4)}h11.2" stroke="#f4f7ff" stroke-width="1.1"/>
      <path d="M${x - 1},${ry + 3.6}H${x + w + 1}" stroke="#f1f5ff" stroke-width="5.4" stroke-linecap="round" stroke-dasharray="0 6.4"/><path d="M${x - 4},${ry + 1}H${x + w + 4}" stroke="#dfe7f8" stroke-width="3.6"/><path d="M${x - 4},${ry + 2.6}H${x + w + 4}" stroke="#7f93c6" stroke-width=".8"/>
      <path d="${slope}" transform="translate(0,8)" fill="none" stroke="#1d110c" stroke-opacity=".5" stroke-width="7"/>
      <path d="${slope}" transform="translate(0,6.6)" fill="none" stroke="#eef3ff" stroke-width="5.6" stroke-linecap="round" stroke-dasharray="0 6.6"/>
      <path d="${slope}" fill="none" stroke="#4a2d1e" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="${slope}" transform="translate(0,3.4)" fill="none" stroke="#8d5f40" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M${f1(cx - 4)},${f1(ap[1] + 6)}h8v12l-2,3 -2,-2 -2,2 -2,-3z" fill="#eef3ff"/><circle cx="${f1(cx)}" cy="${f1(ap[1] + 13)}" r="1.7" fill="#3a6fc4"/>
      <path d="${ice}" fill="url(#aIce)"/>
      <path d="${snow}" fill="#6f86c8" transform="translate(.6,2.6)"/><path d="${snow}" fill="url(#aSnowT)"/>
      <path d="M${f1(cx - 3)},${f1(ap[1] - 7)}c-.6,-6 1.2,-9.4 4.4,-12.4l.6,-3 2,2.2c3.8,.8 6.4,3.4 8,7l-2.4,2 -5.2,-1.8c-1.6,2.4 -1.2,4 -.6,6z" fill="url(#aGoldV)"/>
      ${nwin.map(wx => win(wx, y - h * .5 - 11)).join('')}
      <path d="${spline([[x - 20, y + 9], [x - 14, y + 1], [x + w * .2, y - 4.6], [x + w * .5, y - 2.6], [x + w * .8, y - 5.4], [x + w + 14, y + 1], [x + w + 21, y + 9], [cx, y + 11]])}" fill="url(#aDrift)"/>
      ${nwin.map(wx => `<ellipse class="wglow" cx="${f1(wx)}" cy="${f1(y + 8)}" rx="26" ry="9" fill="url(#aPool)"/>`).join('')}</g>`;
  }

  function fence(x0, x1, y, r) {
    let p = '', s = '';
    for (let x = x0, i = 0; x < x1; x += 10.4, i++) {
      const t = y - 23 - (i % 2) * 2 + r() * 1.6, k = (r() - .5) * 1.4;
      p += `<path d="M${f1(x)},${y + 3}L${f1(x + k)},${f1(t + 5)}L${f1(x + 3.8 + k)},${f1(t)}L${f1(x + 7.6 + k)},${f1(t + 5)}L${f1(x + 7.6)},${y + 3}Z" fill="url(#aPick)"/>`;
      s += `<path d="M${f1(x - .8 + k)},${f1(t + 5.8)}q.4,-6.4 4.6,-8.8q4.2,2.4 4.6,8.8q-2.2,1.6 -4.6,-.4q-2.4,2 -4.6,.4z"/>`;
    }
    const rail = q => `<path d="M${x0 - 3},${q}H${x1 + 3}" stroke="#2b1a12" stroke-width="4"/><path d="M${x0 - 3},${q - 1.4}H${x1 + 3}" stroke="#6a4631" stroke-width="1"/><path d="M${x0 - 3},${q - 2.4}H${x1 + 3}" stroke="#dfe8fb" stroke-width="1.8" stroke-linecap="round"/>`;
    return `<g>${rail(y - 14)}${rail(y - 4)}${p}<g fill="url(#aSnowT)">${s}</g><path d="${spline([[x0 - 8, y + 8], [x0 + 6, y + 1], [(x0 + x1) / 2, y - 1.6], [x1 - 8, y + 1.4], [x1 + 6, y + 8]])}" fill="#8ea3d8"/></g>`;
  }

  /* ================= храм ================= */
  function church(x, y) {
    const onion = (cx, by, W, H) => `M${f1(cx - .34 * W)},${by}C${f1(cx - .66 * W)},${f1(by - .2 * H)} ${f1(cx - .56 * W)},${f1(by - .48 * H)} ${f1(cx - .28 * W)},${f1(by - .63 * H)}C${f1(cx - .12 * W)},${f1(by - .73 * H)} ${f1(cx - .03 * W)},${f1(by - .84 * H)} ${cx},${f1(by - H)}C${f1(cx + .03 * W)},${f1(by - .84 * H)} ${f1(cx + .12 * W)},${f1(by - .73 * H)} ${f1(cx + .28 * W)},${f1(by - .63 * H)}C${f1(cx + .56 * W)},${f1(by - .48 * H)} ${f1(cx + .66 * W)},${f1(by - .2 * H)} ${f1(cx + .34 * W)},${by}Z`;
    const cross = (cx, by, s) => `<g transform="translate(${cx},${by}) scale(${s})"><circle cy="-1" r="2" fill="#f6d98e"/><path d="M0,-2V-19M-4.6,-12.6H4.6M-2.4,-16H2.4M-2.8,-8.4L2.8,-6.2" stroke="#f6d98e" stroke-width="1.5" stroke-linecap="round" fill="none"/></g>`;
    const dome = (cx, by, W, H, cs) => `<path d="${onion(cx, by, W, H)}" fill="url(#aDome)"/><path d="M${f1(cx - .4 * W)},${f1(by - .12 * H)}C${f1(cx - .54 * W)},${f1(by - .34 * H)} ${f1(cx - .4 * W)},${f1(by - .5 * H)} ${f1(cx - .2 * W)},${f1(by - .62 * H)}C${f1(cx - .06 * W)},${f1(by - .74 * H)} ${cx},${f1(by - .86 * H)} ${cx},${f1(by - .96 * H)}C${f1(cx - .02 * W)},${f1(by - .7 * H)} ${f1(cx - .16 * W)},${f1(by - .46 * H)} ${f1(cx - .2 * W)},${f1(by - .3 * H)}Q${f1(cx - .24 * W)},${f1(by - .14 * H)} ${f1(cx - .4 * W)},${f1(by - .12 * H)}Z" fill="#eaf0ff" opacity=".85"/>${cross(cx, by - H, cs)}`;
    const arch = (cx, by, w, h, d) => `<path d="M${f1(cx - w / 2 - 1.3)},${by + 1}v${f1(-h + w / 2)}a${f1(w / 2 + 1.3)},${f1(w / 2 + 1.3)} 0 0 1 ${f1(w + 2.6)},0v${f1(h - w / 2)}z" fill="#dbe5fb"/><path class="win" d="M${f1(cx - w / 2)},${by}v${f1(-h + w / 2 + 1)}a${f1(w / 2)},${f1(w / 2)} 0 0 1 ${w},0v${f1(h - w / 2 - 1)}z" style="--wd:${d}s"/>`;
    const drum = (cx, by, w, h) => `<rect x="${f1(cx - w / 2)}" y="${f1(by - h)}" width="${w}" height="${h}" fill="url(#aWall)"/><path d="M${f1(cx - w / 2 - 1)},${f1(by - h + 1)}h${w + 2}" stroke="#eaf0ff" stroke-width="2"/>`;
    const zak = (x0, w, k, by) => { let s = '', t = ''; for (let i = 0; i < k; i++) { const c = x0 + w / k * (i + .5), q = w / k / 2; s += `<path d="M${f1(c - q)},${by}a${f1(q)},${f1(q)} 0 0 1 ${f1(2 * q)},0z" fill="url(#aWall)"/><path d="M${f1(c - q * .62)},${by}a${f1(q * .62)},${f1(q * .62)} 0 0 1 ${f1(q * 1.24)},0z" fill="#3d5498" opacity=".5"/>`; t += `M${f1(c - q)},${by}a${f1(q)},${f1(q)} 0 0 1 ${f1(2 * q)},0`; } return `${s}<path d="${t}" fill="none" stroke="#f2f6ff" stroke-width="2.6" stroke-linecap="round"/>`; };
    const pil = xs => `<path d="${xs.map(q => `M${q},-45V0`).join('')}" stroke="#b9c9ee" stroke-opacity=".7" stroke-width="1.8"/>`;
    return at(x, y, 1, `
      ${drum(-27, -52, 8, 11)}${dome(-27, -62, 14, 18, .5)}${drum(19, -52, 8, 11)}${dome(19, -62, 14, 18, .5)}
      ${drum(-4, -52, 18, 22)}${arch(-9, -57, 2.6, 11, 2.7)}${arch(-4, -57, 2.6, 11, 2.5)}${arch(1, -57, 2.6, 11, 2.9)}${dome(-4, -73, 30, 38, .95)}
      <rect x="-36" y="-46" width="64" height="48" fill="url(#aWall)"/>${zak(-36, 64, 3, -46)}<path d="M-36,-43.4H28" stroke="#b9c9ee" stroke-opacity=".7" stroke-width="1.4"/>${pil([-35, -14.6, 6.6, 27])}
      ${arch(-25, -20, 5, 15, 2.9)}${arch(-4, -20, 5, 15, 2.6)}${arch(17, -20, 5, 15, 3.1)}
      <rect x="28" y="-26" width="18" height="28" fill="#4a62a8"/><path d="M27,-25L46,-32V-25Z" fill="#eaf0ff"/>${arch(37, -10, 4, 9, 2.8)}
      <rect x="45" y="-50" width="25" height="52" fill="url(#aWall)"/><rect x="47" y="-72" width="21" height="23" fill="url(#aWall)"/>
      <path d="M52,-51v-10a5.5,5.5 0 0 1 11,0v10z" fill="#1b2b5e"/><path d="M57.5,-65v2M54.2,-54.6q1.4,-1.4 1.4,-4.6q.2,-3.4 1.9,-3.6q1.7,.2 1.9,3.6q0,3.2 1.4,4.6z" stroke="#d9a545" stroke-width=".7" fill="#e7bb5c"/><circle cx="57.5" cy="-53.6" r="1" fill="#e7bb5c"/>
      <path d="M44,-49.5h27M46,-72h23" stroke="#f2f6ff" stroke-width="2.8" stroke-linecap="round"/>${arch(57.5, -24, 5, 14, 3.2)}
      <path d="M45.6,-73L57.5,-104L69.4,-73Z" fill="url(#aTent)"/><path d="M45.6,-73L57.5,-104L56.6,-92L52.4,-73Q50,-76 45.6,-73Z" fill="#eaf0ff" opacity=".9"/><path d="M60.4,-73L57.5,-104M65,-73L57.5,-104" stroke="#22366f" stroke-opacity=".5" stroke-width=".7"/>
      ${dome(57.5, -101, 10, 13, .62)}`, ' class="poke" data-k="church"');
  }

  /* ================= луна ================= */
  // спит в колпаке, пока не разбудят; лица переключает класс got-moon на странице
  function moon(x, y) { // радиус 56
    const eye = cx => `<ellipse cx="${cx}" cy="-8" rx="5" ry="6.4" fill="#3b2f22"/><circle cx="${cx - 1.800}" cy="-10.8" r="2" fill="#fff"/><circle cx="${cx + 1.600}" cy="-5.2" r="1" fill="#d8c08a"/>`;
    const cr = (cx, cy, q) => `<circle cx="${cx}" cy="${cy}" r="${q}" fill="url(#aCrater)"/><path d="M${f1(cx - q * .92)},${f1(cy + q * .3)}A${q},${q} 0 0 0 ${f1(cx + q * .96)},${f1(cy + q * .16)}" fill="none" stroke="#fffdf2" stroke-opacity=".75" stroke-width="${f1(Math.max(.8, q * .14))}" stroke-linecap="round"/>`;
    return `<circle cx="${x}" cy="${y}" r="210" fill="url(#aHalo)"/><circle cx="${x}" cy="${y}" r="82" fill="url(#aHalo2)"/>
      <circle class="poke" data-k="moon" cx="${x}" cy="${y}" r="56" fill="url(#aMoon)"/>
      ${at(x, y, 1, `<g fill="#cdbf92" opacity=".32"><path d="${blob(-22, -20, 17, 13, .35, 5)}"/><path d="${blob(6, -30, 14, 8, .4, 9)}"/><path d="${blob(26, -6, 12, 17, .35, 13)}"/><path d="${blob(-30, 10, 10, 13, .4, 21)}"/><path d="${blob(4, 30, 20, 9, .4, 31)}"/></g>
        ${cr(-12, -38, 4)}${cr(34, -24, 5)}${cr(-38, -8, 4.4)}${cr(22, 22, 6)}${cr(-18, 32, 5)}${cr(40, 10, 3)}${cr(8, -12, 2.6)}${cr(-6, 44, 2.6)}
        <circle r="56" fill="url(#aLimb)"/>`)}
      <g class="moon-face">${at(x, y, 1, `<g fill="#fff6d8" opacity=".9"><ellipse cx="-17" cy="-9" rx="13" ry="10"/><ellipse cx="17" cy="-9" rx="13" ry="10"/><ellipse cy="15" rx="21" ry="12"/></g>
        <ellipse cx="-30" cy="7" rx="9" ry="6.4" fill="url(#aBlush)"/><ellipse cx="30" cy="7" rx="9" ry="6.4" fill="url(#aBlush)"/><path d="M-2.6,4q2.6,2.4 5.2,0" stroke="#7a6640" stroke-width="2" stroke-opacity=".55" fill="none" stroke-linecap="round"/>
        <g class="m-wake"><g fill="none" stroke="#7a6640" stroke-linecap="round"><path d="M-25,-23q6,-5 12.6,-2.6M25,-23q-6,-5 -12.6,-2.6" stroke-width="2.2" stroke-opacity=".7"/><path d="M-16,12q16,15 32,0" stroke-width="3.2"/><path d="M-18.6,10.4q1.4,2.8 4,2.6M18.6,10.4q-1.4,2.8 -4,2.6" stroke-width="2"/><path d="M-5,21.4q5,2.600 10,0" stroke-width="1.6" stroke-opacity=".5"/></g>
          ${eye(-17)}<g class="m-eye">${eye(17)}</g><path class="m-wink" d="M26,-9q-8.4,-8 -17,-.4" fill="none" stroke="#5d4c2c" stroke-width="3.4" stroke-linecap="round"/></g>
        <g class="m-sleep"><g fill="none" stroke="#7a6640" stroke-linecap="round"><path d="M-26,-9q8.4,8.6 17,.4M26,-9q-8.4,8.6 -17,.4" stroke-width="3"/><path d="M-25,-6.6l-3.6,2.4M-21,-3.6l-2.2,3.2M25,-6.6l3.6,2.4M21,-3.6l2.2,3.2" stroke-width="1.8"/><path d="M-25,-20q6,-3 12,-.6M25,-20q-6,-3 -12,-.6" stroke-width="2" stroke-opacity=".5"/></g><ellipse cx="1" cy="16" rx="4" ry="4.8" fill="#8a6a44"/><ellipse cx="1" cy="17.600" rx="2.500" ry="2.600" fill="#c98372"/></g>
        <g class="m-cap"><path d="M-43,-40C-40,-66 -16,-92 14,-92C40,-92 60,-78 64,-57C54,-66 43,-64 35,-47Q-8,-64 -43,-40Z" fill="url(#aRed)"/><path d="M14,-92C40,-92 60,-78 64,-57C54,-66 43,-64 35,-47C32,-62 26,-74 8,-80C20,-82 34,-78 44,-70C38,-82 28,-90 14,-92Z" fill="#8d1618" opacity=".4"/><path d="M-30,-58C-20,-74 -6,-82 8,-83" stroke="#ff9d8c" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".8"/>
          <path d="${spline([[-50, -31], [-47, -44], [-33, -51], [-12, -58.5], [10, -60], [31, -56], [41, -48], [39, -38], [26, -41], [8, -45], [-12, -44], [-32, -37], [-42, -28]])}" fill="url(#aSnowB)"/><path d="M-40,-40q12,-8 26,-11M0,-53q14,-1 28,4" stroke="#a9bbe6" stroke-width="1.400" stroke-opacity=".6" fill="none" stroke-linecap="round"/><path d="${blob(64, -52, 9.6, 9.600, .14, 61)}" fill="url(#aSnowB)"/></g>`)}</g>`;
  }

  /* ================= снеговик ================= */
  function snowman(x, y, s = 1) {
    const coal = (cx, cy, q, sd) => `<path d="${blob(cx, cy, q, q * .94, .34, sd, 7)}" fill="#1d1a26"/><ellipse cx="${f1(cx - q * .32)}" cy="${f1(cy - q * .36)}" rx="${f1(q * .34)}" ry="${f1(q * .22)}" fill="#9fb0dc"/>`;
    const broom = `<g><path d="M-53.6,-118L-43,-2" stroke="#4a2f1e" stroke-width="4.4" stroke-linecap="round"/><path d="M-54.2,-116L-43.8,-4" stroke="#a97c53" stroke-width="1.3" stroke-linecap="round"/>
      <g fill="none" stroke-linecap="round"><path d="M-53,-108C-60,-122 -66,-130 -70,-142M-53,-108C-57,-124 -60,-136 -61,-149M-53.4,-108C-54,-124 -53,-138 -52,-152M-53,-108C-50,-124 -46,-136 -43,-147M-52.6,-108C-46,-120 -40,-128 -35,-138" stroke="#5a3a24" stroke-width="3"/><path d="M-53,-108C-62,-120 -69,-125 -74,-133M-53,-108C-58,-122 -64,-134 -66,-146M-53,-108C-56,-126 -57,-138 -56.4,-151M-53,-108C-51,-126 -48,-138 -47.6,-150M-53,-108C-48,-122 -42,-132 -39,-143M-53,-108C-45,-117 -37,-122 -32,-131" stroke="#8a6040" stroke-width="1.6"/></g>
      <path d="M-58,-113q5,3.4 10.6,.6M-57.4,-108.6q5,3.2 9.6,.6" stroke="#d6322b" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M-67,-143q1,-5.6 6,-5q3,-5 8.6,-3.6q4.6,-2 7,2q4.4,.4 4.6,5q-3,1.6 -5.4,-.4q-3.6,2.6 -7,0q-4,2.6 -7.4,.6q-3.4,2.8 -6.4,1.4z" fill="url(#aSnowT)"/></g>`;
    const armL = `<path d="M-18,-72C-28,-74 -38,-72 -49,-69" stroke="#3a2417" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M-19,-73.4C-28,-75.4 -38,-73.4 -48,-70.6" stroke="#8a6040" stroke-width="1.4" stroke-linecap="round" fill="none"/><path d="M-49,-69l-7,-4M-49,-69l-7.6,2M-48,-69l-4.4,6" stroke="#3a2417" stroke-width="2.6" stroke-linecap="round"/><path d="M-41,-73.4q7,-4.4 15,-2.2q-6,3 -15,2.2z" fill="#fff"/>`;
    const armR = `<g class="sm-arm"><path d="M17,-70C28,-74 38,-82 46,-94" stroke="#3a2417" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M18,-72C28,-76 37,-84 44.6,-94" stroke="#8a6040" stroke-width="1.4" stroke-linecap="round" fill="none"/><path d="M35,-80l9,-1" stroke="#3a2417" stroke-width="2.6" stroke-linecap="round"/>
      <g transform="translate(46,-94) rotate(22)"><path d="M-7,-5C-9.6,-14 -8.6,-24 -1,-25.6C6.6,-26.8 9.4,-17 8,-5Z" fill="url(#aRed)"/><path d="M6.6,-9C9,-15 14.6,-16.6 16,-13.4C17,-10.4 12,-6 7.6,-4.6Z" fill="#b8231f"/><path d="M-4.6,-19q2,-3.8 4.6,-3.6" stroke="#ff9d8c" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M.4,-18.6v6M-2.4,-17l5.6,3M-2.4,-14l5.6,-3" stroke="#fff" stroke-width="1" stroke-linecap="round"/><path d="${blob(.6, -2.6, 10, 4.2, .16, 3)}" fill="url(#aSnowB)"/></g></g>`;
    const scarf = `<g><path d="M-17.4,-88C-9,-80.4 9,-80.4 17.4,-88C20.4,-84 20,-79 17.6,-76.4C9,-69.6 -9,-69.6 -17.6,-76.4C-20,-79 -20.4,-84 -17.4,-88Z" fill="url(#aRed)"/>
      <path d="M-12.6,-85q-1.8,5 -1,10.6M-4.6,-82.4q-.8,5 -.4,10.6M4.6,-82.4q.8,5 .4,10.6M12.6,-85q1.8,5 1,10.6" stroke="#fff3e6" stroke-width="3" fill="none"/>
      <path d="M-16,-80q16,9 32,0" stroke="#7d0f12" stroke-opacity=".35" stroke-width="1.4" fill="none"/>
      <path d="M5,-76C10,-68 10.6,-58 8.4,-46.6L19.6,-45.4C22.4,-57 21.4,-69 14.6,-79Z" fill="url(#aRed)"/><path d="M9.8,-64.6l11,-1M10,-58.6l11,-.4M9.2,-52.6l11.2,.8" stroke="#fff3e6" stroke-width="2.4"/><path d="M10,-72q4,12 1.6,25" stroke="#7d0f12" stroke-opacity=".3" stroke-width="1.3" fill="none"/>
      <path d="M9,-46.4l-.8,5M11.8,-46l-.4,5.4M14.6,-45.8l0,5.4M17.4,-45.6l.6,5.2M19.4,-45.4l1,4.6" stroke="#d6322b" stroke-width="1.6" stroke-linecap="round"/>
      <path d="${blob(9.4, -76.4, 6.6, 5.4, .16, 4)}" fill="url(#aRed)"/><path d="M6,-79q3,-2 6,-.6" stroke="#ff9d8c" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`;
    const hat = `<g class="sm-hat"><g transform="translate(1.6,-114.6) rotate(6)">
      <path d="M-15,1.4L-11,-24C-6,-26.6 6,-26.6 11,-24L15,1.4C6,5 -6,5 -15,1.4Z" fill="url(#aTin)"/><path d="M-13.8,-6.4C-5,-3.6 5,-3.6 13.8,-6.4M-12.2,-17C-4,-14.6 4,-14.6 12.2,-17" stroke="#3d4b75" stroke-opacity=".55" stroke-width="1" fill="none"/><path d="M-13.9,-5.2C-5,-2.4 5,-2.4 13.9,-5.2M-12.3,-15.8C-4,-13.4 4,-13.4 12.3,-15.8" stroke="#f3f7ff" stroke-opacity=".6" stroke-width=".8" fill="none"/>
      <path d="M-16.4,.6C-7,5 7,5 16.4,.6L16.8,4C7,8.6 -7,8.6 -16.8,4Z" fill="#a5b4d6"/><path d="M-16.4,.8C-7,5.2 7,5.2 16.4,.8" stroke="#eef3ff" stroke-width="1" fill="none"/>
      <path d="M-11.6,-22C-14,-28.6 -6.4,-31.4 -1,-31C6,-33 13.4,-28.6 11.8,-21.6C9.4,-18.6 7,-21.4 4.6,-19.4C2,-17 -.6,-21 -3.4,-19.2C-6,-17.6 -9.4,-18.8 -11.6,-22Z" fill="url(#aSnowT)"/>
      <g transform="translate(-13,-1) rotate(-14)"><path d="M0,0C-6,-4 -10,-10 -12,-17M0,0C-2,-8 -3,-13 -2.4,-20M0,0C3,-6 5,-10 8,-13" stroke="#2c7a4b" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M-4,-4l-5,0M-7.6,-8.6l-5.6,-.4M-7.6,-8.6l.6,-5M-10,-13l-4.6,-1.4M-10,-13l1.4,-4M-2,-9l-3.4,-2.6M-2,-9l3,-2.8M-2.6,-14.6l-3,-2.6M-2.6,-14.6l2.8,-2.4" stroke="#3f9a63" stroke-width="1.2" stroke-linecap="round"/><g fill="url(#aBerry)"><circle cx="-1" cy="-1.4" r="2.8"/><circle cx="3.4" cy="-3.6" r="2.6"/><circle cx="1" cy="-6" r="2.5"/></g></g></g></g>`;
    // каждая часть в своей группе: разобранного снеговика собирают нажатиями (классы sm0…sm2 на рисунке), без них он целый
    const part = (c, body) => `<g class="sm-p ${c}">${body}</g>`;
    return at(x, y, s, `<ellipse cx="20" cy="3" rx="62" ry="8.6" fill="url(#aCast)"/><g class="sm-sh"><ellipse cx="66" cy="3" rx="34" ry="6" fill="url(#aCast)"/><ellipse cx="-54" cy="4" rx="32" ry="6" fill="url(#aCast)"/></g>
      ${part('sm-broom', broom)}
      <path d="${blob(0, -27, 35, 30, .035, 11)}" fill="url(#aSnowB)"/><path d="M-25,-14q5,9 15,11M-28,-30q-1,-8 4,-15M14,-6q10,-3 13,-11" stroke="#a9bbe6" stroke-opacity=".55" stroke-width="1.6" fill="none" stroke-linecap="round"/><g class="sm-o1"><ellipse cy="-50" rx="23" ry="8" fill="url(#aOcc)"/></g>${coal(0, -36, 2.7, 27)}
      ${part('sm-mid', `<path d="${blob(0, -66, 25, 22, .035, 23)}" fill="url(#aSnowB)"/><path d="M-19,-60q2,7 8,10M17,-55q3,-3 4.6,-7" stroke="#a9bbe6" stroke-opacity=".55" stroke-width="1.5" fill="none" stroke-linecap="round"/>${coal(-.6, -62, 2.6, 7)}${coal(-.4, -52.4, 2.5, 17)}<circle cx="-10" cy="-74" r=".8" fill="#fff"/>`)}<g class="sm-o2"><ellipse cy="-82" rx="18" ry="8" fill="url(#aOcc)"/></g>
      ${part('sm-al', armL)}${part('sm-ar', armR)}
      ${part('sm-head', `<path d="${blob(0, -99.6, 20, 19, .03, 37)}" fill="url(#aSnowB)"/>
      <ellipse cx="-13.4" cy="-95.6" rx="4.6" ry="3.2" fill="url(#aBlush)"/><ellipse cx="13.6" cy="-95.6" rx="4.2" ry="3.2" fill="url(#aBlush)"/>
      ${coal(-7.4, -103, 2.7, 41)}${coal(7.4, -103, 2.7, 43)}
      ${[[-11, -92.4], [-7.6, -89.2], [-3, -87.6], [2, -87.8], [6.4, -89.6]].map((p, i) => `<path d="${blob(p[0], p[1], 1.35, 1.25, .3, 51 + i * 3, 6)}" fill="#1d1a26"/>`).join('')}`)}
      ${part('sm-nose', `<g transform="translate(-.4,-1.4)"><path d="M-1.6,-98.4C5,-99.4 16,-97 24,-92.6C15,-91.8 4,-91 -1.2,-92.2C-3.6,-93.6 -3.8,-97.2 -1.6,-98.4Z" fill="url(#aCarrot)"/><path d="M3,-98.4q1,1.6 .4,3M8,-97.6q.8,1.2 .4,2.4M12,-92.4q.2,-1.2 -.4,-2M16.6,-95.6q.4,.8 .1,1.6" stroke="#b9500c" stroke-opacity=".7" stroke-width=".9" fill="none" stroke-linecap="round"/></g>`)}
      ${part('sm-scarf', scarf)}${part('sm-hatw', hat)}
      <path d="${spline([[-50, 4], [-40, -5], [-27, -7], [-14, -1], [2, 1.6], [18, -1.4], [30, -7.6], [42, -4], [54, 4], [30, 8.6], [-24, 8.6]])}" fill="url(#aHeap)"/><g fill="#fff"><circle cx="-12" cy="-40" r=".9"/><circle cx="-21" cy="-24" r=".8"/><circle cx="-8" cy="-18" r=".8"/></g>`, ' class="live" data-k="snowman"');
  }

  /* ================= снегирь ================= */
  // части (хвост, крыло, голова, раскрытые крылья) двигают классы is-* — их ненадолго вешает app.js
  function bird(x, y, s, dir) { // рисунок 100×80, лапы в (54,80)
    const wing = `<path d="M62,44C54,34 44,16 22,-4C8,-16 -10,-26 -26,-28C-24,-20 -20,-16 -14,-11C-18,-10 -18,-8 -12,-3C-15,-1 -13,2 -6,6C-8,9 -4,12 2,15C2,19 8,22 14,24C20,36 34,50 50,54C58,55 64,50 62,44Z" fill="url(#aInk)"/><path d="M52,44C42,30 30,18 12,6C16,14 22,20 24,26C32,38 42,46 52,50Z" fill="#98a5c4"/><path d="M40,44C32,38 26,30 23,23C18,21 12,18 8,15C14,28 26,42 40,49Z" fill="#f2f5fd" opacity=".9"/><path d="M18,2L-18,-20M16,9L-8,-6M16,16L0,7" stroke="#59658f" stroke-width="1.4" stroke-linecap="round"/>`;
    const body = `<g transform="translate(-54,-80)">
      <g class="b-legs"><path d="M50,74l-2,7M60,75l1,6" stroke="#4b3a3c" stroke-width="2.4" stroke-linecap="round"/><path d="M48,80l-5,2M48,80l4,2.4M48,80l0,2.6M61,80l-4.4,2.2M61,80l5,2M61,80l.6,2.6" stroke="#4b3a3c" stroke-width="1.9" stroke-linecap="round"/></g>
      <g class="b-all"><g class="b-fly b-far" opacity=".9">${wing}</g>
      <g class="b-tail"><path d="M30,48C18,54 4,63 -6,74C-2,77 4,76 8,74C18,70 30,64 38,58Z" fill="url(#aInk)"/><path d="M-3,74C8,66 20,58 30,53" stroke="#56618a" stroke-width="1.4" fill="none"/></g>
      <g class="b-puff"><path d="M72,10C58,6 44,12 34,24C24,35 17,46 20,57C25,71 42,79 57,78C77,76 91,60 91,40C91,24 84,13 72,10Z" fill="url(#aBirdBack)"/>
      <path d="M20,56C25,70 40,78 54,78C46,72 40,64 38,55Z" fill="#f5f7fd"/>
      <path d="M72,24C62,30 52,38 47,50C43,62 48,74 57,78C77,76 91,60 91,40C91,30 88,22 83,18Z" fill="url(#aBirdRed)"/>
      <path d="M52,70q3,4 8,4M62,66q4,3 9,1M74,56q4,1 7,-2" stroke="#ff9a80" stroke-opacity=".65" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M48,62q1,7 6,11M56,48q-5,5 -6,11" stroke="#a31d1c" stroke-opacity=".4" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>
      <g class="b-wing"><path d="M44,28C32,32 22,44 12,64C26,66 44,60 54,47C60,38 56,27 44,28Z" fill="url(#aInk)"/><path d="M47,30C36,33 30,40 27,47C38,50 50,46 56,39C56,32 53,29 47,30Z" fill="#98a5c4"/><path d="M27,47C37,51 49,48 56.4,40L55,46C47,54 35,56 23,54Z" fill="#f7f9ff"/>
      <path d="M18,61C28,60 38,57 46,52M22,57C30,57 38,55 44,52" stroke="#5b6791" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M33,38q7,4 15,1M38,33q6,3 12,1" stroke="#7685ab" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>
      <g class="b-head"><path d="M62,12C70,5 85,7 91,18C94,24 94,30 90,33C85,35 81,31 79,28C72,29 64,25 60,20C59,17 60,14 62,12Z" fill="url(#aInk)"/><path d="M66,12.6C72,8.6 80,9.6 85,14" stroke="#6b7aa8" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M89.6,17C96,17.4 101,22 102,26.4C98,31 92,33 88.6,32Z" fill="url(#aBeak)"/><path d="M90,25.6C94,25.2 98,25.6 101.6,26.4" stroke="#11131c" stroke-width="1" fill="none"/>
      <g class="b-eye"><circle cx="81.4" cy="20" r="3.5" fill="#05060b"/><circle cx="81.4" cy="20" r="3.5" fill="none" stroke="#7484b2" stroke-width=".8"/><circle cx="80.2" cy="18.8" r="1.2" fill="#fff"/></g></g>
      <g class="b-fly b-near">${wing}</g></g></g>`;
    return `<g class="live" data-k="bird" data-dir="${dir}"><g class="bird"><g transform="translate(${f1(x)},${f1(y)}) scale(${dir * s},${s})">${body}</g></g></g>`;
  }

  /* ================= кот ================= */
  function cat(x, y, s = .275) { // сидит на подоконнике, за спиной тёплая комната
    return `<g class="live" data-k="cat">${at(x, y, s, `
      <path class="cat-tail" d="M14,-5C30,-3 35,-15 29,-27C27,-31 31,-35 34,-32" fill="none" stroke="#1b1622" stroke-width="6.4" stroke-linecap="round"/>
      <path d="M-19,0C-24,-19 -17,-36 -8,-41H8C17,-36 24,-19 19,0Z" fill="url(#aCat)"/><path d="M-19.4,-3C-23,-20 -16,-35 -9,-40M19.4,-3C23,-20 16,-35 9,-40" stroke="#ffc877" stroke-opacity=".75" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path d="M-8,-39C-10.4,-25 -6,-14 0,-11.6C6,-14 10.4,-25 8,-39Z" fill="#f4f1f6"/><path d="M-3.4,-30q1.6,4 3.4,5q1.8,-1 3.4,-5" stroke="#c9c2d4" stroke-width="1.2" fill="none"/>
      <path d="M-13,0C-14,-6.4 -2.4,-7.2 -1.4,0ZM13,0C14,-6.4 2.4,-7.2 1.4,0Z" fill="#f4f1f6"/><path d="M-9,-.6v-2.6M-5.6,-.6v-2.6M9,-.6v-2.6M5.6,-.6v-2.6" stroke="#bdb4c8" stroke-width="1"/>
      <path d="M-17,-53C-19.6,-63 -19.4,-72 -17,-79C-11,-76 -6.6,-71 -4,-66H4C6.6,-71 11,-76 17,-79C19.4,-72 19.6,-63 17,-53C19,-42 9.4,-35 0,-35C-9.4,-35 -19,-42 -17,-53Z" fill="url(#aCat)"/><path d="M-16.6,-76C-18.4,-68 -18.4,-60 -16.8,-53M16.6,-76C18.4,-68 18.4,-60 16.8,-53M-4,-66.4H4" stroke="#ffc877" stroke-opacity=".8" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path d="M-14.6,-72.4C-16,-67 -15.6,-63 -14.6,-60.6C-12,-63 -9.4,-65 -7.4,-66C-9,-68.8 -11.6,-71 -14.6,-72.4ZM14.6,-72.4C16,-67 15.6,-63 14.6,-60.6C12,-63 9.4,-65 7.4,-66C9,-68.8 11.6,-71 14.6,-72.4Z" fill="#c98a94"/>
      <path d="M0,-58C-2,-50 -9,-47 -8.6,-41.6C-7.6,-36.6 -2.6,-35.6 0,-35.6C2.6,-35.6 7.6,-36.6 8.6,-41.6C9,-47 2,-50 0,-58Z" fill="#f4f1f6"/>
      <g class="cat-eyes"><ellipse cx="-8.4" cy="-52.4" rx="4.4" ry="4.8" fill="#ffd04a"/><ellipse cx="8.4" cy="-52.4" rx="4.4" ry="4.8" fill="#ffd04a"/><ellipse cx="-8.2" cy="-52.4" rx="1.7" ry="4" fill="#120d18"/><ellipse cx="8.2" cy="-52.4" rx="1.7" ry="4" fill="#120d18"/><circle cx="-9.6" cy="-54.2" r="1.2" fill="#fff"/><circle cx="7" cy="-54.2" r="1.2" fill="#fff"/></g>
      <path d="M-2.6,-46.4Q0,-48 2.6,-46.4Q1.6,-43.6 0,-43.2Q-1.6,-43.6 -2.6,-46.4Z" fill="#e58a97"/><path d="M0,-43v2.4M0,-40.6q-2.6,2.6 -5,.4M0,-40.6q2.6,2.6 5,.4" stroke="#6a5f76" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <path d="M-9,-43l-14,-2.4M-9,-41l-13.6,2M9,-43l14,-2.4M9,-41l13.6,2" stroke="#fff" stroke-opacity=".75" stroke-width=".8" stroke-linecap="round"/>`)}</g>`;
  }

  /* ================= заяц за сугробом ================= */
  function hare(x, y, dx = 0) {
    const ear = (m, rot) => `<g transform="scale(${m},1) rotate(${rot})"><path d="M2.4,-16C-1.6,-28 0,-44 6.4,-50C12.8,-45 13.6,-29 10.4,-15Z" fill="url(#aFur)" stroke="#9fb1df" stroke-width=".7"/><path d="M4.8,-18C2.6,-28 3.6,-39 6.6,-43.6C9.6,-39 10.2,-28 8.4,-17.6Z" fill="url(#aEar)"/><path d="M3.6,-45.4C4.4,-47.6 5.4,-49.2 6.4,-50C8.4,-48.4 9.8,-46 10.8,-43.2Q7,-46 3.6,-45.4Z" fill="#2a2634"/></g>`;
    return `<g class="live" data-k="hare"${dx ? ` transform="translate(${dx},0)"` : ''}><g class="hare">${at(x, y, 1, `${ear(-1, 4)}${ear(1, 10)}
      <path d="M-15,12C-16,4 -14,0 0,0C14,0 16,4 15,12Z" fill="url(#aFur)"/>
      <path d="M0,-22C9,-22 15,-16 16,-8.6C19,-6 19.4,-2 17,.6C14,6 6.6,8 0,8C-6.6,8 -14,6 -17,.6C-19.4,-2 -19,-6 -16,-8.6C-15,-16 -9,-22 0,-22Z" fill="url(#aFur)" stroke="#9fb1df" stroke-width=".7"/>
      <path d="M-17,-3l-4,.6M-16.4,-.2l-3.4,2M17,-3l4,.6M16.4,-.2l3.4,2M-3,-21.6l-1,-3M0,-22l.4,-3.4M3,-21.6l1.4,-2.8" stroke="#e6edfc" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="-11.4" cy="0" rx="4" ry="2.8" fill="url(#aBlush)"/><ellipse cx="11.4" cy="0" rx="4" ry="2.8" fill="url(#aBlush)"/>
      <ellipse cx="-7.4" cy="-8" rx="2.9" ry="3.7" fill="#1d1724"/><ellipse cx="7.4" cy="-8" rx="2.9" ry="3.7" fill="#1d1724"/><circle cx="-8.3" cy="-9.6" r="1.1" fill="#fff"/><circle cx="6.5" cy="-9.6" r="1.1" fill="#fff"/><circle cx="-6.7" cy="-6.4" r=".6" fill="#8fa2d6"/><circle cx="8.1" cy="-6.4" r=".6" fill="#8fa2d6"/>
      <ellipse cx="-3" cy="1" rx="4" ry="3.2" fill="#fff"/><ellipse cx="3" cy="1" rx="4" ry="3.2" fill="#fff"/><path d="M-2.4,-3.2Q0,-4.4 2.4,-3.2Q1.6,-.6 0,-.2Q-1.6,-.6 -2.4,-3.2Z" fill="#e58a97"/><path d="M0,-.2v2.2M0,2q-2,1.8 -4,.2M0,2q2,1.8 4,.2" stroke="#8b7f95" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M-1.6,3.2h3.2v2.2q-1.6,.8 -3.2,0z" fill="#fff" stroke="#b9c6e8" stroke-width=".4"/>
      <path d="M-7,.4l-9.6,-1.6M-7,2l-9,1.6M7,.4l9.6,-1.6M7,2l9,1.6" stroke="#b4c1e6" stroke-width=".6" stroke-linecap="round"/>
      <ellipse cx="-10" cy="10.6" rx="5.4" ry="4.4" fill="url(#aFur)" stroke="#9fb1df" stroke-width=".7"/><ellipse cx="10" cy="10.6" rx="5.4" ry="4.4" fill="url(#aFur)" stroke="#9fb1df" stroke-width=".7"/><path d="M-11.8,12.4v1.8M-8.6,12.6v1.8M8.6,12.6v1.8M11.8,12.4v1.8" stroke="#9fb1df" stroke-width=".8" stroke-linecap="round"/>`)}</g>
      <path d="M${x - 88},${y + 30}C${x - 40},${y + 28} ${x - 36},${y - 24} ${x},${y - 24}C${x + 36},${y - 24} ${x + 42},${y + 28} ${x + 90},${y + 30}Z" fill="url(#aMound)"/></g>`;
  }

  /* ================= мандарины и санки ================= */
  const mandarin = (x, y, leaf, s = 1) => at(x, y, s, `<circle r="7.8" fill="url(#aMand)"/><g fill="#b9500c" opacity=".35"><circle cx="2.6" cy="1.6" r=".5"/><circle cx="-.6" cy="3.6" r=".5"/><circle cx="4.4" cy="-1.6" r=".5"/><circle cx="-3.4" cy="1.4" r=".5"/><circle cx="1.6" cy="5.4" r=".5"/></g><ellipse cx="-3" cy="-3.8" rx="2.4" ry="1.5" fill="#fff" opacity=".6" transform="rotate(-32 -3 -3.8)"/>
    <path d="M0,-7.4l1.6,1 1.8,-.4 -.9,1.5 .5,1.6 -1.7,-.5 -1.3,1.2 -.9,-1.5 -1.7,-.1 .9,-1.5z" fill="#3c7a3d"/>${leaf ? `<path d="M.4,-6.6C3,-13 9,-13.6 12.4,-11.4C10.4,-6.6 5,-4.8 .4,-6.6Z" fill="url(#aLeaf)"/><path d="M1.4,-6.9C5,-8.6 8,-10 11.4,-11.2" stroke="#bfe6a8" stroke-opacity=".7" stroke-width=".6" fill="none"/>` : ''}`);
  // советские санки: трубчатые полозья и цветные рейки; десять мест под мандарины, горкой
  const SLOTS = [[-20, -30], [-6, -30, 1], [8, -30], [22, -30, 1], [-13, -42, 1], [1, -42], [15, -42, 1], [-6, -54], [8, -54, 1], [1, -66, 1]];
  function sled(x, y, s = 1) {
    const tube = (d, dx, dy, far) => `<g transform="translate(${dx},${dy})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${far ? '#39466e' : '#4d5b88'}" stroke-width="5"/><path d="${d}" stroke="${far ? '#7585b3' : '#b9c6e4'}" stroke-width="3.2"/>${far ? '' : `<path d="${d}" stroke="#fff" stroke-width="1" transform="translate(-.5,-.8)"/>`}</g>`;
    const run = 'M-42,-2H38C56,-2 64,-14 58,-25C54,-31 47,-28 42,-23', leg = 'M-30,-2V-18M22,-2V-18', back = 'M-40,-22L-47,-50';
    const col = ['#2f6fd0', '#2f9a5f', '#f2b93b', '#d6322b'];
    const slats = col.map((c, i) => { const t0 = i / 4, t1 = (i + .86) / 4, q = t => [10 * (1 - t), -31 + 9 * t]; const [a, b] = [q(t0), q(t1)]; return `<path d="M${f1(-44 + a[0])},${f1(a[1])}H${f1(42 + a[0])}q3,${f1((b[1] - a[1]) / 2)} 0,${f1(b[1] - a[1])}H${f1(-44 + b[0])}q-3,${f1((a[1] - b[1]) / 2)} 0,${f1(a[1] - b[1])}z" fill="${c}"/><path d="M${f1(-43 + a[0])},${f1(a[1] + .5)}H${f1(41 + a[0])}" stroke="#fff" stroke-opacity=".4" stroke-width=".6"/>`; }).join('');
    return `<g class="poke" data-k="sled">${at(x, y, s, `<rect x="-52" y="-76" width="116" height="80" fill="transparent"/><ellipse cx="16" cy="1" rx="68" ry="6.6" fill="url(#aCast)"/>
      ${tube(run, 10, -8, 1)}${tube(leg, 10, -8, 1)}${tube(back, 10, -8, 1)}
      <path d="M-47,-50L-37,-58" stroke="#4d5b88" stroke-width="5" stroke-linecap="round"/><path d="M-47.6,-53L-37.6,-61L-35,-50L-45,-42Z" fill="#d6322b"/><path d="M-47.2,-52L-37.4,-60" stroke="#ff9d8c" stroke-width="1"/><path d="M-45.4,-49.6L-35.8,-57.4M-44.8,-46L-35.2,-53.6" stroke="#8d1618" stroke-opacity=".5" stroke-width=".7"/>
      ${slats}<path d="M-44,-22.6H42l0,2.4H-44z" fill="#8d1618"/>
      ${tube(leg, 0, 0)}${tube(run, 0, 0)}${tube(back, 0, 0)}
      ${SLOTS.map(q => `<g class="mand">${mandarin(...q)}</g>`).join('')}
      <path d="M59,-24C74,-18 66,-2 80,1C90,3 96,-4 90,-7C84,-9 80,0 92,3" stroke="#b8231f" stroke-width="1.9" fill="none" stroke-linecap="round"/><path d="M59.4,-24.6C74,-19 66.6,-3 80,.2" stroke="#ff8f7d" stroke-width=".7" fill="none" stroke-linecap="round"/>
      <path d="${spline([[-52, 2], [-40, -3], [-20, -1.4], [4, -2.6], [26, -1], [44, -3], [56, 1.6], [20, 5], [-30, 5]])}" fill="url(#aHeap)"/>`)}</g>`;
  }

  /* ================= созвездие козы (символ 2027 года) =================
     одной звезды не хватает: GOAT.hole. Линии к ней (lost) обрываются, пока её не зажгут */
  const GOAT = {w: 240, h: 210, hole: [78, 62],
    stars: [[34, 84, 2.6], [46, 112, 1.8], [112, 22, 2.4], [102, 106, 2.8], [196, 88, 3], [222, 66, 1.9], [92, 148, 2.2], [98, 196, 2.5], [128, 138, 2], [130, 196, 2.2], [172, 136, 2.2], [194, 158, 1.9], [186, 196, 2.5]],
    lines: [[0, 1], [3, 4], [4, 5], [3, 6], [6, 7], [3, 8], [8, 9], [8, 10], [4, 10], [10, 11], [11, 12]], lost: [0, 2, 3]};
  function goat() {
    const S = GOAT.stars, H = GOAT.hole, star = (x, y, q, c = '') => `<g${c}><circle cx="${x}" cy="${y}" r="${q * 4.2}" fill="url(#goG)"/><circle cx="${x}" cy="${y}" r="${q}" fill="#fffdf2"/></g>`;
    const cut = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k].map(f1).join(',');
    return `<svg viewBox="0 0 ${GOAT.w} ${GOAT.h}" aria-hidden="true"><defs>${rad('goG', .5, .5, .5, [0, '#dfe9ff', .75], [.4, '#a9c2ff', .22], [1, '#a9c2ff', 0])}${lin('goF', 1, [0, '#cfe0ff', .34], [1, '#8fb1ff', .1])}</defs>
      <g class="go-body"><path d="M78,60C70,62 60,70 50,76C42,80 34,80 33,85C33,91 40,94 47,94C50,101 49,108 46,116C54,112 58,104 59,96C66,98 72,97 77,94C82,102 84,112 87,122C89,134 90,142 90,152L88,178L93,198L104,198L103,182L106,158C112,156 118,154 124,150L124,178L127,198L137,198L137,180L141,150C152,150 162,147 168,143C174,150 184,154 187,162L183,180L181,198L192,198L198,180C200,168 200,156 199,146C206,130 208,110 203,96C212,90 222,82 226,64C216,66 206,74 199,82C184,80 164,86 146,88C128,90 116,86 108,78C102,70 94,62 86,58Z" fill="url(#goF)" stroke="#cfe0ff" stroke-opacity=".5" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M74,59C74,42 88,24 113,20C124,18 133,24 134,33C126,28 117,29 109,35C98,42 90,50 86,60Z" fill="url(#goF)" stroke="#cfe0ff" stroke-opacity=".6" stroke-width="1.1" stroke-linejoin="round"/><path d="M82,42l8,6M90,33l8,7M101,26l6,8M113,22l3,8" stroke="#cfe0ff" stroke-opacity=".4" stroke-width="1" stroke-linecap="round"/>
        <path d="M86,62C94,62 103,67 108,75C98,77 89,73 84,67Z" fill="#b9ceff" fill-opacity=".28" stroke="#cfe0ff" stroke-opacity=".5" stroke-width="1"/><ellipse cx="62" cy="77" rx="2.2" ry="2.600" fill="#eef4ff" opacity=".9"/><path d="M36,88q5,2 9,0" stroke="#cfe0ff" stroke-opacity=".5" stroke-width="1" fill="none" stroke-linecap="round"/></g>
      <g fill="none" stroke="#b9ceff" stroke-width="1.2" stroke-linecap="round"><path stroke-opacity=".5" d="${GOAT.lines.map(([a, b]) => `M${cut(S[a], S[b], .06)}L${cut(S[a], S[b], .94)}`).join('')}"/><path class="go-cut" stroke-opacity=".5" stroke-dasharray="1.5 5" d="${GOAT.lost.map(k => `M${cut(S[k], H, .08)}L${cut(S[k], H, .62)}`).join('')}"/>
        <g class="go-new" stroke-opacity=".8">${GOAT.lost.map(k => `<path pathLength="1" d="M${H.join(',')}L${S[k][0]},${S[k][1]}"/>`).join('')}</g></g>
      ${S.map(q => star(...q)).join('')}${star(H[0], H[1], 3.6, ' class="go-star"')}<circle class="poke" data-k="goat" cx="${H[0]}" cy="${H[1]}" r="15" fill="transparent"/></svg>`;
  }

  /* ================= козочка, сошедшая с созвездия =================
     смотрит вправо, (0,0) — снег под животом. Части отдельно: их собирает и подвал сайта, и поляна */
  const KID = {neck: [17, -50], hips: [[-19, -32], [15, -32]], far: [[-12, -33], [22, -33]], tail: [-31, -52]};
  const kid = {
    body: `<path d="M-33,-46C-35,-58 -24,-63 -12,-60C-2,-58 8,-60 17,-63C27,-62 32,-50 28,-39C24,-28 12,-25 0,-25C-14,-24 -30,-28 -33,-46Z" fill="url(#aFur)"/><path d="M-26,-30q3,4 7,1q3,5 7,1q3,5 7,1q3,5 7,1q3,4 7,0q3,3 6,-1q4,1 6,-4" fill="none" stroke="#a9bbe6" stroke-width="1.800" stroke-linecap="round"/><path d="M-25,-53q4,-4 8,-1M-14,-49q4,-4 8,-1M-20,-42q4,-4 8,-1M-6,-40q4,-4 8,-1M2,-52q4,-4 8,-1" stroke="#b5c4ea" stroke-width="1.500" fill="none" stroke-linecap="round"/>`,
    head: `<path d="M14,-44C10,-56 12,-70 20,-78C28,-84 38,-82 41,-74C46,-72 52,-67 53,-62C53,-57 48,-55 43,-56C38,-56 35,-57 33,-59C32,-52 31,-46 27,-41C22,-38 17,-40 14,-44Z" fill="url(#aFur)"/><path d="M33,-59C33,-52 31,-46 27,-41" stroke="#a9bbe6" stroke-width="1.500" fill="none" stroke-linecap="round"/>
      <path d="M26,-80C22,-92 12,-99 2,-97C9,-93 13,-87 17,-76Z" fill="#b98a3a"/><path d="M31,-81C29,-95 20,-104 8,-104C17,-99 21,-91 23,-78Z" fill="url(#aGoldV)"/><path d="M13,-101l-1,4M19,-97l-3,3M23,-91l-4,2M25,-85l-4,1" stroke="#8a5f1c" stroke-opacity=".6" stroke-width="1.300" stroke-linecap="round"/>
      <path d="M22,-72C12,-76 4,-72 1,-64C9,-61 18,-63 24,-67Z" fill="url(#aFur)" stroke="#b5c4ea" stroke-width=".8"/><path d="M19,-69.600C12,-71.600 7,-69 4.600,-65.200C10,-64 16,-65 20,-67Z" fill="#f2b9c0"/>
      <path d="M24,-82q4,-4 8,-1q4,-3 6,2q-2,4 -6,3q-4,3 -8,-4z" fill="#fff"/><g class="k-eye"><ellipse cx="36" cy="-69.600" rx="3" ry="3.700" fill="#1d1724"/><circle cx="37" cy="-71.200" r="1.200" fill="#fff"/></g><path d="M32.600,-74.400q3,-2.400 6,-.6" stroke="#8fa2d6" stroke-width="1.200" fill="none" stroke-linecap="round"/><ellipse cx="38" cy="-63" rx="4.400" ry="2.800" fill="url(#aBlush)"/>
      <path d="M53,-63C54,-60 52,-58.600 50,-59C49,-61 50,-63 53,-63Z" fill="#e58a97"/><path d="M50,-58.600q-3,2.400 -7,.6" stroke="#8b7f95" stroke-width="1.100" fill="none" stroke-linecap="round"/><path d="M44,-56C44,-50 41,-46 38,-43C37.600,-48 37,-52 38,-56Z" fill="#fff"/><path d="M41,-54q0,4 -2,7" stroke="#b5c4ea" stroke-width="1" fill="none" stroke-linecap="round"/>
      <path d="M12,-53C18,-46 26,-43 33,-47L33,-42C26,-37 17,-40 11,-47Z" fill="#d6322b"/><path d="M13,-51C19,-45 26,-42.600 32,-45.600" stroke="#ff9d8c" stroke-width="1" fill="none"/><circle cx="29" cy="-38.600" r="4.400" fill="url(#aGoldV)"/><circle cx="27.800" cy="-40" r="1.300" fill="#fff"/><path d="M26.400,-37.600h5.200" stroke="#8a5f1c" stroke-width="1"/>
      <path d="M27,-91l1.500,3.600 3.900,.3 -3,2.500 .9,3.800 -3.300,-2 -3.300,2 .9,-3.800 -3,-2.500 3.900,-.3z" fill="#fff3c4"/>`,
    leg: `<path d="M-6,-4C-6,6 -4,12 -3.400,24L-3.600,27H3.800L3.600,24C4,12 6.400,6 6,-4Z" fill="url(#aFur)"/><path d="M-3.800,26H4L5,32H-4.400Z" fill="#4a4660"/>`,
    legF: `<path d="M-5,-4C-5,6 -4,12 -3.400,24L-3.600,27H3.800L3.600,24C4,12 5.400,6 5,-4Z" fill="#a9b8de"/><path d="M-3.800,26H4L5,32H-4.400Z" fill="#37334a"/>`,
    tail: `<path d="M2,3C-8,2 -13,-5 -11,-13C-6,-13 1,-9 5,-3Z" fill="url(#aFur)" stroke="#b5c4ea" stroke-width=".8"/>`,
  };
  const kidSvg = () => `<ellipse cx="0" cy="1" rx="36" ry="6" fill="url(#aCast)"/><g class="k-all">${KID.far.map(([a, b], i) => `<g transform="translate(${a},${b})"><g class="k-leg k-far${i}">${kid.legF}</g></g>`).join('')}<g transform="translate(${KID.tail})"><g class="k-tail">${kid.tail}</g></g>${KID.hips.map(([a, b], i) => `<g transform="translate(${a},${b})"><g class="k-leg k-leg${i}">${kid.leg}</g></g>`).join('')}${kid.body}<g class="k-head">${kid.head}</g></g>`;

  /* ================= мышонок ================= */
  const mouse = () => `<svg viewBox="0 0 48 42" aria-hidden="true"><defs>${rad('moF', .4, .25, .85, [0, '#d3d6e4'], [.5, '#a4a8bd'], [1, '#6c7089'])}${rad('moE', .45, .45, .6, [0, '#f7c3c8'], [.7, '#dd919c'], [1, '#b87482'])}</defs>
    <circle cx="11.6" cy="12" r="9.4" fill="url(#moF)"/><circle cx="36.4" cy="12" r="9.4" fill="url(#moF)"/><circle cx="12" cy="12.6" r="6.6" fill="url(#moE)"/><circle cx="36" cy="12.6" r="6.6" fill="url(#moE)"/>
    <path d="M8,42C5,30 8,17 15,12.6C20,9.4 28,9.4 33,12.6C40,17 43,30 40,42Z" fill="url(#moF)"/><path d="M14,40C13,31 18,25 24,25C30,25 35,31 34,40Z" fill="#e9ebf4" opacity=".75"/><path d="M22,9.6q.6,-3.4 -1,-5.4M24.4,9.4q.8,-3 .4,-5.4" stroke="#a4a8bd" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="16.6" cy="20.4" rx="2.8" ry="3.3" fill="#17131c"/><ellipse cx="31.4" cy="20.4" rx="2.8" ry="3.3" fill="#17131c"/><circle cx="15.7" cy="19" r="1.1" fill="#fff"/><circle cx="30.5" cy="19" r="1.1" fill="#fff"/>
    <ellipse cx="12.4" cy="25.4" rx="2.8" ry="1.9" fill="#e79aa4" opacity=".5"/><ellipse cx="35.6" cy="25.4" rx="2.8" ry="1.9" fill="#e79aa4" opacity=".5"/><path d="M21.4,24.6Q24,23 26.6,24.6Q26,27.4 24,27.8Q22,27.4 21.4,24.6Z" fill="#e0707f"/><circle cx="23" cy="24.8" r=".6" fill="#fff"/><path d="M24,27.8v1.6M24,29.4q-1.8,1.4 -3.4,0M24,29.4q1.8,1.4 3.4,0" stroke="#7a6f85" stroke-width=".9" fill="none" stroke-linecap="round"/>
    <path d="M17,26.6L5,24.4M17,28L5.4,30M31,26.6L43,24.4M31,28L42.6,30" stroke="#eef1f8" stroke-width=".7" stroke-linecap="round"/>
    <path d="M12,36.4q-.6,-4.4 3.4,-4.4q3.6,.2 3,4.4zM29.6,36.4q-.6,-4.4 3,-4.4q4,0 3.4,4.4z" fill="#e9a3ac"/></svg>`;

  /* ================= еловая ветка ================= */
  // ветка вдоль кривой: иголки в два слоя, сверху снег
  function branch(pts, size, seed, snow = true) {
    const r = rng(seed), q = t => { const n = pts.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n, i + 2)]]; return [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3)); };
    const N = Math.round(pts.reduce((s, p, i) => i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0) / 2.6), L = ['', '', ''];
    for (let i = 0; i < N; i++) { const t = i / N, p = q(t), e = q(Math.min(1, t + .01)), a = Math.atan2(e[1] - p[1], e[0] - p[0]); for (const s of [-1, 1]) { const aa = a + s * (.75 + r() * .5), l = size * (.7 + r() * .5); L[s < 0 ? (r() < .5 ? 2 : 1) : (r() < .6 ? 0 : 1)] += `M${f1(p[0])},${f1(p[1])}l${f1(Math.cos(aa) * l)},${f1(Math.sin(aa) * l)}`; } }
    const line = spline(Array.from({length: 24}, (_, i) => q(i / 23)), false);
    let caps = ''; if (snow) for (let t = .04 + r() * .05; t < .93; t += .09 + r() * .09) { const p = q(t), k = size * (.75 + r() * .7); caps += `<path d="${spline([[p[0] - k, p[1] - size * .18], [p[0] - k * .5, p[1] - size * .62], [p[0] + k * .2, p[1] - size * .7], [p[0] + k * .9, p[1] - size * .34], [p[0] + k, p[1] - size * .1], [p[0] + k * .3, p[1] - size * .16], [p[0] - k * .3, p[1] - size * .02]])}" fill="url(#aSnowT)"/>`; }
    return `<g fill="none" stroke-linecap="round"><path d="${line}" stroke="#4f3220" stroke-width="${f1(size * .26)}"/><path d="${L[0]}" stroke="#0f4a30" stroke-width="${f1(size * .15)}"/><path d="${L[1]}" stroke="#1f7549" stroke-width="${f1(size * .14)}"/><path d="${L[2]}" stroke="#3fa56b" stroke-width="${f1(size * .12)}"/></g>${caps}`;
  }

  const defs = () => `${firDefs()}
    ${lin('aFirM', 1, [0, '#1d3a6d'], [1, '#122751'])}${lin('aFirF', 1, [0, '#183463'], [1, '#0a1835'])}${lin('aPad', 1, [0, '#ffffff'], [1, '#b9c9ee'])}${lin('aPadS', 1, [0, '#b4c4ec'], [1, '#6f88c6'])}
    ${lin('aLog0', 1, [0, '#a5714d'], [.3, '#855638'], [.72, '#5f3b27'], [1, '#2f1c13'])}${lin('aLog1', 1, [0, '#976545'], [.3, '#774b31'], [.72, '#543322'], [1, '#2a1811'])}${lin('aLog2', 1, [0, '#ae7a55'], [.3, '#8b5b3c'], [.72, '#643f2a'], [1, '#311d14'])}
    ${rad('aEnd', .42, .38, .62, [0, '#e0b088'], [.6, '#b98259'], [1, '#5a3724'])}${lin('aGable', 1, [0, '#3a2318'], [1, '#744a32'])}${lin('aShadeV', 1, [0, '#170c08', .6], [1, '#170c08', 0])}
    ${lin('aFrame', 1, [0, '#ffffff'], [1, '#c3d1ef'])}${lin('aShut', 0, [0, '#4b85dc'], [1, '#2a559f'])}${lin('aBrick', 0, [0, '#b4654b'], [.6, '#8d4a37'], [1, '#5c2e24'])}${lin('aPick', 0, [0, '#8a6046'], [.5, '#65432f'], [1, '#3d2619'])}
    ${lin('aSnowT', 1, [0, '#ffffff'], [.6, '#edf2ff'], [1, '#bfcdef'])}${lin('aDrift', 1, [0, '#ffffff'], [.45, '#dfe7fa'], [1, '#93a7da'])}${lin('aDriftS', 1, [0, '#ffffff'], [1, '#dbe4fa'])}${lin('aIce', 1, [0, '#f4f8ff'], [1, '#9cc0f5', .75])}${lin('aGoldV', 1, [0, '#ffe7a6'], [1, '#b98233'])}
    ${rad('aWarm', .5, .5, .5, [0, '#ffc562', .5], [.5, '#ffb347', .18], [1, '#ffb347', 0])}${rad('aPool', .5, .5, .5, [0, '#ffd27a', .62], [.6, '#ffc25e', .22], [1, '#ffc25e', 0])}${rad('aGlass', .5, .4, .75, [0, '#fff6cf', .85], [.5, '#ffd768', .3], [1, '#f08a24', .62])}
    ${lin('aWall', 0, [0, '#b4c5f0'], [.45, '#7d94d2'], [1, '#465da3'])}${lin('aDome', 0, [0, '#ffeeb8'], [.35, '#e9b852'], [.75, '#a87430'], [1, '#6b4725'])}${lin('aTent', 0, [0, '#7f98d8'], [.5, '#4866b4'], [1, '#2a4182'])}
    ${rad('aHalo', .5, .5, .5, [0, '#dbe7ff', .36], [.45, '#bcd0ff', .12], [1, '#dbe7ff', 0])}${rad('aHalo2', .5, .5, .5, [0, '#fff6d8', .5], [.68, '#fff3cc', .34], [1, '#fff3cc', 0])}${rad('aMoon', .36, .32, .78, [0, '#fffef6'], [.5, '#f7efcf'], [1, '#dccf9f'])}${rad('aLimb', .4, .37, .68, [0, '#a98f54', 0], [.72, '#a98f54', 0], [1, '#8d7444', .45])}${rad('aCrater', .62, .66, .7, [0, '#efe5c2'], [.7, '#cdbf92'], [1, '#b3a374'])}
    ${rad('aSnowB', .35, .27, .82, [0, '#ffffff'], [.38, '#f6f9ff'], [.66, '#d7e1f8'], [.9, '#a3b5e2'], [1, '#b4c4ec'])}${rad('aOcc', .5, .5, .5, [0, '#5d74b8', .62], [1, '#5d74b8', 0])}${rad('aCast', .5, .5, .5, [0, '#5a70b4', .6], [.6, '#6d83c4', .3], [1, '#6d83c4', 0])}${lin('aHeap', 1, [0, '#ffffff'], [.5, '#eef3ff'], [1, '#e6edfd', 0])}${lin('aMound', 1, [0, '#ffffff'], [.35, '#eef3ff'], [.86, '#dfe7fb'], [1, '#dfe7fb', 0])}
    ${lin('aRed', 1, [0, '#f0554a'], [.5, '#d6322b'], [1, '#9c1a1c'])}${lin('aTin', 0, [0, '#8496c2'], [.24, '#eef3ff'], [.5, '#9aaad0'], [.82, '#56658f'], [1, '#7688b6'])}${lin('aCarrot', 1, [0, '#ffb35a'], [.5, '#f58a1f'], [1, '#c9590d'])}${rad('aBerry', .35, .3, .8, [0, '#ff9a86'], [.35, '#e2342c'], [1, '#8d1216'])}${rad('aBlush', .5, .5, .5, [0, '#ff8f9c', .62], [1, '#ff8f9c', 0])}
    ${lin('aInk', 1, [0, '#3a4260'], [.5, '#1c1f30'], [1, '#12131f'])}${lin('aBirdBack', 1, [0, '#aab6d2'], [.6, '#7c89a8'], [1, '#69748f'])}${rad('aBirdRed', .6, .28, .8, [0, '#ff8a63'], [.4, '#ee4a35'], [1, '#b3221f'])}${lin('aBeak', 1, [0, '#6c7288'], [.5, '#31343f'], [1, '#15161d'])}
    ${lin('aCat', 1, [0, '#3b3347'], [1, '#17121e'])}${rad('aFur', .4, .28, .85, [0, '#ffffff'], [.55, '#f1f5ff'], [1, '#b5c4ea'])}${lin('aEar', 1, [0, '#f7cdd2'], [1, '#e59aa5'])}${rad('aMand', .34, .3, .8, [0, '#ffd08a'], [.38, '#fb9d30'], [.78, '#ec7b14'], [1, '#c4560a'])}${lin('aLeaf', 0, [0, '#2f7d3c'], [1, '#6dbb58'])}`;

  return {defs, fir, FIRV, izba, fence, church, moon, snowman, bird, cat, hare, sled, goat, GOAT, kid, KID, kidSvg, at, mandarin, mouse, branch, blob, spline, rng};
})();
