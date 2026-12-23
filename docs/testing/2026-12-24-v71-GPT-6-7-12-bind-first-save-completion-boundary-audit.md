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
