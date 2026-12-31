# v71 全角色面板逐角計算紀錄｜第 24 位：琉音（dialyn）

## 0. 本輪核對基準

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（未修改）
- `ORDER_KEYS[23] = dialyn`，第24／60位。
- 角色：琉音；物理・擊破；0+1；山大王4＋啄木鳥電音2。
- 本輪抽取並執行 `AGENTS.dialyn` 實際scorer；同時檢查roll摘要衝突並建立條件式六槽witness。
- 不修改產品HTML、正式公式、玩家資料或v70 FIX8；未merge main、未部署Sites、未發布玩家版。

## 1. 實際score公式

```text
score = 100 × [
  0.50 × min(1.00, CR / 100)
+ 0.15 × min(1.05, ATK / 2422)
+ 0.15 × min(1.05, CD / 135)
+ 0.20 × min(1.05, ER / 1.92)
]
```

Benchmark：
- 局外CR100.0%
- ATK2,422
- CD135.0%
- ER1.92

各項基準貢獻：50＋15＋15＋20＝**100分**。本輪直接執行產品source的score函式。

## 2. 欄位上限與公式最大值

| 欄位 | benchmark | 軟上限 | 權重 | 最大貢獻 |
|---|---:|---:|---:|---:|
| CR | 100% | 100% | 50% | 50.00 |
| ATK | 2,422 | 105%＝2,543.1 | 15% | 15.75 |
| CD | 135% | 105%＝141.75% | 15% | 15.75 |
| ER | 1.92 | 105%＝2.016 | 20% | 21.00 |
| **總計** |  |  |  | **102.50** |

實算：
- CR99%時score99.5%。
- ATK2,543.1、其餘基準時100.75%。
- CD141.75%、其餘基準時100.75%。
- ER2.016、其餘基準時101.0%。
- CR100且ATK／CD／ER同時達105%時score **102.5%**。

因此100%是benchmark，不是公式全域最大值；CR不允許超過100%加分，其他三欄最多105%。

## 3. W0音擎分支

`W0_RANK_SHIFTS.dialyn`：
- S Rank「索魂影瞳」：+24% CR替代，source欄位差值為0，仍可維持局外100%暴率。
- A／F2P「人為刀俎」：CR−12、CD＋15、ER＋0.60；source訊息要求改啄木鳥2並靠副詞條補暴率。
- A／F2P欄位參考：CR88、CD150、ER2.52、ATK2422。
- 代入目前score為**95.75%**；若另補CR至100%，則為**101.75%**（CD與ER已超過105%軟上限）。

W0 fallback的通用差值與rank table有分支差異；以S/A/F2P表為準，不能把generic fallback單獨當成全部W0結果。

## 4. Roll摘要衝突：9大攻／4小攻 vs 10大攻／3小攻

目前source有三個不同位置：

| 來源 | ATK%大攻 | flat ATK小攻 |
|---|---:|---:|
| `AGENTS.dialyn.sub`文字 | 9 | 4 |
| `AGENT_ROLL_BREAKDOWNS.dialyn` | 10 | 3 |
| `AGENT_FIELD_REASONS.dialyn.atk` | 10 | 3 |

兩種都合計54：
- 共通：22 CR／16 CD／3 PEN。
- 分歧：9 ATK%＋4 flat ATK，或10 ATK%＋3 flat ATK。

**不擅自覆寫其中一個正式來源。**

## 5. 六槽witness與條件式判定

依角色reason可確認6號ER；本輪以常見配置假設2號ATK flat、4號CD、6號ER主詞條，檢查兩種roll向量：

### 5.1 9大攻／4小攻：有合法witness

| 槽位 | CR | CD | ATK% | flat ATK | PEN | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 1 | 3 | 4 | 1 | 0 | 9 |
| 2（ATK flat） | 1 | 6 | 1 | 0 | 1 | 9 |
| 3 | 2 | 5 | 1 | 1 | 0 | 9 |
| 4（CD） | 6 | 0 | 1 | 1 | 1 | 9 |
| 5 | 6 | 1 | 1 | 1 | 0 | 9 |
| 6（ER） | 6 | 1 | 1 | 0 | 1 | 9 |
| **總計** | **22** | **16** | **9** | **4** | **3** | **54** |

- 六槽各9次、每槽4種不同副詞條。
- 2號flat ATK主詞條不含flat ATK副詞條。
- 4號CD主詞條不含CD副詞條。
- 6號ER主詞條不影響上述五種副詞條。
- 這組向量在上述主詞條假設下可行。

### 5.2 10大攻／3小攻：4號CD假設下無witness

- 在相同的2號ATK flat、4號CD、6號ER限制下，窮舉六槽每槽4種不同副詞條、每類每槽1–6次、每槽合計9次，找不到`22 CR／16 CD／10 ATK%／3 flat ATK／3 PEN`的解。
- 若4號主詞條不是CD，10／3向量可能出現不同可行性；因此仍需核對4號正式主詞條。
- 目前證據較支持9／4文字版與4號CD假設相容，但**不據此自行更改AGENT_ROLL_BREAKDOWNS或AGENT_FIELD_REASONS**。

## 6. 產品validator範圍

- `validateRollBreakdown()`只支援ATTACK_CONFIGS。
- Dialyn直接使用makeSupportDefenseAgent，產品validator回傳`missing-data`。
- 本輪witness是獨立條件式窮舉結果，不代表產品UI已支援擊破角色六槽驗證。

## 7. M1/M2與完整實戰模型

- `MINDSCAPE_STAT_SHIFTS.dialyn`有M1/M2資源回復與全隊增傷描述，但`changes: {}`，目前score沒有M1/M2數值。
- score只計CR、ATK、CD、ER；沒有直接模擬210衝擊轉化、失衡倍率、專武／套裝被動、敵方防禦／抗性、技能倍率與實際能量循環。
- 「100%暴率轉210衝擊」是source的機制描述；本輪只驗證面板score，未驗證實戰衝擊值。

## 8. 測試與狀態

GitHub Actions Run `53019560281`：
- Node22。
- **183 tests／183 PASS／0 FAIL**。
- 新增測試包含score基準與102.5%最大值、W0 S/A/F2P差值、9／4 witness、10／3在4號CD假設下無解，以及產品validator範圍。

狀態：
- [x] 第24／60位與實際scorer來源確認。
- [x] M0 score公式及各欄105%軟上限重算。
- [x] W0 S/A/F2P差值核對。
- [x] 記錄9／4與10／3三處來源衝突。
- [x] 在2號flat ATK、4號CD、6號ER假設下，9／4向量有witness。
- [x] 同假設下10／3向量窮舉無解。
- [x] Node22 CI 183／183 PASS。
- [ ] 核定4號主詞條，正式決定9／4或10／3向量；核實6號ER及W0替代武器面板。
- [ ] M1/M2、衝擊轉化與實戰輪轉驗證。
- [ ] 擴充擊破角色六槽validator。

**本角色狀態：M0 scorer算術完成；roll分配衝突已定位，9／4向量在條件式主詞條下可行，10／3在4號CD假設下無解；正式roll資料尚未核定。**

**下一位：第25／60位伊德海莉（yidhari）。**
