// 遊戲規則。不碰畫面，所以可以在 Node 裡測試與模擬。
import { GOODS, NEEDS, POP, BUILDINGS, WORKERS, PORTS, SHIP_COST, SHIP_NAMES, CITIES, CITY, MAP, START, MISSIONS, MAX_POP, PRICE } from './data.js';

export const names = Object.keys(GOODS);

export function newGame() {
  const s = { v: 1, day: 0, gold: START.gold, pop: START.pop, lv: 1, st: {}, b: [], nid: 1, ships: [], city: {}, mission: 0, over: {}, stat: { trips: 0, earned: 0 }, sat: 1, miss: [] };
  for (const g of names) s.st[g] = START.st[g] || 0;
  for (const c in CITIES) {
    const d = CITIES[c], q = s.city[c] = { pop: d.pop, s: {}, t: {}, share: 0.5 };
    for (const g in d.wants) q.s[g] = d.wants[g][0] * d.pop / 100 * CITY.stockDays * 0.5;
    for (const g in d.sells) q.t[g] = d.sells[g][0] * d.pop / 100 * CITY.stockDays;
  }
  s.ships.push(newShip(0));
  place(s, '木屋', 10, 20, true); place(s, '木屋', 14, 20, true); place(s, '漁寮', 14, 25, true);
  return s;
}
const newShip = i => ({ n: SHIP_NAMES[i], city: null, t: 0, sold: false, sell: {}, buy: {}, load: {}, back: {}, rep: false, plan: null, last: null });

// ---------- 查詢 ----------
export const cap = s => PORTS[s.lv].cap;
export const cargo = s => PORTS[s.lv].cargo;
export const count = (s, k) => s.b.reduce((n, b) => n + (b.k === k), 0);
export const housing = s => Math.min(MAX_POP, s.b.reduce((n, b) => n + (BUILDINGS[b.k].house || 0), 0));
export const jobs = s => s.b.reduce((n, b) => n + (BUILDINGS[b.k].out && !b.off ? WORKERS : 0), 0);
export const workers = s => Math.floor(s.pop * POP.workers);
export const efficiency = s => Math.min(1, s.pop * POP.workers / Math.max(1, jobs(s)));
export const taxes = s => POP.tax * s.pop * s.sat;
export const wages = s => s.b.reduce((n, b) => n + (BUILDINGS[b.k].out && !b.off ? POP.upkeep[s.lv] : 0), 0);
export const activeNeeds = s => NEEDS.filter(n => s.pop >= n.from);

/** 理論上的每天產量與消耗，給畫面顯示用 */
export function rates(s) {
  const make = {}, use = {}, e = efficiency(s);
  for (const g of names) make[g] = use[g] = 0;
  for (const b of s.b) {
    const d = BUILDINGS[b.k];
    if (!d.out || b.off) continue;
    const r = b.stop && b.stop !== 'full' ? 0 : e;
    make[d.out[0]] += d.out[1] * r;
    for (const g in d.inp) use[g] += d.inp[g] * r;
  }
  for (const n of activeNeeds(s)) use[n.g] += n.use * s.pop / 100;
  return { make, use };
}
export function canPay(s, cost, mat = {}) { return s.gold >= cost && Object.keys(mat).every(g => s.st[g] >= mat[g]); }
export function lacking(s, cost, mat = {}) {
  const a = [];
  if (s.gold < cost) a.push('金幣');
  for (const g in mat) if (s.st[g] < mat[g]) a.push(g);
  return a;
}
function pay(s, cost, mat = {}) { s.gold -= cost; for (const g in mat) s.st[g] -= mat[g]; }

// ---------- 建造 ----------
export const isRoad = (c, r) => MAP.roadCols.includes(c) || MAP.roadRows.includes(r);
export function occupied(s, skip) {
  const o = new Map();
  for (const b of s.b) if (b !== skip) { const d = BUILDINGS[b.k]; for (let i = 0; i < d.w; i++) for (let j = 0; j < d.h; j++) o.set((b.c + i) + ',' + (b.r + j), b); }
  return o;
}
export function fits(s, k, c, r, o = occupied(s)) {
  const d = BUILDINGS[k];
  for (let i = 0; i < d.w; i++) for (let j = 0; j < d.h; j++) {
    const x = c + i, y = r + j;
    if (x < 0 || y < 0 || x >= MAP.cols || y >= MAP.rows || isRoad(x, y) || o.has(x + ',' + y)) return false;
  }
  return true;
}
/** 離指定位置最近、可以蓋的地方。優先對齊街區，避免留下零碎空格 */
export function findSpot(s, k, c0, r0) {
  const o = occupied(s), d = BUILDINGS[k]; let best = null, bd = 1e9;
  for (let r = 0; r < MAP.rows; r++) for (let c = 0; c < MAP.cols; c++) {
    if (!fits(s, k, c, r, o)) continue;
    const br = r % 5 % 2, bc = (c % 7) % 2 && d.w % 2 === 0;
    const q = Math.hypot(c + d.w / 2 - c0, r + d.h / 2 - r0) + (br ? 3 : 0) + (bc ? 2 : 0);
    if (q < bd) { bd = q; best = { c, r }; }
  }
  return best;
}
export const unlocked = (s, k) => s.pop >= BUILDINGS[k].pop - 0.5 || count(s, k) > 0;
export function place(s, k, c, r, free) {
  const d = BUILDINGS[k];
  if (!fits(s, k, c, r)) return false;
  if (!free) { if (d.upgradeOf || !unlocked(s, k) || !canPay(s, d.cost, d.mat)) return false; pay(s, d.cost, d.mat); }
  s.b.push({ id: s.nid++, k, c, r }); return true;
}
export function upgradeHouse(s, id) {
  const d = BUILDINGS.磚屋, b = s.b.find(x => id ? x.id === id : x.k === '木屋');
  if (!b || b.k !== '木屋' || !unlocked(s, '磚屋') || !canPay(s, d.cost, d.mat)) return false;
  pay(s, d.cost, d.mat); b.k = '磚屋'; return true;
}
export function demolish(s, id) {
  const i = s.b.findIndex(b => b.id === id); if (i < 0) return false;
  const d = BUILDINGS[s.b[i].k];
  s.gold += Math.floor(d.cost / 2);
  for (const g in d.mat) s.st[g] = Math.min(cap(s), s.st[g] + Math.floor(d.mat[g] / 2));
  s.b.splice(i, 1); return true;
}
export function upgradePort(s) {
  const p = PORTS[s.lv + 1];
  if (!p || s.pop < p.pop - 0.5 || !canPay(s, p.cost, p.mat)) return false;
  pay(s, p.cost, p.mat); s.lv++; return true;
}
export function buyShip(s) {
  if (s.ships.length >= PORTS[s.lv].ships || !canPay(s, SHIP_COST.cost, SHIP_COST.mat)) return false;
  pay(s, SHIP_COST.cost, SHIP_COST.mat); s.ships.push(newShip(s.ships.length)); return true;
}

// ---------- 貿易 ----------
const wantCap = (s, c, g) => CITIES[c].wants[g][0] * s.city[c].pop / 100 * CITY.stockDays;
const sellCap = (s, c, g) => CITIES[c].sells[g][0] * s.city[c].pop / 100 * CITY.stockDays;
/** 城市收購 n 件的總價。庫存越多，出價越低 */
export function sellValue(s, c, g, n) {
  const base = CITIES[c].wants[g][1], m = wantCap(s, c, g); let q = s.city[c].s[g], v = 0;
  for (let i = 0; i < n; i++, q++) v += base * PRICE.want(q / m);
  return v;
}
export function buyCost(s, c, g, n) {
  const base = CITIES[c].sells[g][1], m = sellCap(s, c, g); let q = s.city[c].t[g], v = 0;
  for (let i = 0; i < n; i++, q--) v += base * PRICE.sell(q / m);
  return v;
}
/** 現在的價格倍率，1 是平常價 */
export const wantRate = (s, c, g) => PRICE.want(s.city[c].s[g] / wantCap(s, c, g));
export const sellRate = (s, c, g) => PRICE.sell(s.city[c].t[g] / sellCap(s, c, g));
export const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
export const cityOpen = (s, c) => s.lv >= CITIES[c].lv;

/** 每種商品建議留多少在倉庫 */
export function reserve(s, g, r = rates(s)) {
  let n = r.use[g] * 15;
  for (const x of NEEDS) if (x.g === g && s.pop < x.from && s.pop >= x.from * 0.8) n = Math.max(n, x.use * x.from / 100 * 15);
  if (g === '木材') n = Math.max(n, 50);
  if (s.pop >= 150 && (g === '磚塊' || g === '石材')) n = Math.max(n, s.lv >= 3 && s.pop >= 450 && s.lv < 4 ? 90 : 45);
  if (g === '工具' && s.lv < 4) n = Math.max(n, s.lv === 2 ? 12 : 42);
  if (g === '玻璃' && s.lv >= 3) n = Math.max(n, 15);
  return Math.min(Math.ceil(n), cap(s) * 0.8);
}
/** 途中的進口量，避免重複買 */
const incoming = (s, g, skip) => s.ships.reduce((n, h) => n + (h !== skip && h.city ? (h.sold ? h.back[g] || 0 : h.buy[g] || 0) : 0), 0);

/** 幫玩家安排一趟：賣多的，買缺的 */
export function suggest(s, c, ship) {
  const r = rates(s), d = CITIES[c], max = cargo(s), sell = {}, buy = {}; let sp = max;
  const cand = Object.keys(d.wants).map(g => [g, Math.floor(s.st[g] - reserve(s, g, r))]).filter(x => x[1] >= 1);
  const step = 5, taken = {};
  while (sp > 0) { // 每次把下 5 件放到最賺的商品
    let best = null, bv = 0;
    for (const [g, n] of cand) {
      const have = taken[g] || 0, k = Math.min(step, sp, n - have); if (k <= 0) continue;
      const v = (sellValue(s, c, g, have + k) - sellValue(s, c, g, have)) / k;
      if (v > bv && v >= d.wants[g][1] * 0.45) { bv = v; best = [g, k]; }
    }
    if (!best) break; taken[best[0]] = (taken[best[0]] || 0) + best[1]; sp -= best[1];
  }
  for (const g in taken) sell[g] = taken[g];
  let rev = 0; for (const g in sell) rev += sellValue(s, c, g, sell[g]);
  let bud = s.gold * 0.5 + rev * 0.6; // 留一些錢蓋房子和發薪資
  sp = max;
  const lack = Object.keys(d.sells).map(g => {
    const need = reserve(s, g, r) * (r.make[g] >= r.use[g] && r.use[g] > 0 ? 0.5 : 2);
    return [g, Math.floor(Math.min(need, cap(s)) - s.st[g] - incoming(s, g, ship)), need];
  }).filter(x => x[1] > 0).sort((a, b) => b[1] / b[2] - a[1] / a[2]);
  for (const [g, n] of lack) {
    let k = Math.min(n, sp, Math.floor(s.city[c].t[g]), Math.ceil(max * 0.6)); while (k > 0 && buyCost(s, c, g, k) > bud) k -= Math.max(1, k >> 3);
    if (k > 0) { buy[g] = k; sp -= k; bud -= buyCost(s, c, g, k); }
  }
  return { sell, buy };
}
export function estimate(s, c, sell, buy) {
  let inc = 0, out = 0;
  for (const g in sell) inc += sellValue(s, c, g, sell[g]);
  for (const g in buy) out += buyCost(s, c, g, Math.min(buy[g], Math.floor(s.city[c].t[g])));
  return { inc: Math.round(inc), out: Math.round(out) };
}
/** rep: false 不重複、'same' 重複同樣貨物、'auto' 每趟重新安排 */
export function sail(s, ship, c, sell, buy, rep = false) {
  if (ship.city || !cityOpen(s, c)) return false;
  const load = {}; let sp = cargo(s);
  for (const g in sell) { const n = Math.min(Math.floor(sell[g]), Math.floor(s.st[g]), sp); if (n > 0 && CITIES[c].wants[g]) { load[g] = n; s.st[g] -= n; sp -= n; } }
  const b = {}; sp = cargo(s);
  for (const g in buy) { const n = Math.min(Math.floor(buy[g]), sp); if (n > 0 && CITIES[c].sells[g]) { b[g] = n; sp -= n; } }
  if (!sum(load) && !sum(b)) return false;
  Object.assign(ship, { city: c, t: 0, sold: false, load, buy: b, back: {}, rep, plan: { c, sell: { ...sell }, buy: { ...buy } }, inc: 0, out: 0 });
  return true;
}
function trade(s, h) {
  const c = h.city, q = s.city[c];
  for (const g in h.load) { h.inc += sellValue(s, c, g, h.load[g]); q.s[g] += h.load[g]; }
  s.gold += h.inc; h.load = {};
  for (const g in h.buy) {
    let n = Math.min(h.buy[g], Math.floor(q.t[g])); while (n > 0 && buyCost(s, c, g, n) > s.gold) n--;
    if (n > 0) { const v = buyCost(s, c, g, n); s.gold -= v; h.out += v; q.t[g] -= n; h.back[g] = n; }
  }
  h.sold = true;
}
function moveShips(s, dt, ev) {
  for (const h of s.ships) {
    if (h.city) {
      const D = CITIES[h.city].days; h.t += dt;
      if (!h.sold && h.t >= D / 2) trade(s, h);
      if (h.t >= D) {
        for (const g in h.back) s.st[g] = Math.min(cap(s), s.st[g] + h.back[g]);
        s.stat.trips++; s.stat.earned += h.inc - h.out;
        h.last = { c: h.city, inc: Math.round(h.inc), out: Math.round(h.out), back: h.back };
        ev.push({ e: 'home', ship: h.n, ...h.last, rep: h.rep });
        h.city = null; h.t = 0; h.wait = 0;
      }
    } else if (h.rep && h.plan) { // 自動航線：貨不夠時在港口等
      h.wait = (h.wait || 0) - dt; if (h.wait > 0) continue; h.wait = 0.5;
      const c = h.plan.c;
      if (h.rep === 'auto') { const p = suggest(s, c, h); if (sum(p.sell) + sum(p.buy) >= Math.min(20, cargo(s) / 2)) sail(s, h, c, p.sell, p.buy, 'auto'); }
      else {
        const r = rates(s), plan = h.plan, sell = {}, buy = {};
        for (const g in plan.sell) { const n = Math.min(plan.sell[g], Math.floor(s.st[g] - r.use[g] * 10)); if (n > 0) sell[g] = n; }
        for (const g in plan.buy) { const n = Math.min(plan.buy[g], Math.floor(cap(s) - s.st[g])); if (n > 0) buy[g] = n; }
        const full = sum(plan.sell);
        if ((!full || sum(sell) >= full * 0.5) && sail(s, h, c, sell, buy, 'same')) h.plan = plan;
      }
    }
  }
}

// ---------- 時間前進 ----------
const ORDER = ['漁寮', '菜園', '麥田', '伐木場', '牧場', '黏土坑', '採石場', '織布坊', '裁縫鋪', '麵包坊', '啤酒坊', '磚窯', '陶坊', '鐵匠鋪', '家具坊'];
export function step(s, dt) {
  const ev = [], e = efficiency(s), C = cap(s); s.day += dt;
  const by = {}; for (const b of s.b) (by[b.k] ??= []).push(b);
  for (const k of ORDER) for (const b of by[k] || []) {
    const d = BUILDINGS[k], [g, r] = d.out;
    if (b.off) { b.stop = 'off'; continue; }
    let f = e * dt, why = null; const room = (C - s.st[g]) / r;
    if (room <= 1e-6) { f = 0; why = 'full'; } else f = Math.min(f, room);
    if (f > 0) for (const i in d.inp) { const m = s.st[i] / d.inp[i]; if (m < f * 0.2) why = i; f = Math.min(f, m); }
    if (f > 0) { for (const i in d.inp) s.st[i] = Math.max(0, s.st[i] - d.inp[i] * f); s.st[g] += r * f; }
    b.stop = why;
  }
  // 居民
  const act = activeNeeds(s), miss = []; s.srv ??= {};
  for (const n of act) {
    const x = n.use * s.pop / 100 * dt, y = Math.min(x, s.st[n.g]); s.st[n.g] -= y;
    const v = s.srv[n.g] = (s.srv[n.g] ?? 1) + ((y / x) - (s.srv[n.g] ?? 1)) * Math.min(1, dt * 2); // 半天左右的平均
    if (v < POP.servedOk) miss.push(n.g);
  }
  for (const g of miss) if (!s.miss.includes(g)) ev.push({ e: 'out', g, basic: NEEDS.find(n => n.g === g).basic });
  s.miss = miss; s.sat = 1 - miss.length / act.length;
  const H = housing(s), bad = miss.some(g => NEEDS.find(n => n.g === g).basic), before = s.pop;
  if (bad || s.pop > H) s.pop = Math.max(POP.min, s.pop * (1 - POP.shrink * dt));
  else if (!miss.length) s.pop = Math.min(H, s.pop + (POP.base + s.pop * POP.grow) * dt);
  for (const n of NEEDS) if (before < n.from && s.pop >= n.from && !s.over[n.g]) { s.over[n.g] = 1; ev.push({ e: 'need', g: n.g, basic: n.basic }); }
  s.gold = Math.max(0, s.gold + (taxes(s) - wages(s)) * dt);
  // 週邊城鎮：有供應就成長，沒人供應就衰退
  for (const c in CITIES) {
    if (!cityOpen(s, c)) continue;
    const d = CITIES[c], q = s.city[c]; let share = 0, n = 0;
    for (const g in d.wants) { const u = d.wants[g][0] * q.pop / 100; q.s[g] = Math.max(0, q.s[g] - u * dt); share += Math.min(1, q.s[g] / (u * 5)); n++; }
    for (const g in d.sells) q.t[g] = Math.min(sellCap(s, c, g), q.t[g] + d.sells[g][0] * q.pop / 100 * dt);
    q.share = share / n; const was = q.dir || 0; q.dir = q.share >= CITY.growAt ? 1 : q.share < CITY.shrinkAt ? -1 : 0;
    if (q.dir > 0) q.pop = Math.min(d.max, q.pop * (1 + CITY.grow * dt)); else if (q.dir < 0) q.pop = Math.max(d.pop * CITY.floor, q.pop * (1 - CITY.shrink * dt));
    if (q.dir < 0 && was >= 0) ev.push({ e: 'city', c });
  }
  moveShips(s, dt, ev);
  const m = MISSIONS[s.mission];
  if (m && m.ok(s)) { s.gold += m.gold; s.mission++; ev.push({ e: 'mission', t: m.t, gold: m.gold, last: s.mission === MISSIONS.length }); }
  return ev;
}

/** 讀檔時補上新版欄位；壞掉的存檔回傳 null */
export function load(o) {
  if (!o || o.v !== 1 || !Array.isArray(o.b) || !Array.isArray(o.ships) || !(o.pop > 0) || !(o.gold >= 0)) return null;
  const n = newGame(), s = { ...n, ...o, city: { ...n.city } };
  for (const c in n.city) { const q = o.city?.[c]; if (q?.pop > 0) s.city[c] = { ...n.city[c], ...q, s: { ...n.city[c].s, ...q.s }, t: { ...n.city[c].t, ...q.t } }; }
  if (!PORTS[s.lv] || s.b.some(b => !BUILDINGS[b.k])) return null;
  for (const g of names) if (!(s.st[g] >= 0)) s.st[g] = 0;
  return s;
}
export const NEEDS_BY_NAME = Object.fromEntries(NEEDS.map(n => [n.g, n]));
/** 哪一種建築生產這個商品 */
export const makerOf = g => Object.keys(BUILDINGS).find(k => BUILDINGS[k].out?.[0] === g);
/** 哪一個城鎮賣這個商品：先找已開放的，再找最近的 */
export const sellerOf = (g, s) => Object.keys(CITIES).filter(c => CITIES[c].sells[g]).sort((a, b) => (s ? cityOpen(s, b) - cityOpen(s, a) : 0) || CITIES[a].days - CITIES[b].days)[0];
