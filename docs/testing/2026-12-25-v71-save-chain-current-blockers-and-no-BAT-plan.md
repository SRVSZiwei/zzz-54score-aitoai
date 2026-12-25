# 2026-12-25｜保存鏈任務現況、BAT 停止與正式修復阻擋

## 1. 本次工作界線

- 工作輪：7-15。
- 工作分支：`audit/w0-rupture-delta-continuation-2026-12-21`。
- 本輪開始備份提交：`5cf81bfcc0833162aff963717b7c1d70d5746ac3`。
- 已重新 compare：main `8f1a43d76c5a8be6b35e49719de00e7ff359b645`；branch 相對 main 為 diverged、ahead 1063／behind 2（本輪開始基線）。
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`。
- 產品 HTML Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。
- v70 FIX8 唯讀。
- 明確停止 BAT／PY runner 路線：不再要求專案負責人下載 ZIP、解壓、雙擊 BAT／PY 或回傳 runner 日誌。
- 不 merge main、不改 main、不部署、不發布 Google Sites；本輪不讀取或修改玩家存檔。

## 2. 重新核對後的正式決策狀態

### WP-18

負責人已提供 A1／B1／C2：
- A1：玩家明確選定主要存檔；沒有選定時不得自行判斷。
- B1：來源衝突時停止自動覆寫，保留各來源並提示玩家選擇。
- C2：一個位置失敗時，其他位置可以繼續，但必須清楚顯示部分成功。

核定單目前仍寫明「正式核定結果尚未完整」，第五節「核定結果」未勾選。另有兩項實作細節仍未決：玩家如何選定／更換主要來源並持續有效；主要來源讀取失敗時哪些寫入必須停止。故不得把選項填答當成完整正式授權。

### WP-24

負責人已提供 A2／B3／C3／D1，並回答 B3 子問題 1：
- A2：主要目的地完成即可回報主要目的地成功；其他目的地失敗仍需警告。
- B3-1：關閉前不等待保存鏈；先警告可能尚未保存，警告後允許直接關閉。
- C3：Browser／Linked／Native 逐一呈現結果。
- D1：讀取／綁定提示與首次保存成功提示分開。

核定單第五節「核定結果」仍未勾選。A2 依賴 WP-18 A1：只有玩家已明確選定主要來源／主要保存目的地，程式才可判斷主要目的地是否成功；未選定時不可自行挑選。因此 WP-24 也不能獨立授權正式產品行為。

### P0 §9.6／WP-15 與 Empty Box

- Box／notes／portraits 的未知角色 ID、未知欄位處理仍待負責人核定。
- schema／legacy mapping 尚未凍結。
- Empty Box 可能是合法備份，但匯入空 Box 可能清除現有資料；確認與拒絕政策尚未核定。
- 不可自行改 schema、拒絕未知欄位、隔離欄位、改寫空 Box 行為或更動正式保存格式。

## 3. 產品程式實際缺陷（只讀確認，未修）

來源：唯一產品 HTML，Blob SHA 如上。

1. `flushPendingSaves()` 只回傳 boolean。非 blocked 路徑會先把 Native／Linked last-ok 旗標設為 true，再排入／等待工作；Browser localStorage 寫入結果不在 flush 回傳值內。沒有 Native／Linked 目的地時也可能回傳 true；Native Promise pending 沒有 HTML 層 deadline。
2. `saveStorage()` 的 Browser Box `setItem` 失敗只警告，沒有把失敗回傳給呼叫端，之後仍呼叫 `savePrefs()`。
3. `savePrefs()`、`saveNotes()`、`savePortraits()` 的 Browser 寫入錯誤沒有形成逐目的地結果；部分路徑仍會繼續排程 Native／Linked。
4. `queueLinkedFileWrite()` 本身會等待 createWritable／write／close，失敗時嘗試 abort；但上層 bind／匯入提示沒有統一等待並呈現該次寫入結果。
5. JSON import、Linked bind、Native hydrate 的 Browser recovery writes 與其他目的地結果未由同一個 attempt 彙總；已知合成測試曾重現 Browser 寫入失敗後仍可能顯示匯入／綁定成功，或把 Native read/apply 成功混同為 Browser recovery 成功。
6. Empty Box 清空風險仍存在；不能以技術測試替代負責人核定。

以上是既有程式／合成測試所確認的缺陷，不代表本輪新實測，也不代表已修復。


## 3A. 既有白話 BUG 清單中的穿透值 17：本輪唯讀追查

使用者先前指出「17 ÷ 9 = 1.888…，不是整數次增量」。本輪檢查唯一產品 HTML，確認：
- 多個角色的穿透值欄位定義為 `step: 1`；例如基準欄位 `pen` 允許值上限依角色設定（其中一個案例為 27）。
- 共用 `renderInputs()` 產生的 number input 只有 `step="${f.step}"` 與 `min="0"`，沒有設 `max` 屬性。
- input handler 直接以 `parseFloat(e.target.value)` 讀值，僅將 NaN 改為 0 並限制不得小於 0；沒有檢查是否為合法整數、是否符合 9 的倍數，也沒有呼叫 `checkValidity()`。
- 外部資料交叉核對：Prydwen 的驅動盤副詞條表列出 PEN 每次強化 B／A／S 稀有度分別增加 3／6／9；Yuanaruru 的資料亦列出 S 級 PEN +1 為 18，對應每次 +9；GameVika 的 S 級副詞條表也列出 PEN +9。這些是社群整理／實測資料，不是官方 API 規格。
- 因此，若該輸入代表「只由驅動盤副詞條累加的穿透值」，所有標準稀有度增量都是 3 的倍數，17 不可能由合法副詞條 roll 相加而成。若欄位還包含角色技能、音擎、隊伍或其他固定加成，則必須先拆開來源，不能直接把總值判為非法。
- 程式面已確認使用者可以輸入 17 或小數並直接進入計分：`step: 1` 只是 input 屬性，handler 直接 `parseFloat`，沒有驗證 step／roll 可達性。
- 本輪未修改輸入驗證或計分；應先釐清這個欄位代表純副詞條值還是包含其他來源的總穿透值，再決定驗證規則。

外部資料：
- Prydwen，Drive Disks Stats（副詞條每次強化 B／A／S PEN：3／6／9）：https://www.prydwen.gg/zenless/guides/disk-drives-stats
- Yuanaruru，Drive Disc stats（S 級 PEN +1 = 18，即兩次 +9）：https://yuanaruru.com/zzz-wiki/systems/drive-disc-stats/
- GameVika，Drive Disc Stats（S 級 PEN 每 roll +9）：https://gamevika.com/en/zzz/wiki/drive-disc-stats

## 3B. 其他白話待辦的範圍提醒

依 2026-12-24 白話待辦清單，保存鏈之外仍有獨立工作線：
- 全角色／variant 的 1–6 號位主詞條資料與來源；4 號位、6 號位分開核對。
- 主詞條與副詞條互斥、54 詞算術及槽位可達性。
- 角色基礎面板、音擎、主詞條、副詞條、套裝、技能／影畫等完整推導來源。
- 各職業公式、門檻與評分提示的全量覆蓋。
- 桌面／手機與 Google Sites 五個正式頁面的實機驗收。

這些不是本輪保存鏈報告可以宣稱已完成的項目；本輪只補充確認穿透值輸入 handler 的程式行為，不替代上述資料來源查核、公式驗算或實機驗收。

## 4. 已存在測試證據（不冒充產品修復）

- WP-18／WP-24 V2 結果模型：Run `51423583698`，23/23 PASS。
- Runner 靜態檢查：Run `51428605583`，Python launcher 3/3、Node 靜態契約 12/12 PASS。
- AUD-01／AUD-02 完整 workflow：Run `51428605493` SUCCESS；其中保留 expected failures，仍可觀察到 Empty Box、Native hydrate、Linked bind、flush、JSON import 等缺陷。
- 以上是既有 CI／Node VM／synthetic mocks；不是 Chrome／Edge 真實 FSA、Windows／WebView2、實體磁碟或玩家端實機驗收。
- 23/23 模型 PASS 只證明測試模型符合它自己的斷言，不證明產品 callback 已接入該模型。

## 5. 為何現在不能安全宣稱「整個任務完成」

正式產品修復至少會改變下列一項：匯入／綁定／hydrate 的部分失敗處理、主要來源選定、目的地成功語意、close／timeout 行為、未知欄位與 Empty Box 行為。這些都受尚未完整核定的 WP-18、WP-24、P0 §9.6／WP-15 約束。

因此本輪不以「使用者說 GO」代替正式決策核定，也不擅自選擇 rollback、繼續寫入、主要來源 fallback、close timeout 或清空確認規則。這不是把工作推回給負責人，而是避免在沒有完整決策的情況下改壞玩家資料。

## 6. 核定完成後的唯一安全施工順序

1. 完成 WP-18 正式核定欄及主要來源選定／主要來源讀取失敗細節。
2. 完成 WP-24 正式核定欄，確認 A2 如何依 WP-18 選定主要目的地；逐目的地顯示結果的 UI 規則不再留白。
3. 完成 P0 §9.6／WP-15：未知角色 ID、未知欄位、schema／legacy mapping。
4. 完成 Empty Box 清空確認政策。
5. 依核定規則，在唯一產品 HTML 上建立可回退修正；同步檢查 Builder 介面是否需要相容調整，但不先產生 BAT／EXE 新版。
6. 把既有 Node VM／synthetic tests 由「重現缺陷」轉成正式產品 callback 的一般 PASS assertions；每個目的地結果必須來自本次操作，不得沿用歷史 last-ok。
7. 靜態檢查、CI、隔離瀏覽器測試與實體 Windows／WebView2／磁碟測試分層記錄；線上 Google Sites 測試遵守 D-026，先交接 1-2（Gemini Hydrogen）並通知負責人。
8. 交付完整 HTML、適用的嵌入版、SHA、diff、Commit、測試紀錄；未經核准不 merge／deploy。

## 7. 本輪狀態

- 已完成：重新讀取 branch/main compare、產品 HTML、WP-18、WP-24、P0 執行計畫、正式結果模型與既有交叉稽核。
- 已完成：停止 BAT／PY runner 操作路線；不再要求負責人執行。
- 已完成：將正式決策核定缺口與產品保存鏈根因整理成單一可追溯報告。
- 未完成：正式產品修復、產品 HTML 修改、Windows／Chromium 實機驗收、Google Sites 線上驗收。
- 不宣稱產品已修復，不宣稱 v71 已完成或發布。
