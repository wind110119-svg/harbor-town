// 用不同的亂數和操作頻率模擬整場遊戲。npm run simulate
import { play } from './bot.js';
for (const skill of [1, 3, 6]) for (const seed of [1, 22, 333, 4444]) {
  const n = {}, gold = []; let k = 0;
  const { s } = play({ skill, seed, days: 900, onEvent: e => { const i = e.e === 'event' ? e.k : e.e; if (!['home', 'need', 'city'].includes(i)) n[i] = (n[i] || 0) + 1; }, onDay: s => { if (s.day >= k) { gold.push(Math.round(s.gold)); k += 60; } } });
  console.log(`每 ${skill} 天操作 種子 ${seed}：第 ${Math.round(s.day)} 天 ${Math.round(s.pop)} 人，第 ${s.ch + 1} 章，金幣 ${gold.join(' ')}，城鎮 ${Object.values(s.city).map(c => Math.round(c.pop)).join('/')}`, JSON.stringify(n));
}
