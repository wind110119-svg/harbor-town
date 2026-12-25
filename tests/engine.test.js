import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs';
import * as E from '../js/engine.js'; import { play } from './bot.js';
import { GOODS, BUILDINGS, CITIES, MAX_POP, NEEDS, PORTS, LANDS, STARTS, SCENES, UPKEEP } from '../js/data.js';
const run = (s, days) => { const ev = []; for (let i = 0; i < days / .02; i++) ev.push(...E.step(s, .02)); return ev; };
const fill = s => { for (const g of E.names) s.st[g] = GOODS[g].cat === 'mat' ? 80 : 35; }; // 3 級港口放得下
test('剛好 31 種商品，每種都有來源、用途和固定消耗', () => {
  assert.equal(E.names.length, 31); for (const g of E.names) assert.ok(NEEDS.some(n => n.g === g) || UPKEEP.some(u => u.g === g) || Object.values(BUILDINGS).some(b => b.inp?.[g]), g + ' 沒有固定消耗');
  for (const g of E.names) { assert.ok(E.makerOf(g) || E.sellerOf(g), g + ' 沒有來源'); assert.ok(NEEDS.some(n => n.g === g) || UPKEEP.some(u => u.g === g) || Object.values(BUILDINGS).some(b => b.inp?.[g] || b.mat?.[g]) || PORTS.some(p => p?.mat?.[g]), g + ' 沒有用途'); }
});
test('供應充足時人口成長到房屋上限，不會超過', () => { const s = E.newGame(); run(s, 40); assert.equal(Math.round(s.pop), 40); });
test('缺基本商品時人口減少，補貨後恢復', () => {
  const s = E.newGame(); for (let i = 0; i < 6; i++) { const p = E.findSpot(s, '木屋', 13, 20); E.place(s, '木屋', p.c, p.r, true); } s.pop = 60; s.b = s.b.filter(b => b.k !== '漁寮'); fill(s); s.st.鹹魚 = 0;
  const ev = run(s, 10); assert.ok(s.pop < 60); assert.ok(ev.some(e => e.e === 'out' && e.g === '鹹魚' && e.basic)); const low = s.pop; fill(s); run(s, 10); assert.ok(s.pop > low);
});
test('人口越多，消耗越多', () => { const s = E.newGame(); s.pop = 100; const a = E.rates(s).use.鹹魚; s.pop = 200; assert.ok(Math.abs(E.rates(s).use.鹹魚 - a * 2) < 1e-9); });
test('週邊城鎮有供應會成長，沒有供應會衰退', () => {
  const a = E.newGame(), b = E.newGame(); const c = '霧灣', d = CITIES[c]; for (let i = 0; i < 100; i++) { for (const g in d.wants) a.city[c].s[g] = 50; run(a, 1); run(b, 1); }
  assert.ok(a.city[c].pop > d.pop * 1.3); assert.ok(b.city[c].pop < d.pop); assert.ok(b.city[c].pop >= d.pop * .5);
});
test('建築不能重疊、壓到道路或超出地圖；材料不足不能蓋', () => {
  const s = E.newGame(); fill(s); s.gold = 9999; assert.equal(E.place(s, '木屋', 10, 20), false); assert.equal(E.place(s, '木屋', 12, 10), false); assert.equal(E.place(s, '木屋', 26, 28), false); assert.equal(E.place(s, '木屋', 7, 20), true); s.gold = 0; assert.equal(E.place(s, '木屋', 0, 0), false);
});
test('貿易的錢和貨都對得起來', () => {
  const s = E.newGame(), h = s.ships[0], g0 = s.gold; s.b = []; s.done = { m0: 1, m1: 1, m2: 1, m3: 1 }; s.ch = 9; const e = E.estimate(s, '霧灣', { 鹹魚: 20 }, { 木材: 10 }); s.pop = 20; assert.ok(E.sail(s, h, '霧灣', { 鹹魚: 20 }, { 木材: 10 })); assert.equal(s.st.鹹魚, 20); run(s, 2.1);
  assert.equal(h.city, null); assert.equal(s.st.木材, 70); assert.ok(Math.abs(s.gold - g0 - (e.inc - e.out)) < 15);
});
test('存檔可以原樣讀回，壞存檔會被拒絕', () => { const s = play({ days: 80 }).s, t = E.load(JSON.parse(JSON.stringify(s))); s.comfort = E.comfort(s); assert.deepEqual(t, s); run(t, 5); for (const x of [null, {}, { v: 1 }, { ...s, lv: 9 }, { ...s, b: [{ k: '城堡' }] }]) assert.equal(E.load(x), null); });
test('從頭玩可以到 1000 人，途中數值都正常', () => {
  const { s } = play({ skill: 2, days: 700, onDay: s => { assert.ok(s.gold >= 0 && s.pop <= MAX_POP); for (const g of E.names) assert.ok(s.st[g] >= -1e-6 && s.st[g] <= E.cap(s) + 1e-6, g); } }); assert.ok(s.pop >= 999.5, '只到 ' + s.pop); assert.ok(s.lv >= 3); assert.ok(s.day > 150);
});
test('完全不貿易也不會卡死', () => { const { s } = play({ trade: false, days: 200 }); assert.ok(s.pop >= 20); });
test('離線清單包含所有程式檔案', () => { const sw = readFileSync('sw.js', 'utf8'); for (const f of JSON.parse(sw.match(/FILES = (\[.*?\])/)[1].replaceAll("'", '"'))) if (f !== './') assert.ok(existsSync(f), f); for (const f of ['app', 'art', 'data', 'engine', 'folk', 'haul', 'sea', 'town']) assert.ok(sw.includes(`js/${f}.js`)); assert.ok(Object.values(GOODS).every(g => g.icon)); });
test('城鎮缺貨時漲價，充足時跌價', () => {
  const s = E.newGame(), c = '霧灣', v = q => { s.city[c].s.陶器 = q; return E.sellValue(s, c, '陶器', 1); }, k = CITIES[c].wants.陶器[0] * 1.2 * 30;
  assert.ok(v(0) > v(k / 2) * 1.5 && v(k / 2) > v(k) * 1.5); const b = q => { s.city[c].t.木材 = q; return E.buyCost(s, c, '木材', 1); }; assert.ok(b(5) > b(144) * 1.5);
  s.city[c].s.陶器 = k; const p = E.wantRate(s, c, '陶器'); run(s, 20); assert.ok(E.wantRate(s, c, '陶器') > p, '用掉之後應該漲回來');
});
test('只有三座城鎮的舊存檔可以接著玩', () => {
  const s = JSON.parse(JSON.stringify(play({ days: 150 }).s)); delete s.city.翠谷; delete s.city.雪松堡; for (const k of ['cfg', 'ev', 'orders', 'done', 'ch', 'nextEv', 'nextOrd', 'seed']) delete s[k]; s.mission = 9; s.stat = { trips: 9, earned: 5 }; for (const h of s.ships) for (const k of ['k', 'xp', 'sk', 'cap', 'esc', 'hit']) delete h[k]; const old = s.city.鐵岬.pop, t = E.load(s);
  assert.equal(t.city.鐵岬.pop, old); assert.equal(t.city.翠谷.pop, CITIES.翠谷.pop); assert.equal(t.ch, 1); assert.ok(t.seed > 0 && t.nextEv > 100); run(t, 10); assert.ok(E.names.every(g => t.st[g] >= 0));
});
test('訂單交齊會付較高的價錢，城鎮人口增加；過期不扣錢', () => {
  const s = E.newGame(5), c = '霧灣'; s.ch = 9; s.b = []; s.nextEv = s.nextOrd = 999; s.st.鹹魚 = 40; const o = { id: 99, c, g: '鹹魚', n: 20, got: 0, pay: 15, bonus: 80, due: 5 }; s.orders.push({ ...o });
  const p = s.city[c].pop, plain = E.sellValue(s, c, '鹹魚', 20); assert.equal(Math.round(E.saleValue(s, c, '鹹魚', 20)), 380); assert.ok(380 > plain); E.sail(s, s.ships[0], c, { 鹹魚: 10 }, {}); run(s, 2.1); assert.equal(s.orders[0].got, 10);
  E.sail(s, s.ships[0], c, { 鹹魚: 10 }, {}); const ev = run(s, 2.1); assert.ok(ev.some(e => e.e === 'orderDone')); assert.equal(s.orders.length, 0); assert.ok(s.city[c].pop > p * 1.02);
  s.orders.push({ ...o, due: s.day + 1 }); const g = s.gold; run(s, 1.2); assert.equal(s.orders.length, 0); assert.ok(s.gold > g - 5);
});
test('事件會影響產量、船速和價格，結束後恢復', () => {
  const s = E.newGame(5); s.nextEv = s.nextOrd = 999; const m = E.rates(s).make.鹹魚; s.ev.push({ k: 'storm', until: 3 }); assert.equal(E.rates(s).make.鹹魚, m / 2); E.sail(s, s.ships[0], '霧灣', { 鹹魚: 10 }, {}); run(s, 2.5); assert.ok(s.ships[0].city); run(s, 1.5); assert.equal(s.ships[0].city, null); assert.equal(s.ev.length, 0);
  const p = E.sellValue(s, '霧灣', '陶器', 1); s.ev.push({ k: 'boom', c: '霧灣', g: '陶器', until: 99 }); assert.ok(Math.abs(E.sellValue(s, '霧灣', '陶器', 1) / p - 1.5) < .01);
  s.ev.push({ k: 'plague', until: 99 }); for (const b of s.b) if (b.k === '木屋') b.sick = 7; s.gold = 1000; const q = s.pop, w = E.workers(s); run(s, 1); assert.equal(s.pop, q); assert.ok(w < q * .4); assert.ok(E.callDoctor(s)); run(s, 1); assert.ok(s.pop > q);
});
test('特殊建築只能蓋一座，效果有作用；成就會記錄一次', () => {
  const s = E.newGame(5); s.nextEv = s.nextOrd = 999; s.pop = 1000; s.gold = 1e6; s.lv = 4; fill(s); const c0 = E.cap(s), p = E.findSpot(s, '大倉庫', 13, 8); assert.ok(E.place(s, '大倉庫', p.c, p.r)); assert.equal(E.cap(s), c0 + 1200); const q = E.findSpot(s, '大倉庫', 13, 8); fill(s); assert.equal(E.place(s, '大倉庫', q.c, q.r), false);
  for (const k of ['大教堂', '港灣女神像', '交易所', '醫院', '燈塔']) { fill(s); Object.assign(s.st, { 石材: 300, 磚塊: 150 }); const a = E.findSpot(s, k, 13, 8); assert.ok(E.place(s, k, a.c, a.r), k); }
  assert.equal(run(s, 3).filter(e => e.e === 'ach' && e.id === 'mark6').length, 1);
});
test('住宅附近有設施會提高品質，工坊會降低；品質影響成長', () => {
  const s = E.newGame(5); s.veins = []; s.pop = 160; const h = s.b[0], a = E.homeComfort(s, h); assert.deepEqual(a.miss, ['水井', '市場']); E.place(s, '水井', 10, 22, true); E.place(s, '市場', 8, 22, true); const b = E.homeComfort(s, h); assert.equal(b.v, 1);
  const g = E.growRate(s); assert.ok(E.place(s, '磚窯', 11, 22, true) || E.place(s, '磚窯', 8, 20, true)); assert.ok(E.homeComfort(s, h).v < b.v); assert.ok(E.growRate(s) < g); const m = E.homeComfort(s, h).v; E.place(s, '花園', 10, 25, true); E.place(s, '花園', 7, 20, true); assert.ok(E.homeComfort(s, h).v > m);
});
test('船型影響速度和載貨；海盜會搶貨，護航和武裝船可以避免', () => {
  const s = E.newGame(5); s.nextEv = s.nextOrd = 9999; s.ch = 9; s.b = []; s.pop = 300; s.lv = 3; s.gold = 1e5; const T = () => { fill(s); s.pop = 300; }; T(); const h = s.ships[0], n = E.cargo(s, h), d = E.tripDays(s, '鐵岬', h);
  assert.ok(E.refit(s, h, '快船')); assert.ok(E.cargo(s, h) < n && E.tripDays(s, '鐵岬', h) < d); T(); E.refit(s, h, '商船'); s.ev.push({ k: 'pirates', c: '金沙港', until: 9999 });
  let hit = 0; for (let i = 0; i < 12; i++) { T(); E.sail(s, h, '金沙港', { 陶器: 20 }, { 玻璃: 5 }); hit += run(s, 15.1).filter(e => e.e === 'pirate').length; } assert.ok(hit >= 3, '海盜次數 ' + hit);
  for (let i = 0; i < 8; i++) { T(); E.sail(s, h, '金沙港', { 陶器: 20 }, {}, false, true); assert.equal(run(s, 15.1).filter(e => e.e === 'pirate').length, 0); }
  assert.ok(E.capLevel(h) === 5 && E.skillPoints(h) === 4); assert.ok(E.learn(s, h, 'cargo') && E.learn(s, h, 'cargo') && !E.learn(s, h, 'cargo')); assert.ok(E.cargo(s, h) > n);
  T(); E.refit(s, h, '武裝船'); assert.equal(E.pirateRisk(s, '金沙港', h), 0); T(); E.sail(s, h, '金沙港', { 陶器: 10 }, {}); assert.equal(run(s, 15.1).filter(e => e.e === 'chased').length, 1); assert.equal(s.ev.length, 0);
});
test('每種地圖、起點、行情和難度都能玩起來', () => {
  for (const land of Object.keys(LANDS)) for (const start of Object.keys(STARTS)) { const { s } = play({ seed: 77, days: 130, options: { land, start, market: '隨機' } }); assert.ok(s.pop > 100, `${land} ${start} ${s.pop}`); }
  for (const level of ['輕鬆', '困難']) { const { s } = play({ seed: 9, days: 700, options: { level, land: '湖泊', market: '隨機' } }); assert.ok(s.pop >= 999, `${level} ${s.pop}`); }
});
test('地形固定由種子決定，不能蓋在湖上；湖邊漁寮有加成；存檔可讀回', () => {
  const s = E.newGame(42, { land: '湖泊' }), t = E.terrain(s); assert.equal(t.list.filter(q => q.k === 'lake').length, 6); const l = t.list[0]; assert.equal(E.fits(s, '水井', l.c, l.r), false); assert.equal(E.siteBonus(s, { k: '漁寮', c: l.c + 4, r: l.r }) || E.siteBonus(s, { k: '漁寮', c: l.c - 2, r: l.r }), .35);
  const q = E.load(JSON.parse(JSON.stringify(s))); assert.deepEqual(E.terrain(q).list, t.list); assert.equal(E.load({ ...s, cfg: { land: '月球' } }), null);
});
test('冬天農田停產、衣服用得更多；春天恢復；食物充足就算安穩過冬', () => {
  const s = E.newGame(5); s.veins = []; s.nextEv = s.nextOrd = 9999; s.ch = 9; s.pop = 40; E.place(s, '菜園', 7, 20, true); const wage = E.wages(s); s.day = 44.9; s.sea = 2; assert.equal(E.season(s).name, '秋'); assert.ok(E.rates(s).make.蔬菜 > 4 * 1.2);
  fill(s); const rich = E.wantRate(s, '鐵岬', '衣服'); const ev = run(s, .4); assert.ok(ev.some(e => e.e === 'season' && e.i === 3)); assert.equal(E.rates(s).make.蔬菜, 0); assert.ok(E.wages(s) < wage); assert.ok(E.wantRate(s, '鐵岬', '衣服') > rich); assert.equal(E.useRate(s, '衣服'), 2);
  for (let i = 0; i < 15; i++) { fill(s); run(s, 1); } assert.equal(E.season(s).name, '春'); assert.ok(E.rates(s).make.蔬菜 > 0); assert.equal(s.stat.winters, 1);
});
test('沒有四季的舊存檔從春天開始', () => { const s = JSON.parse(JSON.stringify(play({ days: 50 }).s)); delete s.yr0; delete s.sea; delete s.cold; const t = E.load(s); assert.equal(E.season(t).name, '春'); assert.ok(E.seasonDay(t) < .01); });
test('居民沿著道路走，不會走進海裡；會說出缺少的東西', async () => {
  const { Folk, route, says, doing } = await import('../js/folk.js'); const { s } = play({ days: 160 }), f = new Folk(), road = v => [6, 13, 20].some(c => Math.abs(v[0] / 26 - c - .5) < .01), row = v => [-6, -1, 4, 9, 14, 19, 24].some(r => Math.abs(v[1] / 26 - r - .5) < .01);
  for (const a of s.b) for (const b of s.b) { const w = route(a, b).slice(1, -1); for (let i = 1; i < w.length; i++) { const p = w[i - 1], q = w[i]; assert.ok((p[0] === q[0] && road(p)) || (p[1] === q[1] && row(p)), `${a.k}→${b.k}`); } }
  for (let i = 0; i < 600; i++) f.update(s, .5); assert.equal(f.list.length, Math.ceil(s.pop / 7)); assert.ok(new Set(f.list.map(p => p.act)).size >= 4); assert.ok(f.list.every(p => p.x > 0 && p.x < 27 * 26 && doing(s, p) && says(s, p).length));
  const w = f.list.find(p => p.job); w.act = 'gowork'; const b = s.b; s.b = b.filter(q => q.id !== w.job); assert.ok(!doing(s, w).includes('undefined')); s.b = b;
  s.miss = ['蔬菜']; assert.ok(says(s, f.list[0])[0][0].includes('蔬菜'));
});
test('火災：沒有設施會燒毀，有消防站會撲滅；可以修理', () => {
  const town = k => { const s = E.newGame(5); s.nextEv = s.nextOrd = 9999; s.ch = 9; if (k) E.place(s, k, 11, 22, true); const b = s.b[0]; b.fire = .01; s.ev.push({ k: 'fire', until: 9999, id: b.id, n: 1, lost: 0 }); fill(s); return [s, b, run(s, 6)]; };
  const [s, b, ev] = town(); assert.ok(b.ruin && ev.some(e => e.e === 'burnt')); assert.equal(E.active(s, 'fire'), false); assert.equal(E.housing(s), 20 * s.b.filter(q => q.k === '木屋' && !q.ruin).length); fill(s); s.gold = 999; assert.ok(E.repair(s, b.id)); assert.ok(!b.ruin); assert.equal(s.gold, 969);
  const [t, c] = town('消防站'); assert.ok(!c.ruin && !c.fire); assert.equal(t.stat.saved, 1); t.b[0].fire = .1; t.ev.push({ k: 'fire', until: 9999, n: 1, lost: 0 }); t.gold = 500; assert.ok(E.putOut(t)); assert.equal(t.gold, 440);
});
test('疾病會傳開，診所讓病人好得快；水井保護乾旱的農田', () => {
  const sim = k => { const { s } = play({ days: 150, seed: 3 }); s.nextEv = s.nextOrd = 9999; s.ev = []; s.b = s.b.filter(b => b.k !== '診所'); for (const b of s.b) b.sick = b.imm = 0; const h = s.b.filter(b => BUILDINGS[b.k].house); h[0].sick = 7; if (k) for (const b of h) s.b.push({ id: s.nid++, k, c: b.c, r: b.r }); s.ev.push({ k: 'plague', until: 9999 }); let most = 0, d = 0; while (E.active(s, 'plague') && d < 200) { fill(s); run(s, 1); d++; most = Math.max(most, E.sickHomes(s).length); } return [most, d]; };
  const a = sim(), b = sim('診所'); assert.ok(a[1] > b[1] && a[0] >= b[0], a + ' / ' + b); assert.ok(b[1] < 12);
  const s = E.newGame(5); s.veins = []; E.place(s, '菜園', 7, 20, true); s.ev.push({ k: 'drought', until: 99 }); const x = E.rates(s).make.蔬菜; E.place(s, '水井', 7, 22, true); assert.ok(E.rates(s).make.蔬菜 > x * 1.6);
});
test('裝飾和石板路讓品質超過 100%，同種只算一次', () => {
  const s = { ...E.newGame(5), veins: [] }, h = s.b[0]; assert.equal(E.ROADS.length, 50); const a = E.homeComfort(s, h).v; E.place(s, '花圃', 9, 20, true); const b = E.homeComfort(s, h).v; assert.ok(Math.abs(b - a - .04) < 1e-9); E.place(s, '花圃', 9, 21, true); assert.equal(E.homeComfort(s, h).v, b);
  assert.equal(E.pave(s, ['h30']), false); s.pop = 200; s.gold = 9999; s.lv = 3; fill(s); s.st.石材 = 1000; assert.ok(E.pave(s, E.ROADS.map(q => q.id))); assert.equal(s.gold, 9999 - 50 * 60); assert.ok(E.homeComfort(s, h).deco.list.includes('石板路')); for (const [k, c, r] of [['噴水池', 8, 22], ['涼亭', 10, 22], ['雕像', 9, 25], ['路燈', 12, 20], ['行道樹', 12, 21]]) assert.ok(E.place(s, k, c, r, true), k); assert.ok(Math.abs(E.beauty(s, h).v - .25) < 1e-9);
  assert.deepEqual(E.load(JSON.parse(JSON.stringify(s))).road, s.road);
});
test('每個劇本都放得下起始建築，不能放著不管就過關，存檔可讀回，結束後能改成自由模式', () => {
  for (const k of Object.keys(SCENES)) {
    const s = E.newGame(3, { scene: k }), q = SCENES[k]; assert.equal(s.b.length, q.b.reduce((n, x) => n + x[1], 0), k); assert.ok(E.housing(s) + 20 * (q.ruin || 0) >= s.pop, k); assert.equal(E.chapter(s), undefined);
    const ev = run(E.load(JSON.parse(JSON.stringify(s))), q.days + 1).filter(e => e.e === 'scene'); assert.equal(ev.length, 1, k); assert.equal(ev[0].win, false, k); E.goFree(s); assert.ok(E.chapter(s)); run(s, 1);
  }
  assert.equal(E.load({ ...E.newGame(3), cfg: { ...E.DEFAULTS, land_seed: 3, scene: '沒有這關' } }), null);
});
test('劇本可以過關並得到星星', () => { for (const k of ['荒島起步', '大火之後', '訂單大王']) { let r; play({ seed: 44, days: SCENES[k].days, long: true, options: { scene: k }, onEvent: e => { if (e.e === 'scene') r = e; } }); assert.ok(r?.win && r.star >= 1, k); } });
test('搬運：產品要搬進倉庫才算庫存，總量守恆；沒有搬運工會停工', async () => {
  const L = await import('../js/haul.js'), s = E.newGame(5); s.nextEv = s.nextOrd = 9999; s.ch = 9; s.pop = 40; for (const k of ['麥田', '磨坊', '麵包坊']) { const p = E.findSpot(s, k, 13, 20); assert.ok(E.place(s, k, p.c, p.r, true)); }
  s.st.小麥 = 0; const n0 = s.st.麵包; run(s, .3); assert.equal(s.st.小麥, 0); assert.ok(s.b.find(b => b.k === '麥田').box > 0); run(s, 9); assert.ok(s.st.麵包 > n0, '麵包應該進倉庫');
  L.setCrew(s, 0, 0); run(s, 12); assert.equal(s.men.length, 0); assert.equal(s.b.find(b => b.k === '麥田').stop, 'haul'); const st = s.st.小麥; run(s, 1); assert.equal(s.st.小麥, st); L.setCrew(s, 0, null); run(s, 3); assert.ok(s.men.length >= 3 && s.st.小麥 + s.st.麵包 > st);
  const t = E.newGame(5); t.b = t.b.filter(b => b.k !== '漁寮'); { const p = E.findSpot(t, '伐木場', 13, 25); assert.ok(E.place(t, '伐木場', p.c, p.r, true)); } t.nextEv = t.nextOrd = 9999; t.ch = 9; const all = () => t.st.木材 + t.b.reduce((n, b) => n + (b.box || 0), 0) + t.men.reduce((n, m) => n + (m.g === '木材' ? m.n : 0), 0), a = all(), e = E.efficiency(t); run(t, 5); assert.ok(all() > a && all() <= a + 25.01, `${a} → ${all()}`);
});
test('小倉庫縮短距離；手推車一次搬更多；舊存檔得到補助', async () => {
  const L = await import('../js/haul.js'), s = play({ days: 150, seed: 3 }).s, far = s.b.filter(b => BUILDINGS[b.k].out).sort((a, b) => L.nearest(s, b).len - L.nearest(s, a).len)[0], d = L.nearest(s, far).len; s.pop = 300; s.lv = 3; s.gold = 1e5; fill(s);
  const need = L.haulStats(s).need; const p = E.findSpot(s, '小倉庫', far.c, far.r); assert.ok(E.place(s, '小倉庫', p.c, p.r)); assert.ok(L.nearest(s, far).len <= d); for (const q of L.depots(s)) L.buyCart(s, q.id); assert.ok(L.haulStats(s).need < need);
  const o = JSON.parse(JSON.stringify(s)); for (const k of ['men', 'crew', 'gift', 'cart', 'nextCrew']) delete o[k]; o.b = o.b.filter(b => b.k !== '小倉庫'); for (const b of o.b) { delete b.box; delete b.inb; delete b.run; } const t = E.load(o); assert.equal(t.gift, 2); assert.ok(t.men.length >= 3); const g = t.gold, q = E.findSpot(t, '小倉庫', 13, 14); assert.ok(E.place(t, '小倉庫', q.c, q.r)); assert.equal(t.gold, g); assert.equal(t.gift, 1);
  const pop = t.pop; run(t, 6); assert.ok(t.pop >= pop - 1); assert.ok(!t.b.some(b => b.stop === 'input'), '補助後不應該馬上缺原料');
});
test('倉庫總容量：存貨不會超過，船等空位再卸貨，貨不會不見；單項上限可以調低', async () => {
  const L = await import('../js/haul.js'), quiet = seed => { const s = E.newGame(seed); s.nextEv = s.nextOrd = 9999; s.ch = 9; return s; }, s = quiet(5); s.lv = 2; s.gold = 1000; const h = s.ships[0], c = E.cap(s); assert.equal(c, 1050);
  assert.ok(E.sail(s, h, '翠谷', {}, { 小麥: 20 })); let ev = run(s, 1); for (const g of E.names) s.st[g] = 0; s.st.木材 = c; ev = run(s, 8); assert.equal(ev.filter(e => e.e === 'dock').length, 1); assert.ok(h.city && h.held && E.sum(h.back) === 20 && E.used(s) <= c + 1e-6); assert.ok(L.room(s) < 1);
  const o = E.load(JSON.parse(JSON.stringify(s))); assert.deepEqual(o.ships[0].back, h.back); s.st.木材 = c - 8; ev = run(s, .1); assert.equal(E.sum(h.back) + s.st.小麥, 20); assert.ok(h.city); s.st.木材 = 100; ev = run(s, .1); assert.equal(ev.filter(e => e.e === 'home').length, 1); assert.equal(s.st.小麥, 20); assert.equal(h.city, null); assert.equal(h.last.back.小麥, 20);
  const t = quiet(5); t.pop = 40; run(t, 2); t.st.鹹魚 = 60; E.setLimit(t, '鹹魚', 20); assert.equal(E.limit(t, '鹹魚'), 20); const f = t.st.鹹魚; run(t, 5); assert.ok(t.st.鹹魚 < f && t.st.鹹魚 > 20, '調低上限不會丟貨'); run(t, 4); assert.equal(t.b.find(b => b.k === '漁寮').stop, 'full');
  const u = quiet(5); u.gold = 9999; u.pop = 100; u.st.木材 = 60; const p = E.findSpot(u, '小倉庫', 13, 14); assert.ok(E.place(u, '小倉庫', p.c, p.r)); assert.equal(E.cap(u), 1050); u.st.石材 = 990; const all = E.used(u); E.demolish(u, u.b.at(-1).id); assert.ok(E.cap(u) === 600 && E.used(u) >= all, '拆倉庫不丟貨');
});
test('沒有總容量的舊存檔：存貨全部保留，並補送足夠的小倉庫', () => {
  const s = play({ days: 200, seed: 1 }).s, o = JSON.parse(JSON.stringify(s)); delete o.lim; for (const g of E.names) o.st[g] = 150; const total = 150 * E.names.length, n = E.cap(s), t = E.load(o); assert.equal(E.used(t), total); assert.ok(n + t.gift * 450 >= total); assert.equal(t.news, 1); assert.equal(E.load(JSON.parse(JSON.stringify(t))).gift, t.gift);
});
test('各項上限加起來等於總容量：預設平均，新容量不自動分配，拆倉庫照比例縮小，一鍵分配剛好分完', () => {
  const s = E.newGame(5), all = () => E.sum(s.lim); assert.ok(E.names.every(g => E.limit(s, g) === 19)); assert.equal(E.spare(s), 11); E.setLimit(s, '木材', 30); assert.equal(E.spare(s), 0); E.setLimit(s, '木材', 60); assert.equal(E.limit(s, '木材'), 30, '沒有未分配時不能加'); E.setLimit(s, '香料', 0); E.setLimit(s, '木材', 60); assert.equal(E.limit(s, '木材'), 49); assert.equal(all(), 600);
  assert.equal(E.moveLimits(s, 1), false); const p = E.findSpot(s, '小倉庫', 13, 14); assert.ok(E.place(s, '小倉庫', p.c, p.r, true)); assert.equal(E.spare(s), 450); assert.equal(E.limit(s, '木材'), 49); assert.ok(E.moveLimits(s, 1)); assert.equal(E.spare(s), 419); assert.ok(E.moveLimits(s, -1) && E.moveLimits(s, -1)); assert.equal(E.limit(s, '香料'), 0); assert.equal(E.limit(s, '木材'), 48);
  for (let i = 0; i < 30; i++) E.moveLimits(s, 1); assert.ok(E.spare(s) >= 0 && E.spare(s) < 31); const w = E.limit(s, '木材') / all(); E.demolish(s, s.b.at(-1).id); assert.equal(all(), 600); assert.ok(Math.abs(E.limit(s, '木材') / 600 - w) < .01);
  for (const seed of [1, 7]) { const q = play({ days: 160, seed }).s; E.autoLimits(q); assert.equal(E.spare(q), 0); assert.ok(E.names.every(g => q.lim[g] >= 1)); }
});
test('維修和公共設施每天用掉加工品；缺貨時產量和品質下降，建築不會壞', () => {
  const s = E.newGame(5); s.nextEv = s.nextOrd = 9999; s.ch = 9; s.pop = 400; s.gold = 1e5; s.lv = 3; for (const k of ['教堂', '診所', '鐵匠鋪']) { const p = E.findSpot(s, k, 13, 14); assert.ok(E.place(s, k, p.c, p.r, true)); }
  for (const g of E.names) s.st[g] = 40; const up = Object.fromEntries(E.upkeep(s).map(u => [u.k, u.n])); assert.ok(up.tool > 0 && up.church > 0 && up.clinic > 0 && up.brick === 0); const m = s.st.藥品; run(s, 1); assert.ok(Math.abs(m - s.st.藥品 - up.clinic) < .02);
  const fish = s.b.find(b => b.k === '漁寮'), r = E.makeRate(s, fish), n = s.b.length; s.b.find(b => b.k === '鐵匠鋪').off = true; for (let i = 0; i < 6; i++) { s.st.工具 = 0; s.st.蠟燭 = 0; run(s, 1); } assert.ok(E.lacks(s, 'tool') && E.lacks(s, 'church')); s.ev = []; assert.ok(E.makeRate(s, fish) < r); const c = E.comfort(s); s.st.工具 = s.st.蠟燭 = 90; run(s, 6); assert.ok(!E.lacks(s, 'tool') && E.comfort(s) > c); assert.equal(s.b.length, n);
});
test('20 種商品的舊存檔：上限不變，新容量分給新商品，十天後才開始維修', () => {
  const s = play({ days: 200, seed: 1 }).s, o = JSON.parse(JSON.stringify(s)), late = ['麵粉', '木桶', '蠟燭', '藥品', '沙子', '牛奶', '葡萄', '皮革', '鞋子', '油燈']; o.b = o.b.filter(b => !late.includes(BUILDINGS[b.k].out?.[0])); for (const g of late) { delete o.st[g]; delete o.lim[g]; } for (const g in o.lim) o.lim[g] = 40; o.b.find(b => b.k === '麵包坊').inb = { 小麥: 9 }; o.b.push({ id: 9999, k: '花圃', c: 0, r: 0 });
  const t = E.load(JSON.parse(JSON.stringify(o))); assert.equal(t.news, 2); for (const g in o.lim) assert.equal(t.lim[g], 40); assert.ok(late.every(g => t.lim[g] >= 20) && E.spare(t) >= 0 && E.spare(t) < 10); assert.ok(t.st.麵粉 > 20 && t.st.木桶 > 0); assert.ok(t.b.find(b => b.k === '麵包坊').inb.麵粉 > 0); assert.ok(E.upkeep(t).every(u => u.n === 0)); t.day += 10.1; assert.ok(E.upkeep(t).some(u => u.n > 0)); assert.equal(E.load(JSON.parse(JSON.stringify(t))).grace, t.grace);
});
test('北邊的新土地可以蓋房子和鋪路，搬運工走得到；舊路段編號不變', async () => {
  const L = await import('../js/haul.js'), s = E.newGame(5); s.pop = 200; assert.ok(E.place(s, '麥田', 7, -5, true)); assert.ok(E.place(s, '木屋', 0, -8, true)); assert.equal(E.fits(s, '木屋', 0, -9), false); assert.equal(E.fits(s, '木屋', 7, -2), false); const n = L.nearest(s, s.b.find(b => b.k === '麥田')).len; assert.ok(n > 30 && n < 60); assert.ok(['h30', 'v02', 'v15'].every(id => E.ROADS.some(q => q.id === id && q.r >= 0))); assert.equal(new Set(E.ROADS.map(q => q.id)).size, E.ROADS.length);
});
test('1.4 以前的存檔：上限至少放得下現有存量，總和等於總容量', () => {
  const s = play({ days: 200, seed: 1 }).s, o = JSON.parse(JSON.stringify(s)); o.lim = { 羊毛: 50 }; const t = E.load(o); assert.equal(t.news, 1); assert.ok(E.spare(t) >= 0 && E.spare(t) < 30); assert.ok(E.names.every(g => t.lim[g] >= t.st[g])); delete t.news; const u = E.load(JSON.parse(JSON.stringify(t))); assert.deepEqual(u.lim, t.lim); assert.equal(u.news, undefined);
});
test('最北邊的土地在任何縮放下都能拉到資訊列下方', async () => {
  const { Town, BOX } = await import('../js/town.js'), { MAP, T } = await import('../js/art.js'), D = await import('../js/data.js');
  const top = (D.MAP || MAP).top * T; for (const z of [.5, .58, 1, 2.6]) for (const hud of [169, 230]) { const o = { w: 375, h: 812, hud, minZ: .4, view: { x: 300, y: -9999, z } }; Town.prototype.clamp.call(o); const y = Town.prototype.toScreen.call(o, 0, top)[1]; assert.ok(y >= hud, `縮放 ${z} 時最北邊在 ${y}`); assert.ok(o.view.y - o.h / 2 / z >= BOX.y - 1e-6, '不會拉到地圖外'); }
});
test('原料建築一定要緊鄰地形；每張地圖和起點都有足夠位置', () => {
  const need = { 伐木場: 'forest', 採沙場: 'lake', 黏土坑: 'clay', 採石場: 'rock', 礦場: 'ore' };
  for (const land of Object.keys(LANDS)) for (const start of Object.keys(STARTS)) for (const seed of [3, 71, 902]) {
    const s = E.newGame(seed, { land, start }); assert.deepEqual(E.newGame(seed, { land, start }).veins, s.veins);
    for (const k in need) { assert.ok(E.terrain(s).list.filter(t => t.k === need[k]).length >= 2, land + k); const p = E.findSpot(s, k, 13, 20); assert.ok(p && E.touching(s, { k, ...p }, need[k]) > 0, land + start + k); }
    for (const b of s.b) if (need[b.k]) assert.ok(E.touching(s, b, need[b.k]) > 0); for (const b of s.b) assert.ok(E.fits({ ...s, b: [] }, b.k, b.c, b.r));
  }
  const s = E.newGame(5); s.gold = 9999; let at = null; for (let c = 0; c < 24 && !at; c++) for (let r = 0; r < 24; r++) if (E.fits(s, '伐木場', c, r) && !E.sited(s, '伐木場', c, r)) { at = [c, r]; break; } assert.equal(E.place(s, '伐木場', ...at), false); assert.equal(E.place(s, '麥田', ...at, true), true);
  const v = s.veins.find(q => q.k === 'forest'), one = { ...s, veins: [v], b: [] }, two = { ...s, veins: [v, { ...v, c: v.c }], b: [] }, p = E.findSpot(one, '伐木場', 13, 20); assert.equal(E.siteBonus(one, { k: '伐木場', ...p }), 0); assert.equal(E.siteBonus(two, { k: '伐木場', ...p }), .4);
});
test('礦場和冶煉廠可以自己供應鐵', () => {
  const s = E.newGame(5); s.nextEv = s.nextOrd = 9999; s.ch = 9; s.pop = 200; s.gold = 1e5; for (const g of E.names) s.st[g] = g === '鐵' || g === '鐵礦石' ? 0 : 19; E.setLimit(s, '香料', 0); for (const k of ['礦場', '冶煉廠']) { const p = E.findSpot(s, k, 13, 14); assert.ok(E.place(s, k, p.c, p.r, true)); }
  for (let i = 0; i < 14; i++) { s.st.木材 = 19; run(s, 1); } assert.ok(s.st.鐵 > 3);
});
test('1.6 的存檔：地形只補在空地，舊建築照常生產，上限不亂', () => {
  for (const [seed, land] of [[1, '平原'], [7, '丘陵'], [3, '湖泊']]) {
    const s = play({ days: 200, seed, options: { land } }).s, o = JSON.parse(JSON.stringify(s)); delete o.veins; o.b = o.b.filter(b => b.k !== '礦場' && b.k !== '冶煉廠'); delete o.st.鐵礦石; o.lim.鐵 += o.lim.鐵礦石; delete o.lim.鐵礦石;
    const t = E.load(JSON.parse(JSON.stringify(o))); assert.equal(t.news, 3); assert.equal(t.b.length, o.b.length); const occ = E.occupied(t); for (const v of t.veins) for (let i = 0; i < v.w; i++) for (let j = 0; j < v.h; j++) assert.ok(!occ.has(`${v.c + i},${v.r + j}`)); for (const k of ['forest', 'clay', 'rock', 'lake', 'ore']) assert.ok(E.terrain(t).list.filter(q => q.k === k).length >= 2, k);
    for (const g in o.lim) if (g !== '鐵') assert.equal(t.lim[g], o.lim[g], g); assert.ok(t.lim.鐵礦石 > 0 && E.spare(t) >= 0); for (const b of t.b) if (b.k === '伐木場') assert.ok(E.makeRate(t, b) > 0); assert.deepEqual(E.load(JSON.parse(JSON.stringify(t))).veins, t.veins);
  }
});
