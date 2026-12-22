# v71 CB-05／CB-06 Linked JSON bind production callback 靜態追查（GPT-6 7-10）

- GPT 對話編號：GPT-6 7-10
- 紀錄時間：2026-12-23（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本輪核對 HEAD：`1b9602a5218ffb47c722a8c53dca4a6ee1771328`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged，ahead 795／behind 2
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`（本輪唯讀）
- 依據文件：`docs/testing/2026-12-22-v71-GPT-6-7-25-five-production-callback-integration-readiness.md`（Blob `a6bf469c4d0c14af0b189847cee00b633bea007a`）
- 前置 CB-01：完整 checkout VM harness 13/13 PASS（Run #85）；此處不重複計入 CB-01 測試數。

## 0. 本輪結論

完成 Linked JSON bind（`btn-bind-local-save`）的產品 callback 靜態追查，確認兩個應獨立追蹤的狀態風險：

1. **CB-05：handle 已啟用／綁定提示，不等於第一次 Linked durable write 已完成。** 非空檔在讀取、解析、驗證及 memory apply 完成後，程式將 `linkedFileHandle = handle`，呼叫 `saveStorage()`，隨即顯示「已讀取並綁定本機自動存檔！」。但 `saveStorage()` 可能因任一 corruption flag 而提前 return；呼叫端沒有取得其是否真的排入 Linked write 的結果，仍顯示綁定成功。
2. **CB-06：Browser recovery copy 的失敗不會阻止綁定成功提示。** notes／portraits（以及可選 lang）Browser setItem catch 只吞錯或呼叫 warning；之後仍啟用 Linked handle 並顯示綁定成功。這表示 Browser recovery failure、handle activation、Linked write enqueue、Linked close completion 是不同事件。

本文件只記錄固定產品 SHA 的現況，不判定 partial failure 後應回滾 memory、保留 handle、停止其他目的地或如何改提示。這些仍依 WP-18 D18-3／WP-24 核定。

## 1. 固定原始碼觀察

### 1.1 Callback 順序

產品 HTML 中唯一相關入口：

`document.getElementById('btn-bind-local-save')?.addEventListener('click', async () => {`

非空檔流程順序：

1. `showSaveFilePicker()` 取得候選 handle。
2. `handle.getFile()`、`f.text()`、JSON.parse。
3. root、notes／portraits／prefs、Box/full payload schema 驗證；產生 `cleanedBox`。
4. staging 與 rollback snapshot。
5. 套用 memory、prefs、language、render；若 apply/render 失敗，回滾並 throw。
6. 進行 Browser recovery writes：可選 LANG、notes、portraits。各自的 catch 不會中止流程。
7. 指派 `linkedFileHandle = handle`。
8. 呼叫 `saveStorage()`。
9. 不論 `saveStorage()` 是否因 guard 提前 return，後續仍顯示「已讀取並綁定本機自動存檔！」、開啟 modal 並 return。

### 1.2 saveStorage guard

`saveStorage()` 在任何 Browser Box write 之前檢查：

- `boxStorageReadBlocked`
- `notesStorageReadBlocked`
- `portraitsStorageReadBlocked`
- `prefsStorageReadBlocked`

任一為 true 即顯示保護提示並 return；沒有回傳本次保存結果。呼叫端仍繼續顯示 Linked bind success toast。

因此可形成一個確定的靜態控制流：**valid non-empty Linked file + 未被該匯入解除的 prefs corruption flag → handle 被啟用 → saveStorage guard return → bind success toast 仍顯示**。此為控制流推導，尚未由 runtime 故障注入重現。

### 1.3 Browser write failure 與 Linked write 時序

- LANG recovery setItem catch 為空 catch。
- notes／portraits recovery setItem catch 呼叫 `warnStorageWriteFailure()`。
- 其後仍會啟用 handle 並呼叫 `saveStorage()`。
- 當 guard 不阻擋時，`saveStorage()` 的 Box setItem catch 只 warning，然後呼叫 `savePrefs()`；Linked save 由 `syncDesktopDiskSave()` 排程，並非此 callback 等待 `createWritable → write → close` 完成。
- 因此 toast 表示 handle 已啟用／綁定流程走完，不可當成本次 Linked 檔案已 durable write。

## 2. 建議隔離測試矩陣（尚未執行）

| ID | 隔離注入 | 必須觀察 | 本輪可判定的 oracle |
|---|---|---|---|
| CB05-A | 合法非空 Box-only JSON；prefsStorageReadBlocked=true | handle identity、saveStorage guard、localStorage calls、toast | 可驗證 guard return 後是否仍顯示 bind success；不判定產品應否保留 handle |
| CB05-B | 合法完整 payload，未提供 prefs；prefsStorageReadBlocked=true | flag 是否保留、handle、saveStorage、toast | 不得把 saveStorage return 當作 Linked write completed |
| CB05-C | Browser Box setItem throw | warning、sync call、Linked enqueue、toast | Browser failure 必須與 Linked durable result 分開記錄 |
| CB06-A | notes setItem throw | memory apply、notes Browser write、handle、Linked queue | Browser recovery failure 不得被 bind toast 掩蓋 |
| CB06-B | portraits setItem throw | 同上 | 同上 |
| CB06-C | LANG setItem throw | exception、handle、toast | 空 catch 不得被解讀成 Browser recovery success |
| CB06-D | Linked createWritable／write／close 分別 reject | queue stage、abort、close completion、toast | toast 發生時間與 durable completion 必須分離 |
| CB06-E | getFile／text／JSON/schema failure | 原 handle、candidate handle、memory、queue | 驗證失敗不得啟用候選 handle 或寫入來源檔 |
| CB06-F | apply/render failure | rollback state、handle、queue | apply failure 不得啟用候選 handle |

## 3. 測試分層與驗收界線

- **已完成：** 固定產品 Blob SHA 的 Linked bind callback 與 `saveStorage()` guard 靜態回讀；CB-05／CB-06 控制流及測試矩陣整理。
- **靜態觀察：** handle activation 與成功提示早於任何可確認的 Linked close completion；guard return 不會阻止呼叫端繼續顯示成功 toast。
- **尚未完成：** CB-05／CB-06 production callback VM harness。
- **尚未驗證：** 真實 Chromium File System Access API、permission、createWritable/write/close/abort、Browser localStorage quota／SecurityError、Windows／WebView2。
- **未修改：** 產品 HTML、Builder、BAT、EXE、v70 FIX8、main、Google Sites、正式存檔格式、玩家資料。
- **未執行：** merge、deploy、publish。

## 4. 政策依賴與安全界線

1. WP-15 未知欄位／角色 ID／未來 schema 的 reject、preserve、isolate 仍待負責人核定。
2. WP-16 Empty Box 在各入口的清空／確認政策仍待核定。
3. WP-18 D18-3 partial failure 後 memory、其他目的地、Linked handle 的保留／回滾／停止政策仍待核定。
4. WP-24 保存結果與 close permission 必須分離；close gate 政策仍待核定。
5. 不得因「GO」或測試通過推定上述決策已核准。

## 5. 下一步

在不修改產品行為的前提下，建立 CB-05／CB-06 production callback VM harness：從 exact checkout HTML 擷取原始 callback，注入虛構 File Handle、storage、DOM 與 save callbacks；將每個 observation 綁定產品 HTML SHA 與 harness SHA，再接入 audit workflow。只有 VM 測試通過後，才安排真實 Chromium 測試；Windows／WebView2 仍須依 D-026 先交接 1-2（Gemini Hydrogen）並通知專案負責人。
