# v71 全角色面板逐角計算紀錄｜第 19 位：愛芮（aria）

## 0. 本輪核對基準

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（未修改）
- `ORDER_KEYS[18] = aria`，第19／60位。
- 角色：愛芮；以太・異常；0+1；法厄同之歌4＋自由藍調2。
- 本輪更正舊報告 BLOCKED：Aria 不在 AGENTS 字面物件，但在 ANOM_CONFIGS，會由 makeAnomalyAgent 動態建立 scorer。
- 本輪只新增測試與稽核紀錄；不修改產品HTML、正式公式、玩家資料或v70 FIX8；未merge main、未部署Sites、未發布玩家版。

## 1. 可執行 scorer 來源

`ANOM_CONFIGS`包含Aria：
- ATK 2,530
- AP（異常精通）608
- PEN 54
- `amReq:0`
- 驅動盤：法厄同之歌4＋自由藍調2。

程式透過：

```js
ANOM_CONFIGS.forEach(c => { AGENTS[c.id] = makeAnomalyAgent(c); });
```

動態建立 `AGENTS.aria`。雖然AGENTS字面物件沒有Aria，並不代表沒有scorer。舊BLOCKED判斷撤回。

## 2. 實際公式與benchmark

`makeAnomalyAgent()`因法厄同套裝存在而啟用AM欄位；`amReq=0`時使用AM target164。

```text
ATKeff = max(0, ATK) + 1000
APeff = max(100, AP)
DEFeff = max(1, 953 - max(0, PEN))
DEFmult = 794 / (DEFeff + 794)
AMratio = clamp(AM / 164, 0.65, 1)
AMmult = 0.88 + 0.12 × AMratio
calcP = ATKeff × APeff × DEFmult × AMmult
score = max(0, calcP / benchmarkCalcP × 100)
```

benchmark：
- ATKeff = 2,530＋1,000 = **3,530**。
- APeff = **608**。
- DEFeff = 953−54 = **899**。
- DEFmult = 794／1693 = **0.4689899586532782**。
- AM164 → AMratio1、AMmult1。
- calcP = **1,006,565.0088600118**。
- 正規化score **100.0000%**。

本輪抽取並執行原始 `AGENTS.aria.variants[0].score()`，不是只抄公式。

## 3. AM（異常掌控）與AP（異常精通）必須分開

| AM輸入 | AMratio | AMmult | 相對分數（其他欄位基準） |
|---:|---:|---:|---:|
| 0 | 65% floor | 0.958 | 95.80% |
| 106.6 | 65% floor | 0.958 | 95.80% |
| 147.6 | 90% | 0.988 | 98.80% |
| 164 | 100% | 1.000 | 100.00% |
| 180 | 封頂100% | 1.000 | 100.00% |

- AM proxy下限為目標164的65%＝106.6；低於106.6不再繼續扣分。
- AM164封頂，超過164沒有額外分數。
- AM只透過12%權重幅度的代理乘區進入公式，不是直接完整模擬異放傷害。

## 4. AP、ATK與PEN邊界

| 測試輸入（其他欄位基準） | score | 說明 |
|---|---:|---|
| AP0／AP100 | 16.447368% | AP100 floor |
| AP486.4 | 80.000000% | 608×80%大畢業參考線 |
| AP608 | 100.000000% | 30詞理論參考上限 |
| AP609 | 100.164474% | score沒有AP上限 |
| ATK2531 | 100.028329% | ATK沒有benchmark上限 |
| PEN55 | 100.059102% | PEN持續降低敵方有效防禦 |

- AP有100下限，沒有上限。
- ATK有0下限，沒有上限。
- PEN有0下限；敵方有效防禦到1時停止增加。
- 100%是benchmark正規化，不是score全域數學最大值。

## 5. 52詞六槽 witness

`AGENT_ROLL_BREAKDOWNS.aria`：
- 30 AP／11 ATK%／5 flat ATK／6 PEN＝**52個計分roll**。
- 主詞條假設：2號ATK flat、4號AP、5號以太傷害、6號AM。
- 2號排除flat ATK副詞條；4號排除AP副詞條；6號AM與AP不是同一屬性。
- 每盤4種不同副詞條、每種1–6次、每槽9次；另2次HP% filler，總計54次roll。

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

因此52詞是計分roll總數；兩個HP% filler補足六槽54次升級。此為明示主詞條假設下的條件式數學witness。

### 產品validator範圍缺口

- `validateRollBreakdown()`只接受ATTACK_CONFIGS，並要求54詞CR／CD／ATK／flat／PEN格式。
- Aria屬ANOM_CONFIGS且為52詞AP／ATK%／flat／PEN格式，因此產品validator回傳`missing-data`。
- 這不是沒有scorer，也不是六槽無解；本輪已建立獨立條件式witness。
- 異常／擊破類52詞角色尚未納入產品共用validator。

## 6. W0音擎調整與M1/M2

- `W0_RANK_SHIFTS.aria.f2pRank`記錄ATK +140、AP −30；這是零課替代音擎的淨欄位差。
- `WENGINE_STAT_SHIFTS.aria`另有一般fallback AP −45；當沒有相應S/A rank專屬表時才可能使用。不可把兩種W0分支混為同一個結果。
- `MINDSCAPE_STAT_SHIFTS.aria`的M1/M2訊息描述異放倍率與以太減抗提升，但`changes: {}`；目前score沒有M1/M2數值倍率。
- source的「608精通＋164掌控」是benchmark欄位，不等於已完成異放技能倍率、隊伍循環與實戰輸出建模。

## 7. 尚未納入的實戰屬性

目前直接計分只有ATK、AP、AM、PEN。未直接建模：
- 以太傷害、異常觸發與異放倍率。
- 法厄同4件套實際增傷／條件效果與覆蓋率。
- 專武被動、異常觸發次數、敵方以太抗性／減抗。
- M1/M2、隊友增益、失衡窗口、輪轉時間與實戰輸出時間。

## 8. 測試與狀態

本輪新增Node測試：
- 從ANOM_CONFIGS抽取Aria並執行makeAnomalyAgent scorer。
- AM65% floor、164 target、AP100 floor、AP80%參考線、AP609超基準。
- ATK與PEN單步敏感度。
- 52計分roll＋2 HP% filler六槽witness。
- 確認產品validator回傳missing-data是schema範圍限制。

CI結果待本輪更新後確認。

**狀態：**
- [x] 更正Aria BLOCKED誤判，確認ANOM_CONFIGS動態建立scorer。
- [x] M0 calcP 1,006,565.0088600118／100%。
- [x] AM與AP分離，重算AM floor／cap及AP floor／80%／超基準。
- [x] 建立52詞＋2 filler六槽witness。
- [x] 確認產品validator不支援異常52詞格式。
- [ ] 官方專武、核心被動、法厄同4件套、M1/M2與實戰異放倍率驗證。

**本角色狀態：M0 executable scorer與條件式六槽witness完成；完整異放輸出模型與官方實機驗證未完成。**

**下一位：第20／60位千夏（chinatsu）。**
