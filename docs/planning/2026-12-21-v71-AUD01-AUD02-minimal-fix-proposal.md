# v71 AUD-01／AUD-02 產品最小修正方案（待負責人核定）

- GPT 對話編號：GPT-6 7-2
- 日期：2026-12-21（台灣時間 UTC+8）
- 性質：依實際可執行 red baseline 提出的工程方案；不是正式產品決策，不授權直接修改產品程式。
- 產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- Builder：`desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py`

## 1. 為何先提出方案，不直接改產品

已執行的基線證據：
- AUD-01／AUD-02 probes：14 tests，11 expected failures。
- 既有 Python suite：24 PASS。
- Node HTML suite：PASS。
- 成功 run：[#50774593578](https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50774593578)。
- 原始輸出 artifact：[17426616827](https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50774593578/artifacts/17426616827)。

既有正式規劃對產品修改設有前置條件：
1. P0 執行計畫 §9.6 明列「box／notes／portraits 的未知角色 ID、未知欄位採拒絕、保留或隔離」為負責人核定事項；並明示核定前 WP-15 規格未完成，不應開始改變存檔格式的產品修改。
2. P0 執行計畫將 WP-24 全目的地保存狀態與關閉 flush 的前置條件列為 WP-18／WP-21 revision 與結果模型。
3. WP-18 的來源權威與衝突政策尚未核定；不得自動合併或互相覆寫 native／linked／localStorage。

因此本文件只固定最小差異方向，不替負責人決定未知資料政策或跨目的地優先序。

## 2. AUD-01｜HTML／Python registry parity

### 已重現的問題

Builder 的 `_is_valid_player_save_dict()` 對 box／notes／portraits key 只驗證字串與值型別，未確認 agent ID；prefs.agent、variantIdx、teamSlots ID、w0ByVariant context 及 custom delta field 也沒有完整比照 HTML 的 `AGENTS`／variant／field registry。

HTML 目前會拒絕部分未知角色、未知 variant 與未知 delta field；Python writer 仍可接受。Python writer 接受後，HTML hydrate 可能拒絕同一份資料，造成跨端契約不一致。

### 建議最小工程方案

1. **不新增第二份產品 HTML。** 仍只使用 `shared/app/ZZZ54Score_v70_Source.html`。
2. 在同一份 HTML 內提供明確的 save-schema registry JSON 區塊，內容只包含：
   - agent IDs；
   - 每個 agent 的 variant IDs；
   - 每個 variant 的合法 field keys。
3. 該 registry 是存檔驗證用的精簡索引，不包含評分公式或完整角色資料。Node 測試必須從實際 `AGENTS` runtime 產生同樣結構，逐項比對 registry，避免兩者漂移。
4. Builder 的 `build_entry_source()` 讀取本次實際選用的 HTML，抽取該 JSON 區塊，注入 `ENTRY_TEMPLATE`；不得在 Python 手抄 agent／variant 清單。
5. Python validator 依注入 registry 驗證：
   - box／notes／portraits 所有 agent keys；
   - prefs.agent 與 variantIdx；
   - teamSlots 的 slot.id；
   - w0ByVariant 的 agent::variant context；
   - custom.deltas 的 field keys。
6. 非法資料拒絕寫入；不得 sanitize 後靜默刪除未知 key。拒絕前後目的檔 bytes／SHA-256 必須不變。
7. 將既有 Python suite 的 synthetic 正向 fixture 改用真實 HTML registry 中的角色／variant／field；未知 synthetic IDs 留作拒絕測試。

### 待核定的資料政策

- **建議預設：整份 payload 拒絕套用／寫入，保留原始 bytes，提供匯出或復原路徑。**
- 另一選項：隔離未知項目，但必須保留原始 raw 與未知項目，不可在沒有使用者確認下把隔離後資料當成完整成功存檔。
- 不建議靜默丟棄未知資料；未來角色更新可能讓舊版程式遇到新資料，靜默丟棄會造成資料不可逆損失。

## 3. AUD-02｜flush result contract

### 已重現的問題

HTML `flushPendingSaves()` 在 corruption guard blocked 分支只取消 linked timer，沒有清除歷史 `desktopDiskSaveLastOk`／`linkedFileSaveLastOk`；最後仍以歷史旗標決定回傳值。先前成功可能讓當次 blocked flush 錯誤回 true。

Builder `flush_window_saves_before_close()` 只接受 callback 值嚴格等於 True；`_on_closing()` 只有 bool 判斷，無法記錄 readonly／blocked／partial failure 等不同語意。

### 建議最小狀態契約（提案）

| status | 意義 | 正常關閉 |
|---|---|---|
| `saved` | 本次 flush 所需目的地的最新 revision 全部完成 | 允許 |
| `blocked_preserved` | corruption guard 阻擋寫入，原始來源保留 | 阻止 |
| `partial_failure` | 至少一個目的地成功、至少一個失敗 | 阻止 |
| `failed` | 寫入鏈／橋接／目的地發生錯誤 | 阻止 |
| `timeout_pending` | 等待超時，仍有工作未確認完成 | 阻止 |
| `readonly_no_write_required` | 明確唯讀分享快照，沒有待寫入資料 | 允許 |
| `browser_storage_only` | 只使用同步 localStorage，且當次寫入結果已確認 | 需確認實際模式與 localStorage 狀態後允許 |
| `no_destination` | 沒有可確認的持久化目的地 | 不得視為 saved；政策待核定 |

### 建議實作邊界

1. HTML 每次 flush 建立新的 attempt result，不得使用上一次的 lastOk 旗標代表本次成功。
2. 每個目的地分開回報 status／revision／error；不能以 native 成功代表 linked JSON 也成功。
3. blocked 分支回傳 `blocked_preserved`，保留原始來源，不進行任何目的地寫入。
4. shared snapshot 回傳 `readonly_no_write_required`，明確區分「不需要寫入」與「已保存」。
5. Python callback 接收結構化 result；保留 status 與目的地細節。只有允許的安全狀態才能讓 `_on_closing()` 放行。
6. timeout、partial failure、bridge exception 均取消關閉並記錄原因；不能只記錄「queues drained」。
7. 不在本工作包改變 WP-18 的來源權威、revision 仲裁或自動合併政策。

### 需核定的 close policy

- 是否採「只有 `saved`、`readonly_no_write_required` 可以關閉」作為桌面預設。
- `browser_storage_only` 是否視為已保存，需確認瀏覽器模式下 localStorage 同步寫入與 read/write guard 的現有契約。
- `no_destination` 應阻止關閉並提示設定保存目的地，或依明確的 browser-only 情境作其他處理。

## 4. 修正後必須轉為一般 PASS 的測試

### AUD-01
- 8 個現有 expected-failure probes 全部改成一般 assertions。
- 未知 agent／variant／field 全部拒絕。
- 真實 registry 正向 fixtures 接受。
- 拒絕前後原始檔 bytes／SHA-256 不變。
- HTML registry 與 AGENTS runtime 逐項一致。

### AUD-02
- 3 個現有 expected-failure probes 改成一般 assertions。
- 先前成功後再 blocked，仍回傳 blocked，不得沿用舊成功旗標。
- saved／blocked_preserved／partial_failure／failed／timeout_pending／readonly_no_write_required／no_destination 各有獨立測試。
- native 成功但 linked 失敗、linked 成功但 native 失敗，均不得誤報全目的地成功。
- 關閉只依本次 structured result 決定，不讀取歷史 lastOk。

### 回歸與實機
- 每次產品 diff 都重跑 Python 24 項、Node HTML suite 與 AUD probes。
- 另執行瀏覽器 localStorage、File System Access API、Windows／WebView2、權限拒絕、磁碟滿、write／close 失敗與 timeout 故障注入。
- 不以 Linux 靜態測試取代 Windows 實機驗收。

## 5. 建議施工順序

1. 先核定未知角色／未知欄位政策及 close status policy。
2. 另開可回退 AUD-01／AUD-02 修正分支；保留本次 red baseline 分支與 commit。
3. 先完成 registry 注入與跨端 validator parity，再處理 flush structured result。
4. 每個工作包各自提交、保存 diff／SHA／測試輸出；不碰 v70 FIX8。
5. 所有靜態測試通過後才進入瀏覽器與 Windows／WebView2 實機驗收。

**結論：方案已具體化，但正式政策仍待負責人核定；本文件未修改產品 HTML、Builder、存檔格式或任何玩家資料。**
