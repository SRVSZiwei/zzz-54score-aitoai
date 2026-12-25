# v70.18｜穿透值非整數次提示修正與回歸結果

日期：2026-12-25（UTC+8）
Repository：`SRVSZiwei/zzz-54score-aitoai`
Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`

## 1. 修改前完整備份

- 備份路徑：`mailbox/02-GPT-6/2026-12-25_結案優先_v70.18_穿透值整數次數提示修正前完整產品備份.html`
- 備份 Blob SHA：`72e7a619e29bde7b5b5265e972833f3a80ff8dc5`
- 備份大小：755,779 字元。
- 備份 SHA 與 v70.17 修改前產品 SHA 完全一致；已從 Repository 回讀確認。

## 2. v70.18 產品修正

產品版本由 v70.17 遞增為 v70.18，六處版本標記一致。

原本 54 詞極限模式只提醒「不是 +9 的整數倍」，沒有把換算次數明確顯示出來。現在繁中／英文／日文都顯示：
- 穿透值 17：17 ÷ 9 ≈ 1.89 次，不是整數次。
- 穿透值 17.5：17.5 ÷ 9 ≈ 1.94 次，不是整數次。
- 同時說明若總值含其他來源，應先拆分核對。

這仍是警告，不會擅自拒絕輸入、改動玩家數值或更動分數。保留「未符合」字詞，使既有 warning severity matcher 能辨識警告樣式。

最新產品 Blob SHA：`ec21ff1ff5017358fb7292b400cafcf4a0f79be7`

## 3. 測試與靜態檢查

測試檔：`docs/testing/2026-12-25-v70-16-pen-roll-integrity.test.mjs`
最新 Blob SHA：`4e00d8de90f51e5bc64d92096466283d1cc145bf`
共 7 個 Node test assertions，涵蓋 17、18、無 PEN 欄位、非 extreme、英日語、17.5 小數及 warning severity。

本輪在隔離 JavaScript 執行環境直接執行產品實際 warning block，結果：
- 0、9、18、27、36、54：不警告。
- 17：顯示 1.89 次，警告。
- 17.5：顯示 1.94 次，警告。
- 17／17.5 的輸入值與測試分數均保持不變。
- 無 PEN 欄位及 mid 階段不顯示此提醒。
- 英文／日文均顯示 1.89 次換算。
- `hasWarn` matcher 命中「未符合」。
- 產品兩段 inline JavaScript 均通過 Function parser 語法編譯。
- Node test 檔本身通過語法編譯；本輪沒有 Node.js runtime，因此不宣稱 Node test suite 已執行。

## 4. 尚未修改的輸入驗證界線

欄位 handler 仍會接受小數；本次不把 17 或 17.5 強制改成其他值，因為 PEN 欄位可能包含角色／音擎／隊伍來源。提示只指出「若純以 S 級驅動盤副詞條累加，換算次數不是整數」，不把總面板值錯誤判為非法。

## 5. DEF% 主詞條核對

外部資料交叉核對顯示 S 級 +15 DEF% 主詞條為 48%，ATK%／HP% 為 30%。這不等於所有角色都應使用 6 號 DEF%；逐角色推薦仍未完成，本輪沒有改寫任何角色主詞條基準。

## 6. 交付狀態

- 已完成：完整修改前備份、唯一產品 HTML v70.18 修改、測試檔更新、隔離產品 snippet 測試、雙 script 語法編譯。
- 未完成：Node.js test runner 實際執行、完整瀏覽器操作、Chrome／Edge、Windows／WebView2、實體磁碟及 Google Sites 實機驗收。
- 本輪未修改 main、未 merge、未部署、未發布 Google Sites；v70 FIX8 唯讀。
