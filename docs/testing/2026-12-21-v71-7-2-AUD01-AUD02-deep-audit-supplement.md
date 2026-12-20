# GPT-6 7-2｜AUD-01／AUD-02 深化稽核補充｜2026-12-21

> **GPT 對話編號：7-2**
> **建立時間：2026-12-21 03:31（台灣時間 UTC+8）**
> **性質：唯讀靜態源碼深化；不是修正或實機驗收**

## 基線
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 分支：`audit/w0-rupture-delta-continuation-2026-12-21`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- compare：diverged，ahead 491 / behind 2（本次核對）；分支 refs HEAD SHA 仍未由 compare/search API 獨立回傳，標示尚未確認。
- HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- Python AST test Blob：`e6a77b256e92927b3b41673de47a89c3667d6a7b`
- 依據：上述三個檔案本次直接從工作分支重新讀取。

## AUD-01 深化｜Builder Validator 缺少 HTML 的角色／variant registry 語意

### 直接源碼證據
HTML：
- `isValidBoxData` 對每個 key 執行 `AGENTS[agentId]` 存在性檢查。
- `isValidNotesData`、`isValidPortraitsData` 同樣要求 `AGENTS[key]` 存在。
- `isValidPrefsData` 要求 `prefs.agent` 對應已知 `AGENTS`，且 `variantIdx` 小於該角色 variants 長度。
- `isValidW0ByVariant` 會拆出 agentId／variantId，並要求 `AGENTS[agentId].variants` 中存在該 variant；custom deltas 的 key 亦須屬於該 variant 的欄位集合。
- `sanitizeTeamSlots` 要求 slot.id 對應已知 `AGENTS`。

Python Builder：
- `_is_valid_player_save_dict` 的 Box、notes、portraits 只要求 key 是字串，不檢查是否為正式角色 ID。
- `prefs.agent` 只檢查字串型別。
- `variantIdx` 只檢查有 agent 字串、整數及非負數，沒有角色存在性或 variants 上限檢查。
- `teamSlots[].id` 只檢查字串型別。
- `w0ByVariant` 只檢查 context key 有且只有一個 `::` 且兩側非空；沒有檢查角色、variant 或 delta 欄位是否屬於該 variant。

### 已有測試的盲點
既有 `2026-12-19-v71-wp15-production-save-guard-tests.py` 使用 `synthetic` 作為合成角色 key：
- 部分案例故意用非法 record 欄位驗證型別／範圍拒絕，並未測試「結構合法但角色 ID 未知」。
- migration helper 測試把 `synthetic` Box payload 當作合法來源，反而固定了 Builder 接受任意字串角色 key 的現況。
- prefs 測試檢查 `variantIdx` 缺少 agent 的情況，但沒有測試未知 agent、超出已知角色 variant 數量、未知 W0 context 及非法 variant field key。
- 因此該測試檔即使通過，也不能證明 HTML／Python schema parity。

### 判定
**缺陷確認，優先級高。** 這不是只有「角色名單尚未同步」；同一個結構正確的 payload 可以被 Python writer 接受，卻被 HTML hydrate 拒絕。若寫入端先接受，可能導致下一次啟動時整份存檔不相容。

### 不可直接採用的修正
不得在 Python Builder 內另手抄一份角色／variant 名單。應先決定同源策略，候選方向是由唯一 HTML 主程式抽取／產生唯讀 registry，或建立經核准的單一資料來源；但這是技術方案，尚非已核准決策。也不得透過自動刪除未知 key 來「修復」，避免靜默丟失玩家資料。

### 必補測試向量
1. 未知角色 key 放入 box／notes／portraits：HTML 與 Python 都拒絕。
2. prefs.agent 未知：兩端都拒絕。
3. 合法角色但 variantIdx 等於 variants.length：兩端都拒絕。
4. w0ByVariant 使用未知角色／未知 variant：兩端都拒絕。
5. W0 custom deltas 使用不屬於該 variant 的 field key：兩端都拒絕。
6. teamSlots 使用未知角色：兩端都拒絕。
7. 合法真實角色與合法 variant：兩端都接受。
8. 所有 writer 拒絕案例都驗證目的檔 bytes／SHA-256 前後一致。

## AUD-02 深化｜flush blocked path 可能把「本次未保存」回報成 true

### 直接源碼證據
HTML `flushPendingSaves()`：
- blocked 由 box／notes／portraits／prefs 任一 readBlocked flag 決定。
- 非 blocked 分支才把 `desktopDiskSaveLastOk`、`linkedFileSaveLastOk` 重設為 true，並觸發保存。
- blocked 分支只取消 linked-file timer，沒有將兩個 lastOk 改為 false，也沒有回傳 blocked 狀態。
- 函式仍等待既有兩條 Promise chain，最後回傳兩個 lastOk 的 AND。
- 因此在先前保存成功、兩條 chain 已完成、隨後進入 blocked 狀態時，歷史 true 可能使本次 flush 回傳 true，雖然本次最新 payload 根本未寫入。

Builder：
- `_on_closing()` 將 `flush_window_saves_before_close()` 的 true 當成成功，寫入 `native/linked save queues drained`，並允許關閉。
- false 才取消關閉。
- Builder 端沒有取得 `saved`、`blocked_preserved`、`partial` 等細分狀態。

### 既有測試缺口
`2026-12-19-v71-wp15-production-save-guard-tests.py` 的 close helper 測試使用 FakeWindow 直接 callback True／False，測到的是 Python 等待 callback 的控制流程，不是 HTML 真實 `flushPendingSaves` blocked branch。
既有 HTML 靜態測試曾將 blocked case 回傳 true 當成預期，因此只證明不寫入，未證明回傳狀態對「最新資料已保存」誠實。

### 額外邊界
- shared snapshot 分支目前直接回 true，語意也不是「玩家最新資料已保存」。若此結果會進入一般 close success log，必須定義其「無需保存／唯讀模式」狀態，不能與 saved 混用。
- 正確契約應拆開「是否可安全關閉」與「最新資料保存結果」；例如 `saved`、`blocked_preserved`、`no_destination`、`partial_failure`、`failed`，並由 Builder 明確決定哪些狀態允許關閉。
- 若 blocked_preserved 允許關閉，日誌必須明確寫「保護性封鎖，本次未保存」，不可記為 queues drained。

### 必補測試向量
1. 先成功保存使歷史旗標為 true，再啟用 corruption guard，呼叫 flush：不得回報 saved。
2. blocked 時 pending linked timer 必須取消，linked 原檔 SHA 不變。
3. native／linked 任一成功、另一失敗：回報 partial。
4. 無任何有效目的地：回報 no_destination，不得宣稱已保存。
5. shared snapshot：回報 readonly/no_write_required，不能冒充 saved。
6. Builder closing event 對每一種狀態採明確策略；blocked_preserved 不可寫入 queues drained。

## 執行與驗收狀態
- 已完成：重新讀取 HTML、Builder、現有 Python AST test 及前次稽核文件；確認上述兩項缺陷的實際程式路徑及既有測試盲點。
- 未執行：Python AST test、Node 測試、瀏覽器、WebView2、Windows 實機。
- 未修改：v71 HTML、Builder、BAT、EXE、v70 FIX8、玩家資料。
- 未部署：Google Sites。
- 本文件為靜態稽核補充，不代表缺陷已修正或驗收通過。

## 下一步
1. 先建立跨端 parity 測試向量與 flush 狀態矩陣。
2. 先執行既有 Python AST test、HTML Node test，建立真實執行基線。
3. 測試失敗證據確認後，才分別提出產品修正 diff；先保留可回退點，不直接發布。
