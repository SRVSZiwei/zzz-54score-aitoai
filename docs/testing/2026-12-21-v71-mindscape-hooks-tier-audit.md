# F-179｜影畫 Hook／Box 投資提示／T 度榜門檻追查（2026-12-21）

## 核對基準與保護界線

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 稽核分支基底：`main` HEAD `8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 主程式 Blob SHA：`1923bfe9ea6e1d892a9ec2630f064ed207fd97db`
- 本輪只讀靜態檢查；未修改產品 HTML、Builder、BAT、EXE；未操作 Google Sites、未發布；未讀取或接觸玩家本機資料。
- 本文件只提交到稽核分支，不改動 `main`。

## 一、稽核目的

承接 F-178：檢查 `MINDSCAPE_STAT_SHIFTS` 以外的影畫 Hook、Box 投資優先提示與角色 T 度榜，確認 M1/M2 是否仍共用錯誤顯示門檻，以及投資等級是否錯把影畫效果提前套用。

## 二、已確認問題：F-178 共通顯示問題仍存在於 canonical source

靜態掃描 `MINDSCAPE_STAT_SHIFTS` 得到 52 個角色條目，其中 38 個條目同時符合：

- `minM: 1`
- `changes: {}`
- 訊息內含 M1 與 M2 兩階段效果描述

`getEffectiveVariant(agentId, variantIdx, mVal, wVal)` 只依 `mVal >= mShift.minM` 決定是否加入整段 `mShift.msg`，沒有拆成 M1、M2 子訊息。因此這 38 個條目在 M1 即會顯示同一段包含 M2 效果的提示。

受影響角色：

`roxy`、`robin`、`vivian`、`caesar`、`shunguang`、`remiel`、`velina`、`phoenix`、`kafka`、`yidhari`、`banyue`、`s_billy`、`lycaon`、`koleda`、`lighter`、`dialyn`、`nangongyu`、`norma`、`astra`、`yuzuha`、`lucia`、`chinatsu`、`zhao`、`nekomata`、`s11`、`evelyn`、`hugo`、`seed`、`orphie`、`cissia`、`pelois`、`sigrid`、`severian`、`grace`、`jane`、`alice`、`aria`、`promeia`。

這是 1 類共通顯示條件問題，不是 38 個獨立計分公式錯誤。因這 38 筆 `changes` 為空，本輪沒有證據支持它們會改變局外面板欄位上限或直接改動評分公式。

## 三、Hook 表的獨立門檻檢查：目前未發現 M1 提前顯示 M2

`MINDSCAPE_HOOKS` 有 25 個角色條目。逐筆檢查其階段 key，全部只使用 1、2、4、6。

`getInvestInfo(id, m, w)` 以 `[1, 2, 4, 6]` 逐階段檢查 `mVal >= bp`，再依同階段讀取 `MINDSCAPE_HOOKS_I18N[id][bp]` 或 `MINDSCAPE_HOOKS[id][bp]`。此 Hook 路徑本身具有 M1、M2、M4、M6 的獨立門檻；靜態檢查未發現把 M2 文案掛在 M1 key 的情況。

注意：此結論只針對這兩張 Hook 表與其呼叫路徑，不代表每一條角色機制描述的數值或遊戲效果已經外部核實。

## 四、Box 投資優先提示與 T 度榜的關係

### Box 投資優先提示

- Box 的養成優先推薦會呼叫 `getInvestInfo(k, mVal, wVal)`。
- 優先度公式使用 `inv.mult` 作為投資倍率因子；顯示影畫提示則使用 `inv.hooks`。
- Hook 顯示沿用上一節的 M1/M2/M4/M6 分階段門檻。
- `mBonus` 是投資優先度的通用倍率表，不是逐角色的影畫效果公式；本輪未將它解讀成遊戲實際傷害提升比例。

### 角色 T 度榜

- `renderTierView()` 依 `ORDER_KEYS`、`AGENTS[k].tier`、角色定位與新手友善篩選呈現分組。
- T 度榜卡片顯示靜態角色定位與推薦理由；這條渲染路徑沒有讀取玩家的 `m`／`w` 投資狀態，也沒有呼叫 `getInvestInfo()`。
- 因此，T 度榜的角色分級不會因玩家目前的 M1／M2 而動態改變。Box 投資提示與角色 T 度榜是兩條不同路徑，不應把其中一條的 Hook 顯示問題推論成另一條也有相同 Bug。

## 五、結論與後續修正方向

1. F-178 的 38 筆 M1/M2 共用訊息門檻問題，在目前 canonical source 仍可重現於靜態程式路徑，尚未修正。
2. `MINDSCAPE_HOOKS` 的 M1/M2/M4/M6 顯示門檻目前分開，未發現同類提前顯示問題。
3. Box 投資優先提示使用分階段 Hook；其投資倍率屬通用排序因子，不能當作遊戲傷害增幅百分比。
4. 角色 T 度榜使用靜態 `AGENTS[k].tier`，與玩家影畫／音擎投資等級無關；本輪沒有發現影畫門檻污染 T 度榜的程式路徑。
5. 建議修正 F-178 時，將 `MINDSCAPE_STAT_SHIFTS` 的顯示訊息改成可分階段資料（至少 M1 與 M2 分開），並讓計算差值與顯示訊息使用各自明確的門檻；不可只把整段訊息的 `minM` 改成 2，否則會連 M1 正確效果一併隱藏。
6. 在獨立驗收前，不改動角色 T 度榜分級，也不將未核實的影畫描述標成已驗證。

## 六、驗收狀態

- 已完成：canonical source SHA 核對；52 筆 Stat Shift 條目掃描；38 筆共通顯示問題重現；25 筆 Hook 表階段 key 檢查；Box 投資提示與 T 度榜呼叫路徑靜態追查。
- 未執行：產品 HTML 修正、瀏覽器影畫切換測試、遊戲內機制驗證、外部來源逐角色核對、Windows 實機測試。
- 產品主程式 Diff：無。
- Google Sites：未修改、未發布。
- 本文件所在分支：`audit/f179-mindscape-hook-tier-2026-12-21`。
