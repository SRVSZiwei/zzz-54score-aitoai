# v71 全角色面板逐角計算紀錄｜第 12 位：希格莉德（sigrid）

## 核對基準

- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`（本輪未修改）
- 順序：`ORDER_KEYS[11] = sigrid`，第 12／60 位。
- 角色：希格莉德；冰・強攻；0+1；拂曉生花4＋河豚電音2。
- 本輪發現並更正先前「沒有可執行 scorer」的錯誤判斷：`AGENTS` 字面物件雖無 sigrid，但後續 `ATTACK_CONFIGS.forEach` 會動態建立 `AGENTS[sigrid]`。
- 本輪不修改產品 HTML、正式公式、玩家資料或 v70 FIX8。

## 一、可執行設定來源

`ATTACK_CONFIGS` 確實包含 Sigrid，欄位：
- ATK 3,211
- 局外 CR 33.8%
- 局外 CD 270.8%
- PEN 27
- 進戰 CR +66%
- 進戰 CD +40%
- `isPen5: true`（5號穿透率主詞條）
- `reason` 註明非官方推薦；5號穿透率、4號暴傷、河豚2。

雖然 `AGENT_FIELD_REASONS` 沒有 sigrid 專屬條目，但 `ATTACK_CONFIGS` 本身包含 benchmark、roll summary、reason 與 generic attack scorer 所需欄位，並由 `ATTACK_CONFIGS.forEach(c => { AGENTS[c.id] = makeAttackAgent(c); })` 建立可執行 variant。故本角色不是 BLOCKED。

## 二、generic attack scorer 逐步重算

Sigrid 未設定 ER、ER mode 或額外 DEF ignore，故使用：

```text
atkIn = max(0, ATK) + 1000
crEff = min(1, max(0, (CR + 66) / 100))
cdEff = max(0, (CD + 40) / 100)
defBase = 953 × 0.76   // isPen5=true
defEff = max(1, defBase - max(0, PEN))
calcP = atkIn × (1 + crEff × cdEff) × 794 / (defEff + 794)
```

benchmark 代入：
- atkIn = 3,211+1,000 = **4,211**。
- crEff = (33.8+66)/100 = **0.998**（進戰99.8%，尚差0.2%滿百）。
- cdEff = (270.8+40)/100 = **3.108**。
- defBase = 953×0.76 = **724.28**。
- defEff = 724.28−27 = **697.28**。
- defMult = 794／(697.28+794) = **0.5324285177833807**。
- direct = 4,211×(1+0.998×3.108) = **17,272.612424**。
- calcP = 17,272.612424×0.5324285177833807 = **9,196.431431157129**。
- 自身 benchmark 正規化 = **100.0000%**。

## 三、99.8% 進戰暴率與 100% benchmark 的差別

- 真正滿百暴局外目標 = 100−66 = **34.0%**。
- benchmark 局外 CR33.8%，進戰99.8%；score 仍以這組數值正規化成100%。
- 若只把 CR 提高到34.0%，其他輸入不變，score 約 **100.1515438%**。
- 這表示100% benchmark 並非滿百暴，也不一定是 score() 的全域數學最大值。
- reason 明確說差0.2%才滿百；不是計算錯誤。

### SG-01｜CR bar max 與有效目標不一致

- score 計算出的 targetCr =34.0%。
- bars 的 CR max 卻使用 cfg.cr=33.8%。
- 因此 benchmark33.8%時 bar 已滿100%，但 notes 仍顯示進戰99.8%未達百暴。
- 若提高至34.0%，bar輸入會超過 maxVal；這是顯示基準與有效門檻不同步，應區分 benchmark max 與 combat target。

## 四、54 詞六槽 witness

`AGENT_ROLL_BREAKDOWNS.sigrid`：
- 12 CR／20 CD／14 ATK%／5 flat ATK／3 PEN = **54**。

主詞條假設：
- 1 HP flat、2 ATK flat、3 DEF flat、4 CD、5 PEN%、6 ATK%。
- 4號CD排除CD副詞條；5號PEN%與flat PEN副詞條不同；6號ATK%排除ATK%副詞條；2號ATK flat排除flat ATK。

類別順序：CR／CD／ATK%／flat ATK／PEN。

| 槽位 | CR | CD | ATK% | flat ATK | PEN | 合計 |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 1 | 1 | 6 | 1 | 0 | 9 |
| 2（ATK flat） | 1 | 2 | 5 | 0 | 1 | 9 |
| 3 | 1 | 6 | 1 | 1 | 0 | 9 |
| 4（CD） | 6 | 0 | 1 | 1 | 1 | 9 |
| 5（PEN%） | 1 | 6 | 1 | 1 | 0 | 9 |
| 6（ATK%） | 2 | 5 | 0 | 1 | 1 | 9 |
| **總計** | **12** | **20** | **14** | **5** | **3** | **54** |

- 六槽各9次roll、每槽4種不同副詞條、每類每槽1–6次。
- 直接呼叫產品 `validateRollBreakdown('sigrid','m0')` 回傳 **feasible**，並回傳6槽 witness；與上表相同。
- 54詞 witness 已由產品 validator 實際通過，不只是手工推測。

## 五、54 詞替代分配比較

在相同主詞條模板下，`13 CR／19 CD／14 ATK%／5 flat ATK／3 PEN` 也有數學可行 witness，但將一個 CD roll 換成 CR roll後：
- CR由33.8升至36.2，進戰CR封頂100%。
- CD由270.8降至266.0。
- score 約 **98.9813213%**，低於目前12／20分配的100%。

因此目前分配保留99.8%進戰暴率，換取更高CD；這是可解釋的傷害取捨，不應只因差0.2%暴率就強行改成13／19。

## 六、M1／M2與W0範圍

- `MINDSCAPE_STAT_SHIFTS.sigrid` 設為 M1 起，stat changes 為空；訊息提到出槍式倍率與冰系無視防禦，但 generic scorer 沒有把技能倍率納入。
- `WENGINE_STAT_SHIFTS.sigrid`：W0 變動 CR +14／CD −26；本輪只核對存在性，未把 W0 與 0+1 benchmark 混算。
- 本報告只計算0+1 M0 benchmark，不宣稱M1/M2實戰輸出已建模。

## 七、歷史報告勘誤與測試

2026-12-29 舊報告將 Sigrid 判為 BLOCKED，原因是只檢查 `AGENTS` 字面物件，漏看後續 `ATTACK_CONFIGS.forEach` 動態建立 scorer。此判斷已撤回：
- Sigrid 有可執行 `ATTACK_CONFIGS` 設定。
- Sigrid 實際產品六槽 validator 回傳 feasible。
- Promeia 仍不在 `ATTACK_CONFIGS`，仍需另行 BLOCKED 審查。
- 新測試修正原先把 Sigrid 與 Promeia 一起判為無 scorer 的錯誤。

Node 22 CI 結果待本輪更新後取得。

## 八、狀態

- [x] 依 ORDER_KEYS 確認第12／60位。
- [x] 找到 ATTACK_CONFIGS executable config 並執行 generic scorer。
- [x] 重算 benchmark calcP 9,196.431431157129／100%。
- [x] 核對99.8%進戰暴率、34.0%滿百暴目標及 bar max mismatch。
- [x] 建立54詞六槽 witness，實際產品 validator feasible。
- [x] 比較13CR／19CD替代分配，證明分數低於現有12／20。
- [ ] 官方角色技能／核心被動／專武／冰傷與M1/M2實戰倍率驗證。

**本角色狀態：M0 executable scorer 算術完成；54詞六槽產品 validator feasible；CR bar benchmark／有效目標有顯示差異；非官方推薦與實戰技能倍率仍待核實。**

## 九、全角色順序

- 逐項計算完成：12／60。
- 下一位：第13／60位普羅米婭（promeia）。
- 未處理：48名。


## 2027-01-01｜跨角色公式缺口：河豚2件套PEN Ratio +8%未納入

- Sigrid的ATTACK_CONFIGS設定`isPen5=true`，且`discs=['拂曉生花','河豚電音']`。
- makeAttackAgent只把5號PEN Ratio編碼為`953×0.76`（24%），沒有另加河豚電音2件套+8% PEN Ratio。
- Pelois也有相同配置。外部資料列出5號PEN Ratio主詞條24%、河豚2件套另+8%；若兩者相加，應為32%。
- 因此先前Sigrid calcP 9,196.431431157129與PEN敏感度，只是目前source公式的輸出，未包含河豚2件套完整效果。需要重算模型及比較結果。
- 本輪未修改產品HTML；詳細發現見`docs/testing/2027-01-01-v71-agent-panel-calculation-16-pelois.md`。
