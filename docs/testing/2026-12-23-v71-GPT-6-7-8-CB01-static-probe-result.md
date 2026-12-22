# v71 CB-01｜GPT-6 7-8 靜態檢查探針與結果

- 日期：2026-12-23（台灣時間 UTC+8）
- Repository：SRVSZiwei/zzz-54score-aitoai
- Branch：audit/w0-rupture-delta-continuation-2026-12-21
- 產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- 原始碼取證範圍：第 7745–7865 行，JSON 匯入按鈕 `btn-io-confirm` 的 click handler。
- 本文件只記錄靜態行為及探針設計，不代表產品修復。

## 1. 已確認的原始碼流程

1. 先 JSON.parse、root object 檢查、full payload／notes／portraits／prefs／Box 驗證。
2. 建立記憶體 rollback snapshot；套用階段若 throw，還原 userBox、notes、portraits、語言、storage read-blocked flags、字體狀態及 state。
3. 套用成功後，Browser Box 使用 `localStorage.setItem(STORAGE_KEY, ...)`；catch 只呼叫 `warnStorageWriteFailure()`，不把例外重新拋出，也沒有將該目的地標記為 failed。
4. notes／portraits／prefs／lang 的 Browser 寫入亦各自 catch warning。
5. 在 storage read-blocked flags 全部 false 時呼叫 `syncDesktopDiskSave()`；這不是 Browser Box 寫入成功證明。
6. 接著直接關閉匯入 modal 並呼叫「匯入成功」toast；成功提示沒有以 Browser／Native／Linked 的逐目的地持久化結果為 gate。

## 2. 本輪新增測試檔

`docs/testing/2026-12-23-v71-CB01-import-handler-static-probe.mjs`

執行方式（從 Repository root）：

```bash
node docs/testing/2026-12-23-v71-CB01-import-handler-static-probe.mjs shared/app/ZZZ54Score_v70_Source.html
```

探針會從實際 checkout 的產品 HTML 定位 handler，檢查 callback 結構及關鍵呼叫順序。12 個檢查項目涵蓋 handler 定位、parse gate、rollback、Browser Box write catch、各 Browser section write、desktop sync 順序、modal／toast、目的地結果 gate、outer catch，以及未 await 的非同步保存與 warning／success toast 順序。

## 3. 本輪執行結果與證據界線

- 本地 Node.js v22.16.0 對依據 GitHub 原始碼摘錄建立的 handler excerpt fixture 執行 12 個靜態斷言：12 PASS／0 FAIL。
- **重要限制：** 這次本地 12/12 是 excerpt fixture 的靜態 probe，不是完整產品 HTML checkout 的執行結果；也不是 production callback runtime。新增到 Repository 的正式 probe 尚待在完整 checkout 上執行上述命令。
- 沒有執行瀏覽器 DOM callback、localStorage 故障注入、Native／Linked API、Windows／WebView2。
- 沒有觸發或確認 GitHub Actions CI。
- 靜態結論：CB-01 的「Browser write catch 吞掉錯誤後，匯入成功 toast 仍可能出現」根因仍成立；本輪只增加可重現的 source-static 探針，未修產品。

## 4. 補充靜態發現：Native／Linked 非同步完成時間

- `syncDesktopDiskSave()` 對 Native 寫入採 Promise chain，對 Linked 寫入先設 250ms timer；匯入 handler 呼叫它時沒有 await。
- 匯入 handler 隨後就關閉 modal 並顯示成功 toast，因此該 toast 不只沒有驗證 Browser Box 寫入，也沒有等待 Native／Linked 寫入完成。
- Browser 寫入失敗時 `warnStorageWriteFailure()` 本身會顯示警告 toast；匯入流程後面仍呼叫成功 toast，後者可能覆蓋前者。
- `flushPendingSaves()` 的實際結果另有狀態旗標，但匯入 handler 不讀取該結果；且 Browser localStorage 不在 Native／Linked flush chain 的結果內。
- 以上均為靜態呼叫順序／程式結構觀察，尚未以真實 Promise／File System Access API 故障注入驗證。

## 5. 正式決策邊界

- WP-15 未核定 schema／未知欄位政策。
- WP-16 空 Box 清空及二次確認政策未核定。
- WP-18 來源權威與目的地 partial-failure 行為未核定。
- 因此本輪不決定失敗後 rollback、停止其他目的地、允許 partial success 或改變保存格式；只確認失敗必須可觀察，不能冒充目的地成功。

## 6. 變更範圍

- 新增 CB-01 靜態探針、Production Callback VM Harness 與本結果文件。
- 產品 HTML、Builder、BAT、EXE、v70 FIX8、main、Google Sites、玩家資料及正式存檔格式均未修改。
- 未 merge、deploy 或 publish。
- 回退方式：以本分支後續 commit revert 本輪新增／修改文件即可；沒有產品程式變更需要回退。

## 7. GPT-6 7-9：原始 callback VM Harness 建立

新增測試檔：

`docs/testing/2026-12-23-v71-CB01-production-callback-vm.test.mjs`

- Blob SHA：`9f13823876e9674fa9c1b0b288fcd36c5a9b1a53`

執行方式（從 Repository root）：

```bash
node --test docs/testing/2026-12-23-v71-CB01-production-callback-vm.test.mjs
```

此 harness 不再只對字串做靜態比對：它從 checkout 的產品 HTML 擷取真正的 `btn-io-confirm` arrow callback，將原 callback expression 放入 Node `vm`，以虛構 DOM、localStorage、validators、render／toast／sync dependencies 執行。預定 5 個案例：

- P01：正常 Browser Box write，確認 callback 實際執行與成功流程。
- P02：Browser Box setItem 注入 QuotaExceededError，觀察 warning 後仍呼叫 sync 並顯示 import success。
- P03：sync dependency 回傳永不 settle Promise，確認 callback 不等待該 Promise 即顯示 success。
- P04：invalid JSON，確認目的地 write／sync 均未呼叫。
- P05：render 階段 throw，確認 memory rollback 且沒有 Browser write。

**執行狀態：** harness 已寫入 Repository 並完成回讀。另以本地 Node.js v22 建立最小合成 HTML fixture，測試 harness 的 callback 擷取／vm 注入／5 個 assertion 流程，結果 5 PASS／0 FAIL。測試過程先抓到一項 harness 自身斷言錯誤：產品 outer catch 使用 `classList.remove('hidden')` 顯示錯誤，而不是 `add`；已修正後 fixture 5/5 PASS。

**嚴格界線：** 上述 5/5 是合成 fixture 的 harness self-test，不是從完整產品 HTML 執行的 production callback 結果。Repository 正式 harness 仍須在完整 checkout 執行下列命令，才可確認擷取及實際 callback assertions：

```bash
node --test docs/testing/2026-12-23-v71-CB01-production-callback-vm.test.mjs
```

Node VM 使用 synthetic dependencies，仍不代表真實 Chromium／localStorage／pywebview／File System Access API 或 Windows／WebView2 實機。

## 8. 正式決策邊界與後續

1. 在完整 checkout 以本文命令執行 probe，記錄實際 product file SHA 與 12 項結果。
2. 再建 production callback harness，精確載入原始 handler 並替換 closure dependencies；不得以 mock model 代替原始 callback。
3. 注入 Browser Box setItem 失敗，觀察記憶體、modal、toast、Native／Linked 的實際呼叫順序。
4. 依 WP-15／16／18／24 已核定政策，再評估最小產品修復；未核定前不改正式產品行為。


## 9. GPT-6 7-8 續作：CB-01 目的地故障矩陣擴充

- 重新接手時 Repository 已前進至 branch HEAD `03fe082288761a45a0858b475c5ad2e494e5f865`；其中已存在 7-9 建立的 Production Callback VM Harness。本輪沒有覆蓋該成果。
- 擴充既有檔案 `docs/testing/2026-12-23-v71-CB01-production-callback-vm.test.mjs`，新增 P06–P08：
  - P06：完整 payload 含 box／notes／portraits／prefs／lang，驗證五個 Browser localStorage keys 都按預期嘗試寫入。
  - P07：分別注入 BOX、NOTES、PORTRAITS、PREFS、LANG 五個目的地的 setItem 失敗；逐項確認 warning、後續寫入、desktop sync 呼叫及成功 toast 仍會出現。
  - P08：prefs apply 階段失敗，確認記憶體 rollback 且尚未進入 Browser 寫入／desktop sync。
- 新版測試檔 Blob SHA：`1ff21aebfc48d380f122a2636edd11115f75325f`。
- 本地隔離重現環境：Node.js v22.16.0；產品 HTML 檔案只包含從目前產品 SHA `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee` 讀出的實際匯入 callback 範圍，不是完整產品 HTML checkout。
- 對該 callback excerpt fixture 執行 P01–P08，總計 8 個 top-level cases、13 個 assertions：13 PASS／0 FAIL。
- Fixture SHA-256：`fcc09f1082ba4d9dd3ae9e32d5f3a305877635db37913962256ece471e8097cb`。
- 測試輸出 SHA-256：`0e447e8b4d67cc1e857a7896afc4aade649e54906d2028790ad2cbe794ec4587`。
- **界線：** 這是實際 production callback 摘錄的 Node VM 隔離執行，不是完整 Repository checkout 執行，也不是真實 Chromium localStorage、pywebview、File System Access API 或 Windows／WebView2。正式 Repository harness 仍須在完整 checkout 執行：
  `node --test docs/testing/2026-12-23-v71-CB01-production-callback-vm.test.mjs`
- 靜態／隔離 VM 結論更具體：五種 Browser destination 任一 setItem throw 都不會阻止 callback 繼續嘗試後續目的地，也不會阻止成功 toast；prefs apply throw 則仍會走記憶體 rollback。這些是現行程式行為的觀察，不是建議政策。
- 未修改產品 HTML、Builder、BAT、EXE、v70 FIX8、main、Google Sites、玩家資料或正式存檔格式；未 merge／deploy／publish。
