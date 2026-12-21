# v71 WP-18／WP-24 逐目的地結果模型 v1 缺口複核與 v2 修正紀錄

- GPT 對話編號：GPT-6 7-7
- 紀錄時間：2026-12-21 23:58（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 複核基線 Branch HEAD：`6a2b0d287faf8c4bdf4aa7d9567e1335c1221057`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：ahead 656／behind 2
- 產品 HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- DECISIONS Blob：`0f32a703c98cbb0969e9d0e0db5498f7669a6964`
- P0 execution plan Blob：`512c14ac30b269d8c9a7275bf04455189a0c54eb`
- 性質：唯讀規格複核與 runtime-only 測試模型修訂；不是產品修復授權。

## 1. 本輪結論

上一輪 result contract model v1 的 19 tests 雖然全數 PASS，但複核發現模型本身仍有兩個重要語意缺口，不能直接拿來當產品 adapter 契約：

1. **queued 被錯誤記成 attempted=true。** v1 的 `transition()` 將 queued 當成已呼叫目的地 API，與同一提案中「queued 代表已排程、目的地 API 尚未開始」及 attempted 欄位定義矛盾。
2. **Native 與 Linked 的流程階段沒有完整分層。** v1 的 R07 將 Native read/apply 合成一個 destination；R05／R12 主要用字串 events 表示 Linked createWritable/write/close/abort，無獨立 stage outcome。這無法證明讀取、解析、驗證、套用、排程、實際寫入及 close 各自的狀態。

因此，v1 的 19 PASS 只能代表當時那個簡化模型自洽，不能視為模型契約完整。這是本輪主動找出的測試模型缺陷，不是產品程式的新回歸。

本輪新增 v2 runtime-only harness，修正 queued semantics，並把流程 stage 與 durable destination 分開；新增獨立 Actions workflow，避免改寫既有 workflow 或產品程式。等待新的 Actions 結果後，才可報告 v2 測試通過與否。

## 2. 正式規格依據與依賴順序

### 2.1 P0 execution plan

來源：`docs/planning/2026-12-19-v71-p0-player-data-protection-execution-plan.md`，Blob `512c14ac30b269d8c9a7275bf04455189a0c54eb`。

- §2 明列 WP-18 的前置條件為 WP-15 schema 與 WP-19 狀態模型；完成定義要求多來源 revision／衝突可追溯，不能未核定就逐欄混合後整包回寫。
- §2 明列 WP-21 依賴 WP-18 revision/generation。
- §2 明列 WP-24 依賴 WP-18／WP-21 revision 與 result model；完成定義包含 Native／Linked 寫入等待及正常關閉 flush handshake。
- §3.3 的 read status 是 ok／not_found／error／corrupt／incompatible；只有 ok 可以套用並成為可回寫來源。這些讀取狀態不能被混入 save destination success。
- §9.6 的 schemaVersion、舊版 mapping、未知角色／欄位、teamSlots、portrait 容量、optional fields、未知未來版本及 writer 行為均需負責人核定。尤其 box／notes／portraits 的未知角色 ID／未知欄位政策未核定，WP-15 不能宣稱完成。
- §5 D 項要求 Native／Linked revision 衝突、linked debounce close flush、Native 多筆 queue 等驗收；flush timeout 必須明確提示未保存風險，不可靜默退出並宣稱成功。
- §6 明確禁止未驗證來源進入正式 linked handle／自動保存佇列；讀取失敗、未知版本、損壞及取消均不得改動原始資料。

### 2.2 DECISIONS

來源：`docs/DECISIONS.md`，Blob `0f32a703c98cbb0969e9d0e0db5498f7669a6964`。

- 未找到已核准的 WP-18 source authority／revision 仲裁政策或 WP-24 close gate／deadline／cancel policy。
- D-026 是 Google Sites 檢驗前交接 1-2（Gemini Hydrogen）的正式決策，不是 WP-18／WP-24 保存政策核准。
- 因此不得把本提案或模型的 overall status 映射成 close permission，也不得自動決定 Browser-only 是否算保存。

## 3. v1 模型缺口逐項紀錄

v1 harness：`docs/testing/2026-12-21-v71-WP18-WP24-result-contract-model-harness.mjs`，Blob `ba1b28f45ee2289229326ae19a90c1f06c8aba40`。

| ID | v1 缺口 | 為何不符合契約 | v2 處理 |
|---|---|---|---|
| G-V1-01 | queued 將 attempted 設為 true | queued 尚未呼叫 destination API；attempted 語意被污染 | queued 固定 attempted=false、completed=false |
| G-V1-02 | Native read/apply 合成 native:read_apply | 無法分辨 read、parse、validate、apply 失敗點 | 改用 stages 記錄四個獨立階段，不計入 durable destination summary |
| G-V1-03 | Linked 階段以單純字串 events 表示 | 無法對各階段記錄 status／attempted／completed／errorCode | 改為獨立 stage records；Linked destination outcome 另記 |
| G-V1-04 | stages 與 destinations 未分離 | 容易把 read/apply/abort 等非持久化步驟當作保存成功 | v2 使用獨立 stages array 與 destinations Map |
| G-V1-05 | not_applicable／blocked 的 completed 語意未明確 | terminal observation 與實際 API completion 混淆 | v2 設為 completed=true、attempted=false；不算成功 |
| G-V1-06 | startedAt 固定為 1 | 不是實際診斷時間 | v2 使用 ISO timestamp |
| G-V1-07 | overall success 可能被誤讀成關閉許可 | P0 要求 WP-18／21／24 政策與結果模型先核定 | 文件明定 overall 只作診斷，不作 close gate |

## 4. v2 模型語意

v2 harness：`docs/testing/2026-12-21-v71-WP18-WP24-result-contract-model-harness-v2.mjs`。

### 4.1 Destination result（持久化目的地結果）

- Browser：逐 key（box、notes、portraits、prefs、lang）。
- Native：只把 write attempt 放入 durable destination summary。
- Linked：只把最終 write/close 結果放入 durable destination summary。
- queued：attempted=false、completed=false。
- pending：attempted=true、completed=false。
- succeeded／failed：attempted=true、completed=true。
- blocked_preserved／not_applicable：attempted=false、completed=true；均不代表保存成功。
- unknown：attempted=true、completed=false；不可降級為 succeeded。

### 4.2 Stage trace（流程階段）

Stage 只供診斷，不進入 durable destination summary：
- Native：read、parse、validate、apply、seed/write preparation。
- Linked：handle validation、queue、createWritable、write、close、abort。
- Memory apply 亦應是獨立 stage，不等於 durable persistence。

Linked 的最終 destination success 仍須以該次 write 與 close 成功為條件；abort 是失敗後清理，不得因 abort 成功把 Linked destination 改判為成功。

### 4.3 Overall

v2 summary 仍是模型觀測分類，不是政策：
- all_applicable_succeeded
- partial_failure
- failed
- blocked_preserved
- pending
- incomplete
- unknown
- no_destination
- readonly_no_write_required（只能由上層明確傳入）

不定義 close permission、Browser-only 保存語意、部分失敗後 rollback 或自動重試。

## 5. v2 測試矩陣

v2 延續 R01–R15，另增 G01–G08：
- R01–R03：Browser per-key partial/all failure；Browser success 與 Native rejection 分離。
- R04–R06：blocked guard、Linked stage trace、queued 不算 API attempt。
- R07–R08：Native read／parse／validate／apply 分開；seed write 是另一個 durable destination。
- R09–R15：attempt isolation、Browser-only failure、Native pending、Linked close／abort、cross-destination partial failure、pagehide／desktop close identity、重複 attempt。
- G01–G08：not_applicable、readonly explicit declaration、not_attempted、非法 terminal transition、queued semantics、blocked semantics、stage 不灌入 durable success、時間戳及資料結構隔離。

本文件建立時，v2 Actions 尚待觸發／完成；測試通過與否以實際 Run 和 log 為準，不預先宣稱 PASS。

## 6. 產品程式現況仍然存在的問題（唯讀）

產品 HTML：`shared/app/ZZZ54Score_v70_Source.html`，Blob `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。

- `flushPendingSaves()` 將 Native／Linked last-ok flags 重設為 true，再呼叫同步；回傳值只依兩個歷史旗標，沒有 Browser per-key 本次結果。
- `syncDesktopDiskSave()` 遇到 corruption guard 會 return；Native 與 Linked 各自排程，沒有同一個 operation result。
- JSON import 對 localStorage setItem failure 只 warning，後續仍可能同步 Native／Linked，且顯示匯入成功。
- Native hydrate 的 Browser recovery setItem failure 只 warning；nativeSaveReadOk 仍代表 Native read／apply 路徑，沒有 Browser copy 的獨立結果。
- Linked bind 的 handle activation、Browser recovery write、Linked queue／close 與 UI success semantics 沒有統一結果模型。
- 以上仍是既有 Node VM synthetic runtime observations；不是 Chromium／Windows／WebView2／真實磁碟測試。

## 7. 不得跨越的政策邊界

1. WP-15 schemaVersion／legacy mapping／未知欄位政策未核定前，不改存檔格式。
2. WP-18 source authority／revision／generation／conflict policy 未核定前，不自動合併或互相覆寫 Native／Linked／localStorage。
3. WP-21 revision ordering 未核定前，不宣稱 linked queue 已滿足「最新 revision 最後落盤」。
4. WP-24 close gate／deadline／timeout／cancel policy 未核定前，不把 flush true 或 overall success 映射為允許關閉。
5. Empty Box 清空確認未核定前，不改變匯入／綁定清空行為。
6. P0 §9.6 未知角色 ID／未知欄位政策未核定前，不修改 schema。
7. 不修改 v70 FIX8、產品 HTML、Builder、玩家資料、BAT、EXE、main 或 Google Sites；本輪僅新增規格複核及測試模型 v2。
8. 任何 Google Sites 線上檢驗前，依 D-026 先交接 1-2（Gemini Hydrogen）並通知專案負責人。

## 8. 本輪寫入項目

- `docs/testing/2026-12-21-v71-WP18-WP24-result-contract-model-harness-v2.mjs`：v2 corrected runtime-only harness。
- `.github/workflows/v71-result-contract-model-v2.yml`：獨立 workflow，只在指定 audit branch 的相關檔案 push 或手動 dispatch 時執行。
- 本文件：v1 gap review 與 v2 語意說明。

本文件不表示 v2 已通過；待 Actions Run 完成後補上 Run ID、checkout SHA、artifact／log digest 及結果。

## 9. 核心基線與未變項

- Product HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`（未修改）。
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`（未修改）。
- DECISIONS Blob：`0f32a703c98cbb0969e9d0e0db5498f7669a6964`（未修改）。
- P0 plan Blob：`512c14ac30b269d8c9a7275bf04455189a0c54eb`（未修改）。
- v70 FIX8 唯讀，未修改。
- 未 merge、未部署；Google Sites 未變更。
