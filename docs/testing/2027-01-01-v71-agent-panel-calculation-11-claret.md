# v71 全角色面板逐角計算紀錄｜第 11 位：克拉蕾（claret）

## 核對基準

- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（本輪未修改）
- 順序：`ORDER_KEYS[10] = claret`，第 11／60 位。
- 角色：克拉蕾；電・鋒御；0+1；荊棘玫瑰4＋啄木鳥電音。
- Benchmark：DEF2,980／局外CR130.5%（已含0.35 CD→CR轉化）／CD78.8%／PEN27。
- 本輪補做六槽可行性，發現 5 號主詞條會直接決定54詞向量能否成立，以及 5 號穿透率未進入 scorer 的模型缺口。
- 本輪不修改產品 HTML、正式公式、玩家資料或 v70 FIX8。

## 一、欄位與 scorer

fields／bars 4／4：DEF、CR、CD、PEN。

```text
effDEF = max(0, DEF) × 1.15
crBase = CR + 71
p1 = clamp(crBase / 100, 0, 1)
p2 = clamp((crBase - 100) / 100, 0, 1)
sharpCritMult = (1 + 1.5×p1) × (1 + 1.5×p2)
defMult = 794 / (max(1, 953 - max(0, PEN)) + 794)
calcP = effDEF × sharpCritMult × defMult
score% = max(0, calcP(input) / calcP(benchmark) × 100)
```

benchmark 重算：
- effDEF = 2,980×1.15 = **3,427**。
- crBase = 130.5+71 = **201.5**。
- p1=p2=1；sharpCritMult = 2.5×2.5 = **6.25**。
- 有效敵防 = 953−27 = **926**。
- defMult = 794／(926+794) = **0.46162790697674416**。
- calcP = 3,427×6.25×0.46162790697674416 = **9,887.492732558138**。
- benchmark 正規化 = **100.0000%**。

## 二、二次銳暴門檻與敏感度

- 進戰暴率 = 局外 CR +71%。
- 第一層暴擊在局外 CR29% 已封頂。
- 第二層「二次銳暴」在局外 CR129% 封頂（進戰200%）。
- benchmark CR130.5% 比有效門檻高1.5個百分點；CR129%與130.5%得分相同。
- CR128%相對 benchmark約99.4%。
- DEF+1約100.033557%；PEN+1約100.058173%；PEN0約98.454493%。
- CD不直接進 score，因輸入CR已包含0.35×CD轉暴率；只改CD而不更新CR，分數不變。

### CL-01｜理論欄位極限與有效封頂不同

- fields maxVal／benchmarkText CR130.5%，bars warnOver129%。
- score()第二層銳暴在129%已封頂，超出的1.5%沒有分數收益。
- 129%時相對 bar maxVal 130.5%約98.85%；bar未滿但score已滿。
- 應分開顯示理論面板極限與有效二次銳暴封頂，不要求玩家降低暴率。

## 三、54 詞向量與六槽可行性

產品 `AGENT_ROLL_BREAKDOWNS.claret`：
- 25 DEF%／5 flat DEF／15 CR／6 CD／3 PEN = **54**。
- 產品 reason 指定6號暴傷；4號以暴率為主；若無減防隊友，5號可考慮穿透率。
- 3號固定DEF flat主詞條會排除flat DEF副詞條；4號CR主詞條會排除CR副詞條；6號CD主詞條會排除CD副詞條。

### 假設 A：5 號 DEF% 主詞條

若主詞條採 3 DEF flat、4 CR、5 DEF%、6 CD：
- 3號排除 flat DEF。
- 4號排除 CR。
- 5號排除 DEF%。
- 6號排除 CD。
- 這四個槽位各只有四種目標副詞條可用；要填滿四條副詞條，每槽都必須出現 PEN。
- 因此至少需要4個 PEN roll，但產品向量只有3個 PEN roll。

**結論：在此主詞條模板下，25／5／15／6／3 的54詞向量無解。** 這不是 solver 沒找到，而是四個槽位的必要條件與 PEN總數3直接矛盾。

### 假設 B：5 號 PEN% 主詞條

PEN% 主詞條與 flat PEN 副詞條是不同屬性，不會排除 flat PEN。依 1 HP flat、2 ATK flat、3 DEF flat、4 CR、5 PEN%、6 CD 的條件式模板，可建立 witness：

類別順序：DEF%／flat DEF／CR／CD／flat PEN。

| 槽位 | DEF% | flat DEF | CR | CD | flat PEN | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 1 | 1 | 5 | 2 | 0 | 9 |
| 2 | 1 | 1 | 6 | 1 | 0 | 9 |
| 3（DEF flat） | 5 | 0 | 2 | 1 | 1 | 9 |
| 4（CR） | 6 | 1 | 0 | 1 | 1 | 9 |
| 5（PEN%） | 6 | 1 | 1 | 1 | 0 | 9 |
| 6（CD） | 6 | 1 | 1 | 0 | 1 | 9 |
| **總計** | **25** | **5** | **15** | **6** | **3** | **54** |

此 witness 每槽9次、4種不同副詞條、單類每槽1–6次；主副詞條互斥符合假設。

### CL-02｜5 號 PEN% 主詞條沒有進入 scorer

- Claret 的 score() 只有 `pen` 數值欄位，公式以 `953 - PEN` 計算有效敵防。
- 沒有 `penRatio`／`isPen5` 欄位，也沒有把5號PEN%主詞條轉成敵防乘數。
- 因此若正式配裝採5號PEN%，上述六槽 witness 雖可成立，score()卻沒有計入這個主詞條效果。
- 若正式配裝採5號DEF%，目前54詞向量又無六槽 witness。
- **需要負責人核定：**正式5號主詞條到底是DEF%還是PEN%；若是PEN%，需另決定 scorer 如何表示穿透率。未核定前，不宣稱54詞向量已被正式配裝驗收。

## 四、CD欄位與0.35轉化

- UI仍顯示CD78.8%，但 score()不直接讀取CD。
- 產品 reason 明確說「局外暴傷僅0.35轉暴率」；CR欄位應已含轉化。
- 若只調整CD、不同步重算CR，score不變；這是設計上預期，但UI應清楚標示，避免玩家以為CD欄位會獨立加分。

## 五、產品六槽 validator

- `AGENT_ROLL_BREAKDOWNS` 有 Claret 54詞向量。
- Claret 是鋒御，不在14組 `ATTACK_CONFIGS` 中。
- `validateRollBreakdown()` 因此回傳 `missing-data`，不會使用強攻六槽 solver。
- 本輪獨立的條件式 witness 不代表產品 validator 已驗收。

## 六、Node 22 測試與驗收

- 新增測試：54詞來源、5號DEF%無解必要條件、5號PEN%條件式witness、二次銳暴129%門檻、CD不直接計分、validator missing-data。
- GitHub Actions Run `53004624537`：Node 22，126 tests／126 PASS／0 FAIL；新增的54詞條件式witness、5號DEF%無解證明、CR轉化與validator測試全數通過。
- [x] 依 ORDER_KEYS 確認第11／60位。
- [x] 重算DEF／CR／CD／PEN基準。
- [x] 實算二次銳暴門檻129%及CR超額1.5%。
- [x] 建立5號PEN%條件式六槽witness。
- [x] 證明5號DEF%模板下54詞向量因PEN至少需4詞但只有3詞而無解。
- [x] 確認CD欄位只透過0.35轉化進CR，不直接進score。
- [x] 確認產品validator對Claret回傳missing-data。
- [ ] 負責人核定5號DEF%／PEN%正式選擇與穿透率是否加入score。
- [ ] 官方主詞條、技能、隊伍減防與遊戲內面板驗證。

**本角色狀態：公式與二次銳暴門檻完成；54詞在5號PEN%假設下有witness、在5號DEF%假設下無解；5號PEN%未被score建模，是待核定缺口；產品validator不支援鋒御角色。**

## 七、全角色順序

- 逐項核算完成：11／60（挽晝、蕾米埃爾、葉瞬光、儀玄、星見雅、卡芙卡、知更鳥、賽維里安、菲歐妮、洛克茜、克拉蕾）。
- 下一位：第 12／60 位伊德海莉（yidhari）。
- 未處理：49 名。
