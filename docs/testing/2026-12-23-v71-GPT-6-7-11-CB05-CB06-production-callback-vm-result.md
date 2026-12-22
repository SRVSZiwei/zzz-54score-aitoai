# v71 CB-05／CB-06 Production Linked Bind Callback VM Harness 結果（GPT-6 7-11）

- GPT 對話編號：GPT-6 7-11
- 紀錄時間：2026-12-23（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- Harness 執行 commit：`c8e599e4b0882b153b2ccfe2875814e9f145a73d`
- Harness path：`docs/testing/2026-12-23-v71-CB05-CB06-linked-bind-production-callback-vm.test.mjs`
- Harness Blob SHA：`7555d62a1ff8f5117aae796f8e33787d8694ca28`
- 唯一產品 HTML：`shared/app/ZZZ54Score_v70_Source.html`
- Product Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Workflow：`.github/workflows/v71-aud01-aud02-audit.yml`
- Workflow Blob SHA（本輪最後回讀）：`a9c3dce452a985a524132aa648ca70348282977b`

## 1. 正式 CI 結果

<badge color="success">Run #89 — success</badge>

- Run ID：`51120644959`
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51120644959
- Job ID：`157865958422`（需以回讀 job API 為最終準據）
- Checkout commit：`c8e599e4b0882b153b2ccfe2875814e9f145a73d`
- Environment：GitHub-hosted Ubuntu；Node `v22.24.0`、Python `3.12.16`
- CB-05／CB-06 harness：12 tests PASS／0 FAIL。
- Workflow final exit-code gate：success；workflow conclusion：success。
- Artifact ID：`17572922887`
- Artifact SHA-256：`3c41791f31f19e6b0f1194682dc9fb3d3c736f33071799acfdbc9a9e2a390509`
- Artifact ZIP：`v71-aud01-aud02-audit-c8e599e4b0882b153b2ccfe2875814e9f145a73d`
- Artifact 內原始 log：`cb05-cb06-linked-bind-production-callback-vm.log`，已下載並逐項讀取，確認 12/12 PASS。

## 2. Harness 真正執行的產品程式

Harness 直接從 checkout 的唯一產品 HTML 抽取：
1. `btn-bind-local-save` 原始 async callback。
2. 原始 `saveStorage()`。
3. 原始 `savePrefs()`。

因此 callback 與兩個保存函式不是重寫的測試版本。DOM、File Handle、Browser Storage、`syncDesktopDiskSave()` 及其非同步 writer 為 synthetic dependencies。

## 3. 12 項測試結果

| Test | 測試內容 | 結果 |
|---|---|---|
| CB05-01 | `saveStorage()` corruption guard return，但 callback 仍啟用候選 handle 並顯示綁定成功 | PASS |
| CB05-02 | success toast 出現時 synthetic writer 已 create/write、close 尚 pending；完成 close 後才記錄 close-done | PASS |
| CB06-01 | notes Browser recovery setItem 失敗，warning 後仍 enqueue，並在 close 前顯示 bind success | PASS |
| CB06-02 | portraits Browser recovery setItem 失敗，仍繼續綁定流程 | PASS |
| CB06-03 | LANG Browser recovery setItem 失敗被空 catch 吞掉，流程仍繼續 | PASS |
| CB06-04 | 實際 `saveStorage()` 中 Browser BOX setItem 失敗後仍執行 `savePrefs()` 與 sync enqueue | PASS |
| CB06-05 | picker 失敗保留原 handle，無 Browser write | PASS |
| CB06-06 | getFile 失敗保留原 handle，無 Browser write | PASS |
| CB06-07 | file.text 失敗保留原 handle，無 Browser write | PASS |
| CB06-08 | JSON parse 失敗保留原 handle，無 Browser write | PASS |
| CB06-09 | render failure rollback，未啟用候選 handle，無目的地寫入 | PASS |
| CB06-10 | callback、saveStorage、savePrefs 均從目前 checkout 原始碼抽取，並綁定產品 SHA | PASS |

## 4. 本輪得到的產品行為證據

### CB-05：handle activation／toast 不等於保存完成

- corruption guard 可以在 `saveStorage()` 中提前 return。
- 呼叫端不接收保存結果，仍會繼續顯示綁定成功訊息。
- 正常路徑中 callback 呼叫 save chain 後不等待 async writer close。
- VM 中可重現：綁定成功 toast 已出現，而 synthetic writer close 仍 pending；只有釋放 pending close 後才記錄 close-done。

### CB-06：Browser recovery failure 不阻止綁定流程

- notes／portraits 寫入失敗只觸發 warning，後續流程繼續。
- LANG 寫入失敗由空 catch 吞掉，後續流程繼續。
- Browser BOX write failure 在實際 `saveStorage()` 中被 warning catch，仍會繼續 `savePrefs()` 與 sync enqueue。
- 這些結果只描述現行 callback 行為，不表示此行為符合最終產品政策。

## 5. 先前測試修正紀錄（透明保留）

- Run #86（`51120228543`）初版 12/12 PASS；當時只以 pending sync Promise 表示非同步保存，沒有細分 writer close stage。
- Run #87（`51120466697`）與 Run #88（`51120523553`）因 writer mock 的 createWritable event instrumentation 遺漏，導致 CB05-02 觀察斷言失敗；不是產品 callback 失敗。
- 已修正 writer mock instrumentation，Run #89 在 exact checkout 重新執行 12/12 PASS，workflow 所有 exit-code gates success。
- 不刪除或隱藏失敗 run。

## 6. 嚴格驗收界線

- **已完成：** production callback VM harness、workflow 接線、Run #89 CI、artifact 下載與原始 log 回讀。
- **靜態檢查：** 產品 HTML SHA 綁定，抽取原始 callback／saveStorage／savePrefs。
- **VM runtime：** 12/12 PASS；包含 synthetic writer 的 create／write／close pending／close completion 次序。
- **尚未驗證：** 真實 Chromium File System Access API、真實權限提示、真實 localStorage quota／SecurityError、實體磁碟 durability、Windows／WebView2。
- **沒有修復產品缺陷：** 這輪只建立測試與證據，未修改產品 HTML。
- **沒有核定政策：** WP-15／WP-16／WP-18／WP-24 仍需負責人正式核定。
- **未執行：** merge、deploy、publish、main 更新、Google Sites 更新。

## 7. 下一步

1. 建立真實 Chromium 測試準備清單，確認 secure context、File System Access API、使用者手勢與權限流程。
2. 先以獨立測試目錄與虛構 JSON 檔執行，不接觸玩家正式存檔。
3. 真實瀏覽器驗證前保留 VM 證據作為基準；Windows／WebView2 仍依 D-026 先交接 1-2（Gemini Hydrogen）並通知專案負責人。
