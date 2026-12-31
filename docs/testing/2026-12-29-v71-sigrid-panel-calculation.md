# 希格莉德（Sigrid）第 12／60 位稽核

- 核對分支起始 HEAD：`32f039480ca423826f1453f85c0c6709c97f567e`
- 唯一產品 HTML Blob：`fee87eefb11000047270217a7cbd5a516a70252a`
- `ORDER_KEYS[11]`：`sigrid`，第 12／60 位。

## 設定存在性與阻塞

逐字檢查唯一產品 HTML 的 `const AGENTS = {...}` 區塊：沒有 `sigrid:` 項目；`AGENT_FIELD_REASONS` 亦沒有希格莉德的評分欄位說明。雖然程式其他資料區有角色識別、M1/M2 描述、音擎推薦與詞條摘要，但這些不是可執行的評分 variant。

可確認的輔助資料：
- M1/M2 描述：提升出槍式倍率與冰系無視防禦；記載局外暴率 33.8%＋高暴傷基準。
- 專武推薦「深海訪客」：+24% 暴率，並提供普攻／衝刺冰傷加成。
- W0 shift 資料：`cr +14.0、cd -26.0`，但缺少 AGENTS variant，不能驗證這組差值是否與正式欄位／基準一致。
- `AGENT_ROLL_BREAKDOWNS`：54 詞，12 暴率＋20 暴傷＋14 大攻＋5 小攻＋3 穿透值，合計 54。

## 算術結論

目前沒有可執行的希格莉德 `fields`、`benchmarkText` 或 `score()`，因此無法獨立重算 benchmark、權重、封頂、負值邊界或 calcP。不能以 M1/M2 說明、武器推薦或 54 詞加總自行反推公式。

## 屬性完整性與待補資料

至少需要正式核定並寫入 AGENTS 的：角色 variant／命座與音擎基準、攻擊／暴率／暴傷／穿透等欄位、冰傷與出槍姿態條件、技能倍率、冰系無視防禦的作用範圍、隊友增益與失衡窗口。54 詞六槽主副詞條 witness、官方技能來源及遊戲內面板均未驗證。

**狀態：BLOCKED（缺少唯一產品主程式中的評分設定）。** 本批不新增猜測公式、不修改產品 HTML、不改正式決策。


## 2027-01-01 勘誤：Sigrid 並非 BLOCKED

舊報告只檢查 `AGENTS` 字面物件，漏掉後續程式：

```js
ATTACK_CONFIGS.forEach(c => { AGENTS[c.id] = makeAttackAgent(c); });
```

`ATTACK_CONFIGS` 實際包含 Sigrid，因此 runtime 會動態建立可執行的 `AGENTS.sigrid`。雖然 `AGENT_FIELD_REASONS` 沒有專屬項目，但 ATTACK_CONFIGS 本身有 benchmark、reason、fields 與通用 scorer 所需資料。舊 BLOCKED 判斷撤回。

已完成：
- M0 calcP：9,196.431431157129，benchmark 100%。
- 進戰 CR99.8%，有效滿百暴局外目標34.0%；CR bar max33.8與目標34.0不一致。
- 54詞六槽 witness；產品 `validateRollBreakdown('sigrid','m0')` 回傳 feasible。
- 13 CR／19 CD替代向量也可配出，但得分98.9813213%，低於12 CR／20 CD的100%。
- Node22 Run 53005188028：130／130 PASS。

Promeia 仍未列入 ATTACK_CONFIGS，仍須獨立審查；不可把 Sigrid 的修正套用到 Promeia。


## 2027-01-01 第二次勘誤：Promeia 也有 executable scorer

- 舊勘誤只指出 Promeia 不在 ATTACK_CONFIGS，因而錯誤推論仍是 preview-only。
- 目前 source 的 `ANOM_CONFIGS` 包含 Promeia，且 `ANOM_CONFIGS.forEach(c => { AGENTS[c.id] = makeAnomalyAgent(c); })` 動態建立 scorer。
- Promeia 是 executable anomaly scorer；但 `validateRollBreakdown()` 只接受 ATTACK_CONFIGS，所以六槽 validator 對 Promeia 仍回傳 missing-data。
- 詳細重算與52詞 witness見 `docs/testing/2027-01-01-v71-agent-panel-calculation-13-promeia.md`。
