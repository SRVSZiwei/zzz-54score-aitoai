# WP-18／WP-24 V3 Evidence Matrix（唯讀）

- GPT 對話編號：GPT-6 7-10
- 紀錄時間：2026-12-22（台灣時間 UTC+8）
- 接手提醒：先回報最新記憶紀錄（最新編號、紀錄時間、備份路徑、接續來源、Repo 基線）。
- Repository：SRVSZiwei/zzz-54score-aitoai
- Branch：audit/w0-rupture-delta-continuation-2026-12-21
- Branch baseline：49eec3e383e0fa332aac217dafc5a73b5e8e9328
- main baseline：8f1a43d76c5a8be6b35e49719de00e7ff359b645
- Product HTML：shared/app/ZZZ54Score_v70_Source.html
- Product HTML Blob SHA：d9d9f0b2b5c823fb6245699c5b11b8407ae82dee
- 性質：唯讀證據對照；沒有產品 adapter，也沒有變更保存政策。

## 1. 結論先行

本矩陣把既有 5 組 Node VM runtime harness 與 V2／V3 純模型測試分開。既有 runtime harness 總計 **24 個 synthetic cases**：JSON import 3、Linked bind 4、Native hydrate 2、save flush 9、Linked write/close/abort 6。這些測試執行了產品 HTML 中擷取出的 callback／function，但 Browser storage、Native bridge、File System Access API 都是 mock；不是 Chromium、Windows、WebView2 或實體磁碟驗收。

V3 harness 的 20 個測試驗證 result model 本身；它沒有呼叫上述產品 callback。V2 的 R01–R15／G01–G08 也屬獨立的 model-only tests，不能當成 runtime harness 的實際 destination observations。

## 2. 來源與固定 Blob

| Source | Blob SHA | 測試角色 |
|---|---|---|
| JSON import runtime harness | 345bf0f7a7a49b2b7d1caea561ab15b692f865ab | 產品 import callback + synthetic localStorage |
| Linked bind runtime harness | fd4b23aee63b6678cbf151086ea7770cb85c4017 | 產品 bind callback／save guards + mocked picker/File System Access |
| Native hydrate runtime harness | 1208787987cb9253b780060616582016f7097bc9 | 產品 hydrate callback + mocked pywebview/localStorage |
| Save flush runtime harness | 1caedef2a322f5a0146dfdbe25b8ee6a0022d2d2 | 產品 save/flush functions + synthetic storage/Native/Linked promises |
| Linked write/close/abort runtime harness | f01d4ce578929e73aa8bba96ded6e2182db50c2f | 產品 queueLinkedFileWrite + mocked writable promises |
| V2 result model harness | b72f717c7ed7726044d13bbcaa6e1e58278b88db | 純資料模型測試，非產品 callback |
| V3 result model harness | f5401ea39e54fb6843ef8c8bf54281846c290b41 | 純資料模型測試，非產品 callback |
| Product adapter mapping | 569cc720244eef7e4485c9d504e54358fcc1c417 | 既有靜態對照基準 |

## 3. Runtime case evidence

### 3.1 JSON import — 3 cases

Source case construction: `runCase([])`, `runCase(['box'])`, `runCase(['box','notes','portraits','prefs','lang'])`.

| Case | Mock event evidence | V3 destination interpretation | Gap |
|---|---|---|---|
| healthy control | 5 Browser keys attempted/successful；Native sync attempt 1；success toast | 每個被嘗試 Browser key 可分別記 succeeded；sync call 只代表排程 | Native/Linked completion 未被 await／觀察 |
| Box-only failure | Box setItem throws；notes sibling succeeds；Native sync attempt 1；success toast | Browser Box failed；成功 sibling succeeded；Native/Linked 尚不能宣告成功 | UI success 與 durable result 分離 |
| all 5 Browser keys fail | 5 setItem attempts all fail；Native sync attempt 1；success toast | 5 個 Browser destinations failed；Native/Linked 結果未知／未觀察 | 不能把 toast 或 sync schedule 映射 all_applicable_succeeded |

Harness 明確輸出 `attempted`、`successful`、`failed`、`nativeSyncAttempts`、`successToast`。這些是實際 VM mock events；不是 V3 adapter output。

### 3.2 Linked bind — 4 cases

| Case | Mock event evidence | V3 destination interpretation | Gap |
|---|---|---|---|
| notesStorageReadBlocked | linked handle active；bind success toast；無 Browser writes；無未取消 debounce timer | Browser/Linked write guard observation應是 blocked_preserved／無排程；但 destination applicability 仍需政策 | 無 queue/API invocation |
| portraitsStorageReadBlocked | 同上 | 同上 | 同上 |
| prefsStorageReadBlocked | 同上 | 同上 | 同上 |
| selective Browser Box failure | Box recovery setItem throws；prefs sibling succeeds；Linked calls `createWritable → write → close`；linked lastOk true；bind success toast | Browser Box failed、prefs succeeded、Linked write succeeded，屬 partial outcome | 現有 callback toast 仍是 bind success；未提供統一 per-attempt result |

三個 blocked cases 是實際 callback + guard mock execution；selective failure case 是 Browser failure 與 Linked durable mock write 同時存在。Linked handle activation 本身不是保存成功。

### 3.3 Native hydrate — 2 cases

| Case | Mock event evidence | V3 destination interpretation | Gap |
|---|---|---|---|
| all 4 Browser recovery keys fail | Native load_save resolves payload；4 Browser setItem throws；HYDRATE_DONE detail 包含 ok=true；syncDesktopDiskSave 呼叫 | Native read/apply 是 stage；4 Browser destinations failed；Native/Linked write result 未知 | read success 不代表 write success |
| Box-only Browser failure | Box throws、notes sibling succeeds；HYDRATE_DONE ok=true；sync scheduled；無 DESTINATION_RESULT event | Box failed、notes succeeded；Native/Linked durable results 未觀察 | 沒有 structured destination result |

Native hydrate harness 將 `HYDRATE_DONE` 與 Browser writes 分開收集，且明確檢查沒有 structured `DESTINATION_RESULT`。

### 3.4 Save flush — 9 cases

| Case label | Mock event evidence | V3 destination interpretation | Gap |
|---|---|---|---|
| browser-only-success | Browser setItem 有寫入；flush true | Browser destination 可觀察成功；flush boolean 不等於 per-destination summary | flush 本身不執行 Browser setItem |
| browser-only-write-failure | Browser setItem throws；warning；flush true | Browser destination failed | flush true 錯誤掩蓋 Browser failure |
| blocked-after-previous-success | 本次無 writes；沿用 prior lastOk=true；flush true | 本次應記 blocked_preserved 或依適用性記錄，不得繼承前次成功 | attempt identity 缺失 |
| no-usable-destination | Browser write throws；Native/Linked absent；無 Native/Linked calls；flush true | Browser failed；無 Native/Linked durable result | no destination／readonly policy未核定 |
| native-write-false | Native write_save 回傳 false；flush false；Native lastOk false | Native failed | synthetic Promise/result only |
| native-write-reject | Native write_save Promise reject；flush false；Native lastOk false | Native failed | synthetic Promise/result only |
| native-write-pending | 35ms observation window 內 flush pending；release Promise 後 flush true | Native pending → succeeded | 35ms 是 harness observation window，不是產品 deadline |
| linked-debounce-flushed-before-close | Linked calls `createWritable → write → close`；flush true | Linked destination succeeds after close | synthetic writable only |
| linked-close-reject | Linked calls `createWritable → write → close → abort`；flush false | Linked destination failed；abort 是 cleanup stage | synthetic writable only |

5 個 expected failure observations：Browser write failure 仍 flush true、blocked current attempt 沿用舊成功、Browser-only save 與 Native/Linked 成功不可區分、無可用目的地仍 true、Native pending 沒有 HTML 內部 deadline。4 個 control／非缺陷情境：Native false、Native reject、Linked close success、Linked close reject 的明確失敗處理；最後一項是預期失敗控制而非產品成功。

### 3.5 Linked write/close/abort — 6 cases

| Failure point | Mock call sequence | Observed result | V3 mapping |
|---|---|---|---|
| none | createWritable → write → close | linkedFileSaveLastOk true；無 warning | Linked succeeded（close 成功） |
| createWritable | createWritable | lastOk false；warning；無 abort（尚無 writable） | Linked failed；createWritable stage failed |
| write | createWritable → write → abort | lastOk false；warning | Linked failed；abort cleanup |
| close | createWritable → write → close → abort | lastOk false；warning | Linked failed；close failure；abort cleanup |
| write_abort | createWritable → write → abort | lastOk false；warning；abort 本身 reject | Linked failed；abort stage 亦 failed |
| close_abort | createWritable → write → close → abort | lastOk false；warning；abort 本身 reject | Linked failed；abort stage 亦 failed |

這 6 cases 對 queueLinkedFileWrite 的 mock promise control-flow 有效；不代表實體檔案系統 close durability 已驗收。

## 4. 與 V3 model test coverage 的分界

| V3 tests | Model property | 對應 runtime evidence | 尚缺 |
|---|---|---|---|
| V3-01–03 | caller-owned identity、timestamps、duplicate destination guard | runtime harness 有 case separation，但無 V3 attempt identity integration | 產品 callback 未產生 V3 attempt |
| V3-04–05 | queued vs pending flags | Linked bind timer／Linked API calls；save flush pending Native | 無共同 adapter event feed |
| V3-06–08 | terminal immutability、error allowlist | runtime 有 fail/success outcomes | error code mapping 未整合產品例外 |
| V3-09–11 | stage transition graph／independent stage | Linked create/write/close/abort；Native read/apply | runtime stage 未寫入 V3 stage model |
| V3-12 | read/apply 不等於 durable write | Native hydrate read/apply 與 Browser failures | 有行為證據，但無整合 destination result |
| V3-13–15 | finalize gate／finishedAt validation | runtime 有 settled/pending observations | 無產品 attempt finalizer／deadline |
| V3-16–18 | no_destination／readonly／blocked／N/A semantics | no-usable-destination、guard blocked | readonly／N/A applicability 仍須正式政策 |
| V3-19 | mixed success/failure partial result | Linked bind selective failure；Native hydrate partial Browser recovery | 沒有產品端 aggregate result |
| V3-20 | finalize 不改寫 destination results | model-only | 沒有產品 adapter integration |

## 5. Evidence quality labels

- **R — runtime mock evidence**：測試執行產品 HTML 擷取 callback/function，且記錄 mock calls／結果。以上 24 cases 均屬此類。
- **S — static source evidence**：靜態字串／順序／anchor assertions；不代表 callback 執行。上一輪 MAP-01–MAP-15 共 15 tests 屬此類。
- **M — model-only evidence**：V2 R01–R15／G01–G08 與 V3-01–20；只驗證模型邏輯，不代表產品 callback。
- **P — physical/integration evidence**：真實 Chromium、Windows/WebView2、localStorage quota、Native bridge、實體檔案系統。**目前 0 cases**。

不可把 R、S、M 三類相加稱作產品實機驗收。Runtime mock tests 只證明受控 mock 情境下的產品控制流程與可觀察事件。

## 6. 尚未證明／不得推定

1. V3 model 尚未接入任何產品 callback；沒有 production adapter。
2. Browser per-key、Native、Linked durable destination result 尚未由同一 attempt identity 聚合。
3. Native read／hydrate complete 不等於 Native write completion。
4. Linked close mock resolve 不等於真實 OS durable flush。
5. Save flush 的 35ms observation window 不是產品 timeout；產品 HTML 仍無 Native Promise deadline。
6. blocked_preserved／not_applicable／readonly／no_destination 的 applicability 與 user-facing semantics 不得由 harness 自行核定。
7. WP-15 unknown role/field policy、WP-18 source authority/revision/conflict、WP-21 ordering、WP-24 close gate/deadline/cancellation 均未核定。
8. Empty Box clear confirmation 未核定；不得藉由本矩陣推導或實作。
9. 未執行真實 Chromium／Windows／WebView2／Google Sites；依 D-026，任何線上實機測試前先交接 1-2（Gemini Hydrogen）並通知專案負責人。

## 7. 本輪允許的下一步

可新增只讀 mapping／static evidence tests，或繼續盤點產品 callbacks 的可觀察邊界。若要改產品 callback、save format、result policy 或 close semantics，必須先取得正式核定；本文件不授權實作。
