# GPT-6 7-12｜Pagehide／pywebview Close Flush 靜態稽核執行結果

- 日期：2026-12-22（台灣時間 UTC+8）
- Branch：audit/w0-rupture-delta-continuation-2026-12-21
- Workflow Run：51054638667
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51054638667
- Job ID：157635204416（lifecycle-static）
- Checkout／Head SHA：5a9962db47543edaa02f2f4e548783347c82c822
- Workflow completed／success；13 個 job steps 均 completed／success。
- Node v22 runner；15 tests／15 pass／0 fail／0 skipped。

## 測試項目

1. HTML exports flush API.
2. HTML flush awaits Native chain.
3. HTML flush awaits Linked chain.
4. Queue rejection returns false.
5. Return value still uses shared last-ok flags.
6. pagehide invokes flush.
7. pagehide discards completion and suppresses rejection.
8. No beforeunload handler.
9. No visibilitychange flush handler.
10. Python close helper calls HTML flush API.
11. Python close helper waits with timeout.
12. Python callback accepts only literal true.
13. Python close handler cancels close when flush is not confirmed.
14. Python close handler permits close after confirmed flush.
15. Not-loaded window currently bypasses flush.

## Artifact

- Artifact ID：17543574500
- Name：v71-pagehide-close-flush-static-log
- Size：864 bytes
- SHA-256：5a625bd5d891ef9b6ab6ccad4636380eabfaf3ad5f5b6ef8aa93ff8d4ab7bda5

## 判讀

- 15/15 PASS 僅表示靜態 source assertions 與目前 HTML／Builder 內容一致，不代表生命周期實機測試。
- pagehide handler 直接呼叫 flush 並吞掉 rejection，沒有等待完成；屬 best-effort，不是 browser close barrier。
- pywebview closing event 會以 callback 等待 HTML flush，12 秒是 Python 等 callback 的 timeout；超時回傳 false 並取消該次 close。
- Python timeout 不會取消 JavaScript Promise 或底層 Native／Linked write。
- _on_closing 在 diag_state["loaded"] 為 false 時直接 return True，沒有執行 flush helper。
- HTML flush 仍只回傳 shared Native／Linked last-ok conjunction；Browser localStorage 不在該結果內，7-5 已知缺陷仍存在。

## 邊界

唯讀檢查；未修改 product HTML、Builder、BAT、EXE、v70 FIX8、save format、player data、main 或 Google Sites。未 merge／部署。未執行 Chromium、Windows、pywebview、WebView2、Native bridge、File System Access API 或真實磁碟測試。WP-15／18／21／24 正式政策仍待核定。
