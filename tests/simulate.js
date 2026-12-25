import { play } from './bot.js'; import * as E from '../js/engine.js';
for (const skill of [0.5, 1, 2, 3, 6]) {
  let k = 0; const { s, log } = play({ skill, onDay: s => { if (s.day >= k) { k += 60; console.log(Math.round(s.day), 'pop', Math.round(s.pop), '/', E.housing(s), 'gold', Math.round(s.gold), 'lv', s.lv, 'ships', s.ships.length, 'miss', s.miss.join(), 'city', Object.values(s.city).map(c => Math.round(c.pop)).join('/')); } } });
  console.log(skill, 'end', Math.round(s.day), Math.round(s.pop), JSON.stringify(log)); console.log(Object.entries(s.st).map(([g, n]) => g + Math.round(n)).join(' '), '\n');
}
