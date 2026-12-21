# v71 WP-18／WP-24 多來源仲裁與 flush runtime 深層稽核

- GPT 對話編號：GPT-6 7-4
- 紀錄時間：2026-12-21（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本輪性質：唯讀產品程式稽核＋新增隔離 runtime harness；未修改唯一產品 HTML、Builder、BAT、EXE、玩家資料或 v70 FIX8。

## 1. 最新 Repository 基線（本輪即時讀回）

- 開始工作時 Branch HEAD：`816f33402c6bc0dd42eec806b3c9566f4b3f7529`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- 開始時 compare：diverged；ahead 578／behind 2。
- 唯一產品 HTML：`shared/app/ZZZ54Score_v70_Source.html`
  - Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder：`desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py`
  - Blob SHA：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- 正式決策：`docs/DECISIONS.md`
  - Blob SHA：`0f32a703c98cbb0969e9d0e0db5498f7669a6964`
- P0 執行計畫：`docs/planning/2026-12-19-v71-p0-player-data-protection-execution-plan.md`
  - Blob SHA：`512c14ac30b269d8c9a7275bf04455189a0c54eb`
- 最新 branch HEAD（本輪測試程式／文件提交後）：`5db40ce40a94addc24ef6a221d23504155c14fdf`
- 最新 compare：diverged；ahead 586／behind 2。
- HTML／Builder／DECISIONS 三個 Blob SHA 維持不變。

## 2. WP-18：目前來源優先序與 revision 仲裁的實際行為

### 2.1 Browser 與 Native 啟動順序

唯一 HTML 在 4515–4562 行先讀取四個 localStorage key（Box／prefs／notes／portraits），再啟動 pywebview hydrate。

Native payload 驗證通過後，`hydrateFromPywebview()`（約 8953–9070 行）會：
- 將 Native Box 作為 stagedBox。
- Native payload 有 notes／portraits 時採用 Native；缺少時沿用目前 Browser 記憶體值。
- Native payload 有 prefs 時套用；缺少時保留目前 state。
- 對 Browser corruption key 保留 blocked flag，並避開該 key 的 Browser setItem。
- 對合法 Browser key，Native hydrate 會以 Native／組合後的記憶體值更新 Browser key。
- 沒有先比較 Browser 與 Native 的 revision、來源 ID 或內容 hash，也沒有衝突選擇流程。

**可確認的行為：** Native 有效資料會優先套用到相應區塊；缺少的可選區塊可能沿用 Browser 既有值，形成跨來源組合。這是現行控制流，不代表負責人已核定 Native 為正式權威來源。

### 2.2 Linked JSON bind

`btn-bind-local-save`（約 7976–8114 行）會先讀取與驗證候選檔，再 staging／apply，最後才將 handle 指派為正式 linked target，這項先驗證後啟用的保護仍存在。

但對合法 Box-only JSON：
- notes／portraits／prefs 未提供時，staging 會沿用目前記憶體值。
- 成功套用後設置 linked handle，呼叫 saveStorage。
- saveStorage／syncDesktopDiskSave 會把目前完整 payload 序列化，排入可用 Native／linked destination。
- 因此 linked JSON 的 Box-only 匯入可能把 Box 與目前其他區塊組成的 payload 寫回 linked JSON；是否符合預期必須依 WP-18 權威來源政策判定，不能自行認定為正確合併。

若其他 section corruption flag 仍 blocked，saveStorage／syncDesktopDiskSave 會阻止寫入，但 bind handler 仍可能顯示「已讀取並綁定」；此缺口已有上一輪 linked-bind runtime harness 3/3 expected failures 重現。這是 handle 啟用／成功提示語意問題，不在本輪擅自選定「拒絕綁定」或「唯讀綁定」政策。

### 2.3 Revision／source identity

目前完整 payload 有 `version: 'v70'` 與 `savedAt`，但沒有共同單調遞增 revision、sourceId、generation 或跨目的地 hash 仲裁欄位。時間戳不能取代 revision：時鐘可能回退、相同時間可出現不同內容，且不同來源沒有共同 generation。

**WP-18 結論：** 現行程式沒有足夠資料做可靠的跨來源新舊比較；Native hydrate／linked bind 的區塊套用與同步屬既有行為，不能解讀成已核准的來源權威策略。維持 WP-18 待負責人核定，不新增自動合併／覆寫政策。

## 3. WP-24：flush／close 結果的實際缺口

實際 HTML：
- `saveStorage()`／`savePrefs()`（約 4929–4960 行）對 localStorage.setItem 失敗只呼叫 warning；沒有把 Browser destination 寫入結果寫入本次 flush attempt。
- `syncDesktopDiskSave()`（約 4784–4821 行）只有 Native API 存在才排 Native chain；只有 linked handle 存在才排 linked timer。
- `flushPendingSaves()`（約 4855–4888 行）在未 blocked 分支先將 `desktopDiskSaveLastOk`、`linkedFileSaveLastOk` 設為 true，再同步／等待兩條 chain。
- blocked 分支只清除 linked timer，不把本次 attempt 標記為 blocked／failed；最後仍讀取可能來自上一輪的 lastOk。
- Browser-only、沒有 Native API／linked handle 時，沒有獨立的 Browser destination result 或 no-destination status。
- `pagehide` listener 呼叫 async flush，但沒有 await／握手，不能保證頁面離開前寫入完成。
- Builder close callback 會等待 HTML flush 並以 Boolean 決定是否允許關閉；Boolean 丟失 Browser／Native／linked 的逐目的地狀態與原因。

### 3.1 新增的隔離 runtime harness

檔案：`docs/testing/2026-12-21-v71-save-flush-runtime-harness.mjs`

執行真實產品函式：
- `saveStorage()`
- `savePrefs()`
- `syncDesktopDiskSave()`
- `flushPendingSaves()`

以 synthetic localStorage、無 Native API、無 linked handle 的 Node VM 執行三種情境：

| 情境 | Browser setItem | flush 回傳 | 觀察 |
|---|---|---|---|
| Browser-only 正常寫入 | Box／prefs 兩個 key 成功 | true | true 沒有表達逐目的地狀態，也沒有說明 Native／linked 不存在 |
| Browser setItem 兩次失敗 | Box／prefs 兩個 key throw，warning 2 次 | true | Browser 寫入失敗沒有進入 flush result |
| 先前旗標成功後，本次 blocked | 沒有 setItem | true | blocked 本次沿用先前成功旗標 |

結果：3 isolated runtime cases；3 expected-failure observations。

**界線：** 這是 Node VM 對實際產品函式的隔離動態測試，Browser／File System API 為 mock；不是 Chromium localStorage quota、Windows、WebView2 或真實磁碟實機測試。Browser-only 的關閉政策仍需負責人核定；本測試證明的是目前 Boolean 無法表達逐目的地結果，不自行宣告 Browser-only 必須阻止關閉。

## 4. GitHub Actions 證據

- Run ID：`50796187156`
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50796187156
- Job ID：`156758546268`
- Checkout SHA：`5db40ce40a94addc24ef6a221d23504155c14fdf`
- Artifact ID：`17435827546`
- Artifact ZIP SHA-256：`ca72aff0da50bb8ebd2d6eca4e9aed514fd0bd31419264699f11a81c15ebd1bb`
- Workflow conclusion：success。
- Runner：GitHub-hosted Ubuntu；Python 3.12.16；Node v22.24.0。

同次 workflow：
- AUD-01／AUD-02：30 tests；20 expected failures；10 controls。
- Empty Box runtime：2 expected failures。
- Native hydrate Browser-write runtime：1 expected failure。
- Linked bind corruption-state runtime：3 expected failures。
- Linked write／close／abort runtime：6 passes（只證明 queue mock-promise 故障處理控制）。
- 新 save／flush runtime：3 cases；3 expected-failure observations。
- Python production save guard：24 PASS。
- Node HTML static save guard：PASS（2 inline scripts parse、9 team-slot fixtures、4 C1 variant pairs、8 same-variant keep callsites）。
- 全部 workflow steps／exit-code enforcement：success。

注意：expected failures 是產品缺陷／狀態契約缺口重現，不是產品修復通過。Workflow success 代表測試命令與證據上傳流程完成。

## 5. 本輪變更與保護界線

新增／修改僅限：
- `docs/testing/2026-12-21-v71-save-flush-runtime-harness.mjs`
- `.github/workflows/v71-aud01-aud02-audit.yml`
- `docs/testing/v71-audit-run-trigger.txt`
- 本稽核報告與工作備份。

未修改：
- 唯一產品 HTML、Builder、BAT、EXE、玩家資料。
- v70 FIX8。
- main branch。
- Google Sites／網站嵌入。
- 存檔 schema、revision、source authority 或清空確認政策。

## 6. 下一步

1. 將 Native／linked／Browser 的讀取、套用、寫入、flush 結果分開做狀態矩陣；不先決定哪個來源權威。
2. 延伸 harness：Native write false／reject／timeout、Browser-only、no destination、linked pending debounce、close flush blocked、stale previous success 組合。
3. 追查手動 JSON import 與 linked bind 在 localStorage setItem throw 時的記憶體／Browser／Native／linked 部分成功狀態。
4. WP-18／WP-24／Empty Box 政策未核定前，不修改產品程式或存檔格式。
5. Chromium／Windows／WebView2 實機前依 D-026 先交接 1-2（Gemini Hydrogen），並通知專案負責人。

