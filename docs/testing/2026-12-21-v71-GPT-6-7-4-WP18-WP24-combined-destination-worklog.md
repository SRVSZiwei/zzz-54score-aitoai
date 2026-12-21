# GPT-6 7-4 WP-18／WP-24 Browser／Native／Linked 組合故障矩陣工作紀錄

> 狀態更新：本文件第 8 節記錄後續實際 runner 結果，並取代前面第 4–6 節當時「尚未執行／尚無 runner」的暫時狀態；歷史紀錄保留以供追溯。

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
## 8. GPT-6 7-4 combined runtime 執行結果（2026-12-21 22:09 UTC+8）

### 8.1 首次 runner 執行與測試工具修正
- 首次可讀取的 Actions Run `50812779887`（Job `156814895700`）執行時，combined harness assertion 因事件順序比對方式過度嚴格而失敗。
- runner 實際事件順序包含額外的 `native-write`，導致原本以連續字串 `createWritable,write,close,abort` 驗證的 assertion 不成立；此為 harness assertion 問題，不計為產品缺陷。
- 已將 assertion 改為檢查 createWritable、write、close、abort 的相對先後索引，允許其他事件插入；不改產品 HTML 或 Builder。
- 修正後 harness Blob SHA：`68cca9b959aba08261a8371aca952e19c0fae671`。

### 8.2 修正後 Actions 實際執行
- Workflow Run：`50818446764`
- Job：`156834439529`
- Event：`push`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- Checkout Commit：`f9eb0166d0654324f09d349cf2eaeb5aa0aca408`
- 狀態：`completed / success`
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50818446764
- Artifact ID：`17444083403`
- Artifact name：`v71-aud01-aud02-audit-f9eb0166d0654324f09d349cf2eaeb5aa0aca408`
- Artifact size：6,650 bytes
- GitHub digest：`sha256:c07e3615c5e38c91361378d464bc52cf67b0e36936e75f962e736f921c1a5f02`
- 已下載 ZIP 並在執行環境回讀；本地計算 SHA-256 與 GitHub digest 完全一致。ZIP 內含 10 個 log 檔案。

### 8.3 Combined destination runtime 的實際觀察
兩組 isolated cases 均由 Node 22 runner 執行並通過修正後 assertion，記為 **2 expected failure observations**（不是 2 個測試通過修復）：

1. `combined-native-reject-linked-close-reject`
   - Browser synthetic Box、prefs 兩個 key 均成功寫入。
   - Native write 失敗，`desktopDiskSaveLastOk=false`。
   - Linked close 失敗，`linkedFileSaveLastOk=false`，且有 abort。
   - `flushResult=false`。
   - `warningCount=0`。

2. `combined-browser-box-failure-native-reject-linked-close-reject`
   - Browser Box key 寫入失敗；同輪 sibling prefs key 寫入成功。
   - `warningCount=1`。
   - Native write 失敗，`desktopDiskSaveLastOk=false`。
   - Linked close 失敗，`linkedFileSaveLastOk=false`，且有 abort。
   - `flushResult=false`。

兩組觀察到的 event order 均為：
`native-write → createWritable → write → native-write → close → abort`。
Harness source trace 已定位兩次 Native event 的測試來源：每個 scenario 先於第 70 行明確呼叫 `__saveStorage()` 模擬既有 queued save，再於第 79 行呼叫 `__flush()`；因此 event 序列中的兩次 `native-write` 分別來自初始 save 與 flush，不足以證明同一輪產品邏輯重複寫入。這是 harness 設計可解釋的兩次呼叫，後續若要測試單次 flush 的 native call count，應另設隔離 case。

### 8.4 同一 Actions run 其他測試結果
- AUD-01／AUD-02：30 tests，20 expected failures，10 controls；整體 test runner exit 0。
- Save/flush runtime：9 isolated cases，5 expected failure observations。
- Empty Box runtime：2 cases，2 expected failure observations。
- Linked bind blocked-section runtime：3 cases，3 expected failure observations。
- Linked write/close/abort runtime：6 cases，6 passes。
- Native hydrate Browser-write runtime：1 case，1 expected failure observation。
- Python production save guard：24 tests，24 PASS。
- Node HTML static guard：2 inline scripts parse、9 team-slot fixtures、4 C1 variant pairs、8 same-variant keep callsites，PASS。
- Workflow overall：success。成功表示 runner/test commands 按預期完成；expected-failure observations 仍代表待修產品行為，不表示已修復。

### 8.5 相關檔案基線與未變項
- Product HTML Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`（未修改）。
- Workflow Blob SHA：`ba6d13493bd4c3d4cba73978580591df254e8584`（未修改）。
- Trigger file Blob SHA：`63bde9f1b7a4352d93ab4ba72a4d594a9dc53e17`。
- Combined harness Blob SHA：`68cca9b959aba08261a8371aca952e19c0fae671`。
- 本輪未修改 Builder、BAT、EXE、玩家資料；main 未修改；未 merge、未部署。
- GitHub compare：ahead 612／behind 2；main HEAD 仍為 `8f1a43d76c5a8be6b35e49719de00e7ff359b645`。

### 8.6 驗收分類
- 已完成：Node 22 GitHub runner 實際執行 combined harness；修正 harness assertion 後重新執行成功；artifact ZIP 下載、回讀及 SHA-256 核對。
- 已完成：2 組 combined destination fault observations，並有完整 JSON event records。
- 靜態檢查／runner 測試：AUD-01／02、Python save guard、Node HTML static guard。
- 尚未完成：重複 Native event 的 call-site tracing；產品層修復；Browser／Native／Linked per-destination result contract。
- 尚未驗證：Chromium／Windows／WebView2、真實 localStorage、File System Access API、實際磁碟及 close timing。
- 正式政策仍待核定：WP-18 authority/revision；WP-24 result/close policy；Empty Box confirmation；P0 §9.6 unknown role/field policy。
## 9. GPT-6 7-4 單次 flush Native call-count 與 Browser write outcome 複核（2026-12-21 22:30 UTC+8）

### 9.1 單次 flush Native call-count 隔離測試
- 在 combined destination harness 增加 preSave 控制，讓新情境略過先前的 __saveStorage()，只執行一次 __flush()。
- 新增 single-flush-native-call-count：Native-only、Native Promise success、沒有 Linked handle、沒有前置 save。
- Node 22 GitHub runner 實際輸出：flushResult=true；order=["native-write"]；Native write 呼叫次數恰為 1。
- 結論：單次 flush 只呼叫一次 Native write。先前 combined case 的兩次 native-write 是 harness 明確先呼叫 __saveStorage()，再呼叫 __flush() 所致；不是單次 flush 重複呼叫的證據。

### 9.2 Browser write 成功／失敗觀察修正
- 複核舊 harness 發現：原本 writes.push(key) 在 synthetic setItem throw 前執行，因此 writes 只代表「嘗試寫入」，不能證明成功寫入。
- 已修正 harness，新增 successfulWrites，只在該 key 沒有 throw 後才記錄成功；並將 selective-failure assertion 改為檢查成功集合。
- 新 Actions Run 64 實際輸出：Browser Box 的 writes 有 synthetic-box，但 successfulWrites 沒有它（失敗）；Browser prefs 的 successfulWrites 有 synthetic-prefs（成功）。
- 因此已直接證實同一情境 Browser Box 失敗、sibling prefs 成功。
- 更正範圍：先前僅根據 writes attempted list 描述 sibling success 的紀錄，在這次修正前證據不足；現在以 successfulWrites runner output 補足。未更改產品 HTML。

### 9.3 GitHub Actions Run 64
- Run：50822416387；Job：156848128786；Run number：64。
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50822416387
- Event：push；branch：audit/w0-rupture-delta-continuation-2026-12-21。
- Checkout SHA：831a102a27f3d644fb1f00665ff8be47cb6d12b3。
- 狀態：completed / success。
- Artifact ID：17446998021；size：6,756 bytes；digest：sha256:3f2bb3860794f1474ab36509c46f9288f4058e03ab1b9915771c7f1ef068d98f。
- Artifact ZIP 已下載至執行環境並列出 10 個 log；本地 sha256sum 與 GitHub digest 一致：3f2bb3860794f1474ab36509c46f9288f4058e03ab1b9915771c7f1ef068d98f。
- Combined harness Blob SHA：7b62aaa5d6e86b5504523a20e47e9ca87916bc07。
- Trigger Blob SHA：029a14fc239334f28dc5ba3b787aca1e00fc2823。

### 9.4 Run 64 其餘結果
- AUD-01／AUD-02：30 tests；20 expected failures；10 controls。
- Empty Box：2 expected failure observations。
- Native hydrate Browser-write：1 expected failure observation。
- Linked bind blocked-section：3 expected failure observations。
- Linked write／close／abort：6 passes。
- Save/flush：9 isolated cases；5 expected failure observations。
- Combined destination：2 cases；2 expected failure observations；新增單次 flush Native call-count control 1 pass。
- Python production save guard：24 PASS。
- Node HTML static guard：2 inline scripts parse、9 team-slot fixtures、4 C1 variant pairs、8 same-variant keep callsites，PASS。
- Workflow overall：success。這些是 Node 22／GitHub runner synthetic tests，不是 Chromium／Windows／WebView2 實機驗收。

### 9.5 本輪基線及未變項
- Final branch HEAD（備份提交前）：9cf70dd927df92568dac0eddb9525c9bcdbaf3ff。
- main HEAD：8f1a43d76c5a8be6b35e49719de00e7ff359b645；compare ahead 620／behind 2。
- Product HTML Blob：d9d9f0b2b5c823fb6245699c5b11b8407ae82dee（未修改）。
- Builder Blob：a54a223f6728a0a89d06b3b97fec646f521b13e6（未修改）。
- DECISIONS Blob：0f32a703c98cbb0969e9d0e0db5498f7669a6964（未修改）。
- v70 FIX8、玩家資料、BAT、EXE、main、Google Sites 均未修改；未 merge、未部署。

### 9.6 待續與限制
- 產品缺陷仍存在：Browser setItem failure 不進 flush result；stale last-ok flags；no destination 仍可 flush true；flush Promise 無自身 deadline；JSON import／Linked bind／Native hydrate 各入口 recovery write failure 的逐目的地結果不一致。
- WP-18 source authority/revision、WP-24 destination result/close policy、Empty Box confirmation、P0 §9.6 unknown role/field policy 均未核定；不可改存檔格式或代負責人決策。
- 尚未進行 Chromium／Windows／WebView2、真實 localStorage、File System Access API、實際磁碟與 close timing 實機測試。
- 依 D-026，任何 Google Sites 線上實機測試前仍須先交接 1-2（Gemini Hydrogen）並通知專案負責人。
## 10. GPT-6 7-4 三入口 Browser recovery destination outcome 稽核（2026-12-21 22:48 UTC+8）

### 10.1 新增與擴充 harness
- 新增 JSON import callback runtime harness：docs/testing/2026-12-21-v71-json-import-browser-destination-runtime-harness.mjs；Blob SHA 345bf0f7a7a49b2b7d1caea561ab15b692f865ab。
- 擴充 Native hydrate harness：docs/testing/2026-12-21-v71-native-hydrate-runtime-harness.mjs；Blob SHA 1208787987cb9253b780060616582016f7097bc9。加入 attempted／successful／failed Browser writes 與 selective failure case。
- 擴充 Linked bind harness：docs/testing/2026-12-21-v71-linked-bind-runtime-harness.mjs；Blob SHA 0bf1c356379d131185f5ebe84d7bc177c92b2dec。加入 attempted／successful／failed Browser writes 與 Box failure／prefs sibling success case。
- Workflow 已加入 JSON import harness 執行及 exit-code gate；Workflow Blob SHA 5adf47fd802e1e169a586cfcf34b8d6a612f8e4b。

### 10.2 JSON import 實際觀察（3 cases）
- Healthy control：box、notes、portraits、prefs、lang 五個 Browser key 全部成功；Native sync attempt 1；匯入成功 toast。
- Selective failure：box setItem failed；notes／portraits／prefs／lang 成功；仍 Native sync attempt 1 並顯示匯入成功。
- Full Browser recovery failure：五個 key 全部 failed；仍 Native sync attempt 1 並顯示匯入成功。
- 結論：JSON import 的 Browser recovery writes 目前不是匯入成功判定的一部分；部分或全部 Browser key 失敗仍會回報匯入成功，且仍進行 Native sync。2 expected failure observations，1 healthy control。

### 10.3 Linked bind 實際觀察（4 cases）
- notes／portraits／prefs 各自 blocked 的 3 cases：Linked handle 均被啟用，並顯示「已讀取並綁定」成功；但 attempted Browser writes=0、queued timer=0。3 expected failure observations。
- Selective Browser failure case：synthetic-box attempted and failed；synthetic-prefs attempted and succeeded；Linked handle active；成功 toast 顯示；queued timer count=2。1 expected failure observation。
- 結論：Linked bind 的成功 toast／handle activation 沒有反映 Browser recovery destination 的完整結果；blocked guard 會使寫入及排程未發生，但 UI 仍報成功。當 Box Browser recovery write 失敗而 prefs sibling 成功時，也仍報綁定成功。

### 10.4 Native hydrate 實際觀察（2 cases）
- Full Browser recovery failure：Box／notes／portraits／prefs 四個 Browser key 全部 failed；Native hydrate log 仍為 ok=true;absent=false；Native sync attempt=1；沒有 structured destination result。
- Selective failure：Box failed；notes／portraits／prefs successful；Native hydrate log 仍為 ok=true;absent=false；Native sync attempt=1；沒有 structured destination result。
- 結論：nativeSaveReadOk 代表 Native payload 讀取／套用階段成功，卻沒有獨立反映 Browser recovery copy 成功狀態；Browser write failure 不會改變 hydrate ok 狀態，也不會阻止後續 Native sync。2 expected failure observations。

### 10.5 GitHub Actions Run 81
- Run：50826064395；Job：156860827356；Run number：81。
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50826064395
- Event：push；branch：audit/w0-rupture-delta-continuation-2026-12-21。
- Checkout SHA：469a2439e7f939b12ac18869a763b5a8398279c4。
- 狀態：completed／success；所有 workflow exit-code gates 均為 0。
- Artifact ID：17448816207；size：7,576 bytes；GitHub digest：sha256:fce4c4c7b937fcdd916625156031be7b98306112760ea6bbf344777e8f71ecb5。
- Artifact 已下載至 /mnt/data/v71-audit-run-81.zip；本地 sha256sum 與 GitHub digest 一致；ZIP 內 11 個 log 檔案。
- AUD-01／AUD-02：30 tests（20 expected failures／10 controls）。
- Empty Box：2 expected failures；Native hydrate：2 expected failures；Linked bind：4 expected failures；Linked write／close／abort：6 passes。
- Save／flush：9 cases、5 expected failure observations；Combined destination：2 expected failure observations + single-flush Native call-count 1 pass。
- JSON import：3 cases、2 expected failure observations + 1 healthy control。
- Python production save guard：24 PASS；Node HTML static guard：PASS。

### 10.6 基線與未變項
- Run 81 checkout／current branch HEAD：469a2439e7f939b12ac18869a763b5a8398279c4。
- main HEAD：8f1a43d76c5a8be6b35e49719de00e7ff359b645；compare ahead 643／behind 2。
- Product HTML Blob：d9d9f0b2b5c823fb6245699c5b11b8407ae82dee（未修改）。
- Builder Blob：a54a223f6728a0a89d06b3b97fec646f521b13e6（未修改）。
- DECISIONS Blob：0f32a703c98cbb0969e9d0e0db5498f7669a6964（未修改）。
- v70 FIX8、玩家資料、BAT、EXE、main、Google Sites 均未修改；未 merge、未部署。

### 10.7 未完成與政策邊界
- 三入口仍缺共同且可追蹤的 per-destination attempt／success／failure result contract；成功提示目前不等於 Browser／Native／Linked 所有目的地均成功。
- 本輪只增補測試，不修正產品 callback；沒有改動產品存檔格式。
- WP-18 authority/revision、WP-24 destination result/close policy、Empty Box destructive confirmation、P0 §9.6 unknown role/field policy 仍未核定。
- 所有結果均為 Node 22／GitHub runner VM callback execution；未驗證 Chromium、Windows、WebView2、真實 localStorage、File System Access API、實際磁碟與 close timing。
- 依 D-026，Google Sites 線上實機測試前仍須先交接 1-2（Gemini Hydrogen）並通知專案負責人。
## 11. GPT-6 7-4 Linked bind 實際 queue／write／close 結果補測（2026-12-21 22:50 UTC+8）

### 11.1 Harness 補強
- Run 81 已確認 Linked bind selective case 的 Browser Box failure／prefs success，但當時只檢查 queued timer，尚未執行 timer callback 與 Linked write chain。
- 本輪進一步將正式 queueLinkedFileWrite() 加入 VM harness；以 synthetic timer 執行未取消的 debounce callback，並 await linkedFileSaveChain。
- Linked handle mock 現在記錄 createWritable／write／close／abort，另讀取 linkedFileSaveLastOk。
- 最新 Linked bind harness Blob SHA：fd4b23aee63b6678cbf151086ea7770cb85c4017。

### 11.2 Run 82 實際結果
- Run：50826521158；Job：156862440291；Run number：82。
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50826521158
- Checkout SHA：e60075f86c2443da150be6c6fffa8f10fac6388c。
- 狀態：completed／success；全部 workflow exit-code gates=0。
- Linked selective case：Browser synthetic-box attempted and failed；synthetic-prefs attempted and successful；Linked destination calls exactly createWritable → write → close；linkedFileSaveLastOk=true；Linked handle active；UI still displays bind success。
- 3 blocked-section cases：Linked handle active and success toast shown while Browser writes=0 and no Linked write was queued。
- 結論：當 Browser Box recovery write failed、prefs sibling succeeded 時，mocked Linked destination 仍可成功完成寫入；但 UI 只報整體綁定成功，沒有揭露 Browser Box failure。這證實各目的地結果確實可能分歧，必須分開呈現；不是實際磁碟寫入驗收。

### 11.3 Artifact
- Artifact ID：17447772794；size：7,612 bytes。
- GitHub digest：sha256:aff9be3ebdcc870a500a44bdb78ba1965f60d32f9cb3bafd8aa9dd7bed05a6c6。
- 已下載至 /mnt/data/v71-audit-run-82.zip；本地 sha256sum 與 GitHub digest 一致；ZIP 內 11 個 log。
- Run 82 的其他 test matrix 與 Run 81 相同：AUD-01／02 30 tests（20 expected failures／10 controls）；Empty Box 2 expected failures；Native hydrate 2 expected failures；Linked bind 4 expected failures；Linked write／close／abort 6 passes；Save／flush 9 cases（5 expected failures）；Combined destination 2 expected failures + single-flush Native call-count 1 pass；JSON import 3 cases（2 expected failures + 1 healthy control）；Python save guard 24 PASS；Node HTML static guard PASS。

### 11.4 Run 82 基線與未變項
- Run 82 checkout／branch HEAD：e60075f86c2443da150be6c6fffa8f10fac6388c。
- main HEAD：8f1a43d76c5a8be6b35e49719de00e7ff359b645；compare ahead 647／behind 2（本節文件提交前）。
- Product HTML Blob：d9d9f0b2b5c823fb6245699c5b11b8407ae82dee；Builder Blob：a54a223f6728a0a89d06b3b97fec646f521b13e6；DECISIONS Blob：0f32a703c98cbb0969e9d0e0db5498f7669a6964，均未修改。
- v70 FIX8、玩家資料、BAT、EXE、main、Google Sites 均未修改；未 merge、未部署。