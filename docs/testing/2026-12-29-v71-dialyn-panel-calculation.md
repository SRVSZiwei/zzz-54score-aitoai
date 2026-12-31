# 琉音（Dialyn）面板計分核算｜第24／60位

## 來源與基準
- 唯一產品來源：`shared/app/ZZZ54Score_v70_Source.html`，本輪起始 Blob SHA `fee87eefb11000047270217a7cbd5a516a70252a`。
- `ORDER_KEYS[23]` = `dialyn`；AGENTS 名稱「琉音」，物理・擊破，0+1，山大王4＋啄木鳥2。
- Benchmark：局外暴率100.0%、攻擊2422、暴傷135.0%、回能1.92。
- 公式（依實際 scorer）：
  `score=100×[0.50×min(1,CR/100)+0.15×min(1.05,ATK/2422)+0.15×min(1.05,CD/135)+0.20×min(1.05,ER/1.92)]`
- 基準代入：50+15+15+20＝100.000%。
- ATK、CD、ER三項同時達105%分項上限、CR維持100%時：50+15.75+15.75+21＝**102.500%**。
- CR99%且其餘基準不變：99.500%；CR超過100%不再增加分數。ATK、CD、ER超過各自105%也不再增加。

## 屬性逐項分類
- 直接計分：CR、ATK、CD、ER。
- 未直接計分：HP、DEF、穿透值／穿透率、異常掌控／精通、衝擊力、屬性傷害、敵方抗性／減傷、技能倍率、連攜／終結技倍率、音擎與隊伍增益覆蓋。衝擊轉化的實戰收益並未獨立算入，僅以局外CR達100%作為代理指標。
- 核心技轉化描述指出局外100%暴率封頂；這是面板代理值，不等於已驗證實戰失衡傷害。

## 詞條摘要矛盾（待核定）
- `AGENTS.dialyn.sub`：22暴率、16暴傷、9大攻、4小攻、3穿透值（54）。
- `AGENT_ROLL_BREAKDOWNS.dialyn`：22暴率、16暴傷、10大攻、3小攻、3穿透值（54）。
- `AGENT_FIELD_REASONS.dialyn` 的攻擊理由亦寫10大攻＋3小攻，與 breakdown 相同，但不能因此擅自改寫 AGENTS.sub。
- 兩種都加總54；目前沒有六槽主副詞條 witness，無法判定哪組能在既定主詞條／副詞條限制下成立。保留衝突，不改產品資料。

## 結論
- 公式與基準算術：PASS。
- 105%超額分數：PASS，102.5%。
- 54詞摘要總數：PASS；大攻／小攻分配：BLOCKED（來源衝突）。
- 六槽合法配置、官方技能實際轉化、音擎／套裝觸發、隊伍覆蓋與遊戲內面板：未驗證。
- 本報告不修改產品 HTML、正式公式或玩家資料。


## 2027-01-01｜第24位roll衝突與六槽witness重核

- 實際執行makeSupportDefenseAgent scorer：CR100／ATK2422／CD135／ER1.92＝100%；三個非CR欄位105%時公式最高102.5%。
- W0 S rank替代「索魂影瞳」不變；A/F2P「人為刀俎」CR−12、CD+15、ER+0.60，benchmark面板score95.75%。
- source衝突：AGENTS.sub為9大攻／4小攻；AGENT_ROLL_BREAKDOWNS與AGENT_FIELD_REASONS為10大攻／3小攻。
- 在2號ATK flat、4號CD、6號ER主詞條假設下，9／4向量有54詞六槽witness；10／3向量窮舉無解。
- 尚未核定4號主詞條，不改正式roll資料。
- Node22 Run 53019560281：183／183 PASS／0 FAIL。
- 詳見`docs/testing/2027-01-01-v71-agent-panel-calculation-24-dialyn.md`。
