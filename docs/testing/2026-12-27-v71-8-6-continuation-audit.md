# v71.11 continuation audit｜8-6 文件一致性校正

日期：2026-12-27
候選分支：`work/v71.11-empty-box-import-guard-2026-12-26`
唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`

## 本輪核對

- PR #17 仍為 Draft／Open；本輪不合併 main、不部署 Google Sites、不發布玩家版本。
- 最新已知候選 HEAD 起始為 `818d35e520689c19da3fc43331e5f227cc5c25ee`；產品 HTML Blob `5ac6004bf8bfe7cfa53c96c6306d7158497789a9`、SHA-256 `3a4df5cd0f26b3a662c8a0939d1e5a9d60fae275acf9a520539c84ab2bf419f2`、913,541 bytes、6 個 v71.11 markers。這次只改文件，產品位元內容不變。
- 100 點驗收矩陣維持 37 PASS／部分、63 BLOCKED；分類數不是完成百分比。

## 決策文字校正

- WP-24 B3 子問題已回答選項 1：警告後允許玩家直接離開／關閉，不要求第二次確認。
- WP-24 正式核定結果勾選仍未完成，因此子問題答案不構成完整產品修改授權。
- WP-18 A1／B1／C2 已提交，但正式核定結果勾選仍未完成；主要來源選定／更換及主要來源讀取失敗保護細節待補。
- WP-15 正式核定單未找到，schemaVersion 維持 null，不自行定義 schema。

## 已完成

1. 更新 `docs/TASKS.md`，加入 8-6 狀態更正，避免舊任務項目繼續誤稱 B3 子問題未回答。
2. 更新 `docs/V71_ACCEPTANCE_CHECKLIST.md`，加入 8-6 決策與驗收界線。
3. 更新 100 點矩陣，加入 8-6 狀態更正；不改動 37／63 統計。
4. 保留 Native／Linked per-attempt 整合為政策核定後工作；不猜測來源權威、部分成功及關閉語意。

## 跳過與原因

- 跳過 Native／Linked per-attempt 產品整合：WP-15 schema、WP-18 正式核定與主要來源細節、WP-24 正式核定仍未完成。先寫入產品可能擅自改變玩家存檔政策。
- 跳過全角色公式與配置補值：來源不足不能以社群參考冒充官方或遊戲內驗證。
- 跳過 Windows／瀏覽器／手機實機：目前工作環境沒有可提供相應實機證據的執行環境。
- 跳過 Google Sites 線上測試：依 D-026 必須先交接 1-2（Gemini Hydrogen）並通知專案負責人；本輪未進行線上測試或發布。

## 尚未完成

- M0：schema／基準鎖定未完成；v70 FIX8 byte-exact GitHub 歸檔仍未完成，但 FIX8 維持唯讀且不作 v71 開發基準。
- M1：15／60 僅有 community_reference，45／60 unverified；60 張公式卡及遊戲內核對未完成。
- M2：僅 14 組強攻配置有 solver witness；其餘角色／變體、套裝互斥及遊戲可達性未完成。
- M3：Node VM／靜態測試不代表真實瀏覽器、手機及存檔往返。
- M4：WP-15／WP-18／WP-24 核定與 Native／Linked per-attempt 正式整合未完成。
- M5／M6：完整 UI、四語、可及性及新功能驗收未完成。
- M7–M9：EXE、Windows／WebView2、桌寵、離線實機矩陣未完成。
- M10：Gemini Hydrogen 1-2 交接、Google Sites 重嵌、桌面／手機實測與發布核准未完成。

## 驗證界線

本輪完成的是 Repository 文件一致性修正。未宣稱新增產品功能、未宣稱實機測試通過、未宣稱 v71 完成。後續需以更新後 PR HEAD 對應的 GitHub Actions 結果作為新的 CI 證據，不沿用舊 HEAD 的 SUCCESS 冒充新 HEAD 通過。
