# v71 全角色面板逐角計算紀錄｜第 18 位：南宮羽（nangongyu）

## 0. 本輪核對基準

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（未修改）
- `ORDER_KEYS[17] = nangongyu`，第18／60位。
- 角色：南宮羽；以太・擊破；0+1；自由藍調4＋法厄同之歌2。
- 專武「霓虹妄想」提供+30%異常掌控；source標示局外AM211，無專武AM173。
- 本輪新增測試與稽核紀錄；不修改產品HTML、正式公式、玩家資料或v70 FIX8；未merge main、未部署Sites、未發布玩家版。

## 1. 實際 scorer 與公式

南宮羽直接存在 `AGENTS.nangongyu`，透過 `makeSupportDefenseAgent()` 建立四欄variant。

```text
score = 100 × [
  0.42 × min(1.00, AM / 211)
+ 0.33 × min(1.05, AP / 410)
+ 0.17 × min(1.05, ATK / 2259)
+ 0.08 × min(1.05, PEN / 54)
]
```

### Benchmark逐項

| 欄位 | 基準 | 權重 | 貢獻 |
|---|---:|---:|---:|
| 異常掌控 AM | 211 | 42% | 42.00 |
| 異常精通 AP | 410 | 33% | 33.00 |
| ATK | 2,259 | 17% | 17.00 |
| PEN flat | 54 | 8% | 8.00 |
| **總計** |  | **100%** | **100.00** |

本輪直接抽取並執行產品 `AGENTS.nangongyu.variants[0].score()`。它是加權面板代理分數，不是完整異常傷害／異放模擬。

## 2. 各欄上下限與超基準

| 測試輸入 | 原始分數 | 說明 |
|---|---:|---|
| AM0，其餘基準 | 58.00% | AM權重42%完全失去 |
| AM173，其餘基準 | 92.436019% | 無專武參考掌控 |
| AM211 | 100.00% | AM封頂 |
| AM212 | 100.00% | AM超過211不再增加 |
| AP100 | 75.048780% | 其餘基準 |
| AP430.5 | 101.65% | AP為410×105%，該乘區封頂 |
| ATK2371.95 | 100.85% | ATK為2259×105%，該乘區封頂 |
| PEN56.7 | 100.40% | PEN為54×105%，該乘區封頂 |
| AP430.5＋ATK2371.95＋PEN56.7，AM211 | **102.90%** | 三個可超標乘區同時105% |

- AM乘區封頂100%；AP／ATK／PEN各封頂105%。
- 公式沒有把AP、ATK、PEN低於0的輸入在scorer內統一夾成0；但產品畫面輸入事件會把負值／NaN歸零。不得混淆公式層與UI輸入層。
- 102.9%是程式加權式的數學結果，不是官方遊戲傷害上限，也不代表所有屬性在實戰可獨立同時達105%。

## 3. 專武與W0差異

- 0+1 benchmark AM211，無專武參考AM173，差38點。
- `WENGINE_STAT_SHIFTS.nangongyu`的W0 fallback為AM−38。
- 直接把AM173代入M0 benchmark scorer，得 **92.43601896%**；這是相對0+1基準的數值。
- 實際W0 UI會先把欄位max調整為173，再將輸入映射回0+1等效benchmark，因此W0自己的滿配面板仍會顯示100%。這是跨武器等效換算，不是說W0角色面板實際有211 AM。
- scorer備註提醒專武掌控加成必須依實際裝備確認，不會自動推定已裝專武。

## 4. 52詞六槽 witness

`AGENT_ROLL_BREAKDOWNS.nangongyu`：
- 30 AP／11 ATK%／5 flat ATK／6 PEN＝**52個計分roll**。
- 主詞條假設：2號ATK flat、4號AP、5號以太傷害、6號AM。
- 2號主詞條排除flat ATK；4號主詞條排除AP；6號AM不與AP副詞條互斥。
- 每盤4種不同副詞條、每種1–6次、每槽9次；52個計分roll之外，另有2個HP% filler，六盤共54次。

類別順序：AP／ATK%／flat ATK／PEN／HP% filler。

| 槽位 | AP | ATK% | flat ATK | PEN | HP% filler | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1（HP） | 6 | 1 | 1 | 1 | 0 | 9 |
| 2（ATK flat） | 6 | 1 | 0 | 1 | 1 | 9 |
| 3（DEF） | 6 | 1 | 1 | 1 | 0 | 9 |
| 4（AP） | 0 | 6 | 1 | 1 | 1 | 9 |
| 5（以太傷害） | 6 | 1 | 1 | 1 | 0 | 9 |
| 6（AM） | 6 | 1 | 1 | 1 | 0 | 9 |
| **總計** | **30** | **11** | **5** | **6** | **2** | **54** |

此為明示主詞條假設下的條件式數學witness。2個HP% filler不計入52詞評分摘要。

### 產品validator範圍缺口

- `validateRollBreakdown()`只接受ATTACK_CONFIGS，且使用攻擊型CR／CD／ATK／flat／PEN格式。
- 南宮羽直接在AGENTS，roll摘要為52詞AP／ATK%／flat／PEN，因此產品validator回傳`missing-data`。
- 這不代表六槽不可行；本輪已建立條件式witness。尚未把異常／擊破角色接入共用validator。

## 5. M1/M2與未計分屬性

- `MINDSCAPE_STAT_SHIFTS.nangongyu`標示M1/M2會縮短極性紊亂間隔並強化全隊異放傷害，但`changes: {}`；目前scorer沒有M1/M2數值倍率。
- scorer只直接計分AM、AP、ATK、PEN。
- 生命、防禦、暴率、暴傷、回能、衝擊、以太傷害、異放倍率、抗性／減抗、隊伍增益與異常觸發時間均未直接進入分數。
- 因此不能把100%稱為「南宮羽完整輸出極限」；它是四欄加權benchmark。

## 6. 測試與狀態

本輪新增Node測試：
- 從source抽取makeSupportDefenseAgent並執行四欄score。
- 驗證AM211封頂、AM173、AP／ATK／PEN105%軟上限及102.9%總分。
- 建立52計分roll＋2 HP% filler六槽witness。
- 確認產品攻擊型validator對南宮羽回傳missing-data，避免誤稱已由產品validator驗證。

**狀態：**
- [x] 第18／60位順序及實際scorer來源確認。
- [x] M0 benchmark100%及各欄軟上限重算。
- [x] W0 AM−38差異與等效benchmark行為核對。
- [x] 建立52詞＋2 filler六槽witness。
- [x] 確認產品validator未支援本角色格式。
- [ ] 官方專武、核心被動、異放倍率、隊伍循環與遊戲內面板驗證。
- [ ] 將異常／擊破類52詞角色納入獨立六槽validator。

**本角色狀態：M0四欄算術完成；條件式六槽witness完成；完整異放輸出與官方實機驗證未完成。**

**下一位：第19／60位愛芮（aria）。**
