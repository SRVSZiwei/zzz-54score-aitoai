# 7-15 補充稽核｜產品保存 callback 與 flush 的實際程式證據

日期：2026-12-25（UTC+8）
Repository：SRVSZiwei/zzz-54score-aitoai
Branch：audit/w0-rupture-delta-continuation-2026-12-21

## 本次重新讀取的基線

- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- 與 main 比較：diverged；ahead 1072／behind 2（本次讀取時）。
- v70 FIX8 未讀寫修改；main 未修改；未 merge／deploy／publish。
- 停止 BAT／PY runner；本補充稽核不要求負責人執行任何 BAT／PY。

## 1. 直接從唯一產品 HTML 讀到的程式事實

### 1.1 flushPendingSaves 的成功狀態存在假陽性

實際函式位於產品 HTML 約字元位置 372,948：

- 只要不是 shared snapshot 且 read-block flags 未阻擋，就先執行：
  - `desktopDiskSaveLastOk = true`
  - `linkedFileSaveLastOk = true`
- 接著呼叫 `syncDesktopDiskSave()`，但該函式不回傳可供 flush 判斷的逐目的地結果。
- 若沒有 Native API 或沒有 Linked handle，兩個 last-ok 旗標仍可能維持 true。
- 等待 `desktopDiskSaveChain` 與 `linkedFileSaveChain` 後，以兩個歷史旗標 AND 作為結果。
- Browser localStorage 本次 setItem 結果未納入 flush 回傳值。
- 函式沒有本身的 deadline；Native promise 若一直 pending，flush 也會一直 pending。

判定：目前 boolean 不是本次 attempt 的完整保存結果，不能證明 Browser／Native／Linked 實際目的地都已成功。

### 1.2 Browser 寫入錯誤不會回傳給上層

- `saveStorage()` 的 Box `localStorage.setItem` catch 只呼叫 `warnStorageWriteFailure()`，之後仍執行 `savePrefs()`。
- `savePrefs()`、`saveNotes()`、`savePortraits()` 亦以警告處理 Browser 寫入錯誤，沒有把本次 Browser destination result 回傳給共同呼叫端。
- `savePortraits()` 超過容量門檻時顯示警告，但後續仍呼叫 `syncDesktopDiskSave()`；呼叫端無法取得 Browser portraits 是否寫入。

判定：Browser 寫入失敗與其他目的地成功可能被分開處理，卻沒有統一的本次 attempt 結果物件。

### 1.3 JSON import callback 已有直接執行測試證據

既有測試檔：
`docs/testing/2026-12-23-v71-CB01-production-callback-vm.test.mjs`
Blob SHA：`1ff21aebfc48d380f122a2636edd11115f75325f`

測試直接抽取唯一產品 HTML 的 `btn-io-confirm` callback，於 Node VM 執行 callback（不是完整瀏覽器）：

- CB01-P02：Browser Box 寫入拋出 QuotaExceededError 後，callback 仍呼叫 desktop sync 並顯示匯入成功。
- CB01-P03：Native／Linked sync promise pending 時，callback 仍顯示匯入成功。
- CB01-P04：無效 JSON 在任何 destination write／sync 前退出。
- CB01-P05：套用／render 發生例外時會回滾記憶體，且不執行 Browser write。
- 測試檔後續還包含各 Browser section write failure 的測項；這是 synthetic VM 行為，不是實體瀏覽器 durability。

判定：CB01 的「Browser write 失敗仍顯示匯入成功」不是單純猜測，而是實際 production callback 在 VM mock 中可重現的問題；仍未修復。

## 2. 為何本輪不直接修改產品保存流程

這些問題觸及 WP-18／WP-24 尚未完整核定的正式行為：

- WP-18 A1／B1／C2 選項已填答，但正式核定結果欄仍未勾選；主要來源如何持續選定，以及主要來源讀取失敗時的停止範圍仍待明確化。
- WP-24 A2／B3／C3／D1 與 B3 子問題已填答，但正式核定結果欄仍未勾選；A2 依賴 WP-18 A1。
- P0 §9.6／WP-15 未知角色 ID、未知欄位與 schema／legacy mapping 尚未核定。
- Empty Box 可能是合法備份；匯入空 Box 是否清空既有資料的政策尚未核定。

因此本輪不自行決定主要目的地、是否回滾、哪些 destination 必要、成功提示條件、close 行為、未知欄位處置或 Empty Box 清空規則。這些限制是玩家資料保護，不是技術工作已完成。

## 3. 下一個可執行的技術工作包（不要求負責人操作 BAT）

核定完成後，唯一產品 HTML 的修復應以單次 attempt 為單位，避免沿用歷史 last-ok：

1. 將 Browser 各 key、Native、Linked 分別記錄 queued／writing／succeeded／failed／blocked／not_attempted／not_applicable。
2. `saveStorage`、`savePrefs`、`saveNotes`、`savePortraits` 的 Browser write 需回傳本次結果；不能只顯示 toast。
3. `syncDesktopDiskSave` 需回傳 Native／Linked 本次排程與完成結果；不得將「沒有目的地」當成成功。
4. flush 只能彙總本次 attempt；不得先把 last-ok 設為 true，也不得將 shared snapshot、readonly、無目的地與實際寫入成功混為一談。
5. JSON import／Linked bind／Native hydrate 使用同一結果彙總介面；成功提示必須依核定政策及該次目的地結果產生。
6. 保留每個目的地錯誤、必要時提供重試；不在沒有核定前改變資料格式或覆寫政策。
7. 對抽取出的 production callback 建立 VM regression；再分別做 Chromium FSA、Windows／WebView2 實機驗收。VM PASS 不得冒充實機通過。

## 4. 狀態

- 已完成：本次重新讀取產品 HTML、確認 SHA、重新比對 main／branch、讀取 WP-18／WP-24 核定單。
- 已完成：保存 callback／flush 的精確程式證據整理。
- 已有測試證據：CB01 production callback VM 可重現 Browser write failure／pending sync 下仍顯示成功。
- 尚未完成：產品程式修復、全量 54 詞／角色／職業驗收、Chromium FSA 真實測試、Windows／WebView2 實機、Google Sites 驗收。
- 本輪後續已修改唯一產品 HTML，產品版號先遞增為 v70.16，後續警告樣式補正為 v70.17；變更內容與 SHA 以 7-15 PEN 修正紀錄及 GitHub 最新檔案為準。
- 沒有部署、發布或合併。


## 5. 7-15 後續實際產品修正（v70.16）

經核對 S 級驅動盤副詞條 PEN 每次強化增量為 +9，產品中有 PEN 欄位的角色設定仍以 `step: 1` 接受任意整數；例如 17 可輸入，但若該數字只代表 S 級驅動盤 PEN 副詞條累加，17 不是 +9 的整數倍。參考：Prydwen 的 Drive Disks Stats 副詞條表（S Rank PEN +9）。

為避免把可能含其他來源的總值直接拒絕，本次採取「警告、不改值、不改分數」：
- 單人評分的 54 詞極限模式，若角色有 PEN 欄位且輸入值不是 9 的整數倍，顯示繁中／英文／日文提醒。
- 提醒玩家拆分確認來源；不自動四捨五入、不拒絕輸入、不改變評分公式。
- 產品顯示版號遞增為 v70.16。
- 修改前完整 HTML 已備份：`mailbox/02-GPT-6/2026-12-25_7-15_v70.16_穿透值輸入提示修正前完整產品備份.html`，其 Blob SHA 與舊產品一致：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。
- 修改後v70.16 產品 Blob SHA：`74260be160651f82228484229b71ac7f9674c4da`；後續 v70.17 將警告文字納入警告樣式判斷，最新 Blob SHA：`72e7a619e29bde7b5b5265e972833f3a80ff8dc5`。
- 新增 6 個 production snippet VM tests：`docs/testing/2026-12-25-v70-16-pen-roll-integrity.test.mjs`，Blob SHA：`eb8b849f5f8923f16067747dd4edf86510b5cfe6`。
- 已直接從最新產品 HTML 擷取上述 production warning block，在隔離 JavaScript 執行環境實際執行 6 個案例：17 提示、18 不提示、非 PEN 角色不提示、非 extreme 模式不提示、英文、日文，6/6 PASS；並確認 17 不改輸入值與分數。這不是完整頁面瀏覽器測試。
- Node.js 測試檔已提交，但目前沒有對應 GitHub Actions run；尚未在 Node.js runtime 執行整個 `node --test docs/testing/2026-12-25-v70-16-pen-roll-integrity.test.mjs` 測試檔。
- 這是提醒性修正，不是全角色 54 詞合法性驗收，也不代表穿透值 17 的來源已被完全拆解。

- v70.17 另修正警告樣式判斷，避免顯示非 9 倍數提醒卻仍套用綠色成功樣式；以最新產品原始碼抽取 regex 驗證，提醒文字會命中警告條件。修改前 v70.16 完整 HTML 備份 Blob SHA：`74260be160651f82228484229b71ac7f9674c4da`。
