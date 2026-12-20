# GPT-6 7-2｜v71 五項以上稽核結果（靜態源碼檢查）

> # 🚨 新接手者第一優先：先回報記憶中最新的紀錄
> **對話編號：7-2**
> **稽核時間：2026-12-21 03:25:47–03:27（台灣時間 UTC+8）**
> **接續來源：** `mailbox/02-GPT-6/2026-12-21_GPT-6_7-2_v71五項稽核_開始備份.md`
> **本文件屬於靜態檢查紀錄，不是實機驗收。**

## 稽核基線
- Repo：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- main base SHA：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- compare：diverged，ahead 488 / behind 2（稽核開始時查得；本輪後續提交會再增加ahead）。
- v71 HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- DECISIONS Blob：`0f32a703c98cbb0969e9d0e0db5498f7669a6964`
- Batch Closure Register Blob：`be4203b5593788f52e2807e9789ed87677cca1f7`
- 分支 refs HEAD 完整 SHA：本輪未能獨立讀取，標記尚未確認。

## 至少六項稽核結果

### AUD-01｜HTML／Python 存檔 schema parity — 發現缺陷（高優先）
- HTML `isValidBoxData()` 對每個 agent key 檢查 `AGENTS[agentId]`，並在 `isValidW0ByVariant()` 檢查 `agent.variants` 是否存在對應 variant。
- Python `_is_valid_player_save_dict()` 的 box loop 只檢查 agent_id 是字串、record 是 dict 及欄位型別／範圍；未驗證 agent_id 是否為已知角色。prefs 的 agent／variantIdx 與 W0 variant context 亦未完整比照 HTML 做已知角色與 variant 存在性驗證。
- 風險：Native writer 可能接受 HTML hydrate 隨後拒絕的資料，造成兩端對同一份存檔的有效性認知不一致。
- 證據位置：HTML `isValidBoxData`、`isValidW0ByVariant`、`isValidPrefsData`；Python `_is_valid_player_save_dict`。
- 建議：建立跨端共用測試向量；未知角色、未知 variant、非法 W0 context 必須兩端一致拒絕，且拒絕前後目的檔 SHA 不變。

### AUD-02｜flush blocked path — 發現缺陷（高優先）
- HTML `flushPendingSaves()` 在 blocked=true 時清除 linked-file debounce timer，但沒有把 `desktopDiskSaveLastOk`／`linkedFileSaveLastOk` 設為 false 或回傳明確 blocked 狀態。
- 函式最後仍以兩個 lastOk 歷史旗標判斷回傳值；若旗標先前為 true，當前資料因 corruption guard 而未寫入，仍可能回傳 true。
- Builder `_on_closing()` 把 flush true 解讀為 native/linked queues drained，可能錯誤放行關閉。
- 風險：未保存／被保護性阻擋可能被回報成成功。
- 建議：回傳明確狀態枚舉（saved / blocked_preserved / no_destination / partial_failure / failed），不得以歷史成功旗標代表本次flush成功。

### AUD-03｜Native load missing vs read error — 靜態檢查通過（仍需測試）
- Builder `load_save()`：檔案不存在回傳 None；讀取例外記錄錯誤並 raise RuntimeError。
- 這避免把「讀取失敗」偽裝成「沒有存檔」，方向正確。
- 尚未實測 Windows 檔案鎖定、權限拒絕、損壞編碼等例外是否完整傳至 HTML hydrate。

### AUD-04｜Native writer 原子寫入與嚴格 JSON — 靜態檢查通過（仍需測試）
- Builder `write_save()` 先以 `_strict_json_loads` 拒絕 NaN/Infinity，再執行 schema validation。
- 寫入使用同目錄 tempfile、flush、fsync、os.replace，並在finally清理暫存檔。
- 尚未執行正式 Builder AST 測試，也未做中斷寫入／磁碟空間不足／replace失敗測試；不能標記存檔安全PASS。

### AUD-05｜localStorage corruption guard — 靜態檢查方向正確
- HTML `saveStorage()` 在 box／notes／portraits／prefs 任一 readBlocked 時停止整體寫入並提示恢復流程；`savePrefs()` 也檢查 prefsStorageReadBlocked。
- 這可降低解析失敗後以空資料覆蓋原資料的風險。
- 待驗證：各個獨立寫入入口（例如 saveNotes、頭像、偏好設定、匯入與綁定恢復）是否都一致尊重 guard，且成功恢復後旗標能正確復位。

### AUD-06｜完整 payload 與手動面板狀態 — 發現範圍缺口（中高優先）
- HTML `buildFullDesktopPayload()` 的 prefs 目前包含 view、agent、variantIdx、raterM/W/stage、teamSlots、desktopLocMode、字級及 w0ByVariant。
- payload 未包含一般手動面板欄位值（例如 state.values 或同等完整手動輸入狀態）。
- 若產品承諾跨工作階段保存手動面板輸入，現行完整 payload 欄位清單不足；此處先列為保存契約缺口，是否屬正式需求仍依既有決策確認，不自行擴大產品承諾。

## 結論
- 本輪實際完成六項靜態檢查，包含三項風險／缺口與三項保護機制正向檢查。
- 優先處理：AUD-01 schema parity、AUD-02 flush stale-success 回報。
- 未修改 HTML、Builder 或玩家資料；未執行測試程式；未做瀏覽器、WebView2、Windows實機測試；未部署 Google Sites；未觸碰 v70 FIX8。
- 本輪只建立稽核證據文件，不代表缺陷已修正或驗收結案。
