# v71 CB-01 JSON import 保存鏈與提示覆蓋續查

- 日期：2026-12-23（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 開始基線 HEAD：`c911dd0be98f87c5e7722cf9796478aa6385fcfa`
- 本輪開始備份 commit：`902c3322d70f77c78a32608eb337963a03877845`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- CB-01 production callback VM harness Blob SHA：`1ff21aebfc48d380f122a2636edd11115f75325f`
- CB-01 static probe Blob SHA：`f30f500fb7235e9dc625d3d5f5a026643ce1ad21`
- P0 execution plan Blob SHA：`512c14ac30b269d8c9a7275bf04455189a0c54eb`
- Owner decision request Blob SHA：`00b7a83754b64e944ae7248a6b89a57cc5ea1975`
- WP-18／WP-24 result-contract proposal Blob SHA：`c2da4eb0969d55d927ef17eea8e0ae138fd86229`
- DECISIONS Blob SHA：`726da131dbb6575f6eaafd90219979863d19d61e`

## 1. 實際產品程式追查

以下皆直接從上述產品 HTML Blob 讀取，並依實際函式／callback 邊界擷取，不是只看測試 mock。

### 1.1 JSON import callback

- callback marker：`document.getElementById('btn-io-confirm')?.addEventListener('click', () => {`
- 在 Browser Box／notes／portraits／prefs／lang 的 `localStorage.setItem()` 各自 catch 中，只呼叫 `warnStorageWriteFailure()`；沒有建立逐 key 結果、沒有把失敗旗標回傳給 import operation。
- Browser write catch 不會設定 `boxStorageReadBlocked`／`notesStorageReadBlocked`／`portraitsStorageReadBlocked`／`prefsStorageReadBlocked`，所以後面的 read-blocked guard 不會因為本次 quota／SecurityError 自動阻止 Native／Linked sync。
- callback 之後呼叫 `syncDesktopDiskSave();`，沒有 `await`，也沒有接收 return value。
- 隨後同步關閉 `io-modal` 並呼叫成功 toast；因此成功提示不等待 Native Promise settle 或 Linked debounce／close。

### 1.2 真實 Browser write warning 與 toast 行為

- `warnStorageWriteFailure()` 使用全域 `storageBlockedWarned` 去重；第一次觸發時呼叫 `showShareToast()`，顯示「瀏覽器本機儲存空間已滿或遭限制，請匯出 JSON 備份資料」。
- 此函式不回傳結果、不設定本次 import 的失敗狀態、不阻止其他目的地排程。
- `showShareToast(msg)` 只取得單一 `#share-toast` 元素，直接執行 `el.textContent = msg`、顯示元素，並設定 2,600ms 後隱藏；沒有佇列或訊息堆疊。
- 因 import callback 先同步呼叫 Browser write warning，之後再同步呼叫「匯入成功」toast，後者會直接覆寫同一個 toast 元素的文字。故 Browser write failure warning 會被緊接著的 import-success message 蓋掉，無法作為持續可見的失敗提示。
- 這個結論是從實際呼叫順序與單一 DOM toast 實作推導；未做真人視覺／瀏覽器實機測試。

### 1.3 真實 Native／Linked save chain

- `syncDesktopDiskSave()` 不回傳 Promise 或結果物件。
- 若 `window.pywebview.api.write_save` 存在，才把 `nativeApi.write_save(payloadStr)` 串入 `desktopDiskSaveChain`；成功／失敗更新歷史旗標。catch 會將失敗轉為 toast，並吞掉 rejection。
- 若沒有 Native API，該 Native 寫入分支不執行；沒有因此產生「保存成功」回覆。
- 若 `linkedFileHandle` 存在，先設定 250ms timer，之後才呼叫 `queueLinkedFileWrite()`。Linked 真正完成需經過 `createWritable()`、`write()`、`close()`；失敗時嘗試 abort，catch 更新歷史旗標並顯示 warning，但不向 import callback 回傳結果。
- 因此 import success toast 可能先於 Native 寫入完成，也必然先於新排入的 Linked debounce 寫入開始。Linked handle 不存在時，Linked 分支不執行。

### 1.4 flush 與 import 的關係

- `flushPendingSaves()` 是另一條 async 路徑：會等待 Native／Linked chain；但 JSON import callback 本身沒有呼叫它。
- 現有 flush 會在非-blocked 分支先重設 `desktopDiskSaveLastOk`／`linkedFileSaveLastOk`，再呼叫 `syncDesktopDiskSave()`，最後回傳兩個旗標 AND；Browser localStorage key 的當次結果不包含在該回傳值中。
- 本報告不把 flush 的其他缺陷合併成新的正式 Bug 編號；只記錄其與 import callback 的分離關係，後續應依既有 WP-24 追蹤。

## 2. CB-01 測試本身的證據界線

- CB-01 VM harness 擷取實際產品 import callback，但將 `syncDesktopDiskSave` 替換成 synthetic stub；沒有執行上節的真實 Native／Linked chain。
- P03 的 pending Promise 是 stub 人工回傳的永不完成 Promise。它可證明 import callback 不等待 stub 回傳值，但真實 `syncDesktopDiskSave()` 本身不回傳 Promise，因此 P03 不可解讀為已驗證真實 Native／Linked chain pending 行為。
- Harness 的 `showShareToast` 只把訊息 append 到 events 陣列，沒有模擬產品的單一 `#share-toast` DOM 元素覆寫行為。因此既有 P02／P07 可以證明 warning 與 success call 都發生，卻不能證明 warning 對使用者仍然可見；本報告以實際產品函式補上這段靜態證據。
- 13/13 PASS 仍代表 harness 的斷言通過，其中多個斷言刻意確認已知缺陷行為；不代表產品修復。

## 3. 對 F-223／WP-16 與相關工作包的判定

1. F-223／WP-16：維持未修復。新增明確證據：Browser destination write failure 只顯示短暫 warning，後續 import success toast 覆寫同一提示；本次操作結果沒有逐目的地回傳。
2. WP-18：Native／Linked／Browser 的各自結果與部分失敗政策仍需負責人核定；本次沒有決定哪個目的地優先，也沒有決定失敗後 rollback／continue policy。
3. WP-24：import callback 不 await Native chain／Linked debounce，也不使用 flush result；但本報告不推定 close gate 政策。
4. WP-15／P0 §9.6：schemaVersion、未知角色／欄位策略仍待核定，不得因本次發現自行改變資料格式或 sanitizer。
5. WP-16 Empty Box：合法空 Box 清空非空 Box 的確認政策仍待核定，不在本次更改。
6. Owner decision request 的 D15／D16／D18／WP-24 項目仍標示待負責人核定；DECISIONS 未找到相應核定紀錄。沉默、GO、測試通過都不構成核准。

## 4. 建議的下一個隔離測試方向（不改產品）

- 以實際產品 `warnStorageWriteFailure` 與 `showShareToast` 函式建立 DOM-faithful synthetic toast fixture，斷言 Browser write warning 後的 import success message 是否覆蓋前者。
- 另將 `syncDesktopDiskSave`、`queueLinkedFileWrite`、`flushPendingSaves` 各自獨立擷取到隔離 VM；分別注入 Native API absent／resolve／reject／pending，以及 Linked handle absent／delayed close／write reject／abort reject。
- 每個測試必須標明哪些函式是真實擷取、哪些依賴是 synthetic；不可再用 stub pending Promise 宣稱真實保存鏈已執行。
- 不新增產品 payload 欄位、不選定 partial failure policy、不改 Native／Linked／Browser source authority、不改 close gate。
- 真實 Chromium localStorage quota／SecurityError、File System Access API、Windows／WebView2 與實體磁碟仍須另行驗證；若涉及 Google Sites 線上檢驗，依 D-026 先交接 1-2 並通知負責人。

## 5. 驗收界線

- 已完成：實際 callback、warning、toast、sync、Native chain、Linked debounce、flush 的原始產品程式靜態追查；對照 CB-01 harness／static probe；確認 owner decision request 與 P0 §9.6 未核定狀態。
- 靜態確認：Browser warning 被 success toast 覆寫的呼叫順序；Native／Linked 結果不回傳至 import callback；真實 sync 函式沒有 Promise return。
- 未執行：本輪尚未新增或執行 DOM-faithful toast test、真實 sync-chain VM test。
- 未驗證：Chromium、Windows／WebView2、真實 localStorage quota、真實 Native bridge、File System Access API、實體磁碟 durability。
- 未修改：產品 HTML、Builder、BAT、EXE、v70 FIX8、存檔格式、玩家資料、main、Google Sites；未 merge／deploy／publish。
- 本報告是靜態追查，不是修復驗收。
