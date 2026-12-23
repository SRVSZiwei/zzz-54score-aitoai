# 2026-12-24｜GPT-6 7-12 接續稽核：Linked bind 首次保存完成訊息界線

## 1. 本輪範圍

接續 7-12，唯讀追查「已讀取並綁定本機自動存檔」是否代表首次自動保存已完成。只檢查唯一產品主程式、既有 callback harness、真實保存排程函式及既有 CI 證據；不修改產品行為、不變更存檔格式、不推定未核定政策。

## 2. Repository 基線

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 查核基線 HEAD：`08d97e711b71e1c4258c3e0f50b8a1bb1531d6bb`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged，ahead 867／behind 2；未合併。
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- Product Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`（本輪未修改）。
- 7-12 CI 回讀報告 Blob SHA：`4df2f96d291dbc67a8c423550c501fb048d58650`。
- CB-05／CB-06 callback VM harness Blob SHA：`7555d62a1ff8f5117aae796f8e33787d8694ca28`。
- Exact save-chain integration harness Blob SHA：`1b9e71c694b07b591426e56a1edda958cdc56a75`。
- Workflow Blob SHA：`81e2a2777dff19b45b6e9109e8a68997109e696a`。

## 3. 產品原始程式追查

### 3.1 既有非空 JSON 的綁定 callback

原始 callback marker：`btn-bind-local-save`。

實際順序如下：

1. 呼叫 `showSaveFilePicker()` 取得使用者選取的 FileSystemFileHandle。
2. 呼叫 `handle.getFile()`、`file.text()`，解析 JSON 並驗證／整理資料。
3. 將資料套用至目前執行狀態；失敗時回復既有狀態。
4. 將 `linkedFileHandle = handle` 設為後續寫入目標。
5. 呼叫 `saveStorage()`。
6. 緊接著顯示「已讀取並綁定本機自動存檔！」並開啟桌面視窗。
7. callback 沒有 await 首次 Linked writer 的 write／close，也沒有 await `flushPendingSaves()`。

### 3.2 saveStorage 到 Linked writer 的實際路徑

- `saveStorage()` 是同步函式；通過 read-blocked guard 後寫 Browser Box，接著呼叫 `savePrefs()`。
- `savePrefs()` 是同步函式；寫 Browser Prefs 後呼叫 `syncDesktopDiskSave()`。
- `syncDesktopDiskSave()` 會建立 payload。若存在 `linkedFileHandle`，它先設定 250ms timer；timer 到期才呼叫 `queueLinkedFileWrite()`。
- `queueLinkedFileWrite()` 才依序執行 `createWritable()`、`write(payloadStr)`、`close()`；失敗時嘗試 abort，並更新 `linkedFileSaveLastOk`。
- `syncDesktopDiskSave()` 沒有回傳 Promise／保存結果給 bind callback。
- 因此 callback 的成功提示發生在 Linked write/close 完成之前，屬於「已讀取並設定綁定目標」的提示，不是 durable save 完成回執。

### 3.3 read-blocked 路徑的額外風險

若任一 `boxStorageReadBlocked`、`notesStorageReadBlocked`、`portraitsStorageReadBlocked`、`prefsStorageReadBlocked` 為 true，`saveStorage()` 會顯示暫停自動寫入警告並直接 return。

但 bind callback 在呼叫 `saveStorage()` 後沒有檢查其結果（該函式也沒有回傳結果），仍會顯示「已讀取並綁定本機自動存檔！」並開啟視窗。

這與「writer close 尚 pending」是不同情境：
- pending 情境：保存排程已啟動，但 writer 尚未完成。
- blocked 情境：保存入口可能直接停止，尚未排入首次保存，callback 仍顯示綁定成功。

兩者不可混成同一個缺陷敘述。

### 3.4 空白檔案初始化路徑

空白檔案經使用者確認後，callback 設定 handle、清除部分 Box read-blocked 狀態，呼叫 `syncDesktopDiskSave()`，隨即顯示「已綁定本機自動存檔，往後修改即時寫入！」。同樣沒有等待首次 writer close。此路徑文案是「已綁定」，仍不是保存完成回執。

## 4. 既有測試與 CI 證據界線

Run #114：
- Run ID：`51406645439`
- 執行 commit：`549cd74c6a17052476fa8c502b8e21b8df5a8576`
- 結果：SUCCESS
- Artifact ID：`17693283154`
- Artifact SHA-256：`434a4f7a30133c86a60f72d19a4e7c5284378277b72daada3f44ac3097536efb`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51406645439

原始 log 結果：
- Exact production save-chain integration：4/4 PASS。
- CB-05／CB-06 production callback VM：12/12 PASS。
- CB-01 production import callback VM：13/13 PASS。

重要解讀：
- CB05-02 已直接觀察到「已讀取並綁定」toast 出現時，synthetic Linked close 尚 pending。
- 4/4 integration 第一案例的 flush 是測試程式在 callback 後另外呼叫；不是產品 callback 自己呼叫。
- 測試通過代表目前程式行為符合測試斷言，不代表這種提示時序符合產品需求，也不代表已完成首次保存。
- 以上均為 GitHub Actions Ubuntu／Node VM 與 synthetic DOM／Storage／FileSystem handle；不是 Chrome／Edge 真實瀏覽器或實體磁碟驗收。

## 5. 本輪判定

**已確認的程式行為**
1. 既有 JSON 綁定 callback 不等待首次 Linked save close。
2. Linked save 透過 250ms debounce 排程，且 `syncDesktopDiskSave()` 不回傳結果供 callback 判斷。
3. callback 在保存完成前顯示「已讀取並綁定」。
4. read-blocked guard 可使 `saveStorage()` 提前 return，但 callback 仍會顯示綁定成功提示。
5. 空白檔初始化路徑也不等待首次 writer close。

**不應誤判**
- 不把「綁定成功」直接寫成「首次保存成功」。
- 不把 toast pending 當成 writer close 已成功。
- 不因 Run #114 的 PASS 關閉缺陷。
- 不推定應該把 callback 改成等待、改 toast 文案或改保存政策；這些涉及產品需求及 WP-18／WP-24 結果契約，需依正式決策核定。

## 6. 待辦建議（僅稽核建議，非已核准產品規格）

1. 將狀態分成「檔案已讀取／綁定目標已設定」與「首次保存已完成」兩個可觀察結果。
2. 建立 callback 專用測試，分別覆蓋：正常 writer close、close pending、createWritable failure、write failure、close failure、read-blocked guard。
3. 測試必須斷言每種情況下 callback 的 UI 訊息與保存結果是否一致；測試不可自行額外 flush 後，反稱產品 callback 等待完成。
4. 在 WP-18／WP-24 與 owner policy 核定前，只提出可回退方案，不修改正式產品行為或存檔格式。
5. 真實 Chromium／Edge File System Access API、Windows／WebView2、實體磁碟 durability 仍需獨立實測。

## 7. 專案保護

- 本輪只新增稽核文件；未修改產品 HTML、Builder、BAT、EXE、v70 FIX8、正式存檔格式或玩家資料。
- 未修改 main；未 merge、deploy、publish 或更新 Google Sites。
- 沒有宣稱本輪實機測試或完成 20 分鐘計時。
- WP-15／WP-16／WP-18／WP-24 及 Empty Box 政策仍依原核定狀態，不因本報告視為已核准。


## 8. 7-12 後續：首次保存結果矩陣擴充（2026-12-24）

### 8.1 新增測試案例

既有整合 harness `docs/testing/2026-12-24-v71-CB05-CB06-linked-bind-real-save-chain-integration.test.mjs` 已擴充，保留真實產品 callback／saveStorage／savePrefs／syncDesktopDiskSave／queueLinkedFileWrite／flushPendingSaves 函式擷取，新增 5 個案例：

- CB05-03：不由測試額外呼叫 flush；直接執行產品 callback 排入的 debounce timer，證明 callback 先顯示綁定提示，之後才執行首次 writer close。
- CB05-04：保留缺少 prefs 區塊的匯入 fixture，讓 prefs read-blocked guard 不會被匯入資料清除；檢查 guard 擋下首次寫入時 callback 仍顯示綁定提示。
- CB06-03：真實產品 Linked writer 的 createWritable 失敗。
- CB06-04：真實產品 Linked writer 的 write 失敗及 abort。
- CB06-05：真實產品 Linked writer 的 close 失敗及 abort。

測試不接觸玩家資料；File System Access、Storage、DOM 與 timer 均為 synthetic。

### 8.2 Run #115 首次執行結果（失敗，已定位為測試 fixture 問題）

- Run ID：`51409089666`
- Run number：115
- 執行 commit：`805e543162d829869140757df4c34f843030997d`
- Job ID：`158848187866`
- 結果：FAIL
- Artifact ID：`17693448462`
- Artifact SHA-256：`bc1f9ac5562e4194e48135769a436228a8ba21cef02755cb7beca2c5dd8c4360`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51409089666

該次整合 harness 為 9 tests：8 PASS、1 FAIL。唯一失敗是 CB05-04 的測試 fixture：雖然 setup 已設定 `prefsStorageReadBlocked=true`，但測試 JSON 仍包含 `prefs` 區塊，產品 callback 會依既有邏輯解除該區塊的 read-blocked 狀態，故測試沒有真正進入預期 guard。這是測試資料設計錯誤，不是產品行為失敗，也不能當成 guard 已被產品繞過的證據。

### 8.3 已提交的 fixture 修正與驗證狀態

- Commit `39e82f8a7b3e53ea887468fe2fd1152846410f92`：setup 新增 `raw` fixture 參數，並讓 CB05-04 使用不含 prefs 區塊的 JSON。
- Commit `3dd367ab56881e8fc7cfbe2d7418edfdeda431fd`：修正 setup 的 getFile().text()，確實讀取 `raw` fixture。
- 最新測試 Blob SHA：`b50450828439eab8855e6d18e9976854778e164f`。
- Workflow 文件註記 Commit：`dcc2732ad3e7f212838027725b96847989ebc2a7`。
- Workflow Blob SHA：`39b20a5a61d4c9cbaca3a1b5240f33d781f86c0b`。
- 上述修正後版本尚未取得新的 GitHub Actions Run 證據；不可將 9/9 寫成 PASS。Run #115 仍是舊 fixture 版本的 FAIL。
- 目前不能以該次失敗否定產品 guard；也不能在沒有重跑證據前宣稱 fixture 修正已通過。

### 8.4 本輪結束 Repository 狀態

- main：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged，ahead 873／behind 2。
- 產品 HTML Blob SHA 仍為 `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。
- 測試 harness Blob SHA：`b50450828439eab8855e6d18e9976854778e164f`。
- Workflow Blob SHA：`39b20a5a61d4c9cbaca3a1b5240f33d781f86c0b`。
- 本輪仍未修改產品 HTML、Builder、BAT、EXE、v70 FIX8、存檔格式、玩家資料、main 或 Google Sites；沒有 merge／deploy／publish。


## 9. Run #116 修正後 CI 驗證（成功）

- Run ID：`51409234097`
- Run number：116
- 執行 commit：`3dd367ab56881e8fc7cfbe2d7418edfdeda431fd`
- Job ID：`158848699582`
- Job 結果：SUCCESS
- Artifact ID：`17695626733`
- Artifact SHA-256：`961aa169eb5990a8f184774d8622378b279f731c1177179192d21991521cb8ec`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51409234097

修正後 exact production save-chain integration harness：
- 9 tests
- 9 PASS
- 0 FAIL
- Exit code 0

CB05-03 至 CB06-05 新增案例全部 PASS。特別確認：
1. 產品 callback 自己只排入 debounce timer；綁定提示先出現，測試直接觸發產品 timer 後，首次 writer 才 create／write／close。
2. 缺少 prefs 區塊的 fixture 確實讓 prefs read-blocked guard 生效；沒有首次 Linked writer，但 callback 仍顯示綁定成功提示。
3. createWritable、write、close 三種 writer failure 均被產品 queue 記錄為失敗；write／close 失敗會嘗試 abort；錯誤提示在原本綁定提示之後出現。

這些 PASS 是 Node VM＋synthetic DOM／Storage／File System handle 對真實產品函式的自動化測試，不是實際瀏覽器、作業系統 picker、權限、實體磁碟 durability 或玩家存檔測試。Run #115 的失敗屬於舊 fixture 版本；Run #116 使用修正後 fixture 並通過，兩次結果都保留，不覆寫歷史。


## 10. 空白 JSON 初始化入口補充測試（待 CI）

另新增 CB05-06，獨立覆蓋空白 JSON 初始化路徑：
- 選取空白檔並確認初始化後，產品 callback 直接設定 `linkedFileHandle`、呼叫 `syncDesktopDiskSave()` 並顯示「已綁定本機自動存檔，往後修改即時寫入！」。
- 新測試檢查首次 writer 尚未開始時 toast 已出現；直接執行產品排入的 debounce timer 後，再確認 write／close 完成。
- 測試 Blob SHA：`2ee9f709f24a326e3971691bb5100bfea3c0b02e`。
- Workflow Blob SHA：`1696c7f640a416387a15073e1e3bb4a1b38791cd`。
- 此新增案例是在 Run #116（9/9 PASS）之後加入；尚未取得包含 CB05-06 的新 CI run，因此不能把新案例算入 9/9，也不能宣稱此案例已 PASS。
- 此為額外路徑覆蓋，不修改產品程式。


## 11. Run #122：完整 AUD-01／AUD-02 CI 與 11 項保存鏈矩陣通過

- Run ID：`51409953102`
- Run number：122
- 執行 commit：`bbeb4f1e859c068a5d98bf4ef63d3b3d6a4246a5`
- Job ID：`158851215657`
- Job：SUCCESS；所有 workflow steps 完成，最後 exit-code gate SUCCESS。
- Artifact ID：`17695900515`
- Artifact 名稱：`v71-aud01-aud02-audit-bbeb4f1e859c068a5d98bf4ef63d3b3d6a4246a5`
- Artifact 大小：11,317 bytes
- Artifact SHA-256：`eb59d122f21b3b98aa9c92dd6f68d895d56ebf4a4038eb4e5d21fee7afc61beb`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51409953102

本次 exact production save-chain integration harness：
- 11 tests
- 11 PASS
- 0 FAIL
- Exit code 0

新增兩項均已由 Run #122 實際執行並通過：
- CB05-06：空白 JSON 初始化先顯示「已綁定」提示，首次 Linked writer 在 debounce 後才 write／close。
- CB05-07：空白 JSON 初始化首次 write 失敗時，仍先顯示「已綁定」提示；後續 write failure 使 save state 為 false、執行 abort，並顯示更新失敗警告。

Run #122 也執行 workflow 中所有既有稽核工作，log exit-code gate 全數為 0：
- AUD-01／AUD-02 probes
- Empty Box runtime
- Native hydrate Browser-write failure
- Linked bind corruption-state
- Linked write／close／abort
- Save／flush destination-result
- Combined Browser／Native／Linked destination fault matrix
- JSON import Browser destination
- WP18／WP24 result-contract model
- Python production save guards
- Node HTML save guards
- CB-01 production import callback VM
- CB-05／CB-06 production bind callback VM
- CB-05／CB-06 exact production save-chain integration

這些是 GitHub Actions Ubuntu runner 上的 Python／Node 自動化與 synthetic VM／API 測試；不是操作者本機 Chrome／Edge 原生 picker、Windows／WebView2、實體磁碟 durability 或玩家存檔實機驗收。Workflow 顯示的 actions Node 20 deprecated warning 是環境相容性警告；本次所有 steps 與最終 gate 均 SUCCESS。

Run #122 URL 與 artifact digest 是本輪新增證據；不覆寫 Run #115 的失敗或 Run #116 的 9/9 PASS 歷史。


## 12. Run #124：空白 JSON 首次保存完整成功／失敗矩陣通過

- Run ID：`51410189800`
- Run number：124
- 執行 commit：`765f8381c5b00785157bf345efac5470ce8ccbeb`
- Job ID：`158852041472`
- Job：SUCCESS；所有 steps 完成，最終 exit-code gate SUCCESS。
- Artifact ID：`17693544984`
- Artifact 名稱：`v71-aud01-aud02-audit-765f8381c5b00785157bf345efac5470ce8ccbeb`
- Artifact 大小：11,374 bytes
- Artifact SHA-256：`9c2d6277bf9cca8f46ba2f219f5134cc4fa9127a9eedc2fb0d6fd24c471f0b7a`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51410189800

Exact production save-chain integration：
- 13 tests
- 13 PASS
- 0 FAIL
- Exit code 0

新增空白 JSON 初始化案例：
- CB05-06：首次 writer 正常 write／close，綁定提示先於首次 close。
- CB05-07：首次 write 失敗，保存狀態 false、abort，錯誤警告後出現。
- CB05-08：首次 createWritable 失敗，保存狀態 false，未出現 close-done，錯誤警告後出現。
- CB05-09：首次 close 失敗，保存狀態 false、abort，錯誤警告後出現。

Run #124 的 workflow 全套 AUD-01／AUD-02 及既有保存鏈測試全部完成，14 個 exit-code gate 均為 0。此為 GitHub Actions Ubuntu／Node／Python 自動化與 synthetic DOM／Storage／FileSystem API；不是 Chrome／Edge 真實 picker、權限、Windows／WebView2、實體磁碟 durability 或玩家資料實機驗收。Run #115、#116、#122、#124 的歷史結果全部保留。

Run #124 對應測試 Blob SHA：`6977449268106846e2bda4c2880d7cd2b0b2a0f6`。


### 12.1 Run #124 artifact ZIP 下載後獨立核對

- Artifact 已下載到本次執行環境並解壓檢查；ZIP SHA-256 實算為 `9c2d6277bf9cca8f46ba2f219f5134cc4fa9127a9eedc2fb0d6fd24c471f0b7a`，與 GitHub Artifact metadata digest 完全一致。
- ZIP 內共 15 個檔案，包括 14 份測試／環境紀錄及 1 組整合測試 log。
- `cb05-cb06-real-save-chain-integration.log` 原始 TAP log 明確記錄 CB05-06、CB05-07、CB05-08、CB05-09 分別為 ok 10 至 ok 13，總計 13 tests／13 pass／0 fail。
- `cb01-production-callback-vm.log` 另記錄 13 tests／13 pass／0 fail。
- 其他 workflow harness 的 exit code 已在 Run #124 job log 中逐項列出，14 個 gate 均為 0。
- 這是對已上傳 CI Artifact 的下載後獨立 digest／內容核對；仍不擴張成真實瀏覽器或實體磁碟驗收。


### 12.2 Run #124 四份 TAP log 的總數複核

從已解壓的 Artifact 逐份讀取 TAP summary：
- CB-01 production callback VM：13／13 PASS。
- CB-05／CB-06 production bind callback VM：12／12 PASS。
- CB-05／CB-06 exact production save-chain integration：13／13 PASS。
- WP18／WP24 result-contract model：19／19 PASS。

四份 TAP log 合計 57 tests、57 PASS、0 FAIL。這個 57 是上述四份有 TAP summary 的 Node 測試套件加總，不代表整個 workflow 只有 57 個檢查；AUD probes、Python suites 與其他 runtime harness 另以 exit-code gate 記錄，均為 0。


## 13. Run #127：空白初始化取消、格式錯誤及 Picker 取消防護測試

- Run ID：`51410817614`
- Run number：127
- 執行 commit：`8f3ef284e7f1b90f1fe12f365749915031bfd4ae`
- Job ID：`158854197818`
- Job：SUCCESS；14 個 workflow exit-code gate 均為 0。
- Artifact ID：`17694043790`
- Artifact 大小：11,508 bytes
- Artifact SHA-256：`d221828348f3d8d9f57651dc3e3300f2837459cb4625c48936012e03a57db002`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51410817614

Exact production save-chain integration：16 tests／16 PASS／0 FAIL／exit code 0。

新增 CB05-10 至 CB05-12：
- CB05-10：使用者拒絕初始化空白 JSON；不得設定 linked handle、排入 writer、寫 Browser storage 或顯示綁定成功提示。
- CB05-11：既有 JSON 格式錯誤；不得綁定、排入保存或寫 Browser recovery copy，並顯示「JSON 綁定失敗，原有存檔未更動」。
- CB05-12：使用者取消原生 picker（AbortError）；不得設定 linked handle、排入保存或寫入 Browser storage。

這三項是 Node VM 對真實產品 callback／保存函式的 synthetic 測試，並非實際 OS picker 操作。Run #127 成功不代表新加入的 CB05-13／14 已測；該兩項另在後續 Run #129 等待驗證。


## 14. Run #129：保留舊綁定目標的失敗切換案例通過

- Run ID：`51410911781`
- Run number：129
- 執行 commit：`fff099fcc06b9dd8e7f782cf6c4a90f63360c121`
- Job ID：`158854523331`
- Job：SUCCESS；14 個 workflow exit-code gate 均為 0。
- Artifact ID：`17694328667`
- Artifact 大小：11,576 bytes
- Artifact SHA-256：`83537fdea5005ca93e366efdf15498af4fc4b94c3e961b8b2aa6b459b1eec3a3`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51410911781

Exact production save-chain integration：18 tests／18 PASS／0 FAIL／exit code 0。

新增 CB05-13／CB05-14：
- CB05-13：已有舊 JSON 綁定時，嘗試切換至格式錯誤的新 JSON；失敗後原本 linked handle 必須保留，不得安排新保存或寫入。
- CB05-14：已有舊 JSON 綁定時，取消新檔案 picker；原本 linked handle 必須保留，不得安排新保存。

Run #129 Artifact 已下載並解壓獨立核對：
- ZIP SHA-256 實算：`83537fdea5005ca93e366efdf15498af4fc4b94c3e961b8b2aa6b459b1eec3a3`，與 GitHub metadata digest 一致。
- ZIP 內 15 個檔案。
- 四份 TAP suites：CB-01 13/13、CB-05／06 callback 12/12、exact save-chain integration 18/18、WP18／WP24 result-contract model 19/19；合計 62 tests／62 PASS／0 FAIL。
- CB05-10 至 CB05-14 均在原始 TAP log 中列為 ok 14 至 ok 18。

仍然只是 CI Ubuntu／Node VM／synthetic File System Access handle 測試。保留舊綁定目標的結果不是實際使用者 OS picker／磁碟切換實測；沒有修改產品 HTML 或保存政策。


## 15. Run #131：玩家目前資料不被取消／錯誤綁定覆寫的斷言通過

- Run ID：`51411118084`
- Run number：131
- 執行 commit：`23bbc9e9e3acb8a5e7b3c5e493503fc328ce5b4d`
- Job ID：`158855245756`
- Job：SUCCESS；14 個 workflow exit-code gate 均為 0。
- Artifact ID：`17696067421`
- Artifact 大小：11,575 bytes
- Artifact SHA-256：`38eb9e28bb2571be65a393187ba3611386b98a12921d1994803fc958b93ed245`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51411118084

Exact production save-chain integration：18 tests／18 PASS／0 FAIL／exit code 0。新增的資料保護斷言確認：
- 拒絕空白 JSON 初始化時，現有記憶體 Box 不變。
- malformed JSON 不得取代現有記憶體 Box。
- malformed replacement JSON 不得覆寫現有記憶體 Box，且原 linked handle 保留。

Run #131 Artifact 已下載並解壓獨立核對：
- ZIP SHA-256 實算與 GitHub metadata 完全一致：`38eb9e28bb2571be65a393187ba3611386b98a12921d1994803fc958b93ed245`。
- ZIP 15 個檔案。
- 整合測試原始 TAP：18 tests／18 pass／0 fail；CB05-13／14 為 ok 17／18。
- 這些斷言在 Node VM synthetic fixture 中驗證現有記憶體 Box／handle 不被 callback 改動；不代表真實玩家資料或實體檔案實測。

本輪仍未修改產品 HTML、正式存檔格式、保存政策、v70 FIX8、main 或 Google Sites。


## 16. Run #133：拒絕空白替換檔時保留原綁定目標

- Run ID：`51411310993`
- Run number：133
- 執行 commit：`e9e9fab1546789f8a1dc4bab32e0c3a8f685893d`
- Job ID：`158855911716`
- Job：SUCCESS；14 個 workflow exit-code gate 均為 0。
- Artifact ID：`17695429697`
- Artifact 大小：11,615 bytes
- Artifact SHA-256：`4dfa466306432a908d14828f08fe49931e0a8b75b71314284a38c3cb5dfbd10c`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51411310993

Exact production save-chain integration：19 tests／19 PASS／0 FAIL／exit code 0。

新增 CB05-15：已有舊 JSON 綁定時，使用者選取新的空白 JSON 但拒絕初始化，必須保留舊 linked handle、目前 Box，不排入新 writer。

這項補強與 CB05-13／14 合併確認三種失敗切換情境：格式錯誤、picker 取消、拒絕空白檔初始化，都不得破壞既有綁定目標。此為 synthetic picker／handle 測試，並非實際作業系統操作。


## 17. Run #135：Preferences 還原失敗時完整回滾並保留舊綁定

- Run ID：`51411399959`
- Run number：135
- 執行 commit：`1fbb309399f3b5fb8ba322e6a243a0341030084c`
- Job ID：`158856214529`
- Job：SUCCESS；14 個 workflow exit-code gate 均為 0。
- Artifact ID：`17694754230`
- Artifact 大小：11,660 bytes
- Artifact SHA-256：`9a78e7dbdb8f7f3b6b22fb53af332fd37892164abe671831e3dba24eb00db911`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51411399959

Exact production save-chain integration：20 tests／20 PASS／0 FAIL／exit code 0。

新增 CB05-16：模擬 Preferences restore 回傳失敗，確認：
- 原 linked handle 保留。
- 原本 Box、notes、portraits 與語言狀態回滾。
- 不排入保存 timer，不建立新 writer。
- 顯示 JSON 綁定失敗提示。

Run #135 Artifact 已下載解壓：
- ZIP SHA-256 實算與 GitHub metadata 一致：`9a78e7dbdb8f7f3b6b22fb53af332fd37892164abe671831e3dba24eb00db911`。
- ZIP 15 個檔案。
- 整合 TAP log：20 tests／20 pass／0 fail；CB05-15、CB05-16 分別為 ok 19／20。
- 這是 Node VM synthetic state／handle 測試，不是實際玩家資料、OS picker 或磁碟驗收。

Run #133（19/19）與 Run #135（20/20）分別保留；Run #135 包含 CB05-15／16。沒有修改產品 HTML 或保存政策。


## 18. Run #139：讀檔失敗與兩種還原失敗均保留玩家資料

- Run ID：`51411692570`
- Run number：139
- 執行 commit：`153d6b3322f3e4b0ed9c1752498f82bc7f36334a`
- Job ID：`158857233869`
- Job：SUCCESS；14 個 workflow exit-code gate 均為 0。
- Artifact ID：`17694798914`
- Artifact 大小：11,734 bytes
- Artifact SHA-256：`3e4d9054be61a0da4d73767b2e6d577e2cc7fa04486462bb237c5abff21352cb`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51411692570

Exact production save-chain integration：22 tests／22 PASS／0 FAIL／exit code 0。

新增案例：
- CB05-17：語言套用失敗時，回滾已暫存的 Box／notes／portraits／語言狀態，保留原 linked handle，不建立新 writer。
- CB05-18：新選取的 JSON 檔讀取失敗時，保留原 linked handle 與目前 Box，不排入保存，顯示綁定失敗提示。

Run #139 Artifact 已下載解壓：
- ZIP SHA-256 實算與 GitHub metadata 一致：`3e4d9054be61a0da4d73767b2e6d577e2cc7fa04486462bb237c5abff21352cb`。
- ZIP 15 個檔案。
- 原始整合 TAP：22 tests／22 pass／0 fail；CB05-15 至 CB05-18 為 ok 19 至 ok 22。
- 仍為 Node VM synthetic state／File API 測試，非實際瀏覽器或玩家檔案驗收。

Run #135（20/20）與 Run #139（22/22）分別保留。未修改產品 HTML、存檔格式或保存政策。


## 19. 產品保存函式邊界再核對（唯讀）

產品 HTML Blob SHA 仍為 `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。重新閱讀目前原始函式後，保存結果責任如下：

| 函式 | 實際行為 | 是否把完成結果回傳給 bind callback |
|---|---|---|
| `saveStorage()` | 先檢查 Box／notes／portraits／prefs read-blocked；若阻擋則 toast 後 return。否則寫 Browser Box，失敗只警告，接著呼叫 `savePrefs()` | 否 |
| `savePrefs()` | prefs blocked 時 return；否則寫 Browser Prefs，失敗只警告，再呼叫 `syncDesktopDiskSave()` | 否 |
| `syncDesktopDiskSave()` | Native 寫入串入 `desktopDiskSaveChain`；Linked 寫入另設 250ms debounce timer，稍後呼叫 queue | 否 |
| `queueLinkedFileWrite()` | await createWritable／write／close；成功設定 `linkedFileSaveLastOk=true`，失敗 abort、設定 false 並警告 | 不回傳結果給 callback；結果保存在 chain／旗標 |
| `flushPendingSaves()` | 觸發／清除 pending timer，await Native 與 Linked chains，回傳兩個旗標的 AND | 有結果，但 bind callback 沒有呼叫 |

因此兩種 bind callback（非空 JSON restore 與空白 JSON initialization）都在首次 Linked close 前顯示綁定提示並開啟視窗。這個提示能證明 callback 已設定目標／完成讀取或初始化流程，不足以證明首次寫入完成。

另外，`saveStorage()` 的 read-blocked guard 可在不排入 Linked writer 的情況下直接 return；CB05-04 已用測試證明 callback 仍會顯示綁定提示。Browser localStorage 寫入 catch 也不回傳逐目的地失敗結果給 callback。

**結論：** 首次保存完成回報仍是待修復的產品行為問題。Run #116／122／124／127／129／131／133／135／139 的 CI 通過，只驗證目前行為與測試契約，不會把此缺陷變成已修復。正式修改仍受 WP-18／WP-24 與負責人決策限制；本輪不改 callback、toast、保存鏈或存檔格式。


## 20. Run #141：Linked 保存失敗後可恢復成功狀態

- Run ID：`51411903219`
- Run number：141
- 執行 commit：`38acf39e6913ae849777603a4a3be637607d2e0d`
- Job ID：`158857962624`
- Job：SUCCESS；14 個 workflow exit-code gate 均為 0。
- Artifact ID：`17696452291`
- Artifact 大小：11,781 bytes
- Artifact SHA-256：`a4a90e01c85e7a3ca802b256452591cabbc7d5b5b28072209755d0b8dd24d4a1`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51411903219

Exact production save-chain integration：23 tests／23 PASS／0 FAIL／exit code 0。

新增 CB06-19：先讓第一次 Linked write 失敗，確認 `linkedFileSaveLastOk=false` 與 warning flag；再使用同一個 linked target 模擬後續 write／close 成功，確認 saved flag 回到 true 且 warning flag 清除。這證明目前 queue 在一次失敗後仍可接續處理下一次成功寫入；不代表自動重試或真實磁碟成功。

Run #141 Artifact 已下載解壓：
- ZIP SHA-256 實算與 GitHub metadata 一致：`a4a90e01c85e7a3ca802b256452591cabbc7d5b5b28072209755d0b8dd24d4a1`。
- ZIP 15 個檔案。
- 原始整合 TAP：23 tests／23 pass／0 fail；CB06-19 為 ok 23。
- 全 workflow 14 個 exit-code gate 均為 0。


## 21. Run #143：Pending close 期間的保存旗標語意確認

- Run ID：`51412120189`
- Run number：143
- 執行 commit：`e235606d459211b3a3dfd073481747fb6e9af4bf`
- Job ID：`158858711321`
- Job：SUCCESS；14 個 workflow exit-code gate 均為 0。
- Artifact ID：`17696911400`
- Artifact 大小：11,820 bytes
- Artifact SHA-256：`41f398fcfa031df863f93d96f210090921a5c97f20d7d2ea5c7b246c71716a94`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51412120189

Exact production save-chain integration：24 tests／24 PASS／0 FAIL／exit code 0。

新增 CB06-20：模擬 Linked writer 的 close 尚未完成且最終失敗：
- `flushPendingSaves()` Promise 在 close pending 時仍未 settle，這部分正確等待完成。
- 但 `linkedFileSaveLastOk` 在 close pending 期間仍為 true；直到 close 失敗被 catch 後才變 false。
- flush 最後回傳 false，旗標也變 false。

**解讀：** `linkedFileSaveLastOk` 是上次完成結果／目前初始化值，不是「目前沒有保存進行中」的可靠指示器。呼叫端若只在 await flush 後讀取結果，可取得最終狀態；若在 pending 期間直接讀旗標，可能把尚未完成的寫入看成成功。這是旗標語意／UI 狀態的待處理風險，不等於 flush Promise 本身未等待。

Run #143 Artifact 已下載解壓：
- ZIP SHA-256 實算與 GitHub metadata 一致：`41f398fcfa031df863f93d96f210090921a5c97f20d7d2ea5c7b246c71716a94`。
- ZIP 15 個檔案。
- 原始整合 TAP：24 tests／24 pass／0 fail；CB06-19／20 為 ok 23／24。
- 14 個 workflow exit-code gate 均為 0。

本項為 Node VM synthetic pending Promise／handle 測試，不是實際 UI、瀏覽器或磁碟驗收；本輪未修改產品旗標、UI 或保存流程。


## 22. Run #145：Browser 儲存警告被綁定提示覆蓋的情境通過

- Run ID：`51412407517`
- Run number：145
- 執行 commit：`f309e4134e620d46cd2e39fe9a76aa8487788c56`
- Job ID：`158859704282`
- Job：SUCCESS；14 個 workflow exit-code gate 均為 0。
- Artifact ID：`17696807320`
- Artifact 大小：11,901 bytes
- Artifact SHA-256：`ad12ece2c1af882ca8cb2a0bdc744c4773591a36f9290de456f2de7c41560638`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51412407517

Exact production save-chain integration：25 tests／25 PASS／0 FAIL／exit code 0。

新增 CB06-21：
- 模擬 Browser localStorage 寫入失敗，產品先呼叫警告。
- bind callback 隨後顯示「已讀取並綁定本機自動存檔！」，在單一 toast 顯示面上取代前面的 Browser 儲存警告。
- Linked JSON writer 後續仍可成功 close，`linkedFileSaveLastOk=true`。

**解讀：** 這不是「所有保存都失敗」；是 Browser destination 失敗、Linked destination 仍可能成功，但單一 toast 只留下後來的綁定提示，玩家不一定能同時看見 Browser 警告。逐目的地結果尚未整合成持續可見的狀態。此為 synthetic toast／storage／handle 測試，未修改 UI 或保存流程。

Run #145 Artifact 已下載解壓：
- ZIP SHA-256 實算與 GitHub metadata 一致：`ad12ece2c1af882ca8cb2a0bdc744c4773591a36f9290de456f2de7c41560638`。
- ZIP 15 個檔案。
- 原始整合 TAP：25 tests／25 pass／0 fail；CB06-21 為 ok 25。
- 14 個 workflow exit-code gate 均為 0。


## 23. Run #149：Browser 與 Linked 同時失敗時的 toast 先後順序

- Run ID：`51412835268`
- Run number：149
- 執行 commit：`546bd5d3805888f7a94dea1d87409370a26041f4`
- Job ID：`158861207799`
- Job：SUCCESS；14 個 workflow exit-code gate 均為 0。
- Artifact ID：`17695069225`
- Artifact 大小：11,938 bytes
- Artifact SHA-256：`6fa47badccebbec384cf434241643d67ef9ee9e2a378bc0d2545548c6e37ea5a`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51412835268

Exact production save-chain integration：26 tests／26 PASS／0 FAIL／exit code 0。

CB06-22 第一次 CI（Run #147）曾失敗：測試 fixture 只注入 Browser storage failure，沒有注入 Linked writer failure，因此預期 Linked fail 的斷言不成立。保留 Run #147 失敗歷史；修正 fixture，將 Browser failure 與 Linked failure 分開注入後，Run #149 通過。這是測試 fixture 錯誤，不是產品行為新缺陷。

Run #149 驗證：
- Browser localStorage 失敗先顯示 Browser 警告。
- bind callback 後續提示取代前一個警告。
- Linked writer 再失敗時，Linked failure toast 又取代 bind toast。
- 單一 toast 最終只保留最後一則訊息；較早的 Browser 失敗只留在事件歷史。
- 兩個目的地都失敗時，不能只靠最後一則 toast 呈現完整逐目的地結果。

Run #149 Artifact 已下載解壓：
- ZIP SHA-256 實算與 GitHub metadata 一致：`6fa47badccebbec384cf434241643d67ef9ee9e2a378bc0d2545548c6e37ea5a`。
- ZIP 15 個檔案。
- 整合 TAP 26 tests／26 pass／0 fail；CB06-22 為 ok 26。
- 14 個 workflow exit-code gate 均為 0。


## 24. 03:10 前專案文件整理與最新基線回讀（2026-12-24）

### Repository 最新回讀（本次整理後）

- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 整理後 HEAD：`caf8c85891168d18dfd822f624144ac4e935e1b0`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged；ahead 943／behind 2。沒有 merge。
- 唯一產品主程式 `shared/app/ZZZ54Score_v70_Source.html` Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`，未修改。
- 整合測試 harness Blob SHA：`e339c468e06ab527cb9e9ad74677ca27888551ab`，26 個 test case。
- Workflow Blob SHA：`1696c7f640a416387a15073e1e3bb4a1b38791cd`。
- 本報告整理前 Blob SHA：`f82166615f2b8e6d7aa05d3d0dabdbe35178d726`。

### 文件整理內容

1. 新增 `docs/testing/README.md`，按主題導覽角色數值／詞條、玩家資料保存、WP-15／WP-18／WP-24、7-2 至 7-14、7-11／7-12 保存鏈測試。
2. 索引明確區分靜態檢查、Node VM 合成測試、CI、瀏覽器實機、桌面／實體磁碟驗收。
3. 更新 `docs/README.md`，增加測試／稽核索引入口。
4. 更新 `mailbox/02-GPT-6/README.md`，增加 7-12、白話待辦、主要報告、CI 回讀、整合測試及測試總索引連結。
5. 明確訂出歷史開始／結束／補充備份不刪除、不擅自合併；測試程式與稽核報告放 `docs/testing/`，作者工作備份與交接留在 mailbox。

### 整理範圍與限制

- 這次只增加索引、導覽和歸檔規則；沒有移動、刪除或覆寫任何歷史稽核／備份。
- 沒有修改 `docs/DECISIONS.md`、正式政策、產品 HTML、存檔格式、Builder、BAT、EXE、玩家資料或 v70 FIX8。
- 沒有改 main、merge、deploy、發布或修改 Google Sites。
- 最新 26/26 PASS 仍是 Node VM／synthetic environment 測試；不代表真實瀏覽器、Windows／WebView2 或實體磁碟驗收。
- 本節只補充最新回讀基線；本報告前文各節的歷史基線是各節當時的快照，不追溯改寫。


## 25. 專案入口與待辦一致性補正（03:04 前）

- Repository 根目錄 `README.md` 原本將 v63 說成「舊版本留存、不代表推薦或正式備援」，與已核定 D-025 衝突。已依 D-025 修正為：v63 是最新正式及最穩定且完整；v70.15 是最新半成但不完整；v1 是最初；正在趕工中由負責人指定 TRUE。v63 原始檔案仍留在原路徑，未擅自搬移。
- 根目錄 README 已新增測試／稽核索引入口，並明確聲明 Repository 更新不等於 Google Sites 上線。
- `docs/TASKS.md` 新增 7-12 保存鏈已完成證據與未完成實機／政策核定待辦，分開列出測試完成與產品修復，避免將 CI PASS 當作修復。
- `mailbox/02-GPT-6/README.md` 補列 2026-12-22、12-23、12-24 三份 7-12 備份的用途與日期；同編號不同日期不互相覆蓋。
- 最新已知整理前基線：HEAD `de385adbc160e571366418aa6004168b63a495ee`；main `8f1a43d76c5a8be6b35e49719de00e7ff359b645`；ahead 949／behind 2；diverged。
- 本次所有變更仍限於文件／索引／任務紀錄；產品 HTML SHA 維持 `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`，未修改。

## 26. 最後一輪文件一致性與連結檢查

- 根目錄 README、docs README、docs STATUS、docs TASKS、docs/testing README、GPT-6 mailbox README、7-12 稽核報告及結束備份均已回讀。
- 對上述 8 份文件執行相對 Markdown 連結檢查：0 個失效相對連結；行內反引號配對檢查（排除 fenced code）無未配對項。
- 核對 Run #143／#145／#149 各自執行 commit 的整合測試檔案 Blob SHA 與測試數：Run #143 `c83424677028f78168af0b4098090b8595f3a90b`（24 tests）；Run #145 `16de98f8c76a20e52c50f6e02a4a21ea70f70b06`（25 tests）；Run #149 `e339c468e06ab527cb9e9ad74677ca27888551ab`（26 tests）。三者均由對應 commit 直接回讀，確認沒有把後續測試版本錯配至較早 Run。
- Run #149 之後，整合測試檔未再變更；目前 26 test cases 的 Blob SHA 仍為 `e339c468e06ab527cb9e9ad74677ca27888551ab`。
- 根目錄 README 與 STATUS 中 v63 版本槽位描述已依 D-025 校正；不搬移 v63 原始檔，不更動 D-025。
- 本輪文件整理未執行刪檔或歷史搬遷；所有修改均為索引、說明、任務與狀態補記。

## 27. 測試索引補充

- `docs/testing/README.md` 已補入 CB05／CB06 26 個案例的主題覆蓋摘要：綁定提示與首次 close、Browser write／read-blocked、Linked create／write／close failure、空白初始化、取消／錯誤 JSON、替換既有綁定、Preferences／語言回滾、重試恢復、pending flag 與 toast 覆蓋。
- 索引明確提醒：26 個案例不是實際瀏覽器、Windows／WebView2、Native 目的地實機或實體磁碟耐久性驗收。

## 28. 舊專案說明中的正式決策／網址衝突校正

- `docs/REPOSITORY_STRUCTURE.md` 曾保留 v63「不視為正式備援或推薦版」的舊判斷；已依 D-025 更正為 v63 最新正式及最穩定且完整，原始檔仍不搬移。
- `docs/PROJECT_CONTEXT.md` 的舊 `zzz-54score-all/*` 網址曾出現在現行狀態摘要；已改標為歷史網址，並附上 D-026 現行 `zzz-54score/*` 五頁網址。
- 歷史文件仍保留原始內容脈絡；只更正會被誤認為現行指示的摘要行，不刪除舊決策或原始歷史。

- 另將 `docs/PROJECT_CONTEXT.md` 內 2026-12-14 的舊 `zzz-54score-all/*` 網址表明確標為歷史、由 D-026 取代；同時將當時 v63／v1 URL 未核實狀態標為歷史狀態，避免讀者誤用舊網址。
