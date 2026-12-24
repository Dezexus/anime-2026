{
const VER = document.currentScript?.src.split('?')[1], verOf = f => VER ? `${f}?${VER}` : f; // номер версии (scripts/stamp.py): файлы, которые грузятся позже, берём той же версии
const Y = window.YEAR;
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plural = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; return f[a > 10 && a < 20 ? 2 : b === 1 ? 0 : b >= 2 && b <= 4 ? 1 : 2]; };
const nf = n => Math.round(n).toLocaleString('ru-RU');
const MONTHS = ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const MON3 = ['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
const KINDS = {tv:'TV-сериалы',movie:'Фильмы',ova:'OVA',ona:'ONA',special:'Спешлы',tv_special:'TV-спешлы',music:'Клипы',pv:'Промо',cm:'Реклама'};
const W = {тайтл:['тайтл','тайтла','тайтлов'],серия:['серия','серии','серий'],час:['час','часа','часов'],день:['день','дня','дней']};
const T = id => Y.titles[id] || {n:'?', p:null};
const U = Object.fromEntries(Y.users.map(u => [u.nick, u]));
const ava = nick => U[nick] ? `<img decoding="async" src="${esc(U[nick].avatar)}" alt="${esc(nick)}" loading="lazy">` : '';
const poster = (id, cls = 'cover') => { const t = T(id); return t.p ? `<img decoding="async" class="${cls}" src="${esc(t.p)}" alt="${esc(t.n)}" loading="lazy">` : `<img decoding="async" class="${cls}" alt="">`; };
const fmtDate = d => { const [y, m, dd] = d.split('-'); return `${+dd} ${['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'][m - 1]}`; };
const byHours = [...Y.users].sort((a, b) => b.s.hours - a.s.hours);

/* ---------- обратный отсчёт: перекидные таблички ---------- */
const target = new Date(Y.year + 1, 0, 1, 0, 0, 0);
const nyHere = () => Date.now() >= target;
const UNITS = [['d', W.день], ['h', W.час], ['m', ['минута','минуты','минут']], ['s', ['секунда','секунды','секунд']]];
$('countdown').innerHTML = UNITS.map(([k], i) => `${i ? '<span class="sep" aria-hidden="true">:</span>' : ''}<div class="unit"><b id="cd-${k}">00</b><span id="cd-${k}l"></span></div>`).join('');
let newYearDone = false;
function tick() {
  let ms = target - new Date();
  if (ms <= 0) {
    if (!newYearDone) { newYearDone = true; $('intro-cd').parentElement.textContent = 'Куранты пробили. С праздником!'; $('countdown').innerHTML = `<b style="font-family:var(--display);font-size:34px">С Новым ${Y.year + 1}!</b>`; celebrate(); }
    return;
  }
  const v = {d: Math.floor(ms / 864e5), h: Math.floor(ms % 864e5 / 36e5), m: Math.floor(ms % 36e5 / 6e4), s: Math.floor(ms % 6e4 / 1e3)};
  for (const [k, f] of UNITS) {
    const el = $('cd-' + k), txt = String(v[k]).padStart(2, '0');
    if (el.textContent !== txt) { el.textContent = txt; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
    $('cd-' + k + 'l').textContent = plural(v[k], f);
  }
  const p2 = n => String(n).padStart(2, '0');
  $('intro-cd').textContent = `${v.d} ${plural(v.d, W.день)} ${p2(v.h)}:${p2(v.m)}:${p2(v.s)}`;
}
/* короткий шёпот у предмета: «мяу», «загадай желание» */
function whisper(x, y, text) {
  const w = document.createElement('span'); w.className = 'whisper script'; w.textContent = text;
  document.body.appendChild(w); const hw = w.offsetWidth / 2 + 10;
  w.style.left = `${Math.max(hw, Math.min(innerWidth - hw, x))}px`; w.style.top = `${Math.max(40, y)}px`;
  if (text.length > 14) w.style.animationDuration = '3.4s';
  w.addEventListener('animationend', () => w.remove());
  if (FX.reduce) setTimeout(() => w.remove(), 2200);
}
function celebrate() { for (let i = 0; i < 6; i++) setTimeout(() => FX.burst(innerWidth * (0.2 + Math.random() * .6), innerHeight * .4, 120), i * 400); }
tick(); setInterval(tick, 1000);

/* телефонная вёрстка — в mobile.css, здесь только то, чего стилями не сделать */
const PHONE = matchMedia('(max-width:700px)');
/* длинный список на телефоне показываем частью; если выбран человек — целиком, но только его */
function shorten(list, keep) {
  const n = list.children.length; if (n <= keep + 1) return;
  [...list.children].forEach((el, i) => el.classList.toggle('extra', i >= keep));
  const b = document.createElement('button'); b.className = 'ghost more-btn phone-more'; b.textContent = `Показать ещё ${n - keep}`;
  b.onclick = () => list.classList.add('full'); list.classList.add('cut'); list.after(b);
}

/* ---------- находки ----------
   в рисунках спрятано десять мелочей: живность и то, что хочется поправить. За каждую — мандарин на санки в подвале,
   за все — северное сияние. Исправленное таким и остаётся: классы got-<ключ> на странице */
const FINDS = { // ключ → подсказка, которую дают санки
  cat: 'кто-то греется у окна', bird: 'на заборе сидят красногрудые', moon: 'луна так весь праздник проспит', goat: 'в созвездии не хватает звезды',
  shoot: 'падающую звезду можно поймать', bulb: 'в гирлянде не горит лампочка', mouse: 'между разделами кто-то шуршит', stamp: 'на личных итогах марка отклеилась',
  snowman: 'снеговика бы собрать', hare: 'за сугробом торчат уши',
};
const FIND_N = Object.keys(FINDS).length;
/* когда осталось найти одну-две, появляется кнопка. Сначала она спрашивает, нужна ли подсказка, и только после согласия
   показывает наводку: в какую сторону смотреть, но не что именно нажать. Наводки открываются по одной */
const FIND_HELP = {
  moon: 'Подними глаза к небу в самом верху страницы: кое-кто там проспит весь праздник.', goat: 'На небе в самом верху одно созвездие выглядит незаконченным.',
  shoot: 'На небо стоит смотреть подольше: иногда там что-то пролетает.', bulb: 'Присмотрись к гирлянде: все ли огни на месте?',
  mouse: 'Задержись там, где один раздел сменяет другой: на снегу бывает движение.', stamp: 'Эта находка не на главной странице. Ищи там, куда приходит почта Деда Мороза.',
  cat: 'Пролистай до самого низа и загляни в окна.', bird: 'Пролистай до самого низа и осмотри забор.',
  snowman: 'В самом низу кто-то лежит по частям. Одного нажатия ему мало.', hare: 'В самом низу присмотрись к сугробам.',
};
const hintShown = new Set();
function hintButton() {
  const left = Object.keys(FINDS).filter(k => !found.includes(k)), show = left.length >= 1 && left.length <= 2;
  let b = $('hintb'), p = $('hintp');
  if (!show) { b?.remove(); p?.remove(); return; }
  if (!b) {
    b = document.createElement('button'); b.id = 'hintb'; b.className = 'hintb'; b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'hintp');
    p = document.createElement('div'); p.id = 'hintp'; p.className = 'hintp'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Подсказка');
    document.body.append(b, p);
    const set = on => { p.hidden = !on; b.setAttribute('aria-expanded', on ? 'true' : 'false'); };
    b.addEventListener('click', e => { e.stopPropagation(); set(p.hidden); if (!p.hidden) SND.paper(.014); });
    p.addEventListener('click', e => {
      e.stopPropagation(); const act = e.target.closest('button')?.dataset.act;
      if (act === 'no') { set(false); b.focus(); }
      if (act === 'yes') { const k = Object.keys(FINDS).filter(q => !found.includes(q) && !hintShown.has(q))[0]; if (k) { hintShown.add(k); SND.paper(.014); hintButton(); p.querySelector('button')?.focus(); } }
    });
    document.addEventListener('click', () => set(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !p.hidden) { set(false); b.focus(); } });
  }
  const open = left.filter(k => hintShown.has(k)), more = left.length - open.length;
  b.innerHTML = `${MANDARIN}<span>${left.length === 1 ? 'Осталась одна' : 'Осталось две'}</span>`;
  p.innerHTML = (open.length ? `<b>${open.length === 1 ? 'Наводка' : 'Наводки'}</b><ul>${open.map(k => `<li>${FIND_HELP[k]}</li>`).join('')}</ul>` : `<b>Нужна подсказка?</b><p>Самому найти интереснее. Подсказка только намекнёт, куда смотреть.</p>`)
    + (more ? `<div class="hintp-act"><button type="button" data-act="yes">${open.length ? 'Подсказать и вторую' : 'Да, подскажи'}</button><button type="button" class="quiet" data-act="no">${open.length ? 'Дальше сам' : 'Нет, сам найду'}</button></div>` : '');
}
let found = []; try {
  found = JSON.parse(localStorage.getItem('finds') || '[]').filter(k => FINDS[k]);
  // луна, марка и снеговик стали другими: их ищут заново, остальное засчитано
  if (localStorage.getItem('findsV') !== '2') { found = found.filter(k => !['moon', 'stamp', 'snowman'].includes(k)); localStorage.setItem('finds', JSON.stringify(found)); localStorage.setItem('findsV', '2'); }
} catch (e) {}
const MANDARIN = `<svg viewBox="-9 -15 23 24" aria-hidden="true">${Art.mandarin(0, 0, 1)}</svg>`;
function syncFinds() {
  document.querySelectorAll('.mand').forEach((m, i) => m.classList.toggle('on', i < found.length));
  document.documentElement.classList.toggle('aurora-on', found.length === FIND_N);
  for (const k of found) document.documentElement.classList.add('got-' + k);
  hintButton();
}
/* нашли впервые: мандарин летит к счётчику, счётчик на пару секунд показывается и прячется */
function find(k, x, y) {
  if (!FINDS[k] || found.includes(k)) return false;
  found.push(k); localStorage.setItem('finds', JSON.stringify(found));
  const n = found.length, all = n === FIND_N;
  let chip = $('finds'); if (!chip) { chip = document.createElement('div'); chip.id = 'finds'; chip.className = 'finds'; chip.setAttribute('role', 'status'); document.body.appendChild(chip); }
  chip.innerHTML = `${MANDARIN}<b>${n} из ${FIND_N}</b>${n === 1 ? '<span>Мандарин за находку. Ищи ещё!</span>' : all ? '<span>Все! Коза ждёт в самом низу</span>' : ''}`;
  clearTimeout(find.t); chip.classList.add('on'); find.t = setTimeout(() => chip.classList.remove('on'), all || n === 1 ? 5200 : 3000);
  ['C5', 'E5', 'G5'].forEach((q, i) => SND.tine(SND.N[q] * 2 ** (n / 24), i * .08, .016));
  FX.burst(x, y, 16, .4, ['#f58a1f', '#ffc07a', '#2f8a52', '#ffffff'], true);
  const land = () => { syncFinds(); if (all) { SND.arp(['C5', 'E5', 'G5', 'C6', 'E6'], .12, .022); SND.jingle(.4, .006, 10); celebrate(); setTimeout(kidRun, 2600); } };
  if (FX.reduce) { land(); return true; }
  const m = document.createElement('div'); m.className = 'mfly'; m.innerHTML = MANDARIN; document.body.appendChild(m);
  const r = chip.querySelector('svg').getBoundingClientRect(), tx = r.left + r.width / 2, ty = Math.max(24, r.top + r.height / 2);
  m.animate([{transform: `translate(${x}px,${y}px) scale(.4)`}, {transform: `translate(${x}px,${y - 46}px) scale(1.7)`, offset: .3, easing: 'cubic-bezier(.5,0,.7,.6)'}, {transform: `translate(${tx}px,${ty}px) scale(1) rotate(300deg)`}], {duration: 950, easing: 'ease-out'}).onfinish = () => { m.remove(); land(); };
  return true;
}

/* ---------- гирлянда и буквы заголовка ---------- */
function garland() {
  const g = $('garland'), w = g.clientWidth, swags = Math.max(2, Math.round(w / 420)), per = 11, sag = w < 600 ? 34 : 46;
  const cols = ['#e23b2e', '#f1b84b', '#4fd1a5', '#7fb8ff', '#ff8fb1'];
  let path = '', bulbs = '', n = 0;
  for (let k = 0; k < swags; k++) {
    const x0 = k / swags * w, x1 = (k + 1) / swags * w;
    path += `M${x0},6 Q${(x0 + x1) / 2},${6 + sag * 2} ${x1},6 `;
    for (let i = 1; i < per; i++) {
      const t = i / per, x = x0 + (x1 - x0) * t, y = 6 + sag * 4 * t * (1 - t), slope = Math.atan2(sag * 4 * (1 - 2 * t), x1 - x0);
      bulbs += `<i class="bulb" style="left:${x.toFixed(1)}px;top:${(y + 2).toFixed(1)}px;--c:${cols[n % cols.length]};--d:${(Math.random() * 2).toFixed(2)}s;--t:${(1.4 + Math.random() * 1.4).toFixed(2)}s;--r:${(slope * 57).toFixed(0)}deg"></i>`;
      n++;
    }
  }
  g.innerHTML = `<svg aria-hidden="true"><path d="${path}" fill="none" stroke="#2b2836" stroke-width="2"/></svg>${bulbs}`;
  // одна лампочка перегорела: её можно починить
  if (!found.includes('bulb')) { const b = g.querySelectorAll('.bulb')[Math.round(n * .3)]; b.classList.add('dead', 'poke'); b.dataset.k = 'bulb'; }
}
garland(); new ResizeObserver(garland).observe($('garland'));
let ci = 0;
for (const w of document.querySelectorAll('#h1 .w')) w.innerHTML = [...w.textContent].map(c => `<span class="ch" style="--i:${ci++}">${esc(c)}</span>`).join('');
document.querySelector('.hero').addEventListener('click', e => { if (!e.target.closest('a,button') && !(!e.target.closest('.hero-figs,.countdown') && pokeLive(e, $('top')))) { FX.launchAt(e.clientX, e.clientY); SND.whoosh(true, .5, .012); } });
FX.onBoom = () => SND.boom(.045);
const fxBtn = $('fx-toggle');
const syncFx = () => fxBtn.setAttribute('aria-pressed', FX.enabled);
fxBtn.onclick = () => { FX.setEnabled(!FX.enabled); syncFx(); };
if (FX.reduce) fxBtn.hidden = true;
syncFx();

/* ---------- шапка ---------- */
const G = Y.group;
/* Всё, что движется, вынуто из больших рисунков: каждый житель — отдельная маленькая картинка, которую двигает видеокарта.
   Иначе любое шевеление заставляет браузер заново рисовать тысячи деталей в каждом кадре. */
const SVGNS = 'http://www.w3.org/2000/svg';
const meter = document.createElementNS(SVGNS, 'svg');
meter.setAttribute('width', 0); meter.setAttribute('height', 0); meter.setAttribute('aria-hidden', 'true');
meter.style.cssText = 'position:absolute;visibility:hidden'; document.body.appendChild(meter);
function spriteLayer(svg, fitBy, cls) { // fitBy: 'max' — рисунок заполняет место (slice), 'min' — вписан (meet); прижат к низу
  const box = document.createElement('div'), fit = document.createElement('div'), vb = svg.viewBox.baseVal;
  box.className = cls; box.setAttribute('aria-hidden', 'true'); fit.className = 'sp-fit'; box.appendChild(fit);
  new ResizeObserver(() => {
    const w = svg.clientWidth, h = svg.clientHeight; if (!w || !h) return;
    const k = Math[fitBy](w / vb.width, h / vb.height);
    Object.assign(fit.style, {width: `${vb.width * k}px`, height: `${vb.height * k}px`, left: `${(w - vb.width * k) / 2}px`, top: `${h - vb.height * k}px`});
  }).observe(svg.parentElement);
  const place = (el, x, y, w, h) => { Object.assign(el.style, {left: `${(x - vb.x) / vb.width * 100}%`, top: `${(y - vb.y) / vb.height * 100}%`, width: `${w / vb.width * 100}%`, height: `${h / vb.height * 100}%`}); fit.appendChild(el); return el; };
  return {box, place, add(nodes, name, pad = 4) {
    const g = document.createElementNS(SVGNS, 'g'), s = document.createElementNS(SVGNS, 'svg');
    g.append(...nodes); meter.appendChild(g); const b = g.getBBox(), w = b.width + pad * 2, h = b.height + pad * 2;
    s.setAttribute('class', `sp ${name}`); s.setAttribute('viewBox', `${b.x - pad} ${b.y - pad} ${w} ${h}`); s.appendChild(g);
    return place(s, b.x - pad, b.y - pad, w, h);
  }};
}
function layerScene(svg) {
  const mk = extra => {
    const o = document.createElementNS(SVGNS, 'svg');
    for (const a of ['class', 'viewBox', 'preserveAspectRatio', 'aria-hidden']) if (svg.hasAttribute(a)) o.setAttribute(a, svg.getAttribute(a));
    o.classList.add(extra); return o;
  };
  const L = spriteLayer(svg, 'max', svg.getAttribute('class') + ' sc-live'), fxl = L.box;
  svg.querySelectorAll('.smoke').forEach(n => {
    const r = +n.getAttribute('r'), p = document.createElement('i'); p.className = 'sp smoke'; p.style.setProperty('--sd', n.style.getPropertyValue('--sd'));
    L.place(p, n.getAttribute('cx') - r, n.getAttribute('cy') - r, r * 2, r * 2); n.remove();
  });
  svg.querySelectorAll('.live').forEach(n => {
    const k = n.dataset.k, tail = n.querySelector('.cat-tail'), dir = n.dataset.dir;
    if (tail) { const w = tail.parentNode.cloneNode(false); tail.removeAttribute('class'); w.appendChild(tail); L.add([w], 'cat-tl', 2); }
    n.removeAttribute('class'); n.removeAttribute('data-k');
    const s = L.add([n], 'live', k === 'cat' || k === 'bird' ? 1 : 4); s.dataset.k = k;
    if (dir) s.dataset.dir = dir;
    if (k === 'snowman' && !found.includes(k)) s.classList.add('sm0');
  });
  svg.after(fxl);
  // искорки на снегу — на холсте, который занимает только полосу сугробов внизу рисунка
  const glints = [...svg.querySelectorAll('.glint')].map(n => {
    const g = {x: +n.getAttribute('cx'), y: +n.getAttribute('cy'), r: +n.getAttribute('r'), a: .2, b: 1, T: parseFloat(n.style.getPropertyValue('--gt')), d: parseFloat(n.style.getPropertyValue('--gd'))};
    n.remove(); return g;
  });
  const cv = document.createElement('canvas'), vb = svg.viewBox.baseVal, TOP = 785;
  cv.setAttribute('class', svg.getAttribute('class') + ' sc-glints'); cv.setAttribute('aria-hidden', 'true');
  fxl.after(cv);
  FX.twinkle(cv, glints, c => { // та же раскладка, что у рисунка: xMidYMax slice
    const w = svg.clientWidth, h = svg.clientHeight, k = Math.max(w / vb.width, h / vb.height);
    c.style.height = `${Math.ceil((vb.y + vb.height - TOP) * k)}px`;
    return {k, ox: (w - vb.width * k) / 2 - vb.x * k, oy: -TOP * k};
  }, svg.id !== 'scene');
  // на широком экране верх рисунка обрезается — опускаем луну в видимую часть неба (но не ниже храма)
  const moon = svg.querySelector('.sc-moon');
  let zz = null; if (moon && !FX.reduce) { zz = document.createElement('div'); zz.className = 'zz script'; zz.innerHTML = '<i>z</i><i>z</i><i>z</i>'; fxl.appendChild(zz); }
  const snore = () => { if (!zz) return; const r = moon.querySelector('[data-k=moon]').getBoundingClientRect(), b = fxl.getBoundingClientRect(); Object.assign(zz.style, {left: `${r.left - b.left + r.width * .72}px`, top: `${r.top - b.top + r.height * .2}px`, fontSize: `${Math.max(15, r.width * .26)}px`}); };
  if (moon) new ResizeObserver(() => {
    const w = svg.clientWidth, h = svg.clientHeight; if (!w || !h) return;
    const k = Math.max(w / vb.width, h / vb.height), top = vb.y + vb.height - h / k;
    if (vb.width / 2 + w / k / 2 < 1350) { // узкий экран: луна ушла за край — ставим её поменьше в свободное небо
      let px = w * .13, py = h * .235; const r = Math.min(w * .075, 56 * k);
      if (svg.id === 'hero-scene') { const t = svg.getBoundingClientRect().top; px = w * .82; py = (document.querySelector('.countdown').getBoundingClientRect().bottom + document.querySelector('.hero-figs').getBoundingClientRect().top) / 2 - t; py = Math.min(py, h - 360 * k - r - 8); }
      moon.setAttribute('transform', `translate(${(vb.width / 2 + (px - w / 2) / k).toFixed(1)},${(vb.y + vb.height - (h - py) / k).toFixed(1)}) scale(${(r / 56 / k).toFixed(3)}) translate(-1290,-170)`);
      snore(); return;
    }
    moon.setAttribute('transform', `translate(0,${Math.max(0, Math.min(330, top + 100) - 170).toFixed(1)})`); snore();
  }).observe(svg.parentElement);
  const front = svg.querySelector('.sc-front');
  if (front) { const fl = mk('sc-frontl'); fl.appendChild(front); cv.after(fl); }
}
$('hero-scene').innerHTML = Scene.scene({noFront: true, id: 'hero'});
$('foot-scene').innerHTML = Scene.scene({noFront: true, noMoon: true, cozy: true, narrow: innerWidth < 620, id: 'foot'});
layerScene($('hero-scene')); layerScene($('foot-scene'));
if (!FX.reduce) setInterval(() => { // кот моргает: короткая смена вместо вечной анимации
  if (document.hidden) return;
  const c = document.querySelectorAll('.live[data-k=cat]'); c.forEach(n => n.classList.add('blink')); setTimeout(() => c.forEach(n => n.classList.remove('blink')), 150);
}, 5200);
$('foot-hny').textContent = `С Новым ${Y.year + 1} годом!`;
// обёрточная бумага подарка человека — та же, что под ёлкой
const wrapSvg = (k, cls = 'wrap') => `<svg class="${cls}" aria-hidden="true"><rect width="100%" height="100%" fill="url(#gp${k % Scene.GIFTS.length})"/></svg>`;
$('hero-figs').innerHTML = [
  [nf(G.hours), 'часов аниме на всех'],
  [nf(G.episodes), 'серий'],
  [G.unique, `${plural(G.unique, W.тайтл)} без повторов`],
  [Math.round(G.hours / 24), 'суток, если смотреть без сна'],
].map(([n, l]) => `<div><div class="fig-n">${esc(n)}</div><div class="fig-l">${esc(l)}</div></div>`).join('');

const wallIds = Object.keys(Y.titles).filter(i => Y.titles[i].p)
  .map(i => [i, Y.users.filter(u => u.titles.some(r => r.id === i)).length]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
$('wall').innerHTML = [0, 1, 2].map(r => {
  const ids = wallIds.filter((_, k) => k % 3 === r).slice(0, PHONE.matches ? 12 : 26);
  const imgs = ids.map(i => `<img decoding="async" src="${esc(Y.titles[i].p)}" alt="" loading="lazy">`).join('');
  return `<div class="wall-row">${imgs}${imgs}</div>`;
}).join('');

/* ---------- карточки ---------- */
$('cards').innerHTML = Y.users.map((u, k) => `
  <button class="card" data-u="${k}" style="--rb:${Scene.GIFTS[k % Scene.GIFTS.length].r}">
    <span class="c-top">${wrapSvg(k)}<i class="c-rib" aria-hidden="true"></i>${Scene.bowSvg(k, 'c-bow')}</span>
    <img decoding="async" class="ava" src="${esc(u.avatar)}" alt="">
    <span class="nick">${esc(u.nick)}</span>
    <span class="big">${nf(u.s.hours)} <small>${plural(Math.round(u.s.hours), W.час)}</small></span>
    <span class="meta">${u.s.titles} ${plural(u.s.titles, W.тайтл)} · ${esc((u.s.genres[0] || ['—'])[0].toLowerCase())}</span>
    <span class="go">Развернуть итоги →</span>
  </button>`).join('') + `
  <nav class="card all" aria-label="Итоги всей компании">
    <span class="c-top"><i class="c-stars" aria-hidden="true"></i></span>
    <span class="nick">Вся компания</span>
    <span class="big">${nf(G.hours)} <small>${plural(Math.round(G.hours), W.час)}</small></span>
    <span class="all-nav">${[['group', 'Таблица'], ['awards-sec', 'Номинации'], ['shared-sec', 'Кинозал'], ['fights-sec', 'Споры'], ['hits-sec', 'Хиты'], ['pred-sec', 'Гадание'], ['months-sec', 'Месяцы'], ['quiz-sec', 'Игра']].map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</span>
  </nav>`;
// ярлыки разделов: разделы ниже ещё не отрисованы и меняют высоту, поэтому доезжаем в два приёма
$('cards').addEventListener('click', e => {
  const a = e.target.closest('.all-nav a'); if (!a) return;
  const t = $(a.getAttribute('href').slice(1)); if (!t) return;
  e.preventDefault();
  const go = smooth => t.scrollIntoView({behavior: smooth && !FX.reduce ? 'smooth' : 'auto', block: 'start'});
  go(true); setTimeout(() => { if (Math.abs(t.getBoundingClientRect().top) > 40) go(false); }, 900);
});
$('cards').addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b) openStory(+b.dataset.u); });

/* ---------- таблица ---------- */
const maxH = byHours[0].s.hours;
$('board-title').textContent = `Больше всех часов у ${byHours[0].nick}: ${nf(maxH)}`;
$('board-sub').textContent = `Вся компания вместе — ${nf(G.hours)} ${plural(Math.round(G.hours), W.час)}. Часы считаются по длительности серий.`;
$('board').innerHTML = `<div class="row head"><span>Кто</span><span>Часы</span><span class="num main">Тайтлы</span><span class="num">Серии</span><span class="num opt">Ср. оценка</span><span class="num opt">Брошено</span></div>` +
  byHours.map((u, i) => `<div class="row">
    <span class="who"><em class="place p${i + 1}">${i + 1}</em>${ava(u.nick)}${esc(u.nick)}</span>
    <span class="bar"><i style="width:${(u.s.hours / maxH * 82).toFixed(1)}%">${wrapSvg(Y.users.indexOf(u), 'rib')}</i><b>${nf(u.s.hours)}</b></span>
    <span class="num main">${u.s.titles}</span><span class="num">${nf(u.s.episodes)}</span>
    <span class="num opt">${u.s.scored >= 10 ? u.s.avg.toFixed(2) : '—'}</span><span class="num opt">${u.s.dropped}</span></div>`).join('');

/* ---------- номинации: подарки, у которых слетает крышка ---------- */
$('awards').innerHTML = Y.awards.map((a, k) => `<button class="aw" data-k="${k}" aria-expanded="false">
  <span class="aw-gift">${Scene.gift((k * 3) % Scene.GIFTS.length)}</span>
  <span class="aw-tag"><b>${esc(a.title)}</b><span>нажми, чтобы открыть</span></span>
  <span class="aw-card"><h3>${esc(a.title)}</h3><span class="val">${esc(a.value)}</span><p>${esc(a.note)}</p>
    <span class="who">${a.nick.split(' и ').map(ava).join('')}<span>${esc(a.nick)}</span></span></span>
</button>`).join('');
function openEnv(el, quiet) {
  if (el.classList.contains('open')) return;
  el.classList.add('open'); el.setAttribute('aria-expanded', 'true');
  if (!quiet) { const r = el.getBoundingClientRect(); setTimeout(() => FX.burst(r.left + r.width / 2, r.top + r.height / 3, 70), 300); SND.jingle(0, .005, 4); SND.pop(.04, .28); SND.sparkle(.011); }
  else SND.pop(.022);
}
$('awards').addEventListener('click', e => { const el = e.target.closest('.aw'); if (el) openEnv(el); });
$('open-all').onclick = () => {
  document.querySelectorAll('.aw:not(.open)').forEach((el, i) => setTimeout(() => openEnv(el, i % 3 !== 0), i * 140));
  $('open-all').hidden = true;
};

/* ---------- общие тайтлы ---------- */
const faces = w => `<div class="faces">${w.map(x => `<span class="face" title="${esc(x.nick)}${x.score ? ': ' + x.score : ''}">${ava(x.nick)}${x.score ? `<b>${x.score}</b>` : ''}</span>`).join('')}</div>`;
const shAvg = w => { const v = w.filter(x => x.score).map(x => x.score); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
const f1r = v => v.toFixed(1).replace('.', ',');
const seats = (w, big) => `<div class="seats${big ? ' big' : ''}">${Y.users.map(x => { const m = w.find(y => y.nick === x.nick);
  return `<span class="seat${m ? ' on' : ''}" data-nick="${esc(x.nick)}" title="${esc(x.nick)}${m ? (m.score ? ': ' + m.score : ': без оценки') : ': мимо'}">${ava(x.nick)}${m && m.score ? `<b>${m.score}</b>` : ''}</span>`; }).join('')}</div>`;
{
  const s0 = G.shared[0], t0 = T(s0.id), a0 = shAvg(s0.w);
  $('shared-hero').innerHTML = `<img decoding="async" class="sh-bg" src="${esc(t0.p || '')}" alt="">
    <div class="sh-poster">${poster(s0.id)}<span class="sh-badge">№1</span></div>
    <div class="sh-info"><p class="sh-k">Главный общий тайтл года</p><h3>${esc(t0.n)}</h3>
      <p class="sh-meta">${[t0.y, KINDS[t0.k] || '', (t0.g || []).slice(0, 3).join(', ')].filter(Boolean).join(' · ')}</p>
      ${t0.d ? `<p class="sh-d">${esc(t0.d)}</p>` : ''}
      <div class="sh-row"><div class="sh-num"><b>${s0.w.length}<small>/${Y.users.length}</small></b>в зале</div>${a0 ? `<div class="sh-num"><b>${f1r(a0)}</b>средняя оценка</div>` : ''}</div>
      ${seats(s0.w, true)}</div>`;
}
$('sh-filter').innerHTML = `<button class="on" data-f="">Все</button>` + Y.users.map(x => `<button data-f="${esc(x.nick)}" title="${esc(x.nick)}">${ava(x.nick)}<span>${esc(x.nick)}</span></button>`).join('');
$('shared').innerHTML = G.shared.slice(1).map((s, k) => { const a = shAvg(s.w), t = T(s.id);
  return `<article class="tk" data-w="${esc(s.w.map(x => x.nick).join('|'))}" style="--r:${(((k * 37) % 7) - 3) * .35}deg">
    <div class="tk-p">${poster(s.id)}</div>
    <div class="tk-b"><small>Билет №${k + 2} · ${s.w.length} из ${Y.users.length}</small><b>${esc(t.n)}</b>${seats(s.w)}</div>
    <div class="tk-s">${a ? `<span>${f1r(a)}</span><small>средняя</small>` : '<span>—</span><small>без оценок</small>'}<i>${String(k + 2).padStart(3, '0')}</i></div></article>`; }).join('');
shorten($('shared'), 5);
$('sh-filter').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const f = b.dataset.f;
  $('shared').classList.toggle('picked', !!f);
  $('sh-filter').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('#shared .tk').forEach(t => t.classList.toggle('dim', !!f && !t.dataset.w.split('|').includes(f)));
  document.querySelectorAll('#shared-sec .seat').forEach(st => st.classList.toggle('hl', !!f && st.dataset.nick === f));
});

/* ---------- споры ---------- */
const pos = sc => ((sc - 1) / 9 * 100).toFixed(1);
/* споры: все тайтлы, где оценки разошлись хотя бы на 2 балла */
const FIGHTS = (() => {
  const m = {};
  for (const x of Y.users) for (const r of x.titles) if (r.score) (m[r.id] ||= []).push({nick: x.nick, score: r.score});
  return Object.entries(m).filter(([, w]) => w.length >= 2).map(([id, w]) => {
    const v = w.map(x => x.score), lo = Math.min(...v), hi = Math.max(...v);
    return {id, w, lo, hi, spread: hi - lo, avg: v.reduce((a, b) => a + b, 0) / v.length};
  }).filter(f => f.spread >= 2).sort((a, b) => b.spread - a.spread || b.w.length - a.w.length);
})();
const heat = sp => sp >= 5 ? ['пожар', 'h5'] : sp >= 4 ? ['горячо', 'h4'] : sp >= 3 ? ['жарко', 'h3'] : ['тепло', 'h2'];
const fightRow = (c, n) => {
  const [hl, hc] = heat(c.spread);
  return `<div class="fight" data-w="${esc(c.w.map(x => x.nick).join('|'))}">${poster(c.id)}<div><small class="fi-n">№${n}</small><div class="t">${esc(T(c.id).n)}</div><div class="spread"><span class="hot ${hc}">${hl}</span>разброс ${c.spread}<span class="w-l"> ${plural(c.spread, ['балл','балла','баллов'])}</span> · средняя ${f1r(c.avg)}</div></div>
  <div class="scale-wrap"><div class="scale"><span class="avg" style="left:${pos(c.avg)}%"></span>
  ${c.w.map(x => { const same = c.w.filter(y => y.score === x.score), i = same.indexOf(x); return `<span class="dot${x.score === c.lo ? ' lo' : x.score === c.hi ? ' hi' : ''}" style="left:calc(${pos(x.score)}% + ${(i - (same.length - 1) / 2) * 24}px);z-index:${i}" title="${esc(x.nick)}: ${x.score}">${ava(x.nick)}</span>`; }).join('')}
  </div><div class="ticks">${Array.from({length: 10}, (_, k) => `<span>${k + 1}</span>`).join('')}</div></div></div>`;
};
/* ринг: главный спор */
{
  const c = FIGHTS[0], t = T(c.id), los = c.w.filter(x => x.score === c.lo), his = c.w.filter(x => x.score === c.hi);
  const corner = (arr, side, cap) => `<div class="corner ${side}"><p class="cap">${cap}</p><div class="c-avas">${arr.map(x => ava(x.nick)).join('')}</div>
    <b class="c-score">${arr[0].score}</b><span class="c-name">${esc(arr.map(x => x.nick).join(', '))}</span></div>`;
  $('ring').innerHTML = `<img decoding="async" class="sh-bg" src="${esc(t.p || '')}" alt="">
    <p class="ring-k">Спор года №1 · разброс ${c.spread} ${plural(c.spread, ['балл','балла','баллов'])}</p>
    <div class="ring-row">${corner(los, 'blue', 'Синий угол — против')}
      <div class="ring-mid">${poster(c.id)}<span class="vs">VS</span><h3>${esc(t.n)}</h3><p>${[t.y, (t.g || []).slice(0, 2).join(', ')].filter(Boolean).join(' · ')}</p></div>
      ${corner(his, 'red', 'Красный угол — за')}</div>
    ${c.w.length > 2 ? `<p class="ring-judges">Остальные судьи: ${c.w.filter(x => x.score !== c.lo && x.score !== c.hi).map(x => `${ava(x.nick)}<span>${esc(x.nick)} — <b>${x.score}</b></span>`).join('')}</p>` : ''}`;
}
/* дуэли: пары, которые чаще всего расходятся и сходятся */
{
  const seen = new Set(), pairs = [];
  for (const x of Y.users) for (const [n, p] of Object.entries(x.pairs || {})) {
    const key = [x.nick, n].sort().join('|');
    if (seen.has(key) || p.rated < 8 || p.diff == null) continue; seen.add(key);
    const mine = Object.fromEntries(x.titles.filter(r => r.score).map(r => [r.id, r.score]));
    const clash = U[n].titles.filter(r => r.score && mine[r.id]).map(r => [r.id, mine[r.id], r.score, Math.abs(mine[r.id] - r.score)]).sort((a, b) => b[3] - a[3])[0];
    pairs.push({a: x.nick, b: n, diff: p.diff, rated: p.rated, clash});
  }
  pairs.sort((p, q) => q.diff - p.diff);
  const card = (p, kind, cap, note) => `<div class="duel ${kind}"><p class="d-cap">${cap}</p>
    <div class="d-avas">${ava(p.a)}<span>${kind === 'war' ? '⚔' : '♥'}</span>${ava(p.b)}</div>
    <p class="d-names">${esc(p.a)} и ${esc(p.b)}</p>
    <div class="d-num"><b>${f1r(p.diff)}</b><span>балла — средняя разница<br>на ${p.rated} общих оценках</span></div>
    ${p.clash ? `<div class="d-clash">${poster(p.clash[0], '')}<div><small>${note}</small><b>${esc(T(p.clash[0]).n)}</b><span>${esc(p.a)}: <em>${p.clash[1]}</em> · ${esc(p.b)}: <em>${p.clash[2]}</em></span></div></div>` : ''}</div>`;
  const war = pairs[0], peace = pairs[pairs.length - 1], war2 = pairs[1];
  $('duels').innerHTML = [war && card(war, 'war', 'Вечные спорщики', 'Главная стычка'), war2 && card(war2, 'war', 'Спорят на втором месте', 'Главная стычка'), peace && peace !== war && card(peace, 'peace', 'Родственные души', peace.clash && peace.clash[3] >= 3 ? 'Но и у них был скандал' : 'Даже тут почти сошлись')].filter(Boolean).join('');
}
/* все споры: фильтр и «показать ещё» */
{
  const STEP = PHONE.matches ? 4 : 6;
  let shown = STEP, who = '';
  const list = () => FIGHTS.filter(c => !who || c.w.some(x => x.nick === who));
  const draw = (from = 0) => {
    const L = list();
    $('fights-count').textContent = `Все споры · ${L.length}`;
    const html = L.slice(from, shown).map((c, k) => fightRow(c, FIGHTS.indexOf(c) + 1)).join('');
    if (from) { $('fights').insertAdjacentHTML('beforeend', html); [...$('fights').children].slice(from).forEach((el, k) => { el.classList.add('pop-in'); el.style.animationDelay = k * 60 + 'ms'; }); }
    else $('fights').innerHTML = html;
    $('fights-more').hidden = shown >= L.length;
    $('fights-more').textContent = `Показать ещё ${Math.min(STEP, L.length - shown)}`;
  };
  $('fi-filter').innerHTML = `<button class="on" data-f="">Все</button>` + Y.users.filter(x => x.s.scored >= 3).map(x => `<button data-f="${esc(x.nick)}" title="${esc(x.nick)}">${ava(x.nick)}</button>`).join('');
  $('fi-filter').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    who = b.dataset.f; shown = STEP;
    $('fi-filter').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    draw(); [...$('fights').children].forEach((el, k) => { el.classList.add('pop-in'); el.style.animationDelay = k * 50 + 'ms'; });
  });
  $('fights-more').onclick = () => { const from = shown; shown += STEP; draw(from); };
  draw();
}

/* ---------- хиты и жемчужины ---------- */
/* единогласные хиты: пьедестал + весь золотой фонд */
const HITS = (() => {
  const m = {};
  for (const x of Y.users) for (const r of x.titles) if (r.score) (m[r.id] ||= []).push({nick: x.nick, score: r.score});
  return Object.entries(m).filter(([, w]) => w.length >= 3).map(([id, w]) => ({id, w, avg: w.reduce((a, b) => a + b.score, 0) / w.length}))
    .filter(h => h.avg >= 8).sort((a, b) => b.avg - a.avg || b.w.length - a.w.length).slice(0, 15);
})();
/* кто видел тайтл: этот год + полные списки за все годы (Y.seen) */
const WATCH = (() => { const m = {}; for (const x of Y.users) for (const r of x.titles) (m[r.id] ||= new Set()).add(x.nick);
  for (const [nick, ids] of Object.entries(Y.seen || {})) for (const id of ids) (m[id] ||= new Set()).add(nick); return m; })();
const voters = w => `<div class="voters">${w.map(x => `<span title="${esc(x.nick)}: ${x.score}">${ava(x.nick)}<b>${x.score}</b></span>`).join('')}</div>`;
const notYet = id => { const n = Y.users.filter(x => !WATCH[id].has(x.nick)); return n.length ? `<div class="notyet"><small>ещё не видели</small>${n.map(x => `<span title="${esc(x.nick)}">${ava(x.nick)}</span>`).join('')}</div>` : '<div class="notyet all"><small>видели все</small></div>'; };
{
  const order = [1, 0, 2], cls = ['gold', 'silver', 'bronze'];
  $('podium').innerHTML = order.filter(i => HITS[i]).map(i => { const h = HITS[i], t = T(h.id);
    return `<div class="pd ${cls[i]}" data-id="${h.id}"><div class="pd-top">${poster(h.id)}<span class="medal">${i + 1}</span></div>
      <b class="pd-t">${esc(t.n)}</b><div class="pd-avg">${f1r(h.avg)}<small>${h.w.length} ${plural(h.w.length, ['оценка','оценки','оценок'])}</small></div>${voters(h.w)}
      <div class="step"><span>${i + 1}</span></div></div>`; }).join('');
  $('hitlist').innerHTML = HITS.slice(3).map((h, k) => `<div class="hit" data-id="${h.id}">${poster(h.id)}<div class="hit-b"><small>№${k + 4}</small><b>${esc(T(h.id).n)}</b>${voters(h.w)}${notYet(h.id)}</div><span class="hit-s">${f1r(h.avg)}</span><em class="tome">Тебе в список!</em></div>`).join('');
  shorten($('hitlist'), 5);
  $('hl-count').textContent = `Весь золотой фонд · ${HITS.length}`;
  $('hl-filter').innerHTML = `<button class="on" data-f="">Все</button>` + Y.users.map(x => `<button data-f="${esc(x.nick)}" title="Хиты впереди: ${esc(x.nick)}">${ava(x.nick)}</button>`).join('');
  $('hl-filter').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const f = b.dataset.f;
    $('hl-filter').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    $('hitlist').classList.toggle('picked', !!f);
    let miss = 0;
    document.querySelectorAll('#podium .pd, #hitlist .hit').forEach(el => { const seen = !!f && WATCH[el.dataset.id].has(f); el.classList.toggle('seen', seen); el.classList.toggle('miss', !!f && !seen); if (f && !seen) miss++; });
    $('hl-count').textContent = f ? `${f}: впереди ${miss} из ${HITS.length}` : `Весь золотой фонд · ${HITS.length}`;
  });
}
/* новогоднее гадание: каждому — своя карта, сюжет из его же года */
{
  const NY = Y.year + 1;
  const hoursRank = [...Y.users].sort((a, b) => b.s.hours - a.s.hours);
  const avgRank = Y.users.filter(x => x.x && x.x.biasN >= 15).sort((a, b) => a.x.bias - b.x.bias); // строгость — относительно зрителей Шикимори
  const nightRank = [...Y.users].filter(x => x.s.hoursOfDay.reduce((a, b) => a + b, 0) >= 20 && !(x.x && x.x.live < .3)).sort((a, b) => b.s.nightShare - a.s.nightShare);
  const soloN = x => x.titles.filter(r => !r.drop && WATCH[r.id] && WATCH[r.id].size === 1).length;
  const MONTH_ACC = ['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
  // [ключ, вес, номер, название, символ, текст, совет]
  const cards = u => {
    const s = u.s, out = [], add = (...c) => out.push(c);
    const g = s.genres[0] ? s.genres[0][0].toLowerCase() : 'аниме', pm = s.months.indexOf(Math.max(...s.months));
    const ni = nightRank.indexOf(u), place = hoursRank.indexOf(u), solo = soloN(u);
    if (ni === 0 || ni === 1) add('moon', 9, 'XVIII', 'Луна', '☾',
      `Тебе выпала Луна. Твой год начинается там, где у других он заканчивается, — после полуночи. Где-то между третьей и четвёртой серией ты увидишь рассвет и решишь, что это знак. Знак, конечно. Но для сна.`,
      'Ставь будильник не на утро, а на финал сезона.');
    if (place === 0) add('emperor', 9, 'IV', 'Император', '♔',
      `Император восседает на троне из ${nf(s.hours)} часов и вставать не собирается. В ${NY}-м трон станет ещё выше, а подданные — ещё дальше позади. Корона тяжела, зато пульт лёгкий.`,
      'Делись временем — у тебя его явно больше, чем у всех.');
    if (s.scored < 5) add('hermit', 9, 'IX', 'Отшельник', '✧',
      `Отшельник идёт молча, с фонарём, и никто не знает, что ему на самом деле нравится. В этом его сила. Но звёзды видят: в ${NY} году одна-единственная оценка нарушит тишину — и это будет десятка.`,
      'Одна звёздочка в год — уже традиция.');
    else if (avgRank[0] === u) add('justice', 9, 'XI', 'Правосудие', '⚖',
      `Весы Правосудия вздрагивают каждый раз, когда ты ставишь оценку. В ${NY}-м на них ляжет тайтл, перед которым дрогнут и весы, и ты, — и случится невозможное: десятка.`,
      'Щедрость не заразна, попробуй.');
    else if (avgRank[avgRank.length - 1] === u) add('sun', 9, 'XIX', 'Солнце', '☀',
      `Солнце светит всем одинаково — как и твои ${({7: 'семёрки', 8: 'восьмёрки', 9: 'девятки', 10: 'десятки'})[Object.entries(s.dist || {}).sort((a, b) => b[1] - a[1])[0]?.[0]] || 'высокие оценки'}. В новом году оно найдёт тайтл, который заслужит их по-настоящему, и о нём ты будешь рассказывать громче всех.`,
      'Иногда можно поставить и пятёрку. Мы никому не скажем.');
    if (s.genres.some(([n, v]) => /исэкай/i.test(n) && v / s.titles > .2)) add('chariot', 8, 'VII', 'Колесница', '⚜',
      `Колесница уже запряжена, и мчит она в другой мир. Портал откроется неожиданно — посреди обычной недели, — и за ним окажется тайтл, после которого всё прочее покажется черновиком. Главное — вернуться к следующему Новому году.`,
      'Бери с собой тёплый плед: в других мирах тоже бывает зима.');
    if (u.twin && u.twin.common >= 10) add('lovers', 6, 'VI', 'Влюблённые', '♡',
      `Карта Влюблённых — про вас с ${u.twin.nick}. ${u.twin.common} общих ${plural(u.twin.common, W.тайтл)} за год — это уже не совпадение, это судьба. В ${NY}-м вы начнёте один и тот же сериал в один вечер, не сговариваясь, и узнаете об этом из одинаковых сообщений.`,
      `Следующий тайтл предложи ${u.twin.nick} первым — пусть судьба хоть раз останется без работы.`);
    if (solo >= 5) add('star', 7, 'XVII', 'Звезда', '★',
      `Звезда освещает тропы, по которым не ходят остальные: ${solo} ${plural(solo, W.тайтл)} этого года не видел больше никто из нас. В новом году ты найдёшь ещё одну такую жемчужину — и впервые уговоришь кого-нибудь её посмотреть.`,
      'Советуй смелее: однажды кто-то послушает.');
    if (place === hoursRank.length - 1) add('fool', 8, '0', 'Шут', '✺',
      `Шут стоит на краю обрыва и улыбается: впереди целый год и ни одного обязательства. Начнётся он тихо, а потом случится внезапный марафон, о котором в чате будут говорить до весны.`,
      'Не бойся начинать с первой серии.');
    if (s.busiest && s.busiest.episodes >= 15) add('strength', 6, 'VIII', 'Сила', '♌',
      `Сила — это ${s.busiest.episodes} ${plural(s.busiest.episodes, W.серия)} за один день и ни капли сожаления. Звёзды предупреждают: в новом году рекорд падёт, а чайник попросит отпуск.`,
      'Между сериями иногда моргай.');
    if (s.months[pm] && !(u.x && u.x.live < .3)) add('wheel', 4, 'X', 'Колесо Фортуны', '☸',
      `Колесо Фортуны крутится весь год и остановится в ${MONTH_ACC[pm]}. Именно тогда начнётся сериал, который ты будешь пересказывать всем, кто не успеет убежать.`,
      `Отметь ${MONTHS[pm]} в календаре заранее.`);
    if (s.dropped >= 3) add('hanged', 5, 'XII', 'Повешенный', '⚲',
      `Повешенный смотрит на мир вверх ногами — примерно так, как ты на брошенные тайтлы. Один из них вернётся, и окажется, что зря его тогда отложили.`,
      'Дай второй шанс хотя бы одному.');
    add('world', 1, 'XXI', 'Мир', '◎',
      `Мир — карта завершённого пути: ${s.titles} ${plural(s.titles, W.тайтл)} позади, и ${g} всё ещё зовёт. Впереди столько же — и ещё немного сверху.`,
      'Продолжай в том же духе.');
    return out;
  };
  // каждому — своя карта: сначала самые «говорящие» совпадения, без повторов
  const pairs = [];
  Y.users.forEach((u, k) => cards(u).forEach(c => pairs.push([k, c])));
  pairs.sort((a, b) => b[1][1] - a[1][1]);
  const CARD = [], usedC = new Set();
  for (const [k, c] of pairs) if (!CARD[k] && (!usedC.has(c[0]) || c[0] === 'world')) { CARD[k] = c; usedC.add(c[0]); }
  $('preds').innerHTML = Y.users.map((u, k) => {
    const [, , num, name, sym, text, advice] = CARD[k];
    const lucky = [...u.nick].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) % 99 + 1;
    return `<button class="tarot" type="button" style="--j:${k}" aria-label="Карта для ${esc(u.nick)}">
      <span class="tr-in">
        <span class="tr-back"><span class="tr-stars"></span><span class="tr-who">${ava(u.nick)}<b>${esc(u.nick)}</b></span><i>${NY}</i></span>
        <span class="tr-face"><span class="tr-num">${num}</span><span class="tr-sym">${sym}</span><b class="tr-name">${name}</b>
          <span class="tr-for">${ava(u.nick)}для ${esc(u.nick)}</span>
          <span class="tr-text">${esc(text)}</span><span class="tr-adv">Совет карты: ${esc(advice)}</span>
          <span class="tr-lucky">счастливое число — <b>${lucky}</b></span></span>
      </span></button>`;
  }).join('');
  const open = (el, quiet) => { if (el.classList.contains('open')) return; el.classList.add('open'); SND.paper(quiet ? .012 : .022); if (!quiet) { SND.bell(SND.N.A5, .12, 2.6, .014); SND.bell(SND.N.E6, .2, 2.6, .01); } };
  $('preds').addEventListener('click', e => { const el = e.target.closest('.tarot'); if (el) open(el); });
  $('pred-all').onclick = () => document.querySelectorAll('#preds .tarot').forEach((el, k) => setTimeout(() => open(el, true), k * 180));
}

/* ---------- игра «Чей это год?» ---------- */
{
  const WEEK_DAT = ['понедельникам','вторникам','средам','четвергам','пятницам','субботам','воскресеньям'];
  const MONTH_IN_ = ['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.random() * a.length | 0];
  const nfx = (v, d = 1) => v.toFixed(d).replace('.', ',');
  const kindsOf = u => Object.fromEntries(u.s.kinds);
  const groupGenre = {};
  for (const u of Y.users) for (const [g, v] of u.s.genres) groupGenre[g] = (groupGenre[g] || 0) + v / Math.max(1, u.s.titles) / Y.users.length;

  /* подсказки: от туманных к почти прямым */
  function clues(u) {
    const s = u.s, t1 = [], t2 = [], t3 = [];
    const g = s.genres.map(([n, v]) => [n, v, v / Math.max(1, s.titles) - (groupGenre[n] || 0)]).sort((a, b) => b[2] - a[2])[0];
    if (g && g[2] > .04) t1.push(`Жанр, которого в этом году больше, чем у остальных, — <b>${esc(g[0].toLowerCase())}</b>`);
    if (s.genres[0]) t1.push(`Любимый жанр — <b>${esc(s.genres[0][0].toLowerCase())}</b>: ${s.genres[0][1]} ${plural(s.genres[0][1], W.тайтл)}`);
    const wd = s.weekdays || [], wm = Math.max(0, ...wd);
    if (wm > 0) t1.push(`Чаще всего смотрит по <b>${WEEK_DAT[wd.indexOf(wm)]}</b>`);
    if (s.activeDays) t1.push(s.nightShare >= .1 ? `<b>${Math.round(s.nightShare * 100)}%</b> серий — после полуночи` : `После полуночи почти не смотрит: <b>${Math.round(s.nightShare * 100)}%</b> серий`);
    const k = kindsOf(u);
    if ((k.movie || 0) >= 3) t1.push(`Полнометражек за год: <b>${k.movie}</b>`);
    if (s.scored >= 5) t2.push(`Средняя оценка — <b>${nfx(s.avg, 2)}</b>`);
    else t2.push(s.scored ? `Оценки ставит редко: всего <b>${s.scored}</b> за год` : `За год — <b>ни одной</b> оценки`);
    const mm = Math.max(...s.months);
    if (mm > 0) t2.push(`Самый плотный месяц — <b>${MONTHS[s.months.indexOf(mm)]}</b>: ${nf(mm)} ${plural(mm, W.серия)}`);
    if (s.busiest) t2.push(`Рекорд дня — <b>${s.busiest.episodes}</b> ${plural(s.busiest.episodes, W.серия)} ${fmtDate(s.busiest.date)}`);
    if (s.streak >= 5) t2.push(`<b>${s.streak}</b> ${plural(s.streak, W.день)} подряд без перерыва на аниме`);
    if (s.studios[0] && s.studios[0][1] >= 3) t2.push(`Любимая студия — <b>${esc(s.studios[0][0])}</b>`);
    if (s.dropped >= 3) t2.push(`Брошено за год: <b>${s.dropped}</b> ${plural(s.dropped, W.тайтл)}`);
    t3.push(`За год: <b>${nf(s.titles)}</b> ${plural(s.titles, W.тайтл)} и <b>${nf(s.hours)}</b> ${plural(Math.round(s.hours), W.час)}`);
    const best = s.top[0] || (u.titles.filter(r => r.done && T(r.id).p).sort((a, b) => (T(b.id).ep || 0) - (T(a.id).ep || 0))[0] || {}).id;
    if (best && T(best).p) t3.push({html: s.top[0] ? `Лучший тайтл года — <b>«${esc(T(best).n)}»</b>` : `Один из тайтлов года — <b>«${esc(T(best).n)}»</b>`, id: best});
    return [pick(t1), pick(t2), pick(t3)].filter(Boolean);
  }

  const opt = n => `<button class="qz-opt" data-n="${esc(n)}">${ava(n)}<span>${esc(n).replace(/_/g, '_<wbr>')}</span></button>`;
  /* ---- каталог: 30 разных испытаний. Игра берёт из него десять и не повторяет сыгранные, пока не пройдёт весь каталог */
  const METRICS = [
    ['Кто провёл с аниме больше часов?', u => u.s.hours, v => `${nf(v)} ч`, 'часы аниме за год'],
    ['У кого больше тайтлов за год?', u => u.s.titles, v => nf(v), 'тайтлы за год'],
    ['Кто чаще отмечает серии после полуночи?', u => u.s.activeDays && !(u.x && u.x.live < .3) ? u.s.nightShare : null, v => `${Math.round(v * 100)}%`, 'доля серий после полуночи'],
    ['У кого средняя оценка выше?', u => u.s.scored >= 5 ? u.s.avg : null, v => nfx(v, 2), 'средняя оценка'],
    ['Кто чаще бросает тайтлы?', u => u.s.dropped, v => nf(v), 'брошенные тайтлы'],
    ['Чей рекорд серий за день больше?', u => u.s.busiest ? u.s.busiest.episodes : null, v => nf(v), 'рекорд серий за день'],
  ];
  const SLIDES = [
    [n => `Сколько часов аниме набралось за год у ${n}?`, u => Math.round(u.s.hours), 'ч', 5, 50],
    [n => `Сколько тайтлов за год в списке у ${n}?`, u => u.s.titles, '', 1, 10],
    [n => `Сколько серий за год на счету у ${n}?`, u => u.s.episodes, '', 10, 100],
  ];
  const RATED = {};
  for (const u of Y.users) for (const r of u.titles) if (r.score && !r.drop) (RATED[r.id] ||= []).push([u.nick, r.score]);
  const avgOf = id => RATED[id].reduce((a, b) => a + b[1], 0) / RATED[id].length;
  const ratedIds = Object.keys(RATED).filter(id => RATED[id].length >= 3 && T(id).p);
  const ttl = id => `«${esc(T(id).n)}»`;
  const media = (id, h, t) => `<div class="qz-media">${poster(id, 'qz-poster')}<div><h3 class="qz-q">${h}</h3><p>${t}</p></div></div>`;
  const tbtn = id => `<button class="qz-opt tt" data-n="${esc(String(id))}">${poster(id, '')}<span>${esc(T(id).n)}</span></button>`;
  const rowOf = (u, id) => u.titles.find(r => r.id === id);

  const duel = k => () => {
    const [q, f, fmt] = METRICS[k], pool = shuffle(Y.users.filter(u => f(u) != null)), a = pool[0], b = a && pool.find(x => f(x) !== f(a));
    return b ? {type: 'duel', q, pair: [a.nick, b.nick], vals: [fmt(f(a)), fmt(f(b))], answer: f(a) > f(b) ? a.nick : b.nick, pts: 1} : null;
  };
  const orderBy = k => () => {
    const [, f, fmt, what] = METRICS[k], items = [];
    for (const u of shuffle(Y.users.filter(u => f(u) != null))) if (items.length < 4 && !items.some(x => x.v === f(u))) items.push({key: u.nick, name: u.nick, html: opt(u.nick), v: f(u), t: fmt(f(u))});
    return items.length === 4 ? {type: 'order', q: `Расставь от большего к меньшему: ${what}`, items, pts: 3} : null;
  };
  const slide = k => () => {
    const [q, f, unit, step, round] = SLIDES[k], u = pick(Y.users), top = Math.max(...Y.users.map(f));
    return {type: 'slider', pic: `<div class="qz-who">${ava(u.nick)}<h3 class="qz-q">${q(esc(u.nick))}</h3></div>`, v: f(u), unit, step, min: 0, max: Math.ceil(top * 1.25 / round) * round, pts: 3};
  };

  const CATALOG = [
    /* выбрать человека */
    ['who', 'person', () => { const u = pick(Y.users); return {type: 'who', answer: u.nick, clues: clues(u), pts: 3}; }],
    ['solo', 'person', () => {
      const byOwner = {}; for (const [id, w] of Object.entries(WATCH)) if (w.size === 1 && T(id).p) (byOwner[[...w][0]] ||= []).push(id);
      const nick = pick(Object.keys(byOwner)); return nick ? {type: 'solo', answer: nick, id: pick(byOwner[nick]), pts: 2} : null;
    }],
    ['score', 'person', () => {
      for (const f of shuffle(FIGHTS.filter(f => T(f.id).p))) {
        const dev = v => { const o = f.w.filter(x => x.score !== v).map(x => x.score); return o.length ? Math.abs(v - o.reduce((a, b) => a + b, 0) / o.length) : 0; };
        const ext = dev(f.lo) >= dev(f.hi) ? f.lo : f.hi, who = f.w.filter(x => x.score === ext);
        if (who.length === 1 && dev(ext) >= 2) return {type: 'score', answer: who[0].nick, id: f.id, score: ext, f, pts: 2};
      }
      return null;
    }],
    ['studio', 'person', () => {
      const u = pick(Y.users.filter(u => u.s.studios[0] && u.s.studios[0][1] >= 3 && Y.users.filter(o => o.s.studios[0] && o.s.studios[0][0] === u.s.studios[0][0]).length === 1));
      return u ? {type: 'studio', answer: u.nick, pts: 2, body: `<h3 class="qz-q">Чья любимая студия — ${esc(u.s.studios[0][0])}?</h3><p>У этого человека её тайтлов за год больше, чем любой другой студии.</p>`,
        extra: `${u.s.studios[0][1]} ${plural(u.s.studios[0][1], W.тайтл)} этой студии за год.`} : null;
    }],
    ['genre', 'person', () => {
      const share = (u, g) => { const x = u.s.genres.find(q => q[0] === g); return x ? x[1] / Math.max(1, u.s.titles) : 0; };
      for (const g of shuffle(Object.keys(groupGenre))) {
        const r = Y.users.filter(u => u.s.titles >= 10).map(u => [u, share(u, g)]).sort((a, b) => b[1] - a[1]);
        if (r.length >= 3 && r[0][1] >= .15 && r[1][1] >= .05 && r[0][1] - r[1][1] >= .04) return {type: 'genre', answer: r[0][0].nick, pts: 2,
          body: `<h3 class="qz-q">У кого жанр «${esc(g.toLowerCase())}» занимает самую большую долю года?</h3><p>Считаем долю тайтлов этого жанра среди всего, что человек посмотрел.</p>`,
          extra: r.slice(0, 3).map(([u, v]) => `${esc(u.nick)} — <b>${Math.round(v * 100)}%</b>`).join(' · ')};
      }
      return null;
    }],
    ['first', 'person', () => {
      for (const id of shuffle(Object.keys(WATCH).filter(id => T(id).p && WATCH[id].size >= 3))) {
        const w = Y.users.map(u => [u.nick, rowOf(u, id)]).filter(x => x[1] && x[1].done && x[1].at).sort((a, b) => a[1].at < b[1].at ? -1 : 1);
        if (w.length >= 3 && w[0][1].at !== w[1][1].at) return {type: 'first', answer: w[0][0], pts: 2, keep: w.map(x => x[0]), note: 'Подсказка: остались только те, кто досмотрел этот тайтл.',
          body: media(id, ttl(id), `Его досмотрели ${w.length} из нас. Кто отметил финал раньше всех?`), extra: w.slice(0, 3).map(([n, r]) => `${esc(n)} — ${fmtDate(r.at)}`).join(' · ')};
      }
      return null;
    }],
    ['award', 'person', () => {
      const a = pick(Y.awards.filter(a => U[a.nick]));
      return a ? {type: 'award', answer: a.nick, pts: 2, body: `<h3 class="qz-q">Кому досталась номинация «${esc(a.title)}»?</h3><p>За что именно — покажем после ответа.</p>`, extra: `<b>${esc(a.value)}</b> ${esc(a.note)}`} : null;
    }],
    ['drop', 'person', () => {
      for (const id of shuffle(Object.keys(WATCH).filter(id => T(id).p && WATCH[id].size >= 3))) {
        const rows = Y.users.map(u => [u.nick, rowOf(u, id)]).filter(x => x[1]), d = rows.filter(x => x[1].drop);
        if (d.length === 1 && rows.length >= 3) return {type: 'drop', answer: d[0][0], pts: 2, keep: rows.map(x => x[0]), note: 'Подсказка: остались только те, кто начинал этот тайтл.',
          body: media(id, ttl(id), `Его начинали ${rows.length} из нас, и только один человек бросил. Кто?`), extra: rows.filter(x => !x[1].drop && x[1].score).map(([n, r]) => `${esc(n)}: <b>${r.score}</b>`).join(' · ')};
      }
      return null;
    }],
    /* кто из двоих */
    ...METRICS.map((_, k) => ['duel' + k, 'duel', duel(k)]),
    /* расставить по порядку */
    ...[0, 1, 3, 4].map(k => ['order' + k, 'order', orderBy(k)]),
    ['ordavg', 'order', () => {
      const items = [];
      for (const id of shuffle(ratedIds)) { const v = Math.round(avgOf(id) * 10) / 10; if (items.length < 4 && !items.some(x => x.v === v)) items.push({key: String(id), name: T(id).n, html: tbtn(id), v, t: nfx(v)}); }
      return items.length === 4 ? {type: 'order', wide: true, q: 'Расставь от большего к меньшему: средняя оценка компании', items, pts: 3} : null;
    }],
    ['ordyear', 'order', () => {
      const items = [];
      for (const id of shuffle(Object.keys(WATCH).filter(id => T(id).p && T(id).y && WATCH[id].size >= 2))) if (items.length < 4 && !items.some(x => x.v === T(id).y)) items.push({key: String(id), name: T(id).n, html: tbtn(id), v: T(id).y, t: String(T(id).y)});
      return items.length === 4 ? {type: 'order', wide: true, q: 'Расставь от нового к старому: год выхода', items, pts: 3} : null;
    }],
    /* выставить число */
    ...SLIDES.map((_, k) => ['slide' + k, 'slider', slide(k)]),
    ['slgroup', 'slider', () => {
      const [q, v, unit, step, round] = pick([
        ['Сколько часов аниме набралось у всей компании вместе?', Y.group.hours, 'ч', 50, 500],
        ['Сколько разных тайтлов посмотрела компания за год?', Y.group.unique, '', 10, 100],
        ['Сколько серий посмотрела компания за год?', Y.group.episodes, '', 100, 1000],
      ]);
      return {type: 'slider', pic: `<h3 class="qz-q">${q}</h3><p>Все ${Y.users.length} человек вместе.</p>`, v, unit, step, min: 0, max: Math.ceil(v * (1.4 + Math.random() * .8) / round) * round, pts: 3};
    }],
    ['slscore', 'slider', () => {
      const id = pick(ratedIds);
      return id ? {type: 'slider', pic: media(id, ttl(id), `Его оценили ${RATED[id].length} из нас. Какая у компании средняя оценка?`), v: Math.round(avgOf(id) * 10) / 10, unit: '', step: .5, min: 1, max: 10, abs: [.5, 1, 2], pts: 3,
        after: RATED[id].map(([n, v]) => `${esc(n)}: <b>${v}</b>`).join(' · ')} : null;
    }],
    /* соединить пары */
    ['pairs', 'pairs', () => {
      for (let tries = 0; tries < 8; tries++) {
        const fav = [];
        for (const u of shuffle(Y.users)) {
          const id = u.s.top[0], sc = id && (rowOf(u, id) || {}).score;
          if (fav.length < 3 && id && T(id).p && sc >= 8 && !fav.some(x => x.id === id)) fav.push({nick: u.nick, id, sc});
        }
        // чужой фаворит не должен быть таким же фаворитом у другого из тройки
        if (fav.length === 3 && fav.every(a => fav.every(b => a === b || ((rowOf(U[b.nick], a.id) || {}).score || 0) < a.sc))) return {type: 'pairs', items: fav, pts: 3};
      }
      return null;
    }],
    /* узнать постер */
    ['blur', 'blur', () => {
      const pool = shuffle(Object.keys(WATCH).filter(id => WATCH[id].size >= 3 && T(id).p));
      return pool.length >= 4 ? {type: 'blur', id: pool[0], opts: shuffle(pool.slice(0, 4)), n: WATCH[pool[0]].size, pts: 3} : null;
    }],
    /* выбрать постер */
    ['higher', 'poster', () => {
      const [a, ...rest] = shuffle(ratedIds), b = a && rest.find(id => Math.abs(avgOf(id) - avgOf(a)) >= .7);
      return b ? {type: 'higher', q: 'Что компания оценила выше?', sub: 'Сравниваем средние оценки тех, кто смотрел.', ids: [a, b], answer: avgOf(a) > avgOf(b) ? a : b, note: id => `средняя ${nfx(avgOf(id))} · оценок: ${RATED[id].length}`, pts: 1} : null;
    }],
    ['odd', 'poster', () => {
      for (const u of shuffle(Y.users)) {
        const own = shuffle(u.titles.filter(r => !r.drop && T(r.id).p && WATCH[r.id].size >= 2)).slice(0, 2).map(r => r.id);
        const other = pick(Object.keys(WATCH).filter(id => T(id).p && WATCH[id].size >= 2 && !WATCH[id].has(u.nick)));
        if (own.length === 2 && other) return {type: 'odd', q: `Какого из этих тайтлов нет в списке ${esc(u.nick)} за этот год?`, sub: 'Два из трёх этот человек смотрел.', ids: shuffle([...own, other]), answer: other,
          note: id => id === other ? `смотрели: ${[...WATCH[id]].map(esc).join(', ')}` : 'есть в списке', pts: 2};
      }
      return null;
    }],
    /* правда или нет */
    ['truth', 'truth', () => {
      const yes = Math.random() < .5;
      if (Math.random() < .5) {
        const u = pick(Y.users.filter(u => u.s.scored >= 5)), r = u && pick(u.titles.filter(r => r.score && T(r.id).p));
        if (r) { const d = pick([-3, -2, 2, 3]), shown = yes ? r.score : r.score + d < 1 || r.score + d > 10 ? r.score - d : r.score + d;
          return {type: 'truth', answer: yes, pts: 1, pic: media(r.id, ttl(r.id), `${esc(u.nick)} поставил этому тайтлу оценку <b class="qz-big hi">${shown}</b>`.replace('поставил этому тайтлу оценку', '— оценка этому тайтлу:')), extra: `На самом деле — <b>${r.score}</b>.`}; }
      }
      const u = pick(Y.users), [what, v] = pick([['часов аниме', Math.round(u.s.hours)], ['тайтлов', u.s.titles], ['серий', u.s.episodes]]), lim = Math.max(1, Math.round(v * (yes ? .8 : 1.25)));
      return {type: 'truth', answer: yes, pts: 1, pic: `<div class="qz-who">${ava(u.nick)}<h3 class="qz-q">У ${esc(u.nick)} за год больше ${nf(lim)} ${what}</h3></div>`, extra: `На самом деле — <b>${nf(v)}</b>.`};
    }],
  ];
  const CAP = {person: 3, duel: 2, order: 2, slider: 2, pairs: 1, blur: 1, poster: 2, truth: 1}, ROUNDS = 10;

  function makeRounds() {
    let used = []; try { used = JSON.parse(localStorage.getItem('qzUsed') || '[]'); } catch (e) {}
    const R = [], fam = {}, took = new Set();
    const take = list => { for (const [id, f, gen] of shuffle(list)) {
      if (R.length >= ROUNDS) break; if (took.has(id) || (fam[f] || 0) >= CAP[f]) continue;
      const r = gen(); if (!r) continue; r.tid = id; R.push(r); took.add(id); fam[f] = (fam[f] || 0) + 1;
    } };
    take(CATALOG.filter(c => !used.includes(c[0])));
    if (R.length < ROUNDS) take(CATALOG);                    // свежих не хватило на десять — добираем из уже сыгранных
    used = [...new Set([...used, ...took])];
    if (used.length >= CATALOG.length) used = [...took];     // каталог пройден: начинаем новый круг
    try { localStorage.setItem('qzUsed', JSON.stringify(used)); } catch (e) {}
    return shuffle(R);
  }

  const LEVELS = [
    [.85, 'Звезда на макушке', 'Видишь всех насквозь — даже тех, кто не ставит оценок.'],
    [.6, 'Гирлянда', 'Горишь ярко, хотя пару лампочек стоит проверить.'],
    [.3, 'Мандарин', 'Половину долек угадал. За остальными — в гости к друзьям.'],
    [0, 'Снежинка', 'Каждый ответ уникален. И почти все — мимо.'],
  ];
  const TYPE = {who: 'Чей это год?', solo: 'Чья находка?', score: 'Чья оценка?', studio: 'Чья студия?', genre: 'Чей жанр?', first: 'Кто первый?', award: 'Чья номинация?', drop: 'Кто бросил?', duel: 'Кто больше?', order: 'По порядку', slider: 'На глазок', pairs: 'Чей фаворит?', blur: 'Проявка', higher: 'Что выше?', odd: 'Лишний тайтл', truth: 'Правда или нет?'};
  const PTS = ['очко', 'очка', 'очков'];
  const box = $('quiz');
  let rounds, i, score, max, st;

  function intro() {
    box.innerHTML = `<div class="qz-start">
      <div class="qz-badge" aria-hidden="true">?</div>
      <p>В каждой игре ${ROUNDS} испытаний из ${CATALOG.length}, и не все — вопросы с вариантами: расставь по порядку, выстави число ползунком, соедини тайтлы с людьми, узнай постер, пока он ещё размыт. Сыгранные не повторяются, пока не пройдёшь все.</p>
      <p class="qz-tip">Лучше всего — на созвоне: один показывает экран, все выкрикивают ответы.</p>
      <button class="qz-go" id="qz-go">Начать игру</button></div>`;
    $('qz-go').onclick = start;
  }
  function start() { SND.jingle(0, .006, 6); rounds = makeRounds(); i = 0; score = 0; max = rounds.reduce((a, r) => a + r.pts, 0); next(); }

  function head(r) {
    return `<div class="qz-top"><span class="qz-type">${TYPE[r.type]}</span>
      <div class="qz-dots" aria-label="Вопрос ${i + 1} из ${rounds.length}">${rounds.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'now' : ''}"></i>`).join('')}</div>
      <span class="qz-score">Очки: <b>${score}</b></span></div>`;
  }

  function next() {
    const r = rounds[i];
    st = {r, level: r.pts, shown: 1, over: false, narrowed: false};
    box.dataset.tid = r.tid || '';
    if (PLAY[r.type]) { PLAY[r.type](r); box.classList.remove('qz-in'); void box.offsetWidth; box.classList.add('qz-in'); return; }
    let body = '';
    if (r.type === 'who') body = `<h3 class="qz-q">Чей это год?</h3><ol class="qz-clues" id="qz-clues"></ol>`;
    if (r.type === 'solo') body = `<div class="qz-media">${poster(r.id, 'qz-poster')}<div><h3 class="qz-q">«${esc(T(r.id).n)}»</h3><p>Этот тайтл в компании видел только один человек. Кто?</p></div></div>`;
    if (r.type === 'score') {
      const others = r.f.w.filter(x => x.nick !== r.answer).map(x => x.score), oa = others.reduce((a, b) => a + b, 0) / others.length;
      body = `<div class="qz-media">${poster(r.id, 'qz-poster')}<div><h3 class="qz-q">«${esc(T(r.id).n)}»</h3>
        <p>Кто-то поставил этому тайтлу <b class="qz-big ${r.score >= oa ? 'hi' : 'lo'}">${r.score}</b>, а у остальных зрителей в среднем <b>${nfx(oa)}</b>. Кто?</p></div></div>`;
    }
    if (r.type === 'duel') body = `<h3 class="qz-q">${esc(r.q)}</h3>`;
    if (r.body) body = r.body;
    const opts = r.type === 'duel' ? r.pair : Y.users.map(u => u.nick);
    box.innerHTML = `${head(r)}<div class="qz-body">${body}</div>
      <div class="qz-opts ${r.type === 'duel' ? 'two' : ''}" id="qz-opts">${opts.map(opt).join('')}</div>
      <div class="qz-foot" id="qz-foot">${r.type === 'duel' ? '' : `<button class="ghost qz-hint" id="qz-hint">Подсказка (−1 очко)</button>`}<span class="qz-worth" id="qz-worth"></span></div>`;
    if (r.type === 'who') renderClues();
    worth();
    box.querySelectorAll('.qz-opt').forEach(b => b.onclick = () => guess(b));
    const h = $('qz-hint'); if (h) h.onclick = hint;
    box.classList.remove('qz-in'); void box.offsetWidth; box.classList.add('qz-in');
  }
  const worth = () => { if (!st.over) $('qz-worth').textContent = `Сейчас за ответ: ${st.level} ${plural(st.level, ['очко', 'очка', 'очков'])}`; };
  function renderClues() {
    const r = st.r;
    $('qz-clues').innerHTML = r.clues.slice(0, st.shown).map((c, k) => typeof c === 'string'
      ? `<li class="${k === st.shown - 1 ? 'new' : ''}">${c}</li>`
      : `<li class="${k === st.shown - 1 ? 'new' : ''} pic">${poster(c.id, 'qz-mini')}<span>${c.html}</span></li>`).join('');
  }
  function hint() {
    const r = st.r;
    if (st.over || st.level <= 1) return;
    st.level--; SND.tick(.008);
    if (r.type === 'who') { st.shown++; renderClues(); }
    else if (!st.narrowed) {
      st.narrowed = true;
      const keep = r.keep ? new Set(r.keep) : r.type === 'score' ? new Set(r.f.w.map(x => x.nick))
        : new Set([r.answer, ...shuffle(Y.users.map(u => u.nick).filter(n => n !== r.answer)).slice(0, 3)]);
      box.querySelectorAll('.qz-opt').forEach(b => { if (!keep.has(b.dataset.n)) { b.disabled = true; b.classList.add('out'); } });
      $('qz-body-note')?.remove();
      box.querySelector('.qz-body').insertAdjacentHTML('beforeend', `<p class="qz-note" id="qz-body-note">${r.note || (r.type === 'score' ? 'Подсказка: остались только те, кто смотрел этот тайтл.' : 'Подсказка: осталось 4 варианта.')}</p>`);
    }
    if (st.level <= 1 || (r.type === 'who' && st.shown >= r.clues.length) || (r.type !== 'who' && st.narrowed)) $('qz-hint').disabled = true;
    worth();
  }
  function guess(b) {
    if (st.over) return;
    const r = st.r;
    if (b.dataset.n === r.answer) return finish(true, b);
    b.disabled = true; b.classList.add('wrong');
    if (r.type === 'duel' || st.level <= 1) return finish(false);
    SND.bad();
    hint();
    if (st.level < 1) finish(false);
  }
  function finish(ok, b) {
    const r = st.r; st.over = true;
    ok ? SND.good() : SND.bad();
    box.querySelectorAll('.qz-opt').forEach(x => { x.disabled = true; if (x.dataset.n === r.answer) x.classList.add('right'); });
    if (r.type === 'who') { st.shown = r.clues.length; renderClues(); }
    let extra = '';
    if (r.type === 'duel') extra = r.pair.map((n, k) => `${esc(n)} — <b>${r.vals[k]}</b>`).join(' · ');
    if (r.type === 'score') extra = r.f.w.map(x => `${esc(x.nick)}: <b>${x.score}</b>`).join(' · ');
    if (r.type === 'solo') { const sc = (U[r.answer].titles.find(x => x.id === r.id) || {}).score; extra = sc >= 8 ? `Оценка — <b>${sc}</b>. Есть что посоветовать остальным.` : sc ? `Оценка — <b>${sc}</b>. Смотрел один, чтобы остальным не пришлось.` : 'Оценки нет, но расспросить есть о чём.'; }
    
    if (r.extra) extra = r.extra;
    wrap(ok ? st.level : 0, ok ? 'Верно!' : `Мимо. Правильный ответ — ${esc(r.answer)}`, extra, ok && b);
  }
  /* конец любого раунда: очки, разбор и кнопка «дальше» */
  function wrap(pts, text, extra, el) {
    const r = st.r; st.over = true; score += pts;
    $('qz-foot').innerHTML = `<p class="qz-res ${pts >= r.pts ? 'ok' : pts ? 'half' : 'no'}">${text}${pts ? ` +${pts} ${plural(pts, PTS)}` : ''}<span>${extra || ''}</span></p>
      <button class="qz-go" id="qz-next">${i + 1 < rounds.length ? 'Дальше →' : 'Итог игры'}</button>`;
    box.querySelector('.qz-score b').textContent = score;
    if (pts >= r.pts && el) { const rc = el.getBoundingClientRect(); FX.burst(rc.left + rc.width / 2, rc.top + rc.height / 2, 50); }
    $('qz-next').onclick = () => { i++; i < rounds.length ? next() : end(); };
    $('qz-next').focus({preventScroll: true});
  }

  /* раунды, где отвечают не выбором человека из списка */
  const PLAY = {
    higher(r) { PLAY.posters(r); }, odd(r) { PLAY.posters(r); },
    /* по порядку: нажимать по очереди, начиная с первого места */
    order(r) {
      const seq = [];
      box.innerHTML = `${head(r)}<div class="qz-body"><h3 class="qz-q">${r.q}</h3><p>Нажимай по очереди, начиная с первого места. Повторное нажатие снимает номер.</p></div>
        <div class="qz-opts ord${r.wide ? ' wide' : ''}" id="qz-opts">${shuffle(r.items).map(x => x.html).join('')}</div>
        <div class="qz-foot" id="qz-foot"><button class="qz-go" id="qz-ok" disabled>Готово</button><span class="qz-worth">Все четверо на местах — ${r.pts} ${plural(r.pts, PTS)}</span></div>`;
      const btns = [...box.querySelectorAll('.qz-opt')];
      const paint = () => { btns.forEach(b => { const k = seq.indexOf(b.dataset.n); b.classList.toggle('sel', k >= 0); k >= 0 ? b.dataset.pos = k + 1 : delete b.dataset.pos; b.setAttribute('aria-pressed', k >= 0); }); $('qz-ok').disabled = seq.length < r.items.length; };
      btns.forEach(b => b.onclick = () => { if (st.over) return; const k = seq.indexOf(b.dataset.n); k >= 0 ? seq.splice(k, 1) : seq.push(b.dataset.n); SND.tick(.008); paint(); });
      paint();
      $('qz-ok').onclick = () => {
        const right = [...r.items].sort((a, b) => b.v - a.v), c = seq.filter((n, k) => n === right[k].key).length;
        const pts = c === right.length ? r.pts : c >= 2 ? 2 : c ? 1 : 0;
        btns.forEach(b => { b.disabled = true; b.classList.add(seq.indexOf(b.dataset.n) === right.findIndex(x => x.key === b.dataset.n) ? 'right' : 'wrong'); });
        pts ? SND.good() : SND.bad();
        wrap(pts, c === right.length ? 'Идеально!' : c ? `На своих местах: ${c} из ${right.length}.` : 'Всё перепутано.', right.map((x, k) => `${k + 1}. ${esc(x.name)} — <b>${x.t}</b>`).join(' · '), $('qz-opts'));
      };
    },
    /* на глазок: число выставляется ползунком, очки — за точность */
    slider(r) {
      const dec = r.step < 1 ? 1 : 0, fmt = v => (dec ? nfx(v, 1) : nf(v)) + (r.unit ? ' ' + r.unit : ''), mid = Math.round((r.min + r.max) / 2 / r.step) * r.step;
      box.innerHTML = `${head(r)}<div class="qz-body">${r.pic}
        <div class="qz-slide" id="qz-slide"><output id="qz-out" for="qz-range"></output>
          <div class="qz-track"><input type="range" id="qz-range" min="${r.min}" max="${r.max}" step="${r.step}" value="${mid}" aria-label="Твой ответ"><i class="qz-true" id="qz-true" hidden></i></div>
          <div class="qz-scale"><span>${fmt(r.min)}</span><span>${fmt(r.max)}</span></div></div></div>
        <div class="qz-foot" id="qz-foot"><button class="qz-go" id="qz-ok">Ответить</button><span class="qz-worth">${r.abs ? `Промах до ${nfx(r.abs[0])} — ${r.pts} ${plural(r.pts, PTS)}, до ${r.abs[1]} — 2, до ${r.abs[2]} — 1` : `Промах до 10% — ${r.pts} ${plural(r.pts, PTS)}, до 25% — 2, до 50% — 1`}</span></div>`;
      const range = $('qz-range'), out = $('qz-out'), show = () => { out.textContent = fmt(+range.value); };
      range.oninput = show; show();
      $('qz-ok').onclick = () => {
        const g = +range.value, miss = Math.abs(g - r.v), lim = r.abs || [.1, .25, .5].map(k => k * Math.max(1, r.v)), pts = miss <= lim[0] ? 3 : miss <= lim[1] ? 2 : miss <= lim[2] ? 1 : 0;
        range.disabled = true; const m = $('qz-true'); m.hidden = false; m.style.left = ((r.v - r.min) / (r.max - r.min) * 100).toFixed(2) + '%'; m.dataset.v = fmt(r.v);
        pts ? SND.good() : SND.bad();
        wrap(pts, pts === 3 ? 'В яблочко!' : pts ? 'Близко.' : 'Далековато.', `На самом деле — <b>${fmt(r.v)}</b>, твой ответ — ${fmt(g)}.${r.after ? ' ' + r.after : ''}`, out);
      };
    },
    /* выбрать один постер из двух-трёх */
    posters(r) {
      box.innerHTML = `${head(r)}<div class="qz-body"><h3 class="qz-q">${r.q}</h3><p>${r.sub}</p>
        <div class="qz-pairs n${r.ids.length}" id="qz-pairs">${r.ids.map(id => `<button class="qz-pc" data-n="${esc(String(id))}">${poster(id, '')}<span>${esc(T(id).n)}</span><em></em></button>`).join('')}</div></div>
        <div class="qz-foot" id="qz-foot"><span class="qz-worth">За верный ответ: ${r.pts} ${plural(r.pts, PTS)}</span></div>`;
      const cards = [...box.querySelectorAll('.qz-pc')];
      cards.forEach(c => c.onclick = () => {
        if (st.over) return; const ok = c.dataset.n === String(r.answer);
        cards.forEach(x => { x.disabled = true; x.classList.add(x.dataset.n === String(r.answer) ? 'right' : x === c ? 'wrong' : 'dim'); x.querySelector('em').textContent = r.note(x.dataset.n); });
        ok ? SND.good() : SND.bad();
        wrap(ok ? r.pts : 0, ok ? 'Верно!' : `Мимо. Это ${ttl(r.answer)}`, '', ok && c);
      });
    },
    /* правда или нет */
    truth(r) {
      box.innerHTML = `${head(r)}<div class="qz-body">${r.pic}</div>
        <div class="qz-opts two yn" id="qz-opts"><button class="qz-opt" data-n="1"><span>Правда</span></button><button class="qz-opt" data-n="0"><span>Неправда</span></button></div>
        <div class="qz-foot" id="qz-foot"><span class="qz-worth">За верный ответ: ${r.pts} ${plural(r.pts, PTS)}</span></div>`;
      const btns = [...box.querySelectorAll('.qz-opt')];
      btns.forEach(b => b.onclick = () => {
        if (st.over) return; const ok = (b.dataset.n === '1') === r.answer;
        btns.forEach(x => { x.disabled = true; if ((x.dataset.n === '1') === r.answer) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        ok ? SND.good() : SND.bad();
        wrap(ok ? r.pts : 0, ok ? 'Верно!' : `Мимо: это ${r.answer ? 'правда' : 'неправда'}.`, r.extra, ok && b);
      });
    },
    /* пары: тайтл — человек. Сначала постер, потом друг */
    pairs(r) {
      const map = {}; let sel = 0;
      box.innerHTML = `${head(r)}<div class="qz-body"><h3 class="qz-q">Чей это лучший тайтл года?</h3><p>У каждого из троих один из этих тайтлов — на первом месте. Выбери постер, потом человека.</p>
        <div class="qz-pairs" id="qz-pairs">${r.items.map((x, k) => `<button class="qz-pc" data-k="${k}" aria-label="${esc(T(x.id).n)}">${poster(x.id, '')}<span>${esc(T(x.id).n)}</span><em></em></button>`).join('')}</div></div>
        <div class="qz-opts three" id="qz-opts">${shuffle(r.items).map(x => opt(x.nick)).join('')}</div>
        <div class="qz-foot" id="qz-foot"><button class="qz-go" id="qz-ok" disabled>Проверить</button><span class="qz-worth">Очко за каждую верную пару</span></div>`;
      const cards = [...box.querySelectorAll('.qz-pc')], btns = [...box.querySelectorAll('.qz-opt')];
      const paint = () => {
        cards.forEach((c, k) => { c.classList.toggle('sel', k === sel); c.classList.toggle('set', !!map[k]); c.querySelector('em').innerHTML = map[k] ? ava(map[k]) + `<b>${esc(map[k])}</b>` : ''; });
        btns.forEach(b => { b.disabled = Object.values(map).includes(b.dataset.n); b.classList.toggle('out', b.disabled); });
        $('qz-ok').disabled = Object.keys(map).length < r.items.length;
      };
      cards.forEach((c, k) => c.onclick = () => { if (st.over) return; delete map[k]; sel = k; SND.tick(.008); paint(); });
      btns.forEach(b => b.onclick = () => { if (st.over || sel == null) return; map[sel] = b.dataset.n; const free = r.items.findIndex((_, k) => !map[k]); sel = free < 0 ? null : free; SND.tick(.008); paint(); });
      paint();
      $('qz-ok').onclick = () => {
        const c = r.items.filter((x, k) => map[k] === x.nick).length;
        cards.forEach((el, k) => { el.disabled = true; el.classList.remove('sel'); el.classList.add(map[k] === r.items[k].nick ? 'right' : 'wrong'); el.querySelector('em').innerHTML = ava(r.items[k].nick) + `<b>${esc(r.items[k].nick)}</b>`; });
        btns.forEach(b => b.disabled = true);
        c ? SND.good() : SND.bad();
        wrap(c, c === r.items.length ? 'Все пары сошлись!' : c ? `Верных пар: ${c} из ${r.items.length}.` : 'Ни одной пары.', r.items.map(x => `«${esc(T(x.id).n)}» — <b>${esc(x.nick)}</b>, оценка ${x.sc}`).join(' · '), $('qz-pairs'));
      };
    },
    /* проявка: постер резче с каждым шагом, а очков меньше */
    blur(r) {
      box.innerHTML = `${head(r)}<div class="qz-body"><div class="qz-media"><div class="qz-blur" id="qz-blur" data-l="${st.level}"><img decoding="async" src="${esc(T(r.id).p)}" alt="Размытый постер"></div>
        <div><h3 class="qz-q">Что за тайтл на постере?</h3><p>Его смотрели ${r.n} из ${Y.users.length}. Постер можно проявить, но за каждый шаг — минус очко.</p></div></div></div>
        <div class="qz-opts txt" id="qz-opts">${r.opts.map(id => `<button class="qz-opt" data-n="${esc(String(id))}"><span>${esc(T(id).n)}</span></button>`).join('')}</div>
        <div class="qz-foot" id="qz-foot"><button class="ghost qz-hint" id="qz-hint">Проявить (−1 очко)</button><span class="qz-worth" id="qz-worth"></span></div>`;
      const pic = $('qz-blur'), sharpen = () => { if (st.over || st.level <= 1) return false; st.level--; pic.dataset.l = st.level; SND.tick(.008); if (st.level <= 1) $('qz-hint').disabled = true; worth(); return true; };
      const over = (ok, b) => { pic.dataset.l = 0; box.querySelectorAll('.qz-opt').forEach(x => { x.disabled = true; if (x.dataset.n === String(r.id)) x.classList.add('right'); }); ok ? SND.good() : SND.bad(); wrap(ok ? st.level : 0, ok ? 'Верно!' : `Мимо. Это «${esc(T(r.id).n)}»`, '', ok && b); };
      $('qz-hint').onclick = sharpen; worth();
      box.querySelectorAll('.qz-opt').forEach(b => b.onclick = () => {
        if (st.over) return;
        if (b.dataset.n === String(r.id)) return over(true, b);
        b.disabled = true; b.classList.add('wrong'); SND.bad();
        if (!sharpen()) over(false);
      });
    },
  };
  function end() {
    const p = score / max, [, name, text] = LEVELS.find(([t]) => p >= t);
    box.innerHTML = `<div class="qz-end">
      <p class="qz-kick">Твой результат</p>
      <div class="qz-total"><b>${score}</b><span>из ${max}</span></div>
      <p class="qz-lvl script">${name}</p>
      <p>${text}</p>
      <div class="qz-btns"><button class="qz-go" id="qz-again">Сыграть ещё раз</button><button class="ghost" id="qz-share">Скопировать результат</button></div></div>`;
    if (p >= .6) { celebrate(); SND.arp(['C5', 'E5', 'G5', 'C6', 'E6'], .09, .022); SND.jingle(.5, .007, 12); } else SND.arp(['E5', 'C5', 'G4'], .14, .018);
    $('qz-again').onclick = start;
    $('qz-share').onclick = async e => {
      const t = `Мой результат в игре «Чей это год?» — ${score} из ${max}: ${name}. А ты знаешь друзей лучше?`;
      try { await navigator.clipboard.writeText(t); e.target.textContent = 'Скопировано!'; }
      catch { prompt('Скопируй результат:', t); }
    };
  }
  intro();
}

/* ---------- теплокарта ---------- */
const monthTotals = MONTHS.map((_, m) => Y.users.reduce((a, u) => a + u.s.months[m], 0));
const peak = monthTotals.indexOf(Math.max(...monthTotals));
$('months-title').textContent = `Самый аниме-месяц компании — ${MONTHS[peak]}: ${nf(monthTotals[peak])} серий`;
const lum = h => { const n = parseInt(h.slice(1), 16); return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; };
const UCOL = Y.users.map((_, k) => Scene.GIFTS[k % Scene.GIFTS.length].c2);
const SEASON = m => m < 2 || m === 11 ? ['зима', 'win'] : m < 5 ? ['весна', 'spr'] : m < 8 ? ['лето', 'sum'] : ['осень', 'aut'];
const MONTH_IN = ['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
const monthTitles = m => {
  const agg = {};
  for (const x of Y.users) for (const r of x.titles) if (r.at && r.at.startsWith(String(Y.year)) && +r.at.slice(5, 7) === m + 1) (agg[r.id] ||= []).push({nick: x.nick, score: r.score});
  return Object.entries(agg).map(([id, w]) => ({id, w, avg: w.filter(x => x.score).reduce((a, b) => a + b.score, 0) / (w.filter(x => x.score).length || 1)}))
    .sort((a, b) => b.w.length - a.w.length || b.avg - a.avg);
};
const MT = MONTHS.map((_, m) => monthTitles(m));
{
  const tmax = Math.max(...monthTotals);
  $('ystrip').innerHTML = MON3.map((mn, m) => { const [sn, sc] = SEASON(m), top = MT[m][0];
    return `<button class="ym ${sc}${m === peak ? ' peak' : ''}" data-m="${m}" style="--j:${m}">
      ${m === 0 || m === 2 || m === 5 || m === 8 || m === 11 ? `<span class="ys">${sn}</span>` : '<span class="ys"></span>'}
      <span class="yn">${nf(monthTotals[m])}</span>
      <span class="ybar" style="--h:${(monthTotals[m] / tmax).toFixed(3)}">${Y.users.map((x, k) => x.s.months[m] ? `<i style="flex:${x.s.months[m]};background:${UCOL[k]}" title="${esc(x.nick)}: ${x.s.months[m]}"></i>` : '').join('')}</span>
      <span class="ylab">${mn}</span>${top && T(top.id).p ? `<img decoding="async" src="${esc(T(top.id).p)}" alt="" loading="lazy">` : '<span class="noimg"></span>'}</button>`; }).join('');
  $('ylegend').innerHTML = Y.users.map((x, k) => `<span><i style="background:${UCOL[k]}"></i>${ava(x.nick)}${esc(x.nick)}</span>`).join('');
  const show = m => {
    document.querySelectorAll('#ystrip .ym').forEach(b => b.classList.toggle('sel', +b.dataset.m === m));
    document.querySelectorAll('#heat [data-m]').forEach(c => c.classList.toggle('col', +c.dataset.m === m));
    const rows = Y.users.map((x, k) => [x, k, x.s.months[m]]).filter(r => r[2]).sort((a, b) => b[2] - a[2]), rm = rows[0] ? rows[0][2] : 1;
    const [sn, sc] = SEASON(m), tl = MT[m];
    $('mdetail').className = `mdetail ${sc}`;
    $('mdetail').innerHTML = `<div class="md-head"><small>${sn}</small><h3>${MONTHS[m][0].toUpperCase() + MONTHS[m].slice(1)}</h3>
        <div class="md-nums"><div><b>${nf(monthTotals[m])}</b>${plural(monthTotals[m], W.серия)}</div><div><b>${tl.length}</b>${plural(tl.length, W.тайтл)} закрыто</div><div><b>${rows.length}</b>из ${Y.users.length} смотрели</div></div>
        ${rows[0] ? `<p>Главный зритель месяца — <b>${esc(rows[0][0].nick)}</b>: ${nf(rows[0][2])} ${plural(rows[0][2], W.серия)}.</p>` : '<p>Тихий месяц: компания отдыхала.</p>'}</div>
      <div class="md-who race">${rows.map(([x, k, v]) => `<div><img decoding="async" src="${esc(x.avatar)}" alt=""><span>${esc(x.nick)}</span><i style="--w:${(v / rm * 100).toFixed(1)}%;background:${UCOL[k]}"></i><b>${nf(v)}</b></div>`).join('')}</div>
      <div class="md-titles"><small>Что смотрели в ${MONTH_IN[m]}</small><div>${tl.slice(0, 8).map(t => `<figure>${poster(t.id, '')}<figcaption>${esc(T(t.id).n)}</figcaption><span class="mt-w">${t.w.map(x => ava(x.nick)).join('')}</span></figure>`).join('')}</div></div>`;
    $('mdetail').querySelectorAll('.md-who>div,.md-titles figure').forEach((el, k) => { el.style.animationDelay = k * 45 + 'ms'; });
  };
  $('ystrip').addEventListener('click', e => { const b = e.target.closest('.ym'); if (b) show(+b.dataset.m); });
  $('heat').addEventListener('click', e => { const c = e.target.closest('[data-m]'); if (c) { show(+c.dataset.m); $('mdetail').scrollIntoView({behavior: 'smooth', block: 'nearest'}); } });
  /* таблица: строки людей, клетки в цвете человека */
  $('heat').innerHTML = `<span></span>${MON3.map((mn, m) => `<span class="h" data-m="${m}">${mn}</span>`).join('')}` + Y.users.map((u, k) => {
    const mx = Math.max(...u.s.months) || 1;
    return `<span class="who">${ava(u.nick)}${esc(u.nick)}</span>` + u.s.months.map((v, m) => {
      const a = v / mx, top = v === mx && v > 0;
      return `<span class="c${top ? ' top' : ''}${v ? '' : ' off'}" data-m="${m}" style="--uc:${UCOL[k]};--p:${Math.round(20 + a * 72)}%;color:${a > .55 ? (lum(UCOL[k]) > .6 ? '#1a1622' : '#fff') : '#e3e0ee'}" title="${esc(u.nick)}, ${MONTHS[m]}: ${v} ${plural(v, W.серия)}">${v || '·'}</span>`;
    }).join('');
  }).join('');
  show(peak);
}
$('foot').textContent = `Данные на ${fmtDate(Y.generated)} ${Y.generated.slice(0, 4)} года. Сделано для своих, с Новым ${Y.year + 1}!`;

/* ================= звук: тихие мягкие колокольчики ================= */
const SND = (() => {
  let ctx = null, bus = null, wet = null, on = localStorage.getItem('snd') !== 'off', musicOn = localStorage.getItem('music') !== 'off';
  const ac = () => {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
      ctx = new A();
      // тракт: сухой + мягкое «зимнее» эхо → срез верхов → компрессор → тихий мастер
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = .2;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -26; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .25;
      const master = ctx.createGain(); master.gain.value = .5;
      bus = ctx.createGain(); bus.connect(lp);
      const rev = ctx.createConvolver(), len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; }
      rev.buffer = ir;
      const rlp = ctx.createBiquadFilter(); rlp.type = 'lowpass'; rlp.frequency.value = 3200;
      wet = ctx.createGain(); wet.gain.value = .32;
      bus.connect(wet); wet.connect(rlp); rlp.connect(rev); rev.connect(lp);
      lp.connect(comp); comp.connect(master); master.connect(ctx.destination);
      document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : (on && ctx.resume()); });
    }
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
    return ctx;
  };
  const env = (c, t, vol, atk, dur) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(.0001, t + dur); return g; };
  const tone = (c, f, t, dur, vol, out, type = 'sine') => { const o = c.createOscillator(), g = env(c, t, vol, .004, dur); o.type = type; o.frequency.value = f; o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05); };
  const noise = (c, dur) => { const b = c.createBuffer(1, Math.max(1, c.sampleRate * dur | 0), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = c.createBufferSource(); n.buffer = b; return n; };

  /* колокольчик-челеста: негармонические обертоны гаснут быстрее основного тона */
  function bell(f, at = 0, dur = 2.2, vol = .035) {
    const c = on && ac(); if (!c) return;
    const t = c.currentTime + at;
    for (const [m, a, d] of [[1, 1, 1], [2.756, .22, .45], [5.404, .07, .22], [.5, .08, .8]]) tone(c, f * m, t, dur * d, vol * a, bus);
  }
  /* шкатулка: короткий звонкий щипок */
  function tine(f, at = 0, vol = .02, dur = 1.5) {
    const c = on && ac(); if (!c) return;
    const t = c.currentTime + at;
    for (const [m, a, d] of [[1, 1, 1], [2, .16, .5], [4.1, .05, .2]]) tone(c, f * m, t, dur * d, vol * a, bus);
  }
  /* бубенцы: россыпь металлических «дзинь» */
  function jingle(at = 0, vol = .012, n = 9) {
    const c = on && ac(); if (!c) return;
    for (let i = 0; i < n; i++) {
      const t = c.currentTime + at + i * .045 + Math.random() * .03, f = 2400 + Math.random() * 1600;
      for (const m of [1, 1.47, 2.09]) tone(c, f * m, t, .18 + Math.random() * .12, vol * (m === 1 ? 1 : .5), bus);
      const nz = noise(c, .05), hp = c.createBiquadFilter(), g = env(c, t, vol * .8, .002, .05);
      hp.type = 'highpass'; hp.frequency.value = 6000; nz.connect(hp); hp.connect(g); g.connect(bus); nz.start(t);
    }
  }
  function whoosh(up = true, dur = 1.1, vol = .03) {
    const c = on && ac(); if (!c) return;
    const n = noise(c, dur), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    f.type = 'bandpass'; f.Q.value = .9;
    f.frequency.setValueAtTime(up ? 250 : 1400, t); f.frequency.exponentialRampToValueAtTime(up ? 1400 : 250, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .45); g.gain.linearRampToValueAtTime(0, t + dur);
    n.connect(f); f.connect(g); g.connect(bus); n.start(t);
  }
  /* шорох бумаги — переворот карты, листание историй */
  function paper(vol = .02, dur = .16, at = 0) {
    const c = on && ac(); if (!c) return;
    const t = c.currentTime + at, n = noise(c, dur), f = c.createBiquadFilter(), g = env(c, t, vol, .01, dur);
    f.type = 'bandpass'; f.frequency.setValueAtTime(2600, t); f.frequency.linearRampToValueAtTime(4200, t + dur); f.Q.value = .6;
    n.connect(f); f.connect(g); g.connect(bus); n.start(t);
  }
  /* мягкий «пух» картонной крышки */
  function pop(vol = .05, at = 0) {
    const c = on && ac(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = env(c, t, vol, .004, .16);
    o.type = 'sine'; o.frequency.setValueAtTime(360, t); o.frequency.exponentialRampToValueAtTime(110, t + .14);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + .2);
    paper(vol * .4, .08, at);
  }
  /* далёкий хлопок салюта */
  function boom(vol = .05, at = 0) {
    const c = on && ac(); if (!c) return;
    const t = c.currentTime + at, n = noise(c, .9), f = c.createBiquadFilter(), g = env(c, t, vol, .006, .9);
    f.type = 'lowpass'; f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(90, t + .6);
    n.connect(f); f.connect(g); g.connect(bus); n.start(t);
    for (let i = 0; i < 7; i++) { const tt = .25 + Math.random() * .6; paper(vol * .18, .03, at + tt); }
  }
  /* колокол на холме: один удар с долгим гулом */
  function bong() {
    const c = on && ac(); if (!c) return;
    const t = c.currentTime + .02; duck(2.4);
    for (const [f, v, d] of [[147, .03, 3.6], [294, .022, 3], [349, .012, 2.4], [440, .01, 2], [588, .007, 1.3]]) tone(c, f, t, d, v, bus);
  }
  /* мышиный писк */
  function squeak() {
    const c = on && ac(); if (!c) return;
    for (const at of [0, .13]) { const t = c.currentTime + at, o = c.createOscillator(), g = env(c, t, .012, .01, .1); o.frequency.setValueAtTime(1900, t); o.frequency.exponentialRampToValueAtTime(2700, t + .07); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .14); }
  }
  /* тихое «мяу» */
  function meow() {
    const c = on && ac(); if (!c) return;
    const t = c.currentTime, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(760, t + .12); o.frequency.exponentialRampToValueAtTime(430, t + .5);
    f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1700, t + .15); f.frequency.linearRampToValueAtTime(800, t + .5);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.022, t + .08); g.gain.exponentialRampToValueAtTime(.0001, t + .55);
    o.connect(f); f.connect(g); g.connect(bus); o.start(t); o.stop(t + .6);
  }
  const N = {};
  'C D E F G A B'.split(' ').forEach((k, i) => { const st = [0, 2, 4, 5, 7, 9, 11][i]; for (let o = 2; o <= 7; o++) N[k + o] = 440 * 2 ** ((st + (o - 4) * 12 - 9) / 12); });
  N.Bb4 = N.A4 * 2 ** (1 / 12); N.Bb3 = N.A3 * 2 ** (1 / 12); N.Bb2 = N.A2 * 2 ** (1 / 12);
  const arp = (notes, step = .1, vol = .03) => { duck(notes.length * step + 1); notes.forEach((k, i) => bell(N[k], i * step, 2.2, vol)); };
  const sparkle = (vol = .014) => ['E6', 'G6', 'C7', 'G6', 'E7'].forEach((k, i) => bell(N[k] || N.C7, i * .06 + Math.random() * .02, 1.4, vol * (1 - i * .12)));
  const good = () => { arp(['C5', 'E5', 'G5', 'C6'], .07, .022); jingle(.25, .006, 5); };
  const bad = () => { const c = on && ac(); if (!c) return; const t = c.currentTime; [N.E4, N.C4].forEach((f, i) => { tone(c, f, t + i * .13, .35, .03, bus, 'triangle'); }); };
  const tick = (vol = .008) => bell(N.A6 || 1760, 0, .25, vol);

  /* музыкальная шкатулка: «В лесу родилась ёлочка» (Л. Бекман, общественное достояние), фа мажор */
  const E = .3; // восьмая, с
  const MEL = [
    ['C5', 1], ['A5', 1], ['A5', 1], ['G5', 1], ['A5', 1], ['F5', 1], ['C5', 1], ['C5', 1],
    ['C5', 1], ['A5', 1], ['A5', 1], ['Bb5', 1], ['G5', 1], ['C6', 3],
    ['C6', 1], ['D6', 1], ['D6', 1], ['Bb5', 1], ['Bb5', 1], ['A5', 1], ['G5', 1], ['F5', 1],
    ['F5', 1], ['A5', 1], ['A5', 1], ['G5', 1], ['A5', 1], ['F5', 3],
  ];
  const BASS = ['F3', 'C4', 'F3', 'C4', 'F3', 'C4', 'C3', 'G3', 'Bb2', 'F3', 'C3', 'G3', 'F3', 'C4', 'F3', 'F3'];
  N.Bb5 = N.A5 * 2 ** (1 / 12);
  /* Ноты подаются звуковому движку понемногу, на секунду вперёд и по его собственным часам. Раньше мелодия
     целиком ставилась в очередь заранее, и после паузы или подтормаживания новый повтор ложился поверх старого. */
  const SONG = []; let songLen = .05;
  for (const [k, d] of MEL) { SONG.push([songLen, N[k], .016, 1.5]); songLen += d * E; }
  BASS.forEach((k, i) => SONG.push([.05 + i * 2 * E, N[k], .009, 2]));
  SONG.sort((x, y) => x[0] - y[0]);
  let mTimer = null, mPlaying = false, mGain = null, mBase = 0, mIdx = 0, mRound = 0;
  function feed() {
    clearTimeout(mTimer); if (!mPlaying || !ctx || !mGain) return;
    const now = ctx.currentTime;
    if (ctx.state === 'running') {
      if (mBase + SONG[mIdx][0] < now - .02) mBase = now + .15 - SONG[mIdx][0]; // отстали — продолжаем с того же места, а не навёрстываем пачкой
      for (;;) {
        const [t, f, vol, dur] = SONG[mIdx], at = mBase + t;
        if (at > now + 1.1) break;
        for (const [m, v, d] of [[1, 1, 1], [2, .16, .5], [4.1, .05, .2]]) tone(ctx, f * m, Math.max(at, now), dur * d, vol * v, mGain);
        if (++mIdx === SONG.length) { mIdx = 0; mBase += songLen + (++mRound % 2 ? 1 : 9); }
      }
    }
    mTimer = setTimeout(feed, 250);
  }
  // когда звенит что-то ещё, музыка ненадолго становится тише, чтобы звуки не спорили
  function duck(s = 1.5) {
    if (!mGain || !ctx) return;
    const g = mGain.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.3, t, .05); g.setTargetAtTime(1, t + s, .6);
  }
  const music = {
    start() {
      if (mPlaying || !on || !musicOn) return;
      const c = ac(); if (!c) return;
      mPlaying = true; mGain = c.createGain(); mGain.connect(bus);
      jingle(0, .008, 12); mIdx = 0; mRound = 0; mBase = c.currentTime + .9; feed();
    },
    stop() { // уже поставленные ноты гаснут вместе со своей громкостью
      mPlaying = false; clearTimeout(mTimer);
      if (mGain) { const g = mGain; mGain = null; g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, .06); setTimeout(() => g.disconnect(), 600); }
    },
    get on() { return musicOn; }, get playing() { return mPlaying; },
    set(v) { musicOn = v; localStorage.setItem('music', v ? 'on' : 'off'); v ? this.start() : this.stop(); },
  };
  /* козье «ме-е-е»: голос дрожит */
  function meh() {
    const c = on && ac(); if (!c) return;
    const t = c.currentTime, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), v = c.createOscillator(), vg = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(430, t); o.frequency.linearRampToValueAtTime(540, t + .12); o.frequency.linearRampToValueAtTime(400, t + .75);
    v.frequency.value = 11; vg.gain.value = 38; v.connect(vg); vg.connect(o.frequency);
    f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(800, t); f.frequency.linearRampToValueAtTime(1500, t + .18);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.024, t + .06); g.gain.setValueAtTime(.022, t + .45); g.gain.exponentialRampToValueAtTime(.0001, t + .8);
    o.connect(f); f.connect(g); g.connect(bus); o.start(t); v.start(t); o.stop(t + .85); v.stop(t + .85);
  }
  return {bell, meh, tine, jingle, whoosh, paper, pop, boom, sparkle, good, bad, tick, arp, bong, squeak, meow, N, music,
    get on() { return on; }, set(v) { on = v; localStorage.setItem('snd', v ? 'on' : 'off'); if (v) ac(); else music.stop(); }};
})();

/* ================= стартовый экран: «Ёлочка, гори!» ================= */
function seeded(seed) { let x = seed; return () => (x = x * 16807 % 2147483647) / 2147483647; }
function drawStars() {
  const r = seeded(99), box = $('intro-stars'), cv = document.createElement('canvas');
  const stars = Array.from({length: 120}, () => { const x = r(), y = r(), T = 1.5 + r() * 3, d = r() * 3, a = .3 + r() * .7, q = .6 + r() * 1.2; return {x, y, r: q, a, b: .3, T, d}; });
  box.textContent = ''; box.appendChild(cv);
  FX.twinkle(cv, stars, c => ({k: 1, kx: c.clientWidth, ky: c.clientHeight, kr: 1, ox: 0, oy: 0}));
}
{ // созвездие без одной звезды: видно, когда ёлка горит
  const g = document.createElement('div'), H = Art.GOAT; g.className = 'goat'; g.innerHTML = `${Art.goat()}<i style="left:${H.hole[0] / H.w * 100}%;top:${H.hole[1] / H.h * 100}%"></i>`; $('intro-stars').after(g);
}
function shootingStar() {
  if ($('intro').hidden || FX.reduce || !FX.enabled) return;
  const el = document.createElement('span');
  el.className = 'shoot'; el.style.left = `${30 + Math.random() * 70}%`; el.style.top = `${Math.random() * 45}%`;
  el.addEventListener('animationend', () => el.remove());
  $('intro-stars').appendChild(el);
  // подсказка у первой падающей звезды, один раз
  if (lit && !shootingStar.told && !$('intro').classList.contains('op-hold')) { shootingStar.told = true; const r = el.getBoundingClientRect(), under = document.querySelector('.intro-title').getBoundingClientRect().bottom + 44; setTimeout(() => whisper(r.left - 120, Math.max(r.top + 90, under), 'загадай желание'), 500); }
}
setInterval(shootingStar, 3800);

const GIFT = [['#d6312a', '#f2c14e'], ['#2456a6', '#f4f6ff'], ['#1f6b47', '#d6312a'], ['#f2c14e', '#d6312a'], ['#7a3b8f', '#f2c14e'], ['#e85d8f', '#fff6cf'], ['#0f7c8c', '#f2c14e'], ['#c4561c', '#f4f6ff']];
const opened = new Set(JSON.parse(localStorage.getItem('opened') || '[]'));
const giftVis = k => `<span class="g-vis"><span class="g-rays"></span>${Scene.gift(k)}<span class="g-light"></span></span>`;
function drawGifts() {
  // чем больше часов за год, тем больше подарок; самый большой — в центре
  const order = [...Y.users.keys()].sort((a, b) => Y.users[b].s.hours - Y.users[a].s.hours);
  const arranged = []; order.forEach((k, i) => i % 2 ? arranged.push(k) : arranged.unshift(k));
  $('gifts').innerHTML = arranged.map((k, n) => {
    const u = Y.users[k], sz = 78 + 62 * Math.sqrt(u.s.hours / maxH), h = Math.round(u.s.hours);
    return `<button class="gift${opened.has(k) ? ' opened' : ''}" data-u="${k}" data-tip="Внутри: ${h} ${plural(h, W.час)} аниме" style="--s:${sz.toFixed(0)};--c:${GIFT[k % GIFT.length][0]};--r:${GIFT[k % GIFT.length][1]};--n:${n}" aria-label="Подарок для ${esc(u.nick)}: открыть итоги">
      ${giftVis(k)}<span class="g-tag">${ava(u.nick)}<span>${esc(u.nick)}</span></span></button>`;
  }).join('');
  $('gifts').querySelectorAll('.gift').forEach(g => g.addEventListener('animationend', e => {
    if (e.animationName !== 'giftdrop') return;
    const r = g.querySelector('.g-vis').getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.bottom - 4, 26, .35, ['#ffffff', '#e8eeff', '#cfe0ff'], true);
    SND.pop(.018); SND.tick(.004);
  }));
}

const root = document.documentElement, intro = $('intro');
function enterSite() {
  root.classList.remove('intro-on', 'reveal'); root.classList.add('entered');
  if (!enterSite.k) { enterSite.k = 1; callKid(2500); }
}

/* ритуал: три нажатия */
let taps = 0, lit = false;
const WORDS = ['Раз!', 'Два!', 'Три!'];
const readyAt = performance.now() + 700; // нажатия считаются, когда появился призыв
function tap() {
  if (lit || taps >= 3 || performance.now() < readyAt) return;
  taps++;
  const w = $('r-word'); w.textContent = WORDS[taps - 1]; w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop');
  $('r-dots').querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', i < taps));
  SND.bell([SND.N.C5, SND.N.E5, SND.N.G5][taps - 1], 0, 1.8, .036); SND.jingle(.05, .004 + taps * .0015, 3 + taps * 2);
  // ёлка вздрагивает, лампочки на миг вспыхивают, будто пробуют загореться
  tree.nudge(); tree.flicker(.12 * taps);
  if (taps === 3) setTimeout(() => lightUp(false), 650);
}
function lightUp(fast) {
  if (lit) return;
  lit = true;
  intro.classList.toggle('fast', fast);
  // заставка-опенинг (op.js): пока она идёт, заголовок и подарки ждут
  const hasOp = !fast && !!OP, full = hasOp && OP.want();
  intro.classList.toggle('op-hold', full); if (full) OP.prep();
  intro.classList.remove('dark'); intro.classList.add('lit');
  if (fast) { tree.instant(); intro.classList.add('star-on'); setTimeout(() => SND.music.start(), 600); callKid(3000); return; }
  const dur = tree.SPARK_DUR;
  // искра бежит по гирлянде — мелодия поднимается вместе с ней
  ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'].forEach((n, i) => SND.bell(SND.N[n], dur / 1000 * (i / 6) ** .8, 2.2, .026));
  tree.ignite(() => { const fin = () => {
    intro.classList.remove('op-hold'); intro.classList.toggle('op-done', full);
    intro.classList.add('star-on');
    SND.arp(['C4', 'G4', 'C5', 'E5', 'G5'], .05, .03); SND.bell(SND.N.E6, .35, 3, .012); SND.jingle(.3, .007, 14); SND.sparkle(.01);
    setTimeout(() => SND.music.start(), 3200); callKid(5500);
    const st = tree.star();
    FX.burst(st.x, st.y, 130, 1.25, ['#ffe08a', '#fff6cf', '#f2c14e', '#ffffff']);
    [[.18, .2], [.82, .18], [.5, .08]].forEach(([x, y], k) => setTimeout(() => FX.burst(innerWidth * x, innerHeight * y, 90), 350 + k * 300));
  }; hasOp ? OP.hit(full, fin) : fin(); });
}
$('r-btn').addEventListener('click', e => { e.stopPropagation(); tap(); });
intro.addEventListener('click', e => {
  if (e.target.closest('button')) return;
  if (!lit) { tap(); return; }
  if (pokeLive(e, intro)) return;
  const st = tree.star();
  if (Math.hypot(e.clientX - st.x, e.clientY - st.y) < st.r * 1.6) { FX.burst(st.x, st.y, 140, 1.3); SND.sparkle(.016); find('star', st.x, st.y); }
});
document.addEventListener('keydown', e => { if (!intro.hidden && !lit && (e.key === ' ' || e.key === 'Enter') && !e.target.closest('button')) { e.preventDefault(); tap(); } });
$('skip').onclick = () => lightUp(true);
/* звук и музыка: кнопки на ёлке и в углу основной страницы */
const syncSnd = () => {
  const m = SND.on && SND.music.on;
  $('snd').querySelector('span').textContent = `Звук: ${SND.on ? 'вкл' : 'выкл'}`; $('mus').querySelector('span').textContent = `Музыка: ${m ? 'вкл' : 'выкл'}`;
  for (const id of ['snd', 'snd-t']) $(id).setAttribute('aria-pressed', SND.on);
  for (const id of ['mus', 'mus-t']) $(id).setAttribute('aria-pressed', m);
};
const musicAllowed = () => lit || !root.classList.contains('intro-on');
for (const id of ['snd', 'snd-t']) $(id).onclick = () => { SND.set(!SND.on); if (SND.on) { SND.tick(.01); if (musicAllowed()) SND.music.start(); } syncSnd(); };
for (const id of ['mus', 'mus-t']) $(id).onclick = () => {
  if (!SND.on) { SND.set(true); SND.music.set(true); } else SND.music.set(!SND.music.on);
  if (SND.music.on && musicAllowed()) SND.music.start(); else SND.music.stop();
  syncSnd();
};
syncSnd();
/* пришли сразу на страницу итогов (без ёлки): шкатулка заиграет с первым касанием — браузеры не дают звуку стартовать самому */
const firstTouch = () => { if (root.classList.contains('intro-on')) return; document.removeEventListener('pointerdown', firstTouch); SND.music.start(); };
document.addEventListener('pointerdown', firstTouch);

/* параллакс */
// сдвигаем сами слои. Общая переменная на весь экран заставляла браузер на каждое движение мыши пересчитывать стили тысяч деталей
let parPend = null, parLayers = null;
const findLayers = () => [['.intro-stars', -8, -5], ['.scene', -14, 0], ['.tree-wrap', -10, 0], ['.gifts', -36, 0]].flatMap(([q, dx, dy]) => [...intro.querySelectorAll(q)].map(n => [n, dx, dy]));
if (!FX.reduce) intro.addEventListener('pointermove', e => {
  const first = !parPend; parPend = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1];
  if (first) requestAnimationFrame(() => {
    const [x, y] = parPend; parPend = null;
    for (const [n, dx, dy] of parLayers ||= findLayers()) n.style.translate = `${(dx * x).toFixed(1)}px ${(dy * y).toFixed(1)}px`;
  });
}, {passive: true});

/* взлёт к основной странице и возвращение к ёлке */
function leaveIntro() {
  SND.whoosh(true);
  root.classList.add('reveal');
  intro.classList.remove('arrive'); intro.classList.add('moving', 'flying'); scrollTo(0, 0);
  setTimeout(enterSite, 700);
  setTimeout(() => { intro.hidden = true; intro.classList.remove('flying', 'moving'); }, 1400);
}
function showIntro() {
  drawGifts();
  intro.classList.add('moving', 'flying', 'arrive'); intro.hidden = false; root.classList.add('intro-on', 'reveal');
  setTimeout(() => root.classList.remove('reveal'), 1400);
  if (!lit) lightUp(true); else intro.classList.add('fast');
  SND.whoosh(false);
  void intro.offsetWidth;
  requestAnimationFrame(() => intro.classList.remove('flying'));
  setTimeout(() => intro.classList.remove('moving'), 1300);
}

/* наезд камеры на подарок */
function openGift(btn) {
  if (document.querySelector('.zoom')) return;
  const k = +btn.dataset.u, vis = btn.querySelector('.g-vis'), r = vis.getBoundingClientRect();
  opened.add(k); localStorage.setItem('opened', JSON.stringify([...opened]));
  if (FX.reduce) { intro.hidden = true; enterSite(); openStory(k); return; }
  const z = document.createElement('div'); z.className = 'zoom';
  z.innerHTML = `<div class="zoom-bg"></div><div class="flood"></div>`;
  const clone = vis.cloneNode(true);
  z.insertBefore(clone, z.lastChild);
  Object.assign(clone.style, {left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`});
  clone.style.setProperty('--c', btn.style.getPropertyValue('--c')); clone.style.setProperty('--r', btn.style.getPropertyValue('--r')); clone.style.setProperty('--w', `${r.width}px`);
  document.body.appendChild(z);
  vis.style.visibility = 'hidden'; intro.classList.add('zooming');
  const sc = Math.min(innerWidth * .62, innerHeight * .5) / r.width;
  const tx = innerWidth / 2 - (r.left + r.width * sc / 2), ty = innerHeight * .56 - (r.top + r.height * sc / 2);
  SND.whoosh(true, .8, .03);
  requestAnimationFrame(() => { z.classList.add('on'); clone.style.transform = `translate(${tx}px,${ty}px) scale(${sc})`; });
  const at = (ms, f) => setTimeout(f, ms);
  at(880, () => { clone.classList.add('shk'); SND.jingle(0, .006, 8); });
  at(1330, () => {
    clone.classList.add('pop');
    SND.pop(.05); SND.arp(['G4', 'C5', 'E5', 'G5'], .08, .026); SND.sparkle(.01);
    const cx = innerWidth / 2, cy = r.top + ty + r.height * sc * .3;
    FX.burst(cx, cy, 150, 1.4);
  });
  at(2050, () => {
    const fl = z.querySelector('.flood'), cx = innerWidth / 2, cy = r.top + ty + r.height * sc * .32;
    fl.style.left = `${cx}px`; fl.style.top = `${cy}px`;
    z.style.setProperty('--fs', (Math.hypot(innerWidth, innerHeight) * 2.2 / 40).toFixed(1));
    z.classList.add('flood-on'); SND.whoosh(true, .7, .025);
  });
  at(2800, () => {
    intro.hidden = true; vis.style.visibility = ''; intro.classList.remove('zooming'); btn.classList.add('opened'); enterSite();
    openStory(k);
    const fr = $('frame'); fr.classList.remove('from-gift'); void fr.offsetWidth; fr.classList.add('from-gift');
    z.classList.add('out');
    at(650, () => z.remove());
  });
}

/* ---------- рисованная ёлка и гирлянда ---------- */
Scene.installDefs();
$('scene').innerHTML = Scene.scene(); layerScene($('scene'));
$('tree').innerHTML = Scene.tree();
{ // игрушки качаются каждая в своей картинке: ёлка при этом не перерисовывается
  const t = $('tree'), L = spriteLayer(t, 'min', 'tree-orn');
  t.querySelectorAll('.orn').forEach(n => {
    const st = n.getAttribute('style'); n.removeAttribute('class'); n.removeAttribute('style');
    const s = L.add([n], 'torn', 3); s.style.cssText += `;${st}`;
  });
  t.after(L.box);
}
const LIGHTS = Scene.lights();
$('tree-lights').innerHTML = LIGHTS.svg;
{ // звезда: сияние и лучи крутятся отдельно от неё самой
  const t = $('tree-lights'), L = spriteLayer(t, 'min', 'tree-star'), w = t.querySelector('.star-wrap');
  for (const c of ['star-glow', 'star-rays', 'star-ring']) { const n = w.querySelector('.' + c); n.removeAttribute('class'); L.add([n], c, 4); }
  L.add([...w.children], 'star-top', 5); w.remove(); t.after(L.box);
}
const tree = (() => {
  const svg = $('tree-lights'), bulbs = [...svg.querySelectorAll('.lb')], spark = svg.querySelector('.spark');
  const SPARK_DUR = 3400;
  // свечение лампочек — готовые пятна света на холсте
  const glows = bulbs.map(b => {
    const [x, y, r] = b.getAttribute('transform').match(/-?[\d.]+/g).map(Number), a = r * Math.PI / 180;
    b.querySelector('.glow').remove();
    return {b, x: x - 12 * Math.sin(a), y: y + 12 * Math.cos(a), c: b.style.getPropertyValue('--c').trim(), T: parseFloat(b.style.getPropertyValue('--tw')), d: parseFloat(b.style.getPropertyValue('--d')), v: 0};
  });
  const spot = {}; for (const {c} of glows) if (!spot[c]) {
    const s = spot[c] = document.createElement('canvas'); s.width = s.height = 96; const g = s.getContext('2d'), q = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    q.addColorStop(0, '#ffffffe6'); q.addColorStop(.2, c + 'bf'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(0, 0, 96, 96);
  }
  const gl = document.createElement('canvas'); gl.className = 'tree-gl'; gl.setAttribute('aria-hidden', 'true'); svg.before(gl);
  FX.layer(gl, () => { const w = svg.clientWidth, h = svg.clientHeight, k = Math.min(w / 600, h / 780); return {k, ox: (gl.clientWidth - 600 * k) / 2, oy: gl.clientHeight - (gl.clientHeight - h) / 2 - 780 * k}; }, (c, m, t) => {
    for (const q of glows) {
      const L = q.b.classList, to = L.contains('off') ? 0 : L.contains('pop') ? 1 : t < 0 ? .7 : .6 + .25 * Math.cos((t - q.d) / q.T * 6.2832);
      q.v += (to - q.v) * (t < 0 ? 1 : .3); if (q.v < .02) continue;
      const r = 24 * m.k; c.globalAlpha = q.v; c.drawImage(spot[q.c], m.ox + q.x * m.k - r, m.oy + q.y * m.k - r, r * 2, r * 2);
    }
  });
  const on = b => { if (!b.classList.contains('off')) return; b.classList.remove('off'); b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 280); };
  // маршрут искры: провода снизу вверх змейкой, между ними прыжок вдоль края, в конце — к звезде
  function route() {
    const parts = [];
    let prev = null;
    LIGHTS.strands.forEach((st, si) => {
      const p = svg.querySelector('#' + st.id), len = p.getTotalLength(), a = p.getPointAtLength(0);
      if (prev) parts.push({line: [prev, {x: a.x, y: a.y}], len: Math.hypot(a.x - prev.x, a.y - prev.y)});
      parts.push({p, len, si});
      const e = p.getPointAtLength(len); prev = {x: e.x, y: e.y};
    });
    parts.push({line: [prev, {x: 300, y: 86}], len: Math.hypot(300 - prev.x, 86 - prev.y)});
    return parts;
  }
  function ignite(cb) {
    const parts = route(), total = parts.reduce((s, q) => s + q.len, 0), t0 = performance.now();
    spark.setAttribute('opacity', 1);
    const step = now => {
      const k = Math.min(1, (now - t0) / SPARK_DUR), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      let L = e * total, pt = null;
      for (const q of parts) {
        if (L > q.len) { if (q.p) bulbs.filter(b => +b.dataset.s === q.si).forEach(on); L -= q.len; continue; }
        if (q.p) { pt = q.p.getPointAtLength(L); const f = L / q.len; bulbs.forEach(b => { if (+b.dataset.s === q.si && +b.dataset.t <= f) on(b); }); }
        else { const [a, b] = q.line, f = q.len ? L / q.len : 1; pt = {x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f}; }
        break;
      }
      if (pt) {
        spark.setAttribute('transform', `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)}) scale(${(1 + .15 * Math.sin(now / 40)).toFixed(2)})`);
        const m = svg.getScreenCTM(); if (m) { const sx = m.a * pt.x + m.c * pt.y + m.e, sy = m.b * pt.x + m.d * pt.y + m.f; FX.burst(sx, sy, 3, .28, ['#ffe08a', '#fff6cf', '#ffffff'], true); }
      }
      if (k < 1) requestAnimationFrame(step);
      else { spark.setAttribute('opacity', 0); bulbs.forEach(on); cb && cb(); }
    };
    requestAnimationFrame(step);
  }
  return {
    SPARK_DUR, ignite,
    nudge() {
      const s = $('tree-sway'); s.classList.remove('nudge'); void s.offsetWidth; s.classList.add('nudge');
      // с лап осыпается снег
      const m = $('tree').getScreenCTM(); if (!m) return;
      FX.shed(Scene.snowPoints().map(([x, y]) => ({x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, k: m.a})));
    },
    flicker(share) { bulbs.filter(b => b.classList.contains('off') && Math.random() < share).forEach(b => { b.classList.remove('off'); setTimeout(() => !lit && b.classList.add('off'), 220); }); },
    instant() { bulbs.forEach(b => b.classList.remove('off')); },
    star() { const r = document.querySelector('.tree-star .star-facets').getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2}; },
  };
})();
const OP = window.makeOP && window.makeOP({Y, $, esc, SND, tree, GIFT}); // заставка-опенинг, op.js
drawStars();
let ti = 0;
function setTitle(el) { if (nyHere()) el.textContent = 'С Новым годом!'; el.innerHTML = [...el.textContent].map(c => c === ' ' ? ' ' : `<span class="ch" style="--i:${ti++}">${esc(c)}</span>`).join(''); }
document.querySelectorAll('.intro-title').forEach(setTitle);
$('gifts').addEventListener('click', e => {
  const b = e.target.closest('.gift'); if (!b) return;
  // прозрачный край подарка не должен заслонять кота и снегирей за ним
  const see = b.contains(e.target) && !e.target.closest('.g-tag') && !(e.target instanceof SVGElement && e.target.tagName !== 'svg');
  if (see && pokeLive(e, intro)) { e.stopPropagation(); b.classList.add('hush'); setTimeout(() => b.classList.remove('hush'), 2400); return; }
  openGift(b);
});
$('intro-go').onclick = leaveIntro;

/* жители рисунка откликаются на нажатие: ищем того, кто под точкой клика */
function pokeLive(e, host) {
  const X = e.clientX, Yy = e.clientY;
  // падающая звезда: на лету точно не попасть, поэтому ловим с запасом
  for (const n of host.querySelectorAll('.shoot')) {
    const r = n.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (Math.hypot(X - cx, Yy - cy) < 100) { n.remove(); FX.burst(X, Yy, 40, .7, ['#ffffff', '#fff3c4', '#cfe0ff'], true); SND.sparkle(.014); whisper(X, Yy - 14, 'желание принято'); find('shoot', X, Yy); return true; }
  }
  for (const n of host.querySelectorAll('.live, .poke')) {
    const r = n.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (!r.width || Math.abs(X - cx) > Math.max(20, r.width / 2) || Math.abs(Yy - cy) > Math.max(20, r.height / 2) || n.classList.contains('away')) continue;
    const k = n.dataset.k, again = el => { el.classList.remove('hi'); void el.getBoundingClientRect(); el.classList.add('hi'); };
    if (k === 'kid') { openGlade(); return true; }
    if (k === 'sled') {
      const left = Object.keys(FINDS).filter(q => !found.includes(q));
      pokeLive.h = (pokeLive.h ?? -1) + 1; SND.jingle(0, .004, 5);
      const sm = host.querySelector('[data-k=snowman]'); whisper(cx, (sm || n).getBoundingClientRect().top - 12, left.length ? `${found.length} из ${FIND_N} · ${FINDS[left[pokeLive.h % left.length]]}` : 'все десять! коза знает дорогу');
      return true;
    }
    if (k === 'cat') { whisper(cx, r.top - 8, 'мяу'); SND.meow(); }
    else if (k === 'snowman' && /\bsm\d/.test(n.getAttribute('class'))) { // собираем: туловище, голова, а потом всё остальное
      if (n.dataset.busy) return true;
      const st = n.classList.contains('sm0') ? 1 : n.classList.contains('sm1') ? 2 : 3;
      n.dataset.busy = 1; setTimeout(() => delete n.dataset.busy, 700);
      n.classList.remove('sm0', 'sm1', 'sm2', 'go1', 'go2', 'go3'); if (st < 3) n.classList.add('sm' + st); n.classList.add('go' + st);
      SND.pop(.016); SND.paper(.014, .12, .1); setTimeout(() => { SND.pop(.034); FX.shed([{x: cx, y: r.bottom - r.height * (st === 1 ? .38 : .6), k: .5}]); }, 560);
      if (st < 3) return true;
      setTimeout(() => { n.classList.remove('go3'); again(n); whisper(cx, r.top - 18, 'привет!'); SND.pop(.03); find('snowman', cx, cy); }, 1000);
      return true;
    }
    else if (k === 'snowman') { again(n); whisper(cx, r.top - 18, 'привет!'); SND.pop(.03); }
    else if (k === 'hare') { again(n); SND.pop(.02); SND.pop(.016, .18); }
    else if (k === 'moon') { // проснулась, подмигнула
      const m = n.closest('.sc-moon'), first = !found.includes('moon'); setTimeout(() => m.classList.add('wink'), first ? 1300 : 0); setTimeout(() => m.classList.remove('wink'), first ? 1750 : 450);
      SND.bell(SND.N.G5, 0, 2.4, .014); SND.bell(SND.N.E5, .3, 2.6, .014); if (first) whisper(cx, r.bottom + 40, 'уже праздник?');
    }
    else if (k === 'goat') {
      const g = n.closest('.goat'); g.classList.add('hi'); clearTimeout(pokeLive.g); pokeLive.g = setTimeout(() => g.classList.remove('hi'), 6000);
      FX.burst(cx, cy, 36, .6, ['#ffffff', '#dfe9ff', '#a9c2ff'], true); SND.arp(['E5', 'G5', 'A5', 'C6'], .16, .014); const b = g.getBoundingClientRect(); whisper(b.left + b.width / 2, b.bottom + 34, 'созвездие Козы');
    }
    else if (k === 'church') { SND.bong(); whisper(cx, r.top - 6, 'бом-м-м'); }
    else if (k === 'chimney') { SND.whoosh(true, .6, .01); for (let i = 0; i < 3; i++) setTimeout(() => heart(cx + (i - 1) * 5, r.top), i * 420); }
    else if (k === 'bulb') { n.classList.remove('dead', 'poke'); SND.tick(.02); whisper(cx, r.bottom + 44, 'так-то лучше'); }
    else birdFly(n, cx, r.bottom);
    find(k, cx, cy);
    return true;
  }
  return false;
}
/* ---------- снегири ----------
   всё, кроме полёта, — короткие движения частей рисунка: класс is-* вешается на секунду-полторы, между ними птица ничего не стоит */
function birdDo(n, act, ms = 1500) { if (n.classList.contains('away') || n.dataset.act) return; n.dataset.act = 1; n.classList.add('is-' + act); setTimeout(() => { n.classList.remove('is-' + act); delete n.dataset.act; }, ms); }
function birdFly(n, x, y) {
  const d = +n.dataset.dir || 1, L = n.classList, sp = n.getBoundingClientRect().width / 34; // размах полёта — по размеру птицы
  for (const a of [...L]) if (a.startsWith('is-')) L.remove(a);
  L.add('away');
  const flap = (n, t) => { for (let i = 0; i < n; i++) SND.paper(.013 - i * .0012, .07, t + i * .11); };
  flap(6, .18); document.querySelectorAll('.live[data-k=bird]').forEach(q => { if (q !== n && q.closest('.sc-live') === n.closest('.sc-live')) setTimeout(birdDo, 420, q, 'look'); });
  if (FX.reduce) { n.style.opacity = 0; setTimeout(() => { n.style.opacity = ''; L.remove('away'); }, 9000); return; }
  const at = (px, py, k, r, o, x = {}) => ({transform: `translate(${(px * d * sp).toFixed(1)}px,${(py * sp).toFixed(1)}px) rotate(${r * d}deg) scale(${k})`, opacity: o, ...x});
  L.add('is-crouch');
  setTimeout(() => {
    L.remove('is-crouch'); L.add('is-fly'); FX.shed([{x, y, k: .8}]);
    const up = n.animate([at(0, 0, 1, 0, 1, {easing: 'ease-out'}), at(34, -40, 1, -10, 1, {offset: .2}), at(86, -62, .96, 4, 1, {offset: .38}), at(150, -118, .88, -12, 1, {offset: .6}), at(232, -150, .78, 2, 1, {offset: .8}), at(330, -230, .64, -10, 0)], {duration: 2100, fill: 'forwards'});
    setTimeout(() => { // вернулся с другой стороны круга
      const back = n.animate([at(-300, -210, .62, 12, 0), at(-210, -122, .74, 4, 1, {offset: .26}), at(-120, -84, .88, 10, 1, {offset: .5}), at(-46, -42, .97, 6, 1, {offset: .74}), at(-9, -15, 1, -16, 1, {offset: .9}), at(0, 0, 1, 0, 1)], {duration: 2300, easing: 'linear', fill: 'forwards'}); up.cancel();
      back.onfinish = () => { back.cancel(); L.remove('is-fly', 'away'); delete n.dataset.act; birdDo(n, 'land', 900); const r = n.getBoundingClientRect(); FX.shed([{x: r.left + r.width / 2, y: r.bottom, k: .5}]); };
    }, 9500 + Math.random() * 4000);
  }, 170);
}
if (!FX.reduce) setInterval(() => {
  if (document.hidden || document.body.classList.contains('story-open')) return;
  const seen = [...document.querySelectorAll('.live[data-k=bird], .live.sm0, .live.sm1, .live[data-k=kid]')].filter(n => { if (!!n.closest('#intro') === intro.hidden || n.classList.contains('away')) return false; const r = n.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; });
  if (!seen.length) return;
  const n = seen[Math.floor(Math.random() * seen.length)], A = ['look', 'look', 'peck', 'peck', 'tail', 'fluff', 'hop', 'blink'];
  if (n.dataset.k === 'kid') { birdDo(n, ['nod', 'tail', 'khop', 'blink'][Math.floor(Math.random() * 4)], 1200); return; }
  if (n.dataset.k === 'snowman') { n.classList.add('is-wob'); setTimeout(() => n.classList.remove('is-wob'), 1100); return; }
  const act = A[Math.floor(Math.random() * A.length)]; birdDo(n, act);
  const pal = seen.find(q => q !== n && q.dataset.k === 'bird' && Math.abs(q.getBoundingClientRect().left - n.getBoundingClientRect().left) < 90); // сосед отвечает
  if (pal && Math.random() < .55) setTimeout(birdDo, 500, pal, act === 'look' ? 'look' : 'tail');
}, 1500);
/* на компьютере над живым рисунком курсор становится рукой */
if (matchMedia('(hover:hover)').matches) for (const host of [intro, $('top'), document.querySelector('.foot-sky')]) {
  let t = 0; host.addEventListener('pointermove', e => {
    if (e.timeStamp - t < 90) return; t = e.timeStamp;
    const on = (host !== intro || lit) && [...host.querySelectorAll('.live:not(.away), .poke')].some(n => { const r = n.getBoundingClientRect(); return r.width && Math.abs(e.clientX - r.left - r.width / 2) <= Math.max(14, r.width / 2) && Math.abs(e.clientY - r.top - r.height / 2) <= Math.max(14, r.height / 2); });
    if (on !== host.classList.contains('over-live')) host.classList.toggle('over-live', on);
  }, {passive: true});
}
/* сердечко из дыма */
function heart(x, y) {
  if (FX.reduce) return;
  const h = document.createElement('i'); h.className = 'heart'; h.style.left = `${x}px`; h.style.top = `${y}px`;
  h.innerHTML = '<svg viewBox="0 0 24 22"><path d="M12,21 C2,13 0,8 2,4.5 C4,1 9,1 12,5.5 C15,1 20,1 22,4.5 C24,8 22,13 12,21Z" fill="#e9effc"/></svg>';
  h.addEventListener('animationend', () => h.remove()); document.body.appendChild(h);
}
document.querySelector('.foot-sky').addEventListener('click', e => pokeLive(e, e.currentTarget));
/* мышонок на снежной границе раздела */
{
  const m = document.createElement('span'); m.className = 'mouse'; m.setAttribute('aria-hidden', 'true');
  m.innerHTML = Art.mouse();
  m.addEventListener('click', () => {
    const r = m.getBoundingClientRect(), x = r.left + r.width / 2; if (m.classList.contains('hid')) return;
    SND.squeak(); whisper(x, r.top - 4, 'пи!'); find('mouse', x, r.top + r.height / 2);
    m.classList.add('hid'); setTimeout(() => m.classList.remove('hid'), 9000);
  });
  $('hits-sec').appendChild(m);
}
/* марка на обложке личных итогов отклеилась: нажатие приклеивает её и гасит штемпелем, дальше она не мешает листать */
$('story').addEventListener('click', e => {
  if (found.includes('stamp')) return;
  const s = $('story').querySelector('.st'); if (!s) return;
  const r = s.getBoundingClientRect(); if (e.clientX < r.left - 6 || e.clientX > r.right + 6 || e.clientY < r.top - 6 || e.clientY > r.bottom + 6) return;
  e.stopPropagation(); e.preventDefault(); if (s.classList.contains('glue')) return;
  s.classList.add('glue'); SND.paper(.02, .14);
  setTimeout(() => { SND.pop(.07); SND.tick(.02); find('stamp', r.left + r.width / 2, r.top + r.height / 2); }, 620);
}, true);
for (const [q, where] of [['#scene', 'intro'], ['#hero-scene', 'hero'], ['#foot-scene', 'foot']]) { // северное сияние за рисунком деревни
  const a = document.createElement('div'); a.className = `aurora a-${where}`; a.setAttribute('aria-hidden', 'true'); a.innerHTML = '<i></i><i></i><i></i>'; document.querySelector(q).before(a);
}
syncFinds();

/* ---------- тайная поляна ----------
   награда за все находки: glade.css, glade-art.js и glade.js грузятся только тогда, когда сюда правда идут */
const allFound = () => found.length === FIND_N;
let gladeOn = false, gladeLoad = null;
const addFile = (tag, o) => new Promise((ok, no) => { const n = Object.assign(document.createElement(tag), o); n.onload = ok; n.onerror = no; document.head.appendChild(n); });
function openGlade(show) {
  if (gladeOn || !(show || allFound())) return; gladeOn = true; // show — пришли по ссылке #kino: показ с начала, находки не нужны и не меняются document.querySelector('.kidrun')?.remove();
  const back = document.activeElement, seen = !show && localStorage.getItem('glade') === '1'; if (!$('story').hidden) closeStory();
  SND.meh(); SND.whoosh(true, 1, .02); document.body.classList.add('story-open'); document.body.style.overflow = 'hidden'; history.pushState({glade: 1}, '', '#glade');
  gladeLoad ||= Promise.all([addFile('link', {rel: 'stylesheet', href: verOf('glade.css')}), addFile('script', {src: verOf('glade-art.js')}).then(() => addFile('script', {src: verOf('glade.js')}))]);
  openGlade.back = back; const fade = document.createElement('div'); fade.className = 'kidfade'; document.body.appendChild(fade);
  gladeLoad.then(() => gladeOn && Glade.open({Y, SND, FX, GIFTS: Scene.GIFTS, POSTMARK, close: () => history.back()}, seen)).then(() => { if (gladeOn && !show) localStorage.setItem('glade', '1'); }).catch(() => { gladeLoad = null; shutGlade(); }).finally(() => setTimeout(() => fade.remove(), 500));
}
function shutGlade() {
  if (!gladeOn) return; gladeOn = false; if (window.Glade) Glade.close(); document.body.classList.remove('story-open'); document.body.style.overflow = ''; openGlade.back?.focus?.({preventScroll: true});
  if (location.hash === '#glade') history.replaceState(null, '', location.pathname);
}
addEventListener('popstate', () => { if (gladeOn && location.hash !== '#glade') shutGlade(); else if (!gladeOn && (location.hash === '#glade' || location.hash === '#kino')) { const show = location.hash === '#kino'; history.replaceState(null, '', location.pathname); openGlade(show); } });
/* коза пробегает по экрану и зовёт за собой; не пошли сразу — она ждёт в подвале у санок */
function callKid(ms) { // всё найдено, а на поляне ещё не были: коза напоминает о себе на заставке и при входе; чужой подарок не перебивает
  setTimeout(() => { if (!allFound() || gladeOn || localStorage.getItem('glade') === '1') return; if ($('story').hidden && !document.querySelector('.zoom')) kidRun(); else callKid(1500); }, ms);
}
function kidRun() {
  if (!allFound() || gladeOn || FX.reduce || document.querySelector('.kidrun')) return;
  const n = document.createElement('button'); n.className = 'kidrun run'; n.setAttribute('aria-label', 'Пойти за козой'); n.innerHTML = `<svg viewBox="-48 -112 108 116" aria-hidden="true">${Art.kidSvg()}</svg>`; document.body.appendChild(n);
  const w = n.offsetWidth, mid = innerWidth * .5 - w / 2, go = (a, b, ms, e) => n.animate([{transform: `translateX(${a}px)`}, {transform: `translateX(${b}px)`}], {duration: ms, easing: e, fill: 'forwards'}); n.onclick = () => openGlade();
  go(-w - 20, mid, 2300, 'cubic-bezier(.3,.5,.6,1)').onfinish = () => {
    n.classList.remove('run'); n.classList.add('call'); const call = () => { if (!n.isConnected) return; const r = n.getBoundingClientRect(); whisper(r.left + r.width / 2, r.top - 2, 'ме-е! за мной!'); SND.meh(); }; call(); setTimeout(call, 3600);
    setTimeout(() => { if (!n.isConnected) return; n.classList.remove('call'); n.classList.add('run'); go(mid, innerWidth + w, 1900, 'ease-in').onfinish = () => n.remove(); }, 7600);
  };
}

drawGifts();
const toShow = location.hash === '#kino', toGlade = toShow || (location.hash === '#glade' && allFound()); if (location.hash === '#glade' || toShow) history.replaceState(null, '', location.pathname);
if (new URLSearchParams(location.hash.slice(1)).get('u') || location.hash === '#main' || toGlade) { intro.hidden = true; enterSite(); }
else { root.classList.add('intro-on'); if (FX.reduce) lightUp(true); }

/* что за пределами экрана, то не анимируется. Разделы тоже: бесконечную анимацию в ещё не показанном разделе
   браузер не отдаёт видеокарте и ради неё просыпается в каждом кадре */
{
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('offscreen', !e.isIntersecting)), {rootMargin: '120px'});
  document.querySelectorAll('.hero, .wall, main > section, .foot-wrap').forEach(el => io.observe(el));
}
/* разделы раскладываются заранее, по одному в свободную минуту (обычно — пока все смотрят на ёлку), чтобы прокрутка не спотыкалась */
{
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, {timeout: 1500}) : f => setTimeout(f, 120), todo = [...document.querySelectorAll('main > section')];
  const warm = () => { const sec = todo.shift(); if (!sec) return; sec.lastElementChild.getBoundingClientRect(); idle(warm); };
  setTimeout(() => idle(warm), 900);
}
/* на телефоне кнопки звука прячутся, пока листаешь вниз, и возвращаются при движении вверх */
{
  const dock = document.querySelector('.dock'); let last = 0;
  addEventListener('scroll', () => {
    if (!PHONE.matches) return;
    const y = scrollY, d = y - last; if (Math.abs(d) < 12) return;
    last = y; dock.classList.toggle('away', d > 0 && y > 160);
  }, {passive: true});
}
/* ---------- 3D-наклон карточек ---------- */
if (!FX.reduce && matchMedia('(hover: hover)').matches) {
  let tilt = null;
  $('cards').addEventListener('pointermove', e => {
    const c = e.target.closest('.card'); if (!c) return;
    const first = !tilt; tilt = {c, cx: e.clientX, cy: e.clientY};
    if (first) requestAnimationFrame(() => {
      const {c, cx, cy} = tilt; tilt = null;
      const r = c.getBoundingClientRect(), x = (cx - r.left) / r.width, y = (cy - r.top) / r.height;
      c.style.setProperty('--rx', `${((.5 - y) * 14).toFixed(1)}deg`); c.style.setProperty('--ry', `${((x - .5) * 16).toFixed(1)}deg`);
      c.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`); c.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
    });
  }, {passive: true});
  $('cards').addEventListener('pointerout', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); } });
}

/* ---------- появление разделов при прокрутке ---------- */
if (!FX.reduce && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('anim');
  const groups = ['main h2', 'main .sub', '.sec-head', '#cards > *', '#board > .row', '#awards > .aw', '#shared-hero', '#sh-filter', '#shared > *', '#ring', '#duels > *', '#fights > *', '#podium > *', '#hl-filter', '#hitlist > *', '#preds > *', '#ystrip', '#mdetail', '#heat'];
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
  for (const sel of groups) document.querySelectorAll(sel).forEach((el, i) => {
    el.classList.add('rv'); el.style.setProperty('--d', `${Math.min(i % 8, 7) * 70}ms`); io.observe(el);
  });
  // страховка: если наблюдатель не сработал (переход по якорю, старый браузер) — показываем то, что уже на экране
  // меряем только разделы на экране: вопрос о размерах скрытого раздела заставил бы браузер разложить его целиком
  let pending = false;
  const sweep = past => {
    pending = false;
    for (const sec of document.querySelectorAll('main > section')) {
      const b = sec.getBoundingClientRect(), above = b.bottom <= 0; if (b.top >= innerHeight || (above && past !== true)) continue;
      for (const el of sec.querySelectorAll('.rv:not(.in)')) { if (!above) { const r = el.getBoundingClientRect(); if (r.top >= innerHeight || (r.bottom <= 0 && past !== true)) continue; } el.classList.add('in'); }
    }
  };
  addEventListener('scroll', () => { if (!pending) { pending = true; setTimeout(sweep, 160); } }, {passive: true});
  setTimeout(sweep, 600);
  setTimeout(sweep, 2500, true);
}

/* ================= истории ================= */
const POSTMARK = `<svg class="st-mark" viewBox="0 0 150 80" aria-hidden="true"><defs><path id="pmT" d="M11,40a29,29 0 0 1 58,0"/><path id="pmB" d="M7.500,40a32.500,32.500 0 0 0 65,0"/></defs><g fill="none" stroke="currentColor" stroke-width="2"><circle cx="40" cy="40" r="37"/><circle cx="40" cy="40" r="23" stroke-width="1.400"/><path d="M74,21q9,-7 18,0t18,0t18,0t18,0M80,34q9,-7 18,0t18,0t18,0t14,-2M80,47q9,-7 18,0t18,0t18,0t14,-2M74,60q9,-7 18,0t18,0t18,0t18,0" stroke-width="2" stroke-linecap="round" opacity=".6"/></g><g fill="currentColor" font-family="Manrope,sans-serif" font-weight="800" text-anchor="middle"><text font-size="9.500" letter-spacing=".6"><textPath href="#pmT" startOffset="50%">ВЕЛИКИЙ</textPath></text><text font-size="9.500" letter-spacing=".6"><textPath href="#pmB" startOffset="50%">УСТЮГ</textPath></text><text x="40" y="39" font-size="13">31.12</text><text x="40" y="51" font-size="11">${Y.year}</text></g></svg>`;
const rankOf = (u, key) => [...Y.users].sort((a, b) => b.s[key] - a.s[key]).indexOf(u) + 1;
const sbars = (rows, max) => `<div class="sbars">${rows.map(([l, v, shown]) => `<div class="sbar"><span>${esc(l)}</span><i style="width:${(v / max * 100).toFixed(1)}%"></i><span class="v">${esc(shown ?? v)}</span></div>`).join('')}</div>`;

/* ---------- личные итоги: оформление ---------- */
const WEEK = ['понедельник','вторник','среда','четверг','пятница','суббота','воскресенье'];
const WEEK2 = ['пн','вт','ср','чт','пт','сб','вс'], WD_IN = ['в понедельник','во вторник','в среду','в четверг','в пятницу','в субботу','в воскресенье'];
const BALLS = [['#e0383a','#7a0f14'],['#f2c14e','#9a6a12'],['#3f7fe0','#122d6b'],['#c9d2e6','#59647e'],['#d2457a','#6a1534'],['#34a06e','#0f4a30']];
const scoresByTitle = (() => {
  const m = {};
  for (const x of Y.users) for (const r of x.titles) if (r.score) (m[r.id] ||= []).push([x.nick, r.score]);
  return m;
})();
const watchers = WATCH;

const drift = () => `<svg class="s-drift" viewBox="0 0 400 44" preserveAspectRatio="none" aria-hidden="true"><path d="M0,16C50,4 92,20 150,12C210,3 250,22 306,11C344,4 376,8 400,14V44H0Z" fill="#c3d0f0"/><path d="M0,26C40,12 70,14 110,22C150,30 180,10 230,14C280,18 300,28 340,20C365,15 385,16 400,20V44H0Z" fill="url(#aDriftS)"/><path d="M0,26C40,12 70,14 110,22C150,30 180,10 230,14C280,18 300,28 340,20C365,15 385,16 400,20" fill="none" stroke="#fff" stroke-width="1.6"/></svg>`;
const pstrip = (ids, cls = '') => `<div class="pstrip ${cls}">${ids.map(id => T(id).p ? `<img decoding="async" src="${esc(T(id).p)}" alt="${esc(T(id).n)}" loading="lazy">` : '').join('')}</div>`;
const ord = n => `${n}-е`;

/* роспись шара: поясок сверху и снизу, середина свободна под число */
function ballDeco(i, x, y, r) {
  const n = v => v.toFixed(1), arc = (q, b) => { const h = Math.sqrt(1 - q * q) * r * .98; return `M${n(x - h)},${n(y + q * r)}Q${n(x)},${n(y + q * r + b * r)} ${n(x + h)},${n(y + q * r)}`; };
  const dots = (q, b, k, f) => Array.from({length: k}, (_, j) => { const t = (j + .5) / k * 2 - 1, h = Math.sqrt(1 - q * q) * r * .86; return f(x + t * h, y + q * r + b * r * .5 * (1 - t * t)); }).join('');
  const gold = `stroke="#ffe7a6" stroke-opacity=".85" stroke-width="${n(r * .055)}" fill="none"`;
  return [
    `<path d="${arc(.42, .2)}${arc(.7, .16)}" ${gold}/><g fill="#fff" opacity=".85">${dots(.56, .19, 6, (a, b) => `<path d="M${n(a)},${n(b - r * .09)}l${n(r * .07)},${n(r * .09)}l${n(-r * .07)},${n(r * .09)}l${n(-r * .07)},${n(-r * .09)}z"/>`)}</g>`,
    `<path d="${arc(.44, .2)}" ${gold}/><g fill="#fff" opacity=".85">${dots(.58, .18, 7, (a, b) => `<circle cx="${n(a)}" cy="${n(b)}" r="${n(r * .05)}"/>`)}</g>`,
    `<g stroke="#fff" stroke-opacity=".8" stroke-width="${n(r * .045)}" stroke-linecap="round">${dots(.6, .18, 4, (a, b) => [0, 60, 120].map(d => { const c = Math.cos(d * Math.PI / 180) * r * .1, s = Math.sin(d * Math.PI / 180) * r * .1; return `<path d="M${n(a - c)},${n(b - s)}L${n(a + c)},${n(b + s)}"/>`; }).join(''))}</g><path d="${arc(.4, .2)}" ${gold}/>`,
  ][i % 3];
}
/* ёлочные шары на еловой ветке — жанры */
function ornaments(rows) {
  const max = rows[0][1], n = rows.length, w = 400, step = (w - 40) / n;
  const branch = Art.branch([[-14, 30], [60, 38], [130, 20], [205, 25], [285, 36], [350, 19], [416, 30]], 19, 91);
  const balls = rows.map(([name, v], i) => {
    const x = 20 + step * (i + .5), len = i % 2 ? 210 : 92, r = 20 + Math.sqrt(v / max) * 26, y = len + r;
    const [c1, c2] = BALLS[i % BALLS.length];
    return `<g class="orn" style="--j:${i};transform-origin:${x.toFixed(1)}px 26px">
      <line x1="${x.toFixed(1)}" y1="30" x2="${x.toFixed(1)}" y2="${len - 12}" stroke="#f2c14e" stroke-width="1.4" opacity=".8"/>
      <circle cx="${x.toFixed(1)}" cy="${len - 10}" r="3.4" fill="none" stroke="#e9bd58" stroke-width="1.8"/><path d="M${(x - 7).toFixed(1)},${len + 2}v-7q7,-3 14,0v7z" fill="url(#sobc)"/><path d="M${(x - 3.5).toFixed(1)},${len - 5.6}v6M${x.toFixed(1)},${len - 6}v6M${(x + 3.5).toFixed(1)},${len - 5.6}v6" stroke="#8a5f17" stroke-opacity=".5" stroke-width=".8"/>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#sob${i})"/>${ballDeco(i, x, y, r)}
      <path d="M${(x + r * .3).toFixed(1)},${(y + r * .8).toFixed(1)}A${(r * .86).toFixed(1)},${(r * .86).toFixed(1)} 0 0 0 ${(x + r * .84).toFixed(1)},${(y + r * .16).toFixed(1)}" stroke="#fff" stroke-opacity=".38" stroke-width="${(r * .08).toFixed(1)}" fill="none" stroke-linecap="round"/>
      <ellipse cx="${(x - r * .38).toFixed(1)}" cy="${(y - r * .52).toFixed(1)}" rx="${(r * .26).toFixed(1)}" ry="${(r * .13).toFixed(1)}" fill="#fff" opacity=".75" transform="rotate(-34 ${(x - r * .38).toFixed(1)} ${(y - r * .52).toFixed(1)})"/><circle cx="${(x - r * .68).toFixed(1)}" cy="${(y - r * .2).toFixed(1)}" r="${(r * .06).toFixed(1)}" fill="#fff" opacity=".7"/>
      <text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" class="orn-v">${v}</text>
      <text x="${x.toFixed(1)}" y="${(y + r + 18).toFixed(1)}" text-anchor="middle" class="orn-n">${esc(name)}</text></g>`;
  }).join('');
  const defs = BALLS.map(([a, b], i) => `<radialGradient id="sob${i}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".18" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join('');
  return `<svg class="ornaments" viewBox="0 0 400 380" aria-hidden="false" role="img"><defs>${defs}<linearGradient id="sobc"><stop offset="0" stop-color="#b9862a"/><stop offset=".45" stop-color="#ffe9ac"/><stop offset="1" stop-color="#9a6a1c"/></linearGradient></defs>${branch}${balls}</svg>`;
}

/* рисунок на открытке: снегири на заснеженной ветке */
const postArt = i => `<svg viewBox="0 0 320 150" aria-hidden="true">${Art.branch([[-6, 96], [60, 88], [130, 98], [200, 90], [270, 100], [326, 88]], 20, 7 + i * 13)}
  <path d="M74,92V108M246,96V112" stroke="#c9a24a" stroke-width="1.2"/>${[[74, 124, i], [246, 128, i + 2]].map(([x, y, b]) => `<path d="M${x - 5},${y - 13}h10v-5q-5,-2 -10,0z" fill="#d9ac4a"/><circle cx="${x}" cy="${y}" r="15" fill="url(#pcb${b % BALLS.length})"/>${ballDeco(b, x, y - 3, 15)}<ellipse cx="${x - 5.4}" cy="${y - 7}" rx="4" ry="2.2" fill="#fff" opacity=".75" transform="rotate(-34 ${x - 5.4} ${y - 7})"/>`).join('')}
  <defs>${BALLS.map(([a, b], k) => `<radialGradient id="pcb${k}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".2" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join('')}</defs>
  ${Art.bird(122, 91, .82, 1, 0)}${Art.bird(210, 84, .82, -1, 2.6)}</svg>`;

/* циферблат суток — когда отмечаются серии */
function dial(hod) {
  const mx = Math.max(...hod) || 1, C = 150, r0 = 58, L = 72, ph = hod.indexOf(mx);
  const bars = hod.map((v, h) => {
    const a = (h * 15 - 90 + 7.5) * Math.PI / 180, l = 4 + v / mx * L;
    const p = (r) => [(C + Math.cos(a) * r).toFixed(1), (C + Math.sin(a) * r).toFixed(1)];
    const [x1, y1] = p(r0), [x2, y2] = p(r0 + l);
    return `<line class="${h === ph ? 'top' : ''}" style="--j:${h}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join('');
  const lab = [0, 6, 12, 18].map(h => { const a = (h * 15 - 90) * Math.PI / 180; return `<text x="${(C + Math.cos(a) * 146).toFixed(1)}" y="${(C + Math.sin(a) * 146 + 4).toFixed(1)}" text-anchor="middle">${String(h).padStart(2, '0')}:00</text>`; }).join('');
  const night = (() => { const a0 = -90 * Math.PI / 180, a1 = (5 * 15 - 90) * Math.PI / 180, R = 134;
    return `<path d="M${C},${C} L${C + Math.cos(a0) * R},${C + Math.sin(a0) * R} A${R},${R} 0 0 1 ${(C + Math.cos(a1) * R).toFixed(1)},${(C + Math.sin(a1) * R).toFixed(1)} Z" class="dial-night"/>`; })();
  const isNight = ph < 6 || ph >= 20, Y0 = C - 15, icon = isNight
    ? `<path d="M${C + 5},${Y0 - 19}a19,19 0 1 0 14,29a16,16 0 1 1 -14,-29z" fill="url(#dlm)"/><path d="M${C + 17},${Y0 - 14}l1.9,4.3 4.3,1.9 -4.3,1.9 -1.9,4.3 -1.9,-4.3 -4.3,-1.9 4.3,-1.9z" fill="#e0952a"/><circle cx="${C + 24}" cy="${Y0 + 3}" r="1.7" fill="#e0952a"/>`
    : `<circle cx="${C}" cy="${Y0}" r="11.5" fill="url(#dls)"/>${Array.from({length: 12}, (_, k) => { const a = k * Math.PI / 6, w = .13, q = k % 2 ? 19 : 22; return `<path d="M${(C + Math.cos(a - w) * 14.4).toFixed(1)},${(Y0 + Math.sin(a - w) * 14.4).toFixed(1)}L${(C + Math.cos(a) * q).toFixed(1)},${(Y0 + Math.sin(a) * q).toFixed(1)}L${(C + Math.cos(a + w) * 14.4).toFixed(1)},${(Y0 + Math.sin(a + w) * 14.4).toFixed(1)}Z" fill="#ec8b1c"/>`; }).join('')}<path d="M${C - 5},${Y0 - 1}q1.4,-2 2.8,0M${C + 2.2},${Y0 - 1}q1.4,-2 2.8,0M${C - 3.6},${Y0 + 3.4}q3.6,3.4 7.2,0" stroke="#8a3f0c" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  return `<svg class="dial" viewBox="-28 -12 356 324" aria-hidden="true"><defs><radialGradient id="dls" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe38a"/><stop offset="1" stop-color="#f08c18"/></radialGradient><linearGradient id="dlm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b5fa8"/><stop offset="1" stop-color="#1d2858"/></linearGradient></defs>${night}<circle cx="${C}" cy="${C}" r="${r0 - 6}" class="dial-face"/>${icon}
    <text x="${C}" y="${C + 31}" text-anchor="middle" class="dial-t">${ph}:00</text>${bars}${lab}</svg>`;
}

/* гирлянда-прищепки с постерами */
const clothesline = items => `<div class="line"><svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M-5,8 Q200,62 405,8" stroke="#f2c14e" stroke-width="2" fill="none"/></svg>
  ${items.map(([id, cap, sub], i) => `<figure class="pola" style="--j:${i};--r:${[-3, 2, -2, 3][i % 4]}deg"><i class="pin"></i>${poster(id, '')}<figcaption><b>${esc(cap)}</b>${esc(T(id).n)}${sub ? `<small>${esc(sub)}</small>` : ''}</figcaption></figure>`).join('')}</div>`;


/* три рекомендации из анонсов следующего года: продолжения того, что человек смотрит, и новинки в его жанрах */
const KIND_RU = {tv: 'сериал', movie: 'фильм', ona: 'ONA', ova: 'OVA'};
const upUsed = new Map();
function recsFor(u) {
  const s = u.s, share = Object.fromEntries(s.genres.map(([g, v]) => [g, v / Math.max(1, s.titles)]));
  const cands = [];
  for (const t of Y.up || []) {
    if (!t.p) continue;
    const c = t.cont[u.nick];
    if (t.pre && !c) continue; // продолжение того, что человек не начинал, — мимо
    const h = Math.log10(Math.max(10, t.hype));
    const gm = Math.min(1, t.g.reduce((a, g) => a + (share[g] || 0), 0) / 1.2);
    const topG = t.g.filter(g => share[g]).sort((a, b) => share[b] - share[a])[0];
    let sc, why, type;
    if (c && c[1]) { type = 'cont'; sc = 6 + h * .8 + gm; why = 'Продолжение: прошлая часть уже в твоём списке'; }
    else if (c) { type = 'fr'; sc = 2.5 + h * .5 + gm * 1.5; why = `Продолжение «${c[0]}» — есть время догнать прошлые части`; }
    else {
      type = 'new'; sc = gm * 4 + h * .8;
      why = topG && share[topG] >= .12 ? `Новинка в твоём жанре — ${topG.toLowerCase()}` : 'Одна из самых ожидаемых премьер года';
    }
    sc -= (upUsed.get(t) || 0) * (type === 'new' ? 1.6 : .7); // разнообразие между друзьями
    cands.push({t, sc, why, type, gm});
  }
  cands.sort((a, b) => b.sc - a.sc);
  const out = [], fr = new Set();
  const take = c => { if (!c || out.includes(c) || (c.t.fr && fr.has(c.t.fr))) return false; out.push(c); if (c.t.fr) fr.add(c.t.fr); return true; };
  // до двух продолжений и хотя бы одна новинка — чтобы список не был только из сиквелов
  for (const c of cands.filter(c => c.type !== 'new')) { if (out.length >= 2) break; take(c); }
  for (const c of cands.filter(c => c.type === 'new')) { if (out.length >= 3) break; take(c); }
  for (const c of cands) { if (out.length >= 3) break; take(c); }
  return out.sort((a, b) => ({cont: 0, fr: 1, new: 2})[a.type] - ({cont: 0, fr: 1, new: 2})[b.type]);
}
const RECS = Object.fromEntries(Y.users.map(u => { const r = recsFor(u); r.forEach(x => upUsed.set(x.t, (upUsed.get(x.t) || 0) + 1)); return [u.nick, r]; }));
// кто из друзей ждёт того же: продолжение в списке или тот же тайтл в рекомендациях
const waitsToo = (t, me) => Y.users.map(x => x.nick).filter(n => n !== me && ((t.cont[n] && t.cont[n][1]) || (RECS[n] || []).some(r => r.t === t)));
const kT = n => n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.', ',')} тыс.` : String(n);

function slidesFor(u) {
  const s = u.s, out = [], idx = Y.users.indexOf(u);
  const add = (bg, html, party) => out.push({bg, html, party});
  const B = h => `<!--b-->${h}<!--/b-->`; // правая половина широкого слайда
  const others = Y.users.filter(x => x !== u);

  /* 1. обложка: подарок открывается */
  add('red cover', `<span class="st"><span class="s-seal">Почта Деда Мороза<small>${Y.year}</small></span><i class="st-curl"></i>${POSTMARK}</span>
    <p class="script s-hello">Лично в руки</p>
    <p class="huge shiny" style="font-size:clamp(64px,22vw,112px);letter-spacing:-.02em;padding-right:.08em">${Y.year}</p>
    <div class="s-who"><img decoding="async" class="s-ava" src="${esc(u.avatar)}" alt=""><div><p class="k">Аниме-итоги</p><h3 style="overflow-wrap:anywhere">${esc(u.nick)}</h3></div></div>
    ${B(`<div class="fill s-giftbox"><span class="s-rays"></span>${Scene.gift(idx)}</div>`)}
    <p class="muted s-hint">Тапай справа, чтобы листать →</p>${drift()}`, true);

  /* 2. время и сравнение с друзьями */
  const hrs = s.hours, eq = [
    [Math.round(hrs * 60 / 184), '«Иронии судьбы»', 'подряд, от бани до финала'],
    hrs / 146 >= .85 ? [Math.round(hrs / 146), plural(Math.round(hrs / 146), ['поездка','поездки','поездок']), 'Москва — Владивосток на поезде'] : [Math.round(hrs / 146 * 9288), 'км', 'по Транссибу: от Москвы и дальше, сколько хватит серий'],
    [Math.round(hrs / 40), plural(Math.round(hrs / 40), ['рабочая неделя','рабочие недели','рабочих недель']), 'по 40 часов, без начальника'],
  ];
  const hmax = byHours[0].s.hours;
  add('night stars', `<p class="k">Время</p><div class="s-row"><p class="huge" style="color:var(--gold)" data-n="${hrs}">${nf(hrs)}</p>
    <p class="s-unit"><b>${plural(Math.round(hrs), W.час)}</b>${nf(s.episodes)} ${plural(s.episodes, W.серия)}</p></div>
    <div class="eq">${eq.map(([n, a, b]) => `<div><b data-n="${n}">${nf(n)}</b><span><em>${a}</em> ${b}</span></div>`).join('')}</div>
    ${B(`<div class="fill race big">${byHours.map(x => `<div class="${x === u ? 'me' : ''}"><img decoding="async" src="${esc(x.avatar)}" alt=""><span>${esc(x.nick)}</span><i style="--w:${(x.s.hours / hmax * 100).toFixed(1)}%"></i><b>${nf(x.s.hours)}</b></div>`).join('')}</div>`)}
    <p class="muted">${rankOf(u, 'hours') === Y.users.length ? 'Меньше всех в компании: у тебя ещё остаётся время на всё остальное.' : `${ord(rankOf(u, 'hours'))} место в компании по времени из ${Y.users.length}.`}</p>${drift()}`);

  /* 3. тайтлы */
  const seen = [...u.titles].filter(r => !r.drop).sort((a, b) => b.score - a.score || b.eps - a.eps);
  const inProg = u.titles.filter(r => !r.done && !r.drop).length;
  add('paper', `<p class="k">Тайтлы</p><div class="s-row"><p class="huge" style="color:var(--red)" data-n="${s.titles}">${s.titles}</p>
    <p class="s-unit"><b>${plural(s.titles, W.тайтл)}</b>за ${Y.year} год${s.manga ? ` + ${s.manga} манги` : ''}</p></div>
    <div class="tags"><span class="t-ok">✓ ${s.completed} досмотрено</span>${inProg ? `<span class="t-go">▶ ${inProg} в процессе</span>` : ''}${s.dropped ? `<span class="t-no">✕ ${s.dropped} брошено</span>` : ''}</div>
    ${B(`<div class="fill"><div class="mosaic">${seen.slice(0, 36).map(r => T(r.id).p ? `<img decoding="async" src="${esc(T(r.id).p)}" alt="" loading="lazy">` : '').join('')}</div></div>`)}`);

  /* 4. год в кадрах: первый, самый длинный, последний */
  const byAt = [...u.titles].filter(r => r.at).sort((a, b) => a.at.localeCompare(b.at));
  if (byAt.length >= 3) {
    const first = byAt[0], last = byAt[byAt.length - 1];
    const long = [...u.titles].filter(r => r.id !== first.id && r.id !== last.id).sort((a, b) => b.eps - a.eps)[0];
    add('night stars', `<p class="k">Год в кадрах</p><h3>${first.at.slice(5, 7) === last.at.slice(5, 7) ? 'Год в кадрах' : `От ${fmtDate(first.at).split(' ')[1]} до ${fmtDate(last.at).split(' ')[1]}`}</h3>
      ${B(clothesline([[first.id, 'Первый', fmtDate(first.at)], [long.id, 'Самый длинный', `${long.eps} ${plural(long.eps, W.серия)} за год`], [last.id, 'Последний', fmtDate(last.at)]]))}
      <p class="k">Лучшее каждого месяца</p>
      <div class="fill"><div class="months12">${MON3.map((m, k) => { const b = u.titles.filter(r => r.at && +r.at.slice(5, 7) === k + 1).sort((a, b) => b.score - a.score || b.eps - a.eps)[0];
        return `<div style="--j:${k}">${b && T(b.id).p ? `<img decoding="async" src="${esc(T(b.id).p)}" alt="${esc(T(b.id).n)}" loading="lazy">` : '<span>—</span>'}<small>${m}</small></div>`; }).join('')}</div></div>${drift()}`);
  }

  /* 5. жанры — ёлочные шары */
  if (s.genres.length) {
    const g = s.genres.slice(0, 6), share = Math.round(g[0][1] / s.titles * 100);
    const tot = {}; for (const x of others) for (const [n, v] of x.s.genres) tot[n] = (tot[n] || 0) + v / x.s.titles;
    const rare = g.slice(1).map(([n, v]) => [n, v / s.titles - (tot[n] || 0) / others.length]).sort((a, b) => b[1] - a[1])[0];
    add('green', `<p class="k">Жанры</p><h3>Твой жанр — ${esc(g[0][0].toLowerCase())}</h3>
      <p>${share}% тайтлов за год. Каждый шар — жанр, чем больше шар, тем чаще.</p>
      ${B(`<div class="fill s-orn">${ornaments(g)}</div>`)}
      ${rare && rare[1] > .05 ? `<p class="s-note">А ещё: <b>${esc(rare[0][0].toLowerCase() + rare[0].slice(1))}</b> у тебя встречается заметно чаще, чем у остальных.</p>` : ''}${drift()}`);
  }

  /* 6. месяцы */
  const mx = Math.max(...s.months), X = u.x || {}, batch = X.live < .3;
  if (mx > 0 && !batch) {
    const pm = s.months.indexOf(mx), act = s.months.map((v, m) => [v, m]).filter(x => x[0] > 0);
    const low = act.sort((a, b) => a[0] - b[0])[0];
    const inPm = u.titles.filter(r => r.at && +r.at.slice(5, 7) === pm + 1).sort((a, b) => b.score - a.score || b.eps - a.eps).slice(0, 5).map(r => r.id);
    add('red', `<p class="k">Месяцы</p><h3>Пик года — ${MONTHS[pm]}</h3><p>${nf(mx)} ${plural(mx, W.серия)} за месяц${low && low[1] !== pm ? `, а спокойнее всего был ${MONTHS[low[1]]}` : ''}.</p>
      ${B(`<div class="fill"><div class="cols lamps">${s.months.map((v, m) => `<div class="${m === pm ? 'top' : ''}">${m === pm ? `<em>${nf(v)}</em>` : ''}<i style="height:${(v / mx * 78).toFixed(1)}%"></i>${MON3[m]}</div>`).join('')}</div></div>`)}
      ${inPm.length ? `<p class="k" style="opacity:.9">Что смотрелось в ${MONTHS[pm].replace(/ь$/, 'е').replace(/й$/, 'е').replace(/т$/, 'те')}</p>${pstrip(inPm)}` : ''}${drift()}`);
  }

  /* 7. календарь и дни недели. Дни известны только по сериям, отмеченным по одной,
     поэтому сетка идёт от первого такого месяца до последнего, а не за весь год */
  const wd = s.weekdays, wm = Math.max(...wd), pw = wd.indexOf(wm), wsum = wd.reduce((x, y) => x + y, 0);
  const wkBars = () => B(`<div class="fill wk" style="color:var(--gold);min-height:90px"><div class="cols">${wd.map((v, k) => `<div class="${k === pw ? 'top' : ''}"><i style="height:${(v / wm * 70).toFixed(1)}%"></i>${WEEK2[k]}</div>`).join('')}</div></div>`);
  if (s.activeDays >= 5 && !batch) {
    const dk = Object.keys(u.days).sort(), dmax = Math.max(...Object.values(u.days));
    const m0 = +dk[0].slice(5, 7) - 1, m1 = +dk[dk.length - 1].slice(5, 7) - 1;
    const start = new Date(Y.year, m0, 1), end = new Date(Y.year, m1 + 1, 0), mon = new Date(start);
    mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
    let cells = '', weeks = 0;
    for (const w = new Date(mon); w <= end; w.setDate(w.getDate() + 7), weeks++) {
      let lab = '', col = '';
      for (let i = 0; i < 7; i++) {
        const d = new Date(w); d.setDate(d.getDate() + i);
        if (d < start || d > end) { col += '<i style="visibility:hidden"></i>'; continue; }
        if (d.getDate() === 1) lab = MON3[d.getMonth()];
        const v = u.days[`${Y.year}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`] || 0;
        col += `<i${v ? ` style="background:color-mix(in srgb,var(--gold) ${Math.round(30 + v / dmax * 70)}%,transparent)"` : ''}></i>`;
      }
      cells += `<b>${lab}</b>${col}`;
    }
    const late = m0 > 0 || +dk[0].slice(8) > 15;
    add('night stars', `<p class="k">Календарь</p><div class="s-row"><p class="huge" style="color:var(--gold)" data-n="${s.activeDays}">${s.activeDays}</p>
      <p class="s-unit"><b>${plural(s.activeDays, W.день)}</b>с отмеченными сериями</p></div>
      ${B(`<div class="year2" style="--wk:${weeks}">${cells}</div>`)}
      ${late ? `<p class="muted s-since">По дням видно с ${fmtDate(dk[0])}: до этого серии отмечались пачками.</p>` : ''}
      <div class="grid2"><div><b>${s.streak} ${plural(s.streak, W.день)}</b>подряд — лучшая серия</div>${s.busiest ? `<div><b>${s.busiest.episodes} ${plural(s.busiest.episodes, W.серия)}</b>за ${fmtDate(s.busiest.date)}, личный рекорд</div>` : ''}</div>
      ${wm ? `<p>Любимый день — <b style="color:var(--gold)">${WEEK[pw]}</b></p>${wkBars()}` : '<div class="fill"></div>'}${drift()}`);
  }

  /* 8. режим — циферблат */
  const hod = s.hoursOfDay, hsum = hod.reduce((a, b) => a + b, 0);
  if (hsum >= 20) {
    const part = [[0, 5, 'ночная сова', 'Аниме лучше всего заходит, когда все спят'], [5, 12, 'жаворонок', 'Серия-другая с утра — и день задался. Часы тут московские: если у тебя другие, считай себя совой под прикрытием'], [12, 18, 'дневной зритель', hod.indexOf(Math.max(...hod)) >= 16 ? 'Дела сделаны — можно и серию. Вечера ты не дожидаешься' : 'Аниме посреди дня, пока никто не видит'], [18, 24, 'вечерний зритель', hod.indexOf(Math.max(...hod)) >= 22 ? '«Ещё одну — и спать». Самая популярная неправда года' : hod.indexOf(Math.max(...hod)) >= 20 ? 'Классика: ужин, плед, следующая серия' : 'С работы — сразу к сериям: ужин подождёт']]
      .map(([a, b, n, t]) => [hod.slice(a, b).reduce((x, y) => x + y, 0), n, t]).sort((a, b) => b[0] - a[0])[0];
    const owl = Y.users.filter(x => x.s.hoursOfDay.reduce((a, b) => a + b, 0) >= 20 && !(x.x && x.x.live < .3)).sort((a, b) => b.s.nightShare - a.s.nightShare);
    add('gold', batch ? `<p class="k">Режим</p><h3>Список ведёшь пачками</h3><p>Год внесён за ${X.markDays} ${plural(X.markDays, W.день)}, чаще всего ${WD_IN[X.markWd]}. Циферблат показывает, в какие часы ты садишься за список.</p>` : `<p class="k">Режим</p><h3>Ты — ${part[1]}</h3><p>${part[2]}.</p>
      ${B(`<div class="fill" style="display:grid;place-items:center">${dial(hod)}</div>`)}
      <div class="grid2"><div><b>${Math.round(s.nightShare * 100)}%</b>серий ${batch ? 'отмечено' : '—'} с полуночи до пяти утра</div>${s.nightShare >= .05 ? `<div><b>${ord(owl.indexOf(u) + 1)}</b>место среди полуночников компании</div>` : `<div><b>${hod.indexOf(Math.max(...hod))}:00</b>самый частый час для новой серии</div>`}</div>`);
  }

  /* 9. лучшее за год */
  const top = s.top.filter(id => ((u.titles.find(r => r.id === id) || {}).score || 0) >= 7);
  if (top.length) {
    const [a, ...rest] = top, ra = u.titles.find(r => r.id === a), ta = T(a);
    add('paper even', `<p class="k">Лучшее за год</p>
      <div class="first-pick">${poster(a, '')}<div><span class="score-stamp">${ra.score}<small>из 10</small></span><h3 class="${ta.n.length > 44 ? 'long' : ''}" style="font-size:24px">${esc(ta.n)}</h3>
      <p class="muted" style="font-size:13px">${[ta.y, KINDS[ta.k] || '', (ta.g || []).slice(0, 2).join(', ')].filter(Boolean).join(' · ')}</p></div></div>
      ${ta.d ? `<p class="muted" style="font-size:14px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(ta.d)}</p>` : ''}
      ${B(`<ol class="toplist">${rest.map((id, i) => `<li><em>${i + 2}</em>${poster(id, '')}<span>${esc(T(id).n)}</span><b>${u.titles.find(r => r.id === id).score}</b></li>`).join('')}</ol>`)}`);
  }

  /* 10. оценки и «ты против всех» */
  const rated = Y.users.filter(x => x.x && x.x.biasN >= 15).sort((a, b) => a.x.bias - b.x.bias); // кто смотрит одни хиты, тот ещё не добряк: сравниваем с оценками Шикимори
  if (s.scored >= 10) {
    const r = rated.indexOf(u), dist = Array.from({length: 10}, (_, k) => s.dist[k + 1] || 0), dm = Math.max(...dist);
    const verdict = r < 0 ? 'Оценки ставишь редко, но метко' : Math.abs(u.x.bias) < .15 ? 'Оцениваешь как большинство зрителей' : r === 0 ? 'Самый строгий критик компании' : r === rated.length - 1 ? 'Самая добрая душа компании' : r < rated.length / 2 ? 'Скорее строгий критик' : 'Скорее щедрый на баллы';
    const vs = u.titles.filter(t => t.score).map(t => { const o = (scoresByTitle[t.id] || []).filter(([n]) => n !== u.nick); return o.length >= 2 ? [t.id, t.score, o.reduce((a, b) => a + b[1], 0) / o.length] : null; }).filter(Boolean).map(([id, m, o]) => [id, m, o, m - o]);
    const hi = [...vs].sort((a, b) => b[3] - a[3])[0], lo = [...vs].sort((a, b) => a[3] - b[3])[0];
    const vcard = (x, cap) => `<div class="vs">${poster(x[0], '')}<div><small>${cap}</small><b>${esc(T(x[0]).n)}</b><span>ты: <em>${x[1]}</em> · остальные: ${x[2].toFixed(1).replace('.', ',')}</span></div></div>`;
    add('night stars', `<p class="k">Оценки</p><div class="s-row"><p class="huge" style="color:var(--gold)" data-n="${s.avg}" data-dec="2">${s.avg.toFixed(2).replace('.', ',')}</p>
      <p class="s-unit"><b>средний балл</b>${s.scored} ${plural(s.scored, ['оценка','оценки','оценок'])}, чаще всего ${dist.indexOf(dm) + 1}</p></div><h3 style="font-size:26px">${verdict}</h3>
      ${B(`<div class="fill" style="color:var(--red);min-height:110px"><div class="cols">${dist.map((v, k) => `<div class="${v === dm ? 'top' : ''}"><i style="height:${(v / dm * 80).toFixed(1)}%"></i>${k + 1}</div>`).join('')}</div></div>`)}
      ${hi && hi[3] >= 1 ? vcard(hi, hi[1] >= 7 ? 'Защищаешь в одиночку' : 'Ругаешь мягче остальных') : ''}${lo && lo[3] <= -1 ? vcard(lo, lo[1] <= 5 ? 'Разносишь против всех' : 'Хвалишь сдержаннее остальных') : ''}${drift()}`);
  } else {
    add('night stars', `<p class="k">Оценки</p><p class="huge" style="color:var(--gold)">${s.scored}</p><h3>${plural(s.scored, ['оценка','оценки','оценок'])} за весь год</h3>
      <p>Смотреть — да, оценивать — нет. Загадочная натура: никто не знает, что тебе на самом деле понравилось.</p>
      ${B(`<div class="fill mystery">${pstrip(seen.slice(0, 6).map(r => r.id), 'q')}</div>`)}<p class="muted">Может, в ${Y.year + 1} году поставишь хоть пару звёздочек?</p>${drift()}`);
  }

  /* 10½. почерк года: то, что видно только в истории отметок и в сравнении с оценками Шикимори */
  if (u.x) {
    const x = u.x, F = [], pct = v => Math.round(v * 100), sg = v => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(2).replace('.', ','), tn = id => `«${esc(T(id).n)}»`, pics = [];
    const fact = (w, name, big, text) => F.push({w, name, big, text});
    if (x.live < .3) fact(8, 'Годовой отчёт', x.markDays, `${plural(x.markDays, W.день)}, за ${x.markDays === 1 ? 'который' : 'которые'} внесён весь год. Список ты ведёшь пачками, чаще всего ${WD_IN[x.markWd]}${x.markTop && x.markTop[1] >= 5 ? `; рекорд — ${x.markTop[1]} ${plural(x.markTop[1], W.тайтл)} за один вечер` : ''}`);
    if (x.big && x.big[2] >= .25) { fact(10, 'Год одного тайтла', pct(x.big[2]) + '%', `года — ${tn(x.big[0])}: ${nf(x.big[1])} ${plural(x.big[1], W.серия)} из ${nf(s.episodes)}`); pics.push([x.big[0], 'Главный тайтл', `${nf(x.big[1])} ${plural(x.big[1], W.серия)}`]); }
    if (x.crowd >= 8) fact(7, 'Только проверенное', String(x.crowd).replace('.', ','), `средний рейтинг того, что ты смотришь${x.seq / s.titles >= .6 ? `; ${x.seq} из ${s.titles} — продолжения любимого` : ''}. Мимо хитов не проходишь`);
    else if (x.seq / s.titles >= .6) fact(5, 'Верность своим историям', `${x.seq} из ${s.titles}`, 'тайтлов — продолжения того, что ты уже любишь');
    if (x.fresh >= .75) fact(7, 'Сезонник', pct(x.fresh) + '%', `тайтлов — премьеры ${Y.year} года. Смотришь, пока выходит`);
    else if (x.fresh !== null && x.fresh <= .3) fact(7, 'Не гонишься за новинками', pct(1 - x.fresh) + '%', `тайтлов вышли до ${Y.year} года. Сезон подождёт`);
    if (x.oldest && x.oldest[1] <= 2010) { fact(4, 'Привет из прошлого', x.oldest[1], `год самого старого тайтла — ${tn(x.oldest[0])}`); pics.push([x.oldest[0], 'Самый старый', String(x.oldest[1])]); }
    if (x.biasN >= 15) {
      if (Math.abs(x.bias) >= .4) fact(6, x.bias < 0 ? 'Строже толпы' : 'Щедрее толпы', sg(x.bias), `балла к оценкам зрителей Шикимори по ${x.biasN} ${plural(x.biasN, ['тайтлу', 'тайтлам', 'тайтлам'])}`);
      else if (Math.abs(x.bias) >= .15) fact(3, x.bias < 0 ? 'Чуть строже толпы' : 'Чуть щедрее толпы', sg(x.bias), `балла к оценкам зрителей Шикимори по ${x.biasN} ${plural(x.biasN, ['тайтлу', 'тайтлам', 'тайтлам'])}`);
      else fact(5, 'Глас народа', sg(x.bias), 'балла к оценкам зрителей Шикимори: ставишь почти ровно как все');
      const gap = [x.dn, x.up].filter(Boolean).sort((a, b) => Math.abs(b[1] - b[2]) - Math.abs(a[1] - a[2]))[0];
      if (gap && !pics.some(q => q[0] === gap[0])) pics.push([gap[0], gap[1] < gap[2] ? 'Спор с толпой' : 'Выше толпы', `ты ${gap[1]} · сайт ${String(gap[2]).replace('.', ',')}`]);
    }
    if (x.resc >= 5) fact(6, 'Вечный редактор оценок', x.resc, `${plural(x.resc, ['тайтл', 'тайтла', 'тайтлов'])} с изменённой оценкой${x.rescTop && x.rescTop[1].length >= 3 ? `. Рекорд сомнений — ${tn(x.rescTop[0])}: ${x.rescTop[1].join(' → ')}` : ''}`);
    if (x.dropN >= 5 && x.dropEp) fact(6, `Правило ${Math.round(x.dropEp)}-й серии`, `${Math.round(x.dropEp)}-я`, `серия, на которой ты обычно бросаешь. ${s.dropped} ${plural(s.dropped, W.тайтл)} не прошли отбор`);
    if (!s.dropped && s.completed >= 20 && x.live >= .3) fact(6, 'Ни шагу назад', '0', `брошенных при ${s.completed} досмотренных. Начал — значит досмотришь`);
    if (x.first >= 5) fact(5, 'Первооткрыватель', x.first, `общих ${plural(x.first, W.тайтл)} из ${x.firstOf} ты досмотрел раньше всех в компании`);
    if (s.allTimeRates >= 1000 && Y.users.every(o => o.s.allTimeRates <= s.allTimeRates)) fact(9, 'Самая большая библиотека', nf(s.allTimeRates), 'тайтлов в твоём списке за все годы — больше, чем у кого-либо в компании');
    F.sort((a, b) => b.w - a.w);
    if (F.length >= 2) add('green', `<p class="k">Почерк года</p><h3>${esc(F[0].name)}</h3><p>То, что видно только в истории твоих отметок.</p>
      <div class="grid2 hand">${F.slice(0, 4).map(f => `<div><b>${f.big}</b>${f.text}</div>`).join('')}</div>
      ${B(pics.length ? clothesline(pics.slice(0, 3)) : `<div class="fill s-orn">${ornaments(s.genres.slice(0, 6))}</div>`)}${drift()}`);
  }

  /* 11. только у тебя */
  const solo = u.titles.filter(r => !r.drop && watchers[r.id] && watchers[r.id].size === 1).sort((a, b) => b.score - a.score || (T(b.id).sc || 0) - (T(a.id).sc || 0));
  if (solo.length >= 2) {
    const rec = solo.filter(r => r.score >= 7).slice(0, 3), shown = rec.length ? rec : solo.slice(0, 3), restSolo = solo.filter(r => !shown.includes(r));
    add('paper', `<p class="k">Только у тебя</p><div class="s-row"><p class="huge" style="color:var(--pine)" data-n="${solo.length}">${solo.length}</p>
      <p class="s-unit"><b>${plural(solo.length, W.тайтл)}</b>которые больше никто из компании не видел</p></div>
      <p>${rec.length ? 'Твоя личная коллекция. Есть что посоветовать друзьям:' : solo[0].score ? 'Твоя личная коллекция: проверено тобой, чтобы остальным не пришлось.' : 'Твоя личная коллекция. Оценок нет — придётся рассказывать словами.'}</p>
      ${B(`<div class="fill s-solo">${clothesline(shown.map(r => [r.id, r.score >= 7 ? `★ ${r.score} · советую` : r.score ? `★ ${r.score}` : 'Без оценки', T(r.id).y ? String(T(r.id).y) : '']))}
      ${restSolo.length ? `<p class="k">И ещё</p>${pstrip(restSolo.slice(0, 6).map(r => r.id), 'solo')}` : ''}</div>`)}`);
  }

  /* 12. студии и форматы */
  if (s.studios.length) {
    const kinds = s.kinds.filter(k => k[0]), st0 = s.studios[0][0];
    const stIds = u.titles.filter(r => (T(r.id).st || []).includes(st0)).sort((a, b) => b.score - a.score).slice(0, 5).map(r => r.id);
    add('red even', `<p class="k">Студии и форматы</p><h3>Любимая студия — ${esc(st0)}</h3>
      <p>${s.studios[0][1]} ${plural(s.studios[0][1], W.тайтл)} за год.${s.studios[1] ? ` Следом ${esc(s.studios[1][0])}${s.studios[2] ? ` и ${esc(s.studios[2][0])}` : ''}.` : ''}</p>
      ${pstrip(stIds)}
      ${B(`<p class="k" style="margin-top:6px">Топ студий</p>
      <div class="race studios">${s.studios.slice(0, 5).map(([n, v], i) => `<div class="${i ? '' : 'me'}"><em>${i + 1}</em><span>${esc(n)}</span><i style="--w:${(v / s.studios[0][1] * 100).toFixed(1)}%"></i><b>${v}</b></div>`).join('')}</div>
      <p class="k" style="margin-top:6px">Форматы</p>
      <div class="tags light">${kinds.slice(0, 5).map(([k, v]) => `<span>${esc(KINDS[k] || k)} · ${v}</span>`).join('')}</div>`)}${drift()}`);
  }

  /* 13. близнец */
  if (u.twin) {
    const tw = U[u.twin.nick], mineIds = new Set(u.titles.map(r => r.id));
    const both = tw.titles.filter(r => mineIds.has(r.id)).map(r => [r.id, r.score + (u.titles.find(x => x.id === r.id).score || 0)]).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]);
    const pairs = Object.entries(u.pairs || {}).sort((a, b) => b[1].common - a[1].common), pm = pairs[0] ? pairs[0][1].common : 1;
    add('gold', `<p class="k">Аниме-близнец</p><div class="s-twin"><div class="pair"><img decoding="async" src="${esc(u.avatar)}" alt=""><img decoding="async" src="${esc(tw.avatar)}" alt=""></div>
      <div><h3>${esc(tw.nick)}</h3><p>${u.twin.common >= 8 ? `${u.twin.common} общих ${plural(u.twin.common, W.тайтл)} — больше, чем с кем-либо.` : `Близнеца в этом году нет: ты смотришь своё. Ближе всех — ${esc(tw.nick)}, и это всего ${u.twin.common} общих ${plural(u.twin.common, W.тайтл)}.`}</p></div></div>
      ${B(pstrip(both, 'twin'))}
      ${u.soul && u.soul.rated >= 8 ? `<p>По вкусу ближе всех — <b>${esc(u.soul.nick)}</b>: оценки расходятся в среднем на ${String(u.soul.diff).replace('.', ',')} балла.</p>` : ''}
      <div class="fill race small">${pairs.map(([n, p]) => `<div><img decoding="async" src="${esc(U[n].avatar)}" alt=""><span>${esc(n)}</span><i style="--w:${(p.common / pm * 100).toFixed(1)}%"></i><b>${p.common}</b></div>`).join('')}</div>`);
  }

  /* 13½. список на следующий год: анонсы */
  const recs = RECS[u.nick] || [];
  if (recs.length) add('green', `<p class="k">Список на ${Y.upYear}</p><h3>${recs.length === 3 ? 'Три премьеры, которые стоит ждать' : 'Премьеры, которые стоит ждать'}</h3>
    ${B(`<div class="recs">${recs.map((r, k) => { const t = r.t, w = waitsToo(t, u.nick); return `<div class="rec" style="--k:${k}">
      <img decoding="async" class="rec-p" src="${esc(t.p)}" alt="${esc(t.n)}" loading="lazy"><div class="rec-b"><span class="rec-n">${k + 1}</span>
        <b class="rec-t">${esc(t.n)}</b>
        <span class="rec-m"><em>${esc(t.when)}</em>${[KIND_RU[t.k], t.st[0]].filter(Boolean).map(x => ` · ${esc(x)}`).join('')}</span>
        <span class="rec-w">${esc(r.why)}</span>
        <span class="rec-v">${w.length ? `<small>тоже ждут</small>${w.slice(0, 5).map(n => `<span title="${esc(n)}">${ava(n)}</span>`).join('')}` : `<small>в планах у ${kT(t.hype)} зрителей</small>`}</span></div></div>`; }).join('')}</div>`)}
    <p class="muted s-hint">Анонсы ${Y.upYear} года: продолжения того, что ты смотришь, и новинки в твоих жанрах. Даты ещё могут сдвинуться.</p>${drift()}`);

  /* 14. награды — подарки */
  const mine = Y.awards.filter(a => a.nick.split(' и ').includes(u.nick));
  if (mine.length) add('night stars', `<p class="k">Награды</p><h3>${mine.length === 1 ? 'Твой подарок от компании' : `${mine.length} ${plural(mine.length, ['подарок', 'подарка', 'подарков'])} от компании`}</h3>
    ${B(`<div class="s-awards n${Math.min(mine.length, 3)}">${mine.map(a => `<div class="s-aw"><span class="s-aw-g">${Scene.gift((Y.awards.indexOf(a) * 3) % Scene.GIFTS.length)}</span><div><b>${esc(a.title)}</b><em>${esc(a.value)}</em><span>${esc(a.note)}</span></div></div>`).join('')}</div>`)}
    <p class="muted s-hint">${mine.length} из ${Y.awards.length} номинаций года.</p>${drift()}`, true);

  /* 15. открытка */
  const nxt = Y.users[(idx + 1) % Y.users.length];
  add('paper postcard', `<div class="pc-wrap" style="--gp:url(#gp${idx % Scene.GIFTS.length})"><svg class="pc-bg" aria-hidden="true"><rect width="100%" height="100%" fill="url(#gp${idx % Scene.GIFTS.length})"/></svg></div>
    <div class="pc-card"><span class="s-seal">С Новым годом!<small>${Y.year + 1}</small></span><p class="k">Открытка года</p><h3 style="font-size:28px;padding-right:76px;overflow-wrap:anywhere">${esc(u.nick)} · ${Y.year}</h3>
    ${pstrip(top.slice(0, 5), 'pcs')}
    <div class="grid2"><div><b>${nf(s.hours)}</b>${plural(Math.round(s.hours), W.час)}</div><div><b>${s.titles}</b>${plural(s.titles, W.тайтл)}</div>
    <div><b>${nf(s.episodes)}</b>${plural(s.episodes, W.серия)}</div><div><b class="word">${esc((s.genres[0] || ['—'])[0])}</b>главный жанр</div></div>
    <div class="fill pc-art">${postArt(idx)}</div><h3 class="script" style="color:var(--red);font-size:42px;text-align:center">С Новым ${Y.year + 1} годом!</h3></div>
    <div class="act"><button class="solid" data-open="${(idx + 1) % Y.users.length}">Дальше: ${esc(nxt.nick)}</button><button data-close>К общим итогам</button></div>`, true);
  return out;
}

let cur = null, at = 0, slides = [], lastFocus = null;
const WIDE = matchMedia('(min-width:1100px) and (min-height:620px)');
WIDE.addEventListener('change', () => { if (!$('story').hidden) render(); });
const fitFrame = () => $('frame').style.setProperty('--z', WIDE.matches ? ($('frame').clientWidth / 1240).toFixed(3) : 1);
window.addEventListener('resize', () => { if (!$('story').hidden) fitFrame(); });
function openStory(k) {
  lastFocus = document.activeElement; document.querySelector('.kidrun')?.remove();
  cur = k; slides = slidesFor(Y.users[k]); at = 0;
  $('story').hidden = false; document.body.style.overflow = 'hidden'; document.body.classList.add('story-open');
  render(); $('next').focus(); SND.whoosh(true, .6, .018);
  history.replaceState(null, '', '#u=' + encodeURIComponent(Y.users[k].nick));
}
function closeStory() {
  $('story').hidden = true; document.body.style.overflow = ''; document.body.classList.remove('story-open');
  history.replaceState(null, '', location.pathname);
  if (lastFocus) lastFocus.focus();
}
function countUp(el) {
  const end = parseFloat(el.dataset.n), dec = +(el.dataset.dec || 0), t0 = performance.now(), dur = 1300;
  const fmt = v => dec ? v.toFixed(dec).replace('.', ',') : nf(v);
  if (FX.reduce) { el.textContent = fmt(end); return; }
  // пока цифра набегает, её ширина меняется с каждым кадром, и соседние подписи ездят за ней, а то и перескакивают на новую строку.
  // Место под итоговое число занимается сразу, на время счёта ширина закреплена
  el.textContent = fmt(end); const w = el.offsetWidth;
  if (w) { el.style.width = w + 'px'; el.style.flex = 'none'; el.style.whiteSpace = 'nowrap'; }
  el.textContent = fmt(0);
  const step = now => {
    const p = Math.min(1, (now - t0) / dur), e = 1 - (1 - p) ** 4;
    el.textContent = fmt(end * e);
    if (p < 1 && el.isConnected) requestAnimationFrame(step);
    else { el.style.width = el.style.flex = el.style.whiteSpace = ''; }
  };
  requestAnimationFrame(step);
}
function render() {
  const sl = slides[at];
  const el = $('slide');
  el.className = `slide ${sl.bg}`;
  // широкий экран: слайд в две колонки — слева цифра и текст, справа картинка
  const wide = WIDE.matches, part = [];
  $('frame').classList.toggle('wide', wide); fitFrame();
  const left = wide ? sl.html.replace(/<!--b-->([\s\S]*?)<!--\/b-->/g, (_, x) => (part.push(x), '')) : '';
  el.innerHTML = part.length ? `<div class="s-a">${left}</div><div class="s-b">${part.join('')}</div>` : sl.html;
  if (part.length) el.querySelectorAll(':scope>div>:is(.s-drift,.st)').forEach(x => el.append(x));
  [...el.children].forEach((c, i) => c.style.setProperty('--i', i));
  for (const sel of ['.cols i', '.sbar i', '.mosaic img', '.year2 i', '.race>div', '.pstrip img', '.eq>div']) el.querySelectorAll(sel).forEach((c, j) => c.style.setProperty('--j', sel === '.year2 i' ? Math.floor(j / 7) : j));
  void el.offsetWidth; el.classList.add('enter');
  el.querySelectorAll('[data-n]').forEach(countUp);
  if (sl.party) {
    SND.jingle(.25, .006, 8); SND.sparkle(.01);
    const r = $('frame').getBoundingClientRect();
    [0, 450, 900].forEach((d, k) => setTimeout(() => { if (!$('story').hidden) FX.burst(r.left + r.width * (.25 + k * .25), r.top + r.height * .35, 80); }, 300 + d));
  }
  $('progress').innerHTML = slides.map((_, k) => `<i class="${k <= at ? 'on' : ''}"></i>`).join('');
  const light = /^(paper|gold)/.test(sl.bg);
  $('close').style.color = light ? 'var(--pink)' : '#fff';
  $('progress').style.filter = light ? 'invert(1)' : '';
}
const go = d => { const n = at + d; if (n < 0) return; if (n >= slides.length) { closeStory(); return; } at = n; SND.paper(.014, .12); render(); };
// зоны листания лежат поверх слайда: если под пальцем кнопка открытки, нажимаем её, а не листаем
const underTap = e => document.elementsFromPoint(e.clientX, e.clientY).find(x => x.matches && x.matches('[data-open],[data-close]'));
$('next').onclick = e => { const b = underTap(e); if (b) b.click(); else go(1); };
$('prev').onclick = e => { const b = underTap(e); if (b) b.click(); else go(-1); };
$('close').onclick = closeStory;
$('slide').addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { openStory(+o.dataset.open); return; }
  if (e.target.closest('[data-close]')) { closeStory(); location.hash = 'group'; }
});
$('story').addEventListener('click', e => { if (e.target === $('story')) closeStory(); });
document.addEventListener('keydown', e => {
  if ($('story').hidden) return;
  if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(1); }
  else if (e.key === 'ArrowLeft') go(-1);
  else if (e.key === 'Escape') closeStory();
});
function fromHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  const k = Y.users.findIndex(u => u.nick === h.get('u'));
  if (k < 0) return;
  openStory(k);
  const n = +h.get('s'); if (n > 0 && n < slides.length) { at = n; render(); }
}
fromHash(); if (toGlade) openGlade(toShow);
window.addEventListener('hashchange', fromHash);
let sx = null;
$('frame').addEventListener('animationend', e => { if (e.animationName === 'framein') $('frame').classList.remove('from-gift'); });
$('frame').addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, {passive: true});
$('frame').addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); sx = null; });
}
