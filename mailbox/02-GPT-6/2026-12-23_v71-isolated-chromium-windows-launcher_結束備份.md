# v71 隔離 Chromium Windows 啟動器修正｜結束備份

- 日期：2026-12-23（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 接續來源：GPT-6 7-14 隔離 Chromium 人工觀察紀錄補強。
- 本輪開始 HEAD：`e14a583231638d64e4962e29b5d22733f5ed344b`
- 本輪程式修改最終 commit：`9abab330b5aef693fbe19ee14226990e78539cc0`
- 結果報告：`docs/testing/2026-12-23-v71-isolated-chromium-windows-launcher-failure-report.md`
- 結果報告 Blob SHA：`7a962bba007dad866909351e624a8cf9a757b507`
- 唯一產品 HTML Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`（未修改）
- Workflow Blob SHA：`ac430049f6e586691d0701cf03d36fbd333b2b90`（未修改）
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged，ahead 839／behind 2。

## 本輪修改
1. `docs/testing/run-v71-isolated-chromium-fsa.bat`：保存 Python runner 結束代碼；失敗時顯示錯誤代碼並回傳相同代碼；只有成功時才顯示成功訊息。Blob SHA：`84ed580765a6ebcc7dd298fb67880a0fdae68453`。
2. `docs/testing/2026-12-23-v71-isolated-chromium-fsa-static-contract.test.mjs`：原 7 項保留，新增 BAT 錯誤回傳契約檢查；8/8 PASS。Blob SHA：`de88f0f1f5e03946c0b2696cd076ad6c27f8ce6f`。

## Commit
- 初次修正 BAT：`50d1b76365e1386e5062f1511e26121be859af44`
- 修正 Windows 路徑及錯誤代碼：`9abab330b5aef693fbe19ee14226990e78539cc0`
- 新增靜態測試：`b27fdf63d04db2f83006a0924f5ee9b031d764c5`
- 結果報告：`b5d19b40d7bf325ad871d21e41d7d355c565ab3f`

## CI
- GitHub Actions Run #104：`51133138143`，SUCCESS。
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51133138143
- Job ID：`157908892674`
- 8/8 static contract tests PASS；Python `py_compile` PASS；既有稽核 suites 與 final exit-code gate PASS。
- Artifact ID：`17576954787`
- Artifact SHA-256：`f34a8d13945a09a3e7f4834a98ceeeac414c0672e24381b926187cf9cca7b0b3`

## 尚未完成與保護界線
- Windows 本機尚未實際執行 BAT；真實 Chromium secure context、原生 picker、FileSystemFileHandle 讀寫及 close 尚未驗收。
- 只能使用 runner 建立的合成 fixture；不得選取日常玩家存檔。
- v70 FIX8 唯讀；產品 HTML 未修改。
- WP-15／WP-18／WP-24 與 Empty Box 清空政策仍待核定，未變更。
- 未 merge、deploy、publish、改 main 或 Google Sites；本輪沒有進行 Google Sites 線上檢驗。

## 接續操作
Windows 專案目錄雙擊 `docs/testing/run-v71-isolated-chromium-fsa.bat`。只選取 runner 產生的 `zzz54score-chromium-fixture.json`，並保留同一暫存目錄中的 `manual-observation.md` 與 `audit-observation.json`。未取得真實瀏覽器證據前，不得宣稱實機驗收完成。
