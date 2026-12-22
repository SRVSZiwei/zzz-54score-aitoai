# v71 close event dispatch 與 EdgeChromium callback thread audit｜GPT-6 7-15｜2026-12-22

## 範圍與基線
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 開始備份 commit：`35121dfbc44b9215ff3f2a6ef83ce81728b06298`
- main HEAD（開始核對時）：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare（開始核對時）：diverged，ahead 700／behind 2
- Product HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- P0 plan Blob：`512c14ac30b269d8c9a7275bf04455189a0c54eb`
- pywebview 版本：Builder 明確 pin `6.2.1`（`PINNED_PYWEBVIEW_VERSION`）；以下上游程式碼均直接讀取 Git tag `6.2.1`，不是 master。

## 直接讀取的上游 6.2.1 source
1. `r0x0r/pywebview@6.2.1:webview/window.py`
   - Blob：`1e05b9feb5109d60697c157173b2bf1f711a4e60`
   - `self.events.closing = Event(self, True)`，closing 被建立為 blocking event。
2. `r0x0r/pywebview@6.2.1:webview/event.py`
   - Blob：`3fa1bd400c9f911c73e659d4fa9586b009fcfbfe`
   - `Event.set()` 在 `_should_lock` 為 true 時直接呼叫 `execute()`；非 blocking event 才建立 `threading.Thread`。
   - handlers 的回傳值收集在 set 中；只要任一 handler 回傳嚴格的 `False`，`Event.set()` 回傳 true（要求取消）。
3. `r0x0r/pywebview@6.2.1:webview/platforms/winforms.py`
   - Blob：`488233e864939a01d321230d073060a4dc5426c4`
   - WinForms Form 註冊 `self.FormClosing += self.on_closing`。
   - `on_closing` 同步呼叫 `self.closing.set()`；若結果為 true，設 `args.Cancel = True`。
4. `r0x0r/pywebview@6.2.1:webview/platforms/edgechromium.py`
   - Blob：`0c8a3400151653355656fcc4fc499e69e21383f2`
   - 初始化 `self.syncContextTaskScheduler = TaskScheduler.FromCurrentSynchronizationContext()`。
   - `evaluate_js` 使用 `self.webview.Invoke(... ExecuteScriptAsync(...).ContinueWith(..., self.syncContextTaskScheduler))`，然後呼叫 `semaphore.acquire()` 等待 continuation 釋放 semaphore。
5. 上游 tag 6.2.1 的 `webview/window.py` 同時顯示 `Window.evaluate_js(script, callback)` 支援 Promise，並註冊 callback；產品 helper 使用此 callback 形式。

## 產品端呼叫鏈（實際 Builder source）
Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`。
- `_on_closing()`：若尚未 loaded 直接 True；否則同步呼叫 `flush_window_saves_before_close(window, timeout=12.0)`。
- `flush_window_saves_before_close()`：建立 fresh `threading.Event`，呼叫 `window.evaluate_js("window.__ZZZ54_FLUSH_SAVES ...", on_flush_complete)`，其後才執行 `completed.wait(...)`。
- `window.events.closing += _on_closing` 註冊 handler。
- 因此產品 close handler 會在 pywebview blocking closing event 的同步 handler 執行期間，直接進入 evaluate_js API。

## 可確定的結論
- **已由 6.2.1 原始碼確定：** closing 是 blocking event；其 Event.set() 直接同步執行 handler；WinForms FormClosing handler 同步呼叫該 Event 並依結果取消關閉。
- **已由 6.2.1 原始碼確定：** EdgeChromium evaluate_js 的執行路徑把 ExecuteScriptAsync continuation 指派給建立時的 SynchronizationContext TaskScheduler，並在 evaluate_js 中同步等待 semaphore。
- **產品端確定：** close handler 直接在該呼叫堆疊中呼叫 window.evaluate_js(callback)；Python 的 12 秒 Event.wait 尚未開始之前，evaluate_js 呼叫本身可能已經同步等待。
- **mock 的適用限制：** 先前 Python mock 把 evaluate_js 建模成快速返回、稍後呼叫 callback，並允許不同 close invocation 由獨立 thread 並行。它能驗證 helper closure/Event 的隔離，但不能代表 WinForms FormClosing 與 EdgeChromium 的實際同步呼叫路徑。先前「可重疊、反序完成」只屬 mock model，不可外推為實際 backend 行為。

## 高風險假說（尚未實機證實）
在 WinForms UI thread 執行 FormClosing → blocking Event.set() → 產品 _on_closing() → window.evaluate_js() 時，EdgeChromium evaluate_js 透過 Control.Invoke 提交 ExecuteScriptAsync，並將 continuation 排到 SynchronizationContext TaskScheduler，接著 semaphore.acquire() 同步等待。若這個等待發生在 UI thread 且 UI message loop 沒有在此期間泵送，continuation 可能無法執行，形成 UI-thread wait/continuation deadlock；此時產品 helper 自己的 12 秒 callback wait 根本尚未執行，故不能視為有效 timeout。
- 這是由原始碼組合推導的 deadlock 風險，不是 Windows 實機觀察。
- 尚未確認 WinForms Control.Invoke 在該具體呼叫路徑的實際 inline 行為、TaskScheduler 是否可能 inline continuation、pywebview／WebView2 是否有其他 pump/reentrancy 保障。
- 不可報告為「已證實 deadlock」；應報告為「需 Windows 實機驗證的高風險同步等待／continuation 排程問題」。

## 與目前官方文件的版本差異提醒
目前 pywebview 文件描述 blocking events 在 GUI thread 執行，並說 API 等待期間 GUI event loop 會繼續運作；這份描述不能未經 tag/version 對照就回溯套用到 6.2.1。6.2.1 tag 的 EdgeChromium 原始碼已確認上述 TaskScheduler + semaphore 結構。後續版本文件／修正不得代替本專案 pin 版本的實際程式碼。

## 下一步（不修改產品）
1. 取得並記錄 pywebview 6.2.1 的 Windows WinForms + EdgeChromium 實機觀測，包含 UI thread ID、FormClosing handler thread ID、evaluate_js entry/return、ExecuteScriptAsync completion、continuation thread ID、callback thread ID、close cancellation outcome。
2. 先遵守 D-026：實機或線上測試前先交接 1–2（Gemini Hydrogen），並通知專案負責人。不得自行啟動玩家使用環境測試。
3. 如需純測試程式，使用隔離匿名 fixture；不要讀寫真實玩家存檔。
4. 在實機證據前不修改產品 Builder／HTML、不調整 close policy、不把 12 秒宣稱為涵蓋 evaluate_js 的總 deadline。

## 保護狀態
- 未修改 Product HTML、Builder、BAT、EXE、v70 FIX8、main、Google Sites 或玩家資料。
- 未 merge／deploy；未改變存檔格式。
- WP-15／18／21／24 決策未核定、未修改。
- 本文件為 source-level audit，不是實機測試或正式修正。
