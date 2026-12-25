# v71.3 完整 HTML 靜態完整性檢查

日期：2026-12-26  
產品主程式：`shared/app/ZZZ54Score_v70_Source.html`  
CI Run：`51818564666`（SUCCESS）

## 檢查內容

新增 4 項 Node 測試：
1. 主程式必須是完整獨立 HTML 文件，含 doctype、html、head、body 與閉合標籤。
2. 所有 script 標籤必須成對，且至少有兩段非空 inline script。
3. 每一段 inline JavaScript 都以 Node `new Function` 進行語法編譯。
4. style 標籤成對，並確認 ORDER_KEYS、AGENTS、AGENT_ROLL_BREAKDOWNS、暴率封頂 helper、詞條分配顯示區等核心模組仍存在。

## 結果

- GitHub Actions Run `51818564666` SUCCESS，驗證 commit `11973a7be11534ff6846561a6872373e137150b2`。
- 完整 HTML 靜態完整性：4／4 PASS。
- 同一 workflow 的 13 組獨立 Node 測試合計 123／123 PASS。
- 挽晝 8／8、克拉蕾 8／8、完整 HTML 4／4、manifest 6／6、六槽 solver 15／15。
- 產品 SHA-256／Git Blob／UTF-8 bytes／v71.3 六處版號標記由 workflow 核對一致。

## 驗收界線

這是靜態文件與 JavaScript 語法檢查，不是瀏覽器 DOM 執行、Google Sites 嵌入測試、手機版面驗收、Windows WebView2／桌面程式實機測試，也不驗證玩家存檔的真實磁碟耐久性。

**判定：** v71.3 完整 HTML 靜態檢查通過；仍屬未稽核候選。
