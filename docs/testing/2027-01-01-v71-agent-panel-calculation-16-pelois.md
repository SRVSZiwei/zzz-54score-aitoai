# v71 全角色面板逐角計算紀錄｜第 16 位：佩洛伊斯（pelois）

## 0. 本輪核對基準

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（本輪未修改）
- `ORDER_KEYS[15] = pelois`，第16／60位。
- 角色：佩洛伊斯；以太・強攻；0+1；拂曉生花4＋河豚電音2。
- 本輪更正舊報告 BLOCKED 判斷：Pelois 不在 AGENTS 字面物件，但在 ATTACK_CONFIGS，會由 makeAttackAgent 動態建立 scorer。
- 本輪新增測試與稽核紀錄；不修改產品HTML、正式公式、玩家資料或v70 FIX8；未merge main、未部署Google Sites、未發布玩家版。

## 1. 可執行 scorer 來源

`ATTACK_CONFIGS` 包含 Pelois：
- ATK 2,776
- 局外 CR 84.2%
- 局外 CD 213.2%
- PEN 27
- 進戰 CR +15%
- 進戰 CD +40%
- `isPen5: true`
- 驅動盤：拂曉生花4＋河豚電音2。
- 設定理由：5號穿透率、4號暴傷、17暴率／24暴傷／5大攻／5小攻／3穿透值。

`ATTACK_CONFIGS.forEach(c => { AGENTS[c.id] = makeAttackAgent(c); })` 動態建立 `AGENTS.pelois`。故舊報告「無 scorer／BLOCKED」撤回；這個角色可直接執行M0 scorer。

## 2. M0公式逐步重算

```text
ATKeff = max(0, ATK) + 1000
CR_eff = clamp((CR + 15) / 100, 0, 1)
CD_eff = max(0, (CD + 40) / 100)
DEFbase = 953 × 0.76          // isPen5=true
DEFeff = max(1, DEFbase - max(0, PEN))
calcP = ATKeff × (1 + CR_eff × CD_eff) × 794 / (DEFeff + 794)
score = max(0, calcP / benchmarkCalcP × 100)
```

benchmark代入：
- ATKeff = 2,776＋1,000 = **3,776**。
- CR_eff = (84.2＋15)/100 = **0.992**（進戰99.2%，未滿百暴）。
- CD_eff = (213.2＋40)/100 = **2.532**。
- DEFbase = 953×0.76 = **724.28**。
- DEFeff = 724.28−27 = **697.28**。
- DEFmult = 794／(697.28＋794) = **0.5324285177833807**。
- direct = 3,776×(1＋0.992×2.532) = **13,260.345344**。
- calcP = **7,060.186016801675**。
- benchmark正規化 **100.0000%**。

本輪從產品 source 抽取 `makeAttackAgent()` 並實際執行 Pelois scorer。

## 3. 99.2%進戰暴率與CR bar mismatch

- benchmark局外CR84.2%，進戰加15%後為**99.2%**。
- 真正滿百暴所需局外CR為**85.0%**。
- 局外CR提高至85.0%後，進戰剛好100%，score升至**100.5768074%**。
- 原始benchmark84.2%仍被正規化為100%，因此100% benchmark不是滿百暴配置。

### PEL-01｜CR bar max與有效目標不一致

- bar的`max`使用cfg.cr＝84.2%。
- 文字目標卻是targetCr＝85.0%。
- 因此84.2%時bar已滿，但備註仍顯示99.2%未滿百暴；85.0%又會超過bar max。
- 這與希格莉德的CR bar問題同型，應統一改成benchmark值與戰鬥目標分開呈現；本輪未改HTML。

## 4. 其他欄位敏感度

| 變動 | source scorer結果 |
|---|---:|
| CR84.2→85.0 | 100.5768074% |
| CD213.2→214.2 | 100.2824807% |
| ATK2776→2777 | 100.0264831% |
| PEN27→28 | 100.0671015% |

- CR進戰封頂100%；超過85%不再提高暴擊率乘區。
- CD沒有上限夾制，只有0地板。
- ATK採0地板，沒有benchmark上限。
- PEN採0地板，敵方有效防禦有1地板。
- 5號PEN Ratio主詞條與河豚2件套是兩種不同來源的穿透率加成，需分開建模。

## 5. 54詞六槽 witness

`AGENT_ROLL_BREAKDOWNS.pelois`：
- 17 CR／24 CD／5 ATK%／5 flat ATK／3 flat PEN＝**54**。

產品 `validateRollBreakdown('pelois','m0')` 實際回傳 **feasible**，witness：

| 槽位 | CR | CD | ATK% | flat ATK | PEN | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1（HP） | 1 | 6 | 1 | 1 | 0 | 9 |
| 2（ATK flat） | 1 | 6 | 1 | 0 | 1 | 9 |
| 3（DEF） | 1 | 6 | 1 | 1 | 0 | 9 |
| 4（CD） | 6 | 0 | 1 | 1 | 1 | 9 |
| 5（PEN%） | 2 | 5 | 1 | 1 | 0 | 9 |
| 6（ATK%） | 6 | 1 | 0 | 1 | 1 | 9 |
| **總計** | **17** | **24** | **5** | **5** | **3** | **54** |

六槽各9次、每槽4種不同副詞條、每類每槽1–6次；2號flat ATK主詞條排除flat ATK、4號CD主詞條排除CD、5號PEN Ratio主詞條排除PEN flat、6號ATK%主詞條排除ATK%。這次不是只有加總54，而是產品validator真的找到witness。

## 6. 新發現：5號PEN%＋河豚2件套沒有完整進入防禦公式

這是本輪最重要的模型缺口。

- Pelois的`discs`明確是拂曉生花4＋河豚電音2。
- `isPen5=true`使`makeAttackAgent()`只設定`DEFbase=953×0.76`，即程式只計入24%防禦穿透率。
- 公開驅動盤資料列出5號PEN Ratio主詞條24%；河豚電音2件套另提供PEN Ratio +8%。因此這個配置理應同時考慮兩者，合計32%（假設兩者按同屬性加成相加）。
- 目前`makeAttackAgent()`沒有依`cfg.discs`加上河豚2件套+8%，也沒有Puffer set bonus參數；`isPen5`只反映0.76。
- 以相同面板、把穿透率由24%改為32%作模型敏感度對照：
  - source 24%：calcP **7,060.1860168**。
  - 32%假設：calcP **7,440.5770884**。
  - 差約 **+5.39%** 的絕對乘區輸出。
- 這不會改變各自正規化後benchmark=100%的事實，但會改變絕對輸出估計、flat PEN邊際價值及跨配置比較。

### PEL-02｜河豚2件套PEN Ratio漏算（高優先級待修）

- 此問題不只Pelois：目前ATTACK_CONFIGS中`isPen5=true`只有Pelois與Sigrid，兩者都使用河豚電音2。
- 因此Sigrid先前的source calcP與PEN敏感度也需重算；舊報告仍保留原始source結果，不能當成已包含河豚+8%。
- 建議未來將5號PEN Ratio與套裝PEN Ratio拆成獨立欄位，依實際加成規則合併；本輪不直接修改產品公式。
- 公開資料參考：
  - 5號PEN Ratio主詞條24%：GachaCalculator Drive Discs表。
  - 河豚電音2件套PEN Ratio +8%：Gachabase 3.4 live set data。

## 7. 影畫與音擎範圍

- `MINDSCAPE_STAT_SHIFTS.pelois`有M1/M2描述，但stat changes為空；現有M0 scorer沒有獨立M1/M2倍率模型。
- `WENGINE_STAT_SHIFTS.pelois`的W0 fallback為CR +12、CD −22；這是下位音擎估算調整，不等於已按每把替代音擎白值／被動完整重算。
- `THEORY_MEASURED_AGENT_IDS`包含Pelois，是程式內狀態旗標；不能單憑旗標宣稱已完成官方資料或Windows實機驗收。
- scorer只納入ATK、CR、CD、PEN及固定進戰加成；雙終結技、日珥資源、失衡窗口、以太抗性／減抗、技能倍率及隊伍循環尚未完整建模。

## 8. 測試與狀態

GitHub Actions Run `53016761582`：
- Node 22。
- 本輪新增測試預期覆蓋Pelois scorer、99.2%／100% CR、單步敏感度、54詞六槽validator及河豚2件套漏算。
- GitHub Actions Run `53017236718`：Node 22，**151 tests／151 PASS／0 FAIL**。Pelois scorer、CR85%滿百暴、54詞六槽validator與PEN套裝缺漏測試均通過。

狀態：
- [x] 更正Pelois BLOCKED誤判，確認ATTACK_CONFIGS動態建立scorer。
- [x] M0 benchmark calcP 7,060.186016801675／100%。
- [x] 99.2%進戰CR、85.0%滿百暴門檻與CR bar mismatch。
- [x] 54詞六槽產品validator feasible。
- [x] 發現5號PEN%＋河豚2件套+8%未進入公式，並確認Sigrid同樣受影響。
- [ ] 修正PEN Ratio與套裝效果模型，須先完成獨立公式核對及回歸測試。
- [ ] 修正CR bar benchmark max／combat target顯示。
- [ ] 官方技能、M1/M2、替代音擎及實戰循環驗證。

**本角色狀態：M0 scorer可執行、54詞六槽產品validator feasible；但PEN Ratio套裝漏算是高優先級公式缺口，故不能宣稱輸出模型已正確驗收。**

**下一位：第17／60位希希芙（cissia）。**
