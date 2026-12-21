# GPT-6 7-4 WP-18／WP-24 Browser／Native／Linked 組合故障矩陣工作紀錄

- GPT 對話編號：GPT-6 7-4（接續工作）
- 紀錄時間：2026-12-21（台灣時間 UTC+8）
- Repo：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本紀錄建立前 HEAD：`812bc46b5887e7206606586901a9a03a791ea869`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- 本紀錄建立前 compare：ahead 607／behind 2
- 唯一產品 HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- v70 FIX8：唯讀，未觸碰

## 0. 接手提醒

接手者先回報最新記憶紀錄：最新 GPT 對話編號、紀錄時間、備份路徑、接續來源、Repo 基線。GPT handoff 不可誤稱負責人原始決策。

## 1. 本輪範圍

延續 GPT-6 7-4 的 WP-18／WP-24 保存來源與 close flush 稽核，增加 Browser／Native／Linked 同一 attempt 的組合故障測試。只新增測試 harness、workflow 執行步驟與 trigger marker；沒有修改產品 HTML、Builder、BAT、EXE、玩家資料、main 或 Google Sites。

## 2. 新增測試工具

檔案：`docs/testing/2026-12-21-v71-WP18-WP24-combined-destination-fault-harness.mjs`

Blob SHA：`cb948097d993cd18a95e4b2ead8b07da8f5d8e12`

以既有 `2026-12-21-v71-save-flush-runtime-harness.mjs` 為基礎，沿用從唯一產品 HTML 擷取的實際 save／flush functions，新增兩組組合情境：

1. Native write Promise reject + Linked close reject。
2. Browser Box key setItem throw、同一 Browser attempt 的 prefs key 仍可寫入 + Native reject + Linked close reject。

第二情境用 selective key failure，而非所有 Browser keys 一起 throw；測試預期確認 Browser 部分成功與另外兩個目的地失敗可同時出現。

## 3. Workflow 接線

已修改 `.github/workflows/v71-aud01-aud02-audit.yml`，加入：
- combined destination runtime step；
- step exit code output；
- artifact log；
- enforce test exit code gate。

Workflow Blob SHA：`ba6d13493bd4c3d4cba73978580591df254e8584`

已更新 `docs/testing/v71-audit-run-trigger.txt`，追加 GPT-6 7-4 trigger marker。

Trigger Blob SHA：`2cd474dbd413586a8c61b204e857c4d9e2305dcf`

## 4. 執行狀態與重要限制

截至本紀錄建立前：
- GitHub API 對新提交查詢 push workflow runs，回傳空陣列。
- 因此沒有本輪 Actions run ID、job ID、artifact ID、artifact digest 或 runner log。
- 可能原因之一是 GitHub API connector 建立的提交未觸發 push workflow；目前沒有足夠證據確認原因。
- 不得宣稱 harness 已在 GitHub runner 執行。
- 不得把新增的 expected-failure assertion 當成已觀察到的產品缺陷。
- 必須在可執行的 Actions run 或其他可驗證 Node runtime 環境中執行後，才可填入測試結果。

Harness 預期檢查的條件不是測試結果：兩組情境應觀察 Native lastOk=false、Linked lastOk=false、Native write call、Linked createWritable/write/close/abort；第二組還應觀察 Browser Box write fail 與 sibling prefs write success。以上均待執行確認。

## 5. 已確認的產品政策邊界

以下仍未核定，本輪沒有代替負責人選擇：
- WP-18：Browser／Native／Linked source authority、revision／generation conflict policy。
- WP-24：per-destination attempt result、Browser-only／no-destination／partial success 與 close policy。
- Empty Box destructive confirmation。
- P0 §9.6 unknown role／unknown field 拒絕、保留或隔離政策。

不得因本輪 GO 把提案當成正式核准；不得修改唯一產品 HTML 或存檔格式。

## 6. 驗收狀態

- 已完成：新增 combined harness；workflow 接線；trigger marker 更新；GitHub file write 成功。
- 已完成靜態核對：新 harness、workflow step、exit-code gate、trigger marker 均已從 branch ref 讀回。
- 尚未完成：本輪組合 runtime 執行、Actions log、artifact readback、結果報告。
- 尚未驗證：Chromium／Windows／WebView2、真實 localStorage、File System Access API、實際磁碟與 close timing。
- 未修改：產品 HTML、Builder、BAT、EXE、玩家資料、main、Google Sites。
- 未 merge、未部署。

## 7. 接續步驟

1. 取得本次 workflow run；若沒有自動觸發，使用有權限的 GitHub Actions 手動 dispatch 或在本機 Node 22 checkout branch 執行 harness。
2. 保存完整 stdout／exit code，核對兩組情境是否真的觀察到預期狀態。
3. 若 harness 自身 assertion／fixture 有誤，先修正測試工具並重新執行；不可把 harness 錯誤算產品缺陷。
4. 更新報告、保存 artifact digest、回讀報告與備份。
5. 進入 Chromium／Windows／WebView2 前，依 D-026 先交接 1-2（Gemini Hydrogen）並通知專案負責人。
