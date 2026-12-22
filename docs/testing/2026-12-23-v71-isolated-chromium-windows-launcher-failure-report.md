# v71 隔離 Chromium Windows 啟動器錯誤回報修正結果

- 日期：2026-12-23（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本輪起始 HEAD：`e14a583231638d64e4962e29b5d22733f5ed344b`
- 本輪最終程式提交：`9abab330b5aef693fbe19ee14226990e78539cc0`
- 唯一產品 HTML：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`（未修改）
- Workflow Blob SHA：`ac430049f6e586691d0701cf03d36fbd333b2b90`（未修改）

## 發現

既有 Windows 啟動器在 Python runner 結束後，沒有明確保存及檢查 runner 的結束代碼；即使 runner 回傳錯誤，也可能繼續顯示「測試準備器已結束」，造成操作人員誤判。

## 修改

### Windows 啟動器
檔案：`docs/testing/run-v71-isolated-chromium-fsa.bat`

- 保存 Python runner 的 `%ERRORLEVEL%`。
- 非 0 結束代碼時顯示「隔離 Chromium 測試準備器失敗」及錯誤代碼。
- 以相同錯誤代碼結束 BAT，不再顯示成功訊息。
- 只有 runner 回傳 0 才顯示成功訊息。
- 保留原本從 Repository 根目錄啟動、優先使用 `py -3`、退回 `python` 的行為。

Blob SHA：`84ed580765a6ebcc7dd298fb67880a0fdae68453`

### 靜態契約測試
檔案：`docs/testing/2026-12-23-v71-isolated-chromium-fsa-static-contract.test.mjs`

- 原有 7 項測試保留。
- 新增 1 項測試，確認 BAT 保存 runner 結束代碼、錯誤時回傳原代碼，且錯誤訊息先於成功訊息。
- Blob SHA：`de88f0f1f5e03946c0b2696cd076ad6c27f8ce6f`

## Commit

- 修正 BAT 錯誤代碼與成功訊息判斷：`50d1b76365e1386e5062f1511e26121be859af44`
- 修正 Windows 路徑分隔符並保留錯誤代碼：`9abab330b5aef693fbe19ee14226990e78539cc0`
- 新增 BAT 靜態測試：`b27fdf63d04db2f83006a0924f5ee9b031d764c5`

最終程式提交包含兩個檔案變更；保留中間 commit 作為回退與追溯紀錄。

## CI 驗證

- GitHub Actions Run #104：`51133138143`
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51133138143
- Checkout commit：`9abab330b5aef693fbe19ee14226990e78539cc0`
- Job：`157908892674`
- 結果：SUCCESS
- 隔離 Chromium static contract tests：8/8 PASS、0 FAIL。
- Python runner `py_compile`：PASS。
- 既有 AUD-01／AUD-02、storage、Native／Linked、JSON import、result-contract、CB-01、CB-05／CB-06 suites 與 final exit-code gate：PASS。
- Artifact ID：`17576954787`
- Artifact SHA-256：`f34a8d13945a09a3e7f4834a98ceeeac414c0672e24381b926187cf9cca7b0b3`

CI 只驗證 BAT 文字契約及 Linux hosted runner 上的靜態／VM 測試；沒有在 Windows 真正執行 BAT。

## 最新 Repository 狀態

- Branch HEAD：`9abab330b5aef693fbe19ee14226990e78539cc0`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged，ahead 839／behind 2。
- 唯一產品 HTML Blob SHA 維持 `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。
- v70 FIX8 唯讀。
- 沒有 merge、deploy、publish、修改 main 或 Google Sites。

## 驗收界線與下一步

**已完成：** BAT 錯誤代碼傳遞修正、8 項靜態契約測試、Run #104 成功、CI artifact 建立。

**尚未完成：** Windows 本機實際執行 BAT、真實 Chromium secure-context／picker／FileSystemFileHandle 讀寫及 close 驗收。

**下一步：** 由操作者在 Windows 專案目錄雙擊 `docs/testing/run-v71-isolated-chromium-fsa.bat`；只使用 runner 自行建立的合成 fixture，保留同一暫存目錄內的 `manual-observation.md` 與 `audit-observation.json`。不得選取日常玩家存檔。

本輪未修改產品 HTML、未更動存檔格式、未接觸玩家正式存檔、未改動任何待核定資料政策。
