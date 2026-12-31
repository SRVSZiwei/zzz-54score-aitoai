# v71 全角色面板逐角計算紀錄｜第 25 位：伊德海莉（yidhari）

## 0. 本輪核對基準

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（未修改）
- `ORDER_KEYS[24] = yidhari`，第25／60位。
- 角色：伊德海莉；冰・命破；0+1；雲巋如我4＋折枝劍歌2。
- 本輪抽取並執行 `makeRuptureAgent()` 實際scorer，建立54詞六槽witness。
- 不修改產品HTML、正式公式、玩家資料或v70 FIX8；未merge main、未部署Sites、未發布玩家版。

## 1. 實際公式與隊伍前提

```text
Sheer = max(0, ATK) × 0.3 + max(0, HP) × 0.1 + 900
CR_eff = clamp((CR + 32) / 100, 0, 1)
CD_eff = max(0, (CD + 100) / 100)
calcP = Sheer × (1 + CR_eff × CD_eff)
score = max(0, calcP / benchmarkCalcP × 100)
```

**+900貫穿力固定值是0+1盧西婭隊伍假設，不是伊德海莉自身面板。** 公式沒有隊友開關或buff覆蓋率。

Benchmark：
- HP18,350
- ATK2,060
- 局外CR68.6%
- 局外CD214.8%
- 進戰CR加成32%（雲巋4＋專武假設）。

逐步重算：
- Sheer = 2,060×0.3＋18,350×0.1＋900 = **3,353**。
- CR_eff = min(1,(68.6＋32)/100) = **1.00**。
- CD_eff = (214.8＋100)/100 = **3.148**。
- calcP = 3,353×(1＋1×3.148) = **13,908.244**。
- benchmark score = **100.0000%**。

## 2. 敏感度與暴率封頂

| 輸入變動 | score | 說明 |
|---|---:|---|
| 基準 | 100.000000% | CR乘區已封頂 |
| HP +1 | 100.002982% | Sheer +0.1 |
| ATK +1 | 100.008947% | Sheer +0.3 |
| CR68.0% | 100.000000% | 進戰正好100% |
| CR67.9% | 低於100% | 進戰99.9% |
| CD +1 | 100.241080% | CDin由3.148增至3.158 |

- 進戰CR加32%，局外滿百暴門檻為**68.0%**。
- benchmark局外CR68.6%，比有效目標多0.6%，不再增加暴擊乘區。
- HP每+1增加Sheer0.1；ATK每+1增加Sheer0.3。
- CD沒有上限夾制，持續增加暴擊乘區。
- score不直接模擬冰傷技能倍率、敵方抗性、命破技能循環或實戰傷害。

### YID-01｜CR bar max與有效目標不同步

- 有效targetCr＝68.0%。
- benchmark欄位max＝68.6%。
- 68.0%已滿百暴，但bar仍未滿；68.6%bar滿格卻多出0.6%無效暴率。
- 應分開呈現面板benchmark與進戰有效目標；本輪未修改HTML。

## 3. 54詞六槽 witness

`AGENT_ROLL_BREAKDOWNS.yidhari`：
- 5 HP%／5 flat HP／3 ATK%／20 CR／21 CD＝**54**。

依同型命破配置假設：
- 1號flat HP主詞條，排除flat HP副詞條。
- 4號CD主詞條，排除CD副詞條。
- 1／4／6號放置3個ATK%副詞條。
- 本輪以6號HP%主詞條建立witness；5號冰傷、2號ATK flat、3號DEF flat不排除以下五類副詞條。

類別順序：HP%／flat HP／ATK%／CR／CD。

| 槽位 | HP% | flat HP | ATK% | CR | CD | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1（flat HP） | 1 | 0 | 1 | 3 | 4 | 9 |
| 2（ATK flat） | 1 | 1 | 0 | 3 | 4 | 9 |
| 3（DEF flat） | 1 | 1 | 0 | 3 | 4 | 9 |
| 4（CD） | 1 | 1 | 1 | 6 | 0 | 9 |
| 5（冰傷） | 1 | 1 | 0 | 3 | 4 | 9 |
| 6（HP%） | 0 | 1 | 1 | 2 | 5 | 9 |
| **總計** | **5** | **5** | **3** | **20** | **21** | **54** |

六槽各9次、每槽4種不同副詞條、每類每槽1–6次。這是明示主詞條假設下的條件式witness；6號HP%仍需遊戲內面板確認。

### 產品validator範圍

- 共用`validateRollBreakdown()`只支援ATTACK_CONFIGS，對yidhari回傳`missing-data`。
- 這是validator範圍限制；本輪獨立witness已證明上述主詞條假設下可行。

## 4. W0替代音擎與進戰CR假設

source W0 fallback：
- CR +12
- HP −1,200
- 註記：無專武，少專武雙暴／生命加成，需補強暴率副詞條。

但`makeRuptureAgent()`固定使用`cfg.crIn ?? 32`；W0 fallback只調整面板CR與HP，沒有combatChanges調整+32%進戰暴率。
- 因此W0分支仍以局外68.0%為滿百暴門檻。
- 若+32%包含專武暴率，W0移除專武後應核對剩餘套裝與替代音擎加成；不能只把面板CR+12當成完整戰鬥換算。
- 本輪列為待核實，不自行修改+32%。

## 5. 盧西婭+900貫穿力硬編碼

- source以配0+1盧西婭為前提，+900直接寫在Sheer公式。
- 沒有隊友選擇或buff開關；沒有驗證盧西婭M0/M1、專武與實戰buff覆蓋率。
- 未使用符合條件的盧西婭時，Sheer與score會固定多算900。
- 因此100%是「伊德海莉＋指定盧西婭隊伍」條件式基準，不是獨立角色面板分數。

## 6. M1/M2與完整戰鬥模型

- `MINDSCAPE_STAT_SHIFTS.yidhari`描述M1/M2改善閃能循環與冰貫穿無視抗性，但`changes: {}`；現行score沒有M1/M2數值。
- 公式只計HP、ATK、CR、CD、固定+900 Sheer與+32%進戰CR。
- 未計冰傷、敵方冰抗／減抗、技能倍率、失衡窗口、專武條件、隊伍增益覆蓋與實際命破循環。

## 7. 測試與狀態

本輪新增Node測試：
- 抽取並執行makeRuptureAgent scorer。
- 核對Sheer3353、calcP13908.244、CR68%有效目標及bar max68.6 mismatch。
- 核對W0只改面板CR／HP，沒有調整crInBonus32。
- 建立54詞六槽witness。
- 確認產品validator對yidhari回傳missing-data。

CI結果待本輪更新後確認。

**狀態：**
- [x] 第25／60位與實際scorer來源確認。
- [x] Sheer3353／calcP13908.244／100%。
- [x] CR68.0%有效目標與bar max68.6 mismatch。
- [x] 建立5HP%／5flat HP／3ATK%／20CR／21CD六槽witness。
- [x] 確認+900是盧西婭隊伍硬編碼假設。
- [x] 確認W0面板CR／HP調整未改crInBonus32。
- [ ] 核實6號HP%主詞條、W0替代音擎進戰CR及盧西婭+900覆蓋條件。
- [ ] M1/M2與冰貫穿實戰倍率驗證。

**本角色狀態：M0 scorer算術與條件式54詞六槽witness完成；W0進戰CR、隊伍+900及實戰倍率仍待驗證。**

**下一位：第26／60位盧西婭（lucia）。**
