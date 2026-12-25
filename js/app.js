// 畫面與操作。規則都在 engine.js，數值都在 data.js。
import * as E from './engine.js';
import { DAY_SECONDS, SPEEDS, MAX_POP, GOODS, CATS, NEEDS, POP, BUILDINGS, TABS, WORKERS, COMFORT, PORTS, SHIPS, SKILLS, SKILL_MAX, CAPTAIN_DAYS, PIRATES, CITIES, ACHIEVEMENTS, CHAPTERS, EVENTS, EVENT_RULES, ORDER_RULES, MAP, LEVELS, STARTS, LANDS, MARKETS, SITE, LAND_NAMES, SCENES, PAVE, HAUL, UPKEEP, BEAUTY, YEAR, SEASONS, WEATHER } from './data.js';
import { I, ic, slab, building, fleet, svgDoc, T } from './art.js';
import { Town } from './town.js';
import * as L from './haul.js';
import { doing, says } from './folk.js';
import { seaMap } from './sea.js';

const $ = id => document.getElementById(id), KEYS = ['harbor-town-save', 'harbor-town-save-2', 'harbor-town-save-3'], REC = 'harbor-town-records', OPT = 'harbor-town-options';
const ACH = 'harbor-town-achievements', STAR = 'harbor-town-scenes';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
let opt = { autoPause: true, seenIntro: false, slot: 0, ...store.get(OPT) }, setup = { ...E.DEFAULTS };
const saved = store.get(KEYS[opt.slot]);
let s = E.load(saved) || E.newGame();
let speed = 0, lastSpeed = 1, tab = 'town', bt = 'home', sheet = null, plan = null, sure = null, wiped = false, saveOk = true;
const town = new Town($('map'));

// ---------- 小工具 ----------
const n0 = v => Math.floor(v + 1e-6).toLocaleString('en-US');
const d1 = v => { const r = Math.round(v * 10) / 10; return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r); };
const gi = (g, z) => ic(GOODS[g].icon, z);
const cls = v => (v > .04 ? 'up' : v < -.04 ? 'dn' : '');
const cost = (gold, mat = {}) => `<div class="co"><span class="${s.gold < gold ? 'no' : ''}">${ic('coin', 17)}${gold}</span>${Object.keys(mat).map(g => `<span class="${s.st[g] < mat[g] ? 'no' : ''}">${gi(g, 17)}${g} ${mat[g]}</span>`).join('')}</div>` + (g => (g ? `<small class="dn" style="display:block">${g}上限只有 ${E.limit(s, g)} 件，要先調高</small>` : ''))(Object.keys(mat).find(g => E.limit(s, g) < mat[g]));
const lackText = a => (a.length ? '還缺' + a.join('、') : '');
const head = (t, x = '') => `<div class="head">${x}<h2>${t}</h2><button class="close" data-a="close" aria-label="關閉">${ic('x', 18)}</button></div>`;
const html = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
const pic = (k, v = 0) => { const d = BUILDINGS[k], z = Math.min(1, 74 / (d.w * T)); return svgDoc(building(k, d.w, d.h, v), d.w * T + 6, d.h * T + 6).replace(/width="\d+" height="\d+"/, `width="${(d.w * T + 6) * z}" height="${(d.h * T + 6) * z}"`); };
/** 價格和平常比。good：漲價對玩家有利（賣貨）還是不利（買貨） */
const trend = (rate, good) => { const p = Math.round((rate - 1) * 100); return Math.abs(p) < 5 ? '' : `<span class="${p > 0 === good ? 'up' : 'dn'}">${p > 0 ? '漲' : '跌'} ${Math.abs(p)}%</span>`; };
const wantPrice = (c, g) => `${Math.round(E.sellValue(s, c, g, 1))} ${trend(E.wantRate(s, c, g), true)}`, sellPrice = (c, g) => `${Math.round(E.buyCost(s, c, g, 1))} ${trend(E.sellRate(s, c, g), false)}`;
function toast(icon, text, bad) {
  const e = document.createElement('div'); e.className = 'toast' + (bad ? ' bad' : ''); e.innerHTML = ic(icon, 24) + `<span>${text}</span>`;
  $('toasts').append(e); while ($('toasts').children.length > 3) $('toasts').firstChild.remove(); setTimeout(() => e.remove(), bad ? 7000 : 4200);
}
const net = r => Object.fromEntries(E.names.map(g => [g, r.make[g] - r.use[g]]));
/** 人口每天的變化 */
function popRate() {
  const H = E.housing(s); if (s.miss.some(g => E.NEEDS_BY_NAME[g].basic) || s.pop > H + .5) return s.pop > POP.min ? -s.pop * POP.shrink * E.level(s).shrink : 0;
  return s.miss.length || s.pop >= H ? 0 : (POP.base + s.pop * POP.grow) * E.growRate(s);
}

// ---------- 主畫面 ----------
function hud() {
  if (tab === 'store') return html($('hud'), '');
  if (tab === 'sea') return html($('hud'), `<div class="row"><div class="pill"><span>第 ${n0(s.day + 1)} 天</span></div><div class="pill">${ic('coin', 18)}<span>${n0(s.gold)}</span></div></div>`);
  const q = E.scene(s), m = q ? { t: s.result ? '劇本結束' : `剩 ${E.sceneLeft(s)} 天` } : E.goal(s), H = E.housing(s), p = popRate(), r = E.rates(s), k = net(r), inc = E.taxes(s) - E.wages(s);
  if (town.ghost) return html($('hud'), `<div class="row"><div class="pill"><span>第 ${n0(s.day + 1)} 天，建造時暫停</span></div><div class="pill">${ic('coin', 18)}<span>${n0(s.gold)}</span>${gi('木材', 18)}<span>${n0(s.st.木材)}</span></div></div>`);
  const next = NEEDS.find(n => n.from > s.pop && s.pop > n.from * .7);
  const list = E.activeNeeds(s).map(n => ({ g: n.g, q: k[n.g] < -.01 ? s.st[n.g] / -k[n.g] : 999 + s.st[n.g] }));
  if (next) list.push({ g: next.g, q: s.st[next.g] < 10 ? 25 : 900, next: next.from }); list.push({ g: '木材', q: 500 }, { g: '工具', q: 5000 }, { g: '蔬菜', q: 6000, next: 40 }, { g: '麵包', q: 6001, next: 80 }, { g: '石材', q: 7000 });
  const top = []; for (const x of list.sort((a, b) => a.q - b.q)) if (top.length < 4 && !top.some(t => t.g === x.g)) top.push(x);
  town.hud = $('hud').getBoundingClientRect().bottom || town.hud;
  html($('hud'), `<div class="row"><button class="pill" data-a="season">${ic(E.season(s).icon, 19)}<span>${E.season(s).name}　第 ${n0(s.day + 1)} 天</span></button><button class="pill goal" data-a="mission">${ic('flag', 17)}<span>${m ? m.t : '全部目標完成'}</span></button><button class="pill gear" data-a="settings" aria-label="設定">${ic('gear', 19)}</button></div>
  <button class="stats" data-a="people"><div class="st">${ic('pop', 30)}<div><b>${Math.floor(s.pop + .02)}<i>/${H}</i></b><small class="${cls(p)}">${p === 0 ? (s.pop >= H - .5 ? (H >= MAX_POP ? '最大人口' : '房屋滿了') : '停止成長') : '每天 ' + d1(p)}</small></div></div><div class="st">${ic(s.miss.length || E.mood(s) < .7 ? 'sad' : 'happy', 28)}<div><b>${Math.min(100, Math.round(E.mood(s) * 100))}%</b><small>滿意度</small></div></div><div class="st">${ic('coin', 28)}<div><b>${n0(s.gold)}</b><small class="${cls(inc)}">薪稅 ${d1(inc) || 0}</small></div></div></button>
  <div class="goods">${top.map(x => { const bad = s.miss.includes(x.g), dl = k[x.g] < -.01 && !x.next ? s.st[x.g] / -k[x.g] : null; return `<button class="g ${bad || (dl !== null && dl < 5) ? 'warn' : ''}" data-a="good" data-g="${x.g}">${gi(x.g, 24)}<div><b>${n0(s.st[x.g])}</b><small>${bad ? '缺貨' : x.next ? x.next + '人起' : dl !== null ? '剩' + n0(Math.min(999, dl)) + '天' : (d1(k[x.g]) || '+0') + '/天'}</small></div></button>`; }).join('')}<button class="g all" data-a="tab" data-t="store"><div><b>${E.names.length}</b><small>全部</small></div></button></div>${s.ev.length ? `<div class="evs">${s.ev.map((e, i) => `<button class="evp ${EVENTS[e.k].good ? 'good' : ''}" data-a="event" data-i="${i}">${evIcon(e, 20)}<span>${evName(e)}，${evLeft(e)}</span></button>`).join('')}</div>` : ''}`);
}
const evIcon = (e, z) => (e.g ? gi(e.g, z) : ic(EVENTS[e.k].icon, z));
const evLeft = e => (e.k === 'fire' ? `${E.burning(s).length} 棟在燒` : e.k === 'plague' ? `${E.sickHomes(s).length} 棟住宅` : `剩 ${Math.max(1, Math.ceil(e.until - s.day))} 天`);
const evName = e => (e.c || '') + EVENTS[e.k].name + (e.g || '');
const SPEED_LABEL = [ic('pause', 20), '1×', '2×', '4×', '8×'];
function side() { html($('side'), town.ghost || (sheet && tab === 'build') || tab === 'store' ? '' : `${tab === 'town' ? `<button class="layer ${town.layer ? 'on' : ''}" data-a="layer" aria-label="顯示居住品質">${ic('heart', 24)}</button>` : ''}<div class="speed">${SPEED_LABEL.map((t, i) => `<button data-a="speed" data-i="${i}" class="${i === speed ? 'on' : ''}" aria-label="${i ? SPEEDS[i] + ' 倍速' : '暫停'}">${t}</button>`).join('')}</div>`); }
function nav() {
  const idle = s.ships.filter(h => !h.city && !h.rep).length;
  html($('nav'), town.ghost ? '' : `<div class="nav ${tab === 'town' ? '' : 'flat'}">${[['town', 'town', '城鎮'], ['build', 'build', '建造'], ['sea', 'sail', '航海圖'], ['store', 'box', '倉庫']].map(t => `<button data-a="tab" data-t="${t[0]}" class="${t[0] === tab ? 'on' : ''}">${ic(t[1], 27)}${t[2]}${t[0] === 'sea' && idle ? `<i>${idle}</i>` : ''}</button>`).join('')}</div>`);
}
function page() {
  const p = $('page'); p.className = tab === 'store' || tab === 'sea' ? tab : '';
  if (tab === 'store') {
    const k = net(E.rates(s));
    html(p, `<div><div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="font-size:24px">倉庫</h2><span style="font-size:14.500px;color:#3d5768">點商品看來源和上限</span></div>${storage()}${(h => `<button class="ship" style="margin:8px 0 0" data-a="haul">${ic('cart', 28)}<div><b>搬運</b><small class="${h.need > h.have + 1 ? 'dn' : ''}">每天要搬 ${n0(h.units)} 件，${h.need > h.have + 1 ? `只能搬約 ${n0(h.can)} 件` : `${h.have} 名搬運工忙得過來`}</small></div></button>`)(L.haulStats(s))}${Object.keys(CATS).map(c => `<div class="sec">${CATS[c]}</div><div class="gr">${E.names.filter(g => GOODS[g].cat === c).map(g => { const nd = E.NEEDS_BY_NAME[g], lk = nd && s.pop < nd.from, full = s.st[g] >= E.limit(s, g) - .5; return `<button class="it ${lk ? 'lk' : ''}" data-a="good" data-g="${g}">${gi(g, 28)}<em>${g}</em><b class="${full ? 'dn' : ''}">${n0(s.st[g])}</b><small class="${s.miss.includes(g) || full ? 'dn' : lk ? '' : cls(k[g])}">${s.miss.includes(g) ? '缺貨' : full ? `上限 ${E.limit(s, g)}` : lk ? nd.from + ' 人起' : Math.abs(k[g]) < .05 ? '持平' : '每天 ' + d1(k[g])}</small></button>`; }).join('')}</div>`).join('')}</div>`);
  } else if (tab === 'sea') {
    const q = PORTS[s.lv + 1], cs = PORTS[s.lv].ships;
    html(p, `<div>${seaMap(s)}<div class="ships">${s.orders.map(o => `<button class="ship order" data-a="order" data-o="${o.id}">${gi(o.g, 30)}<div><b>${o.c}要 ${o.n} 件${o.g}</b><small>${o.got ? `已送 ${o.got} 件，` : ''}每件 ${o.pay}，交齊再加 ${o.bonus} 金幣</small><small class="${o.due - s.day < CITIES[o.c].days / 2 ? 'dn' : ''}">${o.due - s.day < CITIES[o.c].days / 2 ? '現在出發已經來不及' : `${Math.ceil(o.due - s.day)} 天內送到，單程 ${CITIES[o.c].days / 2} 天`}</small></div><em>送貨</em></button>`).join('')}${s.ships.map((h, i) => { const D = h.city && CITIES[h.city].days, V = E.shipSpeed(s, h), P = E.skillPoints(h); return `<button class="ship" data-a="ship" data-i="${i}">${ic('sail', 28)}<div><b>${h.n}</b><span style="font-size:13.500px;color:var(--sub)">　${h.k}，${h.cap} ${E.capLevel(h)} 級</span>${P ? '<small class="up">船長可以選新技能</small>' : ''}<small class="${h.held ? 'dn' : ''}">${h.held ? `倉庫滿了，還有 ${E.sum(h.back)} 件等著卸貨` : h.city ? (h.sold ? `從${h.city}回來，還要 ${Math.max(1, Math.ceil((D - h.t) / V))} 天` : `前往${h.city}，${Math.max(1, Math.ceil((D / 2 - h.t) / V))} 天後到`) + (h.rep ? '，自動往返' : '') : h.rep ? `等貨中，自動往返${h.plan.c}` : h.last ? `停在港口。上趟${h.last.c}收支 ${d1(h.last.inc - h.last.out)}` : '停在港口'}</small>${h.city ? `<div class="bar"><i style="width:${Math.round(h.t / D * 100)}%"></i></div>` : ''}</div>${h.city || h.rep ? '' : '<em>出航</em>'}</button>`; }).join('')}
    ${s.ships.length < cs ? `<button class="ship" data-a="buyship">${ic('coin', 28)}<div><b>買第 ${s.ships.length + 1} 艘船</b><small>可以選船型，600 金幣起</small></div></button>` : ''}
    <button class="ship" data-a="port">${ic('flag', 26)}<div><b>${s.lv} 級港口</b><small>${q ? '升到 ' + (s.lv + 1) + ' 級：' + q.note : '已經是最高等級'}</small></div></button></div></div>`);
  } else html(p, '');
}

// ---------- 面板 ----------
/** 這種商品的原料；直接採收或進口的沒有 */
const parts = g => Object.entries(BUILDINGS[E.makerOf(g)]?.inp || {});
/** 往上游找真正缺的東西 */
function rootOf(g) {
  for (let i = 0; i < 4; i++) { const m = E.makerOf(g), l = s.b.filter(b => b.k === m); if (!l.length || l.some(b => b.off)) return g; const inp = Object.keys(BUILDINGS[m].inp || {}).find(x => s.st[x] < 1); if (!inp) return g; g = inp; }
  return g;
}
const goodBox = (x, n) => { const m = E.makerOf(x), c = E.sellerOf(x, s), bad = s.st[x] < 1; return `<button class="${bad ? 'bad' : ''}" data-a="good" data-g="${x}">${gi(x, 32)}${x}${n ? ' ' + n : ''}<small>${m ? m + (E.count(s, m) ? ' ' + E.count(s, m) : '：還沒蓋') : c + '進口'}</small><small>庫存 ${n0(s.st[x])}</small></button>`; };
/** 原料到成品。每一種原料都可以點進去，看它又是用什麼做的 */
const flow = g => { const p = parts(g); return `<div class="flow">${p.map(([x, n]) => goodBox(x, n)).join('')}${p.length ? ic('arrow', 17) : ''}${goodBox(g, p.length ? BUILDINGS[E.makerOf(g)].out[1] : 0)}</div>`; };
const most = () => E.names.reduce((a, b) => (s.st[b] > s.st[a] ? b : a));
/** 總容量的長條，快滿時變紅並指出占最多的商品 */
function storage() {
  const c = E.cap(s), u = E.used(s), p = u / c, g = most(), over = u > c + .5;
  return `<button class="ship" style="margin:8px 0 0" data-a="limits">${ic('box', 28)}<div><b class="${p >= .995 ? 'dn' : ''}">總存量 ${n0(u)} / ${n0(c)} 件</b><div class="bar"><i style="width:${Math.min(100, Math.round(p * 100))}%;${p >= .9 ? 'background:#c13a2a' : ''}"></i></div><small class="${p >= .9 ? 'dn' : ''}">${over ? '超過總容量，存貨降下來才能再進貨' : p >= .995 ? `全部滿了，${g}占最多` : p >= .9 ? `快滿了，${g}占最多` : E.spare(s) ? `還有 ${E.spare(s)} 件容量沒有分配` : `還能放 ${n0(c - u)} 件`}</small></div><em>調上限</em></button>`;
}
/** 上限的加減鈕；g 是「全部」時 全部一起動 */
const stepper = (g, n) => { const off = n > 0 ? E.spare(s) < (g === '全部' ? E.names.length : 1) : g === '全部' ? !E.sum(s.lim) : s.lim[g] <= 0; return `<button data-a="lim" data-hold data-g="${g}" data-n="${n}" ${off ? 'disabled' : ''} aria-label="${g}上限${n < 0 ? '減少' : '增加'}">${n < 0 ? '−' : '+'}</button>`; };
const bump = (g, n) => (g === '全部' ? E.moveLimits(s, n) : E.setLimit(s, g, s.lim[g] + n));
/** 搬運工人數與手推車。id 是 0 時代表港口倉庫 */
function crew(id) {
  const d = L.depots(s).find(q => q.id === id), n = L.menOf(s, id), max = L.seats(s, d), set = s.crew[id] !== undefined, need = Math.ceil(L.demand(s).need[id]), c = HAUL.cartCost, l = E.lacking(s, c.gold, c.mat);
  return `<h3>搬運</h3><div class="tr"><div class="n">搬運工<small>${set ? '手動設定' : '自動分配'}，附近的工坊需要約 ${need} 名</small></div><div class="stp"><button data-a="crew" data-id="${id}" data-n="${n - 1}" ${n <= 0 ? 'disabled' : ''} aria-label="減少搬運工">−</button><b>${n}</b><button data-a="crew" data-id="${id}" data-n="${n + 1}" ${n >= max ? 'disabled' : ''} aria-label="增加搬運工">+</button></div></div><p class="sum2">最多 ${max} 名。${set ? '' : '忙的時候會自動多派人。'}</p>${set ? `<button class="btn alt" data-a="crew" data-id="${id}" data-n="auto">改回自動分配</button>` : ''}${L.hasCart(s, d) ? `<div class="kv"><span>${ic('cart', 24)}手推車</span><span class="up">有，一次搬 ${HAUL.cart} 件</span></div>` : s.pop < HAUL.cartPop - .5 ? `<div class="kv"><span>${ic('cart', 24)}手推車</span><span>人口 ${HAUL.cartPop} 人後開放</span></div>` : `<button class="btn alt" data-a="cart" data-id="${id}" ${l.length ? 'disabled' : ''}>${ic('cart', 24)}${l.length ? '手推車' + lackText(l) : `買手推車，一次搬 ${HAUL.cart} 件`}</button><div style="display:flex;justify-content:center">${cost(c.gold, c.mat)}</div>`}`;
}
const depotName = id => (id ? s.b.find(b => b.id === id)?.k || '倉庫' : '港口倉庫');
/** 擺放時說明這個位置的影響 */
function placeHint(G) {
  const d = BUILDINGS[G.k], homes = s.b.filter(b => BUILDINGS[b.k].house), R = d.serve || d.garden || d.range || COMFORT.noise[G.k];
  const far = d.out ? `，走到倉庫 ${Math.round(L.nearest(s, G).len)} 格` : '';
  const q = SITE[G.k], n2 = q?.[3] && E.touching(s, G, q[0]); if (n2 === 1) return `產量正常，旁邊有兩處會多 ${q[1] * 100}%${far}`;
  if (!q?.[3]) { const t = E.blocksVein(s, G); if (t) return `會占掉${LAND_NAMES[t]}旁的位置，那裡適合蓋${Object.keys(SITE).find(k => SITE[k][0] === t && SITE[k][3])}`; }
  if (SITE[G.k] && E.siteBonus(s, G)) return `在${SITE[G.k][2]}，產量多 ${Math.round(E.siteBonus(s, G) * 100)}%${far}`;
  if (d.depot) { const a = s.b.filter(b => BUILDINGS[b.k].out && L.nearest(s, b).len > 1.3 * E.dist(b, G) + 1); return a.length ? `縮短 ${a.length} 座工坊的搬運距離` : '這裡省不了多少路'; }
  if (d.guard) return `保護 ${s.b.filter(b => E.burnable(b) && E.dist(b, G) <= R).length} 棟建築`;
  if (R) { const n = homes.filter(b => E.dist(b, G) <= R).length; return COMFORT.noise[G.k] ? (n ? `會吵到 ${n} 棟住宅` : '不會吵到住宅') + far : d.deco ? `${n} 棟住宅的品質增加 ${Math.round(d.deco * 100)}%` : `涵蓋 ${n} 棟住宅`; }
  if (d.house) { const q = E.homeComfort(s, G); return `居住品質 ${Math.round(q.v * 100)}%${q.miss.length ? '，附近缺' + q.miss.join('、') : q.noise.length ? '，太靠近' + [...new Set(q.noise)].join('、') : ''}`; }
  return far ? far.slice(1) : '拖曳到想要的位置';
}
const shipPic = k => svgDoc(fleet(k, '#e2574c'), 60, 84, -30, -42);
/** 隨機行情：說明哪些商品的長期價格特別好 */
function rich(c, k) { const px = s.city[c].px, a = Object.keys(CITIES[c][k]).sort((a, b) => px[a] - px[b]); return k === 'wants' ? `長期高價收購${a.at(-1)}，` : `便宜出售${a[0]}。`; }
const starSum = () => Object.values(store.get(STAR) || {}).reduce((a, b) => a + b, 0);
const stars = (n, z = 26) => `<span class="pts" role="img" aria-label="${n} 顆星">${[1, 2, 3].map(i => `<span style="${i <= n ? '' : 'opacity:.22;filter:grayscale(1)'}">${ic('point', z)}</span>`).join('')}</span>`;
const SHEETS = {
  result() {
    const r = s.result, q = E.scene(s); if (!r || !q) return null; const all = Object.keys(SCENES), next = all[all.indexOf(s.cfg.scene) + 1];
    return `<h2 style="text-align:center;font-size:25px">${r.win ? '過關了！' : '時間到了'}</h2>${r.win ? `<div style="text-align:center;margin:10px 0">${stars(r.star, 46)}</div><p style="text-align:center">「${s.cfg.scene}」在第 ${r.day} 天完成。</p><p class="sum2" style="text-align:center">${q.stars}</p>` : `<p style="text-align:center">「${s.cfg.scene}」沒有全部達成。</p>`}${q.goals.map(g => `<div class="kv"><span>${g.t}</span><span class="${g.ok(s) || r.win ? 'up' : 'dn'}">${g.ok(s) || r.win ? '達成' : g.now(s)}</span></div>`).join('')}${r.win && next ? `<button class="btn" data-a="playscene" data-k="${next}">下一關：${next}</button>` : ''}<button class="btn ${r.win ? 'alt' : ''}" data-a="playscene" data-k="${s.cfg.scene}">再玩一次</button><button class="btn alt" data-a="free">用這座城鎮繼續自由經營</button><button class="btn alt" data-a="slots">回到我的海港</button>`;
  },
  build() {
    const paved = Object.keys(s.road).length, po = s.pop >= PAVE.pop - .5, extra = bt === 'deco' ? `<p class="sum2">裝飾可以讓居住品質超過 100%，人口成長更快，稅收也更多。同一種裝飾對每棟住宅只算一次，合計最多 ${BEAUTY.most * 100}%，所以種類多比較好。</p><button class="card ${po ? '' : 'lock'}" data-a="road"><div class="em">${svgDoc(slab(60, 60), 60, 60)}</div><div><b>石板路</b><span style="font-size:13.500px;color:var(--sub)">　已鋪 ${paved} / ${E.ROADS.length} 段</span><small>路旁的住宅品質增加 ${PAVE.v * 100}%</small>${po ? cost(PAVE.cost, PAVE.mat) : `<small class="dn">人口 ${PAVE.pop} 人後開放</small>`}</div></button>` : '';
    return `<div class="tabs">${Object.keys(TABS).map(t => `<button data-a="bt" data-t="${t}" class="${t === bt ? 'on' : ''}">${TABS[t]}</button>`).join('')}</div>${extra}${Object.keys(BUILDINGS).filter(k => BUILDINGS[k].tab === bt).map(k => {
      const d = BUILDINGS[k], open = E.unlocked(s, k), n = E.count(s, k), ing = d.inp ? Object.keys(d.inp).map(g => `${g} ${d.inp[g]}`).join('、') + ' → ' : '';
      const text = d.text ? d.text : d.deco ? `附近 ${d.range} 格內的住宅品質增加 ${Math.round(d.deco * 100)}%` : d.house ? (d.upgradeOf ? `由木屋升級，可住 ${d.house} 人` : `可住 ${d.house} 人，人口上限 ${E.housing(s)} → ${Math.min(MAX_POP, E.housing(s) + d.house)}`) : `每天 ${ing}${d.out[0]} ${d.out[1]}${YEAR.farms.includes(k) ? '，冬天停產' : ''}${SITE[k]?.[3] ? `，要緊鄰${LAND_NAMES[SITE[k][0]]}` : ''}`;
      return `<button class="card ${open ? '' : 'lock'}" data-a="pick" data-k="${k}"><div class="em">${pic(k)}</div><div><b>${k}</b>${n && !d.mark ? `<span style="font-size:13.500px;color:var(--sub)">　已有 ${n} 座</span>` : ''}<small>${text}</small>${d.mark && n ? '<small class="up">已經蓋好了</small>' : E.isGift(s, k) ? `<small class="up">免費，還有 ${s.gift} 座</small>` : open ? cost(d.cost, d.mat) : `<small class="dn">人口 ${d.pop} 人後開放</small>`}</div></button>`;
    }).join('')}`;
  },
  road({ id }) {
    const q = E.ROADS.find(x => x.id === id), done = s.road[id], n = s.b.filter(b => BUILDINGS[b.k].house && E.roadDist(q, b) <= PAVE.range).length, line = E.ROADS.filter(x => x.id.startsWith(id.slice(0, 2)) && !s.road[x.id]), l = E.lacking(s, PAVE.cost, PAVE.mat), k = line.length, all = { 石材: PAVE.mat.石材 * k }, la = E.lacking(s, PAVE.cost * k, all);
    return head('石板路', ic('build', 30)) + `<p>${done ? '這一段已經鋪好了。' : `會讓路旁 ${n} 棟住宅的品質增加 ${PAVE.v * 100}%。`}點地圖上的道路可以換一段。</p>${done ? '' : `<button class="btn" data-a="pave" ${l.length ? 'disabled' : ''}>${l.length ? lackText(l) : '鋪這一段'}</button><div style="display:flex;justify-content:center">${cost(PAVE.cost, PAVE.mat)}</div>`}${k > 1 || (done && k) ? `<button class="btn alt" data-a="pave" data-all="1" ${la.length ? 'disabled' : ''}>鋪完整條路，還有 ${k} 段</button><div style="display:flex;justify-content:center">${cost(PAVE.cost * k, all)}</div>` : ''}`;
  },
  place() {
    const G = town.ghost, d = BUILDINGS[G.k], fit = E.fits(s, G.k, G.c, G.r), ok = fit && E.sited(s, G.k, G.c, G.r), free = E.isGift(s, G.k), l = free ? [] : E.lacking(s, d.cost, d.mat);
    return `<div class="place"><div><b style="font-size:18px">${G.k}</b><div style="font-size:14px;color:var(--sub)" class="${l.length || !ok ? 'dn' : ''}">${!fit ? '這裡不能蓋' : !ok ? `要緊鄰${LAND_NAMES[SITE[G.k][0]]}，請拖到發亮的地形旁` : l.length ? lackText(l) : placeHint(G)}</div>${free ? '<div class="up">免費</div>' : cost(d.cost, d.mat)}</div><button class="rb" data-a="cancel" aria-label="取消">${ic('x', 24)}</button><button class="rb ok" data-a="put" aria-label="建造" ${ok && !l.length ? '' : 'disabled'}>${ic('ok', 28)}</button></div>`;
  },
  info({ id }) {
    const b = s.b.find(q => q.id === id); if (!b) return null; const d = BUILDINGS[b.k], up = BUILDINGS.磚屋, half = `退回 ${Math.floor(d.cost / 2)} 金幣和一半建材`;
    let t = '', no = false;
    if (b.ruin) { const c = E.repairCost(b), l = E.lacking(s, c.gold, c.mat); no = true; t = `<p class="dn">被火燒毀了，修好才能使用。</p><button class="btn" data-a="repair" ${l.length ? 'disabled' : ''}>${l.length ? lackText(l) : '修理'}</button><div style="display:flex;justify-content:center">${cost(c.gold, c.mat)}</div>`; }
    else if (b.fire > 0) { const v = E.fireCost(s); no = true; t = `<p class="dn">失火了！${E.covered(s, b, '消防站') ? '消防站正在滅火，很快就會控制住。' : E.covered(s, b, '水井') ? '居民正從附近的水井提水，但滅得很慢。' : '附近沒有消防站也沒有水井，很可能會燒毀。'}</p><button class="btn" data-a="douse" ${s.gold < v ? 'disabled' : ''}>花 ${v} 金幣馬上撲滅全部的火</button>`; }
    else if (d.text) t = `<p class="up" style="font-size:17px">${d.text}</p>` + (d.depot ? crew(b.id) : '');
    else if (d.deco) t = `<p class="up">附近 ${d.range} 格內有 ${s.b.filter(x => BUILDINGS[x.k].house && E.dist(x, b) <= d.range).length} 棟住宅，品質增加 ${Math.round(d.deco * 100)}%。</p>`;
    else if (d.house) { t = `${b.sick > 0 ? `<p class="dn">住戶生病了，${E.covered(s, b, '診所') ? '附近的診所正在治療。' : '附近沒有診所，會病得比較久。'}</p>` : ''}<p>可以住 ${d.house} 人。全城住了 ${n0(s.pop)} 人，上限 ${E.housing(s)} 人。</p>`; const q = E.homeComfort(s, b); t += `<div class="kv"><span>居住品質</span><span class="${q.v >= .8 ? 'up' : 'dn'}">${Math.round(q.v * 100)}%</span></div>${COMFORT.needs.filter(n => s.pop >= n.from).map(n => `<div class="kv"><span>${n.k}</span><span class="${q.miss.includes(n.k) ? 'dn' : ''}">${q.miss.includes(n.k) ? '附近沒有' : '附近有'}</span></div>`).join('')}${q.deco.v ? `<div class="kv"><span>美化</span><span class="up">${q.deco.list.join('、')}，增加 ${Math.round(q.deco.v * 100)}%</span></div>` : ''}${q.noise.length ? `<div class="kv"><span>吵鬧的工坊</span><span class="dn">${[...new Set(q.noise)].join('、')}</span></div>` : ''}${q.garden ? '<div class="kv"><span>花園</span><span class="up">附近有</span></div>' : ''}`; if (b.k === '木屋') { const l = E.lacking(s, up.cost, up.mat), o = E.unlocked(s, '磚屋'); t += `<button class="btn" data-a="upgrade" ${o && !l.length ? '' : 'disabled'}>升級成磚屋，可住 40 人</button><div style="display:flex;justify-content:center">${cost(up.cost, up.mat)}</div>${o ? '' : `<p class="dn" style="text-align:center">人口 ${up.pop} 人後開放</p>`}`; } }
    else {
      const e = E.efficiency(s), st = b.off ? '你已暫停這座建築' : b.stop === 'winter' ? `冬天休耕，不用付薪資。${Math.max(1, Math.ceil(E.winterStock(s)))} 天後恢復` : b.stop === 'full' ? `停工：${d.out[0]}達到上限 ${E.limit(s, d.out[0])} 件` : b.stop === 'room' ? '停工：倉庫總容量滿了' : b.stop === 'haul' ? '停工：門口堆滿了，等人來搬' : b.stop === 'input' ? '停工：倉庫有原料，等人送來' : GOODS[b.stop] ? `停工：倉庫沒有${b.stop}` : e < .99 ? `人手不足，只有 ${Math.round(e * 100)}% 產量` : b.site ? `正常生產，在${SITE[b.k][3] ? '兩處' + LAND_NAMES[SITE[b.k][0]] + '旁' : SITE[b.k][2]}多 ${Math.round(b.site * 100)}%` : '正常生產';
      const w = L.nearest(s, b); t = `<p class="${b.off || b.stop || e < .99 ? 'dn' : 'up'}">${st}</p><div class="flow">${d.inp ? Object.keys(d.inp).map(g => `<div class="${s.st[g] < 1 ? 'bad' : ''}">${gi(g, 32)}${g} ${d.inp[g]}<small>庫存 ${n0(s.st[g])}</small></div>`).join('') + ic('arrow', 17) : ''}<div>${gi(d.out[0], 32)}${d.out[0]} ${d.out[1]}<small>庫存 ${n0(s.st[d.out[0]])}</small></div></div><p class="sum2">以上是每天的基本數量。需要 ${WORKERS} 名工人，薪資每天 ${Math.round(POP.upkeep[s.lv] * E.level(s).wage * 10) / 10} 金幣。</p><div class="kv"><span>門口等搬的${d.out[0]}</span><span class="${b.stop === 'haul' ? 'dn' : ''}">${n0(b.box || 0)} / ${n0(L.boxCap(b))}</span></div>${Object.keys(d.inp || {}).map(g => `<div class="kv"><span>門口的${g}</span><span class="${(b.inb?.[g] || 0) < d.inp[g] * .3 ? 'dn' : ''}">${n0(b.inb?.[g] || 0)}，可用 ${Math.round((b.inb?.[g] || 0) / d.inp[g] * 10) / 10} 天</span></div>`).join('')}<div class="kv"><span>最近的倉庫</span><span class="${w.len > 22 ? 'dn' : ''}">${depotName(w.d)}，走 ${Math.round(w.len)} 格</span></div>${b.stop === 'full' ? `<button class="btn" data-a="good" data-g="${d.out[0]}">調高${d.out[0]}的上限</button>` : ''}<button class="btn alt" data-a="prio">${b.prio ? '取消優先搬運' : '優先搬運這裡'}</button><button class="btn alt" data-a="toggle">${b.off ? '恢復生產' : '暫停生產'}</button>`;
    }
    return head(b.k, `<div>${pic(b.k, b.id % 6).replace(/width="([\d.]+)" height="([\d.]+)"/, (_, w, h) => `width="${w * .6}" height="${h * .6}"`)}</div>`) + t + (b.fire > 0 ? '' : `<button class="btn ${sure === 'demo' ? 'red' : 'alt'}" data-a="demo">${sure === 'demo' ? '確定拆除？' + (no ? '不會退錢' : half) : '拆除'}</button>`);
  },
  good({ g }) {
    const r = E.rates(s), nd = E.NEEDS_BY_NAME[g], c = E.sellerOf(g, s), m = E.makerOf(g), k = r.make[g] - r.use[g], uses = Object.keys(BUILDINGS).filter(b => BUILDINGS[b].inp?.[g]), mats = Object.keys(BUILDINGS).filter(b => BUILDINGS[b].mat?.[g]), want = Object.keys(CITIES).filter(q => CITIES[q].wants[g]), from = Object.keys(CITIES).filter(q => CITIES[q].sells[g]);
    let a = ''; if (m && !E.unlocked(s, m)) a += `<p class="sum2">${m}要人口 ${BUILDINGS[m].pop} 人才開放。</p>`;
    if (m) a += `<button class="btn" data-a="goto" data-k="${m}">蓋${m}</button>`; if (c) a += `<button class="btn ${m ? 'alt' : ''}" data-a="gocity" data-c="${c}">${E.cityOpen(s, c) ? `派船到${c}買${g}` : `${c}要 ${CITIES[c].lv} 級港口才能去`}</button>`;
    return head(g, gi(g, 34)) + flow(g) + `<div class="kv"><span>庫存</span><span class="${s.st[g] >= E.limit(s, g) - .5 ? 'dn' : ''}">${n0(s.st[g])}</span></div><div class="tr"><div class="n">最多存<small>未分配 <span data-spare>${E.spare(s)}</span> 件</small></div><div class="stp">${stepper(g, -1)}<b data-lim="${g}">${E.limit(s, g)}</b>${stepper(g, 1)}</div></div>${s.st[g] > E.limit(s, g) + .5 ? `<p class="dn" style="font-size:15px">比上限多 ${n0(s.st[g] - E.limit(s, g))} 件。會等消耗或運出，不會丟掉。</p>` : ''}<button class="btn alt" data-a="limits">調整全部商品的上限</button>${s.b.some(b => BUILDINGS[b.k].out?.[0] === g && b.box >= 1) ? `<div class="kv"><span>工坊門口等搬</span><span>${n0(s.b.reduce((n, b) => n + (BUILDINGS[b.k].out?.[0] === g ? b.box || 0 : 0), 0))}</span></div>` : ''}<div class="kv"><span>每天生產</span><span>${Math.round(r.make[g] * 10) / 10}</span></div><div class="kv"><span>每天消耗</span><span>${Math.round(r.use[g] * 10) / 10}</span></div><div class="kv"><span>每天增減</span><span class="${cls(k)}">${d1(k) || 0}</span></div>${nd ? `<div class="kv"><span>居民需要</span><span>${nd.from ? nd.from + ' 人起，' : ''}每 100 人每天 ${nd.use}${nd.basic ? '，缺了人口會減少' : '，缺了人口停止成長'}</span></div>` : ''}${UPKEEP.filter(u => u.g === g).map(u => `<div class="kv"><span>${u.t}</span><span>${u.from} 人起，缺了${u.lack}</span></div>`).join('')}${uses.length ? `<div class="kv"><span>加工用途</span><span>${uses.join('、')}</span></div>` : ''}${mats.length && GOODS[g].cat === 'mat' ? `<div class="kv"><span>建造用途</span><span>${mats.length > 4 ? mats.slice(0, 3).join('、') + `等 ${mats.length} 種建築` : mats.join('、')}</span></div>` : ''}${PORTS.some(p => p?.mat?.[g]) ? '<div class="kv"><span>港口用途</span><span>升級港口</span></div>' : ''}${want.length ? `<h3>可以賣到</h3>${want.map(q => `<div class="kv"><span>${q}</span><span>${E.cityOpen(s, q) ? '收購價 ' + wantPrice(q, g) : CITIES[q].lv + ' 級港口開放'}</span></div>`).join('')}` : ''}${from.length ? `<h3>可以買自</h3>${from.map(q => `<div class="kv"><span>${q}</span><span>${E.cityOpen(s, q) ? '售價 ' + sellPrice(q, g) : CITIES[q].lv + ' 級港口開放'}</span></div>`).join('')}` : ''}` + a;
  },
  season() {
    const i = E.seasonIndex(s), q = SEASONS[i], w = WEATHER[E.weather(s)], left = Math.max(1, Math.ceil(YEAR.days - E.seasonDay(s))), next = SEASONS[(i + 1) % 4], days = E.winterStock(s), r = E.rates(s);
    const food = days ? ['蔬菜', '小麥', '麵包'].filter(g => r.use[g] > 0 && (g !== '麵包' || !r.make.麵包)) : [];
    return head(`第 ${E.year(s)} 年，${q.name}天`, ic(q.icon, 34)) + `<p>${q.text}</p><div class="kv"><span>這一季還有</span><span>${left} 天</span></div><div class="kv"><span>今天天氣</span><span style="white-space:nowrap">${w.name}</span></div><p class="sum2">${w.text}</p>${food.length ? `<h3>${i === 3 ? '到春天還需要' : '過冬需要存'}</h3>${food.map(g => { const n = Math.ceil(r.use[g] * days); return `<div class="kv"><span>${gi(g, 24)}${g}</span><span class="${s.st[g] >= n ? 'up' : 'dn'}">${n0(s.st[g])} / ${n} 件</span></div>`; }).join('')}` : ''}<h3>接下來</h3>${[1, 2, 3].map(k => { const x = SEASONS[(i + k) % 4]; return `<div class="kv left"><span>${ic(x.icon, 26)}<span>${x.name}天，${left + YEAR.days * (k - 1)} 天後<br><span style="font-size:14px;color:var(--sub)">${x.text}</span></span></span></div>`; }).join('')}`;
  },
  person({ i }) {
    const p = town.folk.list[i]; if (!p) return null; const h = s.b.find(b => b.id === p.home), job = s.b.find(b => b.id === p.job), q = h && E.homeComfort(s, h);
    return head(p.name, ic('worker', 34)) + `<p>${doing(s, p)}。</p>${says(s, p).map(([t, k, v]) => `<div class="say"><span>「${t}」</span>${k === 'good' ? `<button class="btn alt" data-a="good" data-g="${v}">${gi(v, 20)}看${v}</button>` : k === 'goto' ? `<button class="btn alt" data-a="goto" data-k="${v}">蓋${v}</button>` : ''}</div>`).join('')}<div class="kv"><span>工作</span><span>${job ? job.k + '工人' : '沒有固定工作'}</span></div>${q ? `<div class="kv"><span>住處</span><span class="${q.v >= .8 ? 'up' : q.v < .55 ? 'dn' : ''}">${h.k}，居住品質 ${Math.round(q.v * 100)}%</span></div>` : ''}`;
  },
  haul() {
    const h = L.haulStats(s), far = s.b.filter(b => BUILDINGS[b.k].out && !E.idle(s, b)).map(b => [b, L.nearest(s, b)]).sort((a, b) => b[1].len - a[1].len).slice(0, 3), wait = s.b.filter(b => b.stop === 'haul' || b.stop === 'input'), low = h.need > h.have + 1;
    return head('搬運', ic('cart', 34)) + `<p class="${low ? 'dn' : 'up'}">${low ? (h.have >= h.max ? '搬運工已經全部派出，還是搬不完。多蓋小倉庫或買手推車。' : '搬運工不夠，正在自動增加。') : '搬運工忙得過來。'}</p><div class="kv"><span>每天要搬</span><span>${n0(h.units)} 件</span></div><div class="kv"><span>每天能搬</span><span class="${low ? 'dn' : ''}">約 ${n0(h.can)} 件</span></div><div class="kv"><span>搬運工</span><span>${h.have} 名，最多 ${h.max} 名</span></div>${wait.length ? `<h3>停工等搬運</h3>${wait.slice(0, 4).map(b => `<button class="kv" style="width:100%" data-a="see" data-id="${b.id}"><span style="color:var(--ink)">${b.k}</span><span class="dn">${b.stop === 'haul' ? '門口堆滿了' : '原料還沒送到'} ›</span></button>`).join('')}` : ''}<h3>離倉庫最遠的工坊</h3>${far.map(([b, w]) => `<button class="kv" style="width:100%" data-a="see" data-id="${b.id}"><span style="color:var(--ink)">${b.k}</span><span>${Math.round(w.len)} 格 ›</span></button>`).join('')}<h3>倉庫</h3>${L.depots(s).map(d => `<button class="kv" style="width:100%" data-a="${d.port ? 'port' : 'see'}" data-id="${d.id}"><span style="color:var(--ink)">${d.k}</span><span>${L.menOf(s, d.id)} / ${L.seats(s, d)} 名${L.hasCart(s, d) ? '，有手推車' : ''} ›</span></button>`).join('')}<button class="btn" data-a="goto" data-k="小倉庫">${ic('box', 22)}蓋小倉庫${s.gift ? `（免費 ${s.gift} 座）` : ''}</button><p class="sum2">石板路可以讓搬運工走快 25%。</p>`;
  },
  hauling() {
    return `<h2 style="text-align:center;font-size:23px;margin-bottom:8px">貨物要靠人搬了</h2>${[['cart', '搬運工把工坊的產品搬進倉庫，也把原料送過去'], ['box', '門口可以放 3 天份，堆滿或缺原料才會停工'], ['town', '工坊離倉庫越遠，搬得越慢。小倉庫可以縮短距離']].map(q => `<div class="kv left"><span>${ic(q[0], 28)}<span>${q[1]}</span></span></div>`).join('')}<p style="background:#fff5d6;border-radius:12px;padding:10px 12px;margin-top:12px">你的城鎮已經配好搬運工，另外送你兩座免費的小倉庫。</p><button class="btn" data-a="goto" data-k="小倉庫">現在蓋小倉庫</button><button class="btn alt" data-a="close">之後再蓋</button>`;
  },
  porter({ i }) {
    const m = s.men[i]; if (!m) return null; const b = s.b.find(q => q.id === m.b), k = b?.k || '工坊', t = !m.b ? '在倉庫等工作。' : m.back ? (m.n && m.x >= m.L ? `帶著 ${m.n} 件${m.g}，在等倉庫有空位。` : m.n ? `正把 ${m.n} 件${m.g}從${k}搬回${depotName(m.d)}。` : `正走回${depotName(m.d)}。`) : m.n ? `正把 ${m.n} 件${m.g}送到${k}。` : `正要去${k}搬${b ? BUILDINGS[b.k].out[0] : '貨'}。`;
    return head('搬運工', ic('cart', 34)) + `<p style="font-size:17px">${t}</p><div class="kv"><span>所屬倉庫</span><span>${depotName(m.d)}</span></div>${m.b ? `<div class="kv"><span>這段路</span><span>${Math.round(m.L)} 格，已走 ${Math.min(100, Math.round(m.x / m.L * 100))}%</span></div>` : ''}${b ? `<button class="btn alt" data-a="see" data-id="${b.id}">看${b.k}</button>` : ''}<button class="btn alt" data-a="haul">看全城搬運</button>`;
  },
  veins() {
    return `<h2 style="text-align:center;font-size:23px;margin-bottom:8px">原料要蓋在對應的地形旁</h2>${Object.keys(SITE).filter(k => SITE[k][3]).map(k => `<div class="kv"><span>${gi(BUILDINGS[k].out[0], 26)}${k}</span><span>緊鄰${LAND_NAMES[SITE[k][0]]}</span></div>`).join('')}<p style="margin-top:10px">選好建築後，適合的地形會發亮，中間隔一條路也可以。旁邊有兩處時產量多 40%。地形挖不完。</p><p style="background:#fff5d6;border-radius:12px;padding:10px 12px">鐵也可以自己做了：礦場挖鐵礦石，冶煉廠把它煉成鐵。已經蓋好的建築照常生產，拆掉重蓋才要符合新規則。</p><button class="btn" data-a="close">知道了</button>`;
  },
  chains() {
    const d = Math.max(0, Math.ceil((s.grace || 0) - s.day));
    return `<h2 style="text-align:center;font-size:23px;margin-bottom:8px">商品增加到 ${E.names.length} 種</h2>${[['flour', '麵包改用麵粉做，要蓋磨坊，把小麥磨成麵粉'], ['barrel', '啤酒要木桶，家具要布料和工具'], ['lamp', '居民之後還會需要蠟燭、鞋子和油燈'], ['tool', '工坊、磚屋、石板路、教堂和診所每天會用掉加工品'], ['town', '北邊多了一大塊空地，倉庫也變大了'], ['ore', '伐木、採沙、挖黏土、採石和挖鐵礦，要蓋在對應的地形旁']].map(q => `<div class="kv left"><span>${ic(q[0], 28)}<span>${q[1]}</span></span></div>`).join('')}<p style="background:#fff5d6;border-radius:12px;padding:10px 12px;margin-top:12px">送你一批麵粉、木桶和玻璃。新的需求和維修 ${d} 天後才開始，先把磨坊蓋好。</p>${E.has(s, '麵包坊') && !E.has(s, '磨坊') ? '<button class="btn" data-a="goto" data-k="磨坊">現在蓋磨坊</button>' : ''}<button class="btn alt" data-a="close">之後再看</button>`;
  },
  people() {
    const r = E.rates(s), H = E.housing(s), p = popRate(), j = E.jobs(s), w = E.workers(s), next = NEEDS.find(n => s.pop < n.from);
    const why = p > 0 ? '基本需求都有供應，人口正在成長。' : p < 0 ? (s.pop > H + .5 ? '房屋不夠住，人口正在減少。' : `缺少${s.miss.filter(g => E.NEEDS_BY_NAME[g].basic).join('、')}，人口正在減少。`) : s.miss.length ? `缺少${s.miss.join('、')}，人口停止成長。` : H >= MAX_POP ? '已經是最大人口。' : '房屋滿了，再蓋房屋就會繼續成長。';
    return head('居民', ic('pop', 34)) + `<p class="${cls(p)}">${why}</p>${E.activeNeeds(s).map(n => `<button class="kv" style="width:100%" data-a="good" data-g="${n.g}"><span>${gi(n.g, 24)}${n.g}</span><span class="${s.miss.includes(n.g) ? 'dn' : ''}">${s.miss.includes(n.g) ? '缺貨' : '庫存 ' + n0(s.st[n.g])}，每天用 ${Math.round(n.use * s.pop / 10) / 10}</span></button>`).join('')}${next ? `<div class="kv"><span>${gi(next.g, 24)}${next.g}</span><span>${next.from} 人時開始需要</span></div>` : ''}${(a => (a.length ? `<h3>維修和公共設施</h3>${a.map(u => `<button class="kv" style="width:100%" data-a="good" data-g="${u.g}"><span>${gi(u.g, 24)}${u.t}</span><span class="${E.lacks(s, u.k) ? 'dn' : ''}">${E.lacks(s, u.k) ? u.lack : `每天用${u.g} ${Math.round(u.n * 10) / 10}`}</span></button>`).join('')}` : ''))(E.upkeep(s).filter(u => u.n))}<h3>居住品質</h3><button class="kv" style="width:100%" data-a="layer"><span style="color:var(--ink)">全城平均</span><span class="${s.comfort >= .8 ? 'up' : s.comfort < .55 ? 'dn' : ''}">${Math.round(s.comfort * 100)}%，點這裡看地圖</span></button><p class="sum2">品質越高，人口成長越快，稅收也越多。住宅附近需要：${COMFORT.needs.map(n => `${n.k}（${n.from} 人起）`).join('、')}。工坊太近會降低品質，花園可以提高。「建造」的「美化」可以讓品質超過 100%。</p><h3>工作與收支</h3><div class="kv"><span>工人</span><span class="${j > w ? 'dn' : ''}">需要 ${j}，現有 ${w}${j > w ? `，產量剩 ${Math.round(E.efficiency(s) * 100)}%` : ''}</span></div><div class="kv"><span>每天稅收</span><span>${Math.round(E.taxes(s) * 10) / 10} 金幣</span></div><div class="kv"><span>每天薪資</span><span>${E.wages(s)} 金幣</span></div><div class="kv"><span>貿易總收支</span><span>${n0(s.stat.earned)} 金幣</span></div>`;
  },
  achievements() {
    const g = store.get(ACH) || {}, n = ACHIEVEMENTS.filter(a => s.ach[a.id] || g[a.id]).length;
    return head(`成就 ${n} / ${ACHIEVEMENTS.length}`, ic('star', 32)) + `<p class="sum2">重新開始遊戲，成就也會保留。</p>${ACHIEVEMENTS.map(a => { const ok = s.ach[a.id] || g[a.id]; return `<div class="kv" style="padding:7px 0"><span><span style="${ok ? '' : 'opacity:.25;filter:grayscale(1)'}">${ic('star', 30)}</span><span style="display:block">${a.t}<br><span style="font-size:14px;color:var(--sub)">${a.d}</span></span></span><span style="white-space:nowrap">${ok ? '達成' : ''}</span></div>`; }).join('')}`;
  },
  mission() {
    const q = E.scene(s); if (q) return head(s.cfg.scene, ic(q.icon, 32)) + `<p>${q.text}</p><div class="kv"><span>期限</span><span class="${E.sceneLeft(s) < 15 ? 'dn' : ''}">還有 ${E.sceneLeft(s)} 天</span></div><h3>同時達成就過關</h3>${q.goals.map(g => `<div class="kv" style="min-height:44px"><span>${g.t}</span><span class="${g.ok(s) ? 'up' : ''}" style="white-space:nowrap">${g.ok(s) ? '達成' : g.now(s)}</span></div>`).join('')}<p class="sum2">${q.stars}</p>${s.result ? '<button class="btn" data-a="result">看結果</button>' : ''}`;
    const got = store.get(ACH) || {}, ab = `<button class="btn alt" data-a="achievements">${ic('star', 24)}成就 ${ACHIEVEMENTS.filter(a => s.ach[a.id] || got[a.id]).length} / ${ACHIEVEMENTS.length}</button>`, sb = `<button class="btn alt" data-a="scenes">${ic('flag', 24)}劇本關卡 ${starSum()} / ${Object.keys(SCENES).length * 3} 顆星</button>`;
    const c = E.chapter(s); if (!c) return head('目標', ic('flag', 28)) + `<p>五章目標全部完成了。海港會繼續發展。</p>` + ab + sb;
    return head(`第 ${s.ch + 1} 章：${c.name}`, `<span style="color:#d79d17">${ic('flag', 28)}</span>`) + `<p class="sum2">可以用任何順序完成。全部完成再得 ${c.gold} 金幣。</p>${c.goals.map(m => { const ok = s.done[m.id]; return `<div class="kv" style="padding:7px 0"><span><span style="color:var(--green);width:20px">${ok ? ic('ok', 18) : ''}</span><span style="display:block">${m.t}<br><span style="font-size:14px;color:var(--sub)">${m.d}</span></span></span><span style="white-space:nowrap">${ok ? '完成' : m.gold + ' 金幣'}</span></div>`; }).join('')}<p class="sum2">${s.ch ? '已完成：' + CHAPTERS.slice(0, s.ch).map(x => x.name).join('、') + '。' : ''}${CHAPTERS[s.ch + 1] ? `下一章：${CHAPTERS[s.ch + 1].name}。` : ''}</p>` + ab + sb;
  },
  event({ i }) {
    const e = s.ev[i]; if (!e) return null; const d = EVENTS[e.k], v = E.doctorCost(s);
    if (e.k === 'fire') { const a = E.burning(s), c = E.fireCost(s), st = a.filter(b => E.covered(s, b, '消防站')).length, w = a.filter(b => E.covered(s, b, '水井')).length; return head('火災', evIcon(e, 34)) + `<p>${d.text}</p><div class="kv"><span>正在燒</span><span class="dn">${a.map(b => b.k).join('、')}</span></div><div class="kv"><span>附近有消防站</span><span class="${st < a.length ? 'dn' : 'up'}">${st} / ${a.length} 棟</span></div><div class="kv"><span>附近有水井</span><span class="${w < a.length ? 'dn' : 'up'}">${w} / ${a.length} 棟</span></div>${e.lost ? `<div class="kv"><span>已經燒毀</span><span class="dn">${e.lost} 棟</span></div>` : ''}<p class="sum2">${st === a.length ? '消防站會在半天左右撲滅。' : '沒有消防站時，大約四天就會燒毀，火也會蔓延。'}</p><button class="btn" data-a="douse" ${s.gold < c ? 'disabled' : ''}>花 ${c} 金幣馬上撲滅</button><button class="btn alt" data-a="resume">交給居民處理</button>`; }
    if (e.k === 'plague') { const a = E.sickHomes(s), doc = a.filter(b => E.covered(s, b, '診所')).length, p = Math.round(E.sickShare(s) * 100); return head('流行病', evIcon(e, 34)) + `<p>${d.text}</p><div class="kv"><span>生病的住宅</span><span class="dn">${a.length} 棟（全城 ${p}%）</span></div><div class="kv"><span>附近有診所</span><span class="${doc < a.length ? 'dn' : 'up'}">${doc} / ${a.length} 棟</span></div><p class="sum2">沒有診所要 7 天才會好，也容易傳給附近的住宅。有診所大約 2 天。</p><button class="btn" data-a="doctor" ${s.gold < v ? 'disabled' : ''}>花 ${v} 金幣請醫生治好全部</button>${doc < a.length ? '<button class="btn alt" data-a="goto" data-k="診所">蓋診所</button>' : ''}<button class="btn alt" data-a="resume">等病人自己好</button>`; }
    return head(d.name, evIcon(e, 34)) + `<p style="font-size:17px">${e.g ? e.c + '的' + e.g + '：' : e.c ? e.c + '：' : ''}${d.text}</p><p class="sum2">還有 ${Math.max(1, Math.ceil(e.until - s.day))} 天結束。</p>${e.k === 'drought' ? (a => (a.length ? `<div class="kv"><span>附近有水井的農田</span><span>${a.filter(b => E.covered(s, b, '水井')).length} / ${a.length} 塊</span></div><button class="btn" data-a="goto" data-k="水井">蓋水井</button>` : ''))(s.b.filter(b => YEAR.farms.includes(b.k))) : e.c ? `<button class="btn" data-a="gocity" data-c="${e.c}">${ic('sail', 22)}派船到${e.c}</button>` : ''}`;
  },
  limits() {
    const c = E.cap(s), D = L.depots(s), n = D.filter(d => d.k === '小倉庫').length, big = E.has(s, '大倉庫'), left = E.spare(s);
    return head('倉庫容量', ic('box', 32)) + `<div class="kv"><span>總存量</span><span class="${E.used(s) >= c - 1 ? 'dn' : ''}">${n0(E.used(s))} / ${n0(c)} 件</span></div><p class="sum2">各項上限加起來不能超過總容量。長按加減鈕會連續調整。</p>
    <div class="lims"><div class="kv"><span>未分配</span><span class="${left ? 'up' : ''}"><span data-spare>${left}</span> 件</span></div><div class="tr"><div class="n">全部<small>${E.names.length} 種一起加減 1</small></div><div class="stp">${stepper('全部', -1)}<b></b>${stepper('全部', 1)}</div></div></div>
    <button class="btn ${sure === 'auto' ? '' : 'alt'}" data-a="autolim">${sure === 'auto' ? '確定？會蓋掉你設定的上限' : '一鍵分配'}</button>${sure === 'auto' ? '<p class="sum2">依居民、工坊和建造的需要，分完所有容量。</p>' : ''}
    ${E.names.map(g => { const f = s.st[g] >= E.limit(s, g) - .5; return `<div class="tr">${gi(g, 28)}<div class="n">${g}<small class="${f ? 'dn' : ''}">現有 ${n0(s.st[g])}</small></div><div class="stp">${stepper(g, -1)}<b data-lim="${g}" class="${f ? 'dn' : ''}">${E.limit(s, g)}</b>${stepper(g, 1)}</div></div>`; }).join('')}
    <h3>容量來源</h3><div class="kv"><span>${s.lv} 級港口</span><span>${n0(PORTS[s.lv].cap)}</span></div>${n ? `<div class="kv"><span>小倉庫 ${n} 座</span><span>+${n0(n * BUILDINGS.小倉庫.room)}</span></div>` : ''}${big ? `<div class="kv"><span>大倉庫</span><span>+${BUILDINGS.大倉庫.room}</span></div>` : ''}<button class="btn" data-a="goto" data-k="小倉庫">${ic('box', 22)}蓋小倉庫，多 ${BUILDINGS.小倉庫.room} 件${s.gift ? `（免費 ${s.gift} 座）` : ''}</button>`;
  },
  storage() {
    const u = E.used(s), c = E.cap(s);
    return `<h2 style="text-align:center;font-size:23px;margin-bottom:8px">倉庫上限改了</h2>${[['box', '所有商品的上限加起來，就是倉庫總容量'], ['town', `每多一座小倉庫多 ${BUILDINGS.小倉庫.room} 件，由你決定分給誰`], ['ok', '不想慢慢調，可以按「一鍵分配」']].map(q => `<div class="kv left"><span>${ic(q[0], 28)}<span>${q[1]}</span></span></div>`).join('')}<p style="background:#fff5d6;border-radius:12px;padding:10px 12px;margin-top:12px">你現在有 ${n0(u)} 件貨，總容量是 ${n0(c)} 件。${u > c ? '存貨都會保留，但降下來之前不能再進貨。' : '上限已經先依現有存量分配好。'}${s.gift ? `送你 ${s.gift} 座免費的小倉庫。` : ''}</p>${s.gift ? '<button class="btn" data-a="goto" data-k="小倉庫">現在蓋小倉庫</button>' : '<button class="btn" data-a="limits">看各項上限</button>'}<button class="btn alt" data-a="close">${s.gift ? '之後再蓋' : '知道了'}</button>`;
  },
  port() {
    const q = PORTS[s.lv + 1], p = PORTS[s.lv]; let t = `<div class="kv"><span>港口倉庫容量</span><span>${n0(p.cap)} 件</span></div><div class="kv"><span>每艘船載貨</span><span>${p.cargo} 件</span></div><div class="kv"><span>船隻</span><span>${s.ships.length} / ${p.ships} 艘</span></div>`;
    if (q) { const l = E.lacking(s, q.cost, q.mat), o = s.pop >= q.pop - .5; t += `<h3>升到 ${s.lv + 1} 級</h3><p>港口倉庫容量變成 ${n0(q.cap)} 件。${q.note}。每座生產建築的薪資從 ${POP.upkeep[s.lv]} 變成 ${POP.upkeep[s.lv + 1]} 金幣。</p>${cost(q.cost, q.mat)}<button class="btn" data-a="upport" ${o && !l.length ? '' : 'disabled'}>${!o ? `人口 ${q.pop} 人後可以升級` : l.length ? lackText(l) : '升級港口'}</button>`; }
    t += crew(0); if (s.ships.length < p.ships) t += '<button class="btn alt" data-a="buyship">買一艘船</button>';
    return head(`${s.lv} 級港口`, ic('sail', 30)) + t;
  },
  city({ c }) {
    const d = CITIES[c], q = s.city[c], o = E.cityOpen(s, c), dir = q.dir || 0;
    return head(c, `<span style="color:#3b82b5">${ic('town', 30)}</span>`) + (o ? `<p class="${cls(dir)}">${dir > 0 ? '供應還不錯，人口正在成長。' : dir < 0 ? '長期缺貨，人口正在減少。' : '供應普通，人口持平。'}</p>` : `<p class="dn">港口升到 ${d.lv} 級後可以通商。</p>`) + `<div class="kv"><span>人口</span><span>${n0(q.pop)} / ${d.max} 人</span></div><div class="kv"><span>來回時間</span><span>${d.days} 天</span></div>${o && Object.values(q.px || {}).length ? `<p class="sum2">這一局${rich(c, 'wants')}${rich(c, 'sells')}</p>` : ''}<h3>需要（缺貨時漲價，充足時跌價）</h3>${Object.keys(d.wants).map(g => { const u = d.wants[g][0] * q.pop / 100, days = q.s[g] / u; return `<div class="kv"><span>${gi(g, 24)}${g}</span><span>${days < .5 ? '缺貨' : `還夠 ${n0(days)} 天`}，收購價 ${wantPrice(c, g)}</span></div>`; }).join('')}<h3>出售（存貨越少，賣得越貴）</h3>${Object.keys(d.sells).map(g => `<div class="kv"><span>${gi(g, 24)}${g}</span><span>現有 ${n0(q.t[g])}，售價 ${sellPrice(c, g)}</span></div>`).join('')}<p class="sum2">持續供應一半左右的商品，${c}就會成長，也會出售更多貨物。</p>${o ? `<button class="btn" data-a="gocity" data-c="${c}">${ic('sail', 22)}派船到${c}</button>` : ''}`;
  },
  route({ i }) {
    const h = s.ships[i], P = E.skillPoints(h), me = `<button class="kv" style="width:100%" data-a="captain" data-i="${i}"><span style="color:var(--ink)">${h.k}，船長${h.cap} ${E.capLevel(h)} 級</span><span class="${P ? 'up' : ''}">${P ? '選新技能' : '技能和改造'} ›</span></button>`;
    if (h.city || h.rep) return head(h.n, ic('sail', 30)) + me + `<p>${h.held ? `停在碼頭，還有 ${E.sum(h.back)} 件貨等倉庫有空位再卸。` : h.city ? (h.sold ? `正從${h.city}回來。` : `正前往${h.city}。`) : '正在港口等貨物存夠。'}${h.rep === 'auto' ? '每趟自動安排貨物。' : h.rep ? '每趟載同樣的貨物。' : ''}</p>${[['船上要賣的', h.load], ['準備買回', h.sold ? {} : h.city ? h.buy : {}], ['船上買到的', h.back]].filter(x => h.city && E.sum(x[1])).map(x => `<h3>${x[0]}</h3>${Object.keys(x[1]).map(g => `<div class="kv"><span>${gi(g, 24)}${g}</span><span>${x[1][g]} 件</span></div>`).join('')}`).join('')}${h.rep ? '<button class="btn alt" data-a="stoprep">停止自動往返</button>' : ''}`;
    const c = plan.c, d = CITIES[c], q = s.city[c], M = E.cargo(s, h), a = E.sum(plan.sell), b = E.sum(plan.buy), e = E.estimate(s, c, plan.sell, plan.buy, h), risk = E.pirateRisk(s, c, h), fee = plan.esc && risk ? E.escortCost(c) : 0, p = e.inc - e.out - fee, days = E.tripDays(s, c, h);
    const need = g => E.ordersFor(s, c, days / 2).filter(o => o.g === g).map(o => `<small class="up">訂單還要 ${o.n - o.got} 件，每件 ${o.pay}</small>`).join('');
    const line = (k, g, n, sub, max) => `<div class="tr">${gi(g, 28)}<div class="n">${g}<small>${sub}</small>${k === 'sell' ? need(g) : ''}</div><div class="stp"><button data-a="step" data-k="${k}" data-g="${g}" data-n="-5" ${n <= 0 ? 'disabled' : ''} aria-label="減少${g}">−</button><b>${n}</b><button data-a="step" data-k="${k}" data-g="${g}" data-n="5" ${n >= max ? 'disabled' : ''} aria-label="增加${g}">+</button></div></div>`;
    return head(h.n + '出航', ic('sail', 30)) + me + `<div class="tabs" style="margin-top:8px">${Object.keys(CITIES).map(x => `<button data-a="dest" data-c="${x}" class="${x === c ? 'on' : ''}" ${E.cityOpen(s, x) ? '' : 'disabled'}>${x}<small>${E.cityOpen(s, x) ? Math.round(E.tripDays(s, x, h) * 10) / 10 + ' 天' : CITIES[x].lv + ' 級港口'}</small></button>`).join('')}</div>${risk ? `<div class="kv" style="min-height:50px"><span class="${risk >= .2 ? 'dn' : ''}">${ic('pirate', 26)}海盜風險 ${Math.round(risk * 100)}%</span><button class="btn alt" style="width:auto;margin:0;min-height:44px;${plan.esc ? 'background:#e7f6df;color:#1f5e2c' : ''}" data-a="escort">${plan.esc ? '已僱用護航' : '僱用護航'} ${E.escortCost(c)}</button></div>` : ''}
    <h3>運去賣（${a} / ${M}）</h3>${Object.keys(d.wants).map(g => { const n = plan.sell[g] || 0; return line('sell', g, n, `庫存 ${n0(s.st[g])}，單價約 ${Math.round(n ? E.sellValue(s, c, g, n) / n : E.sellValue(s, c, g, 1))} ${trend(E.wantRate(s, c, g), true)}`, Math.min(Math.floor(s.st[g]), n + M - a)); }).join('')}
    <h3>買回來（${b} / ${M}）</h3>${Object.keys(d.sells).map(g => { const n = plan.buy[g] || 0; return line('buy', g, n, `庫存 ${n0(s.st[g])}，單價約 ${Math.round(n ? E.buyCost(s, c, g, n) / n : E.buyCost(s, c, g, 1))} ${trend(E.sellRate(s, c, g), false)}`, Math.min(Math.floor(q.t[g]), n + M - b)); }).join('')}
    ${b > 0 && b > L.room(s) + a ? `<p class="dn" style="margin-top:8px">倉庫現在只剩 ${n0(L.room(s))} 件空位，買太多會停在碼頭等卸貨。</p>` : ''}<div class="foot"><div class="sum"><span class="sum2">賣得約 ${e.inc}，買貨約 ${e.out}${fee ? `，護航 ${fee}` : ''}</span><b class="${cls(p)}">${p >= 0 ? '賺 ' : '花 '}${Math.abs(p)} 金幣</b></div>
    <div class="tabs" style="position:static;margin-top:8px">${[['', '只跑一趟'], ['same', '每趟相同'], ['auto', '自動安排']].map(x => `<button data-a="rep" data-r="${x[0]}" class="${(plan.rep || '') === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div>
    <div class="two"><button class="btn alt" style="flex:0 0 116px" data-a="suggest">建議貨物</button><button class="btn" data-a="go" ${a + b ? '' : 'disabled'}>${ic('sail', 22)}出航</button></div></div>`;
  },
  shipyard({ i }) {
    const h = s.ships[i];
    return head(h ? `改造${h.n}` : '買一艘船', ic('sail', 30)) + (h ? '<p class="sum2">舊船可以折抵一半價錢，船長會留下來。</p>' : '') + Object.keys(SHIPS).map(k => { const d = SHIPS[k], v = h ? E.refitCost(h, k) : d.cost, open = s.lv >= d.lv, now = h?.k === k; return `<button class="card ${open && !now ? '' : 'lock'}" data-a="takeship" data-k="${k}"><div class="em">${shipPic(k)}</div><div><b>${k}</b><small>${d.text}</small><small>載貨 ${Math.round(PORTS[s.lv].cargo * d.cargo)} 件</small>${now ? '<small class="up">目前的船型</small>' : open ? cost(v, d.mat) : `<small class="dn">${d.lv} 級港口開放</small>`}</div></button>`; }).join('');
  },
  captain({ i }) {
    const h = s.ships[i], lv = E.capLevel(h), P = E.skillPoints(h), next = CAPTAIN_DAYS[lv];
    return head(`船長${h.cap}`, ic('worker', 34)) + `<div class="kv"><span>等級</span><span>${lv} 級${next ? `，再航行 ${Math.ceil(next - h.xp)} 天升級` : '，已經最高'}</span></div><div class="kv"><span>船隻</span><span>${h.n}，${h.k}，載貨 ${E.cargo(s, h)} 件</span></div><h3>${P ? `可以選 ${P} 個技能` : '技能（升級時可以選）'}</h3>${Object.keys(SKILLS).map(k => { const n = h.sk[k] || 0; return `<div class="tr"><div class="n">${SKILLS[k].t} ${n} / ${SKILL_MAX}<small>每級${SKILLS[k].d}</small></div><button class="btn ${P && n < SKILL_MAX ? '' : 'alt'}" style="width:84px;margin:0;min-height:44px" data-a="learn" data-i="${i}" data-k="${k}" ${P && n < SKILL_MAX ? '' : 'disabled'}>${n >= SKILL_MAX ? '已滿' : '學習'}</button></div>`; }).join('')}<button class="btn alt" data-a="refit" data-i="${i}" ${h.city ? 'disabled' : ''}>${h.city ? '回港後才能改造' : '改造成別種船'}</button>`;
  },
  short({ g }) {
    const bad = E.NEEDS_BY_NAME[g].basic, root = rootOf(g), m = E.makerOf(root), c = E.sellerOf(root, s);
    return head(`${g}用完了`, gi(g, 34)) + `<p>${bad ? '人口開始減少。' : '人口停止成長。'}遊戲已自動暫停。${E.efficiency(s) < .95 ? `目前人手只夠 ${Math.round(E.efficiency(s) * 100)}% 產量，也可以先暫停不急用的建築。` : ''}${m && s.b.some(b => b.k === m && b.off) ? `你有${m}在暫停生產，點它就能恢復。` : ''}</p>` + flow(g) + (m ? `<button class="btn" data-a="goto" data-k="${m}">${E.count(s, m) ? '再蓋一座' : '蓋'}${m}</button>` : '') + (c && E.cityOpen(s, c) ? `<button class="btn ${m ? 'alt' : ''}" data-a="gocity" data-c="${c}">派船到${c}買${root}</button>` : '') + '<button class="btn alt" data-a="resume">先繼續遊戲</button>';
  },
  intro() {
    const inst = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    return `<h2 style="text-align:center;font-size:25px;margin-bottom:8px">海港商會</h2><p>把 20 人的小漁港，經營成 1000 人的城鎮。</p><div class="kv" style="padding:7px 0"><span>${ic('pop', 28)}蓋房屋讓人口成長，需要的商品也會變多</span></div><div class="kv" style="padding:7px 0"><span>${ic('box', 28)}缺少食物或衣服，人口會慢慢減少</span></div><div class="kv" style="padding:7px 0"><span>${ic('sail', 28)}派船賣貨賺錢，買回自己做不出來的東西</span></div>${inst ? '' : '<p style="background:#fff5d6;border-radius:12px;padding:10px 12px;margin-top:12px">用 iPhone 玩：先按 Safari 的「分享」，選「加入主畫面」，再從主畫面打開。主畫面的存檔和 Safari 是分開的，所以先加入再開始玩。</p>'}<button class="btn" data-a="start">開始經營</button><button class="btn alt" data-a="setup">選地圖、難度或劇本</button>`;
  },
  settings() {
    return head('設定', ic('gear', 28)) + `<div class="kv" style="min-height:52px"><span>基本需求缺貨時自動暫停</span><button class="btn alt" style="width:76px;margin:0;min-height:44px" data-a="autopause">${opt.autoPause ? '開啟' : '關閉'}</button></div><div class="kv" style="min-height:44px"><span>自動存檔</span><span class="${saveOk ? '' : 'dn'}">${saveOk ? '每 5 秒，離開時也會存' : '這台裝置無法存檔'}</span></div><h3>備份存檔</h3><p class="sum2">複製這段文字並貼到備忘錄。換手機或重新安裝後，貼回來就能繼續。</p><textarea id="code" spellcheck="false" autocomplete="off" aria-label="存檔文字">${btoa(unescape(encodeURIComponent(JSON.stringify(s))))}</textarea><div class="two"><button class="btn alt" data-a="copy">複製</button><button class="btn alt" data-a="import">${sure === 'import' ? '確定取代目前進度？' : '用上面的文字讀檔'}</button></div><h3>三個存檔</h3><button class="btn alt" data-a="slots">切換海港或重新開始</button><p class="sum2" style="text-align:center">試玩版 1.7</p>`;
  },
  end() { return head('1000 人的海港', ic('happy', 34)) + `<p>第 ${n0(s.day + 1)} 天，你的小漁港成為 1000 人的城鎮。貿易總收支 ${n0(s.stat.earned)} 金幣，共 ${s.stat.trips} 趟航行。</p><p>可以繼續經營，也可以換地圖和難度再玩一局，或挑戰特殊建築、成就，或讓五座城鎮都成長到最大。</p><h3>最快到 1000 人</h3>${(store.get(REC) || []).slice(0, 5).map(r => `<div class="kv"><span>第 ${r.day} 天</span><span>${r.cfg}</span></div>`).join('')}<button class="btn" data-a="close">繼續經營</button><button class="btn alt" data-a="slots">開新的海港</button>`; },
  slots() {
    return head('我的海港', ic('town', 30)) + '<p class="sum2">可以同時保留三局，每一局都能選自由模式或劇本。成就和星星是共用的。</p>' + KEYS.map((k, i) => { const g = i === opt.slot ? s : E.load(store.get(k)); return `<div class="slot"><b>海港 ${i + 1}${i === opt.slot ? '（目前）' : ''}</b><small>${g ? `第 ${n0(g.day + 1)} 天，${Math.floor(g.pop + .02)} 人。${cfgText(g.cfg)}` : '還沒有開始'}</small><div class="two">${g ? `<button class="btn alt" data-a="slot" data-i="${i}">${i === opt.slot ? '回到遊戲' : '繼續這一局'}</button>` : ''}<button class="btn ${g ? 'alt' : ''}" data-a="setup" data-i="${i}">${g ? '重新開始' : '開新的海港'}</button></div></div>`; }).join('');
  },
  setup() {
    const i = setup.slot ?? opt.slot, g = store.get(KEYS[i]), got = store.get(STAR) || {}, go = `<button class="btn ${sure === 'create' ? 'red' : ''}" data-a="create">${sure === 'create' ? `確定？第 ${n0(g.day + 1)} 天的進度會刪除` : '開始'}</button>`;
    const mode = head(`開始海港 ${i + 1}`, ic('flag', 28)) + `<div class="tabs" style="position:static"><button data-a="option" data-k="scene" data-v="" class="${setup.scene ? '' : 'on'}">自由模式</button><button data-a="option" data-k="scene" data-v="${setup.scene || Object.keys(SCENES)[0]}" class="${setup.scene ? 'on' : ''}">劇本 ${starSum()} / ${Object.keys(SCENES).length * 3} 星</button></div>`;
    if (setup.scene) return mode + Object.keys(SCENES).map(k => { const q = SCENES[k], on = k === setup.scene; return `<button class="card" style="${on ? 'border-color:var(--yellow);background:#fffaf0' : ''}" data-a="option" data-k="scene" data-v="${k}"><div class="em">${ic(q.icon, 38)}</div><div><b>${k}</b>${stars(got[k] || 0, 18)}<small>${q.text}</small>${on ? `<small style="color:var(--ink)">目標：${q.goals.map(x => x.t).join('、')}。期限 ${q.days} 天。</small><small>${q.stars}</small>` : ''}</div></button>`; }).join('') + `<div class="foot">${go}</div>`;
    const group = (k, t, o) => `<h3>${t}</h3><div class="tabs" style="position:static">${Object.keys(o).map(v => `<button data-a="option" data-k="${k}" data-v="${v}" class="${setup[k] === v ? 'on' : ''}">${v}</button>`).join('')}</div><p class="sum2">${o[setup[k]].text || o[setup[k]]}</p>`;
    return mode + group('land', '地圖（每次的地形都不同）', LANDS) + group('start', '起點', STARTS) + group('market', '城鎮行情', MARKETS) + group('level', '難度', LEVELS) + go;
  },
};
const FROZEN = ['result', 'settings', 'intro', 'end', 'setup', 'slots']; // 開著的時候不重畫，避免打字被清掉
function openSheet(k, a = {}) { sheet = { k, ...a }; if (k !== 'person' && k !== 'porter') town.follow = null; if (k !== 'road') town.road = null; sure = null; $('sheet')._h = null; $('sheet').hidden = false; drawSheet(true); $('sheet').scrollTop = 0; $('sheet').style.animation = 'none'; void $('sheet').offsetWidth; $('sheet').style.animation = ''; }
function drawSheet(force) {
  const el = $('sheet'); if (!sheet) { el.hidden = true; $('shade').hidden = true; el._h = null; return; }
  if (!force && FROZEN.includes(sheet.k)) return; const h = SHEETS[sheet.k](sheet); if (h === null) return closeSheet();
  const y = el.scrollTop; html(el, h); el.scrollTop = y; el.className = sheet.k === 'build' ? 'dock' : ''; el.hidden = false; $('shade').hidden = sheet.k === 'build' || sheet.k === 'place' || sheet.k === 'road';
}
function closeSheet() { const k = sheet?.k; sheet = null; sure = null; town.sel = town.follow = town.road = null; if (tab === 'build' && !town.ghost && k === 'build') tab = 'town'; else if (tab === 'build' && !town.ghost) return openSheet('build'); draw(); }
function draw() { $('toasts').className = tab === 'sea' || tab === 'store' ? 'low' : ''; hud(); side(); nav(); page(); drawSheet(); town.dirty = true; }

// ---------- 操作 ----------
function setSpeed(i) { speed = i; if (i) lastSpeed = i; draw(); }
function goTab(t) { town.ghost = town.follow = town.road = null; tab = t; sheet = null; town.sel = null; if (t === 'build') openSheet('build'); draw(); $('page').scrollTop = 0; }
function startPlace(k, near) {
  const [x, y] = near || town.toWorld(town.w / 2, town.h * .38), p = E.findSpot(s, k, Math.min(MAP.cols, Math.max(0, x / T)), Math.min(MAP.rows, Math.max(MAP.top, y / T))); if (!p) { toast('bell', SITE[k]?.[3] ? `${LAND_NAMES[SITE[k][0]]}旁沒有空位了，可以拆掉旁邊的建築` : '沒有空地了，可以拆除舊建築', true); return; }
  town.ghost = { k, ...p }; if (town.view.z < .95) town.view.z = .95; tab = 'build'; openSheet('place'); const d = BUILDINGS[k]; town.pad = { top: 60, bottom: 130 }; town.focus((p.c + d.w / 2) * T, (p.r + d.h / 2) * T); draw();
}
/** 現在去哪裡每天賺最多 */
const bestCity = h => Object.keys(CITIES).filter(c => E.cityOpen(s, c)).map(c => { const p = E.suggest(s, c, h); return [E.estimate(s, c, p.sell, {}, h).inc / CITIES[c].days, c]; }).sort((a, b) => b[0] - a[0])[0][1];
function openRoute(i, c) {
  const h = s.ships[i]; if (!h.city && !h.rep) { c ??= h.plan?.c || bestCity(h); plan = { c, rep: false, esc: h.esc, ...E.suggest(s, c, h) }; } openSheet('route', { i }); draw();
}
const demoTap = k => { if (sure === k) return true; sure = k; drawSheet(true); return false; };
const ACT = {
  close: closeSheet, speed: d => setSpeed(+d.i), tab: d => goTab(d.t), bt: d => { bt = d.t; $('sheet').scrollTop = 0; drawSheet(); },
  mission: () => openSheet('mission'), season: () => openSheet('season'), people: () => openSheet('people'), settings: () => openSheet('settings'), port: () => openSheet('port'), good: d => openSheet('good', { g: d.g }), city: d => openSheet('city', { c: d.c }),
  layer() { town.layer = !town.layer || !!sheet; if (sheet) { sheet = null; tab = 'town'; } if (town.layer) toast('heart', '數字是每棟住宅的居住品質'); draw(); },
  achievements: () => openSheet('achievements'),
  pick(d) {
    const b = BUILDINGS[d.k]; if (b.mark && E.has(s, d.k)) return toast('ok', `${d.k}已經蓋好了`); if (!E.unlocked(s, d.k)) return toast('pop', `人口 ${b.pop} 人後開放${d.k}`);
    if (b.upgradeOf) { const h = s.b.find(x => x.k === '木屋'); if (!h) return toast('build', '沒有木屋可以升級'); tab = 'town'; town.sel = h.id; town.pad = { top: 0, bottom: 300 }; town.focus((h.c + 1) * T, (h.r + 1) * T); openSheet('info', { id: h.id }); return draw(); }
    startPlace(d.k);
  },
  road(d) { // 先選住宅最多、還沒鋪的一段
    if (s.pop < PAVE.pop - .5) return toast('pop', `人口 ${PAVE.pop} 人後可以鋪石板路`); const near = q => s.b.filter(b => BUILDINGS[b.k].house && E.roadDist(q, b) <= PAVE.range).length;
    const q = d.id ? E.ROADS.find(x => x.id === d.id) : E.ROADS.filter(x => !s.road[x.id]).sort((a, b) => near(b) - near(a))[0]; if (!q) return toast('ok', '所有道路都鋪好了');
    tab = 'town'; openSheet('road', { id: q.id }); town.road = q.id; town.pad = { top: 170, bottom: 330 }; if (!d.id) town.focus((q.c + q.w / 2) * T, (q.r + q.h / 2) * T); draw();
  },
  pave(d) {
    const id = sheet.id, ids = d.all ? E.ROADS.filter(x => x.id.startsWith(id.slice(0, 2))).map(x => x.id) : [id]; if (!E.pave(s, ids)) return; toast('ok', '石板路鋪好了'); save(); if (E.ROADS.some(x => !s.road[x.id])) ACT.road({}); else closeSheet();
  },
  cancel() { town.ghost = null; openSheet('build'); draw(); },
  put() {
    const G = town.ghost; if (!E.place(s, G.k, G.c, G.r)) return toast('bell', '還不能蓋：' + (lackText(E.lacking(s, BUILDINGS[G.k].cost, BUILDINGS[G.k].mat)) || (SITE[G.k]?.[3] ? `要緊鄰${LAND_NAMES[SITE[G.k][0]]}` : '位置不對')), true);
    toast('ok', BUILDINGS[G.k].room ? `蓋好${G.k}了，多 ${BUILDINGS[G.k].room} 件容量。到倉庫頁分配` : `蓋好${G.k}了`); const d = BUILDINGS[G.k]; if ((E.isGift(s, G.k) || (E.canPay(s, d.cost, d.mat) && (d.house || d.deco))) && E.findSpot(s, G.k, G.c, G.r)) startPlace(G.k, [(G.c + d.w / 2) * T, (G.r + d.h / 2) * T]); else { town.ghost = null; goTab('town'); } save();
  },
  goto(d) { town.sel = null; bt = BUILDINGS[d.k].tab; if (E.unlocked(s, d.k)) { tab = 'build'; startPlace(d.k, [13.5 * T, 20 * T]); } else { tab = 'build'; openSheet('build'); toast('pop', `人口 ${BUILDINGS[d.k].pop} 人後開放${d.k}`); draw(); } },
  gocity(d) { if (!E.cityOpen(s, d.c)) { goTab('sea'); return openSheet('port'); } const i = s.ships.findIndex(h => !h.city && !h.rep); goTab('sea'); if (i < 0) return toast('sail', '船都出航了，等船回來再安排'); openRoute(i, d.c); },
  limits: () => openSheet('limits'),
  lim(d) { sure = null; bump(d.g, +d.n); drawSheet(true); draw(); },
  autolim() { if (!demoTap('auto')) return; sure = null; E.autoLimits(s); toast('ok', '依目前的需要分配好了'); save(); drawSheet(true); draw(); },
  haul: () => openSheet('haul'), prio() { const b = s.b.find(q => q.id === sheet.id); b.prio = b.prio ? 0 : 1; toast('cart', b.prio ? `${b.k}會優先搬運` : '取消優先'); draw(); },
  crew(d) { L.setCrew(s, +d.id, d.n === 'auto' ? null : +d.n); drawSheet(true); }, cart(d) { if (L.buyCart(s, +d.id)) { toast('cart', '有手推車了，一次可以搬更多'); save(); } draw(); },
  see(d) { const b = s.b.find(q => q.id === +d.id); if (!b) return; tab = 'town'; town.sel = b.id; town.pad = { top: 0, bottom: 380 }; town.focus((b.c + 1) * T, (b.r + 1) * T); openSheet('info', { id: b.id }); draw(); },
  toggle() { const b = s.b.find(q => q.id === sheet.id); b.off = !b.off; if (!b.off) b.stop = null; draw(); }, upgrade() { if (E.upgradeHouse(s, sheet.id)) { toast('ok', '升級成磚屋了'); save(); } draw(); },
  demo() { if (!demoTap('demo')) return; E.demolish(s, sheet.id); toast('ok', '已拆除'); closeSheet(); save(); },
  upport() { if (E.upgradePort(s)) { toast('flag', `港口升到 ${s.lv} 級，多 ${PORTS[s.lv].cap - PORTS[s.lv - 1].cap} 件容量可以分配`); town.dirty = true; save(); } sheet = null; draw(); }, buyship: () => openSheet('shipyard', { i: -1 }), captain: d => openSheet('captain', { i: +d.i }), refit: d => openSheet('shipyard', { i: +d.i }), escort() { plan.esc = !plan.esc; drawSheet(); },
  learn(d) { const h = s.ships[+d.i]; if (E.learn(s, h, d.k)) { toast('worker', `${h.cap}學會了「${SKILLS[d.k].t}」`); save(); } draw(); },
  takeship(d) {
    const h = s.ships[sheet.i], q = SHIPS[d.k]; if (h?.k === d.k) return; if (s.lv < q.lv) return toast('flag', `${d.k}要 ${q.lv} 級港口`); const l = E.lacking(s, h ? E.refitCost(h, d.k) : q.cost, q.mat); if (l.length) return toast('bell', lackText(l), true);
    if (h ? E.refit(s, h, d.k) : E.buyShip(s, d.k)) { toast('sail', h ? `${h.n}改造成${d.k}了` : `買了${s.ships.at(-1).n}（${d.k}）`); sheet = null; save(); } draw();
  },
  ship: d => openRoute(+d.i), dest(d) { plan = { c: d.c, rep: plan.rep, esc: plan.esc, ...E.suggest(s, d.c, s.ships[sheet.i]) }; drawSheet(); }, suggest() { Object.assign(plan, E.suggest(s, plan.c, s.ships[sheet.i])); if (!E.sum(plan.sell) && !E.sum(plan.buy)) toast('box', '目前沒有多餘的貨可以賣，也沒有急需的貨'); drawSheet(); },
  step(d) { const o = plan[d.k], M = E.cargo(s, s.ships[sheet.i]), g = d.g, n = o[g] || 0, max = Math.min(d.k === 'sell' ? Math.floor(s.st[g]) : Math.floor(s.city[plan.c].t[g]), n + M - E.sum(o)); let v = Math.max(0, Math.min(max, n + +d.n)); if (v) o[g] = v; else delete o[g]; drawSheet(); },
  rep(d) { plan.rep = d.r || false; drawSheet(); },
  event: d => openSheet('event', { i: +d.i }), doctor() { if (E.callDoctor(s)) { toast('happy', '流行病控制住了'); sheet = null; setSpeed(lastSpeed); save(); } },
  douse() { if (E.putOut(s)) { toast('ok', '火都撲滅了'); sheet = null; if (!speed) setSpeed(lastSpeed); save(); draw(); } }, repair() { if (E.repair(s, sheet.id)) { toast('build', '修好了'); save(); } draw(); },
  order(d) { const o = s.orders.find(x => x.id === +d.o); if (o) ACT.gocity({ c: o.c }); },
  go() { const h = s.ships[sheet.i]; if (E.sail(s, h, plan.c, plan.sell, plan.buy, plan.rep, !!plan.esc)) { toast('sail', `${h.n}出航，約 ${Math.ceil(E.tripDays(s, plan.c, h))} 天後回來`); sheet = null; if (!speed) setSpeed(lastSpeed); save(); draw(); } else toast('bell', '沒有可以載的貨', true); },
  stoprep() { s.ships[sheet.i].rep = false; toast('ok', '這趟結束後就停在港口'); sheet = null; draw(); }, resume() { sheet = null; setSpeed(lastSpeed); },
  start() { opt.seenIntro = true; store.set(OPT, opt); sheet = null; setSpeed(1); toast('flag', '先蓋一座伐木場'); }, autopause() { opt.autoPause = !opt.autoPause; store.set(OPT, opt); drawSheet(true); },
  async copy() { const c = $('code'); try { await navigator.clipboard.writeText(c.value); toast('ok', '已複製存檔文字'); } catch { c.focus(); c.select(); toast('bell', '請長按文字後選「拷貝」'); } },
  import() { const v = $('code').value.trim(); let o = null; try { o = E.load(JSON.parse(decodeURIComponent(escape(atob(v))))); } catch { /* 壞掉的文字 */ } if (!o) return toast('bell', '這段文字不是有效的存檔', true); if (sure !== 'import') { sure = 'import'; document.querySelector('[data-a=import]').textContent = '確定取代目前進度？'; return; } openGame(o); toast('ok', '讀檔完成，目前暫停中'); },
  scenes: () => { setup.scene ||= Object.keys(SCENES)[0]; const i = KEYS.findIndex((k, i) => i !== opt.slot && !store.get(k)); if (i >= 0) { setup.slot = i; return openSheet('setup'); } ACT.slots(); }, result: () => openSheet('result'),
  playscene(d) { openGame(E.newGame(undefined, { scene: d.k })); setSpeed(0); openSheet('mission'); },
  free() { E.goFree(s); sheet = null; toast('happy', '改成自由模式了'); setSpeed(lastSpeed); save(); },
  slots: () => { save(); openSheet('slots'); }, setup(d) { if (d.i !== undefined) setup.slot = +d.i; openSheet('setup'); }, option(d) { setup[d.k] = d.v; sure = null; const y = $('sheet').scrollTop; drawSheet(true); $('sheet').scrollTop = y; },
  slot(d) { const i = +d.i; if (i === opt.slot) return closeSheet(); const g = E.load(store.get(KEYS[i])); if (!g) return ACT.setup(d); save(); opt.slot = i; store.set(OPT, opt); openGame(g); toast('play', '讀取完成，選擇速度後繼續'); },
  create() {
    const i = setup.slot ?? opt.slot; if (store.get(KEYS[i])?.day > 1 && !demoTap('create')) return; if (i !== opt.slot) save();
    const { slot, ...pick } = setup, cfg = pick.scene ? { scene: pick.scene } : pick; if (!cfg.scene) delete cfg.scene; opt.slot = i; opt.seenIntro = true; store.set(OPT, opt); openGame(E.newGame(undefined, cfg)); if (cfg.scene) return openSheet('mission'); setSpeed(1); toast('flag', E.goal(s).t);
  },
  update() { // 換成新版後重新載入；手機沒有通知換好時，也在兩秒後重新載入
    const b = document.querySelector('[data-a=update]'); if (b) { b.disabled = true; b.querySelector('span').textContent = '正在更新'; } updating = true; save();
    navigator.serviceWorker.getRegistration().then(r => (r?.waiting || waiting)?.postMessage('skip')).catch(() => {}); setTimeout(restart, 2000);
  },
};
// 長按加減鈕：連續調整，按越久越快。按住時只改數字，不重畫按鈕，放開才更新整個面板
let hold = null, held = false;
const stopHold = () => { if (!hold) return; clearTimeout(hold.t); const on = hold.n > 0; hold = null; if (on) { held = true; setTimeout(() => { held = false; }, 80); save(); drawSheet(true); draw(); } };
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-hold]'); stopHold(); if (!b || b.disabled) return; const { g, n } = b.dataset, h = hold = { n: 0, x: e.clientX, y: e.clientY };
  const tick = () => {
    if (hold !== h || !sheet) return stopHold(); h.n++; const k = h.n > 60 ? 5 : h.n > 25 ? 2 : 1; for (let i = 0; i < k; i++) bump(g, +n);
    for (const q of document.querySelectorAll('[data-lim]')) q.textContent = s.lim[q.dataset.lim]; for (const q of document.querySelectorAll('[data-spare]')) q.textContent = E.spare(s); h.t = setTimeout(tick, h.n > 10 ? 50 : 110);
  };
  h.t = setTimeout(tick, 400);
});
document.addEventListener('pointermove', e => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 24) stopHold(); });
for (const t of ['pointerup', 'pointercancel', 'blur', 'visibilitychange']) addEventListener(t, stopHold, true);
let down = false;
addEventListener('pointerdown', () => { down = true; }, true); for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => setTimeout(() => { down = false; }, 60), true);
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (held && b?.dataset.hold !== undefined) return; if (b && !b.disabled && ACT[b.dataset.a]) ACT[b.dataset.a](b.dataset); });
document.addEventListener('gesturestart', e => e.preventDefault());
town.attach({
  tap(x, y) {
    if (town.ghost) { const d = BUILDINGS[town.ghost.k]; Object.assign(town.ghost, clampSpot(d, Math.round(x / T - d.w / 2), Math.round(y / T - d.h / 2))); return drawSheet(); }
    const rd = E.ROADS.find(q => x / T >= q.c && x / T < q.c + q.w && y / T >= q.r && y / T < q.r + q.h); if (sheet?.k === 'road') return rd ? ACT.road({ id: rd.id }) : closeSheet();
    if (tab === 'build') return goTab('town'); const b = town.hit(s, x, y), man = town.folk.hit(x, y, b ? 7 : Math.max(12, 20 / town.view.z)); const mv = town.hitPorter(x, y, b ? 8 : Math.max(13, 22 / town.view.z)); if (mv) { openSheet('porter', { i: mv.i }); town.follow = mv; town.pad = { top: 60, bottom: 330 }; return; } if (man) { openSheet('person', { i: man.i }); town.follow = man; town.pad = { top: 60, bottom: 330 }; return; } if (b === 'port') return openSheet('port'); if (b) { town.sel = b.id; openSheet('info', { id: b.id }); town.pad = { top: 0, bottom: 260 }; town.focus((b.c + 1) * T, (b.r + 1) * T); } else if (rd && !s.road[rd.id] && s.pop >= PAVE.pop) ACT.road({ id: rd.id });
  },
  ghost(c, r) { Object.assign(town.ghost, clampSpot(BUILDINGS[town.ghost.k], c, r)); drawSheet(); },
});
const clampSpot = (d, c, r) => ({ c: Math.max(0, Math.min(MAP.cols - d.w, c)), r: Math.max(MAP.top, Math.min(MAP.rows - d.h, r)) });

// ---------- 事件 ----------
const warned = new Set();
const cfgText = c => c.scene ? `劇本：${c.scene}` : `${c.land}、${c.level}、${c.start}${c.market === '隨機' ? '、隨機行情' : ''}`;
function record() { if (s.cfg.scene) return; const r = store.get(REC) || []; r.push({ day: Math.floor(s.day) + 1, cfg: cfgText(s.cfg) }); store.set(REC, r.sort((a, b) => a.day - b.day).slice(0, 10)); }
function onEvent(e) {
  if (e.e === 'scene') { const g = store.get(STAR) || {}, k = s.cfg.scene; if (e.star > (g[k] || 0)) store.set(STAR, { ...g, [k]: e.star }); speed = 0; tab = 'town'; town.ghost = null; openSheet('result'); save(); }
  else if (e.e === 'home') toast('sail', `${e.ship}從${e.c}回來，${e.inc >= e.out ? '賺' : '花'} ${Math.abs(e.inc - e.out)} 金幣`);
  else if (e.e === 'dock') toast('box', `倉庫滿了，${e.ship}有 ${e.n} 件貨卸不下來`, true);
  else if (e.e === 'season') { const q = SEASONS[e.i]; toast(q.icon, `${q.name}天到了。${q.text}`, e.i === 3); if (e.i === 2 && E.year(s) === 1 && opt.autoPause && !town.ghost && !sheet) { speed = 0; tab = 'town'; openSheet('season'); } }
  else if (e.e === 'need') toast(GOODS[e.g].icon, `居民開始需要${e.g}`);
  else if (e.e === 'city') toast('town', `${e.c}長期缺貨，人口開始減少`);
  else if (e.e === 'goal') { toast('flag', `完成「${e.t}」，得到 ${e.gold} 金幣`); }
  else if (e.e === 'ach' && e.id === 'big' && s.pop >= 999) { record(); const g = store.get(ACH) || {}; store.set(ACH, { ...g, big: 1 }); speed = 0; tab = 'town'; town.ghost = null; openSheet('end'); }
  else if (e.e === 'ach') { const g = store.get(ACH) || {}; if (!g[e.id]) { store.set(ACH, { ...g, [e.id]: 1 }); toast('star', `達成成就「${e.t}」`); } }
  else if (e.e === 'chapter') toast('flag', `「${e.name}」全部完成，得到 ${e.gold} 金幣${e.next ? `。下一章：${e.next}` : ''}`);
  else if (e.e === 'event') {
    const d = EVENTS[e.k]; toast(e.g ? GOODS[e.g].icon : d.icon, e.k === 'settlers' ? `${e.n} 位新移民搬進來了` : `${evName(e)}：${d.text}`, !d.good);
    if ((e.k === 'fire' || e.k === 'plague') && tab === 'town' && !sheet) { const b = s.b.find(q => q.id === e.id); if (b) { town.pad = { top: 0, bottom: opt.autoPause ? 380 : 0 }; town.focus((b.c + 1) * T, (b.r + 1) * T); } }
    if ((e.k === 'plague' || e.k === 'fire') && opt.autoPause && !town.ghost && !sheet) { speed = 0; tab = 'town'; openSheet('event', { i: s.ev.length - 1 }); }
  } else if (e.e === 'eventEnd') toast(EVENTS[e.k].icon, e.k === 'fire' ? (e.lost ? `火滅了，燒毀 ${e.lost} 棟建築。點建築可以修理` : '火撲滅了，沒有建築燒毀') : `${evName(e)}結束了`);
  else if (e.e === 'burnt') toast('fire', `${e.k}燒毀了`, true);
  else if (e.e === 'order') toast('order', `新訂單：${e.c}要 ${e.n} 件${e.g}`);
  else if (e.e === 'orderDone') toast('order', `交齊${e.c}的${e.g}訂單，多得 ${e.bonus} 金幣`);
  else if (e.e === 'pirate') toast('pirate', `${e.ship}在${e.c}航線遇到海盜，損失${Object.keys(e.lost).map(g => `${g} ${e.lost[g]} 件`).join('、')}`, true);
  else if (e.e === 'chased') toast('pirate', `${e.ship}趕走${e.c}的海盜，得到賞金 ${e.gold}`);
  else if (e.e === 'captain') toast('worker', `${e.ship}的船長${e.cap}升到 ${e.lv} 級，可以選技能`);
  else if (e.e === 'orderLate') toast('order', `${e.c}的${e.g}訂單過期了`);
  else if (e.e === 'out') { if (e.basic && opt.autoPause && speed && !town.ghost && (!sheet || sheet.k === 'build')) { speed = 0; tab = 'town'; openSheet('short', { g: e.g }); } else toast(GOODS[e.g].icon, `${e.g}用完了`, true); }
}
function warn() { // 新需求出現之前先提醒
  if (s.gift && !s.told && !sheet && !town.ghost && tab === 'town') { s.told = 1; speed = 0; openSheet('hauling'); }
  if (s.news && !sheet && !town.ghost && tab === 'town') { const k = s.news === 3 ? 'veins' : s.news === 2 ? 'chains' : 'storage'; delete s.news; speed = 0; openSheet(k); }
  { const p = E.used(s) / E.cap(s); if (p >= .9 && !s.news) { if (!warned.has('box')) { warned.add('box'); toast('box', `倉庫快滿了，${most()}占最多。蓋小倉庫或運一些出去`, true); } } else if (p < .8) warned.delete('box'); }
  for (const u of E.upkeep(s)) { const id = 'up' + u.k; if (E.lacks(s, u.k)) { if (!warned.has(id)) { warned.add(id); toast(GOODS[u.g].icon, `${u.g}不夠，${u.lack}`, true); } } else if ((s.mend?.[u.k] ?? 1) > .9) warned.delete(id); }
  if (!s.told && s.day > 0 && s.day > 0.3 && speed) { s.told = 1; toast('cart', '戴黃帽的搬運工會把產品搬進倉庫。工坊離倉庫越遠，搬得越慢'); }
  { const h = L.haulStats(s), id = 'haul'; if (h.have >= h.max && h.need > h.max + 1 && s.b.some(b => b.stop === 'haul' || b.stop === 'input')) { if (!warned.has(id)) { warned.add(id); toast('cart', '搬運工忙不過來，工坊開始停工。蓋小倉庫或買手推車', true); } } else if (h.need <= h.max) warned.delete(id); }
  if (!opt.folk && speed && s.day > 1) { opt.folk = true; store.set(OPT, opt); toast('worker', '點一下路上的居民，可以知道他們在做什麼、缺什麼'); }
  const n = NEEDS.find(q => q.from > s.pop); if (n && s.pop > n.from * .82 && !warned.has(n.g)) { warned.add(n.g); if (s.st[n.g] < 10) toast(GOODS[n.g].icon, `${n.from} 人時會開始需要${n.g}，先準備`); }
  const f = COMFORT.needs.find(q => s.pop >= q.from && !E.has(s, q.k)); if (f && !warned.has(f.k)) { warned.add(f.k); toast('heart', `居民希望住宅附近有${f.k}，在「建造」的「生活」裡`); }
  for (const [k, t] of [['消防站', '火災'], ['診所', '流行病']]) if (E.unlocked(s, k) && !E.has(s, k) && !warned.has(k)) { warned.add(k); toast(k === '診所' ? 'sick' : 'fire', `可以蓋${k}了，${t}來的時候損失會小很多`); }
  if (s.pop < POP.min + 0.1) return; const r = E.rates(s); for (const q of E.activeNeeds(s)) if (q.basic) { const k = r.use[q.g] - r.make[q.g], id = 'low' + q.g; if (k > .01 && s.st[q.g] / k < 6 && s.st[q.g] > 0) { if (!warned.has(id)) { warned.add(id); toast(GOODS[q.g].icon, `${q.g}只剩不到 6 天`, true); } } else if (s.st[q.g] / Math.max(k, .01) > 15) warned.delete(id); }
}
function save() { if (!wiped) saveOk = store.set(KEYS[opt.slot], s); }
/** 換成另一局 */
function openGame(g) { s = g; for (const e of $('toasts').querySelectorAll('div')) e.remove(); warned.clear(); speed = 0; acc = 0; sheet = null; town.ghost = null; town.view.x = 13.5 * T; town.view.y = 24 * T; town.clamp(); town.folk.reset(); town.paths.clear(); town.men = []; town.setLand(s); goTab('town'); save(); }
let prev = 0, ui = 0, sv = 0, acc = 0, waiting = null, updating = false, restarted = false, crashed = false;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.25, (now - prev) / 1000); prev = now; if (document.hidden) return;
  try {
    const run = speed && !town.ghost && !(sheet && FROZEN.includes(sheet.k));
    if (run) {
      acc += dt * SPEEDS[speed] / DAY_SECONDS; while (acc >= .02) { acc -= .02; const ev = E.step(s, .02); ev.forEach(onEvent); if (!speed) { acc = 0; break; } } town.clock += dt * Math.min(3, SPEEDS[speed]);
    }
    if (tab === 'town' || tab === 'build') { const mv = town.glide() || town.go; if (run || mv || town.dirty || now - (town.at || 0) > 60) { town.draw(s, now, h => (h.city ? CITIES[h.city].days : 1), run ? acc : 0); town.at = now; town.dirty = false; } }
    if (now - ui > 250 && !down) { ui = now; warn(); draw(); } if (now - sv > 5000) { sv = now; save(); }
  } catch (e) { if (!crashed) { crashed = true; console.error(e); toast('bell', '發生錯誤，請關掉遊戲再打開', true); } }
}
addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else prev = performance.now(); });
/** 從 iPhone 主畫面開啟時，畫面一開始會少一段狀態列的高度。樣式把頁面設成 100vh，iOS 就會補滿；沒補滿時改回可見高度，按鈕才不會被切掉 */
let shortAt = 0;
function fit() {
  const root = document.documentElement;
  if (shortAt && innerHeight > shortAt + 5) { shortAt = 0; root.classList.remove('short'); }
}
function checkFit() { if (navigator.standalone && !shortAt && document.body.offsetHeight > innerHeight + 5) { shortAt = innerHeight; document.documentElement.classList.add('short'); town.resize(); } }
setTimeout(checkFit, 2000);
addEventListener('resize', () => { fit(); town.resize(); });

// ---------- 離線與更新 ----------
function restart() { if (restarted) return; restarted = true; save(); wiped = true; location.reload(); }
if ('serviceWorker' in navigator && !/[?&]nosw/.test(location.search)) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had || updating) restart(); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    const ready = w => { if (!w || !navigator.serviceWorker.controller) return; waiting = w; document.querySelector('[data-a=update]')?.remove(); const e = document.createElement('button'); e.className = 'toast'; e.dataset.a = 'update'; e.innerHTML = ic('bell', 24) + '<span>有新版本，點這裡更新</span>'; $('toasts').append(e); };
    ready(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') ready(w); }); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); });
  }).catch(() => {});
}
navigator.storage?.persist?.().catch?.(() => {});

(async () => {
  try {
    town.resize(); town.pad = { top: 170, bottom: 140 }; town.view.z = Math.min(1.5, town.w / 340); town.view.y = 24 * T; town.clamp(); await Promise.all([town.init(), town.setLand(s), document.fonts.load('16px Huninn', '海').catch(() => {})]);
    if (saved && !E.load(saved)) { store.set(KEYS[opt.slot] + '-broken', saved); toast('bell', '舊存檔無法讀取，已從頭開始', true); }
    draw(); if (!opt.seenIntro) openSheet('intro'); else if (s.day > 0) toast('play', '讀取完成，選擇速度後繼續');
    $('boot').remove(); prev = performance.now(); requestAnimationFrame(frame);
  } catch (e) { console.error(e); $('boot').textContent = '載入失敗，請重新整理'; }
})();
if (/[?&]debug/.test(location.search)) window.G = { get s() { return s; }, set s(v) { s = v; }, E, town, draw, goTab, openSheet, setSpeed };
