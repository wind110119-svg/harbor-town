// 搬運：產品從工坊門口搬進倉庫，原料從倉庫搬到工坊門口。單位是格和遊戲天，不碰畫面。
import { MAP, BUILDINGS, HAUL, WORKERS } from './data.js';
import { limit, space, efficiency, makeRate, idle, canPay, pay, ROADS } from './engine.js';

// ---------- 路線 ----------
const COLS = MAP.roadCols.map(c => c + 0.5), ROWS = MAP.roadRows.map(r => r + 0.5), LOW = ROWS.at(-1);
const near = (a, v) => a.reduce((x, y) => (Math.abs(y - v) < Math.abs(x - v) ? y : x));
export const PIER = { pier: true, k: '碼頭' }, PORT = { id: 0, port: true, k: '港口倉庫' };
/** 建築門口接到哪一條路：v 是直路的 x，h 是橫路的 y */
function door(b) {
  if (b.port) return { v: COLS[1], at: [COLS[1], MAP.rows + 0.75], in: [COLS[1] + 1.7, MAP.rows + 0.75] };
  if (b.pier) return { v: COLS[1], at: [COLS[1], MAP.rows + 1], in: [COLS[1] + 0.15, MAP.rows + 3.2] };
  const d = BUILDINGS[b.k], x = b.c + d.w / 2, y = b.r + d.h / 2, v = y > LOW ? COLS[1] : near(COLS, x), h = near(ROWS, y);
  return Math.abs(v - x) < Math.abs(h - y) ? { v, at: [v, y], in: [x, y] } : { h, at: [x, h], in: [x, y] };
}
/** 沿著道路從一棟建築走到另一棟，回傳轉折點 */
export function route(a, b) {
  const p = door(a), q = door(b), [ax, ay] = p.at, [bx, by] = q.at, way = [p.in, p.at];
  if (p.h && q.h) { if (p.h !== q.h) { const x = COLS.reduce((m, c) => (Math.abs(ax - c) + Math.abs(bx - c) < Math.abs(ax - m) + Math.abs(bx - m) ? c : m)); way.push([x, ay], [x, by]); } }
  else if (p.v && q.v) { if (p.v !== q.v) { const y = ROWS.reduce((m, r) => (Math.abs(ay - r) + Math.abs(by - r) < Math.abs(ay - m) + Math.abs(by - m) ? r : m)); way.push([ax, y], [bx, y]); } }
  else way.push(p.h ? [bx, ay] : [ax, by]);
  way.push(q.at, q.in); return way;
}
/** 要走多久，換算成一般道路的格數；石板路比較快 */
function length(s, way) {
  let n = 0;
  for (let i = 1; i < way.length; i++) {
    const [x, y] = way[i - 1], [u, v] = way[i], d = Math.hypot(u - x, v - y), k = Math.max(1, Math.round(d));
    for (let j = 0; j < k; j++) { const c = x + (u - x) * (j + 0.5) / k, r = y + (v - y) * (j + 0.5) / k; n += d / k / (ROADS.some(q => s.road[q.id] && c >= q.c && c < q.c + q.w && r >= q.r && r < q.r + q.h) ? HAUL.paved : 1); }
  }
  return n;
}

// ---------- 倉庫與距離 ----------
export const depots = s => [PORT, ...s.b.filter(b => BUILDINGS[b.k].depot)];
export const seats = (s, d) => (d.port ? HAUL.port[s.lv] : BUILDINGS[d.k].depot);
export const hasCart = (s, d) => !!(d.port ? s.cart : d.cart);
const carry = (s, d) => (hasCart(s, d) ? HAUL.cart : HAUL.carry);
const memo = new WeakMap();
/** 每座生產建築到各倉庫的距離，由近到遠 */
function ways(s) {
  const key = `${s.nid},${s.b.length},${Object.keys(s.road).length}`; let m = memo.get(s); if (m?.key === key) return m.to;
  const D = depots(s), to = new Map(); for (const b of s.b) if (BUILDINGS[b.k].out) to.set(b.id, D.map(d => ({ d: d.id, len: length(s, route(d, b)) })).sort((x, y) => x.len - y.len));
  memo.set(s, { key, to }); return to;
}
export const nearest = (s, b) => ways(s).get(b.id)?.[0] || depots(s).map(d => ({ d: d.id, len: length(s, route(d, b)) })).sort((x, y) => x.len - y.len)[0];
export const boxCap = b => Math.max(HAUL.carry, BUILDINGS[b.k].out[1] * HAUL.days);

// ---------- 人數 ----------
/** 每座倉庫需要幾名搬運工，以及全城每天要搬幾件 */
export function demand(s) {
  const need = {}, e = efficiency(s), D = new Map(depots(s).map(d => [d.id, d])); let units = 0; for (const id of D.keys()) need[id] = 0;
  for (const b of s.b) {
    const d = BUILDINGS[b.k]; if (!d.out || b.off || idle(s, b)) continue; const { d: id, len } = nearest(s, b), out = d.out[1] * makeRate(s, b) * e, inp = Object.values(d.inp || {}).reduce((x, y) => x + y, 0) * e;
    units += out + inp; need[id] += Math.max(out, inp) / carry(s, D.get(id)) * (2 * len / HAUL.speed + 0.05) * HAUL.slack;
  }
  return { need, units };
}
/** 各倉庫的編制：手動設定的照設定，其他依需要分配；自己的位置滿了就請別的倉庫支援 */
export function plan(s) {
  const { need } = demand(s), D = depots(s), n = {}; let over = 0;
  for (const d of D) { const max = seats(s, d), low = d.port ? HAUL.free : 1, set = s.crew[d.id]; n[d.id] = set !== undefined ? Math.min(max, set) : Math.max(low, Math.min(max, Math.ceil(need[d.id]))); over += Math.max(0, Math.ceil(need[d.id]) - n[d.id]); }
  for (const d of D) if (over > 0 && s.crew[d.id] === undefined) { const k = Math.min(over, seats(s, d) - n[d.id]); n[d.id] += k; over -= k; }
  return n;
}
function staffing(s) {
  const n = plan(s), have = {};
  for (const m of s.men) if (m.b) { if (n[m.d] !== undefined && (have[m.d] || 0) >= n[m.d]) m.quit = 1; else { delete m.quit; have[m.d] = (have[m.d] || 0) + 1; } } // 人數調低時，手上的工作做完再離開
  s.men = s.men.filter(m => { if (n[m.d] === undefined) { drop(s, m, true); return false; } if (m.b) return true; if (!m.quit && (have[m.d] || 0) < n[m.d]) { have[m.d] = (have[m.d] || 0) + 1; return true; } return false; });
  for (const id in n) for (let i = have[id] || 0; i < n[id]; i++) s.men.push({ d: +id, b: 0, wait: 0 });
}
/** 要付薪資的搬運工；港口原本的幾名不算 */
export const paidMen = s => Math.max(0, s.men.length - HAUL.free);
export function haulStats(s) {
  const { need, units } = demand(s), total = Object.values(need).reduce((a, b) => a + b, 0) / HAUL.slack, have = s.men.length, max = depots(s).reduce((n, d) => n + seats(s, d), 0);
  return { units, need: Math.ceil(total * HAUL.slack), have, max, can: units * Math.min(1, total ? have / total : 1) };
}

// ---------- 搬運 ----------
/** 把手上的貨放進倉庫，放不下的留在手上；force：倉庫拆掉時全部放下，不丟貨 */
const drop = (s, m, force) => { const n = force ? m.n : Math.min(m.n, Math.floor(space(s))); if (n > 0) { s.st[m.g] += n; m.n -= n; } };
/** 還能再收多少貨：扣掉已經在搬回來路上的 */
export const room = s => Math.max(0, Math.floor(space(s) - s.men.reduce((n, m) => n + (m.b && m.back ? m.n : 0), 0)));
/** 新建築或舊存檔：門口先放好原料 */
export function stock(b, days = HAUL.days) { const d = BUILDINGS[b.k]; if (d.out) { b.box = 0; b.inb = Object.fromEntries(Object.entries(d.inp || {}).map(([g, n]) => [g, n * days])); } }
export function setup(s) { s.men = []; s.crew = {}; for (const b of s.b) stock(b); staffing(s); }
function choose(s, m, on, left0) {
  const d = m.d ? s.b.find(b => b.id === m.d) : PORT, K = carry(s, d), W = ways(s); let best = null, bv = HAUL.least;
  for (const b of s.b) {
    const D = BUILDINGS[b.k]; if (!D.out || b.ruin || b.fire > 0) continue; const a = W.get(b.id), len = a.find(q => q.d === m.d).len, home = a[0].d === m.d || len < a[0].len + 3 ? 1 : 0.45, p = on.get(b.id) || { out: 0, inp: {} };
    const g = D.out[0], L = limit(s, g), left = Math.floor(Math.min((b.box || 0) - p.out, L - s.st[g] - (on.get(g) || 0), left0)), full = Math.min(1, left / K); let v = left > 0 ? left / boxCap(b) * (0.4 + 0.6 * full) * (left0 < 60 ? 1.2 - Math.min(1, s.st[g] / L) : 1) : 0, load = null; // 快滿時先搬存量少的
    if (!b.off && !idle(s, b)) for (const i in D.inp) { // 缺得多的原料優先
      const want = Math.max(K, D.inp[i] * HAUL.days) - (b.inb?.[i] || 0) - (p.inp[i] || 0), n = Math.floor(Math.min(K, want, s.st[i])); if (n <= 0) continue;
      const q = Math.min(1, want / (D.inp[i] * HAUL.days)) * (0.4 + 0.6 * n / Math.min(K, D.inp[i] * HAUL.days)) + 0.3 * v; if (!load || q > v) { v = Math.max(v, q); load = { g: i, n }; }
    }
    v *= home * (b.prio ? 2.5 : 1); if (v > bv) { bv = v; best = { b: b.id, len, ...load, pick: Math.max(0, Math.min(K, left)) }; }
  }
  return best;
}
export function haul(s, dt) {
  if (s.day >= (s.nextCrew || 0)) { s.nextCrew = s.day + 0.5; staffing(s); }
  let on = null;
  const note = m => { if (!m.b) return; if (m.back) { on.set(m.g, (on.get(m.g) || 0) + m.n); return; } const p = on.get(m.b) || { out: 0, inp: {} }; p.out += m.pick; if (m.n) p.inp[m.g] = (p.inp[m.g] || 0) + m.n; on.set(m.b, p); };
  for (const m of s.men) {
    let go = dt;
    if (m.quit && !m.b) continue;
    if (!m.b) {
      m.wait -= dt; if (m.wait > 0) continue; if (!on) { on = new Map(); for (const q of s.men) note(q); }
      const j = choose(s, m, on, room(s) - s.men.reduce((n, q) => n + (q.b && !q.back ? q.pick : 0), 0)); if (!j) { m.wait = 0.1; continue; }
      Object.assign(m, { b: j.b, L: j.len, x: 0, back: false, g: j.g || '', n: j.n || 0, pick: j.pick, wait: 0 }); if (m.n) s.st[m.g] -= m.n; note(m);
    }
    m.x += go * HAUL.speed; if (m.x < m.L) continue;
    if (!m.back) {
      const b = s.b.find(q => q.id === m.b); m.back = true; m.x -= m.L; if (!b) continue; const K = carry(s, m.d ? s.b.find(q => q.id === m.d) || PORT : PORT), g = BUILDINGS[b.k].out[0];
      if (m.n) { if (b.ruin) continue; (b.inb ??= {})[m.g] = (b.inb[m.g] || 0) + m.n; } m.g = g; m.n = b.ruin ? 0 : Math.floor(Math.max(0, Math.min(K, b.box || 0, limit(s, g) - s.st[g], room(s)))); b.box = (b.box || 0) - m.n;
    } else { drop(s, m); if (m.n > 0) { m.x = m.L; continue; } m.b = 0; m.wait = 0.02; }
  }
}
/** 拆除時，門口的貨物搬回倉庫 */
export function clear(s, b) { const d = BUILDINGS[b.k]; if (!d.out) return; s.st[d.out[0]] += Math.floor(b.box || 0); for (const g in b.inb) s.st[g] += Math.floor(b.inb[g]); }
/** 倉庫升級手推車。id 是 0 時代表港口倉庫 */
export function buyCart(s, id) { const d = depots(s).find(q => q.id === id), c = HAUL.cartCost; if (!d || hasCart(s, d) || s.pop < HAUL.cartPop - 0.5 || !canPay(s, c.gold, c.mat)) return false; pay(s, c.gold, c.mat); if (d.port) s.cart = 1; else d.cart = 1; return true; }
/** 手動設定人數；n 是 null 時恢復自動 */
export function setCrew(s, id, n) { const d = depots(s).find(q => q.id === id); if (!d) return; if (n === null) delete s.crew[id]; else s.crew[id] = Math.max(0, Math.min(seats(s, d), n)); staffing(s); }
export const menOf = (s, id) => s.men.filter(m => m.d === id).length;
export const manPay = 1 / WORKERS;
