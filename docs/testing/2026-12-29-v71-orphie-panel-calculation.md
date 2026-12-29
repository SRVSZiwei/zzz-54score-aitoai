# 奧菲（Orphie）面板計分稽核｜第27／60位

## 來源核對
- 唯一產品來源：`shared/app/ZZZ54Score_v70_Source.html`，本輪起始 Blob SHA `fee87eefb11000047270217a7cbd5a516a70252a`。
- `ORDER_KEYS[26]` = `orphie`。
- 原始碼可找到 `AGENT_FIELD_REASONS.orphie`，列出ATK、CR、CD、ER、PEN理由；亦有M1/M2文字，提及追擊強化、全隊攻拐覆蓋、後台噴火倍率，以及3.74回能門檻。
- `AGENT_ROLL_BREAKDOWNS.orphie` 有54詞摘要：10暴率＋24暴傷＋12大攻＋5小攻＋3穿透值＝54。
- 但 `AGENTS` 沒有奧菲可執行角色項目：沒有正式 `fields`、`benchmarkText` 或 `score()`。因此無法知道每個屬性如何映射分數，也無法重算基準分。

## 屬性覆蓋
- 僅能確認欄位理由文字涉及ATK、CR、CD、ER、PEN；不能據此推定權重、封頂、基準或總分。
- HP、DEF、衝擊力、異常掌控／精通、火傷、敵方火抗／減傷、技能倍率、追擊觸發條件、隊伍攻拐實際覆蓋等，均無可執行公式可供計分。
- 3.74 ER是文字描述的門檻，不代表已驗證實際音擎／套裝／6號配置能穩定達標。

## 結論
- 54詞摘要加總：PASS（只代表摘要加總）。
- 可執行計分公式：BLOCKED。
- 不從M1/M2敘述、欄位理由或其他火強攻角色反推奧菲公式。
- 六槽合法配置、正式面板基準、技能倍率、音擎／套裝條件與實機測試均未驗證。
- 待補：正式AGENTS角色設定（fields、benchmarkText、score）、可追溯公式來源與六槽逐盤 witness。
- 本報告不修改產品 HTML、正式公式或玩家資料。
