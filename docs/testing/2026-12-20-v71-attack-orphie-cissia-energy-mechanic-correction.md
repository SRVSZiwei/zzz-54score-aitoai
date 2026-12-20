# v71 強攻回能機制分流稽核（2026-12-20）

## 結論

原本 `makeAttackAgent()` 把所有有 `erReq` 的角色統一視為「回能轉 +700 攻擊」。這對希希芙（Cissia）是錯誤的遊戲機制映射；她的回能應轉為電屬性傷害的敵方防禦無視，不是攻擊力。奧菲絲（Orphie & Magus）才是回能提高全隊攻擊增益的角色。

已在唯一 v71 主程式分流兩者，不更動 v70 FIX8。

## 遊戲機制與模型

### 奧菲絲：回能 → 全隊攻擊增益

- Prydwen 的角色頁（最後更新 2026-12-02）列出核心被動：Zeroed In 啟動後，預設提供 +280 攻擊；初始回能達 1.6 後，每增加 0.1 回能再增加 +20 攻擊，總增益上限 +700。
- 模型採用：`min(700, 280 + max(0, (ER - 1.6) / 0.1 × 20))`。
- 依此算術，+700 上限在 ER 3.70 已達；保留原面板欄位 3.74 作為 54 詞配置參考，不把配置參考當成額外計分收益。
- 這是 Zeroed In 已成功觸發且維持期間的全隊增益模型；實戰持續時間與隊伍輪轉不在本面板分數內。

### 希希芙：回能 → 電屬性 DEF 無視

- Prydwen 的角色頁（最後更新 2026-12-02）說明：核心被動在持有 Venom 時，電屬性傷害基礎無視 6% 敵方 DEF；初始回能高於 1.4 後，每增加 0.12 再增加 1%，最高 25%。頁面並明確指出 3.68 面板回能可達 25% 上限。
- 模型採用：`min(25%, 6% + max(0, (ER - 1.4) / 0.12 × 1%))`。
- 此 DEF 無視套用在敵方有效防禦，不再加到 ATK。計分 cap 3.68；3.74 仍保留為面板／54 詞配置參考值。
- 此模型假設 Venom 持續存在；沒有把隊伍其他 DEF shred 或 RES 乘區納入這個基準分數。

## 共用傷害防禦底式

- 攻擊者等級係數 794、標準 Lv.70 Boss DEF 約 953、PEN Ratio 與平面 PEN 的順序，參考 ZZZ 玩家驗證的防禦區公式。
- 本次只把希希芙核心被動的 DEF 無視放入 DEF 計算；原本的 5 號位 PEN Ratio（`isPen5`）與平面穿透值仍分開計算。
- 這是標準敵人基準，不代表所有敵人、DEF debuff、RES、易傷或隊伍狀態都已覆蓋。

## 程式修改

- `ATTACK_CONFIGS.orphie.erMode = 'attack'`。
- `ATTACK_CONFIGS.cissia.erMode = 'defense-ignore'`。
- `makeAttackAgent()` 依 `erMode` 分別計算：
  - Orphie：基礎 +280、1.6 起每 0.1 +20、上限 +700。
  - Cissia：6% 起、1.4 起每 0.12 +1% 電屬性 DEF 無視、上限 25%。
- notes 與 ER bar 已分流：
  - Orphie：攻擊增益上限 3.70；3.74 是配置參考。
  - Cissia：電屬性 DEF 無視上限 3.68；3.74 是配置參考。
- Cissia 的原始推薦理由文字已修正，不再把 3.74 說成技能無視防禦上限。

## 回歸驗證

- 正式 AGENTS 的 Orphie／Cissia score fixture：
  - Orphie ER 1.56 與 1.60 分數相同（保留基礎 +280）；1.70 高於 1.60；3.70 與 3.74 分數相同。
  - Cissia ER 1.56 高於 1.40；3.68 與 3.74 分數相同。
  - 兩者 ER bar 上限、notes、機制文字各自符合不同角色機制。
- W0 regression 全量 248 次正式 W0 tier/variant score smoke 仍通過。
- 回歸檔：`docs/testing/2026-12-20-v71-w0-actual-equivalent-regression.mjs`。
- 本次執行環境為隔離 V8 mock harness；不是 Chromium、Windows／pywebview 或遊戲內實機測試。

## 尚未核定

- 強攻／異常／命破共用的固定 `+1000 ATK` 仍未找到適用於所有角色／隊伍的通用遊戲依據；不可把它描述成所有隊伍必定存在的 buff。
- 其他角色 `crIn`、`cdIn`、`pen`、固定 ATK 與回能門檻，仍須逐角色拆成核心被動、武器、套裝、隊友、進戰條件，不能把隊伍條件當作個人面板常數。
- 125 個 W0 tier 組合仍缺少精確角色 × 音擎差值；目前以可見警示防止誤認精確，尚未完成重算。

## 外部交叉來源

- Prydwen — Orphie & Magus（last updated 02/December/2026）：https://www.prydwen.gg/zenless/characters/orphie-and-magus
- Prydwen — Cissia（last updated 02/December/2026）：https://www.prydwen.gg/zenless/characters/cissia
- ZZZ 防禦／穿透機制整理：https://141store.com/blogs/articles/zzz-defense-and-pen
- 日文 ZZZ 傷害計算與等級係數整理：https://game.mintparm.jp/zenlesszonezero/calculation-of-damage/

外部攻略與玩家驗證屬機制交叉參考，非 HoYoverse 官方公式文件；角色技能文字與數值仍應以遊戲內版本為最終依據。


## Cissia 0+1 與 W0 的暴擊增益分離（追加，2026-12-20）

後續核對發現原模型還有兩個與回能分流不同、但同樣影響希希芙的戰鬥增益問題：

- 核心被動 Corrode Bone 最多疊 3 層，每層 +6% 暴率，合計 +18%；0+1 專武 Serpentine Seeker 另提供 +25% 暴率，因此原本 `crIn: 43` 是 18% + 25% 的 0+1 基準。
- Cissia 的 Additional Ability 提供全隊 +40% 暴傷，希希芙本人額外 +10%，個人合計 +50%；原本 `cdIn: 40` 少算了本人 +10%，已修正為 `cdIn: 50`。
- W0 替代音擎不能繼續保留 Serpentine Seeker 的 +25% 暴率。已新增 `combatChanges`，並讓 `getEffectiveVariant()` 將戰鬥固定增益差值傳入 score：
  - S 級 Heartstring Nocturne：Lv.60 暴率 +24%，相對專武 -1%，有效 `crIn=42%)。
  - A 級 Marcato Desire（強音熱望）：Lv.60 暴率 +20%，相對專武 -5%，有效 `crIn=38%)。
  - 零課 Starlight Engine：沒有暴率副屬性，對照專武 -25%，有效 `crIn=18%)。
- 三種 W0 tier 均保留希希芙 +50% 個人暴傷增益；`w0Audit.combatChanges` 與 `combatBonuses` 會記錄套用值。這些戰鬥增益不再假裝是局外面板欄位。

## 追加回歸

- Cissia S／A／F2P W0 combat CR 分別驗證為 42／38／18；0+1 baseline 為 43；CRIT DMG 固定增益為 50。
- W0 regression **92 assertions PASS**，含 248 次正式 W0 tier/variant score smoke。
- WP07 的 Orphie／Cissia ER 與 Cissia combat audit fixture 區塊 **16 assertions PASS**；完整 WP07 Node 腳本仍未完成全量執行。

## 追加外部交叉來源

- Prydwen Cissia：Additional Ability 為全隊 +40% CRIT DMG、Cissia 額外 +10%；Corrode Bone 每次 +6% CR，最多 18%；https://www.prydwen.gg/zenless/characters/cissia
- Serpentine Seeker：Lv.60 +25% CR、+60% ER；https://www.icy-veins.com/zenless-zone-zero/w-engines/14152
- Heartstring Nocturne：Lv.60 +24% CR；https://www.icy-veins.com/zenless-zone-zero/w-engines/14132
- Marcato Desire（強音熱望）：Lv.60 +20% CR；https://zzz.gachabase.net/w-engines/13015/marcato-desire/creator?lang=cht
- Starlight Engine：Lv.60 +25% ATK 副屬性，沒有 CR 副屬性；https://www.prydwen.gg/zenless/w-engines

第三方角色／音擎資料用於交叉核對，仍以遊戲內當前版本數值為最終依據。


## 奧菲絲 Aftershock DEF 無視與專武效果（追加，2026-12-20）

- Prydwen 的 Orphie 頁面指出：Zeroed In 期間，Aftershock 傷害有 25% DEF Ignore；Bellicose Blaze 每次火屬性 Aftershock 觸發 15% DEF Ignore，最多兩層 30%，並明確說明能與其他 DEF Ignore 來源疊加。
- 已在 0+1 模型加入 `coreDefIgnoreIn: 0.25`（Zeroed In Aftershock）及 `defIgnoreIn: 0.30`（Bellicose Blaze 兩層）。依 DEF Ignore 與 DEF Reduction 同一區、可加總，PEN Ratio 另乘的玩家驗證公式，模型總 DEF Reduction 為 55%，再套用 PEN Ratio／平面 PEN。
- Orphie W0 的 `WENGINE_STAT_SHIFTS` 現明確移除專武 30% DEF Ignore；保留 Zeroed In 的 25%。自訂 W0 也採移除專武 30% 的 fail-safe 預設，notes 會揭露。
- W0 S/A 替代音擎的 CR、ATK、RES 等被動差異尚未完成逐項重算，因此仍保留角色層級 fallback 警示；本次只修正可確認的專武 DEF Ignore，不宣稱所有替代武器被動已覆蓋。
- Orphie 0+1 combat fixture：總 DEF Ignore 55%；W0 combat fixture：25%；實際回能 2.80 時 +520 ATK；W0 不再保留專武 30% DEF Ignore。W0 regression **108 assertions PASS**（含 14 組強攻配置 54 詞總和算術檢查），WP07 Orphie／Cissia fixture 區塊 **20 assertions PASS**。
- 來源：Prydwen Orphie（Zeroed In 25% Aftershock DEF Ignore、Bellicose Blaze 15% × 2 stacks、可與其他來源疊加）：https://www.prydwen.gg/zenless/characters/orphie-and-magus
- 防禦乘區來源：141Store 機制整理指出 Ignore DEF 與 DEF Reduction 在公式中等效加總，而 PEN Ratio 另乘；https://141store.com/blogs/articles/zzz-defense-and-pen 。此為第三方玩家機制整理，不是官方公式文件。


## Cissia 專武 28% 電屬性 DEF 無視（追加，2026-12-20）

- Serpentine Seeker 的被動在消耗能量後提供最多 28% 電屬性 DEF 無視；每次至少消耗 20 能量才觸發，持續時間會隨消耗量延長。0+1 模型新增 `defIgnoreIn: 0.28)，並在 notes 明示這是已觸發的基準假設。
- Cissia 回能核心被動最多 25% DEF 無視；與專武 28% DEF 無視依玩家驗證公式加總，0+1 的最高 DEF Reduction 為 53%。PEN Ratio 仍是另一乘區，flat PEN 仍最後扣除。
- W0 S／A／F2P 三種替代音擎皆移除專武 28% DEF 無視，保留 ER 核心被動；`combatChanges.defIgnore=-0.28`。自訂 W0 也 fail-safe 移除該專武效果，並提醒替代音擎其他被動未核定。
- W0 實際值提示明示替代音擎不含專武 28%；0+1 則明示需觸發專武效果。避免把條件式 buff 當作常駐面板值。
- 來源：Prydwen Cissia 角色頁的 Serpentine Seeker 武器段落（28% 電屬性 DEF 無視、消耗能量觸發）：https://www.prydwen.gg/zenless/characters/cissia
- DEF Ignore／DEF Reduction 加總、PEN Ratio 另乘：第三方機制整理 https://141store.com/blogs/articles/zzz-defense-and-pen 。不是 HoYoverse 官方公式文件。


## 奧菲絲 S 級 W0「心弦夜響」差值修正（追加，2026-12-20）

- 重新核對 Prydwen W-Engine 資料：Heartstring Nocturne Lv.60 提供 +24% 暴率，另有 +50% 暴傷被動，並對連攜／終結技提供火屬性抗性無視；舊版「+24% 暴率＋高額暴傷」方向正確，已補精確 +50% 暴傷與條件說明。
- 已新增 Orphie × S 級 Heartstring Nocturne 專屬 W0 shift：`ER -0.94`、`CR -4`（替代音擎24%暴率比 Bellicose Blaze 20%高4%，映射回0+1時扣4）、`CD -50`（移除替代音擎的50%暴傷以映射回0+1基準），並移除專武30% DEF Ignore；保留 Zeroed In 25% Aftershock DEF Ignore。
- Orphie × A 級「強音熱望」仍使用角色層級 fallback；其武器基礎攻擊與條件式攻擊被動尚未完成精確重算，不將它標成精確差值。
- W0 rank table 現有 26 名角色、56/180 tier 組合有角色×音擎明確差值；其餘124組仍是估算或無差值 fallback（100組角色層級估算、24組無數值）。W0 regression **115 assertions PASS**，248 次正式 W0 score smoke。
- 來源：Prydwen Orphie 的 Heartstring Nocturne 音擎說明（50% CD、連攜／終結技火抗無視）：https://www.prydwen.gg/zenless/characters/orphie-and-magus
