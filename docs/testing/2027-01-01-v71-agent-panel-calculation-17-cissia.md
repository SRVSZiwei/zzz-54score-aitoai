# v71 全角色面板逐角計算紀錄｜第 17 位：希希芙（cissia）

## 0. 本輪核對基準

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（未修改）
- `ORDER_KEYS[16] = cissia`，第17／60位。
- 角色：希希芙；電・強攻；0+1；拂曉生花4＋月光騎士頌2。
- 本輪更正舊報告 BLOCKED：Cissia 不在 AGENTS 字面物件，但在 ATTACK_CONFIGS，會由 makeAttackAgent 動態建立 scorer。
- 本輪只新增測試與稽核紀錄；不修改產品HTML、正式公式、玩家資料或v70 FIX8；未merge main、未部署Sites、未發布玩家版。

## 1. 可執行設定

ATTACK_CONFIGS：
- ATK 3,073
- 局外CR 55.4%
- 局外CD 258.0%
- PEN 27
- 進戰CR +43%
- 進戰CD +50%
- ER需求欄位 3.74，`erMode='defense-ignore'`
- 專武 DEF ignore 28%（`defIgnoreIn=0.28`）
- `isPen5=false`，5號主詞條不是PEN%，reason明確寫5號大攻%。

舊報告因只檢查AGENTS字面物件而判BLOCKED，現已撤回。程式透過 `ATTACK_CONFIGS.forEach(c => { AGENTS[c.id] = makeAttackAgent(c); })` 建立可執行 scorer。

## 2. M0 scorer公式與benchmark

```text
ER_defIgnore = min(0.25, 0.06 + max(0, (max(0,ER)-1.4)/0.12 × 0.01))
totalDefIgnore = clamp(ER_defIgnore + 0.28, 0, 1)
ATKeff = max(0,ATK) + 1000
CR_eff = clamp((CR + 43)/100, 0, 1)
CD_eff = max(0,(CD + 50)/100)
DEFeff = max(1, 953 × (1-totalDefIgnore) - max(0,PEN))
calcP = ATKeff × (1 + CR_eff × CD_eff) × 794/(DEFeff+794)
```

benchmark：
- ATKeff = 3,073＋1,000 = **4,073**。
- CR_eff = (55.4＋43)/100 = **0.984**（進戰98.4%）。
- CD_eff = (258＋50)/100 = **3.08**。
- ER3.74時，核心電屬性DEF無視已在3.68達上限25%。
- 專武額外28% DEF ignore假設已觸發，總DEF ignore = **53%**。
- DEFeff = 953×0.47−27 = **420.91**。
- DEFmult = 794／(420.91＋794)。
- benchmark calcP = **10,729.35057958203**。
- 實際抽取source scorer回傳 **100.0000%**。

## 3. ER進度與封頂

核心電屬性DEF無視規則：
- ER 1.40：核心提供6.0%；加專武28%後總34.0%。
- ER 2.60：核心提供16.0%；加專武後總44.0%。
- ER 3.68：核心達25%上限；加專武後總53.0%。
- ER 3.74：與3.68分數相同，因核心已封頂；3.74是54詞配置參考值，不是額外得分門檻。
- ER0時，核心仍採6%最低段，與ER1.40相同。

| ER | 核心DEF無視 | 含專武28%總值 | 相對分數 |
|---:|---:|---:|---:|
| 1.40 | 6% | 34% | 87.0291838% |
| 2.60 | 16% | 44% | 93.4057570% |
| 3.68 | 25% | 53% | 100.0000000% |
| 3.74 | 25% | 53% | 100.0000000% |

注意：3.74是欄位設定參考上限；score的核心DEF ignore在3.68封頂。欄位maxVal3.74、bar max3.68，這是刻意區分「54詞配置值」與「功能封頂值」，不是分數仍有0.06 ER收益。

## 4. 暴率目標與bar mismatch

- 局外55.4%＋進戰43%=**98.4%**。
- 滿百暴需要局外**57.0%**。
- 局外CR提高到57.0%後，score為**101.2226104%**。
- CR bar max仍使用cfg.cr＝55.4%，但標題目標是57.0%。因此benchmark bar滿格時仍未滿百暴，57%又會超過bar max。

### CIS-01｜CR bar benchmark max與戰鬥目標不同步

與Sigrid、Pelois同型：應把benchmark面板上限與戰鬥有效目標分開呈現。本輪未改HTML。

## 5. 其他欄位敏感度

| 變動 | score |
|---|---:|
| CR55.4→57.0 | 101.2226104% |
| CD258→259 | 100.2441251% |
| ATK3073→3074 | 100.0245519% |
| PEN27→28 | 100.0823784% |

- CR在進戰100%封頂。
- CD、ATK無benchmark上限（但有非負保護）。
- PEN降低敵方有效防禦，敵方有效防禦有1地板。
- 本角色5號為ATK%，故沒有Pelois／Sigrid的「PEN%＋河豚2」缺漏問題。

## 6. 專武條件與DEF ignore假設

source明確備註：
- 模型假設專武 Serpentine Seeker 的28%電屬性DEF ignore已觸發。
- 需單次消耗至少20能量，增益持續時間依消耗量延長。
- score將專武28%與ER所帶來的核心6%–25%直接相加，最高53%。
- 目前模型沒有按每次能量消耗、觸發時點、持續時間、循環頻率計算28%效果的實際覆蓋率；因此100%是「專武效果已觸發」條件下的benchmark，不等於全程實戰覆蓋已驗證。

## 7. W0替代音擎處理

`W0_RANK_SHIFTS.cissia`有S／A／F2P三套調整，且包含combatChanges：
- S Rank：ER−0.94、CR+4、CD−18；進戰CR−1、移除專武DEF ignore 28%。
- A Rank：ER−0.94、CR+12、CD−22、ATK−160；進戰CR−5、移除專武DEF ignore 28%。
- F2P：ER−0.94、CR−4、CD−16、ATK+180；進戰CR−25、移除專武DEF ignore 28%。

本輪直接以source scorer傳入W0 F2P combatChanges（CR−25、DEF ignore−0.28）確認combatAudit回報進戰CR18%、DEF ignore25%；代表W0表有處理專武28%效果移除。各替代音擎仍須核對實際白值與被動，不能把這些換算視為完整實戰模擬。

## 8. 54詞六槽 witness

`AGENT_ROLL_BREAKDOWNS.cissia`：
- 21 CR／14 CD／11 ATK%／5 flat ATK／3 PEN = **54**。

產品 `validateRollBreakdown('cissia','m0')` 實際回傳 **feasible**：

| 槽位 | CR | CD | ATK% | flat ATK | PEN | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1（HP） | 1 | 1 | 6 | 1 | 0 | 9 |
| 2（ATK flat） | 1 | 5 | 2 | 0 | 1 | 9 |
| 3（DEF） | 1 | 6 | 1 | 1 | 0 | 9 |
| 4（CD） | 6 | 0 | 1 | 1 | 1 | 9 |
| 5（ATK%） | 6 | 1 | 1 | 1 | 0 | 9 |
| 6（ER） | 6 | 1 | 0 | 1 | 1 | 9 |
| **總計** | **21** | **14** | **11** | **5** | **3** | **54** |

六槽各9次、每槽4種不同副詞條；2號ATK flat、4號CD、5號ATK%、6號ER主詞條互斥皆符合共用模板。這次由產品validator直接找到witness。

## 9. 影畫與完整輸出範圍

- `MINDSCAPE_STAT_SHIFTS.cissia`的M1/M2文字說明提升電系直傷倍率與無視抗性，但`changes: {}`；目前M1/M2沒有數值進入scorer。
- scorer只有ATK、CR、CD、ER、PEN及固定進戰加成／DEF ignore。
- 電傷技能倍率、抗性無視覆蓋、失衡期、連攜／終結技倍率、隊伍增益與實際循環尚未完整建模。

## 10. 測試與狀態

本輪新增Node測試：
- 實際執行ATTACK_CONFIGS→makeAttackAgent scorer。
- ER1.4／2.6／3.68／3.74邊界。
- CR57滿百暴目標及bar mismatch。
- W0移除專武28% DEF ignore。
- 54詞產品validator feasible。

**狀態：**
- [x] 更正Cissia BLOCKED誤判，確認可執行scorer。
- [x] M0 benchmark calcP 10,729.35057958203／100%。
- [x] ER核心DEF ignore 6%–25%及專武28%疊加模型重算。
- [x] CR98.4%進戰、局外57%滿百暴門檻及bar mismatch。
- [x] W0 S/A/F2P rank table均有移除專武28% combat override。
- [x] 54詞六槽產品validator feasible。
- [ ] 專武20能量觸發與28% DEF ignore覆蓋率、M1/M2倍率、官方技能／實戰輪轉驗證。
- [ ] 修正CR bar max與戰鬥目標不同步。

**本角色狀態：M0 scorer與54詞六槽產品validator完成；專武條件覆蓋、M1/M2與真實戰鬥模型未完成。**

**下一位：第18／60位南宮羽（nangongyu）。**
