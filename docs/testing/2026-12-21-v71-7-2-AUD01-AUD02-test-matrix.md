# GPT-6 7-2｜AUD-01／AUD-02 回歸測試向量與狀態矩陣

> **GPT 對話編號：7-2**
> **日期：2026-12-21（台灣時間 UTC+8）**
> **性質：可執行測試規格；尚未在本工作環境執行**
> **開工時工作分支 HEAD：`3da9d6a5e6453cf89a6cac4243c55d71e29a5d81`（由 branch commits API 取得；後續已新增本次測試文件 commits，非目前 HEAD）**

## 1. 測試檔案與執行方式
新增獨立測試腳本：
`docs/testing/2026-12-21-v71-7-2-AUD01-AUD02-regression-probes.py`

在 Repository 根目錄執行：
```bash
python docs/testing/2026-12-21-v71-7-2-AUD01-AUD02-regression-probes.py
```

測試腳本以 Python AST 從 Builder 原始碼載入實際 `_is_valid_player_save_dict`，並讀取實際 HTML `flushPendingSaves()` 及 Builder `_on_closing()`。已確認缺陷的測試標為 `expectedFailure`：目前基線應呈現 expected failures；修正後若仍是 expected failure，須更新測試預期，不能把它當作修正通過。

## 2. AUD-01 跨端 schema parity 測試向量

| ID | Payload 位置／情境 | HTML hydrate 預期 | Python writer 預期 | 現行 Builder 預期結果 |
|---|---|---|---|---|
| S01 | box 含未知 agent key，record 為空物件 | 拒絕 | 拒絕 | 預期接受，缺陷重現 |
| S02 | notes 含未知 agent key | 拒絕 | 拒絕 | 預期接受，缺陷重現 |
| S03 | portraits 含未知 agent key、合法 data:image 字串 | 拒絕 | 拒絕 | 預期接受，缺陷重現 |
| S04 | prefs.agent 為未知 agent | 拒絕 | 拒絕 | 預期接受，缺陷重現 |
| S05 | 已知 miyabi，variantIdx=999 | 拒絕 | 拒絕 | 預期接受，缺陷重現 |
| S06 | teamSlots 三格均使用未知 agent ID，其餘數值合法 | 拒絕 | 拒絕 | 預期接受，缺陷重現 |
| S07 | w0ByVariant 使用未知 agent::variant context | 拒絕 | 拒絕 | 預期接受，缺陷重現 |
| S08 | 合法 miyabi::m0 context，但 custom delta 使用未知 field key | 拒絕 | 拒絕 | 預期接受，缺陷重現 |
| S09 | Box pct 為 NaN | 拒絕 | 拒絕 | 應拒絕（控制組） |
| S10 | 空 box 的最小合法存檔 | 接受 | 接受 | 應接受（控制組） |

### 跨端額外驗收要求
- 相同 JSON bytes 必須得到相同 accept/reject 結果；不得一端接受、一端拒絕。
- 拒絕任何不合法 payload 前後，目的存檔 bytes 與 SHA-256 必須完全不變。
- 不得用自動刪除未知 agent、variant 或 delta 欄位的方式讓測試通過；應拒絕並保留原始檔。
- 正式 registry 必須採單一來源策略；不可在 Builder 手抄第二份角色／variant 名單。

## 3. AUD-02 flush 狀態矩陣

| ID | 前置狀態／事件 | flush 應回報 | 關閉策略與日誌 |
|---|---|---|---|
| F01 | 本次完整寫入成功，native 與 linked 均完成 | saved | 可關閉；明確記錄本次保存完成 |
| F02 | 先前成功旗標為 true，本次進入 corruption blocked | blocked_preserved | 不得回報 saved／queues drained；由產品政策決定是否允許關閉，但必須告知本次未保存 |
| F03 | blocked 且 linked debounce timer 尚未觸發 | blocked_preserved | timer 取消；linked 原檔 SHA 不變 |
| F04 | native 成功、linked 寫入失敗 | partial_failure | 不得記錄 queues drained；預設取消關閉並提示 |
| F05 | native 失敗、linked 成功 | partial_failure | 不得記錄 queues drained；預設取消關閉並提示 |
| F06 | 沒有 native API、沒有 linked destination | no_destination | 不得回報 saved；關閉策略需依正式決策 |
| F07 | shared snapshot 唯讀檢視 | readonly_no_write_required | 可關閉，但不得偽裝成玩家資料已保存 |
| F08 | native／linked Promise reject | failed | 取消關閉；保留原始資料並顯示失敗 |
| F09 | 等待超過 Builder close timeout | timeout_pending | 取消關閉；記錄尚有保存未確認 |
| F10 | native 與 linked 均成功且為本次 payload | saved | 可關閉；成功旗標必須對應本次 flush，不得沿用歷史值 |

### F02 的關鍵回歸步驟
1. 先執行一次成功保存，令舊版歷史旗標成為 true。
2. 不重新整理頁面，將任一 storage corruption guard 設為 blocked。
3. 保留原生與 linked queue 為已完成狀態，再呼叫 flush。
4. 驗證回傳不是 saved；兩個 lastOk 不得代表本次保存成功。
5. 驗證 Builder close log 不得寫入 `native/linked save queues drained`。

## 4. 現有測試與本次新增測試的分工
- 原 `2026-12-19-v71-wp15-production-save-guard-tests.py`：既有 Builder／migration／close helper 測試；其 synthetic key fixture 不能證明 registry parity。
- 原 `2026-12-19-v71-wp07-html-save-guard-static-tests.mjs`：HTML 靜態保存保護測試。
- 本次新增 regression probes：直接載入 Builder validator 函式，並針對 HTML flush 與 Builder close contract 增加缺陷重現探針。
- 本次沒有新增 GitHub Actions workflow；Repository 目前 `.github` 目錄只看到 ISSUE_TEMPLATE，未發現既有 workflow 可直接執行。
- 測試腳本已提交不等於測試已執行；需在具備 Repository 工作樹的 Python 環境執行並保存 stdout／exit code。

## 5. 執行狀態
- 測試向量：已設計。
- 測試腳本：已建立，待實際執行。
- 本對話容器：無法解析 github.com DNS，無法 clone 工作樹；因此本輪未聲稱執行通過。
- 靜態源碼證據：已確認 AUD-01 與 AUD-02 現行缺陷。
- 產品程式：未修改。
- v70 FIX8：唯讀未觸碰。
- Google Sites：未部署。
- Windows／WebView2：未實機測試。
