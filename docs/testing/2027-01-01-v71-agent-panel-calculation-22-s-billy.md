# v71 全角色面板逐角計算紀錄｜第 22 位：星徽・比利（s_billy）

## 0. 本輪核對基準

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（未修改）
- `ORDER_KEYS[21] = s_billy`，第22／60位。
- 角色：星徽・比利；物理・命破；0+1；雲巋如我4＋折枝劍歌2。
- 本輪抽取並執行 `makeRuptureAgent()` 實際scorer，並建立條件式54詞六槽witness。
- 不修改產品HTML、正式公式、玩家資料或v70 FIX8；未merge main、未部署Sites、未發布玩家版。

## 1. 實際公式與隊伍條件

```text
Sheer = max(0, ATK) × 0.3 + max(0, HP) × 0.1 + 900
CRin = clamp((CR + 32) / 100, 0, 1)
CDin = max(0, (CD + 100) / 100)
calcP = Sheer × (1 + CRin × CDin)
score = max(0, calcP / benchmarkCalcP × 100)
```

這個公式把**0+1盧西婭提供的+900貫穿力**直接寫死在Sheer公式中。它不是比利自身面板值，也不是不帶盧西婭時通用的比利評分。

Benchmark：
- HP 18,150
- ATK 2,085
- CR 68.6%
- CD 214.8%
- 戰鬥CR加成+32%（雲巋4件+專武假設）。

逐步代入：
- Sheer = 2,085×0.3＋18,150×0.1＋900 = **3,340.5**。
- CRin = min(1,(68.6＋32)/100) = **1.00**。
- CDin = (214.8＋100)/100 = **3.148**。
- calcP = 3,340.5×(1＋1×3.148) = **13,856.394**。
- benchmark score = **100.0000%**。

本輪從source抽取並執行 `AGENTS.s_billy.variants[0].score()`，不是只抄公式。

## 2. 屬性敏感度與CR封頂

| 輸入 | score | 說明 |
|---|---:|---|
| 基準 | 100.0000% | Sheer3340.5、CR封頂 |
| HP +1 | 100.002994% | Sheer +0.1 |
| ATK +1 | 100.008982% | Sheer +0.3 |
| CR68.0% | 100.0000% | 剛好達進戰100% |
| CR67.9% | 低於100% | 進戰99.9%，未滿暴 |
| CD +1 | 仍線性增加 | CD無上限夾制 |

- 進戰CR加成+32%，因此局外CR真正門檻是**68.0%**。
- benchmark局外CR68.6%，已超過有效目標0.6%；多出的暴率不增加暴擊乘區。
- CD沒有上限夾制，持續增加期望暴擊倍率。
- HP每+1增加Sheer0.1；ATK每+1增加Sheer0.3。
- score只使用Sheer、CR、CD，不直接模擬技能倍率、物理抗性、敵方防禦或實戰命破倍率。

### SB-01｜CR bar max與有效目標不同步

- score計算的targetCr＝68.0%。
- CR bar max使用cfg.cr＝68.6%。
- 68.0%已達滿暴目標，但bar只有68.0／68.6，仍未滿格；68.6% bar滿格卻有0.6%暴率無效。
- 應把面板benchmark68.6與進戰有效目標68.0分開顯示；本輪未修改HTML。

## 3. 54詞六槽 witness

`AGENT_ROLL_BREAKDOWNS.s_billy`：
- 5 HP%／5 flat HP／3 ATK%／20 CR／21 CD＝**54**。

根據source reason：
- 1號flat HP主詞條，不能有flat HP副詞條。
- 4號CD主詞條，不能有CD副詞條。
- 1／4／6號配置3個ATK%副詞條。
- 本輪以6號HP%主詞條建立witness；5號物理傷害、2號ATK flat、3號DEF flat不排除以下五類副詞條。

類別順序：HP%／flat HP／ATK%／CR／CD。

| 槽位 | HP% | flat HP | ATK% | CR | CD | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1（flat HP） | 1 | 0 | 1 | 3 | 4 | 9 |
| 2（ATK flat） | 1 | 1 | 0 | 3 | 4 | 9 |
| 3（DEF flat） | 1 | 1 | 0 | 3 | 4 | 9 |
| 4（CD） | 1 | 1 | 1 | 6 | 0 | 9 |
| 5（物理傷害） | 1 | 1 | 0 | 3 | 4 | 9 |
| 6（HP%） | 0 | 1 | 1 | 2 | 5 | 9 |
| **總計** | **5** | **5** | **3** | **20** | **21** | **54** |

- 六槽各9次、每槽4種不同副詞條、每類每槽1–6次。
- 1號flat HP、4號CD、6號HP%主詞條互斥皆符合。
- 此witness是明示主詞條假設下的數學可行配置；6號HP%仍需遊戲內面板確認。

### 產品validator範圍

- `validateRollBreakdown()`只支援ATTACK_CONFIGS，對`s_billy`回傳`missing-data`。
- 這是validator範圍限制；本輪以獨立六槽witness證明54詞配置在上述主詞條假設下可行。

## 4. W0替代音擎與進戰暴率假設

source的W0 fallback：
- CR +12.0
- HP −1,200
- 註記：改帶電波漫步／幻變魔方，少專武雙暴加成。

但 `makeRuptureAgent()`內部固定使用`cfg.crIn ?? 32`，W0 fallback只有面板CR／HP changes，沒有`combatChanges`去調整+32%進戰暴率。
- 因此W0分支的CR目標仍是68.0%，不會隨專武被動移除而變動。
- 若+32%中包含專武+20%暴率，W0應重新核實剩餘套裝／替代音擎進戰暴率，再決定targetCr；不能只加面板CR+12就視為已正確換算。
- 本輪將此列為**待核實的W0模型缺口**，未自行修改+32%。

## 5. 盧西婭+900貫穿力硬編碼

- benchmark明確標示「配0+1盧西婭」。
- +900貫穿力直接寫在`makeRuptureAgent()`公式中，沒有隊友選擇、音擎、影畫或buff開關。
- 若玩家未使用符合條件的盧西婭配置，Sheer與score會被固定多算900。
- 因此此角色分數是「比利＋特定0+1盧西婭隊伍」的條件式基準，不是獨立角色面板分數。
- 需要把+900改為明確隊伍條件或獨立欄位，並以實際隊伍增益覆蓋率驗證；本輪未改HTML。

## 6. M1/M2與完整戰鬥模型

- `MINDSCAPE_STAT_SHIFTS.s_billy`描述M1/M2提升閃能回復與物理貫穿爆發倍率，但`changes: {}`，目前沒有M1/M2數值進入scorer。
- 公式未直接計分技能倍率、失衡窗口、敵方物理抗性、物理減抗、盧西婭buff覆蓋率、追加攻擊與實際貫穿循環。
- 因此100%是特定隊伍假設下的面板代理分數，不等於實戰輸出已驗收。

## 7. 測試與狀態

本輪新增Node測試：
- 從AGENTS抽取makeRuptureAgent並執行原始score。
- 核對Sheer、+32%進戰CR、68%有效目標及bar max68.6 mismatch。
- 核對W0 fallback沒有改變crInBonus32。
- 建立54詞六槽witness。
- 確認產品validator對s_billy回傳missing-data。

CI結果待本輪更新後確認。

**狀態：**
- [x] 第22／60位與實際scorer來源確認。
- [x] Sheer3340.5／calcP13856.394／100%。
- [x] CR有效目標68.0%，bar max68.6 mismatch。
- [x] 建立5HP%／5flat HP／3ATK%／20CR／21CD六槽witness。
- [x] 確認盧西婭+900為硬編碼隊伍假設。
- [x] 確認W0只改面板CR／HP，未改crInBonus32。
- [ ] 核實6號HP%與W0替代音擎進戰CR加成。
- [ ] 將盧西婭+900改為可控隊伍條件；M1/M2與物理貫穿實戰倍率驗證。

**本角色狀態：M0 scorer算術完成；54詞六槽條件式witness完成；W0進戰CR與盧西婭buff仍待核實。**

**下一位：第23／60位半月（banyue）。**
