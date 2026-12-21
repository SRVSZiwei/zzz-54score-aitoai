# v71 WP-16／17／19／20 保存寫入入口第二輪靜態稽核

- GPT 對話編號：GPT-6 7-3
- 紀錄時間：2026-12-21（台灣時間 UTC+8；本輪工具未提供分鐘級時鐘讀值）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 分支：`audit/w0-rupture-delta-continuation-2026-12-21`
- 稽核基線：`7a83d1444e8e5a2720f20baa4b19a4c0eee1af2b`
- 性質：只讀程式碼稽核與規格差異紀錄；未修改產品 HTML、Builder、BAT、EXE 或玩家資料。

## 1. 基線重新核對

- branch 與前次結束 SHA 比較：identical，ahead 0／behind 0。
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`。
- main compare branch：diverged，ahead 532／behind 2。
- 唯一產品主程式 `shared/app/ZZZ54Score_v70_Source.html` Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。
- Builder `desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py` Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`。
- P0 計畫 Blob：`512c14ac30b269d8c9a7275bf04455189a0c54eb`。
- 修正工作包總表 Blob：`39e4c84794baf634d22419e45220cea39f57bb33`。
- 既有深層稽核報告 Blob：`c59e753157f1564c0a8deba99becac64fa29e5f6`。
- v70 FIX8 唯讀，未觸碰。

## 2. 直接寫入入口盤點

在唯一 HTML 全文搜尋 `localStorage.setItem`，共找到 17 個靜態呼叫點。主要分組：

1. 初始化／一般區塊保存：`savePortraits`、`saveNotes`、`savePrefs`、`saveStorage`。各自有對應 section blocked guard；`saveStorage` 另檢查四個 section flags。
2. JSON 匯入：`btn-io-confirm` handler 對 Box 及已提供的 notes／portraits／prefs 直接 setItem。這是有意的分區修復路徑，但不能只以 `saveStorage` guard 代表其安全性。
3. Linked JSON bind：對匯入的 notes／portraits 直接寫 Browser recovery copy，然後設置 `linkedFileHandle`，再呼叫 `saveStorage`。
4. Native hydrate：對 Browser 中未被判定 corruption 且來源有提供的 section 直接 setItem；各 setItem 失敗只呼叫一般 warning，沒有加入 structured flush result。
5. 語言偏好：`LANG_KEY` 直接寫入，屬 UI 偏好，不是玩家 Box／notes／portraits 主資料。

未發現 `localStorage.removeItem` 呼叫。這只代表本次對該字串的靜態搜尋結果，不代表所有瀏覽器儲存 API 均已完成動態驗證。

## 3. 新確認／需補探針的問題

### F-17-02：Native hydrate 的 Browser cache 寫入失敗未進保存結果

Native hydrate 在來源讀取及套用成功後，對各健康 Browser section 執行 `localStorage.setItem`。每個寫入失敗只呼叫 `warnStorageWriteFailure()`，不會使 `nativeSaveReadOk=false`，也沒有 Browser destination 的獨立 result 欄位。

影響：Native 讀取／套用成功與 Browser recovery copy 寫入成功是兩件事；目前 UI／flush 狀態無法表達 Browser setItem quota／SecurityError 失敗。這不是證明 Native 檔案也失敗，而是多目的地結果不完整。

### F-20-02：Linked bind 的「已綁定」訊息可能早於任何成功寫入

對非空有效 JSON，程式完成 staging／apply 後會將 `linkedFileHandle = handle`，接著呼叫 `saveStorage()`。若其他未被來源修復的 Browser section 仍處於 blocked 狀態，`saveStorage()` 會直接 return，`syncDesktopDiskSave()` 不會排入 linked write；但流程仍顯示「已讀取並綁定本機自動存檔」。

因此「讀取並啟用 handle」不等於「本次已成功寫入 linked destination」。既有 linked schema validation 與空白檔確認控制仍有效，但成功訊息／handle 啟用語意需要獨立驗證。不能在此自行決定應拒絕綁定或允許唯讀綁定，須先核定 UX／保存政策。

### F-16-03：Empty Box 的既有缺陷同時造成 blocked flag 被解除

一般匯入會先檢查 `Object.keys(boxSource).length > 0 && Object.keys(cleaned).length === 0`。當 `boxSource` 本身為空物件時，條件不成立；因此 Box-only `{}` 與 full payload `{"box":{}}` 仍可通過。後續流程無條件將 `userBox=cleaned`、`boxStorageReadBlocked=false`，並直接寫入 `STORAGE_KEY`。

這與上一輪記錄的兩項 empty Box expected-failure 是同一根因，不另重複計數；本輪補明確指出它同時解除 Box corruption guard 並進入 Browser 寫入路徑。仍需產品負責人核定清空非空 Box 的二次確認政策，未核定前不改產品。

### F-02-03：Flush 的「沒有目的地」與 Browser-only 成功語意仍不明

`flushPendingSaves()` 在未 blocked 分支先把 Native／linked 的 last-ok 設為 true，再呼叫 `syncDesktopDiskSave()`；Browser localStorage 寫入結果沒有獨立狀態。若沒有 Native API 也沒有 linked handle，兩個旗標可能仍維持 true。現行 return value 因此不能單獨證明存在持久化目的地且本次資料已寫入。

這與 AUD-02 已知的 stale lastOk／no destination 問題相互關聯，不另把同一機制重複計為獨立產品缺陷。其 close policy 仍依 WP-18／WP-21／負責人決策，不擅自定義。

## 4. 已確認的既有防護（避免重複報錯）

- `savePortraits`、`saveNotes`、`savePrefs` 有各自 section blocked guard。
- `saveStorage` 與 `syncDesktopDiskSave` 有四個 section flags 的總 guard。
- JSON import 有 root／schema 驗證、staging、rollback；未提供的 notes／portraits／prefs 不會因 Box-only import 而在記憶體被清空。
- Linked bind 先驗證 schema，再套用；空白 linked file 需明確 confirm。
- Native hydrate 的 Browser cache setItem 會避開被判定 corruption 的 section。
- linked write 透過 promise chain 執行 createWritable／write／close，失敗時嘗試 abort 並記錄 linked last-ok false。
- 上述靜態保護不代表跨目的地 transaction 或 Windows／WebView2／瀏覽器實機通過。

## 5. 決策邊界

本輪不更動以下未核定事項：
- 未知角色／variant／field 的拒絕、保留或隔離政策（WP-15／AUD-01）。
- WP-18 native／linked／localStorage 來源權威及衝突仲裁。
- Empty Box 清空既有非空 Box 的二次確認政策。
- Browser-only／no-destination／partial-failure 的 close policy。
- 各目的地 structured flush result 與 revision contract。

## 6. 下一輪可執行項目

1. 對 F-17-02、F-20-02 建立靜態 regression probes，涵蓋 localStorage setItem throw、partial linked payload、其他 section blocked、handle activation 與 linked write queue 是否真的被排入。
2. 為 empty Box 既有兩項 expected-failure 增加「原始 Box bytes／SHA 不變」驗收要求；但在政策核定前只做測試設計，不改產品行為。
3. 對 `flushPendingSaves` 補 no destination、Browser-only、stale previous success、partial destination failure 的探針。
4. 取得並核對正式決策文件中 WP-18／WP-24 及清空確認決策原文；若文件位置不明，先從 Repository tree／既有 decision register 搜尋，不要求使用者重貼舊對話。
5. 全部靜態探針完成後，再安排瀏覽器與 Windows／WebView2 故障注入。依 D-026，線上網站實機測試前須先交接 1-2（Gemini Hydrogen）並通知專案負責人。

## 7. 驗收界線

- 已完成：Repository 基線核對；HTML 17 個 localStorage.setItem 呼叫點盤點；JSON import／linked bind／native hydrate／flush 路徑靜態閱讀；新增問題與既有問題去重。
- 未完成：本輪尚未新增 regression probes、未執行新 Actions、未修改產品。
- 未驗證：瀏覽器、Windows、WebView2、磁碟滿、Storage quota／SecurityError、File System Access permission／write／close／abort 實機故障注入。
- 本輪不宣稱 WP-16／17／19／20 或 AUD-01／02 結案。
