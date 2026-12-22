# v71 玩家資料保護待核定決策紀錄表（GPT-6 7-21）

- GPT 對話編號：GPT-6 7-21
- 紀錄時間：2026-12-22（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 編製基線：`fae3fbff7bfd8a57b094748de744095c408909d5`（本輪開始備份 commit）
- 性質：負責人核定材料；不是已核定決策，不授權產品程式修改。
- 依據：
  - `docs/planning/2026-12-19-v71-p0-player-data-protection-execution-plan.md`（Blob `512c14ac30b269d8c9a7275bf04455189a0c54eb`）
  - `docs/planning/2026-12-19-v71-multi-source-save-precedence-decision-matrix.md`（Blob `9d8030d24a5f719c776c81701912b615d4ecc601`）
  - `docs/planning/2026-12-21-v71-WP18-WP24-per-destination-result-contract-proposal.md`（Blob `c2da4eb0969d55d927ef17eea8e0ae138fd86229`）
  - `docs/testing/2026-12-22-v71-GPT-6-7-20-audit-closeout-and-unresolved-gates.md`（Blob `2dbecbbb197c17c8e0d632b76df754a18d91a840`）

## 0. 核定狀態

以下全部標示為「待負責人核定」。本文件沒有代替負責人選擇 A/B/C，也沒有把任何工程提案提升為正式決策。

## 1. WP-15：完整桌面 payload schema／schemaVersion

### D15-1｜schemaVersion 表示法與版本關係
- 現況：完整 payload 有 `version: "v70"`，尚無獨立 `schemaVersion`。
- 選項：
  - A：新增整數 schemaVersion；`version:"v70"` 保留為產品格式識別。
  - B：新增明確字串 schemaVersion；`version:"v70"` 保留為產品格式識別。
  - C：其他（負責人指定格式與遷移規則）。
- 必須同時指定第一個正式 schemaVersion 值及舊檔如何辨識。
- 未核定前：不得新增／改寫正式 payload 欄位。

### D15-2｜v70 舊版完整 payload migration
- 選項：
  - A：只接受符合明確 v70 legacy mapping 的完整 payload；缺欄按逐欄核定規則處理。
  - B：舊版 payload 僅唯讀匯出／手動復原，不自動遷移。
  - C：其他明確 mapping。
- 必須列出可接受的舊欄位、缺欄預設／拒絕規則及 migration 後驗證條件。
- 未核定前：不可猜測缺少 schemaVersion 的 v70 payload 等於目前 schema。

### D15-3｜box／notes／portraits 的未知角色 ID 與未知欄位
- 各類資料可分別選擇，不必強迫採同一策略：
  - A：整份 payload 拒絕套用，保留原始 bytes。
  - B：未知資料原樣保留（不得丟棄），並確保 writer 可無損往返。
  - C：未知資料隔離至獨立區域，顯示隔離摘要；原始來源保留。
  - D：其他。
- 必須分別核定未知角色 ID 與已知角色 record 內未知欄位。
- 未核定前：不得以 sanitizer 靜默刪除未知欄位後，把殘缺資料當成完整成功。

### D15-4｜teamSlots 非法資料及重複 agent（關聯 WP-22）
- 非法 slot 選項：
  - A：整組 teamSlots 拒絕。
  - B：隔離非法單格，保留合法格並明確提示。
  - C：其他。
- 重複 agent：
  - A：沿用目前產品既有規則。
  - B：禁止重複並拒絕／隔離。
  - C：其他。
- 必須明確禁止把 null、布林、空字串、數字字串或 NaN coercion 成有效數字，也不得靜默補 0。
- 未核定前：不改 sanitizer 的正式產品行為。

### D15-5｜portrait 容量
- 必須分別核定單筆上限、總量上限、超限處理及 localStorage／native／linked 一致性。
- 選項：拒絕整份、隔離超限項目、其他明確政策。
- 未核定前：不調整現有容量與存檔格式。

### D15-6｜savedAt／lang／prefs 缺欄
- 必須逐欄核定必要／可選、允許值、缺失時 migration 或拒絕策略。
- lang 未知值是否 fallback、prefs 子欄位是否允許缺漏，均不得由實作端自行推定。

### D15-7｜未知未來 schema
- 選項：
  - A：唯讀顯示及匯出原始檔；禁止套用／寫回。
  - B：唯讀隔離並提供明確復原入口。
  - C：其他。
- 必須確認未知未來版本不會被舊版程式降版覆寫。

### D15-8｜JSON writer 遇到未知欄位
- 選項：
  - A：保留未知欄位並無損寫回。
  - B：拒絕寫入，要求先由相容版本處理。
  - C：隔離未知欄位並禁止覆寫原始來源。
  - D：其他。
- 此項需與 D15-3 一致，避免讀取端保留、寫入端卻丟棄。

## 2. WP-16：合法空 Box 匯入／清空確認

### D16-1｜格式有效的空 Box 是否可清空現有非空 Box
- 現況：空 Box 可能是合法備份；不能把它直接視為格式錯誤。另一方面，空 Box 匯入可能清除目前非空 Box，既有二次確認政策尚未核定。
- 選項：
  - A：允許清空，但必須顯示明確二次確認，指出將清除目前 Box 資料；取消則所有畫面與保存來源完全不變。
  - B：一般匯入不允許空 Box 覆蓋非空 Box；需使用獨立「清空」操作。
  - C：允許使用者先預覽空 Box，再由單獨的明確套用操作確認。
  - D：其他。
- 必須指定是否適用 Box-only JSON、完整 payload、linked bind 各入口；不得默認三者同政策。
- 不論選項：未知 object、malformed JSON、schema 不相容都不得被當成合法空 Box。
- 未核定前：不得實作自動拒絕或自動清空，也不得改動既有匯入行為。

## 3. WP-18：多來源權威與衝突仲裁

### D18-1｜localStorage／Native／Linked 的權威來源策略
- 選項（依既有決策矩陣）：
  - A：每次衝突由使用者明確選擇權威來源；未選擇前唯讀、不回寫。
  - B：使用者明確設定單一主要來源，其餘作備份／匯入來源；主要來源不可用時按明確錯誤流程處理。
  - C：revision + generation 自動仲裁；須先核定 revision 欄位、舊檔無 revision、跨裝置分叉、時鐘不準及復原語意。
  - D：其他。
- 不論選項，以下共同安全底線是否正式採納仍須確認：
  1. read 狀態分為 ok／not_found／error／corrupt／incompatible。
  2. 只有完整 schema/version 驗證通過的 ok 才可成為候選。
  3. error／corrupt／incompatible 不得自動覆寫來源。
  4. 多份有效但內容不同時，不得逐欄默默合併後覆寫任一來源。
- 未核定前：不新增自動跨來源合併、不互相覆寫、不引入自動 revision 選源。

### D18-2｜revision／generation 契約（若 D18-1 選 C，或其他方案仍需版本追蹤）
- 必須核定 revision 是否單調遞增、sourceId、generation、內容 hash、相同 revision 不同內容如何視為衝突。
- 必須核定舊檔無 revision 的處理、跨裝置與離線分叉、復原舊版備份是否允許 revision 回退。
- 未核定前：WP-21 不可實作跨來源覆蓋仲裁。

### D18-3｜部分成功與失敗後的寫入政策
- Browser key、Native、Linked 必須分開回報；memory applied 不等於 durable save。
- 必須核定 import／bind／hydrate 中，某一目的地失敗時：
  - 是否保留已套用的記憶體狀態；
  - 是否停止其他目的地寫入；
  - 是否回滾記憶體；
  - 是否允許部分成功並提供重試；
  - 是否可保留已驗證的 Linked handle。
- 本項不能只由工程結果模型推導；需與使用者可見成功提示一致。

## 4. WP-24 close gate 依賴事項（本輪不代核定）
- Browser-only 是否可視為已保存、無可用目的地時是否允許關閉、部分成功是否允許關閉、Native／Linked pending timeout 後的 close 行為，均仍需核定。
- Builder 的 12 秒 Python callback wait 不代表 HTML Promise 可取消，也不代表真實 Windows close 已驗收。
- Windows 實機觀測依 D-026 先交接 1-2、通知負責人並取得允許。

## 5. 決策核定紀錄欄（由負責人填寫／明確回覆）
每項核定需記錄：決策 ID、選定選項／自訂規則、適用入口、例外、核定日期、核定者、是否允許開始產品實作。
未明確核定者一律維持待決，不以沉默、測試通過、工程提案或「GO」推定核准。

## 6. 核定後的解鎖順序
1. 完成 WP-15 schema 與 legacy contract。
2. 完成 WP-16 空 Box 匯入政策。
3. 完成 WP-18 source authority／revision／partial failure policy。
4. 依核定契約實作 validator、WP-21 linked write queue、WP-24 production adapter。
5. 以產品 callback 故障測試驗證逐目的地結果。
6. 依 D-026 完成 1-2 handoff、通知／取得允許後執行 Windows A–H 實機觀測。
7. 全部回歸與證據完整後，交由負責人決定是否發布。

## 7. 本文件驗證界線
- 已完成：依 P0 §9.6、WP-16／WP-20 規格及 WP-18 決策矩陣整理核定項目與選項。
- 靜態／文件整理：本文件沒有修改產品程式，也沒有新增測試結果。
- 未完成：所有 D15／D16／D18／WP-24 政策仍待負責人核定。
- 未驗證：未執行瀏覽器、Windows、真實檔案或玩家存檔實機測試。
- 未修改：產品 HTML、Builder、BAT、EXE、v70 FIX8、main、Google Sites、玩家資料及存檔格式。
