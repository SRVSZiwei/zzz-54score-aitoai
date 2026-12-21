# v71 WP-24 多目的地 flush／Native／Linked 故障矩陣第二輪

- GPT 對話編號：GPT-6 7-5
- 紀錄時間：2026-12-21（台灣時間 UTC+8）
- Repo：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 稽核類型：唯讀產品程式 + Node VM synthetic runtime harness；未修改產品程式。

## 1. Repository 基線與保護

本輪開始時即時核對：
- Branch HEAD：`3d9f12c5628e78efcc27be84c425b397ad7eb22e`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged；ahead 589／behind 2。
- HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- DECISIONS Blob：`0f32a703c98cbb0969e9d0e0db5498f7669a6964`

本輪只新增／更新測試 harness、trigger marker、報告與備份；未修改 HTML／Builder／BAT／EXE／玩家資料；未觸碰 v70 FIX8；未 merge main；未部署網站。

## 2. 新增的 runtime 測試矩陣

Harness：`docs/testing/2026-12-21-v71-save-flush-runtime-harness.mjs`

執行產品 HTML 實際函式：
- `saveStorage()`
- `savePrefs()`
- `syncDesktopDiskSave()`
- `queueLinkedFileWrite()`
- `flushPendingSaves()`

全部使用 synthetic localStorage、mock Native Promise、mock File System Access handle。

| # | 情境 | 實際結果 | 判讀 |
|---:|---|---|---|
| 1 | Browser-only 正常寫入 | flush true | Boolean 沒有逐目的地狀態 |
| 2 | Browser setItem throw | 2 warnings；flush true | 缺陷重現 |
| 3 | 前次 lastOk true，本次 blocked | 無寫入；flush true | 舊成功狀態污染本次結果 |
| 4 | Browser 寫入失敗且無 Native／Linked | 無可用目的地；flush true | 缺陷重現 |
| 5 | Native write 回傳 false | flush false；Native lastOk false | 控制通過 |
| 6 | Native write Promise reject | flush false；Native lastOk false | 控制通過 |
| 7 | Native write Promise pending | 35ms 觀察窗口內 flush 未完成；釋放 Promise 後最終 true | HTML flush 沒有內建 deadline |
| 8 | Linked debounce pending 時呼叫 flush | flush 清除 timer、立即排入 createWritable → write → close；結果 true | 控制通過 |
| 9 | Linked close reject | flush false；依序 createWritable → write → close → abort | 控制通過 |

結果：9 isolated runtime cases；5 expected-failure observations；4 control cases passed。

### 2.1 Native pending 與 Desktop close 的界線

HTML `flushPendingSaves()` 直接 await `desktopDiskSaveChain`，自身沒有 deadline；當 Native bridge Promise 不 settle，HTML flush 會一直 pending。

Builder `flush_window_saves_before_close(window, timeout=12.0)` 透過 pywebview evaluate_js callback 等待最多 12 秒。逾時回傳 false；`_on_closing()` 會取消關閉並記錄 `EVENT_CLOSE_FLUSH_BLOCKED`。

因此：
- Python close wrapper 有 12 秒保護，能阻止未確認保存時關閉。
- 它不會取消或解決 HTML 內部 pending Promise；只是在 timeout 後拒絕關閉。
- 目前測試是 Node VM + Python source/unit tests，不是 WebView2 實機 timing。

### 2.2 Linked debounce／close

本輪控制測試確認 flush 能在 pending debounce 時清除 timer 並立即 queue linked write，等待 close；close rejection 會觸發 abort，且回傳 false。這延伸了先前 6 項 queue mock Promise 測試，仍非真實瀏覽器 File System Access API／磁碟測試。

## 3. Actions 最終證據

- Run ID：`50801361243`
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50801361243
- Job ID：`156776018392`
- Checkout SHA：`2fe45cd50e1b75c55c5eb0d9aa7bcc385c418788`
- Artifact ID：`17436234484`
- Artifact 名稱：`v71-aud01-aud02-audit-2fe45cd50e1b75c55c5eb0d9aa7bcc385c418788`
- Artifact ZIP digest（GitHub API）：`sha256:27fe6ee9a1326d88eda3ae88a883fc925b50fd30e4440200a4ef60f656602c67`
- Workflow conclusion：success。

同次 workflow：
- AUD-01／AUD-02：30 tests；20 expected failures／10 controls。
- Empty Box：2 expected failures。
- Native hydrate Browser-write：1 expected failure。
- Linked bind blocked-section：3 expected failures。
- Linked write／close／abort：6 passes。
- 新 save／flush runtime：9 cases；5 expected-failure observations。
- Python production save guard：24 PASS。
- Node HTML static suite：PASS。
- Enforce test exit codes：success。

另有一次測試工具 assertion typo 導致 workflow failure；已修正引用後重新執行。本報告只以最終 Run 50801361243 作為本輪最終驗收依據。

## 4. 本輪新確認的問題

1. Browser localStorage setItem 失敗不會進入 flush 結果；甚至 Browser 寫入失敗且沒有 Native／Linked destination，flush 仍回傳 true。
2. blocked 本次 flush 不清除上一輪的 lastOk，因此可能回傳 true。
3. Native bridge 永久 pending 時，HTML flush 沒有自己的 timeout；Builder 12 秒 wrapper 只會取消關閉，不會中止 pending chain。
4. Native write false／reject 能回報 false；這條路徑目前隔離測試控制通過。
5. Linked pending debounce 可被 flush 立即排入並等待 close；close reject 會 abort 並回報 false；這條路徑目前隔離測試控制通過。

## 5. 正式政策仍未核定

- WP-18 Browser／Native／Linked source authority／revision conflict policy。
- WP-24 每目的地結果模型、Browser-only 與 close policy。
- Empty Box 清空非空資料的二次確認政策。
- P0 §9.6 未知角色／欄位拒絕／保留／隔離政策。

不得將測試結果解讀成已授權修改產品行為。GO 不等於核准政策。

## 6. 下一步

1. 追查 `saveStorage()`／`savePrefs()` 的 Browser setItem failure 是否會造成 memory、Browser、Native、Linked 部分成功狀態；特別是 import／linked bind／native hydrate 各自先後順序。
2. 把 Browser／Native／Linked 逐目的地結果與本次 attempt identity 列成狀態矩陣；只提出可核准的選項，不直接選定政策。
3. 檢查 pagehide 與 Python close wrapper 的時序差異；Browser tab 關閉沒有 pywebview 12 秒 wrapper。
4. Chromium／Windows／WebView2 實機前依 D-026 先交接 1-2（Gemini Hydrogen）並通知負責人。
