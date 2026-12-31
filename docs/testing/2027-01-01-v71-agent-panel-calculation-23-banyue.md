# v71 全角色面板逐角計算紀錄｜第 23 位：般岳（banyue）

## 0. 本輪核對基準

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（未修改）
- `ORDER_KEYS[22] = banyue`，第23／60位。
- 角色：般岳；火・命破；0+1；雲巋如我4＋折枝劍歌2。
- 本輪抽取並執行 `makeRuptureAgent()` 實際scorer，建立54詞六槽witness。
- 不修改產品HTML、正式公式、玩家資料或v70 FIX8；未merge main、未部署Sites、未發布玩家版。

## 1. 實際公式與隊伍條件

```text
Sheer = max(0, ATK) × 0.3 + max(0, HP) × 0.1 + 900
CRin = clamp((CR + 32) / 100, 0, 1)
CDin = max(0, (CD + 100) / 100)
calcP = Sheer × (1 + CRin × CDin)
score = max(0, calcP / benchmarkCalcP × 100)
```

+900貫穿力是公式固定加入的盧西婭隊伍buff，不是般岳自身面板。故此分數只適用於source假設的0+1盧西婭隊伍。

Benchmark：
- HP18,200、ATK2,070、CR68.6%、CD214.8%。
- Sheer = 2,070×0.3＋18,200×0.1＋900 = **3,341**。
- CRin = min(1,(68.6＋32)/100) = **1.00**。
- CDin = (214.8＋100)/100 = **3.148**。
- calcP = 3,341×4.148 = **13,858.468**。
- 正規化score = **100.0000%**。

本輪抽取並執行 `AGENTS.banyue.variants[0].score()`。

## 2. 欄位敏感度與暴率門檻

| 輸入變動 | score | 說明 |
|---|---:|---|
| 基準 | 100.000000% | CR乘區已封頂 |
| HP +1 | 100.002993% | Sheer +0.1 |
| ATK +1 | 100.008979% | Sheer +0.3 |
| CR68.0% | 100.000000% | 進戰正好100% |
| CR67.9% | 低於100% | 進戰99.9% |
| CD +1 | 持續線性增加 | CD無上限夾制 |

- 進戰CR固定加32%，局外真正滿百暴門檻為**68.0%**。
- benchmark局外CR68.6%，多出0.6%不增加暴擊乘區。
- HP與ATK透過Sheer線性增加；每1 HP加0.1 Sheer，每1 ATK加0.3 Sheer。
- CD增加暴擊倍率，公式沒有上限。
- 此score沒有模擬火屬性技能倍率、敵方防禦／抗性或實際命破傷害循環。

### BY-01｜CR bar max與有效目標不同步

- score targetCr＝68.0%。
- bar max使用cfg.cr＝68.6%。
- 68.0%已滿百暴，但bar未滿；68.6%才滿bar，卻有0.6%暴率無效。
- 應分開顯示面板benchmark與進戰有效目標；本輪未修改HTML。

## 3. 54詞六槽 witness

`AGENT_ROLL_BREAKDOWNS.banyue`：
- 5 HP%／5 flat HP／3 ATK%／20 CR／21 CD＝**54**。

根據source reason與同型命破主詞條假設：
- 1號flat HP主詞條排除flat HP副詞條。
- 4號CD主詞條排除CD副詞條。
- 1／4／6號分配3個ATK%副詞條。
- 本輪以6號HP%主詞條建立witness；5號火傷、2號ATK flat、3號DEF flat不排除以下五類副詞條。

類別順序：HP%／flat HP／ATK%／CR／CD。

| 槽位 | HP% | flat HP | ATK% | CR | CD | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1（flat HP） | 1 | 0 | 1 | 3 | 4 | 9 |
| 2（ATK flat） | 1 | 1 | 0 | 3 | 4 | 9 |
| 3（DEF flat） | 1 | 1 | 0 | 3 | 4 | 9 |
| 4（CD） | 1 | 1 | 1 | 6 | 0 | 9 |
| 5（火傷） | 1 | 1 | 0 | 3 | 4 | 9 |
| 6（HP%） | 0 | 1 | 1 | 2 | 5 | 9 |
| **總計** | **5** | **5** | **3** | **20** | **21** | **54** |

六槽各9次、每槽4種不同副詞條、每類每槽1–6次。這是條件式數學witness；6號HP%主詞條仍需遊戲內面板確認。

### 產品validator範圍

- 共用 `validateRollBreakdown()`只支援ATTACK_CONFIGS；對banyue回傳`missing-data`。
- 這是validator範圍限制，不代表六槽不可行；本輪已建立獨立witness。

## 4. W0替代音擎與進戰CR假設

source W0 fallback：
- CR +12.0
- HP −1,200
- 註記：改帶電波漫步／幻變魔方，少專武雙暴加成。

但 `makeRuptureAgent()`固定使用`cfg.crIn ?? 32`；W0 fallback只改面板CR與HP，沒有combatChanges調整+32%進戰暴率。
- 因此W0分支仍顯示局外CR目標68.0%。
- 若+32%包含專武暴率，W0移除專武後應重新核實剩餘套裝與替代音擎加成；不能只加局外CR+12就當成已完成戰鬥暴率換算。
- 本輪將其列為待核實，不擅自修改+32%。

## 5. 盧西婭+900貫穿力硬編碼

- source benchmark明確以「配0+1盧西婭」為前提。
- +900貫穿力直接硬編碼在Sheer公式，沒有隊友選擇或buff開關。
- 若玩家未使用符合條件的盧西婭隊伍，Sheer與score會固定多算900。
- 因此目前是「般岳＋指定盧西婭隊伍」評分，不是般岳獨立面板分數。
- 應改為可控隊伍條件或獨立輸入，並實測buff覆蓋率；本輪未改HTML。

## 6. M1/M2與未計分屬性

- `MINDSCAPE_STAT_SHIFTS.banyue`有M1/M2描述，但`changes: {}`；沒有M1/M2數值進入scorer。
- 公式只計HP、ATK、CR、CD、固定+900 Sheer及+32%進戰CR。
- 未計火傷、敵方抗性／減抗、穿透、技能倍率、失衡窗口、專武條件與隊伍增益覆蓋。

## 7. 測試與狀態

本輪新增Node測試：
- 抽取並執行makeRuptureAgent scorer。
- Sheer3341、calcP13858.468、CR68%目標與bar max68.6 mismatch。
- W0只改CR／HP但不改crInBonus32。
- 54詞六槽witness及產品validator missing-data。

CI結果待本輪更新後確認。

**狀態：**
- [x] 第23／60位順序與實際scorer來源確認。
- [x] Sheer3341／calcP13858.468／100%。
- [x] CR68.0%有效目標、bar max68.6 mismatch。
- [x] 建立5HP%／5flat HP／3ATK%／20CR／21CD六槽witness。
- [x] 確認+900貫穿力為盧西婭隊伍硬編碼假設。
- [x] 確認W0面板CR／HP調整未改crInBonus32。
- [ ] 核實6號HP%主詞條、W0替代音擎進戰CR及盧西婭+900覆蓋條件。
- [ ] M1/M2、火傷與命破實戰倍率驗證。

**本角色狀態：M0 scorer算術與條件式54詞六槽witness完成；W0進戰CR、隊伍+900與實戰倍率仍待驗證。**

**下一位：第24／60位琉音（dialyn）。**
