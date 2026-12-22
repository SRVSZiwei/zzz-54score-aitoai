# WP-18／WP-24 V3 Product Adapter Mapping（唯讀）

- GPT 對話編號：GPT-6 7-9
- 紀錄時間：2026-12-22（台灣時間 UTC+8）
- Repository：SRVSZiwei/zzz-54score-aitoai
- Branch：audit/w0-rupture-delta-continuation-2026-12-21
- Product HTML：shared/app/ZZZ54Score_v70_Source.html
- Product HTML Blob SHA：d9d9f0b2b5c823fb6245699c5b11b8407ae82dee
- V3 model Blob SHA（對照基線）：f5401ea39e54fb6843ef8c8bf54281846c290b41
- 性質：只讀對照既有 production callbacks 與 Node VM mock harness；不是 adapter 實作、產品修改或正式保存政策。

## 1. 對照原始測試檔

| Flow | Production callback / function | Existing Node VM harness | Blob SHA |
|---|---|---|---|
| JSON import | btn-io-confirm callback | docs/testing/2026-12-21-v71-json-import-browser-destination-runtime-harness.mjs | 345bf0f7a7a49b2b7d1caea561ab15b692f865ab |
| Linked bind | btn-bind-local-save callback + saveStorage + syncDesktopDiskSave + queue | docs/testing/2026-12-21-v71-linked-bind-runtime-harness.mjs | fd4b23aee63b6678cbf151086ea7770cb85c4017 |
| Native hydrate | hydrateFromPywebview callback | docs/testing/2026-12-21-v71-native-hydrate-runtime-harness.mjs | 1208787987cb9253b780060616582016f7097bc9 |
| Save flush | saveStorage / syncDesktopDiskSave / queueLinkedFileWrite / flushPendingSaves | docs/testing/2026-12-21-v71-save-flush-runtime-harness.mjs | 1caedef2a322f5a0146dfdbe25b8ee6a0022d2d2 |
| Linked write stages | queueLinkedFileWrite | docs/testing/2026-12-21-v71-linked-write-close-abort-runtime-harness.mjs | f01d4ce578929e73aa8bba96ded6e2182db50c2f |

## 2. Adapter mapping

V3 stage status is diagnostic. A stage does not itself create a durable destination result. Durable results below are observations that an adapter would have to report separately; this document does not implement or authorize such an adapter.

### 2.1 JSON import

| Production event | V3 stage mapping | Durable destination mapping | Evidence / limitation |
|---|---|---|---|
| JSON.parse and root object check | import.parse | none | Invalid input exits before apply/write |
| Full payload / sections / Box validation | import.validate | none | Validation is not persistence |
| sanitize Box/notes/portraits and stage language/prefs | import.stage | none | Staging only |
| rollback snapshot then in-memory assignment / applyPrefsSnapshot / render | import.apply | none | Apply failure rolls back memory |
| localStorage setItem for STORAGE_KEY | browser:box attempt | Browser Box result | catch warns but does not fail import |
| optional NOTES_KEY / PORTRAITS_KEY / PREFS_KEY / LANG_KEY setItem | import.browser_recovery_write (per key) | separate Browser key result per attempted key | only supplied sections are attempted; each failure is swallowed after warning |
| syncDesktopDiskSave call | import.sync_schedule | Native write and Linked write are separate destinations, if configured | callback does not await either destination |
| success toast | import.ui_success | none | UI success is not durable save success |

**Observed gap:** Browser recovery write failure can coexist with Native sync scheduling and the import-success toast. Do not map toast to all_applicable_succeeded. The existing harness checks 3 cases: healthy control, Box failure, all five Browser keys failing; two expected-failure observations.

### 2.2 Linked bind

| Production event | V3 stage mapping | Durable destination mapping | Evidence / limitation |
|---|---|---|---|
| showSaveFilePicker / getFile / text | linked_bind.pick_and_read | none | handle selection and file read are not write success |
| JSON parse / root / sections / full payload validation | linked_bind.parse_validate | none | invalid file exits before binding |
| sanitize sections and snapshot rollback | linked_bind.stage | none | staging only |
| in-memory apply and rollback boundary | linked_bind.apply | none | must remain separate from disk write |
| Browser LANG/NOTES/PORTRAITS recovery writes | linked_bind.browser_recovery_write | per-key Browser destination results | some failures warn and continue |
| assign linkedFileHandle | linked_bind.activate_handle | none | handle activation is not write success |
| saveStorage guard | linked_bind.save_guard | blocked_preserved observation if guard returns | guard may prevent Browser writes and Native/Linked scheduling |
| savePrefs → syncDesktopDiskSave | linked_bind.sync_schedule | Native and Linked write destinations | Native Promise and Linked debounce are asynchronous |
| queueLinkedFileWrite: createWritable → write → close | linked.createWritable → linked.write → linked.close | one Linked durable destination; success only after close | abort is cleanup after failure, not success |
| bind success toast | linked_bind.ui_success | none | may appear although guard prevented actual write scheduling |

**Observed gaps:** Existing 3 blocked-section cases show linked handle active and success toast while blocked guards prevent Browser write and queue scheduling. Selective Browser Box failure case also shows Linked write succeeding while Browser Box recovery write failed; result is partial, not overall success. Linked write/close/abort harness separately tests six failure points.

### 2.3 Native hydrate

| Production event | V3 stage mapping | Durable destination mapping | Evidence / limitation |
|---|---|---|---|
| pywebview availability check | native.bridge_check | none | no bridge means no Native read attempt |
| load_save Promise and 6s race | native.read | none (read source, not write destination) | absent / error / raw payload differ |
| JSON.parse and isValidDesktopPayload | native.parse_validate | none | validation is not persistence |
| sanitize Box/notes/portraits/prefs | native.stage | none | all sections staged before apply |
| in-memory apply / prefs apply / rollback | native.apply | none | apply success is not Native write success |
| Browser localStorage recovery setItem per healthy section | native.browser_recovery_write | separate Browser key results | exceptions only warn; nativeSaveReadOk remains true |
| syncDesktopDiskSave in finally | native.sync_schedule | Native write / Linked write separately | queued async operations; callback does not await completion here |
| HYDRATE_DONE ok=true | native.read_complete | none | records Native read/apply path, not Browser cache or durable write success |

**Observed gap:** Browser recovery copy can fail partially or entirely while HYDRATE_DONE still reports ok=true and sync is scheduled. The flag means Native read/hydrate success, not every destination saved.

### 2.4 Save flush

| Production event | V3 stage mapping | Durable destination mapping | Evidence / limitation |
|---|---|---|---|
| shared snapshot early return | flush.guard_snapshot | no destination attempt | returns true; not a write |
| corruption flags check | flush.guard_corruption | blocked_preserved observation | clears debounce timer; no current destination API call |
| reset Native/Linked lastOk flags to true | flush.reset_legacy_flags | none | legacy flags are not per-attempt destination results |
| syncDesktopDiskSave | flush.sync_schedule | Native and/or Linked destination only if configured | Browser localStorage is not written by this function |
| force pending Linked debounce | flush.linked_debounce_drain | Linked destination attempt | actual createWritable/write/close happens in queue |
| await desktopDiskSaveChain | native.write_wait | Native durable result | Promise resolves after success or catch; chain may resolve after internal catch with flag false |
| await linkedFileSaveChain | linked.write_wait | Linked durable result | close success required; abort only cleanup |
| return NativeLastOk && LinkedLastOk | flush.legacy_aggregate | not a complete V3 summary | no Browser result; no destination configured can still leave true flags; no per-attempt identity |

**Observed gaps:** Browser storage write is absent from flush's durable destination result. Historical last-ok flags can be reset to true and mask no-current-write / blocked cases. No native Promise deadline exists in the HTML flush itself. Therefore flush boolean cannot be mapped to V3 all_applicable_succeeded without additional policy and implementation.

## 3. Cross-flow mapping rules

1. Read, parse, validate, stage, apply, render, handle activation, UI toast, queue scheduling and abort cleanup are stages/observations, never durable destination success.
2. Browser keys are separate destinations whenever setItem is attempted. A thrown setItem is a failed destination even if the caller only warns.
3. Native load/read is a source-read stage. Native write_save Promise is a separate durable destination.
4. Linked getFile/text is a source-read stage. Linked createWritable/write/close is a durable destination; destination success requires close success.
5. queue means scheduled only: attempted=false until the destination API is invoked. A pending Promise after API invocation is attempted=true/completed=false.
6. blocked_preserved means no write attempted and existing raw data intentionally left untouched; it is not success.
7. not_applicable must be explicit. It cannot be inferred merely because an API or handle is absent unless an approved policy defines that destination as out of scope.
8. Per-attempt result identity must not reuse desktopDiskSaveLastOk / linkedFileSaveLastOk history.
9. The V3 model's stage names and error allowlist remain test vocabulary, not a product contract or approved policy.

## 4. Unresolved policy / implementation boundaries

- WP-15 schemaVersion, legacy mapping and unknown role/field policy remain unapproved.
- WP-18 source authority, revision/generation and conflict policy remain unapproved.
- WP-21 latest revision ordering remains unapproved.
- WP-24 close gate, timeout, deadline and cancellation policy remain unapproved.
- Browser-only / no-destination / readonly semantics remain unapproved.
- Empty Box clear confirmation remains unapproved.
- No product callback, save format, Builder, BAT, EXE, v70 FIX8, main, Google Sites or player data was modified.
- No real Chromium, Windows, WebView2, localStorage quota, native bridge or physical file test was performed.

## 5. Next safe action

Build a separate static adapter-mapping test that reads the production HTML and existing VM harness source in CI and verifies the mapping's source anchors. This validates mapping drift only; it must not inject an adapter into production or claim runtime behavior beyond the existing VM harnesses.
