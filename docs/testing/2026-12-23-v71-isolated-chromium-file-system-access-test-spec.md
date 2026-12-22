# v71 隔離 Chromium File System Access API 實機測試規格（準備版，未執行）

- GPT 對話編號：GPT-6 7-12
- 日期：2026-12-23（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 開始基線 HEAD：`ce6a17c1420ecefd00be539a6bf7a62f58d3f677`
- 本輪開始備份：`mailbox/02-GPT-6/2026-12-23_GPT-6_7-12_開始備份.md`
- 開始備份 Blob SHA：`28a1a8eb6ca77c35b695c8be5f57202577b47ce6`
- 產品 HTML：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA-1：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- 性質：隔離測試準備規格；不是測試結果、不是產品修正，也不代表負責人核准資料政策。

## 1. 目標與邊界

將 GPT-6 7-11 的 CB-05／CB-06 production callback VM harness（12/12 PASS）推進至真實 Chromium 環境，實際觀察：
- secure context 與 `showSaveFilePicker` API 是否可用；
- 真實使用者點擊手勢及瀏覽器原生檔案選擇器；
- 真實 FileSystemFileHandle `getFile()`、`File.text()`、`createWritable()`、`write()`、`close()`；
- Linked JSON 目標檔案是否實際變更、輸出是否仍為可解析的完整 JSON；
- picker 取消時是否沒有改動 fixture；
- 瀏覽器隔離 profile 的 localStorage 是否與日常 profile 分離。

**不測試也不推論**實體斷電 durability、跨裝置同步、Windows WebView2 close deadlock、localStorage quota 注入、玩家真實存檔復原政策。這些另有前置條件。

## 2. 隔離設計

使用 `docs/testing/run-v71-isolated-chromium-fsa.py` 及 Windows 啟動器 `docs/testing/run-v71-isolated-chromium-fsa.bat`：
1. 從目前 repository checkout 複製唯一產品 HTML 至全新系統暫存工作目錄；不改原始 HTML。
2. 建立獨立 Chromium user-data-dir；禁止沿用日常瀏覽器 profile、擴充套件及登入狀態。
3. 以 `127.0.0.1` 隨機埠提供 localhost HTTP；loopback localhost 屬 Chromium secure context 判定範圍。
4. 產生全新虛構 fixture：只含公開角色 ID `miyabi` 與合成欄位；Box、notes、portraits、prefs 均為測試資料，不含任何玩家內容。
5. 瀏覽器先開啟 preflight 頁，顯示 user agent、`isSecureContext`、`showSaveFilePicker`、`showOpenFilePicker` 與 localStorage 基本可用性，再由操作者開啟複製的產品 HTML。
6. 操作者在產品內點擊「綁定本機自動存檔」，只選取工作目錄中的 `zzz54score-chromium-fixture.json`。不得選擇任何其他檔案。
7. runner 僅監看 fixture 的 SHA-256、位元組長度、JSON parse 結果與 mtime；不記錄或輸出 payload 內容。
8. runner 同時建立 `manual-observation.md`，供操作者記錄前檢結果、取消選檔、綁定提示、檔案變化與關閉後檢查；此紀錄不自動判定通過。
9. 測試結束關閉隔離瀏覽器並按 Ctrl+C，runner 寫出 metadata-only `audit-observation.json`。暫存目錄保留供檢查，需由操作者自行刪除。

## 3. 執行前安全檢查

- [ ] 已確認工作目錄為 runner 新建的暫存目錄。
- [ ] 瀏覽器視窗是 runner 新建的隔離 profile，不是平常使用的瀏覽器視窗。
- [ ] preflight 顯示 `isSecureContext=true`。
- [ ] preflight 顯示 `typeof showSaveFilePicker === "function"`。
- [ ] fixture 名稱為 `zzz54score-chromium-fixture.json`，且只有合成的 `miyabi` 測試紀錄。
- [ ] 不選取、不匯入、不覆寫其他任何檔案。

任何一項不成立：停止測試，不得繼續選檔。

## 4. 測試案例與通過標準

| ID | 操作 | 可接受觀測 | 判讀 |
|---|---|---|---|
| CR-01 | 開啟 preflight | localhost secure context=true；File System Access API 可用 | 只證明此瀏覽器／此啟動環境支援 API |
| CR-02 | 開啟產品頁並取消 picker | fixture SHA-256 不變；UI 不顯示已綁定 | picker cancel control |
| CR-03 | 重新點擊綁定並選取指定 fixture | 讀取成功，顯示已綁定提示；不選其他檔案 | 真實 picker、handle 與 read path |
| CR-04 | 綁定後等待 async write/close | fixture SHA-256 改變；檔案可重新 parse；根物件仍有 `box`，含合成 `miyabi` key | 真實瀏覽器 writer path 有落檔變更；不等同斷電 durability |
| CR-05 | 關閉產品頁後檢查 fixture | JSON 可解析且只有測試資料 | 確認測試目標檔案仍可讀；不代表所有 close lifecycle 情境通過 |

CR-04 若沒有變更，不可直接判定產品 bug：先保留 runner metadata、瀏覽器版本與 console 訊息，確認 picker 是否選對檔案、瀏覽器是否授權、產品是否排程寫入，再建立獨立缺陷觀察。不可為了讓測試通過而修改 fixture 或正式產品。

## 5. 證據欄位

只記錄：
- 日期時間（UTC+8）、作業系統版本、Chromium／Chrome／Edge 版本、Python 版本；
- 產品 HTML SHA-256 與 Repo Blob SHA-1；
- secure context、API availability；
- fixture 初始／觀測到的 SHA-256、bytes、JSON parse 布林值、mtime；
- 操作步驟 ID、操作者回報的 UI 結果；
- 最終 runner observation JSON；另記錄 Box key 集合是否恰為合成 `miyabi`、notes／portraits 是否為空物件、頂層 keys 是否屬產品允許集合（僅布林值，不輸出資料內容或 key 清單）。
- runner 產生的 `manual-observation.md`，記錄瀏覽器前檢與人工操作結果；`audit-observation.json` 以 `manual_observation_file` 欄位指向同一份人工紀錄；不得貼入玩家資料或完整 JSON。

禁止記錄：玩家 JSON 內容、角色清單、notes、portraits、日常瀏覽器 profile、個人檔案路徑以外的敏感資訊、帳號登入狀態。

## 6. 依賴與未授權事項

- WP-15 schema：未知角色 ID／未知欄位拒絕、保留或隔離仍待負責人核定。測試只使用已知 `miyabi` 及允許欄位，不代表 schema 政策已核定。
- WP-18：Native／Linked／localStorage 權威來源與衝突策略未核定；不得自動合併或互相覆寫。
- WP-24：全目的地 save/flush 依賴 WP-18／WP-21，仍未核定。
- Empty Box 清空確認政策未核定；本測試使用非空合成 Box，避免碰觸該政策。
- 本規格不授權 Windows／WebView2 實機 close-flush 測試。該項依 D-026 先完成 1-2（Gemini Hydrogen）交接並通知專案負責人，再依負責人授權執行。
- 本規格不授權 Google Sites 發布、修改正式 v71 頁或 candidate 頁。

## 7. 本輪驗收狀態（建立規格時）

- 已完成：Repo 基線核對、開始備份建立及回讀、產品 callback／schema 入口靜態追查、隔離方案設計。
- 靜態確認：產品使用 `showSaveFilePicker`、讀取 handle 檔案、驗證 full payload／Box-only JSON，之後啟用 Linked handle 並呼叫 save path。
- 尚未執行：Chromium 真實瀏覽器、原生 picker、真實 handle 讀寫、真實 close、Windows／WebView2。
- 不可將後續 preflight 通過稱為產品驗收；只有 CR-01 至 CR-05 逐項有證據才能標記對應項目。
- 本文件與 runner 均不得改動唯一產品 HTML。
