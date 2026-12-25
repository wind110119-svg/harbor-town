// 所有平衡數值都放在這裡。單位：遊戲天（1 倍速時 1 天 = 60 秒）。
export const DAY_SECONDS = 60;
export const SPEEDS = [0, 1, 2, 4, 8];
export const MAX_POP = 1000;

export const GOODS = {
  鹹魚: { icon: 'fish', cat: 'need' }, 蔬菜: { icon: 'veg', cat: 'need' }, 麵包: { icon: 'bread', cat: 'need' },
  衣服: { icon: 'shirt', cat: 'need' }, 陶器: { icon: 'pot', cat: 'need' }, 啤酒: { icon: 'beer', cat: 'need' },
  蠟燭: { icon: 'candle', cat: 'need' }, 家具: { icon: 'furn', cat: 'need' }, 鞋子: { icon: 'shoe', cat: 'need' },
  油燈: { icon: 'lamp', cat: 'need' }, 乳酪: { icon: 'cheese', cat: 'need' }, 葡萄酒: { icon: 'wine', cat: 'need' },
  香料: { icon: 'spice', cat: 'need' },
  木材: { icon: 'wood', cat: 'mat' }, 石材: { icon: 'stone', cat: 'mat' }, 磚塊: { icon: 'brick', cat: 'mat' },
  工具: { icon: 'tool', cat: 'mat' }, 玻璃: { icon: 'glass', cat: 'mat' },
  麵粉: { icon: 'flour', cat: 'part' }, 布料: { icon: 'cloth', cat: 'part' }, 木桶: { icon: 'barrel', cat: 'part' }, 藥品: { icon: 'med', cat: 'part' }, 鐵: { icon: 'iron', cat: 'part' },
  小麥: { icon: 'wheat', cat: 'raw' }, 羊毛: { icon: 'wool', cat: 'raw' }, 黏土: { icon: 'clay', cat: 'raw' },
  鐵礦石: { icon: 'ore', cat: 'raw' }, 沙子: { icon: 'sand', cat: 'raw' }, 牛奶: { icon: 'milk', cat: 'raw' },
  葡萄: { icon: 'grape', cat: 'raw' }, 皮革: { icon: 'hide', cat: 'raw' },
};
export const CATS = { need: '居民需要', mat: '建材', part: '加工品', raw: '原料' };

// from：人口達到多少開始需要；use：每 100 人每天用量；basic：缺了人口會減少；late：1.6 加入的需求
export const NEEDS = [
  { g: '鹹魚', from: 0, use: 1.4, basic: true }, { g: '蔬菜', from: 40, use: 1.2, basic: true },
  { g: '麵包', from: 80, use: 1.2, basic: true }, { g: '衣服', from: 150, use: 0.3, basic: true },
  { g: '陶器', from: 220, use: 0.3 }, { g: '啤酒', from: 300, use: 0.6 }, { g: '蠟燭', from: 350, use: 0.2, late: true },
  { g: '家具', from: 400, use: 0.2 }, { g: '鞋子', from: 450, use: 0.2, late: true }, { g: '油燈', from: 500, use: 0.15, late: true }, { g: '乳酪', from: 560, use: 0.5 }, { g: '葡萄酒', from: 660, use: 0.3 }, { g: '香料', from: 800, use: 0.15 },
];

// 每天成長 base + 人口×grow；upkeep：每座生產建築每天的薪資，依港口等級
export const POP = { base: 0.8, grow: 0.008, shrink: 0.005, upkeep: [0, 1.5, 2.5, 3.5, 4], min: 20, tax: 0.06, workers: 0.6, servedOk: 0.7 };

// w,h：格子大小；cost：金幣；mat：建材；inp：每天投入；out：[商品, 每天產量]；pop：開放人口
export const BUILDINGS = {
  木屋: { tab: 'home', w: 2, h: 2, cost: 60, mat: { 木材: 10 }, house: 20, pop: 0 },
  磚屋: { tab: 'home', w: 2, h: 2, cost: 100, mat: { 磚塊: 10, 石材: 5, 玻璃: 1 }, house: 40, pop: 200, upgradeOf: '木屋' },
  漁寮: { tab: 'food', w: 2, h: 2, cost: 120, mat: { 木材: 10 }, out: ['鹹魚', 4], pop: 0 },
  菜園: { tab: 'food', w: 3, h: 2, cost: 100, mat: { 木材: 8 }, out: ['蔬菜', 4], pop: 30 },
  麥田: { tab: 'raw', w: 3, h: 2, cost: 120, mat: { 木材: 8 }, out: ['小麥', 6], pop: 60 },
  磨坊: { tab: 'work', w: 2, h: 2, cost: 150, mat: { 木材: 15 }, inp: { 小麥: 6 }, out: ['麵粉', 6], pop: 60 },
  麵包坊: { tab: 'food', w: 2, h: 2, cost: 200, mat: { 木材: 15 }, inp: { 麵粉: 4 }, out: ['麵包', 4], pop: 60 },
  啤酒坊: { tab: 'food', w: 2, h: 2, cost: 350, mat: { 磚塊: 15, 石材: 10 }, inp: { 小麥: 3, 木桶: 1 }, out: ['啤酒', 3], pop: 260 },
  乳酪坊: { tab: 'food', w: 2, h: 2, cost: 400, mat: { 磚塊: 15, 木材: 15 }, inp: { 牛奶: 4 }, out: ['乳酪', 3], pop: 500 },
  酒莊: { tab: 'food', w: 2, h: 2, cost: 600, mat: { 磚塊: 20, 石材: 15 }, inp: { 葡萄: 4, 玻璃: 1 }, out: ['葡萄酒', 3], pop: 600 },
  伐木場: { tab: 'raw', w: 3, h: 2, cost: 100, mat: {}, out: ['木材', 5], pop: 0 },
  牧場: { tab: 'raw', w: 4, h: 2, cost: 200, mat: { 木材: 15 }, out: ['羊毛', 2], pop: 110 },
  黏土坑: { tab: 'raw', w: 3, h: 2, cost: 150, mat: { 木材: 10 }, out: ['黏土', 4], pop: 150 },
  採石場: { tab: 'raw', w: 3, h: 2, cost: 250, mat: { 木材: 20 }, out: ['石材', 2], pop: 150 },
  採沙場: { tab: 'raw', w: 3, h: 2, cost: 200, mat: { 木材: 15 }, out: ['沙子', 4], pop: 200 },
  礦場: { tab: 'raw', w: 3, h: 2, cost: 300, mat: { 木材: 25 }, out: ['鐵礦石', 4], pop: 200 },
  獵場: { tab: 'raw', w: 3, h: 2, cost: 250, mat: { 木材: 20 }, out: ['皮革', 2], pop: 400 },
  乳牛場: { tab: 'raw', w: 4, h: 2, cost: 350, mat: { 木材: 25 }, out: ['牛奶', 4], pop: 500 },
  葡萄園: { tab: 'raw', w: 3, h: 2, cost: 350, mat: { 木材: 20 }, out: ['葡萄', 4], pop: 600 },
  織布坊: { tab: 'work', w: 2, h: 2, cost: 250, mat: { 木材: 20 }, inp: { 羊毛: 2 }, out: ['布料', 2], pop: 110 },
  裁縫鋪: { tab: 'work', w: 2, h: 2, cost: 300, mat: { 木材: 20 }, inp: { 布料: 1 }, out: ['衣服', 1], pop: 110 },
  磚窯: { tab: 'work', w: 2, h: 2, cost: 250, mat: { 木材: 20 }, inp: { 黏土: 2 }, out: ['磚塊', 2], pop: 150 },
  陶坊: { tab: 'work', w: 2, h: 2, cost: 250, mat: { 木材: 20 }, inp: { 黏土: 2 }, out: ['陶器', 2], pop: 180 },
  冶煉廠: { tab: 'work', w: 2, h: 2, cost: 450, mat: { 磚塊: 20, 石材: 15 }, inp: { 鐵礦石: 3, 木材: 2 }, out: ['鐵', 2], pop: 220 },
  鐵匠鋪: { tab: 'work', w: 2, h: 2, cost: 400, mat: { 磚塊: 20, 石材: 10 }, inp: { 鐵: 1, 木材: 1 }, out: ['工具', 2], pop: 180 },
  玻璃坊: { tab: 'work', w: 2, h: 2, cost: 400, mat: { 磚塊: 20, 石材: 10 }, inp: { 沙子: 3, 木材: 1 }, out: ['玻璃', 2], pop: 200 },
  木桶坊: { tab: 'work', w: 2, h: 2, cost: 250, mat: { 木材: 20 }, inp: { 木材: 2 }, out: ['木桶', 3], pop: 240 },
  蠟燭坊: { tab: 'work', w: 2, h: 2, cost: 350, mat: { 木材: 20, 磚塊: 10 }, inp: { 鹹魚: 2, 布料: 1 }, out: ['蠟燭', 3], pop: 320 },
  藥坊: { tab: 'work', w: 2, h: 2, cost: 450, mat: { 磚塊: 15, 玻璃: 2 }, inp: { 蔬菜: 1, 玻璃: 1 }, out: ['藥品', 2], pop: 330 },
  家具坊: { tab: 'work', w: 2, h: 2, cost: 400, mat: { 磚塊: 15, 石材: 10 }, inp: { 木材: 2, 布料: 1, 工具: 1 }, out: ['家具', 2], pop: 340 },
  鞋鋪: { tab: 'work', w: 2, h: 2, cost: 450, mat: { 磚塊: 15, 木材: 15 }, inp: { 皮革: 2, 布料: 1 }, out: ['鞋子', 2], pop: 400 },
  燈匠鋪: { tab: 'work', w: 2, h: 2, cost: 500, mat: { 磚塊: 20, 玻璃: 2 }, inp: { 玻璃: 1, 鐵: 1 }, out: ['油燈', 2], pop: 440 },
  水井: { tab: 'life', serve: 5, w: 1, h: 1, cost: 60, mat: { 木材: 5 }, pop: 30, text: '附近 5 格內的住宅有水可用。滅火比較快，農田也不怕乾旱。' },
  花園: { tab: 'life', garden: 4, w: 2, h: 1, cost: 120, mat: { 木材: 5 }, pop: 50, text: '附近 4 格內的住宅品質增加 15%，可以抵消工坊的影響。' },
  市場: { tab: 'life', serve: 7, w: 2, h: 2, cost: 400, mat: { 木材: 30 }, pop: 130, text: '附近 7 格內的住宅買東西方便。' },
  教堂: { tab: 'life', serve: 8, w: 2, h: 2, cost: 900, mat: { 磚塊: 20, 石材: 20 }, pop: 320, text: '附近 8 格內的住宅有聚會的地方。' },
  消防站: { tab: 'life', guard: true, serve: 7, w: 2, h: 2, cost: 350, mat: { 木材: 30 }, pop: 90, text: '附近 7 格內失火時很快撲滅，火也不容易蔓延過來。' },
  診所: { tab: 'life', serve: 8, w: 2, h: 2, cost: 450, mat: { 木材: 30 }, pop: 110, text: '附近 8 格內的病人好得快三倍，病也不容易傳開。' },
  花圃: { tab: 'deco', deco: 0.04, range: 3, w: 1, h: 1, cost: 40, mat: { 木材: 2 }, pop: 40 },
  行道樹: { tab: 'deco', deco: 0.03, range: 3, w: 1, h: 1, cost: 25, mat: {}, pop: 40 },
  涼亭: { tab: 'deco', deco: 0.07, range: 4, w: 2, h: 2, cost: 250, mat: { 木材: 30 }, pop: 100 },
  路燈: { tab: 'deco', deco: 0.05, range: 3.5, w: 1, h: 1, cost: 90, mat: { 工具: 1 }, pop: 150 },
  噴水池: { tab: 'deco', deco: 0.1, range: 5, w: 2, h: 2, cost: 500, mat: { 石材: 20, 磚塊: 10 }, pop: 200 },
  雕像: { tab: 'deco', deco: 0.08, range: 4.5, w: 1, h: 1, cost: 400, mat: { 石材: 25 }, pop: 280 },
  小倉庫: { tab: 'work', depot: 4, room: 450, w: 2, h: 2, cost: 250, mat: { 木材: 40 }, pop: 60, text: '總容量多 450 件，最多 4 名搬運工，附近的工坊不用走遠路。所有倉庫的存貨共用。' },
  燈塔: { tab: 'mark', mark: true, w: 2, h: 2, cost: 2500, mat: { 木材: 40, 石材: 40 }, pop: 150, text: '船速加快 15%，暴風雨不會拖慢船隻。' },
  大倉庫: { tab: 'mark', mark: true, depot: 6, room: 1200, w: 3, h: 2, cost: 3000, mat: { 木材: 80, 磚塊: 40 }, pop: 220, text: '總容量多 1200 件，也能派 6 名搬運工。' },
  醫院: { tab: 'mark', mark: true, w: 3, h: 2, cost: 5000, mat: { 磚塊: 60, 玻璃: 8 }, pop: 320, text: '全城的病人好得快一倍，生病也不影響工作。' },
  交易所: { tab: 'mark', mark: true, w: 3, h: 2, cost: 8000, mat: { 磚塊: 60, 石材: 60, 玻璃: 10 }, pop: 420, text: '賣貨收入增加 8%，同時可以有 4 張訂單。' },
  大教堂: { tab: 'mark', mark: true, w: 4, h: 4, cost: 15000, mat: { 磚塊: 150, 石材: 150, 玻璃: 40 }, pop: 600, text: '人口成長加快 40%，稅收增加 25%。' },
  港灣女神像: { tab: 'mark', mark: true, w: 3, h: 4, cost: 30000, mat: { 石材: 300, 工具: 80, 玻璃: 60 }, pop: 950, text: '五座城鎮的人口成長速度加倍。' },
};
export const WORKERS = 7;
// 搬運。carry、cart：一次搬幾件；speed：每天走幾格；paved：石板路快幾倍；days：門口放幾天份；port：港口倉庫各等級最多幾名搬運工；free：不用付薪資的人數
// slack：編制比剛好夠用多幾成；least：值得跑一趟的最低分數
export const HAUL = { carry: 5, cart: 10, speed: 42, paved: 1.25, days: 3, port: [0, 4, 7, 10, 14], free: 3, slack: 1.4, least: 0.12, cartPop: 200, cartCost: { gold: 500, mat: { 木材: 30, 工具: 6 } } };

// 居住品質：住宅附近要有的設施，以及會吵到住宅的工坊（距離以建築中心計算，單位是格）
export const COMFORT = {
  needs: [{ k: '水井', from: 60 }, { k: '市場', from: 150 }, { k: '教堂', from: 350 }],
  noise: { 伐木場: 3.2, 採石場: 4, 黏土坑: 3.5, 磚窯: 3.5, 陶坊: 3, 鐵匠鋪: 3.5, 採沙場: 3.5, 玻璃坊: 3, 礦場: 4, 冶煉廠: 3.5 },
  base: 0.4, each: 0.15, most: 0.3, garden: 0.15, // each：每座工坊扣多少，most：最多扣多少
};
// 美化：同一種裝飾對每棟住宅只算一次，合計最多 most。會加在居住品質上，可以超過 100%
export const BEAUTY = { most: 0.25 };
// 石板路：每一段的價錢，range 格內的住宅品質增加 v
// 維修和公共設施每天用掉的加工品。per：每座（段）每天幾件；from：人口達到多少才開始；lack：缺貨時的影響
export const UPKEEP = [
  { k: 'tool', g: '工具', per: 0.02, from: 250, t: '工坊維修', lack: '工坊產量少 15%', slow: 0.15 },
  { k: 'brick', g: '磚塊', per: 0.03, from: 200, t: '磚屋維修', lack: '居住品質少 6%', drop: 0.06 },
  { k: 'road', g: '石材', per: 0.02, from: 150, t: '石板路維修', lack: '居住品質少 4%', drop: 0.04 },
  { k: 'church', g: '蠟燭', per: 0.12, from: 350, t: '教堂照明', lack: '居住品質少 4%', drop: 0.04 },
  { k: 'clinic', g: '藥品', per: 0.1, from: 350, t: '診所和醫院', lack: '病人好得慢' },
];
export const GRACE = 10; // 舊存檔更新後，新的需求和維修過幾天才開始
export const PAVE = { v: 0.05, range: 3.2, cost: 60, mat: { 石材: 6 }, pop: 150 };
export const TABS = { home: '房屋', life: '生活', deco: '美化', food: '食物', raw: '原料', work: '加工', mark: '特殊' };

export const PORTS = [
  null,
  { cap: 600, cargo: 40, ships: 1 },
  { cap: 1050, cargo: 40, ships: 2, cost: 400, mat: { 木材: 30 }, pop: 60, note: '開放翠谷和鐵岬，可買第二艘船' },
  { cap: 1650, cargo: 60, ships: 3, cost: 2000, mat: { 磚塊: 30, 石材: 30, 工具: 10 }, pop: 200, note: '開放雪松堡和金沙港，每艘船載 60 件' },
  { cap: 2400, cargo: 90, ships: 5, cost: 6000, mat: { 磚塊: 80, 石材: 80, 工具: 40 }, pop: 500, note: '每艘船載 90 件，最多五艘船' },
];
// speed、cargo：和商船比的倍率；risk：遇到海盜的機率倍率
export const SHIPS = {
  商船: { speed: 1, cargo: 1, risk: 1, cost: 600, mat: { 木材: 30 }, lv: 1, text: '速度和載貨都普通。' },
  快船: { speed: 1.5, cargo: 0.7, risk: 0.5, cost: 1200, mat: { 木材: 40, 布料: 10 }, lv: 2, text: '速度快一半，載貨少三成，比較容易躲過海盜。適合趕訂單。' },
  大貨船: { speed: 0.8, cargo: 1.6, risk: 1.3, cost: 2200, mat: { 木材: 80, 工具: 10 }, lv: 3, text: '載貨多六成，速度慢兩成。適合長途。' },
  武裝船: { speed: 1, cargo: 0.8, risk: 0, cost: 2600, mat: { 木材: 60, 鐵: 20 }, lv: 3, text: '不怕海盜，還能趕走海盜領賞金。載貨少兩成。' },
};
export const CAPTAINS = ['阿海', '小帆', '老周', '青姐', '石頭'];
export const CAPTAIN_DAYS = [0, 12, 36, 80, 150]; // 累積航行幾天升到 1～5 級，每升一級可以選一個技能
export const SKILLS = {
  speed: { t: '順風', d: '速度增加 12%', v: 0.12 }, cargo: { t: '堆貨', d: '載貨增加 12%', v: 0.12 },
  trade: { t: '議價', d: '賣貨收入增加 6%', v: 0.06 }, guard: { t: '警戒', d: '海盜風險減少 40%', v: 0.4 },
};
export const SKILL_MAX = 2;
// 海盜。lose：損失幾成貨物；escort：護航費 = 基本 + 每天；bounty：武裝船趕走海盜的賞金
export const PIRATES = { pop: 180, risk: { 霧灣: 0, 翠谷: 0.03, 鐵岬: 0.08, 雪松堡: 0.14, 金沙港: 0.18 }, more: 3, lose: 0.4, escort: [15, 5], bounty: 300 };
export const SHIP_NAMES = ['海鷗號', '白帆號', '晨星號', '藍鯨號', '遠風號'];

// wants：每 100 人每天消耗與基準收購價；sells：每 100 人每天產量與基準售價
export const CITIES = {
  霧灣: { lv: 1, days: 2, pop: 120, max: 400, wants: { 鹹魚: [1.8, 11], 陶器: [0.48, 20], 工具: [0.3, 39], 家具: [0.24, 41] }, sells: { 木材: [4, 7], 小麥: [4, 5], 羊毛: [2.5, 8], 乳酪: [2.5, 13], 木桶: [1, 9] } },
  翠谷: { lv: 2, days: 4, pop: 150, max: 500, wants: { 鹹魚: [1.2, 10], 布料: [0.3, 24], 磚塊: [0.5, 13], 工具: [0.3, 34], 蠟燭: [0.24, 26] }, sells: { 葡萄: [2, 6], 蔬菜: [3, 7], 小麥: [4, 5], 乳酪: [1.5, 14], 葡萄酒: [0.5, 23] } },
  鐵岬: { lv: 2, days: 6, pop: 200, max: 600, wants: { 蔬菜: [1.5, 8], 麵包: [1.5, 14], 木材: [1.2, 8], 啤酒: [0.72, 18], 衣服: [0.3, 42], 鞋子: [0.18, 44] }, sells: { 鐵: [1.2, 13], 石材: [2, 8], 黏土: [3, 4], 布料: [0.6, 20], 工具: [0.5, 32] } },
  雪松堡: { lv: 3, days: 10, pop: 260, max: 700, wants: { 麵包: [1.2, 15], 衣服: [0.3, 48], 乳酪: [0.6, 18], 葡萄酒: [0.3, 29], 香料: [0.12, 53], 油燈: [0.15, 48] }, sells: { 皮革: [1, 12], 木材: [4, 6], 羊毛: [2.5, 7], 石材: [2, 7], 鐵: [1.5, 11], 家具: [0.3, 36] } },
  金沙港: { lv: 3, days: 15, pop: 350, max: 800, wants: { 磚塊: [0.6, 14], 陶器: [0.3, 21], 啤酒: [0.6, 21], 家具: [0.24, 43], 衣服: [0.24, 49], 藥品: [0.18, 40] }, sells: { 沙子: [3, 4], 玻璃: [0.5, 21], 葡萄酒: [0.6, 22], 香料: [0.3, 40] } },
};
export const CITY = { grow: 0.005, shrink: 0.0025, floor: 0.5, stockDays: 30, growAt: 0.4, shrinkAt: 0.15 };

/** 價格倍率。fill：庫存佔 30 天用量（或最大存貨）的比例，0 是缺貨，1 是充足 */
export const PRICE = {
  want: fill => Math.max(0.3, fill < 0.5 ? 1.8 - 1.6 * fill : 1.5 - fill), // 缺貨 1.8 倍，普通 1 倍，充足 0.5 倍
  sell: fill => 1.7 - 0.85 * Math.min(1, Math.max(0, fill)), // 賣光 1.7 倍，充足 0.85 倍
};

// 地圖：道路把陸地分成 6×4 的街區，最下面是海
// top：北邊擴建的土地從負的列開始，原本的座標不變，舊存檔的建築不用搬
export const MAP = { cols: 27, rows: 29, top: -8, roadCols: [6, 13, 20], roadRows: [-6, -1, 4, 9, 14, 19, 24] };


// 分段目標：同一章的目標可以用任何順序完成，全部完成就進入下一章
export const CHAPTERS = [
  { name: '小漁港', gold: 100, goals: [
    { id: 'm0', t: '蓋一座伐木場', d: '木材是所有建築的基礎。', ok: s => s.b.some(b => b.k === '伐木場'), gold: 50 },
    { id: 'm1', t: '再蓋兩棟木屋', d: '房屋決定人口上限。', ok: s => s.b.filter(b => b.k === '木屋' || b.k === '磚屋').length >= 4, gold: 50 },
    { id: 'm2', t: '派船到霧灣賣鹹魚', d: '在航海圖選一艘船，安排貨物後出航。', ok: s => s.stat.trips >= 1, gold: 80 },
    { id: 'm3', t: '蓋一座菜園', d: '人口到 40 人時，居民會開始要蔬菜。', ok: s => s.b.some(b => b.k === '菜園'), gold: 80 },
  ] },
  { name: '熱鬧的市集', gold: 250, goals: [
    { id: 'm4', t: '港口升到 2 級', d: '人口 60 人後，在航海圖升級港口。', ok: s => s.lv >= 2, gold: 100 },
    { id: 'm5', t: '自己做麵包', d: '麥田種小麥，磨坊磨成麵粉，麵包坊做麵包。80 人時開始需要。', ok: s => s.b.some(b => b.k === '麥田') && s.b.some(b => b.k === '磨坊') && s.b.some(b => b.k === '麵包坊'), gold: 100 },
    { id: 'o1', t: '完成第一張訂單', d: '航海圖下方有城鎮的限時訂單，價錢比平常高。', ok: s => s.stat.orders >= 1, gold: 150 },
    { id: 'm6', t: '儲備 10 件衣服', d: '150 人時開始需要。可以買布料，也可以自己養羊織布。', ok: s => s.st.衣服 >= 10, gold: 150 },
    { id: 'm7', t: '人口達到 200 人', d: '維持基本需求，並繼續蓋房屋。', ok: s => s.pop >= 199.5, gold: 200 },
  ] },
  { name: '石造城鎮', gold: 600, goals: [
    { id: 'm8', t: '港口升到 3 級', d: '需要磚塊、石材和工具。', ok: s => s.lv >= 3, gold: 300 },
    { id: 's3', t: '擁有三艘船', d: '港口 3 級可以有三艘船。', ok: s => s.ships.length >= 3, gold: 200 },
    { id: 'm9', t: '升級第一棟磚屋', d: '玻璃可以用沙子做，也可以從金沙港買。磚屋可以住 40 人。', ok: s => s.b.some(b => b.k === '磚屋'), gold: 300 },
    { id: 'q8', t: '居住品質達到 80%', d: '住宅附近要有水井和市場，吵鬧的工坊要離遠一點。', ok: s => s.pop >= 150 && s.comfort >= 0.8, gold: 300 },
    { id: 'o5', t: '累計完成 5 張訂單', d: '每完成一張，那座城鎮的人口也會增加。', ok: s => s.stat.orders >= 5, gold: 300 },
    { id: 'm10', t: '讓一座週邊城鎮成長 50%', d: '持續賣給它需要的商品，它就會長大，也會賣更多東西給你。', ok: s => Object.keys(CITIES).some(c => s.city[c].pop >= CITIES[c].pop * 1.5), gold: 400 },
  ] },
  { name: '繁榮的海港', gold: 1200, goals: [
    { id: 'm11', t: '人口達到 500 人', d: '居民開始要求更多享受。', ok: s => s.pop >= 499.5, gold: 500 },
    { id: 'm12', t: '港口升到 4 級', d: '更大的船和倉庫。', ok: s => s.lv >= 4, gold: 500 },
    { id: 'v5', t: '和五座城鎮都做過生意', d: '每座城鎮想買和出售的商品都不同。', ok: s => Object.keys(CITIES).every(c => s.stat.visited[c]), gold: 400 },
    { id: 'c3', t: '一位船長升到 3 級', d: '航行越久，船長的經驗越多，升級可以選技能。', ok: s => s.ships.some(h => h.xp >= CAPTAIN_DAYS[2]), gold: 400 },
    { id: 'b25', t: '蓋到 25 棟磚屋', d: '磚屋住得多，也省土地。', ok: s => s.b.filter(b => b.k === '磚屋').length >= 25, gold: 500 },
  ] },
  { name: '商會之都', gold: 3000, goals: [
    { id: 'm13', t: '人口達到 1000 人', d: '讓 30 種商品都穩定供應。', ok: s => s.pop >= 999.5, gold: 1000 },
    { id: 'o20', t: '累計完成 20 張訂單', d: '大船可以一次送更多貨。', ok: s => s.stat.orders >= 20, gold: 800 },
    { id: 'g20', t: '30 種商品各存 50 件', d: '倉庫裡每一種都要有。', ok: s => Object.keys(GOODS).every(g => s.st[g] >= 50), gold: 800 },
    { id: 'c5', t: '五座城鎮都成長 50%', d: '五座城鎮都需要穩定供貨。', ok: s => Object.keys(CITIES).every(c => s.city[c].pop >= CITIES[c].pop * 1.5), gold: 1000 },
  ] },
];

// ---------- 四季與天氣 ----------
// 一年四季，每季 days 天。farm：農田產量；use：居民消耗的倍率；price：各地行情的倍率；sky：天氣出現的機會
export const YEAR = { days: 15, farms: ['菜園', '麥田'] };
export const SEASONS = [
  { name: '春', icon: 'spring', farm: 1, use: {}, price: { 木材: 1.15, 石材: 1.1, 磚塊: 1.15, 工具: 1.2 }, sky: { clear: 5, rain: 4 }, text: '農田正常生產。各地開始蓋房子，建材和工具漲價。' },
  { name: '夏', icon: 'sun', farm: 1.2, use: { 啤酒: 1.5 }, price: { 啤酒: 1.3, 葡萄酒: 1.2, 衣服: 0.85, 羊毛: 0.85 }, sky: { clear: 5, heat: 3, rain: 2 }, text: '農田產量增加 20%。居民喝更多啤酒，啤酒和葡萄酒漲價。' },
  { name: '秋', icon: 'autumn', farm: 1.6, use: {}, price: { 蔬菜: 0.75, 小麥: 0.7, 麵包: 0.9, 衣服: 1.15 }, sky: { clear: 5, rain: 2, fog: 2 }, text: '農田產量增加 60%，蔬菜和小麥便宜。冬天農田會停產，要趁現在存糧。' },
  { name: '冬', icon: 'snow', farm: 0, use: { 衣服: 2 }, price: { 蔬菜: 1.4, 小麥: 1.35, 麵包: 1.2, 衣服: 1.35, 羊毛: 1.2, 布料: 1.2 }, sky: { clear: 3, snow: 5, fog: 1 }, text: '菜園和麥田停產，也不用付薪資。衣服的消耗加倍，食物和衣服漲價。' },
];
// rate：天氣對產量的影響
export const WEATHER = {
  clear: { name: '晴天', icon: 'sun', rate: {}, text: '產量正常。' },
  rain: { name: '下雨', icon: 'storm', rate: { 菜園: 1.2, 麥田: 1.2 }, text: '農田產量增加 20%。' },
  heat: { name: '炎熱', icon: 'sun', rate: { 菜園: 0.85, 麥田: 0.85 }, text: '農田產量減少 15%。' },
  fog: { name: '起霧', icon: 'fog', rate: { 漁寮: 0.8 }, text: '漁寮產量減少 20%。' },
  snow: { name: '下雪', icon: 'snow', rate: { 伐木場: 0.8 }, text: '伐木場產量減少 20%。' },
};

// 災害。fire：burn 每天燒毀幾成，douse 每天滅火的進度（沒有設施、水井、消防站、下雨），spread 每天燒到鄰居的機會，most 一場火最多燒幾棟，pay 每棟的救火費，fix 修理費是造價的幾成
// sick：days 自然痊癒天數，spread 每天傳給附近一棟住宅的機會，range 傳染距離，immune 痊癒後幾天不會再病，pay 每位病人的醫藥費
export const DISASTER = {
  fire: { burn: 0.28, douse: { none: 0.08, well: 0.3, station: 2.5, rain: 0.2 }, spread: 0.1, most: 8, pay: 60, fix: 0.5, safe: ['採石場', '黏土坑', '菜園', '麥田', '牧場', '採沙場', '葡萄園', '乳牛場', '獵場', '礦場'] },
  sick: { days: 7, spread: 0.04, range: 4.5, immune: 40, pay: 4 },
  dry: { alone: 0.5, well: 0.85 }, // 乾旱時農田的產量，附近有沒有水井
};

// 隨機事件。days：持續天數；pop：人口達到多少才會發生；w：出現機會；good：對玩家有利
export const EVENTS = {
  storm: { name: '暴風雨', icon: 'storm', days: 4, pop: 40, w: 3, text: '船的速度減半，漁寮產量減半。' },
  harvest: { name: '豐收', icon: 'wheat', days: 10, pop: 40, w: 3, good: true, text: '菜園和麥田的產量增加 60%。' },
  drought: { name: '乾旱', icon: 'sun', days: 8, pop: 90, w: 2, text: '菜園和麥田的產量減半，附近 5 格內有水井的只少 15%。也比較容易失火。' },
  plague: { name: '流行病', icon: 'sick', days: 99, pop: 140, w: 2, text: '病會在附近的住宅之間傳開。病人越多，工作和人口成長越慢。' },
  fire: { name: '火災', icon: 'fire', days: 99, pop: 110, w: 2, text: '火會燒到隔壁的建築。燒毀的建築要修理才能使用。' },
  feast: { name: '節慶', icon: 'happy', days: 6, pop: 80, w: 3, good: true, text: '麵包和啤酒的消耗加倍。所有需求都有供應時，人口成長加倍。' },
  settlers: { name: '新移民', icon: 'pop', days: 0, pop: 60, w: 2, good: true, text: '一批新居民搬進空房。' },
  boom: { name: '大量收購', icon: 'coin', days: 12, pop: 40, w: 4, city: 'wants', good: true, text: '收購價漲到 1.5 倍。' },
  scarce: { name: '歉收', icon: 'bell', days: 12, pop: 80, w: 2, city: 'sells', text: '停止生產，售價漲到 1.5 倍。' },
  pirates: { name: '海盜出沒', icon: 'pirate', days: 14, pop: 180, w: 3, place: true, text: '這條航線的海盜風險變成三倍。可以付錢護航，或派武裝船趕走海盜。' },
  sale: { name: '大拍賣', icon: 'coin', days: 10, pop: 60, w: 2, city: 'sells', good: true, text: '售價降到 6 折。' },
};
export const EVENT_RULES = { first: 10, gap: [9, 17], max: 2 };
// 限時訂單。rate：收購價是平常價的幾倍；bonus：全部交齊時額外得到貨款的幾成；grow：那座城鎮增加的人口
export const ORDER_RULES = { first: 6, gap: [6, 12], max: 3, rate: 1.4, bonus: 0.25, grow: 0.03, slack: [5, 12] };

// 成就只留紀錄，不給金幣，重新開始後也會保留
const has = (s, k) => s.b.some(b => b.k === k);
const MARKS = Object.keys(BUILDINGS).filter(k => BUILDINGS[k].mark), MAKERS = Object.keys(BUILDINGS).filter(k => BUILDINGS[k].out);
export const ACHIEVEMENTS = [
  { id: 'gold1', t: '第一桶金', d: '持有 5,000 金幣', ok: s => s.gold >= 5000 },
  { id: 'gold2', t: '富甲一方', d: '持有 50,000 金幣', ok: s => s.gold >= 50000 },
  { id: 'trip', t: '一趟千金', d: '單趟航行淨賺 1,500 金幣', ok: s => s.stat.best >= 1500 },
  { id: 'sea', t: '老練的船隊', d: '完成 100 趟航行', ok: s => s.stat.trips >= 100 },
  { id: 'all', t: '百業俱興', d: `${MAKERS.length} 種生產建築都蓋過一座`, ok: s => MAKERS.every(k => has(s, k)) },
  { id: 'brick', t: '紅磚之城', d: '500 人以上，而且沒有木屋', ok: s => s.pop >= 500 && !has(s, '木屋') },
  { id: 'needs', t: '豐衣足食', d: '800 人以上，十三種需求全部供應', ok: s => s.pop >= 800 && !s.miss.length },
  { id: 'never', t: '從不挨餓', d: '到 500 人都沒有缺過食物和衣服', ok: s => s.pop >= 500 && s.stat.outs === 0 },
  { id: 'full', t: '倉滿為患', d: '總容量至少 2,000 件，而且用掉 95% 以上', ok: (s, cap) => cap >= 2000 && Object.values(s.st).reduce((a, b) => a + b, 0) >= cap * 0.95 },
  { id: 'streak', t: '言出必行', d: '連續 8 張訂單都準時交齊', ok: s => s.stat.streak >= 8 },
  { id: 'order', t: '最佳供應商', d: '完成 40 張訂單', ok: s => s.stat.orders >= 40 },
  { id: 'event', t: '見過世面', d: '經歷 20 次事件', ok: s => s.stat.events >= 20 },
  { id: 'cure', t: '妙手回春', d: '請醫生控制 3 次流行病', ok: s => s.stat.cured >= 3 },
  { id: 'friend', t: '城鎮之友', d: '讓一座週邊城鎮成長到最大', ok: s => Object.keys(CITIES).some(c => s.city[c].pop >= CITIES[c].max - 0.5) },
  { id: 'fast', t: '飛快的城市', d: '在第 280 天以前達到 1000 人', ok: s => s.pop >= 999.5 && s.day <= 280 },
  { id: 'big', t: '千人之城', d: '人口達到 1000 人', ok: s => s.pop >= 999.5 },
  { id: 'pirate', t: '海盜剋星', d: '用武裝船趕走 3 次海盜', ok: s => s.stat.chased >= 3 },
  { id: 'fleet', t: '王牌船隊', d: '五艘船的船長都升到 4 級', ok: s => s.ships.length >= 5 && s.ships.every(h => h.xp >= CAPTAIN_DAYS[3]) },
  { id: 'cozy', t: '宜居城市', d: '800 人以上，居住品質 95%', ok: s => s.pop >= 800 && s.comfort >= 0.95 },
  { id: 'fire', t: '防火專家', d: '三場火災都沒有建築燒毀', ok: s => s.stat.saved >= 3 },
  { id: 'green', t: '花園城市', d: '500 人以上，居住品質 115%', ok: s => s.pop >= 500 && s.comfort >= 1.15 },
  { id: 'road', t: '石板之都', d: '所有道路都鋪上石板', ok: s => Object.keys(s.road).length >= 36 },
  { id: 'winter1', t: '安穩過冬', d: '一整個冬天都沒有缺過食物和衣服', ok: s => s.stat.winters >= 1 },
  { id: 'winter5', t: '不怕寒冬', d: '累計五個冬天都沒有缺過食物和衣服', ok: s => s.stat.winters >= 5 },
  { id: 'mark1', t: '第一座地標', d: '蓋一座特殊建築', ok: s => MARKS.some(k => has(s, k)) },
  { id: 'mark6', t: '地標收藏家', d: '六座特殊建築都蓋好', ok: s => MARKS.every(k => has(s, k)) },
];

// ---------- 新遊戲的選項 ----------
// shrink、grow：人口減少與成長的速度；wage：薪資；sell：賣價；pirate：海盜風險；都是倍率
export const LEVELS = {
  輕鬆: { shrink: 0.5, grow: 1.15, wage: 0.8, sell: 1.1, pirate: 0.5, gold: 200, text: '缺貨時人口掉得慢，錢比較好賺。' },
  普通: { shrink: 1, grow: 1, wage: 1, sell: 1, pirate: 1, gold: 0, text: '預設的平衡。' },
  困難: { shrink: 1.8, grow: 0.9, wage: 1.25, sell: 0.9, pirate: 1.5, gold: -50, text: '薪資高、賣價低，缺貨時人口掉得快。' },
};
export const STARTS = {
  漁村: { gold: 300, st: { 鹹魚: 40, 木材: 60 }, b: [['木屋', 10, 20], ['木屋', 14, 20], ['漁寮', 14, 25]], ships: 1, text: '兩棟木屋和一座漁寮。最容易上手。' },
  伐木營地: { gold: 250, st: { 鹹魚: 80, 木材: 120 }, b: [['木屋', 10, 20], ['木屋', 14, 20], ['伐木場', 17, 27]], ships: 1, text: '木材很多，但要在鹹魚吃完前蓋好漁寮。' },
  商人: { gold: 700, st: { 鹹魚: 60, 陶器: 25, 木材: 25 }, b: [['木屋', 10, 20], ['木屋', 14, 20], ['漁寮', 14, 25]], ships: 2, text: '一開始就有兩艘船和資金，但木材很少。' },
};
export const LANDS = {
  平原: { text: '空地最多，最好規劃。每種原料地形都有幾處。' },
  湖泊: { lakes: 6, text: '湖泊占去一些土地。採沙場很好選位置，漁寮蓋在湖邊產量多 35%，住宅品質多 10%。' },
  丘陵: { rocks: 11, veins: { ore: 5 }, text: '岩石和鐵礦脈很多，占去一些土地，適合採石和煉鐵。' },
  河谷: { lakes: 3, soils: 8, veins: { clay: 5 }, text: '有湖泊、黏土地和沃土。菜園和麥田蓋在沃土上，產量多 40%。' },
};
// 建築與地形：[地形, 加成, 位置, 一定要有]。一定要有的建築旁邊有兩處地形時才有加成
export const SITE = {
  伐木場: ['forest', 0.4, '森林旁', true], 採沙場: ['lake', 0.4, '湖邊', true], 黏土坑: ['clay', 0.4, '黏土地旁', true], 採石場: ['rock', 0.4, '岩石旁', true], 礦場: ['ore', 0.4, '鐵礦脈旁', true],
  漁寮: ['lake', 0.35, '湖邊'], 菜園: ['soil', 0.4, '沃土上'], 麥田: ['soil', 0.4, '沃土上'], 葡萄園: ['soil', 0.4, '沃土上'],
};
export const LAND_NAMES = { forest: '森林', lake: '湖泊', clay: '黏土地', rock: '岩石', ore: '鐵礦脈' };
/** 每張地圖至少有幾處，不夠時補在空地上 */
export const VEINS = { forest: 4, clay: 4, rock: 4, lake: 3, ore: 3 };
export const LAKE_VIEW = 0.1;
export const MARKETS = { 固定: '每座城鎮的行情都和介紹一樣。', 隨機: '每座城鎮的人口和各種商品的行情都不同，要重新找賺錢的航線。' };

// ---------- 劇本 ----------
// b：[建築, 幾座]，自動找位置；yr：開始時是這一年的第幾天；days：期限；goals 全部達成就過關；star：過關時得到幾顆星
// ev：事件機會的倍率；gap：事件間隔的倍率；order：訂單間隔的倍率；pirate：海盜風險的倍率；ruin：開始時燒毀幾棟
const people = n => ({ t: `人口達到 ${n} 人`, ok: s => s.pop >= n - 0.5, now: s => `${Math.floor(s.pop + 0.02)} 人` });
const byDay = (a, b) => ({ star: s => (s.day <= a ? 3 : s.day <= b ? 2 : 1), stars: `${a} 天內過關得三顆星，${b} 天內得兩顆星。` });
export const SCENES = {
  荒島起步: { icon: 'flag', text: '只有一棟木屋、一座漁寮和一艘船，手上幾乎沒有錢。先讓港口活起來。', days: 160, gold: 90, pop: 20, lv: 1, ships: 1, st: { 鹹魚: 25, 木材: 25 }, b: [['木屋', 1], ['漁寮', 1]],
    goals: [people(120), { t: '港口升到 2 級', ok: s => s.lv >= 2, now: s => `${s.lv} 級` }], ...byDay(95, 125) },
  撐過寒冬: { icon: 'snow', text: '秋天只剩 10 天，倉庫裡食物很少，也沒有衣服。可以買布料做衣服，也可以買食物存起來。', days: 27, yr: 35, gold: 1100, pop: 210, lv: 2, ships: 2, st: { 鹹魚: 30, 蔬菜: 10, 麵包: 10, 小麥: 10, 木材: 90 }, b: [['木屋', 13], ['漁寮', 1], ['菜園', 1], ['麥田', 1], ['磨坊', 1], ['麵包坊', 1], ['伐木場', 1], ['水井', 1], ['市場', 1]],
    goals: [{ t: '撐到春天', ok: s => s.day >= 25, now: s => `還有 ${Math.max(0, Math.ceil(25 - s.day))} 天` }, { t: '春天時至少 200 人', ok: s => s.pop >= 199.5, now: s => `${Math.floor(s.pop + 0.02)} 人` }], star: s => (s.pop >= 219.5 ? 3 : s.pop >= 209.5 ? 2 : 1), stars: '春天時有 220 人得三顆星，210 人得兩顆星。' },
  大火之後: { icon: 'fire', text: '一場大火燒毀了半座城，很多人沒有房子住。修好它，讓城鎮重新站起來。', days: 130, gold: 900, pop: 150, lv: 2, ships: 2, ruin: 9, st: { 鹹魚: 80, 蔬菜: 60, 麵包: 60, 衣服: 12, 木材: 60 }, b: [['木屋', 12], ['漁寮', 2], ['菜園', 1], ['麥田', 1], ['磨坊', 1], ['麵包坊', 1], ['伐木場', 1], ['水井', 1], ['市場', 1], ['織布坊', 1], ['裁縫鋪', 1]],
    goals: [{ t: '修好所有燒毀的建築', ok: s => !s.b.some(b => b.ruin), now: s => `還有 ${s.b.filter(b => b.ruin).length} 棟` }, { t: '蓋一座消防站', ok: s => s.b.some(b => b.k === '消防站'), now: () => '還沒蓋' }, people(300)], ...byDay(75, 100) },
  海盜橫行: { icon: 'pirate', text: '海盜占據了航線，出航要付護航費，或買武裝船趕走海盜。把貿易重新打通。', days: 150, gold: 3600, pop: 230, lv: 3, ships: 2, pirate: 2, gap: 0.6, ev: { pirates: 6 }, st: { 鹹魚: 150, 蔬菜: 100, 麵包: 100, 衣服: 30, 陶器: 60, 木材: 150, 鐵: 25, 磚塊: 40, 石材: 40, 工具: 15 }, b: [['木屋', 13], ['漁寮', 2], ['菜園', 1], ['麥田', 1], ['磨坊', 1], ['麵包坊', 1], ['伐木場', 1], ['黏土坑', 1], ['陶坊', 1], ['牧場', 1], ['織布坊', 1], ['裁縫鋪', 1], ['水井', 2], ['市場', 1], ['消防站', 1]],
    goals: [{ t: '貿易賺到 8,000 金幣', ok: s => s.stat.earned >= 8000, now: s => `${Math.floor(s.stat.earned)}` }, { t: '用武裝船趕走 2 次海盜', ok: s => s.stat.chased >= 2, now: s => `${s.stat.chased} 次` }], ...byDay(80, 110) },
  訂單大王: { icon: 'order', text: '每座城鎮都在等你的貨，訂單多到接不完。船和倉庫要安排好。', days: 130, gold: 1200, pop: 150, lv: 2, ships: 2, order: 0.45, st: { 鹹魚: 120, 蔬菜: 80, 麵包: 60, 衣服: 15, 木材: 120 }, b: [['木屋', 9], ['漁寮', 2], ['菜園', 2], ['麥田', 1], ['磨坊', 1], ['麵包坊', 1], ['伐木場', 1], ['牧場', 1], ['織布坊', 1], ['裁縫鋪', 1], ['水井', 1], ['市場', 1]],
    goals: [{ t: '完成 12 張訂單', ok: s => s.stat.orders >= 12, now: s => `${s.stat.orders} 張` }], ...byDay(80, 105) },
  花園城市: { icon: 'spring', text: '居民有吃有穿，現在他們想要住得更漂亮。用裝飾和石板路改造整座城。', days: 120, gold: 4000, pop: 240, lv: 3, ships: 3, st: { 鹹魚: 200, 蔬菜: 150, 麵包: 150, 衣服: 40, 陶器: 40, 木材: 250, 石材: 120, 磚塊: 60, 工具: 15 }, b: [['木屋', 14], ['漁寮', 2], ['菜園', 1], ['麥田', 1], ['磨坊', 1], ['麵包坊', 1], ['伐木場', 1], ['採石場', 1], ['黏土坑', 1], ['陶坊', 1], ['磚窯', 1], ['牧場', 1], ['織布坊', 1], ['裁縫鋪', 1], ['水井', 2], ['市場', 1], ['消防站', 1], ['診所', 1]],
    goals: [people(340), { t: '全城居住品質達到 105%', ok: s => s.comfort >= 1.045, now: s => `${Math.round(s.comfort * 100)}%` }], ...byDay(50, 80) },
};
