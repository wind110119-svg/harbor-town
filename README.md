# 海港商會（harbor-town）

手機上的單機模擬經營遊戲。蓋房屋、生產 20 種商品、派船和五座週邊城鎮貿易，把 20 人的小漁港經營成 1000 人的城鎮。有隨機事件、限時訂單、分段目標、成就、特殊建築、居住品質、四種船和海盜，每一局可以選地圖、起點、行情和難度。工坊的產品和原料要靠搬運工送進倉庫，倉庫位置會影響生產；所有商品共用倉庫的總容量，也可以設定每種商品的上限。還有四季與天氣、會走動的居民、火災和疾病、裝飾與石板路，以及六個劇本關卡。

遊玩：https://wind110119-svg.github.io/harbor-town/

iPhone：用 Safari 打開，按「分享」→「加入主畫面」，再從主畫面打開。第一次載入後沒有網路也能玩。

## 開發

沒有打包步驟，全部是靜態檔案。

- `js/data.js`：所有平衡數值
- `js/engine.js`：遊戲規則，不碰畫面
- `js/haul.js`：搬運規則，包括倉庫、搬運工、手推車和工坊門口的存貨
- `js/folk.js`：街上走動的居民，只影響畫面
- `js/town.js`、`js/sea.js`、`js/art.js`：城鎮地圖、航海圖、圖示
- `js/app.js`：介面與操作
- `npm start` 在本機開啟；`npm test` 測試；`npm run simulate` 模擬整場遊戲
- 舊存檔一定要能讀：新增存檔欄位時，在 `engine.js` 的 `newGame` 和 `load` 補上預設值
- 改完檔案後執行 `npm run release`，手機才會收到更新
- 新增文字後執行 `python3 tools/font.py <Huninn_400Regular.ttf>`，重新產生字型

字型：[Huninn 粉圓](https://github.com/justfont/Huninn)，SIL Open Font License 1.1（見 `fonts/OFL.txt`）。
