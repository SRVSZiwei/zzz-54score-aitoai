# v71 全角色面板逐角計算紀錄｜第 15 位：維琳娜（velina）

## 0. 本輪核對基準

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（本輪未修改）
- `ORDER_KEYS[14] = velina`，第15／60位。
- 角色：維琳娜；風・異常；0+1；呼嘯沙龍4＋月光騎士頌2。
- 專武文字：琳琅鎏心，提供+60%能量自動回復。
- 本輪新增測試與稽核紀錄；不修改產品HTML、正式公式、玩家資料或v70 FIX8；未merge main、未部署Google Sites、未發布玩家版。

## 1. 實際 scorer 與公式

維琳娜直接存在 `AGENTS.velina`，不是由 ATTACK_CONFIGS／ANOM_CONFIGS 動態建立。

```text
ATKeff = max(0, ATK) + 1000
APeff = max(100, AP)
ERmult = 0.72 + 0.28 × min(1, max(0, ((ER || 1.2) - 1.2) / 1.68))
DEFmult = 794 / (max(1, 953 - max(0, PEN)) + 794)
calcP = ATKeff × APeff × ERmult × DEFmult
score = max(0, calcP / benchmarkCalcP × 100)
```

Benchmark：
- ATK 2,523 → ATKeff 3,523。
- AP 578 → APeff 578。
- ER 2.88 → ERmult 1.00。
- PEN 54 → enemy DEF 899。
- DEFmult = 794／1693 = **0.4689899586532782**。
- benchmark calcP = **955,001.4388659184**。
- 正規化得分 **100.0000%**。

本輪從產品 source 抽取並執行原始 `AGENTS.velina.variants[0].score()`，不是僅以複製公式代算。

## 2. ER轉換與邊界

| ER | ER multiplier | benchmark相對分數 |
|---:|---:|---:|
| 1.20 | 0.72 | 72.00% |
| 2.04 | 0.86 | 86.00% |
| 2.88 | 1.00 | 100.00% |
| 3.50 | 1.00 | 100.00% |

- ER multiplier 由0.72線性增至1.00，2.88封頂。
- `ER || 1.2` 代表輸入0或缺值會回退至1.2；ER低於1.2時 multiplier 仍是0.72。
- 這是 scorer 內的代理乘數。原始公式沒有獨立計算核心技+35%增傷與+84異常掌控的真實戰鬥效果，也沒有證明兩項效果可簡化為這個單一乘區。
- 因此「2.88吃滿核心」是 source 的模型標籤與門檻；不能將100%解讀成已經由真實異常傷害模型或實戰輪轉驗證。

## 3. AP、ATK與PEN邊界

| 輸入 | 相對benchmark | 結果 |
|---|---:|---|
| AP99 | 17.301038% | AP採100地板，與AP100相同 |
| AP100 | 17.301038% | AP下限 |
| AP578 | 100.000000% | benchmark |
| AP579 | 100.173010% | AP沒有程式上限 |
| ATK2524 | 100.028385% | ATK沒有benchmark上限 |
| PEN55 | 100.059102% | PEN增加降低敵方有效防禦 |
| PEN952 | 212.955975% | 敵方有效防禦到1地板 |
| PEN953 | 212.955975% | PEN乘區已封頂 |

- ATK採0地板，沒有上限。
- AP採100地板，沒有上限。
- PEN採0地板；敵方有效防禦 `max(1,953-PEN)`，PEN952起達1地板。
- 100%只是該benchmark輸入，不是全域最大值。
- 畫面層另有0–105%顯示封頂；score函式本身只對結果做0地板，沒有105%上限。

## 4. 52詞配置：已建立六槽 witness

來源配置：
- 30 AP／11 ATK%／5 flat ATK／6 PEN = **52個計分副詞條roll**。
- 2號ATK flat主詞條排除flat ATK副詞條。
- 4號AP主詞條排除AP副詞條。
- 6號ER主詞條。
- 5號風傷主詞條為本輪配置假設；其餘五類計分副詞條均可在5號槽出現。
- 每槽4種不同副詞條、每種1–6次、每槽9次；6槽總計54次roll。
- 另外2次為不計分HP% filler（分別放在2號與4號）。

類別順序：AP／ATK%／flat ATK／PEN／HP% filler。

| 槽位 | AP | ATK% | flat ATK | PEN | HP% filler | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1（HP） | 6 | 1 | 1 | 1 | 0 | 9 |
| 2（ATK flat） | 6 | 1 | 0 | 1 | 1 | 9 |
| 3（DEF） | 6 | 1 | 1 | 1 | 0 | 9 |
| 4（AP） | 0 | 6 | 1 | 1 | 1 | 9 |
| 5（風傷） | 6 | 1 | 1 | 1 | 0 | 9 |
| 6（ER） | 6 | 1 | 1 | 1 | 0 | 9 |
| **總計** | **30** | **11** | **5** | **6** | **2** | **54** |

因此52詞不是54次總roll；剩餘2次可由兩個HP% filler補足。此 witness 在上述主詞條假設下成立。

### 產品 validator 限制

- 產品共用 `validateRollBreakdown()` 只接受 ATTACK_CONFIGS，並要求總數54及CR／CD／ATK／flat／PEN五類格式。
- 維琳娜是直接 AGENTS 角色，且其分配是52詞AP／ATK%／flat／PEN，故產品 validator 回傳 `missing-data`。
- 這是 validator schema／角色範圍限制，不是六槽不可行；本輪已用獨立條件式 witness 驗證存在性。
- 未修改產品 validator。

## 5. 屬性完整性與尚未證實的效果

直接計分：ATK、AP、ER、PEN。

尚未直接建模：
- 風屬性異常積蓄與異常觸發次數。
- 核心技+35%增傷及+84掌控的分開乘區。
- 異常傷害、紊亂／異放倍率與敵方風抗／減抗。
- 隊伍增益覆蓋、輪轉、異常條累積速度與實際輸出時間。
- AP578是否為含核心／專武固定加成後的遊戲內面板數值，仍須確認，避免固定加成被重複計入。

## 6. 測試結果

GitHub Actions Run `53016424223`：
- Node 22。
- **141 tests／141 PASS／0 FAIL**。
- 新增測試實際抽取並執行 Velina scorer，覆蓋ER／AP／ATK／PEN邊界。
- 新增52詞六槽 witness，確認兩個HP% filler與2／4號主詞條互斥。
- 確認產品 validator 對 Velina 回報 missing-data，與條件式 witness 分開記錄。

## 7. 狀態

- [x] 依 ORDER_KEYS 確認第15／60位。
- [x] 抽取實際 scorer並重算calcP 955,001.4388659184／100%。
- [x] ER 1.20／2.04／2.88／3.50邊界。
- [x] AP地板、AP超基準、ATK敏感度與PEN敵防地板。
- [x] 建立52計分roll＋2 HP% filler的六槽witness。
- [x] 區分產品validator missing-data與實際數學可行性。
- [x] Node 22 CI 141／141 PASS。
- [ ] 官方專武、核心技、套裝條件、固定AP加成及實戰倍率驗證。
- [ ] 以遊戲內面板核實2／4／5／6號主詞條與52詞配置。

**本角色狀態：M0 scorer算術完成；條件式六槽witness完成；官方機制與遊戲內實測未完成。**

**下一位：第16／60位佩洛伊絲（pelois）。**
