// 遊戲規則。不碰畫面，所以可以在 Node 裡測試與模擬。
import { GOODS, NEEDS, POP, BUILDINGS, WORKERS, PORTS, UPKEEP, GRACE, SHIPS, SHIP_NAMES, CAPTAINS, CAPTAIN_DAYS, SKILLS, SKILL_MAX, PIRATES, CITIES, CITY, MAP, STARTS, LEVELS, LANDS, SITE, VEINS, LAND_NAMES, LAKE_VIEW, CHAPTERS, MAX_POP, PRICE, EVENTS, EVENT_RULES, ORDER_RULES, ACHIEVEMENTS, COMFORT, YEAR, SEASONS, WEATHER, DISASTER, BEAUTY, PAVE, SCENES } from './data.js';

import { haul, setup, stock, clear, paidMen, manPay, depots, nearest, boxCap, room } from './haul.js';
export const names = Object.keys(GOODS);

export const DEFAULTS = { level: '普通', start: '漁村', land: '平原', market: '固定' };
export function newGame(seed = Math.floor(Math.random() * 2147483646) + 1, options = {}, salt) {
  if (options.scene && salt === undefined) return [0, 1, 2, 3, 4].map(i => newGame(seed, options, i)).reduce((a, b) => (b.comfort > a.comfort + 1e-9 ? b : a)); // 劇本：從幾種地形裡選住宅最不受影響的
  const cfg = { ...DEFAULTS, land_seed: seed, ...options }, first = STARTS[cfg.start];
  const s = { v: 1, cfg, day: 0, yr0: 0, sea: 0, cold: 0, road: {}, men: [], crew: {}, lim: {}, cart: 0, gift: 0, nextCrew: 0, gold: first.gold + LEVELS[cfg.level].gold, pop: 20, lv: 1, st: {}, b: [], nid: 1, ships: [], city: {}, seed, done: {}, ch: 0, ev: [], nextEv: EVENT_RULES.first, orders: [], nextOrd: ORDER_RULES.first, over: {}, stat: { trips: 0, earned: 0, orders: 0, visited: {}, best: 0, outs: 0, streak: 0, events: 0, cured: 0, chased: 0, winters: 0, saved: 0 }, ach: {}, sat: 1, comfort: 1, miss: [] };
  for (const g of names) s.st[g] = first.st[g] || 0;
  for (const c in CITIES) {
    const d = CITIES[c], q = s.city[c] = { pop: d.pop, s: {}, t: {}, share: 0.5, px: {} };
    if (cfg.market === '隨機') { q.pop = Math.round(d.pop * (0.75 + rnd(s) * 0.5)); for (const g of [...Object.keys(d.wants), ...Object.keys(d.sells)]) q.px[g] = Math.round((0.7 + rnd(s) * 0.65) * 100) / 100; }
    for (const g in d.wants) q.s[g] = d.wants[g][0] * q.pop / 100 * CITY.stockDays * 0.5;
    for (const g in d.sells) q.t[g] = d.sells[g][0] * q.pop / 100 * CITY.stockDays;
  }
  for (let i = 0; i < first.ships; i++) s.ships.push(newShip(i));
  s.veins = veins(s, cfg.scene ? [] : first.b.map(([k, c, r]) => ({ k, c, r })), salt);
  if (cfg.scene) return setScene(s, SCENES[cfg.scene]);
  for (const [k, c, r] of first.b) place(s, k, c, r, true);
  s.lim = evenLimits(s); setup(s); return s;
}
function setScene(s, q) {
  s.gold = q.gold; s.pop = q.pop; s.lv = q.lv; s.yr0 = -(q.yr || 0); s.sea = seasonIndex(s); s.ships = []; for (let i = 0; i < q.ships; i++) s.ships.push(newShip(i)); for (const g of names) s.st[g] = q.st[g] || 0;
  for (const need of NEEDS) if (s.pop >= need.from) s.over[need.g] = 1;
  for (const [k, n] of [...q.b].sort((a, b) => !!BUILDINGS[b[0]].house - !!BUILDINGS[a[0]].house)) for (let i = 0; i < n; i++) { const p = findSpot(s, k, 13, 21); if (p) place(s, k, p.c, p.r, true); }
  for (let i = 0; i < (q.ruin || 0); i++) { const a = s.b.filter(burnable); a[(i * 5) % a.length].ruin = 1; }
  s.lim = evenLimits(s); s.comfort = comfort(s); setup(s); return s;
}
/** 正在進行的劇本；過關後選擇自由經營就沒有了 */
export const scene = s => (s.cfg.scene && !s.free ? SCENES[s.cfg.scene] : null);
export const sceneLeft = s => Math.max(0, Math.ceil(scene(s).days - s.day));
/** 劇本結束後改成自由模式：已經達成的目標直接算完成，不發金幣 */
export function goFree(s) { s.free = 1; for (const c of CHAPTERS) for (const g of c.goals) if (g.ok(s)) s.done[g.id] = 1; while (chapter(s)?.goals.every(g => s.done[g.id])) s.ch++; }
const newShip = (i, k = '商船') => ({ n: SHIP_NAMES[i], k, cap: CAPTAINS[i], xp: 0, sk: {}, esc: false, hit: 0, city: null, t: 0, sold: false, sell: {}, buy: {}, load: {}, back: {}, rep: false, plan: null, last: null });

/** 亂數種子存在存檔裡，重新讀檔也不會改變之後的事件 */
function rnd(s) { s.seed = (s.seed * 16807) % 2147483647; return s.seed / 2147483647; }
const between = (s, [a, b]) => a + (b - a) * rnd(s);
const pick = (s, a) => a[Math.floor(rnd(s) * a.length)];

// ---------- 難度、行情與地形 ----------
export const level = s => LEVELS[s.cfg.level];
const mark = (s, c, g) => s.city[c].px?.[g] ?? 1; // 這一局的長期行情
const lands = {}, merged = new WeakMap();
/** 這張地圖的全部地形：種子決定的底圖，加上存檔裡的礦脈（s.veins）。soil 可以蓋，其他不能蓋 */
export function terrain(s) {
  const base = baseLand(s); if (!s.veins) return base; const id = s.cfg.land + s.cfg.land_seed; let m = merged.get(s.veins); if (m?.id === id) return m;
  const list = [...base.list, ...s.veins], blocked = new Set(base.blocked); for (const t of s.veins) for (let i = 0; i < t.w; i++) for (let j = 0; j < t.h; j++) blocked.add(`${t.c + i},${t.r + j}`);
  m = { id, list, blocked }; merged.set(s.veins, m); return m;
}
/** 在空地補上森林、黏土地、岩石、湖泊和鐵礦脈。placed 是已經有的建築，不會被蓋掉 */
function veins(s, placed, salt = 0) {
  const base = baseLand(s), want = { ...VEINS, ...LANDS[s.cfg.land].veins }, q = { seed: (s.cfg.land_seed * 7 + 3 + salt * 7919) % 2147483646 + 1 }, out = [], taken = new Set(base.blocked); for (let i = 0; i < 5; i++) rnd(q);
  const fill = (o, t) => { for (let i = 0; i < t.w; i++) for (let j = 0; j < t.h; j++) o.add(`${t.c + i},${t.r + j}`); }, size = b => ({ c: b.c, r: b.r, w: BUILDINGS[b.k].w, h: BUILDINGS[b.k].h }), sheds = placed.map(b => ({ k: b.k, ...size(b) }));
  const soils = new Set(); for (const b of sheds) fill(taken, b); for (const t of base.list) if (t.k === 'soil') fill(soils, t);
  const free = (c, r, w, h, o) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const x = c + i, y = r + j; if (x < 0 || y < MAP.top || x >= MAP.cols || y >= MAP.rows || isRoad(x, y) || o.has(`${x},${y}`)) return false; } return true; };
  const room = t => { const o = new Set(taken); fill(o, t); for (let c = t.c - 4; c <= t.c + t.w + 1; c++) for (let r = t.r - 3; r <= t.r + t.h + 1; r++) if (gap({ c, r, w: 3, h: 2 }, t) <= 1 && free(c, r, 3, 2, o)) return true; return false; };
  const spots = []; for (let x = 0; x < 4; x++) { for (let y = -1; y < 6; y++) for (const i of [0, 4]) for (const j of [0, 2]) spots.push([x * 7 + i, y * 5 + j, x + ',' + y]); for (const i of [0, 4]) spots.push([x * 7 + i, -8, x + ',-2']); }
  const add = k => {
    const w = k === 'lake' ? 4 : 2, same = [...base.list, ...out].filter(t => t.k === k), user = Object.keys(SITE).find(b => SITE[b][0] === k && SITE[b][3]); let best = null, bv = 1e9;
    for (const [c0, r, id] of spots) {
      const c = c0 % 7 && w === 4 ? c0 - 2 : c0, t = { k, c, r, w, h: 2, id }, jitter = rnd(q) * 6; if (!free(c, r, w, 2, taken)) continue;
      const mates = out.filter(o => o.id === id), twin = mates.length === 1 && mates[0].k === k && same.length >= 2 && !same.some((a, i) => same.some((b, j) => i < j && gap(a, b) <= 3)), d = Math.hypot(c + w / 2 - 13, r + 1 - 21);
      let v = jitter + (twin ? -12 : 9 * mates.length) + 0.8 * sheds.filter(b => gap(b, { c: c0 - c0 % 7, r: r < -6 ? -8 : Math.floor(r / 5) * 5, w: 6, h: 4 }) < 0).length; // 住滿的街區往後排
      if (!room(t)) v += 40; for (let i = 0; i < w; i++) if (soils.has(`${c + i},${r}`)) v += 3;
      if (sheds.some(b => b.k === user && gap(b, t) <= 1)) v -= same.some(o => sheds.some(b => b.k === user && gap(b, o) <= 1)) ? 0 : 30; // 靠近已經蓋好的
      v += !same.length && k !== 'ore' ? Math.abs(d - 9) * (k === 'forest' ? 1 : .5) : k === 'ore' ? Math.max(0, r + 5) * .3 : d * .08;
      if (d < 6.5) v += 10; // 市中心留給住宅
      if (v < bv) { bv = v; best = t; }
    }
    if (best) { fill(taken, best); out.push(best); }
  };
  for (const k of ['forest', 'clay', 'rock', 'lake', 'ore']) for (let n = base.list.filter(t => t.k === k).length; n < want[k]; n++) add(k);
  return out.map(({ id, ...t }) => t);
}
/** 由種子決定的底圖。lake、rock 不能蓋；soil 可以蓋 */
function baseLand(s) {
  const { land, land_seed } = s.cfg, id = land + land_seed; if (lands[id]) return lands[id];
  const d = LANDS[land], q = { seed: land_seed % 2147483646 + 1 }, list = [], blocked = new Set(); for (let i = 0; i < 9; i++) rnd(q);
  const blocks = []; for (let x = 0; x < 4; x++) for (let y = 0; y < 6; y++) if (!(y >= 4 && (x === 1 || x === 2))) blocks.push([x * 7, y * 5]); // 起始建築附近留空
  const take = () => blocks.splice(Math.floor(rnd(q) * blocks.length), 1)[0], side = n => (rnd(q) < 0.5 ? 0 : n);
  for (let i = 0; i < (d.lakes || 0); i++) { const [c, r] = take(), h = rnd(q) < 0.4 ? 4 : 2; list.push({ k: 'lake', c: c + side(2), r: r + side(4 - h), w: 4, h }); }
  for (let i = 0; i < (d.rocks || 0); i++) { const [c, r] = take(); list.push({ k: 'rock', c: c + side(4), r: r + side(2), w: 2, h: 2 }); }
  for (let i = 0; i < (d.soils || 0); i++) { const [c, r] = take(); list.push({ k: 'soil', c, r: r + side(2), w: 6, h: 2 }); }
  for (const t of list) if (t.k !== 'soil') for (let i = 0; i < t.w; i++) for (let j = 0; j < t.h; j++) blocked.add(`${t.c + i},${t.r + j}`);
  return lands[id] = { list, blocked };
}
const gap = (a, b) => Math.max(a.c - b.c - b.w, b.c - a.c - a.w, a.r - b.r - b.h, b.r - a.r - a.h);
/** 旁邊一格內有幾處這種地形 */
export const touching = (s, b, k) => { const d = BUILDINGS[b.k], q = { c: b.c, r: b.r, w: d.w, h: d.h }; return terrain(s).list.filter(t => t.k === k && gap(q, t) <= 1).length; };
/** 原料建築旁邊一定要有對應的地形 */
export const sited = (s, k, c, r) => !SITE[k]?.[3] || touching(s, { k, c, r }, SITE[k][0]) > 0;
/** 這座建築會不會占掉原料地形旁邊的位置，會的話傳回地形 */
export const blocksVein = (s, b) => { const d = BUILDINGS[b.k], q = { c: b.c, r: b.r, w: d.w, h: d.h }; return b.k === '漁寮' ? null : terrain(s).list.find(t => LAND_NAMES[t.k] && t.k !== 'lake' && gap(q, t) <= 1)?.k; };
const nearLand = (s, b, k) => { const d = BUILDINGS[b.k], q = { c: b.c, r: b.r, w: d.w, h: d.h }; return terrain(s).list.some(t => t.k === k && (k === 'soil' ? b.c >= t.c && b.c + d.w <= t.c + t.w && b.r >= t.r && b.r + d.h <= t.r + t.h : gap(q, t) <= 1)); };
/** 這個位置的地形加成，例如 0.35 */
export const siteBonus = (s, b) => { const q = SITE[b.k]; return q && (q[3] ? touching(s, b, q[0]) > 1 : nearLand(s, b, q[0])) ? q[1] : 0; };

// ---------- 四季與天氣 ----------
const past = s => Math.max(0, s.day - s.yr0) + 1e-9;
export const seasonIndex = s => Math.floor(past(s) / YEAR.days) % 4;
export const season = s => SEASONS[seasonIndex(s)];
export const isWinter = s => seasonIndex(s) === 3;
/** 這一季已經過了幾天、還剩幾天 */
export const seasonDay = s => past(s) % YEAR.days;
export const year = s => Math.floor(past(s) / YEAR.days / 4) + 1;
/** 天氣每兩天換一次，由種子和日期決定，不必存檔 */
export function weather(s) {
  if (active(s, 'storm')) return isWinter(s) ? 'snow' : 'rain'; if (active(s, 'drought') && !isWinter(s)) return 'heat';
  const n = Math.floor(past(s) / 2); if (!n) return 'clear'; const q = { seed: (s.cfg.land_seed % 100003) * 17 + n * 7919 + 1 }; rnd(q); rnd(q);
  const sky = season(s).sky; let x = rnd(q) * sum(sky); return Object.keys(sky).find(k => (x -= sky[k]) < 0) || 'clear';
}
/** 冬天休耕的農田：不生產，也不用工人和薪資 */
export const resting = (s, b) => isWinter(s) && YEAR.farms.includes(b.k);
const fashion = (s, g) => season(s).price[g] || 1; // 季節行情
/** 冬天結束前還要靠存糧過幾天；春夏是 0 */
export const winterStock = s => { const i = seasonIndex(s), left = YEAR.days - seasonDay(s); return i === 3 ? left : i === 2 ? YEAR.days : 0; };

// ---------- 事件的影響 ----------
export const active = (s, k) => s.ev.some(e => e.k === k);
/** 附近有沒有某種設施 */
export const covered = (s, b, k) => s.b.some(q => q.k === k && dist(q, b) <= BUILDINGS[k].serve);
/** 現在不能使用的建築：休耕、失火或燒毀 */
export const idle = (s, b) => b.ruin || b.fire > 0 || resting(s, b);
/** 生病的住宅占全城幾成 */
export function sickShare(s) { let n = 0, a = 0; for (const b of s.b) { const h = BUILDINGS[b.k].house; if (h) { a += h; if (b.sick > 0) n += h; } } return a ? n / a : 0; }
export const makeRate = (s, b) => { const k = b.k, farm = YEAR.farms.includes(k); return (lacks(s, 'tool') ? 1 - UPKEEP[0].slow : 1) * (1 + (b.site ??= siteBonus(s, b))) * (farm ? season(s).farm : 1) * (WEATHER[weather(s)].rate[k] || 1) * (farm && active(s, 'harvest') ? 1.6 : farm && active(s, 'drought') ? DISASTER.dry[covered(s, b, '水井') ? 'well' : 'alone'] : k === '漁寮' && active(s, 'storm') ? 0.5 : 1); };
export const useRate = (s, g) => ((g === '麵包' || g === '啤酒') && active(s, 'feast') ? 2 : 1) * (season(s).use[g] || 1);
const cityEvent = (s, c, g, k) => s.ev.some(e => e.k === k && e.c === c && e.g === g);
export const has = (s, k) => s.b.some(b => b.k === k);
export const growRate = s => Math.max(0, 1 - 2 * sickShare(s)) * (active(s, 'feast') ? 2 : 1) * (has(s, '大教堂') ? 1.4 : 1) * (0.6 + 0.6 * s.comfort) * level(s).grow;

// ---------- 維修與公共設施 ----------
const paused = s => s.day < (s.grace || 0); // 舊存檔更新後的緩衝期
/** 每種維修每天要用幾件 */
export function upkeep(s) {
  const n = { tool: s.b.filter(b => BUILDINGS[b.k].out && !b.off && !idle(s, b)).length, brick: count(s, '磚屋'), road: Object.keys(s.road).length, church: count(s, '教堂') + 3 * count(s, '大教堂'), clinic: count(s, '診所') + 3 * count(s, '醫院') };
  return UPKEEP.map(u => ({ ...u, n: s.pop >= u.from - 0.5 && !paused(s) ? n[u.k] * u.per : 0 }));
}
/** 這種維修最近缺貨 */
export const lacks = (s, k) => (s.mend?.[k] ?? 1) < 0.5;
function mending(s, dt) {
  s.mend ??= {}; for (const u of upkeep(s)) { if (!u.n) { delete s.mend[u.k]; continue; } const x = u.n * dt, y = Math.min(x, s.st[u.g]); s.st[u.g] -= y; const v = s.mend[u.k] ?? 1; s.mend[u.k] = v + (y / x - v) * Math.min(1, dt / 2); }
}

// ---------- 查詢 ----------
// 居住品質
const mid = b => [b.c + BUILDINGS[b.k].w / 2, b.r + BUILDINGS[b.k].h / 2];
export const dist = (a, b) => { const p = mid(a), q = mid(b); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
/** 道路分段：兩個路口之間是一段 */
export const ROADS = (() => {
  const cut = (a, n, from = 0) => [from - 1, ...a, n].slice(0, -1).map((x, i, q) => [x + 1, (q[i + 1] ?? n) - x - 1]).filter(q => q[1] > 0), out = [], old = MAP.roadRows.filter(r => r >= 0), north = MAP.roadRows.filter(r => r < 0); // 北邊的新路段用另外的編號，舊存檔鋪好的石板路不會跑掉
  MAP.roadCols.forEach((c, i) => cut(old, MAP.rows).forEach(([r, h], j) => { if (r < 25 || i === 1) out.push({ id: `v${i}${j}`, c, r, w: 1, h }); }));
  old.forEach((r, i) => cut(MAP.roadCols, MAP.cols).forEach(([c, w], j) => out.push({ id: `h${i}${j}`, c, r, w, h: 1 })));
  MAP.roadCols.forEach((c, i) => cut(north, 0, MAP.top).forEach(([r, h], j) => out.push({ id: `v${i}n${j}`, c, r, w: 1, h })));
  north.forEach((r, i) => cut(MAP.roadCols, MAP.cols).forEach(([c, w], j) => out.push({ id: `${'mn'[i]}0${j}`, c, r, w, h: 1 }))); return out;
})();
export const roadDist = (q, b) => { const [x, y] = mid(b); return Math.hypot(Math.max(q.c - x, 0, x - q.c - q.w), Math.max(q.r - y, 0, y - q.r - q.h)); };
export function pave(s, ids) {
  const a = ids.filter(id => !s.road[id] && ROADS.some(q => q.id === id)), n = a.length, mat = Object.fromEntries(Object.entries(PAVE.mat).map(([g, v]) => [g, v * n]));
  if (!n || s.pop < PAVE.pop - 0.5 || !canPay(s, PAVE.cost * n, mat)) return false; pay(s, PAVE.cost * n, mat); for (const id of a) s.road[id] = 1; s.comfort = comfort(s); return true;
}
/** 一棟住宅附近的美化：每種裝飾算一次 */
export function beauty(s, h) {
  const a = {}; for (const b of s.b) { const d = BUILDINGS[b.k]; if (d.deco && !a[b.k] && dist(b, h) <= d.range) a[b.k] = d.deco; }
  if (ROADS.some(q => s.road[q.id] && roadDist(q, h) <= PAVE.range)) a.石板路 = PAVE.v; return { v: Math.min(BEAUTY.most, sum(a)), list: Object.keys(a) };
}
/** 一棟住宅的品質，以及缺少的設施和吵鬧的工坊 */
export function homeComfort(s, h) {
  const need = COMFORT.needs.filter(n => s.pop >= n.from), near = k => s.b.some(b => b.k === k && dist(b, h) <= BUILDINGS[k].serve);
  const miss = need.filter(n => !near(n.k)).map(n => n.k), noise = s.b.filter(b => COMFORT.noise[b.k] && !b.off && dist(b, h) <= COMFORT.noise[b.k]).map(b => b.k), garden = s.b.some(b => b.k === '花園' && dist(b, h) <= BUILDINGS.花園.garden);
  const v = COMFORT.base + (1 - COMFORT.base) * (need.length ? 1 - miss.length / need.length : 1) - Math.min(COMFORT.most, noise.length * COMFORT.each) + (garden ? COMFORT.garden : 0) + (nearLand(s, h, 'lake') ? LAKE_VIEW : 0);
  const deco = beauty(s, h); return { v: Math.max(0, Math.min(1, v)) + deco.v, miss, noise, garden, deco };
}
export function comfort(s) { let n = 0, v = 0; for (const b of s.b) { const h = BUILDINGS[b.k].house; if (h) { n += h; v += h * homeComfort(s, b).v; } } return Math.max(0, (n ? v / n : 1) - UPKEEP.reduce((q, u) => q + (u.drop && lacks(s, u.k) ? u.drop : 0), 0)); }
/** 畫面上的滿意度：商品供應乘上居住品質 */
export const mood = s => s.sat * (0.6 + 0.4 * s.comfort);
/** 所有商品加起來最多能放幾件；每座倉庫都有自己的容量 */
export const cap = s => s.b.reduce((n, b) => n + (BUILDINGS[b.k].room || 0), PORTS[s.lv].cap);
export const used = s => { let n = 0; for (const g of names) n += s.st[g]; return n; };
export const space = s => Math.max(0, cap(s) - used(s));
// 單項上限：全部加起來不超過總容量，還沒分給商品的叫「未分配」
export const limit = (s, g) => s.lim[g];
export const spare = s => cap(s) - sum(s.lim);
export const evenLimits = s => Object.fromEntries(names.map(g => [g, Math.floor(cap(s) / names.length)]));
export function setLimit(s, g, n) { s.lim[g] = Math.max(0, Math.min(s.lim[g] + spare(s), Math.round(n))); }
/** 全部一起加減 1；未分配的不夠每種各加 1 時不動 */
export function moveLimits(s, n) { if (n > 0 && spare(s) < names.length) return false; for (const g of names) s.lim[g] = Math.max(0, s.lim[g] + n); return true; }
/** 依比例把 n 件分給各商品，總和剛好是 n */
function share(n, w) {
  const t = sum(w), out = {}; for (const g of names) out[g] = Math.floor(n * w[g] / t);
  let left = n - sum(out); for (const g of [...names].sort((a, b) => w[b] - w[a])) if (left > 0) { out[g]++; left--; } return out;
}
/** 拆掉倉庫後容量變小：未分配的不夠扣，就照比例縮小 */
function shrinkLimits(s) { if (spare(s) < 0) s.lim = share(cap(s), s.lim); }
/** 一鍵分配：依居民、工坊和建造的需要分完所有容量 */
export function autoLimits(s) {
  const r = rates(s), w = {}; for (const g of names) w[g] = Math.max(cap(s) * 0.01, target(s, g, r) * (r.make[g] >= r.use[g] ? 1 : 2), r.make[g] * 12); // 靠進口的多留一些
  s.lim = share(cap(s), w);
}
/** 舊存檔：先放得下現有存量，剩下的平均分 */
function keepLimits(s) {
  const c = cap(s), low = Math.floor(c / names.length / 3), st = names.map(g => Math.ceil(s.st[g])), at = x => st.reduce((n, v) => n + Math.max(v, x), 0);
  if (at(low) > c) { const w = {}; names.forEach((g, i) => { w[g] = Math.max(0, st[i] - low); }); const q = share(c - low * names.length, w); for (const g of names) s.lim[g] = low + q[g]; return; }
  let x = low; while (at(x + 1) <= c) x++; names.forEach((g, i) => { s.lim[g] = Math.max(st[i], x); });
}
const skill = (h, k) => (h?.sk[k] || 0) * SKILLS[k].v;
export const cargo = (s, h) => Math.round(PORTS[s.lv].cargo * (h ? SHIPS[h.k].cargo * (1 + skill(h, 'cargo')) : 1));
export const shipSpeed = (s, h) => (has(s, '燈塔') ? 1.15 : active(s, 'storm') ? 0.5 : 1) * (h ? SHIPS[h.k].speed * (1 + skill(h, 'speed')) : 1);
/** 這艘船來回要幾天（不算途中的天氣變化） */
export const tripDays = (s, c, h) => CITIES[c].days / shipSpeed(s, h);
export const capLevel = h => CAPTAIN_DAYS.filter(d => h.xp >= d).length;
export const skillPoints = h => capLevel(h) - 1 - sum(h.sk);
export function learn(s, h, k) { if (skillPoints(h) < 1 || (h.sk[k] || 0) >= SKILL_MAX) return false; h.sk[k] = (h.sk[k] || 0) + 1; return true; }
/** 這趟遇到海盜的機率 */
export const pirateRisk = (s, c, h) => (s.pop < PIRATES.pop ? 0 : Math.min(0.9, PIRATES.risk[c] * level(s).pirate * (scene(s)?.pirate || 1) * (s.ev.some(e => e.k === 'pirates' && e.c === c) ? PIRATES.more : 1) * SHIPS[h.k].risk * (1 - skill(h, 'guard'))));
export const escortCost = c => PIRATES.escort[0] + PIRATES.escort[1] * CITIES[c].days;
export const count = (s, k) => s.b.reduce((n, b) => n + (b.k === k), 0);
export const housing = s => Math.min(MAX_POP, s.b.reduce((n, b) => n + (b.ruin ? 0 : BUILDINGS[b.k].house || 0), 0));
export const jobs = s => s.b.reduce((n, b) => n + (BUILDINGS[b.k].out && !b.off && !idle(s, b) ? WORKERS : 0), 0) + paidMen(s);
const staff = s => POP.workers * (has(s, '醫院') ? 1 : 1 - 0.5 * sickShare(s));
export const workers = s => Math.floor(s.pop * staff(s));
export const efficiency = s => Math.min(1, s.pop * staff(s) / Math.max(1, jobs(s)));
export const taxes = s => POP.tax * s.pop * mood(s) * 1.1 * (has(s, '大教堂') ? 1.25 : 1);
export const wages = s => level(s).wage * (paidMen(s) * manPay * POP.upkeep[s.lv] + s.b.reduce((n, b) => n + (BUILDINGS[b.k].out && !b.off && !idle(s, b) ? POP.upkeep[s.lv] : 0), 0));
export const activeNeeds = s => NEEDS.filter(n => s.pop >= n.from && !(n.late && paused(s)));

/** 理論上的每天產量與消耗，給畫面顯示用 */
export function rates(s) {
  const make = {}, use = {}, e = efficiency(s);
  for (const g of names) make[g] = use[g] = 0;
  for (const b of s.b) {
    const d = BUILDINGS[b.k];
    if (!d.out || b.off || idle(s, b)) continue;
    const r = b.stop === 'full' || b.stop === 'room' ? e : e * (b.run ?? 1); // run：最近一天實際的產能
    make[d.out[0]] += d.out[1] * r * makeRate(s, b);
    for (const g in d.inp) use[g] += d.inp[g] * r;
  }
  for (const u of upkeep(s)) use[u.g] += u.n;
  for (const n of activeNeeds(s)) use[n.g] += n.use * s.pop / 100 * useRate(s, n.g);
  return { make, use };
}
export function canPay(s, cost, mat = {}) { return s.gold >= cost && Object.keys(mat).every(g => s.st[g] >= mat[g]); }
export function lacking(s, cost, mat = {}) {
  const a = [];
  if (s.gold < cost) a.push('金幣');
  for (const g in mat) if (s.st[g] < mat[g]) a.push(g);
  return a;
}
export function pay(s, cost, mat = {}) { s.gold -= cost; for (const g in mat) s.st[g] -= mat[g]; }

// ---------- 建造 ----------
export const isRoad = (c, r) => MAP.roadCols.includes(c) || MAP.roadRows.includes(r);
export function occupied(s, skip) {
  const o = new Map();
  for (const b of s.b) if (b !== skip) { const d = BUILDINGS[b.k]; for (let i = 0; i < d.w; i++) for (let j = 0; j < d.h; j++) o.set((b.c + i) + ',' + (b.r + j), b); }
  return o;
}
export function fits(s, k, c, r, o = occupied(s)) {
  const d = BUILDINGS[k], land = terrain(s).blocked;
  for (let i = 0; i < d.w; i++) for (let j = 0; j < d.h; j++) {
    const x = c + i, y = r + j;
    if (x < 0 || y < MAP.top || x >= MAP.cols || y >= MAP.rows || isRoad(x, y) || land.has(x + ',' + y) || o.has(x + ',' + y)) return false;
  }
  return true;
}
/** 離指定位置最近、可以蓋的地方。優先對齊街區，避免留下零碎空格 */
export function findSpot(s, k, c0, r0) {
  const o = occupied(s), d = BUILDINGS[k]; let best = null, bd = 1e9, extra = null;
  const homes = s.b.filter(b => BUILDINGS[b.k].house), R = COMFORT.noise[k];
  if (d.house) extra = (c, r) => 12 * (1 - homeComfort(s, { k, c, r }).v); // 住宅選品質好的地方
  else if (R) extra = (c, r) => (SITE[k]?.[3] ? 7 : 4) * homes.filter(b => dist(b, { k, c, r }) <= R).length; // 工坊避開住宅
  else if (d.serve || d.garden || d.deco) { const range = d.serve || d.garden || d.range, left = homes.filter(h => !s.b.some(b => b.k === k && dist(b, h) <= range)); extra = (c, r) => -5 * left.filter(b => dist(b, { k, c, r }) <= range).length; } // 設施盡量涵蓋還沒有的住宅
  if (d.out) { const D = depots(s), e = extra || (() => 0); extra = (c, r) => e(c, r) + 0.35 * Math.min(...D.map(q => Math.abs((q.port ? 14 : q.c + 1) - c - d.w / 2) + Math.abs((q.port ? 29 : q.r + 1) - r - d.h / 2))); } // 工坊靠近倉庫
  if (d.depot) { const a = s.b.filter(b => BUILDINGS[b.k].out).map(b => [b, nearest(s, b).len]); extra = (c, r) => -0.35 * a.reduce((n, [b, len]) => n + Math.max(0, len - 1.3 * dist(b, { k, c, r }) - 1), 0); } // 小倉庫蓋在省最多路的地方
  if (SITE[k] && !extra) { extra = (c, r) => (siteBonus(s, { k, c, r }) ? -6 : 0); } else if (SITE[k]) { const e = extra; extra = (c, r) => e(c, r) - (siteBonus(s, { k, c, r }) ? 6 : 0); } // 優先用有加成的地形
  if (!SITE[k]?.[3]) { const near = terrain(s).list.filter(t => LAND_NAMES[t.k] && !(k === '漁寮' && t.k === 'lake')), e = extra || (() => 0); extra = (c, r) => e(c, r) + 25 * near.some(t => gap({ c, r, w: d.w, h: d.h }, t) <= 1); } // 把地形旁邊留給原料建築
  for (let r = MAP.top; r < MAP.rows; r++) for (let c = 0; c < MAP.cols; c++) {
    if (!fits(s, k, c, r, o) || !sited(s, k, c, r)) continue;
    const br = (r + 50) % 5 % 2, bc = (c % 7) % 2 && d.w % 2 === 0;
    let q = Math.hypot(c + d.w / 2 - c0, r + d.h / 2 - r0) + (br ? 3 : 0) + (bc ? 2 : 0);
    if (extra) q += extra(c, r);
    if (q < bd) { bd = q; best = { c, r }; }
  }
  return best;
}
export const isGift = (s, k) => k === '小倉庫' && s.gift > 0;
export const unlocked = (s, k) => isGift(s, k) || s.pop >= BUILDINGS[k].pop - 0.5 || count(s, k) > 0;
export function place(s, k, c, r, free) {
  const d = BUILDINGS[k];
  if (!fits(s, k, c, r) || !sited(s, k, c, r) || (d.mark && has(s, k))) return false;
  if (isGift(s, k)) s.gift--; else if (!free) { if (d.upgradeOf || !unlocked(s, k) || !canPay(s, d.cost, d.mat)) return false; pay(s, d.cost, d.mat); }
  const b = { id: s.nid++, k, c, r }; if (d.out) stock(b, 0); if (d.depot) s.nextCrew = 0; s.b.push(b); s.comfort = comfort(s); return true;
}
export function upgradeHouse(s, id) {
  const d = BUILDINGS.磚屋, b = s.b.find(x => id ? x.id === id : x.k === '木屋' && !x.ruin && !(x.fire > 0));
  if (!b || b.k !== '木屋' || b.ruin || b.fire > 0 || !unlocked(s, '磚屋') || !canPay(s, d.cost, d.mat)) return false;
  pay(s, d.cost, d.mat); b.k = '磚屋'; return true;
}
export function demolish(s, id) {
  const i = s.b.findIndex(b => b.id === id); if (i < 0) return false;
  const d = BUILDINGS[s.b[i].k], back = !s.b[i].ruin;
  if (back) s.gold += Math.floor(d.cost / 2);
  if (back) for (const g in d.mat) s.st[g] += Math.floor(d.mat[g] / 2);
  if (back) clear(s, s.b[i]); if (d.depot) s.nextCrew = 0;
  s.b.splice(i, 1); shrinkLimits(s); s.comfort = comfort(s); return true;
}
export function upgradePort(s) {
  const p = PORTS[s.lv + 1];
  if (!p || s.pop < p.pop - 0.5 || !canPay(s, p.cost, p.mat)) return false;
  pay(s, p.cost, p.mat); s.lv++; return true;
}
export function buyShip(s, k = '商船') {
  const d = SHIPS[k]; if (s.lv < d.lv || s.ships.length >= PORTS[s.lv].ships || !canPay(s, d.cost, d.mat)) return false;
  pay(s, d.cost, d.mat); s.ships.push(newShip(s.ships.length, k)); return true;
}
/** 改造船型：舊船折抵一半價錢，船長留任 */
export const refitCost = (h, k) => Math.max(0, SHIPS[k].cost - Math.floor(SHIPS[h.k].cost / 2));
export function refit(s, h, k) {
  const d = SHIPS[k], v = refitCost(h, k); if (h.city || h.k === k || s.lv < d.lv || !canPay(s, v, d.mat)) return false;
  pay(s, v, d.mat); h.k = k; return true;
}

// ---------- 貿易 ----------
const wantCap = (s, c, g) => CITIES[c].wants[g][0] * s.city[c].pop / 100 * CITY.stockDays;
const sellCap = (s, c, g) => CITIES[c].sells[g][0] * s.city[c].pop / 100 * CITY.stockDays;
/** 城市收購 n 件的總價。庫存越多，出價越低 */
export function sellValue(s, c, g, n) {
  const base = CITIES[c].wants[g][1] * mark(s, c, g) * fashion(s, g), m = wantCap(s, c, g); let q = s.city[c].s[g], v = 0;
  for (let i = 0; i < n; i++, q++) v += base * PRICE.want(q / m);
  return v * (cityEvent(s, c, g, 'boom') ? 1.5 : 1) * (has(s, '交易所') ? 1.08 : 1) * level(s).sell;
}
export function buyCost(s, c, g, n) {
  const base = CITIES[c].sells[g][1] * mark(s, c, g) * fashion(s, g), m = sellCap(s, c, g); let q = s.city[c].t[g], v = 0;
  for (let i = 0; i < n; i++, q--) v += base * PRICE.sell(q / m);
  return v * (cityEvent(s, c, g, 'scarce') ? 1.5 : cityEvent(s, c, g, 'sale') ? 0.6 : 1);
}
/** 現在的價格倍率，1 是平常價 */
export const wantRate = (s, c, g) => PRICE.want(s.city[c].s[g] / wantCap(s, c, g)) * fashion(s, g) * (cityEvent(s, c, g, 'boom') ? 1.5 : 1);
export const sellRate = (s, c, g) => PRICE.sell(s.city[c].t[g] / sellCap(s, c, g)) * fashion(s, g) * (cityEvent(s, c, g, 'scarce') ? 1.5 : cityEvent(s, c, g, 'sale') ? 0.6 : 1);
/** 這座城鎮來得及送到的訂單 */
export const ordersFor = (s, c, wait = 0) => s.orders.filter(o => o.c === c && s.day + wait <= o.due);
/** 賣 n 件的收入：先交訂單，剩下的照市價 */
export function saleValue(s, c, g, n, wait = 0) {
  let v = 0; for (const o of ordersFor(s, c, wait)) if (o.g === g && n > 0) { const k = Math.min(n, o.n - o.got); v += k * o.pay + (k === o.n - o.got ? o.bonus : 0); n -= k; }
  return v + sellValue(s, c, g, n);
}
export const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
export const cityOpen = (s, c) => s.lv >= CITIES[c].lv;

/** 每種商品建議留多少在倉庫；reserve 不超過上限 */
export const reserve = (s, g, r) => Math.min(target(s, g, r), limit(s, g));
export function target(s, g, r = rates(s)) {
  let n = r.use[g] * 15; const w = winterStock(s);
  if (w && (g === '蔬菜' || g === '小麥')) n = r.use[g] * (w + 8); else if (w && g === '衣服' && !isWinter(s)) n *= 1.6; // 秋天開始存過冬的份
  for (const x of NEEDS) if (x.g === g && s.pop < x.from && s.pop >= x.from * 0.8) n = Math.max(n, x.use * x.from / 100 * 15);
  if (g === '木材') n = Math.max(n, 50);
  if (s.pop >= 150 && (g === '磚塊' || g === '石材')) n = Math.max(n, s.lv >= 3 && s.pop >= 450 && s.lv < 4 ? 90 : 45);
  if (g === '工具' && s.lv < 4) n = Math.max(n, s.lv === 2 ? 12 : 42);
  if (g === '玻璃' && s.lv >= 3) n = Math.max(n, 15);
  return Math.ceil(n);
}
/** 途中的進口量，避免重複買 */
const incoming = (s, g, skip) => s.ships.reduce((n, h) => n + (h !== skip && h.city ? (h.sold ? h.back[g] || 0 : h.buy[g] || 0) : 0), 0);

/** 幫玩家安排一趟：賣多的，買缺的 */
export function suggest(s, c, ship) {
  const r = rates(s), d = CITIES[c], max = cargo(s, ship), one = tripDays(s, c, ship) / 2, sell = {}, buy = {}; let sp = max;
  const cand = Object.keys(d.wants).map(g => [g, Math.floor(s.st[g] - reserve(s, g, r))]).filter(x => x[1] >= 1);
  const step = 5, taken = {};
  for (const o of ordersFor(s, c, one)) { // 訂單優先，但不動用居民 5 天內要用的
    const other = s.ships.reduce((n, h) => n + (h !== ship && h.city === c && !h.sold ? h.load[o.g] || 0 : 0), 0);
    const k = Math.floor(Math.min(sp, o.n - o.got - other, s.st[o.g] - r.use[o.g] * 5 - (taken[o.g] || 0))); if (k > 0) { taken[o.g] = (taken[o.g] || 0) + k; sp -= k; }
  }
  while (sp > 0) { // 每次把下 5 件放到最賺的商品
    let best = null, bv = 0;
    for (const [g, n] of cand) {
      const have = taken[g] || 0, k = Math.min(step, sp, n - have); if (k <= 0) continue;
      const v = (sellValue(s, c, g, have + k) - sellValue(s, c, g, have)) / k;
      if (v > bv && v >= d.wants[g][1] * mark(s, c, g) * 0.45) { bv = v; best = [g, k]; }
    }
    if (!best) break; taken[best[0]] = (taken[best[0]] || 0) + best[1]; sp -= best[1];
  }
  for (const g in taken) sell[g] = taken[g];
  let rev = 0; for (const g in sell) rev += saleValue(s, c, g, sell[g], one);
  let bud = s.gold * 0.5 + rev * 0.6; // 留一些錢蓋房子和發薪資
  sp = Math.min(max, Math.max(0, room(s) + sum(sell) - s.ships.reduce((n, h) => n + (h !== ship && h.city ? sum(h.sold ? h.back : h.buy) : 0), 0))); // 只買倉庫放得下的
  const lack = Object.keys(d.sells).map(g => {
    const need = reserve(s, g, r) * (r.make[g] >= r.use[g] && r.use[g] > 0 ? 0.5 : 2);
    return [g, Math.floor(Math.min(need, limit(s, g)) - s.st[g] - incoming(s, g, ship)), need];
  }).filter(x => x[1] > 0).sort((a, b) => b[1] / b[2] - a[1] / a[2]);
  for (const [g, n] of lack) {
    let k = Math.min(n, sp, Math.floor(s.city[c].t[g]), Math.ceil(max * 0.6)); while (k > 0 && buyCost(s, c, g, k) > bud) k -= Math.max(1, k >> 3);
    if (k > 0) { buy[g] = k; sp -= k; bud -= buyCost(s, c, g, k); }
  }
  return { sell, buy };
}
export function estimate(s, c, sell, buy, h) {
  let inc = 0, out = 0; const one = tripDays(s, c, h) / 2;
  for (const g in sell) inc += saleValue(s, c, g, sell[g], one) * (1 + skill(h, 'trade'));
  for (const g in buy) out += buyCost(s, c, g, Math.min(buy[g], Math.floor(s.city[c].t[g])));
  return { inc: Math.round(inc), out: Math.round(out) };
}
/** rep: false 不重複、'same' 重複同樣貨物、'auto' 每趟重新安排 */
export function sail(s, ship, c, sell, buy, rep = false, esc = false) {
  if (ship.city || !cityOpen(s, c)) return false;
  const load = {}, room = cargo(s, ship); let sp = room;
  for (const g in sell) { const n = Math.min(Math.floor(sell[g]), Math.floor(s.st[g]), sp); if (n > 0 && CITIES[c].wants[g]) { load[g] = n; s.st[g] -= n; sp -= n; } }
  const b = {}; sp = room;
  for (const g in buy) { const n = Math.min(Math.floor(buy[g]), sp); if (n > 0 && CITIES[c].sells[g]) { b[g] = n; sp -= n; } }
  if (!sum(load) && !sum(b)) return false;
  // 出航時就決定會不會遇到海盜：hit 是航程走到幾成的時候，0 是平安
  const risk = pirateRisk(s, c, ship), fee = escortCost(c); let hit = 0;
  if (risk > 0) { if (esc && s.gold >= fee) s.gold -= fee; else if (rnd(s) < risk) hit = rnd(s) < 0.5 ? 0.25 : 0.75; }
  Object.assign(ship, { hit, esc, city: c, t: 0, sold: false, load, buy: b, back: {}, rep, plan: { c, sell: { ...sell }, buy: { ...buy } }, inc: 0, out: 0 });
  return true;
}
function trade(s, h, ev) {
  const c = h.city, q = s.city[c]; s.stat.visited[c] = 1;
  for (const g in h.load) {
    h.inc += saleValue(s, c, g, h.load[g]) * (1 + skill(h, 'trade')); let n = h.load[g];
    for (const o of ordersFor(s, c)) if (o.g === g && n > 0) { const k = Math.min(n, o.n - o.got); o.got += k; n -= k; }
    q.s[g] += h.load[g];
  }
  for (const o of s.orders) if (o.got >= o.n) { s.stat.orders++; s.stat.streak++; q.pop = Math.min(CITIES[c].max, q.pop * (1 + ORDER_RULES.grow)); ev.push({ e: 'orderDone', c: o.c, g: o.g, n: o.n, bonus: o.bonus }); }
  s.orders = s.orders.filter(o => o.got < o.n);
  s.gold += h.inc; h.load = {};
  for (const g in h.buy) {
    let n = Math.min(h.buy[g], Math.floor(q.t[g])); while (n > 0 && buyCost(s, c, g, n) > s.gold) n--;
    if (n > 0) { const v = buyCost(s, c, g, n); s.gold -= v; h.out += v; q.t[g] -= n; h.back[g] = n; }
  }
  h.sold = true;
  const p = s.ev.find(e => e.k === 'pirates' && e.c === c);
  if (p && h.k === '武裝船') { s.ev = s.ev.filter(e => e !== p); s.gold += PIRATES.bounty; s.stat.chased++; ev.push({ e: 'chased', ship: h.n, c, gold: PIRATES.bounty }); }
}
function robbed(s, h, ev) {
  const box = h.sold ? h.back : h.load, lost = {}; h.hit = 0;
  for (const g in box) { const n = Math.ceil(box[g] * PIRATES.lose); lost[g] = n; box[g] -= n; if (!box[g]) delete box[g]; }
  if (sum(lost)) ev.push({ e: 'pirate', ship: h.n, c: h.city, lost });
}
/** 卸貨：倉庫放得下多少就卸多少，放不下的留在船上等空位 */
function unload(s, h, ev) {
  let r = room(s); h.all ??= { ...h.back };
  for (const g of Object.keys(h.back).sort((a, b) => s.st[a] / (limit(s, a) || 1) - s.st[b] / (limit(s, b) || 1))) { const n = Math.min(h.back[g], r); s.st[g] += n; r -= n; h.back[g] -= n; if (!h.back[g]) delete h.back[g]; }
  if (sum(h.back)) { if (!h.held) { h.held = 1; ev.push({ e: 'dock', ship: h.n, n: sum(h.back) }); } return; }
  s.stat.trips++; s.stat.earned += h.inc - h.out; s.stat.best = Math.max(s.stat.best, h.inc - h.out);
  h.last = { c: h.city, inc: Math.round(h.inc), out: Math.round(h.out), back: h.all };
  ev.push({ e: 'home', ship: h.n, ...h.last, rep: h.rep });
  h.city = null; h.t = 0; h.wait = 0; delete h.all; delete h.held;
}
function moveShips(s, dt, ev) {
  for (const h of s.ships) {
    if (h.city) {
      const D = CITIES[h.city].days; if (h.held) { unload(s, h, ev); continue; }
      const go = dt * shipSpeed(s, h), lv = capLevel(h); h.t += go; h.xp += dt; if (capLevel(h) > lv) ev.push({ e: 'captain', ship: h.n, cap: h.cap, lv: lv + 1, i: s.ships.indexOf(h) });
      if (h.hit && h.t >= D * h.hit) robbed(s, h, ev);
      if (!h.sold && h.t >= D / 2) trade(s, h, ev);
      if (h.t >= D) { h.t = D; unload(s, h, ev); }
    } else if (h.rep && h.plan) { // 自動航線：貨不夠時在港口等
      h.wait = (h.wait || 0) - dt; if (h.wait > 0) continue; h.wait = 0.5;
      const c = h.plan.c;
      if (h.rep === 'auto') { const p = suggest(s, c, h); if (sum(p.sell) + sum(p.buy) >= Math.min(20, cargo(s, h) / 2)) sail(s, h, c, p.sell, p.buy, 'auto', h.esc); }
      else {
        const r = rates(s), plan = h.plan, sell = {}, buy = {};
        for (const g in plan.sell) { const n = Math.min(plan.sell[g], Math.floor(s.st[g] - r.use[g] * 10)); if (n > 0) sell[g] = n; }
        let left = room(s) + sum(sell); for (const g in plan.buy) { const n = Math.min(plan.buy[g], left, Math.floor(limit(s, g) - s.st[g])); if (n > 0) { buy[g] = n; left -= n; } }
        const full = sum(plan.sell);
        if ((!full || sum(sell) >= full * 0.5) && sail(s, h, c, sell, buy, 'same', h.esc)) h.plan = plan;
      }
    }
  }
}

// ---------- 事件與訂單 ----------
const openCities = s => Object.keys(CITIES).filter(c => cityOpen(s, c));
function startEvent(s, ev) {
  const free = housing(s) - s.pop, can = Object.keys(EVENTS).filter(k => s.pop >= EVENTS[k].pop && !active(s, k) && !(k === 'harvest' && active(s, 'drought')) && !(k === 'drought' && active(s, 'harvest')) && !(k === 'settlers' && free < 5) && !(isWinter(s) && (k === 'harvest' || k === 'drought')) && !(k === 'fire' && !s.b.some(b => burnable(b))));
  if (!can.length) return; const w = k => EVENTS[k].w * (scene(s)?.ev?.[k] || 1) * (k === 'fire' && weather(s) === 'heat' ? 2 : 1); let x = rnd(s) * can.reduce((n, k) => n + w(k), 0), k = can.find(q => (x -= w(q)) < 0) || can[0]; const d = EVENTS[k], e = { k, until: s.day + d.days }; s.stat.events++;
  if (d.city) { e.c = pick(s, openCities(s)); e.g = pick(s, Object.keys(CITIES[e.c][d.city])); if (s.ev.some(q => q.c === e.c && q.g === e.g)) return; }
  if (d.place) { e.c = pick(s, openCities(s).filter(c => PIRATES.risk[c] > 0)); if (!e.c) return; }
  if (k === 'fire') { const b = pick(s, s.b.filter(burnable)); b.fire = 0.01; b.wet = 0; e.id = b.id; e.n = 1; e.lost = 0; }
  if (k === 'plague') { const h = s.b.filter(b => BUILDINGS[b.k].house && !b.ruin && !(b.imm > s.day)); if (!h.length) return; for (let i = 0; i < 1 + s.pop / 250; i++) { const b = pick(s, h); b.sick = DISASTER.sick.days; e.id = b.id; } }
  if (k === 'settlers') { e.n = Math.round(Math.min(free, Math.max(5, s.pop * 0.06))); s.pop += e.n; } else s.ev.push(e);
  ev.push({ e: 'event', ...e });
}
// ---------- 火災與疾病 ----------
export const burnable = b => !b.ruin && !(b.fire > 0) && !!(BUILDINGS[b.k].house || (BUILDINGS[b.k].out && !DISASTER.fire.safe.includes(b.k)));
export const burning = s => s.b.filter(b => b.fire > 0);
export const sickHomes = s => s.b.filter(b => b.sick > 0);
export const doctorCost = s => Math.max(30, Math.round(s.pop * sickShare(s) * DISASTER.sick.pay));
const cure = (s, b) => { b.sick = 0; b.imm = s.day + DISASTER.sick.immune; };
export function callDoctor(s) { const v = doctorCost(s), a = sickHomes(s); if (!a.length || s.gold < v) return false; s.gold -= v; s.stat.cured++; for (const b of a) cure(s, b); s.ev = s.ev.filter(e => e.k !== 'plague'); return true; }
/** 花錢請人幫忙，馬上撲滅所有的火 */
export const fireCost = s => burning(s).length * DISASTER.fire.pay;
export function putOut(s) { const v = fireCost(s), a = burning(s); if (!a.length || s.gold < v) return false; s.gold -= v; for (const b of a) b.fire = b.wet = 0; return true; }
export const repairCost = b => { const d = BUILDINGS[b.k], f = DISASTER.fire.fix; return { gold: Math.ceil(d.cost * f), mat: Object.fromEntries(Object.entries(d.mat).map(([g, n]) => [g, Math.ceil(n * f)])) }; };
export function repair(s, id) { const b = s.b.find(q => q.id === id); if (!b?.ruin) return false; const c = repairCost(b); if (!canPay(s, c.gold, c.mat)) return false; pay(s, c.gold, c.mat); b.ruin = 0; b.stop = null; return true; }
function disasters(s, dt, ev) {
  const fire = s.ev.find(e => e.k === 'fire'), sick = s.ev.find(e => e.k === 'plague'), box = b => ({ c: b.c, r: b.r, w: BUILDINGS[b.k].w, h: BUILDINGS[b.k].h });
  if (fire) {
    const F = DISASTER.fire, D = F.douse, wet = weather(s) === 'rain' || weather(s) === 'snow';
    for (const b of burning(s)) {
      const st = covered(s, b, '消防站'), well = covered(s, b, '水井');
      b.wet = (b.wet || 0) + (D.none + (well ? D.well : 0) + (st ? D.station : 0) + (wet ? D.rain : 0)) * dt; b.fire += F.burn * (well || st ? 0.5 : 1) * dt;
      if (b.wet >= 1) { b.fire = b.wet = 0; continue; }
      if (b.fire >= 1) { b.fire = b.wet = b.sick = 0; b.ruin = 1; b.box = 0; b.inb = {}; fire.lost++; ev.push({ e: 'burnt', k: b.k, id: b.id }); }
      if (fire.n < F.most) for (const q of s.b) if (burnable(q) && gap(box(b), box(q)) <= 1 && rnd(s) < F.spread * (q.k === '磚屋' ? 0.5 : 1) * (covered(s, q, '消防站') ? 0.15 : 1) * dt) { q.fire = 0.01; q.wet = 0; fire.n++; if (fire.n >= F.most) break; }
    }
    if (!burning(s).length) { s.ev = s.ev.filter(e => e !== fire); if (!fire.lost) s.stat.saved++; ev.push({ ...fire, e: 'eventEnd' }); }
  }
  if (sick) {
    const S = DISASTER.sick, big = has(s, '醫院') ? 2 : 1, homes = s.b.filter(b => BUILDINGS[b.k].house && !b.ruin);
    for (const b of sickHomes(s)) {
      const doc = covered(s, b, '診所'); b.sick -= dt * big * (doc ? (lacks(s, 'clinic') ? 1.5 : 3) : 1); if (b.sick <= 0) { cure(s, b); continue; }
      for (const q of homes) if (!(q.sick > 0) && !(q.imm > s.day) && dist(b, q) <= S.range && rnd(s) < S.spread * (doc ? 0.3 : 1) * (covered(s, q, '水井') ? 1 : 1.5) * dt) q.sick = S.days;
    }
    if (!sickHomes(s).length) { s.ev = s.ev.filter(e => e !== sick); ev.push({ ...sick, e: 'eventEnd' }); }
  }
}
/** 只訂玩家拿得到的商品：有生產、有庫存，或能從別的城鎮買到 */
function newOrder(s, ev) {
  const all = []; const r = rates(s);
  for (const c of openCities(s)) for (const g in CITIES[c].wants) if (!s.orders.some(o => o.c === c && o.g === g)) {
    const src = r.make[g] > r.use[g] ? 3 : s.st[g] > 30 ? 2 : Object.keys(CITIES).some(q => CITIES[q].sells[g] && cityOpen(s, q)) ? 1 : 0; for (let i = 0; i < src; i++) all.push([c, g, src]);
  }
  if (!all.length) return; const [c, g, src] = pick(s, all), base = CITIES[c].wants[g][1] * mark(s, c, g) * level(s).sell;
  const most = Math.min(cargo(s), src === 3 ? Math.max(10, (r.make[g] - r.use[g]) * 12 + s.st[g] * 0.4) : 25), n = Math.max(5, Math.round(most * (0.45 + rnd(s) * 0.55) / 5) * 5), pay = Math.round(base * Math.max(ORDER_RULES.rate, wantRate(s, c, g) * 1.15));
  const o = { id: s.nid++, c, g, n, got: 0, pay, bonus: Math.round(n * pay * ORDER_RULES.bonus / 10) * 10, due: s.day + CITIES[c].days / 2 + (src === 1 ? 8 : 0) + between(s, ORDER_RULES.slack) }; s.orders.push(o); ev.push({ e: 'order', ...o });
}
function chance(s, ev) {
  for (const e of s.ev) if (s.day >= e.until) ev.push({ ...e, e: 'eventEnd' });
  s.ev = s.ev.filter(e => s.day < e.until);
  if (s.day >= s.nextEv) { s.nextEv = s.day + between(s, EVENT_RULES.gap) * (scene(s)?.gap || 1); if (s.ev.length < EVENT_RULES.max) startEvent(s, ev); }
  for (const o of s.orders) if (s.day > o.due) s.stat.streak = 0, ev.push({ e: 'orderLate', c: o.c, g: o.g, got: o.got });
  s.orders = s.orders.filter(o => s.day <= o.due);
  if (s.day >= s.nextOrd) { s.nextOrd = s.day + between(s, ORDER_RULES.gap) * (scene(s)?.order || 1); if (s.orders.length < ORDER_RULES.max + has(s, '交易所')) newOrder(s, ev); }
}
// ---------- 目標 ----------
export const chapter = s => (scene(s) ? undefined : CHAPTERS[s.ch]);
export const goal = s => chapter(s)?.goals.find(g => !s.done[g.id]);
function goals(s, ev) {
  if (Math.floor(s.day * 2) !== s.chk) { s.comfort = comfort(s); s.chk = Math.floor(s.day * 2); const C = cap(s); for (const a of ACHIEVEMENTS) if (!s.ach[a.id] && a.ok(s, C)) { s.ach[a.id] = Math.floor(s.day) + 1; ev.push({ e: 'ach', id: a.id, t: a.t }); } }
  const q = scene(s);
  if (q && !s.result) { const win = q.goals.every(g => g.ok(s)); if (win || s.day >= q.days) { s.result = { win, day: Math.ceil(s.day), star: win ? q.star(s) : 0 }; ev.push({ e: 'scene', ...s.result }); } }
  const c = chapter(s); if (!c) return;
  for (const g of c.goals) if (!s.done[g.id] && g.ok(s)) { s.done[g.id] = 1; s.gold += g.gold; ev.push({ e: 'goal', id: g.id, t: g.t, gold: g.gold }); }
  if (c.goals.every(g => s.done[g.id])) { s.gold += c.gold; s.ch++; ev.push({ e: 'chapter', name: c.name, gold: c.gold, next: chapter(s)?.name }); }
}

// ---------- 時間前進 ----------
const ORDER = ['礦場', '採沙場', '獵場', '乳牛場', '葡萄園', '漁寮', '菜園', '麥田', '伐木場', '牧場', '黏土坑', '採石場', '織布坊', '裁縫鋪', '磨坊', '麵包坊', '木桶坊', '啤酒坊', '磚窯', '陶坊', '冶煉廠', '鐵匠鋪', '玻璃坊', '乳酪坊', '酒莊', '蠟燭坊', '藥坊', '鞋鋪', '燈匠鋪', '家具坊'];
export function step(s, dt) {
  const ev = [], e = efficiency(s); s.day += dt;
  const by = {}; for (const b of s.b) (by[b.k] ??= []).push(b);
  for (const k of ORDER) for (const b of by[k] || []) {
    const d = BUILDINGS[k], g = d.out[0], r = d.out[1] * makeRate(s, b);
    if (b.off) { b.stop = 'off'; continue; }
    if (idle(s, b)) { b.stop = b.ruin ? 'ruin' : b.fire > 0 ? 'fire' : 'winter'; continue; }
    let f = e * dt, why = null; const most = boxCap(b), gap = (most - (b.box ??= 0)) / r; b.inb ??= {};
    if (gap <= 1e-6) { f = 0; why = s.st[g] >= limit(s, g) - 1 ? 'full' : room(s) < 1 ? 'room' : 'haul'; } else f = Math.min(f, gap);
    if (f > 0) for (const i in d.inp) { const m = (b.inb[i] || 0) / d.inp[i]; if (m < f * 0.2) why = s.st[i] < 1 ? i : 'input'; f = Math.min(f, m); }
    if (f > 0) { for (const i in d.inp) b.inb[i] = Math.max(0, b.inb[i] - d.inp[i] * f); b.box += r * f; }
    b.stop = why; if (why !== 'full' && why !== 'room' && e > 0) b.run = (b.run ?? 1) + (f / (e * dt) - (b.run ?? 1)) * Math.min(1, dt);
  }
  haul(s, dt); mending(s, dt);
  // 居民
  const act = activeNeeds(s), miss = []; s.srv ??= {};
  for (const n of act) {
    const x = n.use * s.pop / 100 * dt * useRate(s, n.g), y = Math.min(x, s.st[n.g]); s.st[n.g] -= y;
    const v = s.srv[n.g] = (s.srv[n.g] ?? 1) + ((y / x) - (s.srv[n.g] ?? 1)) * Math.min(1, dt * 2); // 半天左右的平均
    if (v < POP.servedOk) miss.push(n.g);
  }
  for (const g of miss) if (!s.miss.includes(g) && s.day - ((s.low ??= {})[g] ?? -9) > 3) { const basic = !!NEEDS.find(n => n.g === g).basic; if (basic) { s.stat.outs++; s.cold = 1; } ev.push({ e: 'out', g, basic }); }
  for (const g of miss) (s.low ??= {})[g] = s.day; // 三天內重複缺貨只提醒一次
  s.miss = miss; s.sat = 1 - miss.length / act.length;
  const H = housing(s), bad = miss.some(g => NEEDS.find(n => n.g === g).basic), before = s.pop;
  if (bad || s.pop > H) s.pop = Math.max(POP.min, s.pop * (1 - POP.shrink * level(s).shrink * dt));
  else if (!miss.length) s.pop = Math.min(H, s.pop + (POP.base + s.pop * POP.grow) * growRate(s) * dt);
  for (const n of NEEDS) if (before < n.from && s.pop >= n.from && !s.over[n.g]) { s.over[n.g] = 1; ev.push({ e: 'need', g: n.g, basic: n.basic }); }
  s.gold = Math.max(0, s.gold + (taxes(s) - wages(s)) * dt);
  // 週邊城鎮：有供應就成長，沒人供應就衰退
  for (const c in CITIES) {
    if (!cityOpen(s, c)) continue;
    const d = CITIES[c], q = s.city[c]; let share = 0, n = 0;
    for (const g in d.wants) { const u = d.wants[g][0] * q.pop / 100; q.s[g] = Math.max(0, q.s[g] - u * dt); share += Math.min(1, q.s[g] / (u * 5)); n++; }
    for (const g in d.sells) q.t[g] = Math.min(sellCap(s, c, g), q.t[g] + (cityEvent(s, c, g, 'scarce') ? 0 : d.sells[g][0]) * q.pop / 100 * dt);
    q.share = share / n; const was = q.dir || 0; q.dir = q.share >= CITY.growAt ? 1 : q.share < CITY.shrinkAt ? -1 : 0;
    if (q.dir > 0) q.pop = Math.min(d.max, q.pop * (1 + CITY.grow * (has(s, '港灣女神像') ? 2 : 1) * dt)); else if (q.dir < 0) q.pop = Math.max(d.pop * CITY.floor, q.pop * (1 - CITY.shrink * dt));
    if (q.dir < 0 && was >= 0) ev.push({ e: 'city', c });
  }
  const now = seasonIndex(s);
  if (now !== s.sea) { if (s.sea === 3 && !s.cold && s.pop >= 40) s.stat.winters++; s.cold = miss.length && now === 3 ? 1 : 0; s.sea = now; ev.push({ e: 'season', i: now }); }
  disasters(s, dt, ev); moveShips(s, dt, ev); chance(s, ev); goals(s, ev);
  return ev;
}

/** 讀檔時補上新版欄位；壞掉的存檔回傳 null */
export function load(o) {
  if (!o || o.v !== 1 || !Array.isArray(o.b) || !Array.isArray(o.ships) || !(o.pop > 0) || !(o.gold >= 0)) return null;
  if (o.cfg && !(LEVELS[o.cfg.level] && STARTS[o.cfg.start] && LANDS[o.cfg.land] && o.cfg.land_seed > 0)) return null;
  if (o.cfg?.scene && !SCENES[o.cfg.scene]) return null;
  const late = names.filter(g => !(g in (o.st || {}))); // 這份存檔當時還沒有的商品
  const n = newGame(o.cfg?.land_seed || 1, { ...DEFAULTS, ...o.cfg }), s = { ...n, ...o, city: { ...n.city } };
  for (const c in n.city) { const q = o.city?.[c]; if (q?.pop > 0) s.city[c] = { ...n.city[c], ...q, s: { ...n.city[c].s, ...q.s }, t: { ...n.city[c].t, ...q.t } }; }
  if (o.yr0 === undefined) { s.yr0 = s.day; s.sea = 0; } // 沒有四季的舊存檔從春天開始
  s.stat = { ...n.stat, ...o.stat }; if (o.stat?.outs === undefined) s.stat.outs = 1; // 舊存檔沒有紀錄，不算「從不挨餓」
  if (!o.done) { // 0.2 以前的存檔：把舊目標換成新的章節，已領過的不再發
    for (let i = 0; i < (o.mission || 0); i++) s.done['m' + i] = 1; delete s.mission;
    s.nextEv = s.day + 4; s.nextOrd = s.day + 1; while (chapter(s)?.goals.every(g => s.done[g.id])) s.ch++;
  }
  s.ev = s.ev.filter(e => EVENTS[e.k]); s.orders = s.orders.filter(o => CITIES[o.c]?.wants[o.g]);
  if (!PORTS[s.lv] || s.b.some(b => !BUILDINGS[b.k])) return null;
  if (s.ships.some(h => h.k && !SHIPS[h.k])) return null;
  s.ships = s.ships.map((h, i) => ({ ...newShip(i), ...h }));
  if (!Array.isArray(o.veins)) { // 1.6 以前沒有礦脈：補在空地上，已經蓋好的原料建築保留原本的產量
    s.veins = null; for (const b of s.b) if (SITE[b.k]) b.site ??= SITE[b.k][3] ? (['採沙場', '採石場', '黏土坑'].includes(b.k) && touching(s, b, SITE[b.k][0] === 'clay' ? 'rock' : SITE[b.k][0]) ? SITE[b.k][1] : 0) : siteBonus(s, b);
    s.veins = veins(s, s.b); s.news = 3;
  }
  s.comfort = comfort(s); if (!Array.isArray(o.men)) { setup(s); s.gift = 2; } // 還沒有搬運的舊存檔：門口放滿原料，送兩座小倉庫
  for (const g of names) if (!(s.st[g] >= 0)) s.st[g] = 0;
  if (!o.lim) { s.gift = Math.max(s.gift, Math.ceil((used(s) * 1.05 - cap(s)) / BUILDINGS.小倉庫.room)); } // 還沒有總容量的舊存檔：不夠放就送小倉庫
  if (late.includes('麵粉')) { // 1.5 以前只有 20 種商品：新容量剛好分給新商品，送一批原料，過幾天才開始維修
    s.grace = s.day + GRACE; s.news = 2; const r = s.pop / 100;
    s.st.麵粉 = Math.ceil(r * 1.2 * 12); s.st.玻璃 += 20; if (s.pop >= 260) s.st.木桶 = Math.ceil(r * 2.4);
    for (const b of s.b) if (b.inb && BUILDINGS[b.k].out) { const old = b.inb; b.inb = Object.fromEntries(Object.entries(BUILDINGS[b.k].inp || {}).map(([g, n]) => [g, old[g] ?? n * 3])); }
    if (o.lim && late.length) { const free = spare(s) + late.reduce((n, g) => n + (s.lim[g] || 0), 0); if (free >= 0 && Object.keys(GOODS).every(g => late.includes(g) || s.lim[g] >= 0)) for (const g of late) s.lim[g] = Math.floor(free / late.length); }
  }
  if (o.lim && late.length === 1 && late[0] === '鐵礦石') { const x = Math.floor(cap(s) / names.length), free = Math.min(x, Math.max(0, spare(s))), take = Math.min(x - free, Math.floor(s.lim.鐵 / 2)); s.lim.鐵 -= take; s.lim.鐵礦石 = free + take; } // 先用未分配的容量，不夠再和鐵平分
  if (!o.lim || names.some(g => !(s.lim[g] >= 0)) || spare(s) < 0) { s.lim = {}; keepLimits(s); s.news ||= 1; } // 上限加起來還不等於總容量的舊存檔
  return s;
}
export const NEEDS_BY_NAME = Object.fromEntries(NEEDS.map(n => [n.g, n]));
/** 哪一種建築生產這個商品 */
export const makerOf = g => Object.keys(BUILDINGS).find(k => BUILDINGS[k].out?.[0] === g);
/** 哪一個城鎮賣這個商品：先找已開放的，再找最近的 */
export const sellerOf = (g, s) => Object.keys(CITIES).filter(c => CITIES[c].sells[g]).sort((a, b) => (s ? cityOpen(s, b) - cityOpen(s, a) : 0) || CITIES[a].days - CITIES[b].days)[0];
