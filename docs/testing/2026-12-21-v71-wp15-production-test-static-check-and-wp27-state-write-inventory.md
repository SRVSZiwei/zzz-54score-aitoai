# 2026-12-21 v71 WP15/WP27 follow-up：production test compatibility 與手動值寫入盤點

- 日期：2026-12-21（Asia/Taipei）
- 工作分支：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本次基線 HEAD：`95cf6019993ea5da3e54db338665f74b871ad3ea`
- main：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- 本次基線 ahead/behind：484/2
- 唯一 HTML：`shared/app/ZZZ54Score_v70_Source.html`
  - Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder：`desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py`
  - Blob SHA：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- WP15 production AST test：`docs/testing/2026-12-19-v71-wp15-production-save-guard-tests.py`
  - Blob SHA：`e6a77b256e92927b3b41673de47a89c3667d6a7b`
- 本文件只記錄本輪靜態盤點與執行環境限制；未修改產品 HTML／Builder，未部署，未讀寫玩家存檔。

## 1. WP15 production AST test：測試與 Builder 靜態相容性

### 1.1 測試結構
- 測試檔包含 24 個 unittest 測試方法。
- 測試透過 Python AST 擷取 Builder 頂層 helper，以及 `ApiController.load_save()`、`ApiController.write_save()`，再在隔離 Harness 中執行。
- 測試會使用 TemporaryDirectory 合成檔案，不使用玩家真實存檔。
- 涵蓋 strict JSON parser、NaN/Infinity、close flush 回傳、Native not-found/read error 區分、Writer schema、拒絕覆寫、migration destination 保護、hash、backup 及 migration-state 失敗等。

### 1.2 對目前 Builder 的靜態核對
本輪以目前 Builder SHA 搜尋確認測試要求的 13 個頂層 helper 均存在：
`_reject_nonstandard_json_constant`、
`_strict_json_loads`、
`_is_valid_player_save_dict`、
`_normalize_path_str`、
`_now_iso`、
`_is_valid_sha256_hex`、
`_inspect_player_save_file`、
`_atomic_write_verified_bytes`、
`read_migration_state`、
`write_migration_state`、
`evaluate_legacy_migration_status`、
`copy_and_verify_legacy_save`、
`flush_window_saves_before_close`。
另確認存在 `ApiController` class，且存在 `load_save`、`write_save` 方法。這是名稱／結構靜態檢查，不等於 AST test 已成功執行。

### 1.3 執行結果與限制
- **尚未執行 24 個 production AST tests。**
- 嘗試從 GitHub clone 目前分支至隔離容器以執行，執行環境無法解析 `github.com`（DNS/network unavailable），因此無法將 GitHub 上的完整測試檔與 Builder 拉入本機執行。
- 不把「測試方法存在」或「目標函式名稱吻合」標成 PASS。
- 目前可報告：靜態相容性初檢完成；實際 Python unittest 結果待可取得 Repository 工作副本的 Python 環境執行。
- 測試檔標示 Python 3，但本輪未能取得 Python 執行版本及執行輸出，因此不宣稱 Python 3.15 相容性已驗證。

## 2. WP27：目前 HTML 的 state.values 直接寫入盤點

以唯一產品 HTML SHA `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee` 搜尋：
- `selectAgent(` 共 19 次：1 個函式定義、18 個呼叫點。
- 直接寫入／重建 `state.values` 的可見入口如下：

| 位置 | 行為 | 初步分類 |
|---|---|---|
| 5523 | `selectAgent(key, variantIdx, presetMode='max')` | 切換核心；keep 保留仍存在的同 key 欄位，否則 max／clear 初始化 |
| 5694 | 依目前 variant fields 設定值 | 由 presetMode 控制；keep 不覆蓋既有欄位 |
| 5734 | lazy mode 依進度重算欄位 | 會寫入每個欄位，需結合呼叫時機驗證 |
| 5903 | 主面板 input handler | 玩家手動輸入，更新 score |
| 7631 | btn-fill-max | 明確將目前 variant 所有欄位設 max |
| 7635 | btn-clear | 明確將目前 variant 所有欄位設 0 |
| 8848-8850 | 初始化時清空並依初始 variant 填 max | 開機初始化，不是工作階段切換 |
| 9496 | mini 面板欄位 input handler | 玩家手動輸入，更新主面板及 score |

以上為本輪直接命中清單，不保證涵蓋所有透過 helper、解構、陣列操作或其他別名修改的間接寫入；仍需完整 data-flow／互動測試。

### 2.1 已確認的保留與重設規則
- W 精煉變更 handler 使用 `selectAgent(..., 'keep')`。
- W0 tier／custom preset 的 handler 先前已核對使用 keep；本輪未重新列出全部 W0 callsite，後續應逐一補齊行號與互動測試。
- M／variant 切換使用 `canPreserveSameAgentVariantValues()` 判斷是否 keep；不同 variant 只依目前有限 whitelist 與欄位結構比較決定，不能稱為通用 semantic mapping。
- `btn-fill-max`、`btn-clear` 是使用者明確操作，分別覆蓋為 max／0。
- mini 面板切換角色明確呼叫 `selectAgent(..., 'max')`，因此不是保留上一角色的手動輸入。
- 開機初始化重建 state.values 為初始 variant max 值；這不是跨工作階段手動欄位還原的證據。
- 本輪尚未對瀏覽器進行互動回歸，不能宣稱以上行為實機通過。

### 2.2 尚待查明
1. W0 tier、custom preset、custom delta 的全部 handler、事件觸發順序及保存邊界。
2. `applyLazyToValues()` 在各種切換與初始化流程中的呼叫點，確認不會在 keep 後非預期覆蓋。
3. 所有直接及間接 `state.values` 寫入（包括 `Object.assign`、整包替換、迴圈、解構及 helper）。
4. 玩家手動 state.values 是否預期跨角色保存、跨工作階段保存；這是產品政策，不能由目前程式推斷為已核准。
5. C0-C4 相容性分類是否已逐一有測試案例；欄位 key／label／unit／step 相同不必然代表語意與評分公式相同。

## 3. WP15 flush 狀態：目前程式碼可重現的風險

目前 HTML `flushPendingSaves()`（約行 4860）：
- 若 corruption guard 未封鎖，先把 `desktopDiskSaveLastOk`、`linkedFileSaveLastOk` 設為 true，再呼叫 `syncDesktopDiskSave()`；若有 linked handle，會排入 linked write。
- 若 corruption guard 封鎖，清除 fileSaveTimer，不排入新寫入。
- 之後等待既有 `desktopDiskSaveChain` 與 `linkedFileSaveChain`。
- 最後回傳兩個 LastOk Boolean 的 AND。

這個 Boolean 的語意仍有問題：
1. blocked 分支可能沿用先前 LastOk 狀態；它不等於本次最新 payload 已成功保存。
2. no destination、blocked-but-preserved、沒有 pending write、partial success 等狀態沒有被明確表達。
3. 若未排入新的保存工作，僅等待舊 chain 並回傳舊旗標，呼叫端可能把「沒有執行本次保存」誤認為「本次資料已保存」。
4. 非 blocked 分支先把旗標重設 true，再執行實際同步；若同步方法對某些情況不建立寫入或未正確更新旗標，仍須追蹤其完整語意。

因此，現有 close flush Boolean 不應直接等同「本次最新玩家資料已落盤」。建議後續在不改變既有政策前提下，先提出結果契約與測試向量，例如：
- `saved`：本次要求的 payload 已寫入並驗證。
- `blocked_preserved`：因來源損壞保護而不覆寫，原資料保持。
- `no_destination`：沒有可用持久化目的地。
- `partial`：多個目的地中部分成功。
- `failed`：寫入／驗證失敗。
- `timeout`：等待逾時。
此為工程建議，不代表已獲核准，也不表示本輪已修改程式。

## 4. 本輪結論與狀態

| 工作 | 狀態 |
|---|---|
| Branch/main/決策文件/Master Register/HTML/Builder SHA 核對 | 已完成 |
| WP15 production AST test 24 項測試案例清點 | 已完成（靜態） |
| Builder 目標 helper／API method 名稱核對 | 已完成（靜態） |
| WP15 production AST test 實際執行 | 未執行（執行環境無法連 GitHub 取回檔案） |
| WP27 直接 state.values 寫入入口盤點 | 部分完成（靜態命中） |
| WP27 全部間接寫入／互動回歸 | 未完成 |
| flush 狀態風險確認 | 已完成（靜態） |
| 產品 HTML／Builder 修改 | 未修改 |
| 玩家存檔讀寫 | 未觸碰 |
| Google Sites 部署 | 未執行 |
| v70 FIX8 | 唯讀，未修改 |

## 5. 下一步

1. 在可取得此 branch 工作副本的 Python 環境執行：
   `python docs/testing/2026-12-19-v71-wp15-production-save-guard-tests.py`
   並保存完整 stdout、Python 版本、exit code。
2. 針對目前 Builder SHA 核對 AST 測試的執行結果；失敗時先區分測試過時、Builder regression 或測試環境差異。
3. 完成 WP27 W0／lazy／所有間接 state.values 寫入盤點，再設計合成互動回歸。
4. 先定義 flush result contract 與測試，不直接更動正式產品政策；待完整影響分析後再修改唯一產品 HTML 與必要 Builder。
5. 取得實機環境後，分別驗收 Chromium／WebView2、Windows／pywebview 與 Python 3.15；靜態檢查不可替代實機。

**本文件只是一份靜態稽核紀錄。不得將本輪寫成 24/24 PASS、WP27 完成或存檔安全驗收通過。**
