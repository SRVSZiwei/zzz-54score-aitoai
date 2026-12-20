# v71 WP-15 驗證器一致性與保存關閉狀態稽核｜2026-12-21

## 範圍與保護界線

- 稽核分支：`audit/w0-rupture-delta-continuation-2026-12-21`
- 核對 HEAD：`a8528e326491c10b98388df9aca09a561a0ae445`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- v71 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 本文件只記錄靜態差異與待補測試；本輪不修改產品 HTML、Builder、v70 FIX8 或玩家資料。
- 未 merge、未 rebase、未 force push、未部署 Google Sites。

## 一、WP-15：HTML 與 Python Builder 的語意驗證不一致

### 核對檔案

- HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- Python AST 測試 Blob：`e6a77b256e92927b3b41673de47a89c3667d6a7b`
- HTML 靜態測試 Blob：`e7e412337e61a0cc47bf8ecd682ff7c18a628874`

### 已確認差異

HTML 的 `isValidBoxData`、`isValidNotesData`、`isValidPortraitsData`、`isValidPrefsData` 會使用實際 `AGENTS`／variant 定義檢查角色與配置識別碼。

Python Builder 的 `_is_valid_player_save_dict` 目前只檢查：
- Box／notes／portraits 的 key 是字串；
- teamSlots 的 `id` 是字串；
- prefs 的 `agent` 是字串；
- `w0ByVariant` context key 只有 `agent::variant` 的字串格式。

Python 端沒有對照目前 HTML 的已知 agent ID、variant index 或 W0 context 是否真實存在。故可構造一份結構正確但含未知角色／variant ID 的 payload：Python Writer／migration validator 可能接受，HTML hydrate 卻會拒絕整份存檔。

### 風險判定

這不是單純欄位格式差異。若 Builder 接受並落盤，而 HTML 下次啟動拒絕整份 payload，會讓玩家遇到「寫入成功、下次讀取失敗」的跨端不相容。

不能用刪除未知欄位或自動清空未知角色資料來修正，因為那會靜默丟失資料。必須採整份拒絕、保留原始檔並明確回報，或依正式核定的版本遷移規則處理。

### 待補的正式 Builder AST 測試

1. Box 含未知 agent ID：拒絕。
2. notes 含未知 agent ID：拒絕。
3. portraits 含未知 agent ID：拒絕。
4. prefs.agent 為未知 agent ID：拒絕。
5. teamSlots 任一 slot.id 為未知 agent ID：拒絕。
6. w0ByVariant 含未知 agent 或不存在的 variant ID：拒絕。
7. 合法現行 agent／variant payload：接受。
8. 每一個拒絕案例都驗證既有目的檔 SHA-256 不變。

目前 Builder 未見可直接共用的 AGENTS registry；修正前須先決定如何讓 Builder 的角色／variant 清單與唯一 HTML 主程式保持同一來源，避免維護兩份逐漸漂移的名單。

## 二、WP-07／WP-10：flush 的「未寫入」與「已保存」語意混淆

### 靜態證據

HTML 的 `flushPendingSaves()`：
- 資料區塊被 corruption guard 封鎖時，取消 linked-file debounce timer；
- 不執行新的 native／linked 寫入；
- 仍等待既有 write chains；
- 最後回傳 `desktopDiskSaveLastOk && linkedFileSaveLastOk`。

這兩個旗標可能保留先前成功值。因此在「目前資料被封鎖、這次沒有寫入」的情況下，函式可能回傳 `true`。

Builder 的 `_on_closing` 將 `true` 記錄成 `native/linked save queues drained`，沒有區分：
- 本次最新 payload 已成功寫入；
- 因資料保護封鎖而刻意不寫；
- 沒有綁定的目的地；
- 部分目的地成功、部分未寫入。

現有 HTML 測試 `wp07-html-save-guard-static-tests.mjs` 明確斷言 blocked case 回傳 `true`，並只驗證沒有執行寫入。該測試證明「封鎖時沒有覆寫」，但沒有驗證 UI／Builder 是否正確表達「未保存」。

### 建議的狀態契約（待回歸測試確認）

應分開表示「關閉是否安全放行」與「最新資料是否已保存」，至少區分：
- `saved`：所有已啟用目的地的最新 revision 已成功完成；
- `blocked_preserved`：為保護損壞資料而跳過寫入，原始資料未被覆蓋；是否允許關閉由明確策略決定；
- `partial`：部分目的地成功、部分失敗；
- `failed`／`timeout`：不能確認保存完成。

不可再以單一 Boolean 同時代表上述狀態。若因保護資料而允許關閉，日誌和 UI 仍必須明確說明「本次未保存」，不能記為所有佇列已成功排空。

### 待補測試

- 上次保存成功後，啟用 corruption guard，再呼叫 flush：不得回報 `saved`。
- corruption guard 下有 pending linked timer：timer 被取消，原始 linked 檔案 SHA 不變。
- native 成功、linked 失敗：回報 partial。
- linked 成功、native 失敗：回報 partial。
- 無 linked handle／無 native bridge：不應虛報不存在的目的地已寫入。
- close callback 需依狀態分流，不把 `blocked_preserved` 記成 `saved`。

## 三、既有測試證據邊界

- WP-15 baseline 13/13：早期合成資料探測，不是正式 Builder 完整驗收。
- WP-07 HTML 靜態測試：V8 mock host 測試，不是 Chromium／WebView2 實機。
- WP-15 production AST 測試檔已存在，但本稽核未執行該檔。
- Python Builder 3.15.3 Preview、pywebview、Windows、WebView2 實機尚未由本文件證明通過。
- 玩家真實存檔未讀取、未修改。

## 四、下一步執行順序

1. 建立 HTML／Builder validator parity fixtures，先證明所有上述跨端差異。
2. 決定 Builder 如何取得與 HTML 同源的 agent／variant registry；不得手抄後任其漂移。
3. 將 flush 回傳契約改為明確狀態，並更新 HTML／Python 關閉握手及 mock regression。
4. 先執行原有 WP-15 Python AST 測試及 WP-07 Node 測試，再跑新增 fixtures。
5. 所有測試通過後才修改唯一產品 HTML／Builder；每次修改分開 commit，保留 SHA、diff 與回退點。
6. Windows／pywebview／Chromium 實機驗收仍獨立列項；不以靜態測試替代。

## 五、當前結論

- 已確認：HTML／Python 對未知角色與 variant 識別碼的驗證強度不一致。
- 已確認：flush 的 Boolean 回傳無法區分「成功保存」與「保護封鎖而未寫入」。
- 未執行：本文件列出的新增回歸測試。
- 未修改：產品 HTML、Builder、v70 FIX8。
- 未部署：Google Sites。
