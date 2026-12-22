# v71 五條正式保存回呼接線準備度稽核（GPT-6 7-25）

- GPT 對話編號：GPT-6 7-25
- 紀錄時間：2026-12-22（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本輪開始基線：`a4b696154836de01e3c2fe18732c22e4cb5dca3a`
- 本文件提交前 branch 預期已含 GPT-6 7-25 開始備份；請以提交後回讀 HEAD 為準。
- main：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 HTML Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`（754,853 chars）
- Builder：`desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py`
- Builder Blob SHA：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- DECISIONS Blob SHA：`726da131dbb6575f6eaafd90219979863d19d61e`
- Master Register Blob SHA：`b3258ee4159f439ca6e716cee9f153f7f82eacb7`
- WP-18／WP-24 owner decision request Blob SHA：`00b7a83754b64e944ae7248a6b89a57cc5ea1975`

## 0. 結論

本輪完成五條產品保存路徑的逐段靜態回讀、callback 依賴映射、決策阻塞點與 regression 驗收矩陣。這是**接線前準備與風險定位**，不是 production adapter 接線完成，也不是玩家存檔安全結案。

目前不得把 WP-15／WP-16／WP-18／WP-21／WP-24 標為完成。原因：
1. WP-15 未知角色 ID／未知欄位／未知未來 schema 的 reject、preserve、isolate 政策未核定。
2. WP-16 合法 Empty Box 在不同入口是否能清除既有 Box、確認方式及取消原子性未核定。
3. WP-18 Browser／Native／Linked 權威來源、衝突仲裁、revision／generation 與部分失敗後行為未核定。
4. WP-21 可做單一 Linked queue 的序列化，但跨來源 revision 語意依賴 WP-18，尚不可做自動仲裁。
5. WP-24 Browser-only／no destination／partial success／timeout／unknown 的 close gate 政策未核定，且目前 production adapter 未接入。

## 1. 基線與正式政策核對

### 1.1 Repository
- branch 開始 HEAD：`a4b696154836de01e3c2fe18732c22e4cb5dca3a`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- branch/main compare（開始備份 commit 後）：diverged，ahead 759／behind 2。
- 產品 HTML 與 Builder SHA 均與上一輪相同；本輪未修改兩者。
- branch 最新 push event 查詢沒有對應 Actions run；不能宣稱本輪 CI PASS。

### 1.2 正式決策來源
- `docs/DECISIONS.md`：D-026 要求線上／實機檢驗前交接 1-2（Gemini Hydrogen），並通知專案負責人。
- `docs/planning/2026-12-19-v71-p0-player-data-protection-execution-plan.md` §9.6：WP-15 的未知角色／欄位與 JSON writer 未知 schema 政策須由負責人核定。
- `docs/planning/2026-12-19-v71-multi-source-save-precedence-decision-matrix.md`：明確寫明不選 A／B／C 來源權威方案；讀取狀態與跨來源寫入共同底線仍待核定。
- `docs/planning/2026-12-22-v71-owner-decision-record-request-GPT-6-7-21.md`：列出 D15／D16／D18／WP-24 核定欄；Repository 目前未見負責人已填回的核定結果。
- Master Register 明確將 WP-18 權威來源政策列為待負責人核定、WP-21 依賴 WP-18、WP-24 仍有 Boolean 混淆風險。
- 「GO」只代表要求繼續工作，不等於對上述各選項的正式核准。

## 2. 五條 production callback 逐項盤點

### 2.1 JSON import（`btn-io-confirm`）
**實際位置：** HTML offset 約 557,924；唯一 click handler。

**已確認流程：**
1. JSON.parse、root object、full payload／notes／portraits／prefs validator。
2. Box sanitizer 與 notes／portraits staging。
3. 記憶體套用前建立 rollback snapshot；apply/render 失敗會回滾。
4. 套用成功後，依提供欄位逐一寫 Browser localStorage。
5. 每個 Browser setItem 失敗只呼叫 `warnStorageWriteFailure()`，不會撤銷已套用的記憶體資料，也不會把目的地失敗加入 structured result。
6. 若 corruption flags 都解除，呼叫 `syncDesktopDiskSave()`；此函式本身不回傳本次保存結果。
7. 最後仍顯示「匯入成功」toast。

**已確認缺口：**
- memory applied、Browser key 寫入、Native write、Linked write 不是同一結果；現行成功 toast 無法表達 partial failure。
- Empty Box 檢查只在 `Object.keys(boxSource).length > 0 && Object.keys(cleaned).length === 0` 時拒絕；空物件會通過，可能將 Box 記憶體狀態設為空並寫入 Browser。是否可清空及二次確認尚未核定，不得改。
- Box-only 匯入不代表 notes／portraits 會被記憶體清空；其原有分區行為應保留並回歸測試。

**接線要求（政策核定後）：**
- import attempt identity 必須貫穿 memory apply、每個 Browser key、Native、Linked 結果。
- 將「格式／套用成功」與「各持久化目的地成功」分開回報。
- 不可把 Browser setItem catch 當成功；不可讓舊 lastOk 代表本次 attempt。
- Empty Box 行為只能依負責人選定的入口別政策執行。

### 2.2 Linked bind（選檔／讀取／啟用 handle）
**實際位置：** HTML offset 約 577,144 起；有兩處 `linkedFileHandle = handle`。

**已確認流程：**
- 非空檔分支先讀取／parse／驗證並 staging，套用後有 rollback。
- Browser recovery copies（notes／portraits 等）寫入失敗只 warning。
- 隨後設置 `linkedFileHandle = handle`，呼叫 `saveStorage()`，再顯示「已讀取並綁定本機自動存檔」。
- `saveStorage()` 若其他 section blocked 會提前 return；外層仍可能顯示已綁定成功，但本次未排入 linked write。
- 空白新檔分支有明確確認；確認後才啟用 handle，清除 Box blocked flag，呼叫 `syncDesktopDiskSave()`。Linked JSON 仍經 250ms debounce，不代表已完成 close。

**已確認缺口：**
- handle enabled、資料已讀取、memory applied、Browser recovery copy、Linked createWritable/write/close 是不同狀態。
- 成功訊息可能早於任何 Linked durable write；也可能在 `saveStorage()` 被 blocked guard 擋下後出現。
- D16 Empty Box 政策與 D18-3 partial failure／handle retention policy 仍待核定。

**接線要求（政策核定後）：**
- 至少拆成 read/validate、memory apply、handle activation、Browser recovery、Linked first durable write 五個 observation。
- handle activation 與「已完成保存」不得共用一個成功狀態。
- 若採用既有 handle，測試需涵蓋其他 section blocked、Browser setItem throw、Linked queue 未排入／排入後 close reject。
- 是否保留已驗證 handle、是否回滾 memory，必須按 D18-3 核定結果，不由工程端代選。

### 2.3 Native hydrate（`hydrateFromPywebview`）
**實際位置：** HTML offset 約 709,747 起。

**已確認流程：**
- Native `load_save()` 以 6 秒 `Promise.race` timeout；timeout 不會取消底層 Python／bridge Promise。
- raw null／undefined 被視為 absent；其他內容 parse 並通過 `isValidDesktopPayload` 後 staging。
- memory apply 前保留 rollback；套用成功後才對未 corruption 的 Browser keys 寫 recovery copy。
- Browser setItem 失敗只 warning，不會將 Native read/apply success 改成 failure；沒有 Browser destination result。
- 若 Native absent，另有首次初始化／保留 browser state 路徑；其政策與真正 read error 必須維持區分。

**已確認缺口：**
- Native read/apply 成功不能代表 Browser recovery copy 寫入成功。
- 6 秒 Promise.race timeout 只停止等待，不會取消 underlying load。
- 現行成功旗標不是逐目的地 persistence result；Browser quota／SecurityError 不會進入 Native 結果模型。
- 不得在本輪擅自改 Native absent、error、corrupt、incompatible 的正式處理政策。

**接線要求（政策核定後）：**
- 分離 Native read status、schema validation、memory applied、Browser key writes、後續 Native seed/write。
- Browser key 的每次 setItem 要有獨立結果與 key identity。
- timeout 狀態必須保留 unknown／pending 語意，不能推定 I/O 已取消或失敗終結。
- Native bridge 與 Browser storage 不得共用一個布林結果。

### 2.4 Save flush（`flushPendingSaves`）
**實際位置：** HTML offset 約 372,948 起。

**已確認流程：**
- shared snapshot mode 直接回傳 true。
- 非 blocked 分支先把 `desktopDiskSaveLastOk` 與 `linkedFileSaveLastOk` 設 true，再呼叫 `syncDesktopDiskSave()`。
- 若 linked debounce timer 存在，取消 timer 並立即排入 Linked write。
- await Native chain 與 Linked chain，最後回傳兩個 lastOk 的 AND。
- blocked 分支清除 timer，不排新寫入；舊 lastOk 可能仍留存。
- `pagehide` listener 只 fire-and-forget 呼叫 flush，沒有 await／握手。
- Builder 的 `flush_window_saves_before_close` 透過 evaluate_js callback 等待最多 12 秒；只有 HTML 回傳 true 才放行。這不是 HTML Promise cancellation，也不等於 WebView2 實機驗收。

**已確認缺口：**
- Browser localStorage 寫入完全沒有納入 flush result。
- 無 Native API、無 Linked handle 的 Browser-only／no-destination 情況可能仍回 true。
- 本次 blocked 可能沿用上次 true；上一輪成功不代表本次保存成功。
- timeout 不能取消 underlying Native／Linked I/O；close timeout 只是阻止本次正常關閉。
- pagehide 無法代替 pywebview closing handshake；一般瀏覽器也沒有 Builder 12 秒 wrapper。

**接線要求（政策核定後）：**
- flush attempt 必須建立新的 attempt ID；每次結果不能讀取上一輪 lastOk 來當本輪成功。
- 回傳結構須分開 memory、Browser keys、Native、Linked、pending／unknown、blocked_preserved、not_applicable。
- 保存結果與 close permission 是兩個獨立欄位；不得再由單一 Boolean 同時代表。
- Browser-only／no destination／partial success／timeout 的 close 行為需先核定。

### 2.5 Linked write stages（`queueLinkedFileWrite`）
**實際位置：** HTML offset 約 371,884 起；由 `syncDesktopDiskSave()` 以 250ms debounce 排入。

**已確認流程：**
- Promise chain 序列化 `createWritable → write → close`。
- 中途失敗會嘗試 abort，並將 `linkedFileSaveLastOk=false`、顯示 warning。
- catch 在 queue 尾端處理錯誤，使後續 chain 可繼續。
- 成功才將 `linkedFileSaveLastOk=true` 並復位 warning。
- payload 在 debounce 排程時序列化；queue entry 沒有可核對的正式 revision／generation metadata。

**已確認缺口：**
- 目前有同一 Linked destination 的 Promise serialization，但沒有 WP-18 核定的跨來源 revision／generation 仲裁。
- lastOk 是共用旗標，不標識 payload identity；不能證明它對應哪次 edit／哪個 revision。
- catch 後 queue 可繼續，不代表該次 durable write 成功。
- 真實 File System Access API 的 permission、createWritable、write、close、abort 與快速連續寫入尚未實機驗收。

**接線要求（政策核定後）：**
- 每筆 write 必須關聯 attempt identity；若正式決策採 revision/generation，再依核定 schema 加入該 metadata。
- 成功只在 close fulfilled 後成立；createWritable／write 成功都不是 durable completion。
- failed／unknown 必須保留，不得以後續另一筆成功抹掉舊 attempt 的歷史結果。
- stale generation 防護不可在 revision 規格核定前自行加入正式 payload。

## 3. 五路共同結果模型：可先做與不可先做

### 可先做的隔離工作（不改產品行為）
- 將目前 callback 與目的地呼叫點建立 source map。
- 以 mock-host 測試逐目的地 setItem／Native／Linked 回傳與例外。
- 驗證每次 attempt 的結果不會被歷史 lastOk 污染。
- 驗證 createWritable、write、close、abort 的順序及 close-only success。
- 驗證 unknown timeout 不被 finalize、不得自動重試、不得假設底層 Promise 已取消。
- 驗證 blocked guard 不會被誤報成 saved。
- 以上僅能在獨立 harness／test-only adapter 中執行，不可偷接產品。

### 核定前不可做
- 選定 Browser／Native／Linked 哪一份是權威來源。
- 自動 merge／逐欄合併或互相覆寫。
- 自動新增正式 revision／generation／sourceId／schemaVersion 欄位。
- 決定未知角色／欄位是 reject、preserve 或 isolate。
- 決定 Empty Box 是否清除既有資料或增加／移除二次確認。
- 決定 partial failure 後保留 memory、回滾、停止其他目的地或保留 Linked handle。
- 決定 Browser-only／no destination／partial success／timeout 的 close permission。

## 4. Regression matrix（接線後的最低驗收集合）

| ID | 入口／注入 | 必須觀察 | 通過條件 |
|---|---|---|---|
| CB-01 | JSON import，Browser Box setItem throw | memory、Browser Box、Native、Linked | 不得把 memory applied 當全部保存成功；逐目的地回報 |
| CB-02 | JSON import，notes／portraits key 分別 throw | 每個 key 的 result | 一個 key 失敗不得被其他 key 成功掩蓋 |
| CB-03 | JSON import，Native false／reject | Native result、Browser result、toast | 不得顯示無條件 durable success |
| CB-04 | JSON import，合法空 Box | 原 Box bytes/hash、記憶體、各目的地 | 依負責人核定的入口政策；取消時原狀不變 |
| CB-05 | Linked bind，其他 section blocked | handle activation、saveStorage guard、queue count | 成功提示不得冒充 Linked write 完成 |
| CB-06 | Linked bind，Browser recovery setItem throw | memory、Browser、handle、Linked queue | 依核定 D18-3 行為逐項呈現 |
| CB-07 | Linked bind，malformed／unknown／incompatible | 原 handle、原檔 SHA、memory、queue | 讀取驗證失敗不得寫入來源檔 |
| CB-08 | Linked bind，blank new file，取消確認 | handle、原檔 bytes、queue | 取消後所有狀態不變 |
| CB-09 | Native hydrate，Browser key setItem throw | Native read/apply、每個 Browser key | Native success 不掩蓋 Browser recovery failure |
| CB-10 | Native load error／timeout／not_found | read state、memory、所有 write callbacks | 狀態分離；timeout 不宣稱 underlying I/O cancelled |
| CB-11 | flush，Browser-only 成功／失敗 | Browser keys、Native N/A、Linked N/A | 依核定 close policy；結果不能由兩個 lastOk 假造 |
| CB-12 | flush，no destination | 所有目的地 disposition | 明確 no-destination，不可回報 all-saved |
| CB-13 | flush，本次 blocked、上次成功 | attempt ID、previous result、current result | 本次不得沿用 previous lastOk |
| CB-14 | flush，Native pending／timeout | Native pending／unknown、close gate | timeout 不 finalize；close 行為依核定政策 |
| CB-15 | Linked write，createWritable reject | stage、abort、result | failed，不算成功 |
| CB-16 | Linked write，write reject | stage、abort、result | failed，不算成功 |
| CB-17 | Linked write，close reject | stage、abort、result | close 未成功不得標 saved |
| CB-18 | Linked write，close fulfilled | stage、result | 僅本 attempt 可標 saved |
| CB-19 | Linked write，兩筆快速連續保存 | enqueue order、payload identity、completion order | queue 不亂序；若有 generation 則舊代不得覆蓋新代 |
| CB-20 | close handshake，HTML callback timeout | callback state、Python timeout、window close | 不得把 Python wait timeout 誤稱 I/O cancellation |
| CB-21 | pagehide fire-and-forget | browser lifecycle、flush Promise | 只記錄 best-effort，不作 durable guarantee |
| CB-22 | partial success：Native success／Linked fail 及反向 | 各 destination result | UI 不得只顯示單一全成功／全失敗 |

## 5. 本輪靜態檢查紀錄

| 檢查 | 結果 | 意義 |
|---|---:|---|
| 唯一產品 HTML 回讀 | SHA 一致 | 本輪稽核基線固定 |
| `localStorage.setItem(` 命中 | 17 | 全部寫入點需納入入口別分析；LANG_KEY UI 偏好須與玩家資料分開 |
| JSON import confirm handler | 1 | 入口唯一，已回讀完整 staging／rollback／write／toast 路徑 |
| `syncDesktopDiskSave` 定義 | 1 | 唯一共用 Native／Linked 排程入口 |
| `queueLinkedFileWrite` 定義 | 1 | createWritable／write／close／abort 階段已定位 |
| `flushPendingSaves` 定義 | 1 | Boolean 與 lastOk 語意缺口已定位 |
| `linkedFileHandle = handle` | 2 | 非空綁定與空白新檔確認後綁定兩分支 |
| Builder close flush wrapper | 1 | 12 秒 Python callback wait；非 I/O cancellation |

以上是來源靜態盤點，沒有執行 Browser／Node／Python runtime regression，也沒有新 Actions run。檢查命中數不是測試通過數。

## 6. D-026 與實機驗收安排

- 本輪只做 Repository 靜態讀取與規格化，沒有執行 Google Sites 公開訪客或 Windows 實機操作。
- Gemini Hydrogen 前次五頁報告使用舊 `zzz-54score-all/*`，不能代表現行正式網址；candidate embed 也未經本次新交接。
- 任何新的 Google Sites 線上檢驗或 Windows A–H 實機測試，須先依 D-026 交接 1-2（Gemini Hydrogen），並通知專案負責人；不得將舊報告當新版本驗收。

## 7. 本輪保護範圍

- 未修改 `shared/app/ZZZ54Score_v70_Source.html`。
- 未修改 Builder、BAT、EXE。
- 未修改 v70 FIX8、main、Google Sites、正式網站、玩家資料或正式存檔格式。
- 未選定 WP-15／WP-16／WP-18／WP-21／WP-24 未核定政策。
- 未 merge、deploy、publish。
- 本文件只提供可追溯的接線前盤點與驗收要求。

## 8. 下一步（依賴順序）

1. 專案負責人核定 WP-15 schema／unknown field policy、WP-16 Empty Box、WP-18 source authority／revision／partial failure、WP-24 close gate。
2. 核定後先更新 decision register 與版本化契約，再實作 isolated production adapter mapping。
3. 先以 exact production callback harness 覆蓋 CB-01～CB-22；每次測試綁定產品 HTML SHA 與測試檔 SHA。
4. 再將 adapter 接入唯一產品 HTML；保留分支、diff、可回退 commit，禁止平行產品 HTML。
5. 執行 Browser／File System Access API 故障注入；Windows／WebView2 依 D-026 交接與通知後驗收。
6. 所有實機與回歸證據完成後，才由專案負責人決定是否發布。

**最終判定：五條 callback 的靜態盤點與接線規格已完成；正式產品接線、正式政策核定、實機驗收與發布均未完成。**
