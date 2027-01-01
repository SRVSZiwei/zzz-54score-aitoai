# 席德（Seed）第28位面板核算

- 日期：2026-12-29
- 來源：唯一產品主程式 `shared/app/ZZZ54Score_v70_Source.html`，Blob SHA `fee87eefb11000047270217a7cbd5a516a70252a`
- 順序：`ORDER_KEYS[27]` = `seed`，第28／60位。

## 結果：BLOCKED（缺少正式 scorer）

原始碼可找到角色總評、M1/M2 描述、音擎推薦及詞條摘要，但在 `AGENTS` 中沒有 `seed` 可執行角色設定，沒有 `fields`、`benchmarkText` 或 `score()`。不能以總評、推薦詞條或別人的強攻公式代替。

- 詞條摘要：54詞（17暴率、24暴傷、5大攻、5小攻、3穿透值），加總正確。
- 54詞只證明摘要總數，不證明六槽主副詞條互斥及每槽強化次數合法。
- 已知欄位：角色定位為電系強攻；M1/M2 描述鋼能回復與雙強攻協同；專武推薦「犧牲潔凈」；但沒有可計算的面板基準。

## 缺項
1. 正式面板輸入欄位及各項權重／封頂。
2. 進戰暴率、暴傷、電傷、追擊／協同倍率及其觸發條件。
3. 專武與替代音擎的白值、被動條件、持續時間。
4. 六槽合法配置 witness、遊戲內面板及隊伍輪轉證據。

## 屬性完整性
HP、ATK、DEF、CR、CD、PEN、PEN%、AP、AM、ER、IMP、電傷、敵方抗性／防禦、失衡增傷、技能倍率、追加攻擊、音擎／驅動盤／影畫及隊伍增益：因無 scorer，全部不能判定為直接計分或僅實戰價值。不得臆造分數。

不修改產品公式；列為 BLOCKED，待正式 scorer 決策補齊。


## 2027-01-01｜動態scorer與暴率／W0勘誤

舊測試只檢查AGENTS字面物件，漏掉ATTACK_CONFIGS動態建立流程；Seed實際上透過makeAttackAgent建立共用強攻scorer。

- ORDER_KEYS[27]=seed，第28／60位。
- M0：ATK2786、CR84.2+15、CD229.2+40、PEN27；calcP6414.955292，benchmark100%。
- 進戰CR有效目標85.0%，benchmark只有84.2%；84.2仍得100%，85.0已滿百暴並得100.586738%，bar max與有效目標不一致。
- W0 fallback只改CR+12／CD−22，scorer仍保留原config crIn+15；若+15來自專武，W0會錯誤保留專武進戰暴率。
- 17CR／24CD／5ATK%／5flat ATK／3PEN在2號ATK、4號CD假設下有六槽witness。
- Node22 Run 53093982497：200／200 PASS／0 FAIL。
- 詳細報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-28-seed.md`。
