# v71 全角色面板逐角計算紀錄｜第 13 位：普羅米婭（promeia）

## 核對基準

- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（本輪未修改）
- 順序：`ORDER_KEYS[12] = promeia`，第 13／60 位。
- 角色：普羅米婭；冰・異常；0+1；囚徒4＋法厄同2。
- 本輪更正舊報告誤判：Promeia 不在 ATTACK_CONFIGS，但在 ANOM_CONFIGS，並由 makeAnomalyAgent 動態建立可執行 scorer；不是 BLOCKED。
- 本輪不修改產品 HTML、正式公式、玩家資料或 v70 FIX8。

## 一、可執行設定來源

`ANOM_CONFIGS` 包含：
- ATK 2,530
- AP 578
- PEN 54
- `amReq: 0`
- discs：極地重金屬＋法厄同之歌
- `reason`：30 AP＋11 ATK%＋5 flat ATK＋6 PEN，52詞真實上限；2／4號主詞條互斥。

程式透過：

```js
ANOM_CONFIGS.forEach(c => { AGENTS[c.id] = makeAnomalyAgent(c); });
```

建立 `AGENTS.promeia`。雖然 `AGENTS` 字面物件及 `AGENT_FIELD_REASONS` 沒有 Promeia 項目，但 ANOM_CONFIGS 本身包含完整 benchmark、reason 與 scorer 所需欄位，故為可執行角色。

## 二、makeAnomalyAgent 公式逐步重算

Promeia 有法厄同之歌2件套，因此 `hasAm=true`；`amReq=0` 時 `amTarget=164`。

```text
atkIn = max(0, ATK) + 1000
apIn = max(100, AP)
defMult = 794 / (max(1, 953 - max(0, PEN)) + 794)
amRatio = clamp(AM / 164, 0.65, 1)
amMult = 0.88 + 0.12 × amRatio
calcP = atkIn × apIn × defMult × amMult
```

benchmark 代入：
- atkIn = 2,530+1,000 = **3,530**。
- apIn = max(100,578) = **578**。
- 有效敵防 = max(1,953−54) = **899**。
- defMult = 794／(899+794) = **0.4689899586532782**。
- AM164 → amRatio=1，amMult=1。
- calcP = 3,530×578×0.4689899586532782×1 = **956,898.9722386296**。
- benchmark 正規化 = **100.0000%**。

## 三、AM、AP與其他欄位邊界

| 輸入 | 相對 benchmark | 說明 |
|---|---:|---|
| AM0 | 95.8000% | AM ratio 受65%下限夾制，amMult=0.958 |
| AM106.6 | 95.8000% | 164×65%，剛好到 proxy 下限 |
| AM147.6 | 98.8000% | 90% AM ratio，amMult=0.988 |
| AM164 | 100.0000% | 掌控目標滿值 |
| AM180 | 100.0000% | AM ratio封頂1 |
| AP100 | 17.30103806% | AP floor |
| AP462.4 | 80.0000% | 578×80%大畢業參考線 |
| AP579 | 100.17301038% | score()沒有AP上限 |
| ATK2531 | 100.02832861% | ATK無benchmark上限 |
| PEN55 | 100.05910165% | PEN持續降低敵防，直到有效敵防地板1 |

- AP 有100下限，沒有上限。
- AM proxy 夾在65%至100%，並只佔整體 AM multiplier 的12%：`0.88 + 0.12×amRatio`。
- AP578 是30 AP詞條的配置參考，不是 score() 的數學封頂；AP579仍可超過100%。
- ATK沒有上限；PEN到敵方有效防禦1才停止增加。
- 100%是benchmark正規化，不是score()全域最大值。

## 四、52 詞六槽 witness

`AGENT_ROLL_BREAKDOWNS.promeia`：
- 30 AP／11 ATK%／5 flat ATK／6 PEN = **52 個計分詞條**。

主詞條假設：
- 1 HP flat、2 ATK flat、3 DEF flat、4 AP、5 Ice DMG、6 AM。
- 2號ATK flat主詞條排除flat ATK副詞條。
- 4號AP主詞條排除AP副詞條。
- 6號AM與AP是不同屬性，不互斥。
- 5號Ice DMG為冰系常規主詞條假設，仍需遊戲內面板確認。

類別順序：AP／ATK%／flat ATK／PEN／HP% filler。

| 槽位 | AP | ATK% | flat ATK | PEN | filler | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 6 | 1 | 1 | 1 | 0 | 9 |
| 2（ATK flat） | 6 | 1 | 0 | 1 | 1 | 9 |
| 3 | 6 | 1 | 1 | 1 | 0 | 9 |
| 4（AP） | 0 | 6 | 1 | 1 | 1 | 9 |
| 5（Ice DMG） | 6 | 1 | 1 | 1 | 0 | 9 |
| 6（AM） | 6 | 1 | 1 | 1 | 0 | 9 |
| **總計** | **30** | **11** | **5** | **6** | **2** | **54** |

- 六槽各9次roll、每槽4種不同副詞條、單類每槽1–6次。
- 52個計分roll＋2個不計分HP% filler＝54個總roll。
- 2號與4號各因主詞條互斥需要一個非計分 filler；其餘四槽可用四類計分副詞條填滿。
- 此為明示主詞條假設下的數學 witness；產品 validator 目前不會驗證異常角色。

## 五、產品六槽 validator 覆蓋缺口

- Promeia 在 `ANOM_CONFIGS`，有 executable scorer。
- Promeia 不在 `ATTACK_CONFIGS`。
- `validateRollBreakdown()` 只檢查 `ATTACK_CONFIGS`，因此 `validateRollBreakdown('promeia','m0')` 回傳 `missing-data`。
- 這是 validator 未支援異常角色，不是 Promeia 沒有 scorer。

## 六、歷史報告勘誤與測試

舊測試將 Sigrid 與 Promeia 一起判為沒有 executable AGENTS，原因是只檢查 AGENTS 字面物件，漏看後續兩個動態 population loop。已修正為：
- Sigrid：ATTACK_CONFIGS → makeAttackAgent → executable。
- Promeia：ANOM_CONFIGS → makeAnomalyAgent → executable。
- Promeia 仍因 validator 僅支援 ATTACK_CONFIGS 而回傳 missing-data。

GitHub Actions Run `53005546702`：Node 22，134 tests／134 PASS／0 FAIL；新增的 Promeia scorer、AM／AP邊界、52詞witness與validator missing-data測試全數通過。

## 七、狀態

- [x] 依 ORDER_KEYS 確認第13／60位。
- [x] 找到 ANOM_CONFIGS executable config，執行 makeAnomalyAgent scorer。
- [x] 重算 benchmark calcP 956,898.9722386296／100%。
- [x] 實算 AM 65% floor、164 target、AP floor100、80%參考線462.4與AP579超基準。
- [x] 建立52計分詞＋2 filler六槽 witness。
- [x] 確認產品 validator 因僅接受 ATTACK_CONFIGS而回傳missing-data。
- [ ] 官方核心被動、專武、音碟、冰傷／碎冰／異放倍率與遊戲內輪轉驗證。

**本角色狀態：M0 executable scorer 算術完成；52詞六槽條件式 witness 完成；產品 validator 不支援異常角色；官方技能與實機驗收未完成。**

## 八、全角色順序

- 逐項計算完成：13／60。
- 下一位：第14／60位諾姆（norma）。
- 未處理：47名。
