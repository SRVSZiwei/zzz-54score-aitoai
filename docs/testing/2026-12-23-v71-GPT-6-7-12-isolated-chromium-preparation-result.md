# GPT-6 7-12｜隔離 Chromium File System Access API 測試準備結果

- GPT 對話編號：GPT-6 7-12
- 紀錄時間：2026-12-23（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本輪開始 HEAD：`ce6a17c1420ecefd00be539a6bf7a62f58d3f677`
- 本報告建立前 HEAD：`9206e732d8766d6868031be7c2e3682f542e67fd`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged，ahead 813／behind 2。
- 唯一產品 HTML Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`（回讀確認，未修改）。

## 1. 本輪完成項目

1. 開始備份：`mailbox/02-GPT-6/2026-12-23_GPT-6_7-12_開始備份.md`
   - Blob SHA：`28a1a8eb6ca77c35b695c8be5f57202577b47ce6`
   - 建立後已回讀，內容長度 1,892 chars。
2. 真實 Chromium 隔離測試規格：
   - `docs/testing/2026-12-23-v71-isolated-chromium-file-system-access-test-spec.md`
   - Blob SHA：`9f4de2751336c4d4143153586fc315ba55cad82c`
3. 本機隔離 Chromium runner：
   - `docs/testing/run-v71-isolated-chromium-fsa.py`
   - Blob SHA：`b4cd5c885c11f464443c1d6465310345de540c97`
   - 不需第三方 Python 套件；從 checkout 複製唯一產品 HTML 到暫存目錄、核對產品 Git Blob SHA、建立新 profile、localhost preflight 與虛構 fixture。
   - 只監看 fixture metadata／SHA-256／JSON parse，不輸出 payload。
4. Windows 啟動器：
   - `docs/testing/run-v71-isolated-chromium-fsa.bat`
   - Blob SHA：`f44a37f0ecfb9b876c32d77dc9f4af246e4acf29`
5. workflow 更新：
   - `.github/workflows/v71-aud01-aud02-audit.yml`
   - 新 Blob SHA：`8ac185b80e224a89197bb1d1359fc810e99de321`
   - 增加 runner／BAT path filter 與 Python `py_compile` 語法檢查步驟。

## 2. CI 驗證

- Run #91：`51122954510`
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51122954510
- Checkout commit：`9206e732d8766d6868031be7c2e3682f542e67fd`
- Job ID：`157873159387`
- Conclusion：success
- Python runner 語法檢查：success。
- 原 workflow 的 AUD-01／AUD-02、Python／Node、storage、Native／Linked、JSON import、result-contract、CB-01、CB-05／CB-06 測試與 final exit-code gate 全部 success。
- Artifact ID：`17575226844`
- Artifact SHA-256：`6dfd915d9db28f179f432f90667a094ce2bdad17734780001bdd28c997856f2d`
- Job 原始 log 已讀取，確認各項 exit code 均為 0。

## 3. 測試設計的資料隔離

- fixture 只包含合成資料：`miyabi`、`owned=true`、`pct=80`、`m=0`、`w=1)，以及空 notes／portraits／prefs。
- 不使用真實玩家資料，不使用既有瀏覽器 profile。
- localhost 隨機埠提供複製後的產品 HTML；runner 建立新的 Chromium profile。
- 測試者必須在 preflight 確認 secure context 與 `showSaveFilePicker` 可用，並且只選取 runner 生成的 fixture。
- picker cancel 與實際綁定分開觀察；檔案 SHA 改變且 JSON 可解析只代表觀察到真實瀏覽器寫入，不代表斷電 durability 或整體產品驗收。
- 暫存目錄保留，需人工確認證據後再刪除。

## 4. 嚴格驗收界線

**已完成**
- Repository 最新基線、main、compare、產品 SHA、workflow SHA 核對。
- 開始備份建立與回讀。
- Chromium 隔離測試規格、Python runner、BAT 啟動器與 workflow 語法檢查接線。
- Run #91 CI success 與原始 log 核對。

**靜態／CI 檢查**
- Python runner 通過 `py_compile`。
- Run #91 的既有測試矩陣與 final gate 通過。
- 產品 callback／schema 靜態追查：full payload／Box-only JSON 驗證後才進入 Linked bind 後續流程；這只是現行程式行為觀察。

**尚未執行／尚未驗證**
- 本機 Chrome／Chromium／Edge 啟動。
- 真實 secure-context preflight 實際畫面。
- 真實原生 picker、使用者手勢與權限提示。
- 真實 FileSystemFileHandle read/write/close。
- 真實 localStorage quota／SecurityError。
- 實體磁碟 durability。
- Windows／WebView2 close-flush。

Run #91 在 GitHub hosted Ubuntu 只做語法與既有測試；不可宣稱它跑過 Chromium 或 File System Access API。

## 5. 決策與保護狀態

- WP-15 未核定：未知角色 ID／欄位政策不變。
- WP-18 未核定：不自動合併或互相覆寫 Native／Linked／localStorage。
- WP-24 仍依賴 WP-18／WP-21，未核定。
- Empty Box 清空政策未核定；本測試 fixture 使用非空合成 Box。
- v70 FIX8、產品 HTML、Builder、BAT／EXE 成品、Google Sites、玩家正式存檔均未修改。
- 未 merge、未 deploy、未 publish、未修改 main。
- 本輪未執行線上網站或 Windows／WebView2 實機測試；未觸發 D-026 交接流程。未來 Windows／WebView2 實機測試仍必須先交接 1-2（Gemini Hydrogen）並通知專案負責人。

## 6. 下一輪

1. 先回讀本輪結束備份、branch HEAD、main HEAD、compare、產品 SHA、workflow SHA。
2. 檢查 runner 在目標 Windows 環境的啟動與 preflight；如有問題先修 runner，不碰產品。
3. 由操作者只用新 profile 與合成 fixture 執行 CR-01 至 CR-05，回傳 metadata-only `audit-observation.json` 及 preflight／UI 證據。
4. 任何實際寫入失敗先保存證據與定位，不得未經決策就改存檔政策或產品格式。
