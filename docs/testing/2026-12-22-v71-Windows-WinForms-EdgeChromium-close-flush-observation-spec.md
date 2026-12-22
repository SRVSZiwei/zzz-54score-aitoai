# v71 Windows WinForms／EdgeChromium close-flush 實機觀測規格（未執行）｜GPT-6 7-17

## 0. 文件定位
本文件是 D-026 前置條件下的實機觀測規格，不是測試結果、不授權執行，也不是產品修正。目標是將 7-15／7-16 的 source-level 風險假說轉成可證偽的 Windows 觀測項目，避免再用 Python mock 推論真實 WinForms／WebView2 排程。

## 1. 本輪已核對的 Repository 基線
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本輪開始 HEAD：`18344dcebb2c4ad817fcff3f33326c5f118c0595`
- 本文件之前的 compare：main `8f1a43d76c5a8be6b35e49719de00e7ff359b645`；diverged，ahead 706／behind 2
- Product HTML：`shared/app/ZZZ54Score_v70_Source.html`，Blob `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder：`desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py`，Blob `a54a223f6728a0a89d06b3b97fec646f521b13e6`
- P0 plan：`docs/planning/2026-12-19-v71-p0-player-data-protection-execution-plan.md`，Blob `512c14ac30b269d8c9a7275bf04455189a0c54eb`
- 7-16 callback layers audit：`docs/testing/2026-12-22-v71-pywebview-621-evaluate-js-callback-layers-timeout-audit.md`，Blob `26ed8c695ec28e607180bcc3affda3b9725c642f`

## 2. 直接核對的產品 Builder 行為
檔案 `desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py`：
- `flush_window_saves_before_close(window, timeout=12.0)` 位於約第 360 行。
- 先建立 `threading.Event` 與 result dict，再呼叫 `window.evaluate_js(..., on_flush_complete)`。
- 只有 `evaluate_js` 正常返回後，才開始 `completed.wait(max(0.1, float(timeout)))`。
- callback 僅在 `value is True` 時記錄成功並 set Event；timeout 回傳 False。
- `_on_closing()` 位於約第 1725 行；若 loaded 為 false，直接允許關閉；否則呼叫 flush，False 時回傳 False 取消關閉。
- `window.events.closing += _on_closing` 註冊同步 close handler。

所以 12 秒不是涵蓋整個 `window.evaluate_js` 呼叫的總 deadline。若該同步呼叫本身停滯，Event.wait 尚未開始。這是程式呼叫順序的靜態結論。

## 3. 上游 pywebview 6.2.1 source 已知事實
來源 tag：`r0x0r/pywebview@6.2.1`：
- `webview/window.py` Blob `1e05b9feb5109d60697c157173b2bf1f711a4e60`：Window closing event 建立為 blocking Event；`Window.evaluate_js` 的 Promise callback 存入 callback map，Promise settle 後透過 async bridge 回呼。
- `webview/event.py` Blob `3fa1bd400c9f911c73e659d4fa9586b009fcfbfe`：blocking Event.set 會同步執行 handler。
- `webview/platforms/winforms.py` Blob `488233e864939a01d321230d073060a4dc5426c4`：FormClosing 呼叫 closing event set，依 handler 結果設定取消旗標。
- `webview/platforms/edgechromium.py` Blob `0c8a3400151653355656fcc4fc499e69e21383f2`：backend 的 ExecuteScriptAsync completion continuation 指定 SynchronizationContext TaskScheduler，並同步等待 semaphore。
- `webview/js/api.js` Blob `815af09dade71ecf14001ef60d6ffa57c5838d65`；`webview/util.py` Blob `2ea1881b3d998a84691b02e868bdbeac7b80c420`：JS async callback bridge 將 Promise 結果交回 Python callback。

重要更正：EdgeChromium backend 的 ExecuteScriptAsync completion continuation，與 Window.evaluate_js 傳入的 Promise callback 是兩個不同層次，不能混稱同一 callback。

## 4. .NET 官方語意可支持的範圍
- `TaskScheduler.FromCurrentSynchronizationContext()` 建立與當下 SynchronizationContext 關聯的 scheduler；排入該 scheduler 的 Task 會透過該 context 的 `Post` 執行。
- WinForms `Control.Invoke` 在擁有控制項 handle 的 thread 執行 delegate。
- Microsoft WinForms 指引明確指出同步 `Control.Invoke` 會阻塞呼叫端等待 UI thread；若 UI thread 正等待另一訊息／工作，存在 deadlock 風險。這只能支持「存在此類風險」，不能單獨證明本產品確實死鎖。
- 本產品是否落入該循環，仍需實際確認 closing handler 所在線程、backend Invoke 返回、ExecuteScriptAsync continuation 執行、WebView2 message pump 與 Promise bridge callback 的線程／時序。

## 5. 後續實機測試的前置條件（不可跳過）
1. 先依 D-026 交接 1-2（Gemini Hydrogen）。
2. 通知專案負責人，說明測試目的、測試版本、資料隔離方式、可能的關閉阻塞風險。
3. 取得負責人明確允許後，才可在匿名化測試副本執行。
4. 不得使用真實玩家資料；使用可重建、無個資、無真實玩家 Box／notes／portraits 的 fixture。
5. 不得直接覆寫正式 HTML、Builder、BAT、EXE、v70 FIX8 或 Google Sites。

## 6. 最低觀測紀錄欄位
所有紀錄只寫技術 metadata，不記錄玩家 payload、角色清單、notes、portraits 或本機敏感路徑。

| 事件 | 必記欄位 |
|---|---|
| 測試啟動 | OS build、Python 版本、pywebview 版本、WebView2 Runtime 版本、process ID |
| UI 建立 | UI thread ID、SynchronizationContext 類型、TaskScheduler 建立成功與否 |
| FormClosing 進入 | timestamp、thread ID、closing handler 開始 |
| Python flush 進入 | timestamp、thread ID、timeout 參數 |
| evaluate_js 呼叫 | entry timestamp／thread ID、return timestamp／thread ID、同步例外 |
| backend Invoke | 呼叫前後 timestamp／thread ID、是否返回 |
| ExecuteScriptAsync | 開始 timestamp／thread ID、完成 continuation timestamp／thread ID、Task 狀態 |
| Promise callback | callback 進入 timestamp／thread ID、傳回值型別與布林結果 |
| Event.wait | 開始／結束 timestamp、thread ID、wait result |
| FormClosing 結果 | cancel true/false、最後視窗是否關閉 |
| 事後狀態 | 是否有晚到 callback、是否有重複 close、process 是否正常結束 |

## 7. 最低測試情境
A. 正常成功：無 pending save，flush Promise 即時 resolve true。  
B. Promise 延遲成功：Promise 在可控延遲後 resolve true，確認 12 秒 Event.wait 的實際起算點與 callback thread。  
C. Promise resolve false：應取消關閉，不得記錄 close flush success。  
D. Promise reject：callback error 路徑應可觀測，確認是否取消關閉。  
E. callback 永不抵達：觀察 Event.wait timeout 是否在 evaluate_js 返回後發生；不得將此情境與 backend API 同步停滯混為一談。  
F. backend ExecuteScriptAsync completion 停滯：只在可安全恢復的隔離測試環境注入；記錄 evaluate_js 是否返回及 12 秒 wait 是否根本開始。  
G. UI thread 與非 UI thread 對照：僅在可控測試程式中對照呼叫來源，不能把 mock 結果當作 WinForms 真實事件。  
H. 重複 close／關閉期間 late callback：記錄 event handler 是否重入、callback 是否晚到，以及視窗最後狀態。

每個情境至少重複 5 次，並記錄完整事件序列；若存在任何掛死，保留 dump／stack trace，先終止測試副本，不得以強制關閉正式玩家程式作為驗收方式。

## 8. 判讀規則
- 只有實際事件序列顯示 UI thread 正在同步等待，而必要 continuation 又必須由該 UI thread 執行，才可把該次記錄標為 deadlock confirmed。
- 若 evaluate_js 返回、Event.wait 起算並於 12 秒逾時，標記為 callback timeout，不等同 backend deadlock。
- 若 Promise callback 在線程池執行且能 set Event，不能據此推論 ExecuteScriptAsync continuation 的線程。
- 若測試沒有重現，不代表所有 Windows／WebView2 版本均安全；必須列明 OS、Runtime、Python、pywebview、測試次數。
- 只有 source audit、Python mock 或靜態檢查時，狀態只能標為 source-level／mock／static，不可稱實機驗收。

## 9. 本輪結論與保護範圍
- 已完成：重新核對實際 Builder 兩個 close 入口及 12 秒 timeout 起算順序；將 pywebview 兩層 callback 分開；以 Microsoft Learn 語意界定 .NET 證據可支持範圍；建立未執行的 Windows 實機觀測規格。
- 尚未完成：D-026 交接與負責人通知；Windows 實機觀測；deadlock 是否存在的實證。
- 未修改：產品 HTML、Builder、BAT、EXE、v70 FIX8、main、Google Sites、玩家資料與存檔格式。
- 未 merge／deploy；WP-15／18／21／24 未核定、未修改。

## 10. 參考來源
- Microsoft Learn — TaskScheduler.FromCurrentSynchronizationContext：`https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.taskscheduler.fromcurrentsynchronizationcontext`
- Microsoft Learn — Control.Invoke：`https://learn.microsoft.com/en-us/dotnet/api/system.windows.forms.control.invoke?view=netframework-4.8`
- Microsoft Learn — WinForms cross-thread calls（Invoke 同步阻塞與 deadlock 風險）：`https://learn.microsoft.com/en-us/dotnet/desktop/winforms/controls/how-to-make-thread-safe-calls`
- Microsoft Learn — TaskScheduler：`https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.taskscheduler`
