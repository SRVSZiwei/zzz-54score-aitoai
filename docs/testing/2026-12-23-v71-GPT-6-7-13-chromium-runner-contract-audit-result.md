# GPT-6 7-13｜Chromium FSA runner 契約稽核與 CI 結果

- GPT 對話編號：GPT-6 7-13
- 紀錄時間：2026-12-23（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本輪開始 HEAD：`38db1371ad865e236e1826417ef0614221add10f`
- 本報告建立前 HEAD：`709c70fdfd526b6eb88b934070b848c86418ac37`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged，ahead 824／behind 2。
- 唯一產品 HTML Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`，本輪未修改。

## 1. 本輪目標與實際成果

本輪不假設上一輪 runner 一定正確，而是直接以產品原始 HTML 驗證 fixture schema、linked-bind callback、writer、隔離 profile 與 evidence output。

新增／更新：
1. `docs/testing/2026-12-23-v71-isolated-chromium-fsa-static-contract.test.mjs`
   - Blob SHA：`d2ef00f7ab3a7244bf8806853e832c51c30af755`
   - 6 個 Node static contract tests。
2. `docs/testing/run-v71-isolated-chromium-fsa.py`
   - Blob SHA：`c0e8f84b70dd9f0c110c7cc265652b51e6a16a76`
   - 加強最終 fixture metadata checks：Box key 集合是否恰為合成 miyabi、notes／portraits 是否為空、full-payload 頂層 keys 是否仍屬允許集合。
   - 只輸出布林值，不輸出 payload 或角色 key 清單。
3. `docs/testing/2026-12-23-v71-isolated-chromium-file-system-access-test-spec.md`
   - Blob SHA：`a98a45f57fab4c4f3b72188767cb9bd772f3533a`
   - 補充 metadata-only fixture integrity evidence 定義。
4. `.github/workflows/v71-aud01-aud02-audit.yml`
   - Blob SHA：`ac430049f6e586691d0701cf03d36fbd333b2b90`
   - 增加 static contract test path filter 與 CI step。

## 2. 產品 schema／callback 靜態核對

直接從唯一產品 HTML 讀取並核對：
- Full payload 允許欄位：`version`、`savedAt`、`lang`、`box`、`notes`、`portraits`、`prefs`。
- `version` 僅接受 `v70`。
- Box record 欄位僅接受 `owned`、`pct`、`m`、`w`。
- `miyabi` 確認存在於產品 AGENTS 清單。
- Fixture 的空 notes／portraits／prefs 與目前 full payload validator 相容。
- Linked bind 使用 `showSaveFilePicker`、`handle.getFile()`、`File.text()`；full payload 驗證與 staging restore 後才啟用 handle。
- 空白 JSON 有獨立 confirm；取消不應啟用 handle。
- 綁定成功後呼叫 saveStorage；writer 依序 await `createWritable()`、`write()`、`close()`。

以上是靜態原始碼核對，不是真實瀏覽器執行結果。

## 3. CI 歷史（保留失敗）

| Run | ID | Checkout commit | 結果 | 說明 |
|---|---|---|---|---|
| #92 | `51128524551` | `49a70001a88c3766b8f48cd3b7025b07054c3fa7` | FAILURE | 新 static test 的 3 個 selector／regex 寫錯；產品與 runner 未執行失敗。 |
| #93 | `51128690884` | `c9e0da5e8a6d7068cb5f55ffefa7ebea9c8af0b2` | FAILURE | 尚有 1 個 localhost server regex assertion 錯誤。 |
| #94 | `51128715934` | `38db1371ad865e236e1826417ef0614221add10f` | SUCCESS | 6/6 static contract tests PASS；全部既有 suites 與 final exit-code gate PASS。 |
| #95 | `51128895050` | `210bed5b8395dddc46e6964b1a5e4bf4aa9d1f0e` | SUCCESS | runner metadata integrity checks 語法／靜態 contract 與既有 suites PASS。 |
| #96 | `51128912746` | `a89521f973cf3553a6ae2dd8c48fc900dd3d00b8` | SUCCESS | 最終 6/6 static contract tests PASS；全部既有 suites 與 final exit-code gate PASS。 |

最終 CI：
- Run #96：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51128912746
- Job ID：`157894105070`
- Checkout commit：`a89521f973cf3553a6ae2dd8c48fc900dd3d00b8`
- Static contract：6 tests／6 PASS／0 FAIL。
- AUD-01／AUD-02、storage、Native／Linked、JSON import、result-contract、CB-01、CB-05／CB-06 全部 PASS。
- Artifact ID：`17575244973`
- Artifact SHA-256：`978a076e6139f838c67245ea9f6cec1d830926b93c4044ab18034a5c0542b975`
- Artifact 已下載並以 SHA-256 實際比對 GitHub digest，一致；ZIP 內 14 份 audit log 均可列出。

## 4. 嚴格驗收界線

**已完成**
- Repo 基線與正式產品 SHA 核對。
- Runner fixture 對應目前 v70 full-payload schema。
- 6 項 static contract tests。
- runner final fixture metadata integrity checks。
- workflow path filter、語法與 Node static contract CI。
- Run #94／#95／#96 success、Run #96 artifact 下載及 SHA-256 核對。
- 開始備份建立與回讀。

**靜態／CI 驗證**
- 6/6 static tests PASS。
- runner Python `py_compile` PASS。
- Run #96 既有稽核 suites 與 final exit-code gate PASS。

**尚未執行／尚未驗證**
- 本機 Chrome／Chromium／Edge 啟動。
- 真實 secure-context preflight 畫面。
- 真實 OS picker、使用者手勢與 permission grant。
- 真實 FileSystemFileHandle 讀取、寫入、close。
- 真實 localStorage quota／SecurityError。
- 實體磁碟 durability。
- Windows／WebView2 close-flush。

Run #94／#95／#96 均為 GitHub hosted Ubuntu 靜態／既有 VM harness；不等於 Chromium 實機驗收。

## 5. 保護與正式決策

- v70 FIX8 唯讀；唯一產品 HTML 未修改。
- 未修改 WP-15、WP-18、WP-24、Empty Box 清空政策。
- 不自動合併或互相覆寫 Native／Linked／localStorage。
- 未 merge、deploy、publish、改 main 或 Google Sites。
- 未接觸玩家正式存檔。
- Windows／WebView2 實機測試仍依 D-026 先交接 1-2（Gemini Hydrogen）並通知專案負責人。

## 6. 下一輪

1. 先核對本輪結束備份、branch HEAD、main HEAD、compare、產品／workflow SHA。
2. 進入操作者本機的隔離 Chromium 實機 CR-01 至 CR-05。
3. 只選 runner 建立的 `zzz54score-chromium-fixture.json`。
4. 回收 metadata-only `audit-observation.json` 與 preflight／UI 證據。
5. 真實瀏覽器未執行前，不將 FSA 實機項目標記完成。
