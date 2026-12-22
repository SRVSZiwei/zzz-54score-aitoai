# v71 CB-01：JSON import／Browser Box 寫入失敗測試設計（GPT-6 7-26）

- GPT 對話編號：GPT-6 7-26
- 紀錄時間：2026-12-22（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本輪開始基線 HEAD：`8327f1dcf4d6a955569ca727ac56578e51069e79`
- 文件建立時基線已含開始備份 commit：`ef62811d178490949f04e8db2ee8c70f57481dd8`
- main HEAD（本輪起始核對）：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- compare（本輪起始核對）：diverged，ahead 764／behind 2。
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- 前置靜態稽核：`docs/testing/2026-12-22-v71-GPT-6-7-25-five-production-callback-integration-readiness.md`，Blob SHA `a6bf469c4d0c14af0b189847cee00b633bea007a`。
- 正式政策待核定表：`docs/planning/2026-12-22-v71-owner-decision-record-request-GPT-6-7-21.md`，Blob SHA `00b7a83754b64e944ae7248a6b89a57cc5ea1975`。

## 0. 結論

本輪已完成 CB-01 的產品原始碼唯讀回讀、保存路徑分段、故障注入需求及驗收 oracle 設計。確認一個可重現的產品層風險：

**JSON 匯入在記憶體套用成功後，Browser Box localStorage.setItem 若失敗，只觸發 warning；匯入流程仍會繼續呼叫可能的 Native／Linked 同步，關閉匯入視窗並顯示「匯入成功」。目前沒有將 Browser Box 寫入失敗納入結構化結果，也沒有明確告知玩家「畫面已套用，但 Browser 持久化失敗」。**

這是靜態原始碼確認，不是本輪已用瀏覽器／Node 實際觸發的 runtime 重現。本文件不擅自決定應回滾記憶體、停止其他目的地、允許部分成功或更改 toast；這些需依 WP-18 D18-3 核定。

## 1. 原始碼證據（產品 SHA 固定）

檔案：`shared/app/ZZZ54Score_v70_Source.html`，Blob SHA `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。

唯讀回讀區段：HTML 約第 7740–7865 行，`btn-io-confirm` click handler。

### 1.1 目前流程

1. 讀取文字並 JSON.parse；拒絕 root null／非 object／array。
2. 區分完整 payload 與 Box-only；呼叫 `isValidDesktopPayload`、`isValidBoxData`、notes／portraits／prefs validator。
3. 呼叫 `sanitizeBoxData`，並在非空來源卻清理成空資料時拒絕。
4. 對 supplied sections 建立 staged data 與 rollback snapshot。
5. 套用 `userBox`、notes、portraits、language、prefs；render／apply 失敗時恢復 rollback snapshot 並進入外層錯誤處理。
6. memory apply 成功後，分別執行 Browser localStorage writes：
   - `STORAGE_KEY`（Box）；
   - 若匯入有 notes，寫 `NOTES_KEY`；
   - 若有 portraits，寫 `PORTRAITS_KEY`；
   - 若有 prefs，寫 `PREFS_KEY`；
   - 完整 payload 有 lang 時寫 `LANG_KEY`。
7. 上述每個 setItem catch 都只呼叫 `warnStorageWriteFailure()`，不把失敗納入 attempt result，也不回滾已套用的 memory。
8. 若四個 corruption flags 都 false，呼叫 `syncDesktopDiskSave()`；此呼叫沒有在本 handler 取得本次 Native／Linked 寫入結果。
9. 關閉匯入 modal，顯示 `匯入成功（共載入 N 位已擁有角色）` 類型 toast。

### 1.2 可確認與不可推定

- 可確認：Browser Box setItem throw 不會直接進入 import 外層 catch；因而不會顯示「匯入失敗」。
- 可確認：Browser Box setItem throw 後仍可能呼叫 `syncDesktopDiskSave()`，前提是 corruption flags 全 false。
- 可確認：成功 toast 表達的是資料已套用／匯入流程走完，不足以證明 Browser／Native／Linked durable save 全成功。
- 不可推定：Native 或 Linked 是否已成功。該 handler 不等待並檢查本次結果。
- 不可推定：應自動回滾 memory、停止其餘目的地、保留 partial success 或允許玩家關閉；D18-3／WP-24 尚待核定。
- 不可推定：空 Box 匯入應清空或拒絕；D16-1 尚待核定。

## 2. CB-01 測試目標與邊界

**目標：** 在不碰真實玩家資料、不改正式產品行為的隔離環境中，確認 Browser Box write failure 能被單獨觀察，且不會被 memory apply success 或其他目的地成功掩蓋。

**測試資料：** 僅使用虛構角色 ID、合成 Box payload、記憶體內 localStorage mock；禁止載入或上傳真實玩家存檔。

**本輪不做：**
- 不決定 memory rollback／partial apply policy。
- 不決定 Native／Linked 是否應繼續寫入。
- 不改 toast、保存格式、schema、revision／generation。
- 不將 mock 結果當作 Browser、File System Access API、Native bridge 或 Windows 實機驗收。

## 3. 故障注入測試矩陣

| ID | 注入情境 | 必須記錄的獨立觀測 | 通過條件 |
|---|---|---|---|
| CB01-A | 合法 Box-only JSON；Box setItem 正常 | parsed、validated、memory applied、Browser Box write | Browser Box write 明確為 succeeded |
| CB01-B | 合法 Box-only JSON；Box setItem 拋 QuotaExceededError | memory applied、Browser Box write、warning、toast、sync call count | 結果能明確區分 memory applied 與 Browser write failed；不得只回報 all-saved |
| CB01-C | Box setItem 拋 SecurityError | 同上，另記錯誤類型 | 不得把任何非 quota 的 setItem 例外吞成成功 |
| CB01-D | Box setItem 成功；Native callback reject | Browser、Native、Linked 分開記錄 | Browser success 不得掩蓋 Native failure |
| CB01-E | Box setItem 失敗；Native／Linked mock 成功 | 每目的地結果、toast | Native／Linked success 不得覆寫 Browser failure |
| CB01-F | Box setItem 失敗；Native／Linked mock 失敗 | 每目的地結果 | 每個失敗均可辨識，不合併成單一模糊 warning |
| CB01-G | Box-only import；notes／portraits 原值保持 | supplied sections、未提供 section 的 memory/storage bytes | 不得意外清除未提供 section |
| CB01-H | apply/render 階段拋錯 | rollback snapshot、Browser setItem call count | apply rollback 發生時，任何 Browser write 都尚未開始 |
| CB01-I | JSON parse／schema validation 失敗 | memory、Browser、Native、Linked 呼叫次數 | 所有目的地 write call count 必須為 0 |
| CB01-J | Box corruption flag 已 blocked | flags、setItem、sync call count | 不得把被 guard 擋下的寫入宣稱成功；不改現行政策 |
| CB01-K | Browser Box write 失敗後重試同一筆匯入 | attempt identity、兩次 write 結果 | 兩次 attempt 不得互相覆蓋歷史結果；重試規則須依核定政策 |
| CB01-L | 合法空 Box 匯入非空 Box | 原始 bytes/hash、memory、確認介面 | 只依 D16-1 核定政策判定；未核定前只記錄現況，不判產品應接受或拒絕 |

## 4. 隔離 Harness 最低契約

Harness 必須注入並記錄以下依賴，不能只用單一總成功布林值：

- `localStorage.setItem(key, value)`：可依 key 指定成功、QuotaExceededError、SecurityError。
- `warnStorageWriteFailure()`：記錄 warning 次數與對應 key；不可把 warning 當 write success。
- `syncDesktopDiskSave()`：spy 呼叫次數；Native／Linked callbacks 各自可設定 resolve／reject。
- `applyLanguage()`、`renderBoxView()`、`renderTeamView()`、`applyPrefsSnapshot()`：可注入 apply/render 例外以驗證 rollback 與「write 前不得提交」。
- DOM modal／error／toast：記錄是否關閉 modal、顯示何種訊息；不得只斷言 handler 沒有 throw。
- State snapshot：匯入前後對 `userBox`、notes、portraits、prefs、corruption flags 做深拷貝比較。
- Storage snapshot：保存匯入前各 key 的原始字串與 SHA-256；失敗注入後確認失敗 key 的原始 bytes 未被 mock 改寫。

每筆案例輸出：產品 HTML SHA、測試 harness SHA、fixture ID、attempt ID、注入條件、各目的地狀態、memory 狀態、toast／modal 狀態、assertions、結果。

## 5. 驗收判定（分層）

- **靜態確認：PASS** — 已讀回原始 callback 並確認 setItem catch／sync／toast 順序。
- **隔離測試設計：PASS** — 已列出 CB01-A～L、mock 注入點及觀測欄位。
- **隔離 Harness 實作：NOT STARTED** — 本輪未建立可執行的 production callback harness。
- **Production callback runtime：NOT RUN** — 未在 Node VM／真實 DOM 觸發原始 handler。
- **Browser localStorage 故障注入：NOT RUN**。
- **Native／Linked runtime：NOT RUN**。
- **Windows／WebView2：NOT RUN**。
- **CI：NOT VERIFIED** — 本輪起始 HEAD 的 push workflow runs 為 0；GitHub connector API 寫入不代表 Actions 已觸發。

## 6. 政策與後續依賴

- WP-15：未知角色／欄位／schema 的 reject、preserve、isolate 未核定。
- WP-16：Empty Box 匯入及確認政策未核定。
- WP-18 D18-3：某目的地失敗時是否保留 memory、停止其他目的地、回滾或允許部分成功未核定。
- WP-24：各目的地保存結果與 close permission 分離；Browser-only、no destination、partial success、timeout／unknown close gate 未核定。
- 未核定前，CB-01 只驗證「失敗必須可觀察、不得冒充該目的地成功」，不決定失敗後的正式產品行為。

## 7. 本輪變更範圍

- 新增本測試設計文件。
- 未修改唯一產品 HTML、Builder、BAT、EXE、v70 FIX8、main、Google Sites、正式存檔格式或玩家資料。
- 未 merge／deploy／publish。
- 保留稽核分支；可透過新增文件 commit 回退。

## 8. 下一步

1. 建立 test-only CB-01 harness，使用虛構 fixture 與 DOM／storage mock。
2. 先跑 harness 自身測試，標示其非 production callback evidence。
3. 再在受控 VM 中載入固定 SHA 的原始 handler，逐項替換 closure dependencies，驗證真實 handler 的呼叫順序。
4. 若無法在 VM 精確載入原始 handler，必須明確停在 static/model evidence，不可改稱 production test。
5. WP-15／16／18／24 決策核定後，才評估產品 adapter 接線；產品修改仍只進唯一主程式。
