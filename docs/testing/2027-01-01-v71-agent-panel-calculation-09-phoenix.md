# v71 全角色面板逐角計算紀錄｜第 09 位：菲歐妮（phoenix）

## 核對基準

- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（本輪未修改）
- 順序：`ORDER_KEYS[8] = phoenix`，第 9／60 位。
- 角色：菲歐妮；火・異常；0+1；自由藍調4＋法厄同之歌2。
- Benchmark：ATK 2,523／AP 518／AM 255／PEN 54。
- 本輪完成 scorer 重算、52詞六槽 witness 與異常掌控 proxy 檢查；未修改產品 HTML、正式公式、玩家資料或 v70 FIX8。

## 一、欄位與公式

四個 fields／bars：ATK、AP、AM、PEN，4／4。

產品 `makeAnomalyAgent()` 對 Phoenix 的公式：

```text
atkIn = max(0, ATK) + 1000
apIn = max(100, AP)
defMult = 794 / (max(1, 953 - max(0, PEN)) + 794)
amRatio = clamp(AM / 255, 0.65, 1)
amMult = amRatio
calcP = atkIn × apIn × defMult × amMult
```

基準代入：
- atkIn = 2,523 + 1,000 = **3,523**。
- apIn = max(100,518) = **518**。
- defEff = max(1,953−54) = **899**。
- defMult = 794／(899+794) = **0.4689899586532782**。
- AM255 → amRatio = **1.000000**。
- calcP = 3,523 × 518 × 0.4689899586532782 × 1 = **855,866.3414057886**。
- benchmark 正規化 = **100.0000%**。

## 二、邊界與敏感度

| 變動 | 相對 benchmark |
|---|---:|
| ATK 2,524（＋1） | 100.0283848992% |
| AP 519（＋1） | 100.1930501931% |
| PEN 55（＋1） | 100.0591016548% |
| PEN 952 | 212.9559748428% |
| PEN 953 | 與 PEN 952 相同（敵防地板為1） |
| AM 255 | 100.0000% |
| AM 229.5 | 90.0000%（產品 proxy） |
| AM 155 | 65.0000%（產品 proxy 下限） |
| AP 100 | AP floor，為 benchmark 的 19.305%（其餘欄位不變） |
| AP 0 | 與 AP100 相同 |

- ATK、AP、PEN 沒有 benchmark 上限；PEN 只在敵防地板1停止。
- AP 低於100會被夾到100；AM 會被夾在65%至100%之間。
- 100% 是指定 benchmark 正規化，不是 score() 數學全域最大值。

## 三、異常掌控 proxy 與實際暴擊期望差異

目前產品把 `AM/255`（夾在0.65至1）直接當成整個 AM 乘數：
- AM155 → 0.65。
- AM229.5 → 0.90。
- AM255 → 1.00。

現有回歸測試另以「異常暴擊率 = 30% + 0.7% × max(0, AM−155)，上限100%；暴傷25%」計算期望傷害：
- AM155：暴擊期望倍率 1.075；相對 AM255 的 1.25 為 **86.00%**。
- AM229.5：暴擊期望倍率 1.205375；相對 AM255 的 1.25 為 **96.43%**。
- 但產品 proxy 分別是65%與90%。

**判定：**目前 AM 權重是「達成255門檻的線性進度 proxy」，不是上方暴擊期望傷害公式。兩者不可混稱。是否要改成更接近角色核心被動的傷害模型，需先核對官方技能文字與正式評分定義；本輪不擅自改公式。

## 四、52 詞六槽 witness

產品資料：30 AP＋11 ATK%＋5 flat ATK＋6 PEN = **52 個計分詞條**。

### 主詞條假設

- 1 HP flat、2 ATK flat、3 DEF flat、4 AP、5 Fire DMG、6 AM。
- 2 號 ATK flat 主詞條排除 flat ATK 副詞條。
- 4 號 AP 主詞條排除 AP 副詞條。
- 6 號 AM 與 AP 是不同屬性，不互斥。
- 1／3／5 號依常規槽位假設；本輪沒有遊戲內截圖核實。

類別順序：AP／ATK%／flat ATK／PEN／HP% filler。

| 槽位 | AP | ATK% | flat ATK | PEN | HP% filler | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1（HP flat） | 6 | 1 | 1 | 1 | 0 | 9 |
| 2（ATK flat） | 6 | 1 | 0 | 1 | 1 | 9 |
| 3（DEF flat） | 6 | 1 | 1 | 1 | 0 | 9 |
| 4（AP 主詞條） | 0 | 6 | 1 | 1 | 1 | 9 |
| 5（Fire DMG） | 6 | 1 | 1 | 1 | 0 | 9 |
| 6（AM） | 6 | 1 | 1 | 1 | 0 | 9 |
| **總計** | **30** | **11** | **5** | **6** | **2** | **54** |

逐項確認：
- 六槽各 9 次 roll、每槽 4 種不同副詞條。
- 每種副詞條每槽 1–6 次。
- 2 號沒有 flat ATK；4 號沒有 AP。
- 52 個計分 roll＋2 個不計分 HP% filler＝54 個總 roll。
- 30 AP 由五個非 AP 主詞條槽各6次組成，符合每槽單一副詞條最多6次的上限。

**判定：**在上述主詞條假設下，52詞計分向量有六槽存在性 witness；不是遊戲內實機裝備驗收。

## 五、產品六槽 validator 覆蓋缺口

- `ANOM_CONFIGS` 有 Phoenix 角色設定，`AGENT_ROLL_BREAKDOWNS.phoenix` 也有52詞向量。
- 但 `ATTACK_CONFIGS` 僅含14組強攻設定，不含 Phoenix（異常）。
- `validateRollBreakdown()` 先檢查 ATTACK_CONFIGS，Phoenix 會回傳 `missing-data`，不會使用上述 witness。
- 因此資料表雖記錄52詞，產品六槽 UI 並未驗證此異常角色。

## 六、Node 22 測試與驗收

- 既有 Severian／Phoenix 測試已覆蓋 Phoenix 基準、AP floor、AM 65%／100%邊界、ATK／AP／PEN敏感度、AM proxy差異與52詞手工 witness。
- 本輪新增：核對 Phoenix 的 roll breakdown 來源，並確認產品 validator 對 Phoenix 回傳 missing-data。
- GitHub Actions Run `53003722982`：Node 22，114 tests／114 PASS／0 FAIL；新增的 Phoenix roll registry 與 validator missing-data 測試全數通過。
- [x] 依 ORDER_KEYS 確認第 9／60 位。
- [x] 重算 benchmark calcP 855,866.3414057886。
- [x] 實算 ATK／AP／AM／PEN 邊界。
- [x] 比較 AM 線性 proxy 與暴擊期望模型，確認兩者不是同一個乘數。
- [x] 建立52計分詞＋2 filler六槽 witness。
- [x] 確認產品 validator 對 Phoenix 回傳 missing-data。
- [ ] 官方技能／核心被動／專武／音碟及遊戲內面板與輪轉驗證。

**本角色狀態：公式與邊界核算完成；52詞六槽條件式 witness 完成；AM proxy 模型語意已記錄；產品六槽 validator 不支援異常角色；官方來源與實機驗收未完成。**

## 七、全角色順序

- 逐項核算完成：9／60（挽晝、蕾米埃爾、葉瞬光、儀玄、星見雅、卡芙卡、知更鳥、賽維里安、菲歐妮）。
- 下一位：第 10／60 位洛克茜（roxy）。
- 未處理：51 名。
