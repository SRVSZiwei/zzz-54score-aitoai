# v71 全角色面板逐角計算紀錄｜第 28 位：席德（Seed）

## 0. 本輪核對基準

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（未修改）
- `ORDER_KEYS[27] = seed`，第28／60位。
- Seed在`ATTACK_CONFIGS`，由共用`makeAttackAgent()`動態建立scorer；不是沒有計分器。
- 本輪抽取並執行實際共用強攻scorer，新增暴率門檻、W0及六槽測試。
- 不修改產品HTML、正式公式、玩家資料或v70 FIX8；未merge main、未部署Sites、未發布玩家版。

## 1. M0基準面板與公式

角色設定：
- ATK 2,786
- 局外CR 84.2%，進戰加成+15%
- 局外CD 229.2%，進戰加成+40%
- PEN 27
- 0+1（拂曉4＋折枝2）

實際共用強攻公式：
```text
ATK_in = max(0, ATK) + 1000
CR_in = clamp((CR + 15) / 100, 0, 1)
CD_in = max(0, (CD + 40) / 100)
DEF_base = 953
DEF_eff = max(1, DEF_base - PEN)
DEF倍率 = 794 / (DEF_eff + 794)
calcP = ATK_in × (1 + CR_in × CD_in) × DEF倍率
score = calcP / benchmarkCalcP × 100
```

代入基準：
- ATK_in＝2786＋1000＝**3,786**。
- CR_in＝84.2＋15＝**99.2%**。
- CD_in＝229.2＋40＝**269.2%＝2.692**。
- DEF_eff＝953−27＝**926**。
- DEF倍率＝794／(926＋794)＝**0.461627906977**。
- calcP＝3786×(1＋0.992×2.692)×0.461627906977＝**6,414.955292**。
- benchmark score＝**100.0000%**。

## 2. 暴率目標錯位：84.2 benchmark與85.0有效目標

- 進戰加成+15%，所以局外滿百暴目標為**85.0%**。
- benchmark局外CR只有84.2%，進戰99.2%，少0.8%。
- score在84.2%仍定義為100%，因為分母就是這個benchmark。
- 局外CR到85.0%時，進戰暴率滿100%，實際score為**100.5867378%**。
- 目前CR bar maxVal仍採84.2%，但提示文字已要求至少85.0%。因此bar顯示滿格不代表達到進戰滿百暴，這是實際UI基準不一致。
- CR超過85%不再增加暴擊乘區；score可到100.5867%，因benchmark本身未達有效暴率上限。

這不代表應直接把benchmark面板改成85%；正式設定需先確認54詞配置與專武面板，不能只為了讓bar滿格而改數字。

## 3. W0 fallback有保留專武進戰暴率的風險

source：
- `W0_RANK_SHIFTS.seed`：局外CR +12、CD −22。
- 原角色config的`crIn:15`仍在。
- W0 fallback沒有提供`combatChanges`移除專武進戰+15%。

實際結構測試確認：套用W0欄位差值後，scorer的`combatAudit.crIn`仍為+15%。但角色reason把這+15%描述為專武被動。

因此：
- W0目前會把局外CR加12，卻仍保留原專武+15%進戰暴率。
- 若+15%確實只來自專武，W0分支會錯誤保留暴率增益。
- 目前W0 fallback也沒有完整重建替代音擎的攻擊白值、暴傷與被動。
- 這是**高優先待修正模型缺口**，不是已驗證的W0分數。未自行推定替代音擎應加多少CR或其他buff。

## 4. 54詞六槽witness（條件式）

source摘要：17暴率／24暴傷／5大攻／5小攻／3穿透值＝54。

以2號ATK主詞條、4號CD主詞條為假設，六槽witness如下。欄位順序：CR／CD／ATK%／flat ATK／PEN。

| 槽位 | CR | CD | ATK% | flat ATK | PEN | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 1 | 6 | 1 | 1 | 0 | 9 |
| 2（ATK主詞條） | 1 | 6 | 1 | 0 | 1 | 9 |
| 3 | 1 | 6 | 1 | 1 | 0 | 9 |
| 4（CD主詞條） | 6 | 0 | 1 | 1 | 1 | 9 |
| 5 | 2 | 5 | 1 | 1 | 0 | 9 |
| 6 | 6 | 1 | 0 | 1 | 1 | 9 |
| **總計** | **17** | **24** | **5** | **5** | **3** | **54** |

- 六槽各9次、每槽恰好4種不同副詞條。
- 2號ATK主詞條不含flat ATK副詞條。
- 4號CD主詞條不含CD副詞條。
- 此為條件式數學witness；仍需確認實際2／4號主詞條及各詞條roll檔位。

## 5. M1/M2與完整戰鬥模型

- source M1/M2文字描述加快鋼能資源回復與雙強攻協同傷害，維持84.2%暴率基準；但`changes: {}`，score沒有M1/M2直接數值。
- 目前score只計ATK、CR、CD、PEN及固定進戰CR/CD加成。
- 未計Seed與Orphie／Trigger雙強攻連動、追擊觸發率、鋼能循環、敵方電抗、技能倍率與失衡窗口。
- 84.2%局外暴率基準是否為54詞真實極限，尚需逐盤實裝與官方技能條件核對。

## 6. 測試與狀態

GitHub Actions Run `53093982497`：
- Node22。
- **200 tests／200 PASS／0 FAIL**。
- 新增測試：Seed共用scorer、84.2／85.0暴率目標錯位、W0仍保留+15%進戰暴率、54詞六槽witness。

狀態：
- [x] 第28／60位與動態scorer來源確認。
- [x] M0公式逐項代入與calcP重算。
- [x] 84.2 benchmark／85.0有效CR目標差異定位。
- [x] W0仍保留+15%進戰CR的結構缺口定位。
- [x] 建立54詞條件式六槽witness。
- [x] Node22 CI 200／200 PASS。
- [ ] 核實+15%是否全數來自專武並修正W0 combatChanges。
- [ ] 核實54詞2／4號主詞條、M1/M2與雙強攻實戰循環。

**本角色狀態：M0 scorer算術與條件式六槽witness完成；W0進戰暴率仍沿用專武加成，需修正後才能視為W0驗收完成。**

**下一位：第29／60位愛麗絲（Alice）。**
