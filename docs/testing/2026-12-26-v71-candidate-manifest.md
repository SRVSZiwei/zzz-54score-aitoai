# v71.0 未稽核候選｜來源與建置身分清單

日期：2026-12-26  
來源：`shared/app/ZZZ54Score_v70_Source.html`  
Manifest：`docs/builds/v71.0-candidate-manifest.json`

## 已記錄
- 產品版本：v71.0（未稽核候選）。
- 遊戲資料版本：ZZZ 3.4（目前只確認產品內嵌標籤，未有獨立資料包版本）。
- 計分基準：54 詞極限 100.0%（目前是內嵌基準標籤，未有獨立版號；v70 FIX8 仍是唯讀回歸參照）。
- 玩家存檔 schema：現行 HTML 沒有明確 schemaVersion；WP-15 及負責人決策仍待完成，未改存檔格式。
- 唯一產品來源：`shared/app/ZZZ54Score_v70_Source.html`。
- Git Blob SHA：`411a48023a047581e3fd7cc1c500e3f7f6cf4536`。
- SHA-256：`89f1035ceb477543a164543e648cde252c16a8b0249c729057e96ed039cbcc04`。
- 檔案大小：892,545 bytes。
- 驗證來源：GitHub Actions Run `51812527794` 的 source identity step。

## 建置與回退
這一版目前是單檔 HTML 原始碼快照，沒有編譯／打包工具，因此不宣稱已產生離線包、BAT 或 EXE。重現方式是 checkout manifest 記錄的 source commit，再核對 Git Blob SHA、SHA-256 與 byte length。

v70.19 原始產品備份 SHA：`b4fe89cd87a89573d26731fe253c1027cd4f6c5b`；完整備份路徑列於 manifest。v70 FIX8 未修改，GitHub byte-exact 歸檔仍未完成。

## 未完成
- 遊戲資料包、計分基準與存檔 schema 尚未都有獨立正式版號。
- v70 FIX8 byte-exact 歸檔、正式 build pipeline、離線 HTML／BAT／EXE 產物及 SHA 尚未完成。
- 未 merge main、未部署 Google Sites、未取得正式發布核准。

**本 manifest 只證明候選來源檔案身分可追溯，不代表 M0 全關通過或 v71 完整。**


## CI correction (2026-12-26)

- Run `51813524738` exposed two test harness issues after the Traditional Chinese badge fix: the locally calculated SHA-256 in the manifest was incorrect, and the appended badge test referenced a non-existent `html` variable. Product source parsed successfully; other suites passed.
- Replaced the manifest hash with the exact `sha256sum` emitted by GitHub Actions (`6d1c119e…a89c843`, 892,561 bytes; Git Blob `a71eaa…b8e9da`) and changed the test to inspect `source.toString('utf8')`. CI rerun pending.


## v71 邊際診斷功能新增（2026-12-26）

- 新增「局部邊際分數（下一格輸入）」面板；逐欄位以該欄位 step 增加一次，重新呼叫未封頂模型分數，顯示 Δ 百分點。
- 明確標示這是 54 詞極限原始值（未套用開荒／小畢業倍率）、單欄位局部試算，不是全域最佳配裝。
- 面板能分辨已達欄位上限、目前超出欄位上限及非有限模型值；不改使用者輸入、不寫入 Box。
- 新增 9 項 Node 回歸測試，CI 待執行。


## CI 驗證結果（2026-12-26）

- GitHub Actions Run `51814187599`：V3 Product Adapter Static Mapping SUCCESS。
- 候選來源 SHA-256、Git Blob SHA、byte length、版號標記與四語未稽核 badge 的 manifest tests：6／6 PASS。
- 同次工作流程 raw score 8／8、preview count 5／5、54 詞回歸 6／6、角色覆蓋 6／6、邊際診斷 9／9 PASS；W0 actual/equivalent 182 項斷言 PASS、248 次計分呼叫。
- 這些是 Node／靜態回歸證據，非瀏覽器、手機、Windows 或 Google Sites 實機驗收。


## 六槽合法性驗證器（有限範圍）

- 新增共用六槽存在性求解器，對 14 組強攻 54 詞分配自動搜尋六槽見證。
- 模型條件：每槽 4 種不同副詞條、每槽總 9 次、單一副詞條每槽 1–6 次；slot 2／4／6 依固定主詞條模板排除 ATK flat／暴傷／大攻%。
- 其他角色／變體回報「缺資料」，不會把未驗證當作不可實現。套裝相容及實際遊戲內取得仍未驗證。
- 新增 8 項 Node 回歸測試，CI 待執行。


## 六槽驗證器 CI 結果

- Run `51815179776` SUCCESS；六槽 solver 8／8 PASS，14／14 強攻配置找到 witness。
- 來源 SHA-256／Git Blob／byte length 與候選標籤 manifest tests 均通過；未部署 Google Sites、未產生 EXE。


## 最新驗證（2026-12-26）

- GitHub Actions Run `51815959655` SUCCESS。
- 六槽 solver／可展開 witness UI 9／9 PASS；manifest 6／6 PASS；SHA-256 `9190291f0dbe3cb81b675840b53089630b499fc3b9c0f45ee390f89bf2581de4`，903,931 bytes。


## v71.1 精確來源驗證

- 新增 `docs/builds/v71.1-candidate-manifest.json`；Git Blob `c73948006b9a5e4e1f011749db0dfbef794a5119`、SHA-256 `299956311f8db05067845be993267b1a023746c5cffd3dc8d57b5f5a951d7d69`、904,348 bytes。
- Run `51817210739` SUCCESS；manifest tests 6／6、六槽 solver／wrapper／UI 15／15 PASS。


## v71.8 專屬 manifest 更新（2026-12-26）

- v71.8 正式候選身分檔為 docs/builds/v71.8-candidate-manifest.json；不再以 v71.0 路徑承載新版本 manifest。
- 唯一來源 shared/app/ZZZ54Score_v70_Source.html：Blob 2280c3573e30af4adc5aa544fb6b2af6a21eaef1；SHA-256 e698d045be72b6e27f9ff120f543a95be866d4b01e54ad6002a9f930620f4762；906,543 bytes；6 個 v71.8 標記。
- Run 51829387282 在原 manifest 路徑下已對 v71.8 source 執行 14 組測試，150／150 PASS，W0 182 assertions／248 calls PASS。
- 已將測試與 workflow 改為讀取／監看 v71.8 專屬 manifest；Run 51831319493 SUCCESS，14 組測試 151／151 PASS，W0 182 assertions／248 calls PASS。前兩次追加 run 的 manifest 測試斷言錯誤已修正。
- 仍為未稽核候選；不代表 M1／M2、存檔安全、桌面／網站實機或正式發布驗收通過。
