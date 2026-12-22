# pywebview 6.2.1 evaluate_js callback 分層與 timeout 起算點補充稽核｜GPT-6 7-16

## 基線
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 開始 commit：`ea16f4a62c7626e2bae268cb9e52d5e71f75db54`
- main：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged，ahead 704／behind 2（新增本文件前）
- Product HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`

## 本輪釐清：兩種 callback 不可混為一談

### A. EdgeChromium backend 的 ExecuteScriptAsync completion continuation
來源：`r0x0r/pywebview@6.2.1:webview/platforms/edgechromium.py`
- Blob：`0c8a3400151653355656fcc4fc499e69e21383f2`
- `evaluate_js()` 建立 `Semaphore(0)`。
- 呼叫 `self.webview.Invoke(Func[Object](lambda: self.webview.ExecuteScriptAsync(script).ContinueWith(..., self.syncContextTaskScheduler)))`。
- 之後同步執行 `semaphore.acquire()`。
- ContinueWith 的內部 completion callback 會設定 result 並 `semaphore.release()`。
- 這是 backend 為取得 ExecuteScriptAsync 結果而等待的內部 continuation，不是產品傳入 `Window.evaluate_js(..., callback)` 的 Promise callback。

### B. Window.evaluate_js 的 Promise callback
來源：`r0x0r/pywebview@6.2.1:webview/window.py`
- Blob：`1e05b9feb5109d60697c157173b2bf1f711a4e60`
- `Window.evaluate_js(script, callback)` 把 callback 存入 `window._callbacks[unique_id]`。
- callback 存在時，注入 JS 會 eval 產品 script；若回傳 Promise，立即註冊 `.then/.catch`，並回傳字串 `"true"`；Promise settle 後才呼叫 `pywebview._asyncCallback(..., unique_id)`。
- 因此在正常 Promise 路徑，backend ExecuteScriptAsync 的工作是執行「註冊 Promise handler」的 JS，而不是等產品 flush Promise settle。

來源：`r0x0r/pywebview@6.2.1:webview/js/api.js`
- Blob：`815af09dade71efc14001ef60d6ffa57c5838d65`
- `_asyncCallback` 會呼叫 `window.pywebview._jsApiCallback('pywebviewAsyncCallback', result, id)`。

來源：`r0x0r/pywebview@6.2.1:webview/util.py`
- Blob：`2ea1881b3d998a84691b02e868bdbeac7b80c420`
- `js_bridge_call(..., 'pywebviewAsyncCallback', ...)` 解析結果，直接呼叫 `window._callbacks[value_id](value)`，再刪除 callback。
- util.py docstring 對 bridge function 的一般描述為在 separate thread 執行以避免 UI thread blocking；但本輪尚未把 WinForms WebMessageReceived 的完整 dispatch path 與 callback thread ID 連結到實際執行紀錄，故不對產品 callback thread 做實機結論。

## 產品 timeout 的精確起算點
產品 Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`。
`flush_window_saves_before_close()` 的順序是：
1. 建立 fresh `threading.Event` 與 result dict。
2. 定義 `on_flush_complete`。
3. 呼叫 `window.evaluate_js(..., on_flush_complete)`。
4. **只有 evaluate_js 返回後**，才呼叫 `completed.wait(max(0.1, float(timeout)))`。

因此 12 秒只限制步驟 4 的 callback wait；它不包住步驟 3 的同步 API 呼叫。若 EdgeChromium backend 在 `evaluate_js()` 內部 `semaphore.acquire()` 等待期間停滯，Python 12 秒 Event.wait 尚未開始。此結論是直接依 source call order 得出，不需要假設產品 Promise 永不 settle。

## 風險判讀修正
- 之前將 backend continuation 與 user Promise callback 概稱為同一個 callback，容易造成誤解；本補充明確分成 A、B。
- UI thread deadlock 仍是 source-level high-risk hypothesis，未經 Windows 實機不可宣稱已證實。
- 目前能確定的是：backend 內部有同步 semaphore wait；產品 timeout 在 Window.evaluate_js 返回後才開始；因此 12 秒不是整個 close flush call 的總 deadline。
- 是否實際形成死鎖，取決於 WinForms UI thread、Control.Invoke、SynchronizationContextTaskScheduler、WebView2 task completion 的具體排程與泵送行為，仍需 D-026 流程下的 Windows 實機觀測。

## 保護狀態
- 本輪只新增稽核文件。
- Product HTML、Builder、BAT、EXE、v70 FIX8、main、Google Sites、玩家資料、存檔格式均未修改。
- 未 merge／deploy；WP-15／18／21／24 決策未核定、未修改。
