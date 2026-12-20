# v71 WP-15／WP-27 續查：baseline probe 重跑與手動面板現況校正｜2026-12-21

## 1. 本輪基線與保護界線

- 工作分支：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本輪核對 HEAD：`46bf3e5c31fd5cf8492284b88d044f6e6dee33cb`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- 相對 main：ahead 481、behind 2。
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- 本輪只新增稽核紀錄與執行合成測試；不修改 HTML、Builder、BAT、EXE、v70 FIX8，不 merge、rebase、force push 或部署 Google Sites。

**重要校正：** 使用者提供的 `32f94718` 是舊階段節點，當時相對 main ahead 114／behind 2，差異僅 docs。其後續查分支已增加多個提交；目前 continuation 分支相對 main 的比較包含既有 HTML 與 Builder 修改，不能再沿用「產品程式未改」的舊敘述。本輪沒有新增產品程式修改。

## 2. WP-15 baseline probe：重新執行結果

測試檔：
`docs/testing/2026-12-19-v71-wp15-baseline-probe.py`

- Blob SHA：`f5469741a017bb43134abbd3554c9b1e05944185`
- 依 GitHub 回讀的原始測試內容，在隔離 Python 環境重新執行相同 13 個 unittest 案例。
- Python：3.13.5
- 結果：**13 tests、13 PASS、0 failure、0 error**。

覆蓋內容：
1. 完整 payload 與 Box-only payload 均通過目前簡化 writer gate。
2. 缺少 version、prefs、含未知 root 欄位仍通過該 gate。
3. array root、null box、array box 被拒絕。
4. malformed JSON 被 parser 拒絕。
5. Python json.loads 接受 NaN；候選 strict parser 拒絕 NaN／Infinity，接受標準 JSON null。

**測試證據界線：** 這是原始合成 probe 的隔離重跑，不是正式 Builder 的 write_save 呼叫，也不是完整 schema 驗收；13/13 PASS 代表測試案例如預期揭露目前 gate 的寬鬆行為，不代表產品存檔安全通過。未讀取任何玩家存檔。

既有 WP-15 執行紀錄文件 `2026-12-19-v71-wp15-baseline-probe-execution-result.md` 的 SHA 為 `6051f2b797a2653bb9cbb9e40fcd08ac318ae0c6`；本輪是再次執行確認，不將歷史紀錄當作本輪測試替代品。

## 3. WP-27：以目前 HTML SHA 重新追查呼叫點

先前 WP-27 執行期 inventory 的來源 SHA 為 `aa35eb6596859d568702870928ca42e8cc2f4d46`，但目前唯一主程式已是 `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。因此舊 inventory 的 60 Agent／62 Variant／245 fields 統計不能直接當成目前版本的驗收結果；需要以新 SHA 重新展開，現階段標記為**待重跑**。

本輪對目前 HTML 全文搜尋 `selectAgent(`：
- 文字命中 19 次。
- 其中 1 次為函式定義、18 次為呼叫點。
- 舊文件所記 16 次命中已過時，不能沿用。

### 3.1 已從目前程式碼確認的保留行為

- `selectAgent(key, variantIdx, presetMode='max')` 仍以 max 為預設；max 路徑會將目標欄位值設為 maxVal。
- 音擎精煉 W change handler 現在呼叫 `selectAgent(state.agent, state.variantIdx, 'keep')`，不再按舊文件描述重設手動面板。
- W0 tier、custom preset、custom apply 三條 handler 均以 `keep` 重繪同一角色／variant，保留手動欄位值。
- M 與 variant 選擇使用 `canPreserveSameAgentVariantValues()` 判斷；同一 variant 視為 C0，另有明確 pair whitelist：
  - Miyabi：m0↔m2
  - Yixuan：m0↔m1
- whitelist 以欄位數量、key、label、unit、step 逐欄比較；通過才 keep，否則回 max。這不是通用 C0–C4 semantic mapping engine。
- 角色清單與 mini 面板跨角色選擇仍使用 max；不會把前一角色手動數值直接帶入下一角色。
- prefs/native hydrate 呼叫 `selectAgent(..., 'max')`；現行完整 payload 未保存手動 `state.values`，此處屬啟動初始化路徑，不可和工作階段內 W／W0 切換混為一談。

### 3.2 目前可以下的結論

舊 WP-27 文件把 W 精煉、W0 tier/custom 切換列為會重設手動面板，對目前 HTML SHA 已不成立；相關 handler 已使用 keep。M／variant 也已有有限度的同角色保留邏輯。舊文件應標示為歷史發現，而不是目前未修狀態。

但仍不能結案：
1. 尚未對目前 HTML 執行瀏覽器互動回歸，不能證明所有操作後畫面值、`state.values`、分數與提示一致。
2. C1 whitelist 只核准兩組 variant pair，且比較欄位結構，不代表完整語意／評分公式已經獨立驗證。
3. 跨角色手動值是否暫存、跨工作階段是否保存，仍是產品決策；不可擅自改變。
4. 舊 inventory 的 60／62／245 統計必須以目前 HTML SHA 重跑後才可更新。
5. 呼叫點搜尋是靜態文字盤點；需再追查非 selectAgent 的直接 state.values 寫入／重設入口。

## 4. WP-15 下一個必要測試

既有正式 Builder AST 測試檔：
`docs/testing/2026-12-19-v71-wp15-production-save-guard-tests.py`

Blob SHA：`e6a77b256e92927b3b41673de47a89c3667d6a7b`

該檔會 AST 擷取正式 Builder 的實際 helper 與 ApiController.load_save/write_save，使用臨時檔案及合成資料。現有稽核紀錄尚未證明本輪執行過此檔；因此仍需在確認測試檔與 Builder SHA 對應後執行。不得把 baseline 13/13 當作這份 production AST 測試的通過證據。

後續還需補：
- Python writer 對未知 agent／variant 的接受與 HTML hydrate 拒絕之 parity fixtures。
- 每個拒絕案例驗證目的檔 SHA-256 不變。
- flush blocked_preserved 與 saved 狀態分離測試。
- 以目前 HTML SHA 重新產生 WP-27 Agent／Variant／field inventory。
- Chromium／WebView2、Windows／pywebview 實機測試仍獨立列項。

## 5. 本輪驗證狀態

| 項目 | 狀態 |
|---|---|
| GitHub branch／main／檔案 SHA 核對 | 完成 |
| WP-15 baseline probe 13 項 | 本輪重新執行，13/13 PASS |
| WP-15 正式 Builder AST 測試 | 尚未執行／本輪未宣稱通過 |
| WP-27 目前 HTML 呼叫點搜尋 | 19 命中（1 定義＋18 呼叫） |
| WP-27 W／W0 handler 現況 | 靜態確認使用 keep |
| WP-27 M／variant whitelist | 靜態確認有限 pair whitelist |
| WP-27 目前版 60／62／245 inventory | 待以新 HTML SHA 重跑 |
| 瀏覽器／Windows／pywebview 實機 | 尚未驗收 |
| 產品程式修改／網站發布 | 本輪沒有 |

