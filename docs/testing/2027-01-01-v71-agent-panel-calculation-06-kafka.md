# v71 全角色面板逐角計算紀錄｜第 06 位：卡芙卡（kafka）

## 核對基準

- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（本輪未修改）
- 順序：`ORDER_KEYS[5] = kafka`，第 6／60 位。
- 角色：卡芙卡；電・異常；自由藍調 4 + 月光騎士頌 2；0+1；單一 M0 variant。
- 本輪核對 52 詞分配、六槽互斥、score 邊界，以及歷史 F-187 提示 Bug 是否仍存在。
- 本輪不修改產品 HTML、正式公式、玩家資料或 v70 FIX8。

## 一、欄位與公式

benchmark：ATK 2,999／AP 518／ER 2.16／PEN 54。

```text
atkIn = max(0, ATK) + 1000
apIn = max(100, AP)
erMult = 0.85 + 0.15 × clamp((ER - 1.2) / (2.16 - 1.2), 0, 1)
defMult = 794 / (max(1, 953 - max(0, PEN)) + 794)
calcP = atkIn × apIn × erMult × defMult
```

逐步重算：
- atkIn = 2,999 + 1,000 = 3,999。
- apIn = max(100,518) = 518。
- ER 2.16 → erMult = 1。
- 有效敵防 = max(1,953−54) = 899。
- defMult = 794／(899+794) = **0.4689899586532782**。
- calcP = 3,999 × 518 × 1 × 0.4689899586532782 = **971,504.25753101**。
- 自身 benchmark 正規化 = **100.0000%**；不是遊戲內實際傷害數字。

四個 fields／bars 對照 4／4：ATK、AP、ER、PEN。

## 二、邊界與敏感度

| 變動 | 相對 benchmark |
|---|---:|
| ATK 2,998（−1） | 99.9749937484% |
| ATK 3,000（＋1） | 100.0250062516% |
| AP 517（−1） | 99.8069498069% |
| AP 519（＋1） | 100.1930501931% |
| ER 2.15 | 99.8437500000% |
| ER 1.20 | 85.0000000000% |
| ER 0（score 的 `|| 1.2` fallback） | 85.0000000000% |
| ER 2.17 | 100.0000000000% |
| PEN 53（−1） | 99.9409681228% |
| PEN 55（＋1） | 100.0591016548% |
| PEN 952 | 212.9559748428% |
| PEN 953 | 與 PEN 952 相同（敵防地板為 1） |

### KF-01｜100% benchmark 不是 score() 全域上限

- ATK 只有 0 的下限，沒有 2,999 上限。
- AP 只有 100 的下限，沒有 518 上限。
- PEN 沒有 54 上限；敵方有效防禦降到 1 後才停止增加。
- ER 有 1.2–2.16 的 0.85–1.00 區間，超過 2.16 封頂。
- 因此 100% 是以指定 benchmark 正規化，不是由 score() 本身證明的數學全域最大值。合法配裝可達範圍仍須由詞條 witness、面板來源及遊戲內條件確認。

## 三、52 詞六槽 witness（補上舊報告缺漏）

產品 `AGENT_ROLL_BREAKDOWNS.kafka`：
- 30 AP + 11 ATK% + 5 flat ATK + 6 PEN = **52 個計分詞條**。
- 產品理由指出 2 號小攻主詞條與 4 號精通主詞條互斥；6 號回能 + 月光 2 件套達 2.16 ER。
- 六盤各有 9 次副詞條 roll，共 54 次；計分向量 52，另有 2 次不計分 filler。

### 主詞條假設

- 2 號 ATK flat、4 號 AP、6 號 ER：由產品 reason／benchmark 直接支持。
- 1 號 HP flat、3 號 DEF flat、5 號 Electric DMG：按常規槽位假設；仍未取得本角色官方／遊戲內配裝證據。
- 額外 filler 選 CR，因 scorer 不使用 CR；這兩條不納入 52 計分向量。

類別順序：AP／ATK%／flat ATK／PEN／CR filler。

| 槽位 | AP | ATK% | flat ATK | PEN | CR filler | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 6 | 1 | 1 | 1 | 0 | 9 |
| 2（ATK flat 主詞條） | 6 | 1 | 0 | 1 | 1 | 9 |
| 3 | 6 | 1 | 1 | 1 | 0 | 9 |
| 4（AP 主詞條） | 0 | 6 | 1 | 1 | 1 | 9 |
| 5 | 6 | 1 | 1 | 1 | 0 | 9 |
| 6（ER 主詞條） | 6 | 1 | 1 | 1 | 0 | 9 |
| **總計** | **30** | **11** | **5** | **6** | **2** | **54** |

逐項確認：
- 六槽各 9 次 roll。
- 每槽 4 種不同副詞條。
- 每種副詞條每槽 1–6 次。
- 2 號沒有 flat ATK；4 號沒有 AP。
- 5 個 AP 可出現槽位各 6 次 AP，合計 30；4 號 AP 主詞條不會再有 AP 副詞條。
- 52 個計分 roll + 2 個 CR filler = 54 個總 roll。

**判定：**在上述主詞條假設下，已建立 52 計分詞＋2 filler 的六槽存在性 witness。這補足「只有算術加總」的舊缺口；但不是遊戲內裝備實測，也不是官方推薦核准。

## 四、歷史 F-187 回能提示 Bug 複查

2026-12-18 的 F-187 曾指出：舊 notes 只檢查 AP，卻在 AP 達標時宣稱 ER 2.16 也達標，沒有獨立檢查回能。

本分支目前 source 已分開判斷：
- AP：`if (v.ap < 518) ... else ...`
- ER：`if ((v.er || 0) < 2.16) ... else ...`

**判定：F-187 原先指出的 notes 漏檢在目前分支已修正。** score 公式仍以 ER 2.16 為滿值；notes 也會獨立檢查 ER，不再只靠 AP 分支宣稱兩者都達標。這是靜態程式確認，尚非瀏覽器／遊戲內測試。

## 五、產品六槽 validator 狀態

- `AGENT_ROLL_BREAKDOWNS` 有 Kafka 52 詞向量。
- `ATTACK_CONFIGS` 是 14 組強攻設定，沒有 Kafka（異常角色）。
- `validateRollBreakdown()` 會先回傳 `missing-data`，不會呼叫強攻六槽 solver。
- 本報告的 witness 是獨立條件式數學見證，不代表產品 validator 已驗收。

## 六、Node 22 測試與驗收

- 新增測試：Kafka 52 詞來源、54 roll／2 filler 六槽 witness、validator missing-data、F-187 notes 已分開檢查 AP／ER。
- GitHub Actions Run `53002937713`：Node 22，106 tests／106 PASS／0 FAIL；新增的 52 詞 witness、F-187 複查及 validator 測試全數通過。
- [x] 依 ORDER_KEYS 確認第 6／60 位。
- [x] 重算 benchmark 與 ATK／AP／ER／PEN 邊界。
- [x] 建立 52 計分詞＋2 filler 的六槽 witness。
- [x] 複查 F-187：目前分支 notes 已獨立檢查 AP 與 ER。
- [x] 確認產品 validator 對 Kafka 回傳 missing-data。
- [ ] 官方 1／3／5 號主詞條、音碟、專武與遊戲內面板／循環驗證。

**本角色狀態：公式與邊界核算完成；52詞六槽條件式 witness 完成；F-187 靜態複查已修正；產品六槽 validator 不支援異常角色；官方來源及實機驗收未完成。**

## 七、全角色順序

- 逐項核算完成：6／60（挽晝、蕾米埃爾、葉瞬光、儀玄、星見雅、卡芙卡）。
- 下一位：第 7／60 位知更鳥（robin）。
- 未處理：54 名。
