// 城裡走動的居民。只影響畫面，不改變遊戲規則，也不存檔。
import { MAP, BUILDINGS, NEEDS } from './data.js';
import { T } from './art.js';
import { dist, homeComfort, resting, seasonIndex, covered, NEEDS_BY_NAME } from './engine.js';

const LAST = '林陳黃張李王吳劉蔡楊許鄭謝洪郭邱曾廖賴周', FIRST = ['阿明', '小魚', '春生', '月娥', '大福', '小梅', '金水', '阿珠', '志成', '秋香', '海生', '玉蘭', '文彬', '阿蓮', '石柱', '小滿', '永福', '美雲', '阿土', '雪芬', '順安', '麗花', '天賜', '阿桃'];
const H = MAP.rows * T, PORT = { port: true }, COLS = MAP.roadCols.map(c => (c + 0.5) * T), ROWS = MAP.roadRows.map(r => (r + 0.5) * T), LOW = ROWS.at(-1);
const near = (a, v) => a.reduce((x, y) => (Math.abs(y - v) < Math.abs(x - v) ? y : x));
const any = a => a[Math.floor(Math.random() * a.length)];
const mid = b => [(b.c + BUILDINGS[b.k].w / 2) * T, (b.r + BUILDINGS[b.k].h / 2) * T];

/** 建築門口接到哪一條路：v 是直路的 x，h 是橫路的 y */
function door(b) {
  if (b.port) return { v: COLS[1], at: [COLS[1], H + 26], in: [COLS[1] + 4, H + 60 + Math.random() * 50] };
  const [x, y] = mid(b), v = y > LOW ? COLS[1] : near(COLS, x), h = near(ROWS, y);
  return Math.abs(v - x) < Math.abs(h - y) ? { v, at: [v, y], in: [x, y] } : { h, at: [x, h], in: [x, y] };
}
/** 沿著道路從一棟建築走到另一棟 */
export function route(a, b) {
  const p = door(a), q = door(b), [ax, ay] = p.at, [bx, by] = q.at, way = [p.in, p.at];
  if (p.h && q.h) { if (p.h !== q.h) { const x = COLS.reduce((m, c) => (Math.abs(ax - c) + Math.abs(bx - c) < Math.abs(ax - m) + Math.abs(bx - m) ? c : m)); way.push([x, ay], [x, by]); } }
  else if (p.v && q.v) { if (p.v !== q.v) { const y = ROWS.reduce((m, r) => (Math.abs(ay - r) + Math.abs(by - r) < Math.abs(ay - m) + Math.abs(by - m) ? r : m)); way.push([ax, y], [bx, y]); } }
  else way.push(p.h ? [bx, ay] : [ax, by]);
  way.push(q.at, q.in); return way;
}
const working = (s, b) => !b.off && !b.ruin && !(b.fire > 0) && !resting(s, b) && !(b.stop && b.stop !== 'full');

export class Folk {
  constructor() { this.list = []; }
  reset() { this.list = []; }
  /** 依目前人口增減，並讓每個人走一小段 */
  update(s, dt) {
    const homes = s.b.filter(b => BUILDINGS[b.k].house && !b.ruin); if (!homes.length) { this.list = []; return; }
    const n = Math.min(90, Math.ceil(s.pop / 7)), jobs = s.b.filter(b => BUILDINGS[b.k].out);
    while (this.list.length > n) this.list.pop();
    while (this.list.length < n) {
      const i = this.list.length, p = { i, name: LAST[(i * 7 + s.cfg.land_seed) % LAST.length] + FIRST[(i * 5 + s.cfg.land_seed) % FIRST.length], col: i % 6, side: (i % 2 ? 1 : -1) * (2 + i % 5), v: 17 + (i * 13) % 10, home: homes[(i * 11) % homes.length].id, wait: Math.random() * 5, act: 'home', dir: 0, step: i };
      this.list.push(p); this.live(s, p, homes, jobs); for (let k = Math.random() * 60; k > 0; k--) this.move(s, p, 1, homes, jobs); // 一開始就分散在各處
    }
    if (dt) for (const p of this.list) this.move(s, p, dt, homes, jobs);
  }
  live(s, p, homes, jobs) {
    let h = s.b.find(b => b.id === p.home && BUILDINGS[b.k].house && !b.ruin); if (!h) { h = any(homes); p.home = h.id; }
    if (p.i % 4 === 3) p.job = null; else if (!jobs.some(b => b.id === p.job)) p.job = jobs.length ? jobs[(p.i * 3) % jobs.length].id : null;
    return h;
  }
  move(s, p, dt, homes, jobs) {
    if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) this.next(s, p, homes, jobs); return; }
    let go = p.v * dt;
    while (go > 0 && p.way?.length) {
      const [x, y] = p.way[0], dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); if (d > 0.1) p.dir = Math.atan2(dy, dx);
      if (d <= go) { p.x = x; p.y = y; go -= d; p.way.shift(); } else { p.x += dx / d * go; p.y += dy / d * go; go = 0; }
    }
    p.step += dt * 9; if (!p.way?.length) { p.act = p.then; p.load = null; p.wait = p.act === 'home' ? 3 + Math.random() * 9 : p.act === 'work' ? 6 + Math.random() * 10 : 2 + Math.random() * 4; }
  }
  /** 決定下一件事 */
  next(s, p, homes, jobs) {
    const home = this.live(s, p, homes, jobs), job = s.b.find(b => b.id === p.job), at = p.place && (p.place.port || s.b.includes(p.place)) ? p.place : home; let to = home, act = 'back', then = 'home';
    const close = k => s.b.filter(b => b.k === k).sort((a, b) => dist(a, home) - dist(b, home))[0];
    const hot = s.b.filter(b => b.fire > 0);
    if (hot.length && p.act !== 'atfire' && p.i % 2 === 0) { to = any(hot); act = 'fire'; then = 'atfire'; } // 一半的人去救火
    else if (p.act === 'home') {
      const plans = [['port', PORT]]; for (const [k, a] of [['市場', 'market'], ['水井', 'well'], ['教堂', 'church'], ['花園', 'garden']]) { const b = close(k); if (b) plans.push([a, b]); }
      if (job && working(s, job) && Math.random() < 0.7) { act = 'gowork'; then = 'work'; to = job; } else { const q = any(plans); act = q[0]; then = 'at' + q[0]; to = q[1]; }
    } else if (p.act === 'work' && job && Math.random() < 0.6) { act = 'haul'; then = 'athaul'; to = PORT; p.load = BUILDINGS[job.k].out[0]; }
    p.act = act; p.then = then; p.place = to; p.way = route(at, to).map(([x, y], i, a) => (i && i < a.length - 1 ? [x + p.side, y + p.side] : [x, y])); [p.x, p.y] = p.way.shift();
  }
  /** 看得到的人：在建築裡面的不畫 */
  seen(p) { return p.x !== undefined && !(p.wait > 0 && !p.place?.port); }
  hit(x, y, r) { let best = null, bd = r; for (const p of this.list) if (this.seen(p)) { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } } return best; }
}

/** 居民正在做什麼 */
export function doing(s, p) {
  const job = s.b.find(b => b.id === p.job)?.k; if (!job && (p.act === 'gowork' || p.act === 'work')) return '工作的地方拆掉了，正在找新工作'; // 走到一半建築被拆除
  return { fire: '正提水去救火', atfire: '正在救火', home: '在家裡休息', gowork: `正要去${job}上工`, work: `正在${job}工作`, haul: `正把${p.load}搬到港口`, athaul: '在碼頭卸貨', back: '正走回家', market: '正要去市場買東西', atmarket: '在市場買東西', well: '正要去水井提水', atwell: '在水井提水', church: '正要去教堂', atchurch: '在教堂聚會', garden: '正要去花園散步', atgarden: '在花園散步', port: '正要去碼頭看船', atport: '在碼頭看船' }[p.act] || '在城裡走走';
}
const SMALL = ['春天的花開了，走在路上心情真好。', '天氣熱，晚上想喝杯啤酒。', '田裡的收成很好，記得多存一點過冬。', '外面好冷，幸好家裡有衣服穿。'];
/** 居民想說的話：先說缺什麼，再說抱怨，都沒有就說說近況。回傳 [文字, 按鈕種類, 對象] */
export function says(s, p) {
  const h = s.b.find(b => b.id === p.home), a = []; if (!h) return [['正在找地方住。']]; const q = homeComfort(s, h), job = s.b.find(b => b.id === p.job);
  if (h.fire > 0) a.push(['我家失火了！', 'goto', '消防站']); else if (s.b.some(b => b.fire > 0)) a.push(['失火了！大家快提水。', covered(s, h, '消防站') ? null : 'goto', '消防站']);
  if (h.sick > 0) a.push(['家裡有人生病了，希望附近有醫生。', covered(s, h, '診所') ? null : 'goto', '診所']);
  const needs = [...s.miss].sort((x, y) => !!NEEDS_BY_NAME[y].basic - !!NEEDS_BY_NAME[x].basic);
  for (const g of needs) a.push([NEEDS_BY_NAME[g].basic ? `家裡已經沒有${g}了，再這樣下去只好搬走。` : `好久沒有${g}了，真想要一些。`, 'good', g]);
  for (const k of q.miss) a.push([{ 水井: '附近沒有水井，提水要走很遠。', 市場: '附近沒有市場，買東西很不方便。', 教堂: '附近沒有教堂，大家沒有地方聚會。' }[k], 'goto', k]);
  if (q.noise.length) a.push([`住的地方離${q.noise[0]}太近了，整天都很吵。${q.garden ? '' : '附近有花園會好一點。'}`, q.garden ? null : 'goto', '花園']);
  if (job && job.stop && !['winter', 'off', 'full', 'ruin', 'fire'].includes(job.stop)) a.push([`${job.k}缺${job.stop}，今天沒有事做。`, 'good', job.stop]);
  if (job?.stop === 'winter') a.push([`${job.k}在休耕，春天才會再忙起來。`]);
  if (job?.stop === 'full') a.push([`倉庫的${BUILDINGS[job.k].out[0]}滿了，${job.k}只好停工。`, 'good', BUILDINGS[job.k].out[0]]);
  const next = NEEDS.find(n => n.from > s.pop); if (next && s.pop > next.from * 0.75 && s.st[next.g] < 10) a.push([`聽說別的城鎮有${next.g}，這裡以後也會有嗎？`, 'good', next.g]);
  if (!a.length) a.push([p.i % 3 ? SMALL[seasonIndex(s)] : '東西都買得到，住得也舒服，真喜歡這裡。']);
  return a.slice(0, 3);
}
