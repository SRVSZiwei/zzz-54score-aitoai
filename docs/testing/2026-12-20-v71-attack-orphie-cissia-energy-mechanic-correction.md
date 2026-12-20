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
