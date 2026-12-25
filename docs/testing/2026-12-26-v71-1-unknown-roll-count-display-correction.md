# v71.1 未稽核候選｜未登錄詞條數錯誤預設修正

日期：2026-12-26  
唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`

## 發現的問題

角色面板顯示詞條總數時，若 `AGENT_ROLL_BREAKDOWNS` 沒有該角色／變體的獨立分配紀錄，舊程式會直接把有效詞條數預設成 **54**。這會讓「尚未建立分配資料」看起來像已經有 54 詞驗證結果，與六槽驗證器對缺資料應明確回報的原則矛盾。

## 修正內容

- 移除缺少分配紀錄時的 `'54'` 假預設；現在以 null 表示沒有已登錄總數。
- 四語詞條 badge 改為明確顯示「有效詞條分配：尚未登錄」／對應英文、日文文案。
- 詳細分配列改標示「詞條分配尚未獨立登錄」，不再把未核實的角色副標題包裝成已核實分配。
- 若有正式分配紀錄，既有 50／51／52／54 等真實登錄總數及分配文字照常顯示。
- 不更動角色計分公式、詞條資料、玩家 Box、存檔 schema 或保存流程。

## 回退與來源

- 修改前完整產品備份：`mailbox/02-GPT-6/2026-12-26_v71.1_有效詞條未登錄錯誤預設修正前完整產品備份.html`
- 修改前產品 Blob SHA：`53a3ebfa81da01ca44cb7b0b40328f1806971e19`
- 修改後產品 Blob SHA：`c73948006b9a5e4e1f011749db0dfbef794a5119`
- 修改後 UTF-8 bytes：`904348`
- 修改後 SHA-256：`299956311f8db05067845be993267b1a023746c5cffd3dc8d57b5f5a951d7d69`
- 版本標記：6 處 v71.1；四語 badge 均保留「未稽核候選」狀態。
- 修改僅提交至工作分支；未修改 main、v70 FIX8，未部署 Google Sites，未建立離線包／BAT／EXE。

## 測試

- 已把「缺少詞條分配不得預設 54」回歸案例加入既有角色來源覆蓋測試檔；該測試檔由 v71 Product Adapter Static workflow 執行。
- 前一個 CI Run `51816355551`：產品 adapter、WP-24 prototype、raw score、preview count、54 詞回歸均通過；manifest 測試因本次更新當時仍是 pending hash 而失敗，後續測試被 workflow skip。這是 manifest 暫時未同步，不是產品功能測試失敗。
- 新版 manifest 的 exact Git Blob SHA、UTF-8 byte length 與 SHA-256 已由 GitHub Actions 實際輸出核對一致：Blob `c73948006b9a5e4e1f011749db0dfbef794a5119`、904,348 bytes、SHA-256 `299956311f8db05067845be993267b1a023746c5cffd3dc8d57b5f5a951d7d69`；版本標記 6 處。\n- GitHub Actions Run `51817350538` SUCCESS（驗證 commit `e0448f966a1a7d6753f13b6ffd2ae19b83f38398`）：manifest 6／6、理論／來源覆蓋 8／8、raw score 8／8、邊際診斷 9／9、分配算術 8／8、六槽 solver／UI 15／15；另有產品 adapter 21／21、WP-24 prototype 17／17、preview count 5／5、54 詞回歸 6／6、W0 21／21，所有 10 組獨立測試合計 103／103 PASS。CI 另重播 adapter／prototype 測試以保存 artifact log。
- 瀏覽器、手機、Windows／WebView2 實機尚未測試。

**判定：** 這是 v71.1 的一項真實顯示錯誤修正；不代表全角色詞條合法性或完整 v71 已完成。


## v71.1 CI 結果

- GitHub Actions Run `51817210739` SUCCESS；角色來源覆蓋測試已包含缺少分配資料不得顯示 54 的四語回歸，測試套件 6／6 PASS。
- v71.1 candidate manifest identity tests 6／6 PASS；來源 SHA-256 `299956311f8db05067845be993267b1a023746c5cffd3dc8d57b5f5a951d7d69`，904,348 bytes。
- 六槽 solver／validator／witness UI 15／15 PASS；不代表全角色 M2 或實機驗收完成。
