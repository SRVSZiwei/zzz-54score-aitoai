# v71 WP-18／WP-24 逐目的地結果契約與最小修正邊界（提案）

- GPT 對話編號：GPT-6 7-6
- 紀錄時間：2026-12-21（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 基線 Branch HEAD：`b118a0e355314f99f67f11025b8a0d923162ab4a`
- 產品 HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- DECISIONS Blob：`0f32a703c98cbb0969e9d0e0db5498f7669a6964`
- 性質：唯讀稽核後的工程提案；不構成負責人核准，不授權修改產品程式或改變存檔格式。

## 1. 本文件要解決的範圍

本文件只處理「一次操作中，各保存目的地究竟嘗試了什麼、成功了什麼、失敗了什麼」的可觀測性與結果傳遞，不決定資料衝突時誰覆蓋誰。

目的地分開記錄：
- Browser：localStorage 的各個 key（box、notes、portraits、prefs、lang）；每個 key 都是獨立寫入結果。
- Native：pywebview 的 write_save 呼叫與 Promise 結果。
- Linked：File System Access API 的 createWritable、write、close、abort 結果。
- Memory：只記錄本次操作是否已套用到頁面記憶體；不得把 memory applied 當成 durable save。

不在本文件決定：
- WP-18 source authority、revision、generation、衝突仲裁或自動合併。
- WP-24 哪些狀態允許桌面關閉、Browser-only 是否等同保存、no-destination 的產品政策。
- Empty Box 清空非空資料的二次確認。
- P0 §9.6 未知角色 ID／未知欄位的拒絕、保留或隔離政策。
- 任何 payload schema、既有 JSON 欄位、玩家資料內容或 v70 FIX8。

## 2. 目前程式與已重現問題

產品 HTML 基線：`shared/app/ZZZ54Score_v70_Source.html`，Blob `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。

已定位的實際程式位置：
- `flushPendingSaves()` 約第 4860 行：每次未 blocked 時先將 Native／Linked last-ok 設為 true，呼叫同步排程後等待兩條 chain，最後只回傳兩個歷史旗標的 AND；Browser localStorage 不在 flush result 中。
- `syncDesktopDiskSave()` 約第 4780 行：Browser corruption guard blocked 時直接 return；Native 寫入與 Linked debounce 是分開排程。
- `saveStorage()` 約第 4937 行：Browser Box setItem 失敗只警告，仍繼續 savePrefs／後續同步。
- JSON import 約第 7838 行：各 Browser key setItem 失敗只警告；後續仍可能同步 Native，並顯示匯入成功。
- Native hydrate 約第 9044 行：Browser recovery copy 失敗只警告；nativeSaveReadOk 仍代表 Native read/apply 階段成功，不代表 Browser copy 成功。
- Linked bind：Browser recovery write、handle 啟用與 Linked queue 的結果沒有統一彙總；blocked-section 情境仍可能啟用 handle 並顯示成功。

已由 Node 22 GitHub Actions synthetic runtime 證實：
1. JSON import：Box key 失敗、其他 Browser key 成功，仍 Native sync 並顯示匯入成功；五個 Browser recovery key 全失敗時也一樣。
2. Linked bind：Browser Box failed、prefs succeeded、Linked mock 完成 createWritable → write → close，UI 仍顯示 bind success；blocked section 無 Browser write／無 Linked queue 也曾顯示成功。
3. Native hydrate：Browser recovery key 全失敗或部分失敗，HYDRATE_DONE 仍可記錄 ok=true；Native read/apply 與 Browser recovery copy 沒有分開結果。
4. Save/flush：Browser setItem throw 且沒有 Native／Linked destination 時，flush 仍可回 true；前次 lastOk=true、本次 blocked 也可回 true；Native Promise pending 時 HTML flush 本身沒有 deadline。

以上是 Node VM synthetic mocks，不是 Chromium、Windows、WebView2、真實 localStorage、真實 File System Access API 或實際磁碟驗收。

## 3. 建議的「一次操作結果」資料模型（非 payload）

建議新增僅存在執行期記憶體中的操作結果物件；不得寫入既有玩家 payload，也不得改變 JSON 匯入／匯出格式。

概念欄位：
- attemptId：每次 import／bind／hydrate／flush 操作新建的不透明識別值；只用於關聯同一操作的結果，不代表資料 revision。
- operation：操作種類，例如 json_import、linked_bind、native_hydrate、save_flush。
- startedAt／finishedAt：診斷時間。
- memory：not_attempted／applied／rolled_back／failed。
- destinations：Browser key、Native、Linked 各自一筆結果。
- overall：derived 狀態；必須由本次 attempt 的目的地結果推導，不能讀取上一輪 lastOk。
- errors：錯誤類別與可診斷訊息；不得包含玩家 payload、個資或完整存檔內容。

每個目的地結果建議使用以下欄位：
- status：not_applicable／not_attempted／queued／pending／succeeded／failed／blocked_preserved／unknown。
- attempted：是否真的呼叫目的地 API。
- completed：是否已取得該目的地完成／失敗回覆。
- errorCode：穩定、非敏感的錯誤分類；不得直接序列化敏感例外內容。
- detail：供內部診斷的短訊息，不含玩家資料。

重要語意：
- not_applicable：依當下執行模式，該目的地不適用；不是成功。
- not_attempted：本次沒有嘗試；不能當成功。
- queued：已排程但尚未開始目的地 API；不能當成功。
- pending：目的地工作已開始但尚未 settle；不能當成功。
- succeeded：本次目的地操作已完成並取得成功回覆。
- failed：本次操作已取得失敗結果。
- blocked_preserved：安全 guard 阻擋寫入，原始來源未被覆寫；不代表資料已保存到其他目的地。
- unknown：呼叫已發生但結果無法確認；不能降級成 succeeded。

Browser 必須細分 key：box、notes、portraits、prefs、lang。不得以「Browser success」單一布林值掩蓋 sibling key 的部分失敗。

Native 必須區分：
- load_save read outcome；
- payload validation／apply outcome；
- write_save attempt outcome。
Native read/apply 成功不等於 Native write 成功，更不等於 Browser recovery copy 成功。

Linked 必須區分：
- handle validation／activation；
- queue scheduled；
- createWritable；
- write；
- close；
- abort（若失敗後嘗試中止）。
只有 close 成功後才可把該次 Linked write 標示 succeeded。

## 4. 操作入口與結果邊界

### 4.1 JSON import
- 先完成既有 staging／validation／memory apply；本提案不改變其 schema 規則。
- 每個實際執行的 Browser setItem 都回填對應 key 結果。
- Native／Linked 若只排入 queue，先標 queued；等 chain settle 後再更新 succeeded／failed。
- 成功提示不得只依 memory apply 或某一目的地成功；至少需能呈現「已套用到畫面」與「各保存目的地結果」為不同事實。
- 是否在部分 Browser write 失敗時回滾 memory、停止其他 destination、或允許部分成功，屬操作政策，需負責人核定；本文件不選擇。

### 4.2 Linked JSON bind
- handle validation／activation 與資料持久化結果分開。
- Browser recovery key 寫入逐 key 記錄。
- Linked handle 被啟用不等於已完成 Linked write；queue 未執行不能標 succeeded。
- blocked guard 阻擋 Browser recovery 時，結果必須明示 blocked_preserved；不得只顯示「已讀取並綁定」而隱去未完成目的地。
- 是否保留已啟用 handle、是否 rollback handle、是否允許部分 bind，屬待核定政策。

### 4.3 Native hydrate
- Native read／parse／schema validation／memory apply 需有獨立結果。
- Browser recovery copy 逐 key 記錄；setItem throw 不得改寫 Native read/apply 的事實，也不得被 Native ok=true 吸收。
- hydrate 後 Native seed／sync write 是另一個 write attempt，必須另記錄，不可沿用 read outcome。
- 是否因 Browser recovery write 失敗而停止 Native seed／保留 memory state，屬待核定政策。

### 4.4 Save／close flush
- 每次 flush 建立新的 attempt result；禁止先把歷史 lastOk 重設成 true，再用其代表本次結果。
- flush 應等待本次確實排入的 Native／Linked chain；Browser 同步 setItem 結果需由呼叫端提供或在本次 attempt 內記錄。
- flush 回傳值／物件只能由本次 attempt 結果產生；歷史成功不能替代本次成功。
- Promise deadline、pending 超時後是否可取消底層工作、close 是否放行，必須由 WP-24 核定；目前 Builder 的 12 秒 close guard 不等於 HTML Promise cancellation。
- pagehide 沒有 pywebview close wrapper；兩種生命週期應分開測試，不假設相同保障。

## 5. Overall 結果推導（只定義工程觀測，不決定政策）

建議先輸出可觀測分類，不直接映射成「允許關閉」：
- all_applicable_succeeded：所有本次適用且要求執行的目的地均 succeeded。
- partial_failure：至少一個適用目的地 succeeded，且至少一個 failed／blocked_preserved／unknown。
- failed：沒有任何適用目的地 succeeded，且至少一個 failed。
- blocked_preserved：操作被安全 guard 阻擋，且沒有任何目的地寫入。
- pending：仍有目的地 queued／pending。
- no_destination：沒有任何可確認的持久化目的地。
- readonly_no_write_required：只有在上層明確宣告唯讀情境且沒有待寫入工作時使用；不可由「沒有 handle」推導。

上述分類僅作診斷輸出。是否允許 close、Browser-only 是否視為保存、部分成功後是否 rollback／提示／重試，仍需負責人決定。

## 6. 最小修正分層（未核准前不施工）

A. Observation layer（最低風險）
- 新增 runtime-only attempt collector。
- 包裝 Browser setItem，逐 key 記錄 attempted／succeeded／failed。
- Native／Linked chain 將 settle 結果回填至相同 attempt。
- 不改 payload，不變更來源優先序，不自動重試。

B. Entry-point propagation
- import／bind／hydrate 呼叫端接收相同結果物件。
- UI 文案將 memory applied 與 durable destinations 分開呈現。
- 這一步會改變使用者看到的成功語意，須先核准部分成功與 rollback 政策。

C. Flush／close integration
- flush 僅回報本次 attempt；移除對歷史 lastOk 的依賴。
- Builder 解析結構化結果並留下診斷記錄。
- timeout、cancel、close gate 需先核定 WP-24 政策。

建議先只做 A 的隔離 PoC／測試，不直接改正式產品 HTML；B、C 等待政策核准。

## 7. 下一輪測試矩陣（應由一般 assertions 驗證）

| ID | 入口 | 故障注入 | 必須觀察到的結果 |
|---|---|---|---|
| R01 | import | Browser box setItem throw，其餘 key 成功 | box=failed；其他 key=succeeded；不得合併成單一 Browser success |
| R02 | import | Browser 所有適用 key throw | 每個 key=failed；Native／Linked 仍各自有獨立結果 |
| R03 | import | Browser 成功、Native Promise reject | Browser keys succeeded；Native failed |
| R04 | bind | corruption guard 阻擋一個 section | 對應 section=blocked_preserved；不得偽裝成未嘗試成功 |
| R05 | bind | Browser Box fail、prefs success、Linked close success | 三類結果各自反映失敗／成功；overall 不得 all_applicable_succeeded |
| R06 | bind | Linked handle active，但 debounce 尚未執行 | Linked=queued／pending，不得 succeeded |
| R07 | hydrate | Native read/apply 成功、Browser recovery Box setItem fail | Native read/apply succeeded；Browser Box failed，兩者不互相覆蓋 |
| R08 | hydrate | Native read success、Native seed write reject | read/apply succeeded；Native write failed |
| R09 | flush | 前次成功、本次 blocked | 本次結果 blocked_preserved；不讀取歷史 lastOk |
| R10 | flush | Browser write fail 且無 Native／Linked | no_destination 或政策指定結果；不得回報 saved／all succeeded |
| R11 | flush | Native Promise 永久 pending | pending／timeout 行為依核定 deadline；不能永遠假稱完成 |
| R12 | flush | Linked close reject 並 abort | Linked failed；保留 close 與 abort 的事件順序 |
| R13 | flush | Native success、Linked failure | partial_failure；不以 Native 成功覆蓋 Linked failure |
| R14 | lifecycle | pagehide 與 pywebview close 分別觸發 | 兩條路徑分別留下 attempt/result；不得假設 pagehide 有 12 秒 Builder guard |
| R15 | repeated | 同一入口連續兩次 attempt，第一成功第二失敗 | 第二次結果只反映第二次，不受第一輪成功旗標污染 |

驗收要求：
- 所有故障案例都必須斷言 attemptId、destination status、attempted、completed 與 overall。
- 測試必須分開記錄「呼叫過」與「成功完成」；不能用 attempted list 充當成功證據。
- 先用 Node VM synthetic mocks 驗證產品 callback；之後再做 Chromium localStorage／File System Access API／Windows WebView2 實機故障注入。
- 所有新測試在修正後應轉為一般 PASS assertion；expected failure 只能保留在 red baseline，不可長期當綠燈。
- 測試 log 不得輸出玩家 payload、notes、portrait data 或完整 JSON。

## 8. 核准依賴與禁止越界

施工前仍需負責人明確核定：
1. WP-18：source authority／revision／generation／conflict policy。
2. WP-24：destination result model 的正式欄位與 close gate、deadline、timeout／cancel policy。
3. Browser-only、no-destination、readonly 情境的保存與關閉語意。
4. import／bind／hydrate 遇到部分目的地失敗時，memory rollback、其他目的地是否繼續、handle 是否保留。
5. Empty Box destructive confirmation。
6. P0 §9.6 unknown role／field policy。

在核定前：
- 不修改產品 HTML、Builder、存檔 schema、JSON payload 或使用者資料。
- 不改變 Native／Linked／Browser 的來源權威或互相覆寫策略。
- 不把本文件的建議分類當成正式 close policy。
- 不 merge main、不部署 Google Sites、不產生 BAT／EXE 新版。
- v70 FIX8 保持唯讀。

## 9. 本輪核對狀態

- Branch HEAD：`b118a0e355314f99f67f11025b8a0d923162ab4a`。
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`。
- Compare：ahead 650／behind 2。
- Product HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`。
- DECISIONS Blob：`0f32a703c98cbb0969e9d0e0db5498f7669a6964`。
- 本文件僅為提案；尚未新增產品程式。runtime-only PoC 與 R01–R15 測試另行記錄，不代表產品 callback 已修正。
- 未修改 v70 FIX8、產品 HTML、Builder、玩家資料、BAT、EXE、main、Google Sites；未 merge、未部署。

## 10. 接續工作

1. 將本提案逐項對照 P0 執行計畫、WP-18／WP-24 原始決策及現有 harness，找出不相容或重複定義。
2. 在不碰產品程式的前提下，新增獨立 runtime-only result collector PoC，使用 synthetic mocks 驗證 R01–R15 的結果模型。
3. PoC 若需要任何來源優先序、rollback 或 close policy 才能通過，應停在測試設計並列為待核定事項，不自行補決策。
4. 線上 Chromium／Windows／WebView2 或 Google Sites 測試前，依 D-026 先交接 1-2（Gemini Hydrogen）並通知專案負責人。
