# 2026-12-24｜GPT-6 7-12：CB-05／CB-06 真實保存排程整合 CI 證據回讀

## 1. 本輪目的

接續 7-11，確認修正後的 exact production callback／save scheduler／Linked write queue／flush integration harness 是否真正執行，並讀取 GitHub Actions 原始 Artifact。這份報告只記錄證據，不代表產品修復或真實瀏覽器驗收。

## 2. Repository 基線（本輪開始查核）

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`audit/w0-rupture-delta-continuation-2026-12-21`
- 查核時分支 HEAD：`7b55146a2b837b0aba551267f691710dc76e8b95`
- `main` HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：ahead 864／behind 2，diverged；未合併。
- 唯一產品主程式 `shared/app/ZZZ54Score_v70_Source.html` Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`（本輪未修改）。
- 整合測試 `docs/testing/2026-12-24-v71-CB05-CB06-linked-bind-real-save-chain-integration.test.mjs` Blob SHA：`1b9e71c694b07b591426e56a1edda958cdc56a75`。
- Workflow `.github/workflows/v71-aud01-aud02-audit.yml` Blob SHA：`81e2a2777dff19b45b6e9109e8a68997109e696a`。

## 3. GitHub Actions 實際執行

- Run：#114
- Run ID：`51406645439`
- 執行 commit：`549cd74c6a17052476fa8c502b8e21b8df5a8576`
- Event：push
- 結果：SUCCESS
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51406645439
- Job：`audit`，completed／success。
- 23 個主要步驟均 success，包含整合測試、原始證據上傳及最後 exit-code gate。

注意：Run #114 執行於 commit `549cd74...`；這份報告不把它誤稱為在本輪查核時分支 HEAD `7b55146...` 上執行。兩者是不同 commit。

## 4. Artifact 原始證據

- Artifact ID：`17693283154`
- Artifact 名稱：`v71-aud01-aud02-audit-549cd74c6a17052476fa8c502b8e21b8df5a8576`
- ZIP 大小：10,970 bytes
- GitHub 提供 SHA-256：`434a4f7a30133c86a60f72d19a4e7c5284378277b72daada3f44ac3097536efb`
- 已下載並解開 ZIP，逐一讀取關鍵原始 log；ZIP 內含 15 個檔案。

### 關鍵測試結果

| 測試 | 原始 log 結果 |
|---|---:|
| CB-05／CB-06 exact production save-chain integration | 4/4 PASS |
| CB-05／CB-06 production Linked bind callback VM | 12/12 PASS |
| CB-01 production import callback VM | 13/13 PASS |

新增整合測試 4 個案例：
1. 真實產品綁定 callback 使用產品 save scheduler 與 Linked queue；flush 等待真正的 close 完成。
2. 真實產品 Linked queue 寫入失敗時記錄失敗並 abort writable。
3. close 失敗不算 Linked save 成功，並執行 abort。
4. 測試擷取的函式與被稽核產品 HTML SHA 相符。

CB-05／CB-06 callback 原有 12 個案例及 CB-01 13 個案例也在同一 Run 的原始 log 中全部通過。

## 5. 必須保留的缺陷界線

CB-01-P07 的五個 Browser 目的地（BOX／NOTES／PORTRAITS／PREFS／LANG）故障注入案例仍顯示：Browser 寫入失敗會被警告，但 callback 仍可能繼續後續同步並顯示匯入成功。這些測試 PASS 的意思是「目前產品行為被測試穩定重現」，不是該行為符合資料安全要求，更不是已修復。

CB-01-P02 同樣重現 Browser Box QuotaExceededError 被捕捉後，callback 仍繼續同步並回報匯入成功。原有 CB-01-P03 也指出 callback 不等待 pending Native／Linked sync promise。這些均維持既有缺陷證據與待修狀態。

## 6. 證據可支持的結論

**已完成**
- 修正後整合測試確實在 GitHub Actions Run #114 執行。
- exact production save-chain integration 4/4 PASS。
- CB-05／CB-06 callback VM 12/12 PASS。
- CB-01 callback VM 13/13 PASS。
- 已下載並讀取 Run #114 Artifact 的關鍵原始 log。
- workflow 最後 exit-code gate 成功。

**這些結果只代表**
- 在 GitHub Actions Ubuntu／Node VM 環境、合成 DOM／Storage／FileSystem handle fixture 下，所擷取的產品函式符合上述測試斷言。
- Linked write／close pending、write failure、close failure 的模擬情境已被測試覆蓋。

**尚未驗證**
- 真實 Chrome／Chromium／Edge 的原生 File System Access API、picker、permission、secure context。
- Windows／WebView2 實機保存、實體磁碟 durability。
- 真實玩家存檔的匯入、保存或恢復。
- Browser 寫入失敗時產品是否已採用安全的整體失敗處理（目前證據顯示仍有既有風險）。

## 7. 專案保護

- 未修改產品 HTML、Builder、BAT、EXE、v70 FIX8、正式存檔格式或玩家資料。
- 未修改 `main`；未 merge、deploy、publish 或更新 Google Sites。
- 不將 CI VM PASS 宣稱為真實瀏覽器／Windows 驗收。
- WP-15／WP-18／WP-24 及 Empty Box 等需負責人核定的政策，仍不得自行視為已核准。

## 8. 下一步

1. 將 Run #114 的 CI 證據連結回既有 7-11 報告與缺陷追蹤，避免把已取得的結果繼續標為「CI 尚未取得」。
2. 針對 CB-01 Browser destination failure 後仍顯示成功的問題，沿用既有 owner decision 與 WP-18／WP-24 政策界線，先補精確失敗結果模型測試；未核定政策前不修改產品存檔行為。
3. 依既有隔離 Chromium runner 規格，安排操作者本機真實瀏覽器測試；不可用本次 CI 結果替代。


## 9. 7-12 深入回讀後的重要界線補充

本輪再次讀取 Run #114 的完整 job log 與 Artifact ZIP 內三份原始 TAP log，發現需要把「整合測試通過」的涵義說得更精確：

1. 新增 exact save-chain integration 的第一個案例，執行順序是：呼叫實際 bind callback → callback 排入 debounce save → 測試程式另外直接呼叫 `flushPendingSaves()` → 等待 Linked close。
2. 原始測試斷言 callback 本身只排程 debounced write，呼叫 callback 後 `createWritable` 尚未發生；flush 是由測試額外呼叫，不是 bind callback 自己呼叫。
3. 因此 4/4 PASS 證明「產品的 save scheduler／Linked queue／flush 函式在合成環境中可以串接，且 flush 會等待 close」，**不證明玩家按下綁定按鈕後，產品 callback 自動等待首次保存完成**。
4. 原始 CB05／CB06 12/12 TAP log 中，CB05-02 明確記錄「success toast occurs while synthetic Linked close is still pending」。此處 toast 文案是「已讀取並綁定本機自動存檔！」，它確認檔案已讀取／綁定，不應被誤述成「檔案內容已完成 durable save」。
5. 真正需要的下一層測試，是釐清產品 UI 對「已綁定」與「首次自動保存完成」的訊息是否清楚區分，並測試後續使用者資料變更是否在適當時點保存；在沒有產品需求核定前，不擅自把 bind callback 改成同步等待或更改 toast 文案。

原始證據：
- Run #114 job log：`Run 51406645439 / Job 158839708806`
- Artifact：`17693283154`
- `cb05-cb06-real-save-chain-integration.log`：4/4 PASS
- `cb05-cb06-linked-bind-production-callback-vm.log`：12/12 PASS，其中 CB05-02 驗證 toast 出現時 close 仍 pending
- `cb01-production-callback-vm.log`：13/13 PASS，其中 CB01-P02／P03／P07 重現匯入 Browser 寫入失敗仍繼續同步／成功提示，以及 callback 不等待 pending Native／Linked sync 的問題。

這是對測試涵義的補充，不是新產品 BUG 的最終定義，也沒有修改產品。
