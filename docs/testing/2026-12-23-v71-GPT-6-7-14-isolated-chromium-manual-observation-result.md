# GPT-6 7-14｜隔離 Chromium 人工觀察紀錄補強結果

- GPT 對話編號：GPT-6 7-14
- 紀錄時間：2026-12-23（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本輪開始 HEAD：`73a1dad1e5ff78ac8b74ae4d979b1eb8c17ca448`
- 本報告建立前 HEAD：`a657146148aeb433cbd294236d8c3e48ccfc7f43`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged，ahead 834／behind 2。
- 唯一產品 HTML Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`，本輪未修改。
- Workflow Blob SHA：`ac430049f6e586691d0701cf03d36fbd333b2b90`，本輪未修改。

## 1. 問題

原隔離 Chromium runner 的 `audit-observation.json` 只記錄檔案 SHA、bytes、mtime、JSON parse 與合成資料結構布林值。瀏覽器前檢、取消 picker、綁定 UI、關閉後檢查需由操作者另外記錄，缺少與機器觀測檔案配對的統一紀錄。

## 2. 實際修改

### Python runner
檔案：`docs/testing/run-v71-isolated-chromium-fsa.py`
Blob SHA：`0e2e0a002c75f67dc9d4dbdd4fdf2736c9dafd62`

新增：
- 自動在隔離暫存目錄產生 `manual-observation.md`。
- 預先填入台灣時間、作業系統、瀏覽器版本、產品 Git Blob SHA、產品複本 SHA-256、合成 fixture 名稱。
- 提供人工勾選欄位：secure context、showSaveFilePicker、showOpenFilePicker、隔離 localStorage、開啟頁面、取消選檔、取消後 SHA／UI、選取合成 fixture、綁定提示、寫入變化、最終 JSON parse、關閉後檔案可讀。
- 明確禁止貼入 JSON 內容、角色清單、notes、portraits 或玩家資料。
- `audit-observation.json` 新增 `manual_observation_file` 欄位，指向同一暫存目錄中的人工紀錄檔。

### Static contract tests
檔案：`docs/testing/2026-12-23-v71-isolated-chromium-fsa-static-contract.test.mjs`
Blob SHA：`6b61e6f2ff685cf97c5a41e5fa76d9efad5db633`

- 原有 6 項測試保留。
- 新增第 7 項測試，檢查人工紀錄欄位、隱私提醒及輸出位置。
- 7/7 PASS。

### 測試規格
檔案：`docs/testing/2026-12-23-v71-isolated-chromium-file-system-access-test-spec.md`
Blob SHA：`eccd767a9cd377fc31296cdc38d77a0b778b86b2`

補充人工紀錄產生方式，並明確要求機器觀測 JSON 與人工紀錄互相指向。原有測試名稱與項目沿用；沒有新增正式測試代號或變更正式決策。

## 3. CI 歷史（保留所有失敗）

| Run | ID | Checkout commit | 結果 | 說明 |
|---|---|---|---|---|
| #97 | `51129701811` | `cb21d7d1b634b409e855776e30cffd3fc334adc3` | SUCCESS | runner 產生人工紀錄檔的初版檢查。 |
| #98 | `51129727158` | `1bf5fbdb44c809b16e019f220f8968ca0df63da1` | FAILURE | 測試斷言使用「不得貼上」，實際文件為「不要貼上」；文字斷言不一致，非 runner 語法或產品失敗。 |
| #99 | `51129886755` | `1bac7a52bd05e07ce54abd0ca5d2ae1cad589e08` | SUCCESS | 修正隱私提醒文字斷言後通過。 |
| #100 | `51129970911` | `b503ba42d18005f7b4d52a4fdc2e02ce7e8f3fa8` | SUCCESS | 增加機器觀測 JSON 對人工紀錄檔的檔名引用。 |
| #101 | `51129987538` | `0fa91d0ee92056e409cc601e447b218beac7a3a1` | SUCCESS | 最終 7/7 static contract tests PASS，所有既有稽核 suites 與 final exit-code gate PASS。 |

最終 CI：
- Run #101：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51129987538
- Job ID：`157897893753`
- 7 tests／7 PASS／0 FAIL。
- Python runner `py_compile` PASS。
- AUD-01／AUD-02、storage、Native／Linked、JSON import、result-contract、CB-01、CB-05／CB-06 全部 PASS。
- Artifact ID：`17576882731`
- Artifact SHA-256：`c727ac2fc75a9ad05b450bdb331f5907d9bae41f81e3845b823d44597a7e7dd7`
- Artifact 已下載，實際 SHA-256 與 GitHub digest 一致；ZIP 內 14 份 audit log 可列出。

## 4. 驗收界線

**已完成**
- runner 人工觀察紀錄產生。
- 人工紀錄與機器觀測 JSON 的檔名連結。
- 隱私提醒與必要人工觀察欄位。
- 7 項 static contract tests。
- Run #99／#100／#101 success。
- Run #101 artifact 下載及 SHA-256 核對。
- 開始備份已建立並回讀。

**靜態／CI**
- Python `py_compile` PASS。
- 7/7 static contract tests PASS。
- 全部既有稽核 suites 與 final exit-code gate PASS。

**尚未執行**
- 操作者本機 Chrome／Chromium／Edge。
- 真實 secure-context／API 前檢畫面。
- 原生 picker 取消與選檔。
- 真實 FileSystemFileHandle 讀取、寫入及 close。
- Windows／WebView2 close-flush。
- 實體磁碟 durability。

CI 是 GitHub hosted Ubuntu 上的靜態檢查與既有 VM harness；不能宣稱已完成真實瀏覽器驗收。人工紀錄表只是證據收集工具，不會自動將任何項目標記通過。

## 5. 正式決策與保護

- v70 FIX8 唯讀；唯一產品 HTML 未修改。
- WP-15／WP-18／WP-24 與 Empty Box 清空政策未核定，本輪未更動。
- 不自動合併或互相覆寫 Native／Linked／localStorage。
- 未接觸玩家正式存檔。
- 未 merge、deploy、publish、改 main 或 Google Sites。
- 本輪未進行 Google Sites 線上檢驗，因此沒有觸發 D-026 的網站交接流程。

## 6. 下一步

在操作者本機執行既有 `docs/testing/run-v71-isolated-chromium-fsa.bat`。只使用 runner 建立的合成 fixture，保留同一暫存目錄內的 `manual-observation.md` 與 `audit-observation.json`。沒有實際瀏覽器與操作證據前，不得把真實 FSA 驗收標示完成。
