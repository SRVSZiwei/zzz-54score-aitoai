# 測試與稽核資料索引

## 2026-12-26｜v71.4 未稽核候選\n\n- [v71.4 鋒御暴率狀態假設明示](2026-12-26-v71-4-armorer-buff-state-assumptions.md)：明示挽晝 +40/+20/+12 與克拉蕾 +30/+25/+16 的生效條件；新增四語測試；GitHub Actions Run 51819376349 SUCCESS，挽晝 10／10、克拉蕾 10／10、完整 HTML 4／4，13 組獨立測試 127／127 PASS。\n\n## 2026-12-26｜v71.3 未稽核候選\n\n- [v71.3 完整 HTML 靜態完整性檢查](2026-12-26-v71-full-html-static-integrity.md)：4／4 PASS，所有 inline JavaScript 語法編譯成功；整體 workflow 13 組測試 123／123 PASS。\n\n## 2026-12-26｜v71.3 未稽核候選\n\n- [v71.3 克拉蕾 200% 銳暴率封頂修正](2026-12-26-v71-3-claret-crit-cap-correction.md)：修正 +43 與 benchmark 201.5% 不一致，改為 +71；新增 8 項 score 函式邊界測試；GitHub Actions Run 51818345598 SUCCESS，Claret 8／8、Sunbringer 8／8，12 組獨立測試 119／119 PASS。\n\n## 2026-12-26｜v71.2 未稽核候選\n\n- [v71.2 挽晝 200% 銳暴率封頂修正](2026-12-26-v71-2-sunbringer-crit-cap-correction.md)：依 128% 局外暴率＋72% 進戰加成修正挽晝模型；新增 8 項實際 score 函式邊界測試；GitHub Actions Run 51817870944 SUCCESS，11 組獨立測試 111／111 PASS。\n\n## 2026-12-26｜v71.1 未稽核候選

- [v71.1 未登錄詞條數不再誤顯示 54](2026-12-26-v71-1-unknown-roll-count-display-correction.md)：修正缺少獨立分配資料時錯誤預設為 54 詞；新增回歸測試，CI 待本次提交後執行。\n- [v71.1 未登錄詞條數不再誤顯示 54](2026-12-26-v71-1-unknown-roll-count-display-correction.md)：修正缺少獨立分配資料時錯誤預設為 54 詞；回歸測試已加入既有來源覆蓋測試檔；GitHub Actions Run 51816929974 SUCCESS，理論／來源覆蓋 8／8，manifest 6／6。\n- [v71.0 原始計分值與顯示封頂分離](2026-12-26-v71-0-raw-score-display-cap-separation.md)：移除 27 個模型公式外層 105% 截斷，新增 rawPct／displayPct 共用轉換；Node CI 15／15 PASS。
- [v71.0 前瞻角色分類計數排除](2026-12-26-v71-preview-category-count-exclusion.md)：修正搜尋分類數字將前瞻角色計入的問題；Node CI 結果待本次 commit 後回報。

## 2026-12-25 結案優先補充

- [v70.19 六槽主詞條顯示補強](2026-12-25-v70-19-six-slot-mainstat-display.md)：在快速估算區顯示 1／2／3 號位固定主詞條，保留 4／5／6 號位選項，並明確標示後三者仍是通用推薦；附 4 項 Node 測試（尚未由 Node runtime 執行）。

- [v70.18 強攻 54 詞最新原始碼回歸](2026-12-25-v70-18-attack-54-current-source-regression.md)：直接抽取現行 14 名強攻設定，重新驗算 54 詞總數、六槽互斥／強化見證，並確認賽斯與真斗歷史提示問題在現行原始碼的狀態；附 6 項 Node 回歸測試（尚未由 Node runtime 執行）。

- [v70.18 穿透值非整數次提示修正與回歸結果](2026-12-25-v70-18-pen-roll-equivalent-warning-fix.md)：記錄完整備份、產品 v70.18、17／17.5 次數換算提示、隔離 snippet 測試及尚未執行的 Node／瀏覽器驗收。

- [v70.17 唯一產品主程式靜態回歸與主詞條資料核對](2026-12-25-v70-17-product-static-regression-and-mainstat-fact-check.md)：記錄最新產品 SHA、PEN 17／小數輸入隔離測試、JavaScript 語法編譯，以及 DEF% S 級 +15 主詞條 48% 的外部交叉核對；不代表瀏覽器或實機驗收。

> 本目錄保留各輪稽核原始報告、測試程式、執行結果與歷史證據。此索引只增加導覽，不代表任何舊測試已重新執行，也不改變正式決策。

## 目前接續入口（2026-12-24）

1. [7-13 結果模型與保存鏈交叉稽核](2026-12-24-v71-GPT-6-7-13-result-contract-and-flush-cross-audit.md)：本輪新增 memory outcome 測試、flush boolean 缺口、Browser／Native／Linked 寫入點與 CI 證據。
2. [7-13 隔離 Chromium 實機測試操作單](7-13_隔離Chromium實機測試操作單.md)：負責人 Windows 電腦的實際操作步驟；尚待 CR-01 至 CR-05 實機執行。
3. [7-12 首次綁定與首次保存完成界線稽核](2026-12-24-v71-GPT-6-7-12-bind-first-save-completion-boundary-audit.md)：前一輪主要分析報告。
4. [7-12 CB05／CB06 CI Artifact 回讀](2026-12-24-v71-GPT-6-7-12-CB05-CB06-save-chain-CI-artifact-verification.md)：早期 CI 證據回讀；後續新增案例請以主要稽核報告所列 Run 為準。
5. [CB05／CB06 保存鏈整合測試](2026-12-24-v71-CB05-CB06-linked-bind-real-save-chain-integration.test.mjs)：目前整合測試程式；使用 Node VM、synthetic DOM／Storage／File System handle，不是實機測試。
6. [7-11 保存鏈整合補強](2026-12-24-v71-GPT-6-7-11-CB05-CB06-real-save-chain-integration-followup.md)：前一輪的程式與測試脈絡。
7. [隔離 Chromium FSA 測試規格](2026-12-23-v71-isolated-chromium-file-system-access-test-spec.md)：實際瀏覽器測試準備與限制。
8. [隔離 Chromium 人工觀察結果](2026-12-23-v71-GPT-6-7-14-isolated-chromium-manual-observation-result.md)：Runner／人工觀察紀錄；須區分 CI 靜態檢查與操作者實機完成狀態。
9. [Google Sites 五頁 Gemini 檢驗報告](2026-12-22-Gemini-Hydrogen-Google-Sites-five-page-inspection-report.md)：舊網址與代理環境限制，不能當成現行五頁已完整實機驗收。

## 2026-12-25｜v70.17 穿透值輸入提醒

- [v70.16 PEN 整數倍提醒與 VM 測試](2026-12-25-v70-16-pen-roll-integrity.test.mjs)：提醒 S 級 PEN +9 整數倍，保留玩家輸入與分數，並修正警告樣式；Node.js 測試檔含 6 項。production snippet 已執行 6 個隔離案例，6/6 PASS；完整 Node.js 測試檔與瀏覽器實機仍待執行。

## 2026-12-25｜保存鏈現況與停止 BAT 路線

- [保存鏈現況、正式核定阻擋與無 BAT 後續方案](2026-12-25-v71-save-chain-current-blockers-and-no-BAT-plan.md)：重新核對唯一產品 HTML、WP-18／WP-24／P0 §9.6，記錄產品保存鏈缺陷與正式修復前置條件；明確停止 BAT／PY runner 操作，不代表產品已修復。

## 依主題查找

| 主題 | 主要檔案／範圍 | 說明 |
|---|---|---|
| 角色數值、詞條、評分公式 | `2026-12-18-v71-*.md` | 角色門檻、基準面板、詞條配置與公式稽核；多數為靜態分析，須看各報告的證據界線。 |
| 玩家資料保存與匯入 | `2026-12-18-v71-save-*`、`2026-12-19-v71-*` | JSON 匯入、Native／Linked／Browser 儲存來源、schema、遷移、回滾及競態。 |
| WP-15／WP-18／WP-24 | `2026-12-19-v71-wp15-*`、`2026-12-21-v71-WP18-WP24-*`、`2026-12-22-v71-WP18-WP24-*` | Schema parity、來源權威、flush／close 與結果模型；未核定政策不可自行視為正式決定。 |
| 7-2 至 7-7 深層稽核 | `2026-12-21-v71-7-*`、`2026-12-21-v71-GPT-6-7-4-*` | AUD01／AUD02、保存入口及多目的地故障矩陣。 |
| 7-8 至 7-14 callback／Chromium | `2026-12-22-v71-GPT-6-7-*`、`2026-12-23-v71-GPT-6-7-*` | Callback VM、隔離 Chromium runner、人工觀察與限制。 |
| 7-11／7-12 保存鏈 | `2026-12-24-v71-*` | 真實產品 callback／排程函式擷取後，以合成環境測試；不能替代真實 Chrome／Edge／Windows／磁碟驗收。 |

## 測試證據閱讀規則

- **靜態檢查**：讀取程式碼、欄位、呼叫順序；不代表執行成功。
- **Node VM／synthetic test**：執行擷取的產品函式，但 DOM、Storage、File System handle、timer 等由測試替身提供。
- **CI PASS**：只代表該次 commit 的 workflow 與測試通過；先核對 run head SHA、測試檔 SHA、Artifact digest。
- **瀏覽器實機**：需記錄瀏覽器版本、secure context、picker、權限、實際讀寫與 close。
- **桌面／磁碟實機**：需另外記錄 Windows／WebView2、實體檔案寫入、關閉、重開後可讀。
- 不可把任何前一層證據寫成後一層已驗收。

## 保存與整理原則

1. 不刪除、不覆寫歷史報告、失敗 Run、Artifact 回讀或原始交接紀錄。
2. 新增報告時更新本索引；只增加導覽，不搬動檔案，避免破壞既有連結。
3. 同一輪的開始備份、結束備份、補充備份均保留；若內容重複，於索引標示用途，不自行刪除。
4. 正式決策以 `docs/DECISIONS.md` 為準；測試報告不能取代負責人核定。
5. 唯一產品主程式仍為 `shared/app/ZZZ54Score_v70_Source.html`；v70 FIX8 唯讀。

## 與待辦清單對照
- [v71 玩家資料保存鏈待辦](../TASKS.md)：查看已完成證據工作與尚待實機／負責人核定事項。
- [正式決策紀錄](../DECISIONS.md)：測試結果不可取代負責人正式核定。
- [整體專案現況](../STATUS.md)：網站、桌面工具與 v71 稽核工作線分開判讀。

## CB05／CB06 目前 26 個整合案例涵蓋範圍

- 綁定提示與首次 Linked writer close 的先後順序；包含一般既有 JSON 與空白 JSON 初始化。
- Browser read-blocked、Browser localStorage 寫入失敗，以及單一 toast 覆蓋前一則目的地警告。
- Linked `createWritable`、`write`、`close` 失敗及 abort 行為。
- 空白初始化遭拒、JSON 格式錯誤、picker 取消，以及替換既有綁定時保留舊目標。
- Preferences 還原失敗、語言套用失敗、替換檔讀取失敗時回滾玩家資料並保留舊綁定。
- Linked 寫入重試後恢復成功狀態，以及 close pending 時 `lastOk` 旗標不代表 in-flight 狀態。

案例總數：26。完整逐案名稱與實際 assertion 以測試程式為準；此矩陣不表示已覆蓋真實瀏覽器、Windows／WebView2、Native 目的地實機或實體磁碟耐久性。

## 7-13 隔離 Chromium 實機操作單

- [7-13 隔離 Chromium 實機測試操作單](7-13_隔離Chromium實機測試操作單.md)：只使用 runner 產生的合成 fixture；雙擊 BAT，回傳人工觀察與 metadata-only JSON。Python 3.10+；尚未實機執行。
- [Chromium runner 啟動錯誤可見性修正](2026-12-24-v71-chromium-runner-launch-error-visibility-fix.md)：修正雙擊 PY 遇到例外或非零結束代碼時視窗立即消失、BAT 重複暫停及工具結束訊息易被誤認為驗收通過等問題；Windows 實機仍待確認。
- [Chromium 啟動失敗單元測試](test-v71-chromium-launch-failure.py)：模擬瀏覽器程序啟動失敗，確認錯誤紀錄可讀且 localhost server 會關閉；CI 2/2 PASS（Run 51427749923）。
- 7-14 最新驗證：runner CI 3/3 Python 單元測試、12/12 Node 靜態測試通過（Run 51428605583）；完整保存鏈 AUD workflow SUCCESS（Run 51428605493），但保留 20 個 expected failures 作為未修產品缺陷證據，不能視為產品保存鏈全數通過。

## 7-12 實機操作單與負責人核定單

以下文件已建立，**均待實際執行或負責人核定**，不是通過證明：

- [Chrome／Edge 實際保存測試操作單](7-12_Chrome_Edge_實際保存測試操作單.md)：原生 picker、取消、權限、write／close、磁碟內容及重新讀取。
- [Windows／WebView2 實體磁碟保存測試操作單](7-12_Windows_WebView2_實體磁碟保存測試操作單.md)：Native／Linked 寫入、正常關閉、重開及磁碟持久性。
- [WP-18 存檔來源權威與衝突處理核定單](../decisions/WP-18_存檔來源權威與衝突處理_負責人核定單.md)：決定 Browser／Linked／Native 哪一份為準，以及衝突時如何處理。
- [WP-24 保存完成與關閉等待核定單](../decisions/WP-24_保存完成與關閉等待政策_負責人核定單.md)：決定何時可顯示成功、關閉前是否等待、部分成功如何呈現。


- [v71.0 角色理論測定與來源覆蓋盤點](2026-12-26-v71-theory-source-coverage-inventory.md)：60 個角色中 44 個列入理論測定、16 個未測定；資料來源註冊目前為空，60 個角色預設皆為未核實。附 6 項 Node 測試。

- [v71.0 角色理論測定與來源覆蓋盤點](2026-12-26-v71-theory-source-coverage-inventory.md)：60 個角色中 44 個列入理論測定、16 個未測定；資料來源註冊目前為空，60 個角色預設皆為未核實。附 6 項 Node 測試。

- [v71.0 未封頂局部邊際診斷](2026-12-26-v71-marginal-diagnostic.md)：逐欄位下一格的 rawPct 局部差分，不受 105% 顯示封頂影響；附 9 項 Node 測試。

- [v71.0 全角色有效詞條分配算術完整性](2026-12-26-v71-roll-breakdown-integrity.md)：62 筆角色／變體分配紀錄加總一致；明確不等於六槽合法性驗證。

- [v71.0 14 組強攻六槽 54 詞存在性驗證器](2026-12-26-v71-six-slot-roll-validator.md)：以 DFS 搜尋六槽 witness；其他角色／變體回報缺資料，不宣稱全角色 M2 完成。

- [v71.0 14 組強攻六槽 54 詞存在性驗證器](2026-12-26-v71-six-slot-roll-validator.md)：以 DFS 搜尋六槽 witness；Node CI 8／8 PASS，其他角色／變體回報缺資料，不宣稱全角色 M2 完成。

- [v71.1 未登錄詞條數錯誤預設修正](2026-12-26-v71-1-unknown-roll-count-display-correction.md)：無分配紀錄時四語顯示尚未登錄，不再假設 54 詞。

- [v71.4／v71.5 鋒御角色狀態與來源交叉核對](2026-12-26-v71-4-armorer-buff-state-assumptions.md)：v71.4 條件增益提示驗證，v71.5 將兩名鋒御角色來源分類登錄為 community_reference；其餘 58 名仍 unverified。

- [v71.6 Roxy 來源衝突紀錄](2026-12-26-v71-6-roxy-source-conflict.md)：來源分類為 community_reference，但保留 Laceration 上限 10%／20% 衝突，未更改理論狀態或計分公式。

- [v71.7 支援角色來源交叉核對](2026-12-26-v71-7-support-source-review.md)：Zhao、Lucia、Astra Yao 登錄 community_reference；不代表公式卡與理論測定完成。
