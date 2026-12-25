// 城鎮地圖：把 SVG 圖先畫成點陣圖，再用 canvas 組合，支援拖曳與兩指縮放。
import { MAP, BUILDINGS, GOODS, COMFORT, SHIPS, HAUL, SITE } from './data.js';
import { T, I, building, isShed, snowcap, ruin, slab, LEAVES, badge, svgDoc, ground, harbour, fleet, tree, land } from './art.js';
import { Folk, route } from './folk.js';
import { PORT, hasCart } from './haul.js';
import { ROADS, burnable, occupied, isRoad, fits, sited, efficiency, homeComfort, dist, seasonIndex, seasonDay, weather, terrain, NEEDS_BY_NAME } from './engine.js';

const W = MAP.cols * T, H = MAP.rows * T;
const TOP = 480 - MAP.top * T; // 地圖北邊多畫的樹林，讓最上面的建築可以拉到資訊列下方
export const BOX = { x: -110, y: -TOP, w: W + 220, h: H + 330 + TOP };
const COLORS = ['#e2574c', '#3b82b5', '#f0b63d', '#8a62a8', '#fffdf6', '#2f7a4c'];
const SHIP_COL = ['#e2574c', '#f0b63d', '#3b82b5', '#7a9a54', '#8a62a8'];
const DOCK_X = 13 * T + 13;
const BERTH = [[-34, 82, 90], [60, 82, -90], [-34, 158, 90], [60, 158, -90], [-34, 214, 90]];

function raster(body, w, h, k, x = 0, y = 0) {
  return new Promise((done, fail) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); done({ c, x, y, w, h });
    };
    im.onerror = () => fail(new Error('圖片載入失敗'));
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgDoc(body, w, h, x, y));
  });
}
// 固定的假亂數，讓樹木每次都在同樣的位置
const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };

export class Town {
  constructor(canvas) {
    this.cv = canvas; this.g = canvas.getContext('2d', { alpha: false }); this.sp = {}; this.view = { x: 13.5 * T, y: 22.5 * T, z: 1 };
    this.ghost = null; this.sel = null; this.dirty = true; this.clock = 0; this.pad = { top: 0, bottom: 0 }; this.hud = 230; this.trees = [];
    for (let r = MAP.top; r < MAP.rows; r++) for (let c = 0; c < MAP.cols; c++) if (!isRoad(c, r)) {
      const d = Math.hypot(c - 13, (r - 21) * .8), p = hash(c, r); if (p < Math.min(.62, d * .045)) this.trees.push({ c, r, x: (c + .3 + hash(r, c) * .4) * T, y: (r + .3 + hash(c + 9, r) * .4) * T, k: Math.floor(hash(c, r + 5) * 4) });
    }
    this.folk = new Folk(); this.walked = 0; this.men = []; this.paths = new Map();
  }
  async init() {
    const j = [], add = (n, ...a) => j.push(raster(...a).then(r => this.sp[n] = r));
    add('ground', ground(MAP, BOX), BOX.w, BOX.h, 2, BOX.x, BOX.y);
    for (const k in BUILDINGS) { const b = BUILDINGS[k], n = b.house ? 6 : 1; for (let v = 0; v < n; v++) add(k + v, building(k, b.w, b.h, v), b.w * T + 8, b.h * T + 8, 3); }
    for (const g in GOODS) { add('b_' + g, badge(GOODS[g].icon), 28, 28, 3); add('x_' + g, badge(GOODS[g].icon, '#ff9a7a'), 28, 28, 3); }
    add('haul', badge('cart', '#ffc9b5'), 28, 28, 3); add('input', badge('cart', '#ffe7a3'), 28, 28, 3);
    add('off', badge('pause', '#5b7282'), 28, 28, 3); add('full', badge('box', '#5b7282'), 28, 28, 3);
    for (let q = 0; q < 4; q++) for (let i = 0; i < 4; i++) add('t' + i + q, tree(18, 18, .75 + i * .13, i !== 1, q === 3 || i === 1 || (q === 2 && i === 3) || (q === 0 && i === 2) ? LEAVES[q] : null), 42, 42, 3);
    for (const k in BUILDINGS) { const { w, h } = BUILDINGS[k]; if (!this.sp['snow' + w + h]) { this.sp['snow' + w + h] = 1; add('snow' + w + h, snowcap(w, h), w * T, h * T, 2); add('ruin' + w + h, ruin(w, h), w * T, h * T, 3); } }
    add('slabv', slab(T - 4, T), T - 4, T, 3); add('slabh', slab(T, T - 6), T, T - 6, 3);
    add('fire', badge('fire'), 28, 28, 3); add('sick', badge('sick', '#e8f6ea'), 28, 28, 3); add('fix', badge('build', '#c23a22'), 28, 28, 3);
    add('winter', badge('snow', '#e3f1f7'), 28, 28, 3);
    for (let i = 0; i < 5; i++) for (const k in SHIPS) add('s' + i + k, fleet(k, SHIP_COL[i]), 60, 90, 3, -30, -45);
    for (let i = 1; i < 5; i++) add('h' + i, harbour(i), 48 * i + 10, 50, 3);
    await Promise.all(j); this.dirty = true;
  }
  /** 換地圖時重畫地形 */
  async setLand(s) { const list = terrain(s).list; this.lands = []; this.blocked = terrain(s).blocked; this.lands = await Promise.all(list.map(async t => ({ ...await raster(land(t), t.w * T, t.h * T, 2.5), px: t.c * T, py: t.r * T }))); this.dirty = true; }
  resize() {
    const r = this.cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.5);
    this.w = r.width; this.h = r.height; this.d = d; this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d);
    this.minZ = Math.max(this.w / BOX.w, this.h / (H + 440 - MAP.top * T), .42); this.clamp(); this.dirty = true;
  }
  clamp() {
    const v = this.view; v.z = Math.max(this.minZ, Math.min(2.6, v.z));
    const hw = this.w / 2 / v.z, hh = this.h / 2 / v.z;
    const lim = (p, a, b, h) => (b - a < h * 2 ? (a + b) / 2 : Math.max(a + h, Math.min(b - h, p)));
    v.x = lim(v.x, BOX.x, BOX.x + BOX.w, hw); v.y = lim(v.y, Math.max(BOX.y, MAP.top * T - Math.max(110, (this.hud + 14) / v.z)), BOX.y + BOX.h, hh);
  }
  toWorld(px, py) { const v = this.view; return [(px - this.w / 2) / v.z + v.x, (py - this.h / 2) / v.z + v.y]; }
  toScreen(x, y) { const v = this.view; return [(x - v.x) * v.z + this.w / 2, (y - v.y) * v.z + this.h / 2]; }
  /** 移動鏡頭，讓世界座標出現在沒被面板蓋住的區域中央 */
  focus(x, y) { this.go = { x, y: y - (this.pad.top - this.pad.bottom) / 2 / this.view.z }; }
  hit(s, x, y) {
    const b = occupied(s).get(Math.floor(x / T) + ',' + Math.floor(y / T)); if (b) return b;
    return y > H + 4 && Math.abs(x - DOCK_X) < 150 ? 'port' : null;
  }
  shipPos(h, i, D) {
    const [bx, by, ba] = BERTH[i], x0 = DOCK_X - 13 + bx, y0 = H + by; if (!h.city) return [x0, y0, ba, 1];
    const edge = Math.min(.12, .5 / D), q = h.t / D, k = q < edge ? q / edge : q > 1 - edge ? (1 - q) / edge : 1; if (k >= 1) return null;
    const out = q < .5, dir = i % 2 ? 1 : -1; return [x0 + dir * (20 + k * 230), y0 + k * 130, out ? (dir > 0 ? 118 : -118) : (dir > 0 ? -62 : 62), Math.min(1, (1 - k) * 4)];
  }
  /** 搬運工現在的位置。ahead 是還沒算進規則的時間，讓移動更平順 */
  porters(s, ahead) {
    this.men.length = s.men.length;
    s.men.forEach((m, i) => {
      const q = this.men[i] ??= { i }, d = m.d ? s.b.find(b => b.id === m.d) : PORT, b = s.b.find(x => x.id === m.b); q.on = false; if (!m.b || !d) return;
      const key = m.d + '-' + m.b; let w = this.paths.get(key); if (!w) { if (!b) return; const at = route(d, b); w = { at, len: at.reduce((n, p, j) => (j ? n + Math.hypot(p[0] - at[j - 1][0], p[1] - at[j - 1][1]) : 0), 0) }; this.paths.set(key, w); }
      let k = Math.min(1, (m.x + ahead * HAUL.speed) / m.L); if (m.back) k = 1 - k; let left = k * w.len, j = 1; const P = w.at;
      for (; j < P.length - 1; j++) { const l = Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]); if (left <= l) break; left -= l; }
      const [x, y] = P[j - 1], [u, v] = P[j], l = Math.hypot(u - x, v - y) || 1, a = Math.min(1, left / l), side = m.back ? 5 : -5, along = Math.abs(u - x) > Math.abs(v - y);
      q.x = x + (u - x) * a + (along ? 0 : -side); q.y = y + (v - y) * a + (along ? side : 0); q.dir = Math.atan2(v - y, u - x) + (m.back ? Math.PI : 0); q.g = m.n > 0 ? m.g : null; q.cart = hasCart(s, d); q.on = true;
    });
    return this.men;
  }
  hitPorter(x, y, r) { let best = null, bd = r; for (const q of this.men) if (q.on) { const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = q; } } return best; }
  draw(s, now, days, ahead = 0) {
    const { g, view: v, d, sp } = this; if (!sp.ground) return;
    if (this.follow && this.follow.x !== undefined) this.focus(this.follow.x, this.follow.y);
    if (this.go) { const a = this.go, dx = a.x - v.x, dy = a.y - v.y; v.x += dx * .2; v.y += dy * .2; const px = v.x, py = v.y; this.clamp(); if (Math.abs(dx) + Math.abs(dy) < .6 || (px !== v.x && py !== v.y)) this.go = null; }
    g.setTransform(d * v.z, 0, 0, d * v.z, d * (this.w / 2 - v.x * v.z), d * (this.h / 2 - v.y * v.z));
    const x0 = v.x - this.w / 2 / v.z - 60, x1 = v.x + this.w / 2 / v.z + 60, y0 = v.y - this.h / 2 / v.z - 60, y1 = v.y + this.h / 2 / v.z + 60;
    const seen = (x, y) => x > x0 - 60 && x < x1 && y > y0 - 60 && y < y1, put = (n, x, y, w, h) => { const q = sp[n]; g.drawImage(q.c, x, y, w || q.w, h || q.h); };
    g.imageSmoothingQuality = 'high'; put('ground', BOX.x, BOX.y);
    const sea = seasonIndex(s), day = seasonDay(s), sky = weather(s), fresh = Math.min(1, day), snowy = sea === 3 ? fresh : sea === 0 && s.day - s.yr0 > 1 ? 1 - fresh : 0;
    for (const q of ROADS) if (s.road[q.id]) for (let i = 0; i < q.w * q.h; i++) if (q.h > 1) put('slabv', q.c * T + 2, (q.r + i) * T); else put('slabh', (q.c + i) * T, q.r * T + 3);
    for (const c of MAP.roadCols) for (const r of MAP.roadRows) if (!(c === 13 && r === 19) && ROADS.filter(q => s.road[q.id] && (q.h > 1 ? q.c === c && (q.r === r + 1 || q.r + q.h === r) : q.r === r && (q.c === c + 1 || q.c + q.w === c))).length > 1) put('slabv', c * T, r * T, T, T);
    const wash = (c, k) => { if (k > 0) { g.globalAlpha = k; g.fillStyle = c; g.fillRect(BOX.x, BOX.y, BOX.w, H + 14 - BOX.y); g.globalAlpha = 1; } };
    wash('#d9902f', sea === 2 ? .3 * fresh : sea === 3 ? .3 * (1 - fresh) : 0); wash('#f4f9fb', .66 * snowy); wash('#ffd75e', sea === 1 ? .1 * fresh : 0);
    for (const l of this.lands || []) if (l.px + l.w > x0 && l.px < x1 && l.py + l.h > y0 && l.py < y1) g.drawImage(l.c, l.px, l.py, l.w, l.h);
    const occ = occupied(s);
    for (const t of this.trees) if (seen(t.x, t.y) && !occ.has(t.c + ',' + t.r) && !this.blocked?.has(t.c + ',' + t.r)) { if (this.ghost) g.globalAlpha = .45; put('t' + t.k + sea, t.x - 18, t.y - 18); g.globalAlpha = 1; }
    const lvS = sp['h' + s.lv]; g.drawImage(lvS.c, DOCK_X + 24, H + 4, lvS.w * .86, lvS.h * .86);
    const lit = this.road && ROADS.find(q => q.id === this.road); if (lit) { g.strokeStyle = '#ffcf4a'; g.lineWidth = 4; g.strokeRect(lit.c * T, lit.r * T, lit.w * T, lit.h * T); }
    // 居民
    this.folk.update(s, Math.min(1, this.clock - this.walked)); this.walked = this.clock;
    for (const p of this.folk.list) {
      if (!this.folk.seen(p) || !seen(p.x, p.y)) continue; const sway = Math.sin(p.step) * 1.6; g.save(); g.translate(p.x, p.y); if (this.follow === p) { g.strokeStyle = '#ffcf4a'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.stroke(); }
      g.fillStyle = 'rgba(35,67,31,.3)'; g.beginPath(); g.ellipse(2, 3, 5, 4, 0, 0, 7); g.fill(); g.rotate(p.dir); g.fillStyle = '#4a3528'; g.beginPath(); g.ellipse(sway, -2, 2.6, 1.5, 0, 0, 7); g.ellipse(-sway, 2, 2.6, 1.5, 0, 0, 7); g.fill();
      g.fillStyle = COLORS[p.col]; g.beginPath(); g.ellipse(0, 0, 3.4, 5.2, 0, 0, 7); g.fill(); g.fillStyle = '#ffd9ae'; g.beginPath(); g.arc(.8, 0, 2.7, 0, 7); g.fill(); g.fillStyle = p.job && p.act !== 'back' ? '#e8b23d' : ['#5a3a26', '#2f2a28', '#8a5a34'][p.i % 3]; g.beginPath(); g.arc(-.4, 0, 2.5, 0, 7); g.fill(); g.restore();
      const icon = p.load ? 'b_' + p.load : s.miss.length && p.i % 4 === 0 ? 'x_' + s.miss[p.i % s.miss.length] : null; if (icon) put(icon, p.x - 7, p.y - 20, 15, 15);
    }
    for (const q of this.porters(s, ahead)) { // 搬運工
      if (!q.on || !seen(q.x, q.y)) continue; const sway = Math.sin(this.clock * 9 + q.i) * 1.7; g.save(); g.translate(q.x, q.y); if (this.follow === q) { g.strokeStyle = '#ffcf4a'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.stroke(); }
      g.fillStyle = 'rgba(35,67,31,.3)'; g.beginPath(); g.ellipse(2, 3, 6, 4.5, 0, 0, 7); g.fill(); g.rotate(q.dir);
      if (q.cart) { g.fillStyle = '#17324a'; g.fillRect(7, -5.6, 5, 2); g.fillRect(7, 3.6, 5, 2); g.fillStyle = '#a86b41'; g.fillRect(4, -4, 11, 8); g.fillStyle = '#cf9c66'; g.fillRect(5.2, -2.8, 8.600, 5.600); }
      g.fillStyle = '#4a3528'; g.beginPath(); g.ellipse(sway, -2, 2.8, 1.6, 0, 0, 7); g.ellipse(-sway, 2, 2.8, 1.6, 0, 0, 7); g.fill(); g.fillStyle = '#17324a'; g.beginPath(); g.ellipse(0, 0, 3.8, 5.8, 0, 0, 7); g.fill(); g.fillStyle = '#ffd9ae'; g.beginPath(); g.arc(1, 0, 2.9, 0, 7); g.fill(); g.fillStyle = '#ffcf4a'; g.beginPath(); g.arc(-.4, 0, 2.8, 0, 7); g.fill(); g.restore();
      if (q.g) put('b_' + q.g, q.x - 9, q.y - 24, 18, 18);
    }
    const run = efficiency(s);
    for (const b of s.b) {
      const D = BUILDINGS[b.k], x = b.c * T, y = b.r * T; if (!seen(x, y)) continue; put(b.ruin ? 'ruin' + D.w + D.h : b.k + (D.house ? b.id % 6 : 0), x, y);
      if (snowy && !D.garden) { g.globalAlpha = snowy * (D.out && !isShed(b.k) ? .9 : .75); put('snow' + D.w + D.h, x, y); g.globalAlpha = 1; }
      if (this.sel === b.id) { g.strokeStyle = '#ffcf4a'; g.lineWidth = 3; g.strokeRect(x + 1.5, y + 1.5, D.w * T - 3, D.h * T - 3); }
    }
    for (const b of s.b) {
      const D = BUILDINGS[b.k], x = b.c * T, y = b.r * T; if (!seen(x, y)) continue; const w = D.w * T, h = D.h * T;
      if (!b.ruin && (D.house || (isShed(b.k) && !b.stop && run > 0))) { // 煙囪
        if (D.house && b.id % 2) continue; const cx = x + 5 + (w - 10) * .72, cy = y + 5 + (h - 10) * .24;
        for (let i = 0; i < 3; i++) { const p = (this.clock * .35 + i / 3 + b.id * .37) % 1; g.fillStyle = `rgba(255,255,255,${(.6 * (1 - p)).toFixed(2)})`; g.beginPath(); g.arc(cx + p * 15, cy - p * 17, 2 + p * 5, 0, 7); g.fill(); }
      }
    }
    for (const b of s.b) {
      const D = BUILDINGS[b.k], x = b.c * T, y = b.r * T; if (!D.out || b.ruin || b.fire > 0 || !seen(x, y)) continue;
      const n = b.off ? 'off' : b.stop === 'winter' ? 'winter' : b.stop === 'full' || b.stop === 'room' ? 'full' : b.stop === 'haul' || b.stop === 'input' ? b.stop : GOODS[b.stop] ? 'x_' + b.stop : 'b_' + D.out[0]; put(n, x + D.w * T / 2 - 13, y + D.h * T / 2 - 13);
    }
    for (const b of s.b) { // 失火、燒毀和生病
      if (!b.ruin && !(b.fire > 0) && !(b.sick > 0)) continue; const D = BUILDINGS[b.k], x = b.c * T, y = b.r * T, w = D.w * T, h = D.h * T; if (!seen(x, y)) continue;
      if (b.ruin) { put('fix', x + w / 2 - 13, y + h / 2 - 13); continue; } if (b.sick > 0) put('sick', x + w - 27, y + h - 27, 24, 24); if (!(b.fire > 0)) continue;
      g.fillStyle = `rgba(255,120,30,${(.28 + .1 * Math.sin(now / 90 + b.id)).toFixed(2)})`; g.fillRect(x + 2, y + 2, w - 4, h - 4);
      for (let i = 0; i < 3; i++) { const p = (now / 1600 + i / 3) % 1; g.fillStyle = `rgba(50,45,45,${(.45 * (1 - p)).toFixed(2)})`; g.beginPath(); g.arc(x + w / 2 + p * 22, y + h * .3 - p * 34, 6 + p * 12, 0, 7); g.fill(); }
      for (let i = 0; i < 5; i++) { const fx = x + 9 + (w - 18) * hash(i, b.id), fy = y + h * .45 + (h * .42) * hash(b.id, i), k = 9 + 7 * Math.min(1, b.fire + .4) + 3 * Math.sin(now / 80 + i * 2); for (const [c, q] of [['#e2572b', 1], ['#ffcf4a', .55]]) { g.fillStyle = c; g.beginPath(); g.moveTo(fx, fy - k * 1.7 * q); g.quadraticCurveTo(fx + k * .9 * q, fy - k * .3 * q, fx, fy + k * .3 * q); g.quadraticCurveTo(fx - k * .9 * q, fy - k * .3 * q, fx, fy - k * 1.7 * q); g.fill(); } }
    }
    if (this.layer) { // 居住品質圖層
      for (const b of s.b) if (BUILDINGS[b.k].house) { const q = homeComfort(s, b).v, x = b.c * T + 4, y = b.r * T + 14; g.fillStyle = q > 1.005 ? '#2d6a9f' : q >= .8 ? '#2b7d3c' : q >= .55 ? '#b87a0c' : '#c23a22'; g.beginPath(); g.roundRect ? g.roundRect(x, y, 44, 24, 9) : g.rect(x, y, 44, 24); g.fill(); g.fillStyle = '#fff'; g.font = '15px Huninn, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(Math.round(q * 100) + '%', x + 22, y + 13); }
    }
    const lack = this.layer ? [] : s.miss.filter(m => NEEDS_BY_NAME[m].basic); // 居民頭上顯示缺少的東西
    if (lack.length) s.b.forEach((b, i) => { if (BUILDINGS[b.k].house && i % 3 === 0) put('x_' + lack[i % lack.length], b.c * T + 13, b.r * T + 6 + Math.sin(now / 300 + i) * 2); });
    s.ships.forEach((h, i) => { const p = this.shipPos(h, i, days(h)); if (!p) return; const q = sp['s' + i + h.k]; g.save(); g.globalAlpha = p[3]; g.translate(p[0], p[1] + Math.sin(now / 700 + i) * 1.2); g.rotate(p[2] * Math.PI / 180); g.drawImage(q.c, -30, -45, 60, 90); g.restore(); });
    if (sky === 'snow') { // 下雪
      g.fillStyle = 'rgba(255,255,255,.9)'; const w = x1 - x0, h = y1 - y0; g.beginPath();
      for (let i = 0; i < 120; i++) { const x = x0 + (hash(i, 7) * w + Math.sin(this.clock * .8 + i) * 12 + w) % w, y = y0 + (hash(i, 8) * h + this.clock * (26 + hash(i, 9) * 30)) % h, r = 1.1 + hash(i, 3) * 1.5; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fill();
    } else if (sky === 'fog') { // 起霧
      g.fillStyle = 'rgba(235,242,245,.3)'; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.fillStyle = 'rgba(255,255,255,.26)';
      for (let i = 0; i < 9; i++) { const w = x1 - x0 + 400, x = x0 - 200 + (hash(i, 7) * w + this.clock * (6 + i)) % w, y = y0 + hash(i, 8) * (y1 - y0); g.beginPath(); g.ellipse(x, y, 150, 34, 0, 0, 7); g.fill(); }
    } else if (sky === 'rain') { // 下雨和暴風雨
      const big = s.ev.some(e => e.k === 'storm'); g.fillStyle = big ? 'rgba(23,50,74,.28)' : 'rgba(23,50,74,.12)'; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.strokeStyle = 'rgba(220,238,248,.55)'; g.lineWidth = 1.3; g.beginPath();
      for (let i = 0; i < (big ? 110 : 55); i++) { const w = x1 - x0, h = y1 - y0, x = x0 + hash(i, 7) * w, y = y0 + (hash(i, 8) * h + this.clock * 420) % h; g.moveTo(x, y); g.lineTo(x - 4, y + 15); } g.stroke();
    }
    if (s.ev.some(e => e.k === 'feast')) { // 節慶：沿著中央道路掛彩旗
      for (let c = 7; c < 20; c++) for (const r of [14, 19]) { const x = c * T + 13, y = r * T + 4; if (!seen(x, y)) continue; g.fillStyle = COLORS[(c + r) % 5]; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.lineTo(x, y + 9 + Math.sin(now / 250 + c) * 1.5); g.fill(); }
    }
    if (this.ghost) {
      const G = this.ghost, D = BUILDINGS[G.k]; g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.4)';
      for (let r = Math.max(MAP.top, Math.floor(y0 / T)); r < Math.min(MAP.rows, y1 / T); r++) for (let c = Math.max(0, Math.floor(x0 / T)); c < Math.min(MAP.cols, x1 / T); c++) if (!isRoad(c, r) && !occ.has(c + ',' + r) && !this.blocked?.has(c + ',' + r)) g.strokeRect(c * T + 1, r * T + 1, T - 2, T - 2);
      if (SITE[G.k]) for (const t of terrain(s).list) if (t.k === SITE[G.k][0]) { // 適合的地形會發亮
        const p = 4 + Math.sin(now / 260) * 2; g.strokeStyle = '#fff'; g.lineWidth = 7; g.strokeRect(t.c * T - p, t.r * T - p, t.w * T + 2 * p, t.h * T + 2 * p); g.strokeStyle = '#f2a516'; g.lineWidth = 4; g.strokeRect(t.c * T - p, t.r * T - p, t.w * T + 2 * p, t.h * T + 2 * p);
      }
      const ok = fits(s, G.k, G.c, G.r, occ) && sited(s, G.k, G.c, G.r), x = G.c * T, y = G.r * T; g.fillStyle = ok ? 'rgba(190,255,140,.85)' : 'rgba(226,87,76,.75)'; g.fillRect(x - 3, y - 3, D.w * T + 6, D.h * T + 6);
      const range = D.serve || D.garden || D.range || COMFORT.noise[G.k], loud = !!COMFORT.noise[G.k];
      if (range) { // 影響範圍
        g.fillStyle = loud ? 'rgba(194,58,34,.16)' : 'rgba(255,255,255,.28)'; g.strokeStyle = loud ? '#c23a22' : '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x + D.w * T / 2, y + D.h * T / 2, range * T, 0, 7); g.fill(); g.stroke();
        for (const b of s.b) if ((D.guard ? burnable(b) : BUILDINGS[b.k].house) && dist(b, G) <= range) { g.strokeStyle = loud ? '#c23a22' : '#2b7d3c'; g.lineWidth = 4; g.strokeRect(b.c * T + 3, b.r * T + 3, 46, 46); }
      }
      g.globalAlpha = ok ? 1 : .6; put(G.k + (D.house ? s.nid % 6 : 0), x, y); if (D.out) put('b_' + D.out[0], x + D.w * T / 2 - 13, y + D.h * T / 2 - 13); g.globalAlpha = 1;
      g.strokeStyle = ok ? '#2b7d3c' : '#c23a22'; g.lineWidth = 3; g.strokeRect(x - 2, y - 2, D.w * T + 4, D.h * T + 4);
    }
  }
  /** 觸控：單指拖曳地圖或建築、兩指縮放、點一下選取 */
  attach({ tap, ghost }) {
    const P = new Map(), cv = this.cv; let moved = false, mode = null, vel = [0, 0], off = [0, 0], last = 0;
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => {
      cv.setPointerCapture?.(e.pointerId); P.set(e.pointerId, at(e)); this.go = null; this.vel = null;
      if (P.size === 1) {
        moved = false; mode = 'pan'; vel = [0, 0]; const G = this.ghost;
        if (G) { const [x, y] = this.toWorld(...at(e)), D = BUILDINGS[G.k], x0 = G.c * T, y0 = G.r * T; if (x > x0 - 14 && x < x0 + D.w * T + 14 && y > y0 - 14 && y < y0 + D.h * T + 14) { mode = 'ghost'; off = [x - x0, y - y0]; } }
      } else { mode = 'pinch'; moved = true; }
    });
    cv.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId)) return; const a = P.get(e.pointerId), b = at(e), v = this.view;
      if (P.size === 1) {
        if (!moved && Math.hypot(b[0] - a[0], b[1] - a[1]) < 7) return; moved = true;
        if (mode === 'ghost') { const [x, y] = this.toWorld(...b); ghost(Math.round((x - off[0]) / T), Math.round((y - off[1]) / T)); }
        else { v.x -= (b[0] - a[0]) / v.z; v.y -= (b[1] - a[1]) / v.z; vel = [(b[0] - a[0]) / v.z, (b[1] - a[1]) / v.z]; last = performance.now(); this.clamp(); }
        P.set(e.pointerId, b);
      } else if (P.size === 2) {
        const o = [...P.entries()].find(q => q[0] !== e.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]) || 1, d1 = Math.hypot(b[0] - o[0], b[1] - o[1]);
        const m0 = [(a[0] + o[0]) / 2, (a[1] + o[1]) / 2], m1 = [(b[0] + o[0]) / 2, (b[1] + o[1]) / 2], w = this.toWorld(...m0); v.z = Math.max(this.minZ, Math.min(2.6, v.z * d1 / d0));
        v.x = w[0] - (m1[0] - this.w / 2) / v.z; v.y = w[1] - (m1[1] - this.h / 2) / v.z; this.clamp(); P.set(e.pointerId, b);
      }
      this.dirty = true;
    });
    const up = e => {
      if (!P.delete(e.pointerId) || P.size) return; if (mode === 'pan' && performance.now() - last < 60) this.vel = vel; mode = null; this.dirty = true;
    };
    // 用 click 而不是 pointerup 開面板，不然同一下點擊會落在剛出現的面板上
    cv.addEventListener('click', e => { if (!moved) tap(...this.toWorld(...at(e))); });
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); const w = this.toWorld(...at(e)), v = this.view; v.z *= Math.exp(-e.deltaY * .0015); this.clamp(); const p = at(e); v.x = w[0] - (p[0] - this.w / 2) / v.z; v.y = w[1] - (p[1] - this.h / 2) / v.z; this.clamp(); this.dirty = true; }, { passive: false });
  }
  glide() { if (!this.vel) return false; const v = this.view; v.x -= this.vel[0]; v.y -= this.vel[1]; this.vel = this.vel.map(q => q * .92); this.clamp(); if (Math.hypot(...this.vel) < .2) this.vel = null; return true; }
}
