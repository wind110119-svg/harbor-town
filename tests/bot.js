// 用簡單規則玩遊戲，檢查平衡與能不能玩到最後。使用和玩家相同的操作。
import * as E from '../js/engine.js';
import { haulStats, depots, buyCart } from '../js/haul.js';
import { BUILDINGS, NEEDS, PORTS, CITIES, COMFORT, MAX_POP } from '../js/data.js';
export function play({ days = 3000, skill = 1, trade = true, onDay, seed = 7, options, onEvent, long, limits = 'auto' } = {}) {
  const s = E.newGame(seed, options), log = []; const dt = 0.05; let next = 0, lim = 0;
  for (let i = 0; i < days / dt; i++) {
    for (const e of E.step(s, dt)) { onEvent?.(e, s); if (e.e === 'goal') log.push([Math.round(s.day), e.t, Math.round(s.pop)]); }
    if (s.day < next) continue; next = s.day + skill;
    if (onDay) onDay(s);
    if (limits === 'auto') { if (s.day >= lim || E.spare(s) >= 100) { lim = s.day + 10; E.autoLimits(s); } } else while (E.moveLimits(s, 1)); // even：從不調配，新容量平均加
    if (s.pop >= MAX_POP - .5 && !long) break;
    if (trade) for (const h of s.ships) if (!h.city) {
      let best = null;
      for (const c in CITIES) if (E.cityOpen(s, c)) {
        const p = E.suggest(s, c, h); if (E.sum(p.sell) + E.sum(p.buy) < 5) continue;
        const v = E.estimate(s, c, p.sell, p.buy, h); let val = v.inc;
        for (const g in p.buy) val += p.buy[g] * CITIES[c].sells[g][1] * (s.st[g] < E.reserve(s, g) * .4 ? 3 : 1);
        val /= CITIES[c].days + 1; if (!best || val > best[0]) best = [val, c, p];
      }
      if (best) E.sail(s, h, best[1], best[2].sell, best[2].buy, false, E.pirateRisk(s, best[1], h) > .25);
    }
    for (const b of s.b) if (b.ruin) E.repair(s, b.id);
    if (E.active(s, 'fire') && s.gold > E.fireCost(s) * 3) E.putOut(s);
    if (E.active(s, 'plague') && s.gold > E.doctorCost(s) * 3) E.callDoctor(s);
    E.upgradePort(s);
    if (s.pop > 80) E.buyShip(s, s.ships.length < 2 ? '商船' : s.ships.length === 3 ? '武裝船' : '大貨船');
    for (const h of s.ships) if (E.skillPoints(h) > 0) for (const k of ['cargo', 'speed', 'trade', 'guard']) if (E.learn(s, h, k)) break;
    const H = E.housing(s), T = Math.max(H, s.pop) * 1.1, free = E.workers(s) - E.jobs(s);
    const demand = g => { let d = 0; for (const n of NEEDS) if (n.g === g && T >= n.from * .95) d += n.use * T / 100; for (const u of E.upkeep(s)) if (u.g === g) d += u.n; for (const k in BUILDINGS) d += (BUILDINGS[k].inp?.[g] || 0) * E.count(s, k) * .9; return d; };
    for (const k in BUILDINGS) if (BUILDINGS[k].mark && !E.has(s, k) && E.unlocked(s, k) && s.gold > BUILDINGS[k].cost * 1.3) { const p = E.findSpot(s, k, 13, 8); if (p) E.place(s, k, p.c, p.r); }
    for (const n of [...COMFORT.needs, { k: '消防站', from: 120 }, { k: '診所', from: 150 }]) if (s.pop >= n.from * .95 && E.unlocked(s, n.k)) { const far = s.b.filter(b => BUILDINGS[b.k].house && !s.b.some(q => q.k === n.k && E.dist(q, b) <= BUILDINGS[n.k].serve)); if (far.length >= 2) { const p = E.findSpot(s, n.k, 13, 20); if (p && far.filter(b => E.dist({ k: n.k, ...p }, b) <= BUILDINGS[n.k].serve).length >= 2) E.place(s, n.k, p.c, p.r); } }
    const hs = haulStats(s), R = E.rates(s); if ((hs.need > hs.max * .9 || E.used(s) > E.cap(s) * .85 || E.names.reduce((n, g) => n + E.target(s, g, R) * (R.make[g] >= R.use[g] ? 1 : 2), 0) > E.cap(s) * .8) && s.gold > 350) { const p = E.findSpot(s, '小倉庫', 13, 14); if (p) E.place(s, '小倉庫', p.c, p.r); } else if (s.gift) { const p = E.findSpot(s, '小倉庫', 13, 14); if (p) E.place(s, '小倉庫', p.c, p.r); }
    if (hs.need > hs.max * .75) for (const d of depots(s)) if (buyCart(s, d.id)) break;
    let todo = null;
    for (const k in BUILDINGS) {
      const b = BUILDINGS[k]; if (!b.out || !E.unlocked(s, k)) continue; let d = demand(b.out[0]);
      if (k === '伐木場') d = Math.max(d, s.pop > 300 ? 7 : 3); if (k === '磚窯' || k === '採石場') d = Math.max(d, s.pop > 300 ? 3 : 1); if (k === '鐵匠鋪') d = Math.max(d, .5);
      if (E.count(s, k) * b.out[1] * .97 < d && (free >= 4 || (free > -30 && s.miss.length && s.gold > 2000)) && E.findSpot(s, k, 13, 20)) { todo = k; break; }
    }
    const put = k => { const p = E.findSpot(s, k, 13, 20); return p && E.place(s, k, p.c, p.r); };
    if (todo) put(todo); // 人手不足但缺貨時也照蓋，和玩家一樣
    if (H - s.pop < 8 && H < MAX_POP && !(todo && free >= 4 && s.pop < H - 1)) { if (E.count(s, '木屋') + E.count(s, '磚屋') < 25 && !(E.unlocked(s, '磚屋') && s.st.磚塊 > 60)) put('木屋') || E.upgradeHouse(s); else E.upgradeHouse(s) || (E.count(s, '木屋') + E.count(s, '磚屋') < 30 && put('木屋')); }
  }
  return { s, log };
}
