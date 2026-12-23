# GPT-6 7-11 接續補強｜CB-05／CB-06 真實產品保存鏈整合測試

- 日期：2026-12-24（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 接續目標：GPT-6 7-11 CB-05／CB-06 Production Callback VM 深化
- 唯一產品 HTML：`shared/app/ZZZ54Score_v70_Source.html`
- Product Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`（本輪未修改）

## 1. 本輪重新定位

回讀 7-11 開始／結束備份、7-11 結果報告，以及 7-12／7-13／7-14 後續紀錄。

7-11 原始工作已完成：
- CB-05／CB-06 callback VM harness：12/12 PASS（Run #89）。
- 原始 callback、saveStorage、savePrefs 由產品 HTML 抽取。
- 但該 harness 的 `syncDesktopDiskSave()` 是 synthetic stub；writer create/write/close 也由測試環境模擬。
- 產品真正的 `queueLinkedFileWrite()` 另有獨立 runtime harness；`syncDesktopDiskSave()`／`flushPendingSaves()` 另有 save-flush harness。
- 因此，7-11 已分別測到 callback 與保存鏈片段，但沒有一個測試把 exact callback、exact scheduler、exact queue、exact flush 串在同一次執行。

7-12／7-13／7-14 已完成隔離 Chromium runner 準備、runner contract static checks、人工觀察紀錄補強；但操作者本機真實 Chromium／Edge、原生 picker、真實 FileSystemFileHandle、Windows／WebView2 與實體磁碟 durability 仍未驗證。本輪不重複宣稱已完成這些實機測試。

## 2. 本輪新增補強

新增測試：
- `docs/testing/2026-12-24-v71-CB05-CB06-linked-bind-real-save-chain-integration.test.mjs`
- 初版 Blob SHA：`0363ac92f18cef8654e800c0a12a716e85843f21`
- 本輪再次修正 escape-parser 的單一反斜線判斷，並移除重複斷言；最新 Blob SHA：`1b9e71c694b07b591426e56a1edda958cdc56a75`

測試設計：
- 從唯一產品 HTML 抽取原始 Linked bind callback。
- 從同一產品 HTML 抽取原始 `savePrefs()`、`saveStorage()`、`syncDesktopDiskSave()`、`queueLinkedFileWrite()`、`flushPendingSaves()`。
- 以 synthetic DOM、localStorage、File Handle、timer 與 writer 故障注入執行；不使用玩家資料或正式存檔。
- 觀察 callback 顯示綁定成功時，是否只完成排程而尚未完成 writer close。
- 觀察 flush 是否等待真實產品 queue chain 完成。
- 注入 write／close failure，檢查產品 queue 是否嘗試 abort 並將 `linkedFileSaveLastOk` 設為 false。
- 測試程式以 Git blob SHA（而非一般檔案內容 SHA-1）固定產品來源。

## 3. Workflow 接線

更新：
- `.github/workflows/v71-aud01-aud02-audit.yml`
- 初版 Blob SHA：`add3de5f1e3c69c392af85f1b7361be1c0e3210c`
- 本輪補充 workflow 說明並嘗試觸發重新執行；最新 Blob SHA：`81e2a2777dff19b45b6e9109e8a68997109e696a`

新增 path filter、獨立測試步驟、raw log artifact 與 final exit-code gate。此 workflow 仍只在 audit branch 執行，不部署產品。

## 4. CI 實際結果與修正紀錄

- Run #105：`51405538295`，workflow final gate FAILURE。新增整合測試當時尚未具備有效測試執行結果；保留失敗紀錄。
- Run #106：`51405605310`，workflow final gate FAILURE。新測試暴露 harness 自身錯誤：VM source join separator 形成非法 token，且產品 SHA 使用一般內容 SHA-1，卻拿 Git blob SHA 比對。
- Run #107：`51405654348`，workflow final gate FAILURE。回讀 artifact 原始 log，確認 4 項測試均未通過：前三項因 VM source join separator 非法 token；第四項因 SHA 計算方式錯誤。這些是新測試 harness 的錯誤，不是產品程式測試失敗。
- 修正 commit：
  - `e0b776d027ebe7e4c8f63c153ccff83b5970c4c1`：改用 Git blob SHA 算法。
  - `1e46735c1b55c2f61ea8c1bc39baa2df56758926`：修正 VM source join separator。
  - `0c5fea4b5374c9658cf33cf0ce55bbb1dbfe8808`、`4c7e7e69f3719fe36660e62950be3b088b1b2d56`：更新 workflow 註解，明確標示 callback harness 與 exact production save-chain integration 皆為必要測試。
- 本輪再次發現並修正 escape-parser 的反斜線比對錯誤，最新測試已回讀確認。
- 為避免只靠 test-file path filter 未觸發，另更新 workflow trigger marker 與 workflow 本身；但 GitHub run 查詢仍未回傳對應 push run，commit status 也沒有 checks。
- 因此，最新測試程式尚未取得 CI 執行結果；不可標記 PASS。

## 5. 本輪結論

**已完成**
- 回讀 7-11 到 7-14 的既有證據與未完成界線。
- 找出 7-11 callback harness 與 production save-chain runtime harness 之間的整合測試缺口。
- 新增 exact production function integration harness。
- 將新測試接入 audit workflow。
- 讀取 Run #107 artifact 原始 log，定位 harness 的兩個測試基礎錯誤並提交修正。

**靜態／程式編輯**
- 新測試與 workflow 已寫入 Repository。
- GitHub 已回讀確認最新 test Blob SHA 與 workflow Blob SHA。
- 尚未取得最新修正後 CI 成功結果；本輪 commit 的 workflow run 查詢為空，combined status 無 checks。

**尚未驗證**
- 最新整合測試是否全部通過（需取得實際 Actions run；目前尚無 run/checks）。
- 真實 Chromium／Edge File System Access API、原生 picker、permission、quota／SecurityError。
- Windows／WebView2 close-flush、實體磁碟 durability。
- 玩家正式存檔的任何讀寫。

## 6. 保護界線

- 未修改產品 HTML、Builder、BAT、EXE、v70 FIX8、正式存檔格式或玩家資料。
- 未修改 main；未 merge、deploy、publish 或更新 Google Sites。
- WP-15／WP-16／WP-18／WP-24 及 Empty Box 政策仍待專案負責人核定。
- 本輪不是產品缺陷修復，也不是實機驗收。

## 7. 下一步

1. 先取得修正後整合測試的 GitHub Actions 成功 run，回讀原始 log 與 artifact。
2. 成功後將 exact callback／scheduler／queue／flush 的整合證據與 7-11 原有 12/12 結果分開記錄，不合併測試分母。
3. 再依既有 7-12／7-13／7-14 隔離 runner 規格，等待操作者本機使用新 profile 與合成 fixture 執行真實 Chromium 測試。
4. 不因 VM／CI 通過而標示真實瀏覽器或 Windows／WebView2 驗收完成。


---

## 7-12 後續狀態更正（2026-12-24）

7-11 原文中「尚未取得修正後 CI 結果」是當時紀錄。後續 Run #114 已完成，故追加更正，不刪除原始歷史：

- GitHub Actions Run #114：`51406645439`，commit `549cd74c6a17052476fa8c502b8e21b8df5a8576`，SUCCESS。
- exact production save-chain integration：4/4 PASS。
- CB-05／CB-06 production Linked bind callback VM：12/12 PASS。
- CB-01 production import callback VM：13/13 PASS。
- Artifact ID：`17693283154`；SHA-256：`434a4f7a30133c86a60f72d19a4e7c5284378277b72daada3f44ac3097536efb`；已下載並讀取關鍵原始 log。
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51406645439
- 7-12 完整回讀報告：`docs/testing/2026-12-24-v71-GPT-6-7-12-CB05-CB06-save-chain-CI-artifact-verification.md`

此成功僅限 GitHub Actions Ubuntu／Node VM 與合成 fixture。CB-01 Browser 目的地寫入失敗後仍繼續同步／顯示匯入成功的既有風險，仍在測試中被重現，沒有修復。真實 Chromium／Edge、Windows／WebView2、實體磁碟與玩家資料均未實測。
