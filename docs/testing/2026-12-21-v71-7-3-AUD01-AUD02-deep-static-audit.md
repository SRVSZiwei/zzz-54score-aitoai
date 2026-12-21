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
