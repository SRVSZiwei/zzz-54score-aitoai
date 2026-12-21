# v71 AUD-01／AUD-02 深層靜態稽核補充｜GPT-6 7-3

- GPT 對話編號：GPT-6 7-3
- 紀錄時間：2026-12-21 18:18 起（台灣時間 UTC+8）
- 性質：Repository 實際程式碼靜態稽核補充；不是產品修正，也不是實機驗收。
- 工作分支：`audit/w0-rupture-delta-continuation-2026-12-21`

## 1. 本輪實際核對基線

- main HEAD（開始核對）：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- audit HEAD（開始核對）：`abc172ca01f33d31ec85e98420f3ebfe61cd0996`
- 開始時 compare：diverged；ahead 518、behind 2；merge base `cbe7fb3cc7103749773ecb3d8c2656efff41a042`。
- 唯一產品 HTML：`shared/app/ZZZ54Score_v70_Source.html` Blob `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。
- Builder：`desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py` Blob `a54a223f6728a0a89d06b3b97fec646f521b13e6`。
- DECISIONS：`docs/DECISIONS.md` Blob `0f32a703c98cbb0969e9d0e0db5498f7669a6964`。
- P0 執行計畫 Blob `512c14ac30b269d8c9a7275bf04455189a0c54eb`。
- 以上產品及決策檔案本輪僅讀取，未修改。

## 2. AUD-01｜跨端 schema parity 的具體落差

### 2.1 HTML 端現況（實際函式）
HTML 有較完整的角色與欄位 runtime 驗證：
- `isValidBoxData()`：要求 agent ID 存在於 `AGENTS`；record 只允許 owned/pct/m/w，並檢查型別及範圍。
- `isValidNotesData()`／`isValidPortraitsData()`：要求每個 key 存在於 `AGENTS`，並檢查值型別／容量。
- `isValidPrefsData()`：檢查 agent、variantIdx 範圍、teamSlots、w0ByVariant。
- `isValidW0ByVariant()`：拆解 agent::variant，查找真實 variant，並以該 variant 的 fields 建立 custom delta allowlist。
- `isValidDesktopPayload()` 將上述檢查組合成完整 payload gate。

注意：`sanitizeBoxData()`、`sanitizeNotesData()`、`sanitizePortraitsData()` 本身採過濾方式建立新物件；未知項目可能被略過。是否可將此行為改為整份拒絕或隔離，仍屬待核定資料政策，不能把 sanitizer 的過濾行為誤當作已完成的保留政策。

### 2.2 Python Builder 現況（實際函式）
Builder 的 `_is_valid_player_save_dict()` 目前只有結構與型別驗證，沒有注入 HTML 的 AGENTS／variant／field registry：
- box／notes／portraits：key 只要求是字串，未查驗角色 ID。
- prefs.agent：只要求字串，未知角色字串仍可通過。
- prefs.variantIdx：要求非負整數及 agent 欄位存在，但沒有確認 agent 真實存在，也沒有檢查 variant 上限。
- teamSlots：slot.id 只要求字串，沒有比對 AGENTS。
- w0ByVariant：只檢查 context 字串含一組 `::`、entry 結構與基本型別；沒有確認角色／variant 真實存在。
- custom.deltas：檢查 key 為字串、value 有限且幅度受限，但沒有比對該 variant 的合法 field keys。

因此，Python writer 可接受 HTML runtime 無法完整識別的資料。notes／portraits 尤其要注意：HTML 完整 payload gate 會拒絕未知 agent key，但相應 sanitizer 是過濾未知 key；不能把「Python 可寫入」或「HTML sanitizer 可載入部分內容」視為跨端資料安全。

### 2.3 測試 fixture 的重要相依
既有 Python production suite 使用 `synthetic` agent 作為正向 fixture。若未來加入真實 registry 驗證，這些 fixture 會因非真實角色而失效。修正測試必須從本次選用 HTML 的真實 AGENTS／variant／field registry 取得正向案例；未知 synthetic ID 只能用於負向拒絕案例。不得在 Python 測試中另手抄一份「看起來合法」的角色表。

## 3. AUD-02｜flush／close 進一步發現

### 3.1 blocked flush 會沿用歷史成功狀態
HTML 的 `desktopDiskSaveLastOk` 與 `linkedFileSaveLastOk` 初始皆為 true。blocked 分支只清除 timer，沒有把本次 attempt 標成 blocked 或 false；等待既有 chain 後仍讀取兩個歷史旗標。這與前輪三項 AUD-02 probe 相符。

### 3.2 沒有可確認的 native／linked 寫入目的地時，缺少明確狀態
`syncDesktopDiskSave()` 只有在 native API 存在時才加入 native write chain；只有 linkedFileHandle 存在時才排入 linked write。兩者都不存在時，不會建立明確的 `no_destination` 結果。因旗標初始值為 true，flush 可能回傳 true。
- 這是程式控制流的靜態風險。
- localStorage 是否足以作為 browser-only 的持久化目的地、何種情境可關閉，屬政策決定；本報告不自行替負責人定義。

### 3.3 localStorage 寫入失敗未納入 flush result
`saveStorage()`、`savePrefs()`、`saveNotes()`、`savePortraits()` 的 localStorage 寫入失敗目前呼叫提示函式，但沒有把結果寫入本次 flush attempt 狀態。flush 最後只回傳 native／linked 兩個旗標的 AND 值。因此 browser-only 情境無法由 flush 結果證明本次 localStorage 寫入成功。
- 這是程式路徑靜態發現，尚未以瀏覽器 quota／SecurityError 故障注入驗證。

### 3.4 Builder close 僅接收 boolean
`flush_window_saves_before_close()` 透過 pywebview callback 將值壓成 `result["ok"] = value is True`；timeout、bridge exception、flush false 都只回傳 False。這能保守阻止關閉，但丟失 blocked／partial／no destination／readonly 等原因，無法提供可追溯的目的地狀態。
- 現有 close helper 收到 false 時會取消關閉；既有 24 項 Python suite 已有相關測試。
- 尚未證明所有真實 Windows／WebView2 lifecycle 時序都正確。

### 3.5 pagehide 不是可靠的關閉握手
HTML 另有 `pagehide` listener 呼叫 async flush，但事件處理沒有 await 或持久化完成確認。這不能取代桌面 pywebview close callback，也不能當成一般瀏覽器關閉前保證完成寫入的證據。此項列為補充風險，不擅自改變網站／瀏覽器關閉政策。

## 4. 7-3 擴充的 regression probes

已在既有 AUD-01／AUD-02 regression probe 檔新增兩個 expected-failure 靜態探針：
1. 沒有任何 native／linked 持久化目的地時，不得回報保存成功。
2. browser localStorage 寫入失敗必須納入 flush 結果。

測試檔：`docs/testing/2026-12-21-v71-7-2-AUD01-AUD02-regression-probes.py`
- 修改前 Blob：`299edd49a13cd3eecb4aba3c5a3a4496322d983d`
- 修改後 Blob：`14a464a3cb23df61fdc2804b69e291cb888a4953`
- 修改只增加測試，不修改產品程式。
- 這兩項需由後續 GitHub Actions run 的原始輸出確認是否如預期重現；在 run 完成前不得稱測試已通過。

## 5. 仍然有效的正式決策限制

- P0 執行計畫 §9.6：未知角色 ID／未知欄位處理屬負責人核定事項；核定前 WP-15 schema 未完成，不應開始改變存檔格式的產品修改。
- WP-24 依賴 WP-18／WP-21 revision 與結果模型。
- WP-18 來源權威與衝突政策未核定前，不得自動合併或互相覆寫 native／linked／localStorage。
- D-026：若進行 Google Sites 線上網站檢驗，先交接 1-2（Gemini Hydrogen）並通知專案負責人。
- v70 FIX8 唯讀；v71 唯一產品主程式仍是 `shared/app/ZZZ54Score_v70_Source.html`。

## 6. 本輪結論與施工建議（提案，非正式決策）

1. AUD-01 先處理 registry single-source 與測試正向 fixture 來源；不應先只補 Python 硬編碼角色清單。
2. AUD-01 實作前，先核定未知角色／variant／field 的整份拒絕或隔離保留政策；拒絕路徑須證明目的檔 bytes／SHA-256 不變。
3. AUD-02 先定義每次 flush attempt 的 structured result 與目的地清單，再決定 browser-only／no_destination／readonly close policy。
4. 先前成功旗標只可作診斷資訊，不得當成本次 flush 結果。
5. 將 localStorage 寫入結果納入 browser storage 狀態；native、linked、browser storage 分開回報 revision／結果／錯誤。
6. pagehide best-effort flush 與 desktop close handshake 分開驗收。
7. 靜態測試後再安排 browser quota／SecurityError、linked permission／write／close 失敗、native false／exception／timeout，以及 Windows／WebView2 實機測試。

**狀態：本輪完成深層靜態發現及測試探針擴充；未修改產品 HTML／Builder、存檔格式、玩家資料、BAT／EXE 或 Google Sites。AUD-01／AUD-02 產品缺陷仍未修正。**


## 7. 7-3 擴充探針實際執行結果

- GitHub Actions run：[#50779050676](https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50779050676)
- Checkout／head SHA：`9fd14a55a34e9069631dc0ce226252baba63fae7`
- Artifact ID：`17427874050`
- Artifact ZIP SHA-256：`d51596f9a73f48f00c5ad2ac0ea28b9f123cf35fa275ba7005117d91e83d5d24`
- Runner：GitHub-hosted Ubuntu；Python 3.12.16；Node 22。
- AUD probes：16 tests；13 expected failures；3 controls passed；exit 0。新增的 no-destination 與 browser-storage-result 兩項均以 expected failure 重現。
- Python production save guard：24 tests PASS；exit 0。
- Node HTML save guard：2 inline scripts parse、9 team-slot fixtures、4 C1 variant pairs、8 same-variant keep callsites PASS；exit 0。
- Workflow conclusion：success。這只表示測試命令成功執行；13 個 expected failures 仍是產品缺陷，不可稱為修正完成。
- 本次只有測試探針檔案修改，沒有產品 HTML／Builder 修改。


## 8. 7-3 延伸核對：WP-17／WP-19／WP-20 現況校正

本節重新讀取同一基線的 HTML／Builder 實際程式後補入。注意：P0 執行計畫中的部分「現況路徑」已落後於目前產品程式碼，不能直接照抄為現況。

### 8.1 WP-19 Native load status：已存在部分保護，P0 舊矩陣需校正

**Python \`ApiController.load_save()\` 現況：**
- 檔案存在時讀取 UTF-8 文字並回傳；即使內容為空字串，也會回傳空字串。
- 檔案不存在時回傳 \`None\`。
- 讀取例外會記錄 \`PY_LOAD_SAVE_ERR\` 並 raise \`RuntimeError\`，不再把讀取錯誤回傳成空字串。
- 因此 P0 §10.1 中「讀取權限／I/O 例外 → 空字串」的舊描述，對目前這個 Builder Blob 已不正確。

**HTML \`hydrateFromPywebview()\` 現況：**
- 以 6 秒 Promise.race timeout 保護 native read。
- 僅 \`null／undefined\` 代表 native 檔案不存在，進入 first-run 分支。
- 空字串會進入 JSON.parse 並失敗；malformed JSON、schema invalid、timeout、bridge reject 都進入 catch，將 \`nativeSaveReadOk=false\`。
- finally 只有 \`nativeSaveReadOk\` 為 true 才呼叫 \`syncDesktopDiskSave()\`；讀取失敗不會由該 finally 初始化／覆寫 native。
- hydrate 先 staging 完整 Box／notes／portraits／prefs，之後才套用；若套用失敗且已建立 rollback snapshot，會回復記憶體狀態。
- Browser cache 各區塊只有在相應 corruption flag 為 false 時才 setItem；損壞區塊不會被該 hydrate 路徑覆寫。

**仍未完成的 WP-19 項目：**
- API 仍以 \`string／None／exception\` 三種形式表達，而非正式核定的 structured envelope；可區分基本缺檔／讀取失敗，但沒有明確 errorCode、exists、corrupt、incompatible 狀態物件。
- \`load_save()\` 在 JSON parse／schema 驗證之前即回傳文字；有效性由 HTML 再判斷，API 自身沒有回傳完整驗證狀態。
- Native 有效資料與 Browser 有效但不同資料時的來源優先／衝突處理，仍受 WP-18 未核定政策限制。
- 6 秒 timeout 後底層 pywebview read promise 可能仍在執行；目前 Promise.race 讓 hydrate 進入失敗保護，但尚未實機驗證遲到 bridge callback、視窗關閉與後續狀態的完整時序。
- 因此 WP-19 不是「完全未實作」；應標為「基本 absent/error 分流與失敗不寫入已有程式保護；structured status contract、遲到 callback／實機時序仍待驗收」。

### 8.2 WP-17 localStorage corruption isolation：已擋一般覆寫，但 raw recovery snapshot 未保留

**現況（靜態確認）：**
- 四個 key（Box／prefs／notes／portraits）分別呼叫 \`localStorage.getItem()\`，若 key 不存在（回傳 null）則沿用空物件預設值。
- 有值時 parse 並執行各自 validator；parse 失敗或型別／schema 不符會設定對應 \`*StorageReadBlocked\`。
- getItem 本身拋例外也會進入 catch 並設定 blocked flag。
- \`saveStorage()\`、\`savePrefs()\`、\`saveNotes()\`、\`savePortraits()\` 及 \`syncDesktopDiskSave()\` 有相應 read-blocked guard；完整 payload 不會在來源被標記損壞時照常自動寫入。
- Native hydrate 會記錄各 browser corruption flag，只更新未損壞的 browser cache key；被標記損壞的 key 不由該路徑 setItem。

**已確認缺口：**
- \`rawNotes\`、\`rawPortraits\`、\`rawBoxSave\`、\`rawPrefs\` 只在各自初始化 try block 內是區域常數；未集中保留到 recovery state，沒有可供匯出／比對的 raw snapshot、原始長度／hash 或 parse error metadata。
- Box parse catch 會將記憶體 \`userBox\` 設為空物件；雖然 blocked flag 會擋自動保存，但 UI／復原流程不能直接從專用 recovery state 取得原始字串。
- 現有保護是「一般自動寫入閘」；尚未證明所有手動匯入、linked bind、原生 hydrate、其他未盤點寫入點都遵守同一逐 key 狀態機。
- getItem SecurityError 與 JSON malformed 最終都只成為 blocked boolean，原因無法區分；也未保存 raw 與錯誤類型。
- 因此 WP-17 應標為「基礎 blocked guard 已實作；raw recovery snapshot／錯誤分類／全寫入點一致性／故障注入未完成」，不可說成完全沒有隔離。

### 8.3 WP-20 linked JSON bind：P0 舊現況敘述亦已過期

**目前程式已具備的保護：**
- 先選擇 handle，再讀取 file/text 及 JSON.parse；尚未將 handle 指派給 \`linkedFileHandle\`。
- 非空 JSON 會檢查 root、notes／portraits／prefs section；若為 full payload，呼叫 \`isValidDesktopPayload()\`；若為 Box-only，檢查 agent keys 與 \`isValidBoxData()\`。
- 先 staging／套用，若 restore/apply 失敗會 rollback；完成後才將 \`linkedFileHandle = handle\`。
- 空白檔案不是默認有效備份；必須先取得明確 confirm，確認後才會啟用該 handle 並寫入目前資料。
- 讀取／parse／schema／apply 失敗會顯示「原有存檔未更動」提示並 return，不會把該 handle 設為寫入目的地。

**仍需驗收：**
- 既有 Browser corruption flags、各區塊缺席的 Box-only／full payload、localStorage setItem 失敗與 linked handle 啟用時序的交互組合。
- 讀取合法 linked JSON 後，Browser cache setItem 若失敗只提示；目前沒有把該目的地結果納入 flush structured result。
- linked bind 的「已讀取並綁定」提示不等於 Browser／native／linked 每個目的地都保存成功。
- File System Access API permission、createWritable／write／close／abort 失敗、使用者撤銷權限及 Windows／Chromium WebView 行為尚未實機測試。

### 8.4 修正 P0 現況矩陣的處理原則

- P0 執行計畫仍是正式風險／驗收規格來源；但其中 §10.1、§11.1、WP-20 現況文字需視為較早時間點的稽核快照。
- 7-3 本次按當前 HTML／Builder Blob SHA 重新核對後，將「已實作保護」與「未完成驗收」拆開記錄；沒有直接改寫原 P0 計畫，以免覆蓋歷史規格或未經核准更動正式文件。
- 後續應另提 P0 現況校正版，保留原始基線與差異，不將舊文字直接當成現行程式證據。

## 9. 7-3 延伸回歸探針

已擴充 \`docs/testing/2026-12-21-v71-7-2-AUD01-AUD02-regression-probes.py\`，新增：
- Native load missing／read error 分流靜態控制。
- hydrate read failure 不觸發 native sync 的靜態控制。
- linked file 在 schema validation 前不啟用 handle 的靜態控制。
- 空白 linked file 必須明確確認初始化的靜態控制。
- localStorage raw recovery snapshot 未保留的 expected-failure 探針。

修改後 Blob SHA：\`34526a29e793988bf4039f4f7941ea0ae04fdf58\`。
觸發 marker Blob SHA：\`d9361fb637592098a300d2675fdcc190c187424c\`。
- 變更只涉及測試工具與 trigger marker；沒有修改產品 HTML／Builder。
- GitHub Actions 新 run：\`50784346795\`；觸發 head \`511e0f1886a8d4d56648eaf40db2645c958dc4be\`；開始時狀態 queued，尚待完成及讀取原始輸出。


## 10. 延伸探針執行結果（GitHub Actions run 50784346795）

- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50784346795
- Run ID：\`50784346795\`；job ID：\`156718499234\`
- Checkout SHA：\`511e0f1886a8d4d56648eaf40db2645c958dc4be\`
- Artifact ID：\`17429832673\`
- Artifact ZIP SHA-256：\`15262dcc5372e0f5a62e101eb308665574ea2d48ccb5ec3b9f8bebf9523be0bc\`
- Runner：GitHub-hosted Ubuntu；Python 3.12.16；Node v22.24.0。
- AUD probes：21 tests；14 expected failures；其餘 7 controls passed；exit 0。
  - 原 AUD-01／AUD-02：13 expected failures。
  - 新增 WP-17 raw recovery snapshot：1 expected failure。
  - Native load absent/error 分流：PASS。
  - hydrate read failure 不 sync：PASS。
  - linked JSON schema validation 先於 handle activation：PASS。
  - blank linked file 要明確確認：PASS。
- Python production save guard：24 tests PASS；exit 0。
- Node HTML save guard：2 inline scripts parse、9 team-slot fixtures、4 C1 variant pairs、8 same-variant keep callsites PASS；exit 0。
- Workflow conclusion：success。Expected failures 仍是待修缺口；控制測試 PASS 只證明目前靜態契約符合探針，不代表 Windows／WebView2／瀏覽器實機通過。
- Runner log 有 ENTRY_TEMPLATE 的兩個 Python invalid-escape SyntaxWarning（\`\\Z\`、\`\\_\`）；未造成測試失敗。本輪未修改 Builder，應列入後續 Python 版本相容性檢視，避免誤判成存檔功能缺陷。


## 11. WP-16 一般 JSON 匯入現況校正：空 Box 確認仍缺失

重新讀取 \`btn-io-confirm\` handler 後，確認 P0 §12 中部分舊描述已過期，但最重要的空 Box 風險仍存在。

**目前已具備的保護：**
- JSON parse 後拒絕 null／非 object／array root。
- 若有 \`box\` 欄位，必須通過 \`isValidDesktopPayload()\`；Box-only object 會拒絕未知 agent key。
- notes／portraits／prefs 若有提供，會先分別驗證。
- 驗證後 staging，才進入套用；套用階段有 rollback snapshot。
- Box-only 匯入不會默默清除未提供的 notes／portraits／prefs；只有有提供且驗證的區塊才解除對應 blocked flag。
- 匯入後只修復實際提供的 localStorage sections；完整來源保護 flags 全部解除後才呼叫 native／linked sync。

**仍然存在的明確缺口：**
- Box-only \`{}\`：root object、無未知 key、\`isValidBoxData({})\` 為 true，\`cleaned={}\`，沒有空 Box confirm，會進入 \`userBox = cleaned\`。
- Full payload \`{\"box\":{}}\`：可通過目前完整 payload validator；同樣沒有空 Box confirm，會把目前 Box 套用成空物件。
- 匯入流程雖有使用者按下「確認匯入」按鈕，但這不等於針對「清空既有非空 Box」的二次確認；意外貼入空 object 仍可能清空 Box。
- P0 §12.2 舊列出的 \`{\"foo\":1}\`、\`{\"box\":[]}\`、notes／portraits array 現在已有更嚴格拒絕路徑，不能再把它們全部當成目前仍可觸發的缺陷。
- 因此 WP-16 狀態應標為「格式辨識、section validation、staging／rollback 已有基礎實作；empty Box destructive confirmation 缺失；多目的地結果與故障驗收仍待完成」。

**新探針：**
- 新增 Box-only empty object 缺少清空確認的 expected-failure。
- 新增 full payload empty box 缺少清空確認的 expected-failure。
- 新增未知 Box-only root 拒絕及完整 payload 先驗證再 mutation 的 controls。
- 測試工具 Blob：\`47cf1fa385dc86e025b8dac58d3b13651f7fc6b6\`。
- 觸發 marker Blob：\`0d420e6b37a1880fed66ff0ab6685d3014618d33\`。
- 新 run：\`50784538758\`；觸發 head \`d210f2886d05010bfb5c39e241f4dd833aa34b5a\`；開始時 queued，待回讀結果。



## 12. WP-16 empty Box probes 實際執行結果

- GitHub Actions run：\`50784538758\`
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50784538758
- Job ID：\`156719162544\`
- Checkout SHA：\`d210f2886d05010bfb5c39e241f4dd833aa34b5a\`
- Artifact ID：\`17430931030\`
- Artifact ZIP SHA-256：\`f6720d8d39e9d5197af1c1cb71d43f2972f32963fcc2f8def82e012417be0499\`
- Runner：GitHub-hosted Ubuntu；Python 3.12.16；Node v22.24.0。
- AUD probes：25 tests；16 expected failures；9 controls passed；exit 0。
  - 13 項 AUD-01／AUD-02 既有缺陷。
  - 1 項 WP-17 raw recovery snapshot 缺口。
  - 2 項 WP-16 empty Box 二次確認缺口（Box-only \`{}\`、full payload \`{\"box\":{}}\`）。
  - 9 項 controls 包含 native load／hydrate、linked bind、未知 root 拒絕、full payload 先驗證再套用等。
- Python production save guard：24 tests PASS；exit 0。
- Node HTML save guard：2 inline scripts parse、9 team-slot fixtures、4 C1 variant pairs、8 same-variant keep callsites PASS；exit 0。
- Workflow conclusion：success；16 expected failures 仍是待修缺口，9 controls PASS 不等於瀏覽器或 Windows 實機驗收。

