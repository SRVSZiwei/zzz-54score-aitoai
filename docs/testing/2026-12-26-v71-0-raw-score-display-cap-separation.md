# v71.0 未稽核候選｜原始計分值與顯示封頂分離

日期：2026-12-26  
工作分支：`audit/w0-rupture-delta-continuation-2026-12-21`  
修改對象：唯一產品主程式 `shared/app/ZZZ54Score_v70_Source.html`

## 本次修正
- 產品版號由 v70.19 推進為 **v71.0 未稽核候選**；四語 badge 均明確標示未稽核。
- 將 27 個角色／變體計分公式外層 105% 截斷移除，保留各屬性原有有效收益上限與權重，不改 54 詞 benchmark。
- 新增共用 `evaluateVariantScore()`，分開保存模型原始值 `rawPct` 與畫面值 `displayPct`（0–105）。
- 主評分介面與桌寵使用同一轉換；Box 仍保存既有 0–105 值，不把超過 105 的原始結果寫入玩家 Box。
- 非有限數值以 0 顯示並加入提示；54 詞原始完成度提示改讀未封頂 rawPct，並註明 Box 顯示仍封頂 105%。

## 回退保護
修改前完整產品備份：`mailbox/02-GPT-6/2026-12-26_v71.0_原始分數與顯示封頂分離_修正前完整產品備份.html`  
原始產品 Blob SHA：`b4fe89cd87a89573d26731fe253c1027cd4f6c5b`  
新產品 Blob SHA：`bd2f61b9987c286b0c4cdafd326bdc40195cf892`

v70 FIX8 未修改；沒有修改玩家既有存檔、schema、Builder、BAT、EXE、main 或 Google Sites。

## 本輪檢查
- 移除 27 處模型公式外層 `Math.min(105, ...)`；剩餘同型公式 0。
- 兩個 inline JavaScript 區塊語法解析：2／2 PASS。
- 隔離 V8 evaluator 案例：6／6 PASS（104.9、105、105.1、110、-5、NaN）。
- 版本標記 6 處 v71.0；四語 badge 均含未稽核標記。
- 新增 8 項 Node `node:test` 回歸測試；本報告建立時尚未由 Node runtime 執行，CI 結果另行記錄。

## 尚未完成／不能宣稱
- 本次只修正 raw/display 分離輸出層，**尚未建立完整邊際收益診斷 UI**。
- 尚未逐角色獨立複核官方技能、遊戲內資料、54 詞合法性與全角色面板重建。
- 挽晝 127.9／128／128.1／129.3 暴率敏感度尚未完成公式獨立複核。
- WP-18／WP-24 正式核定欄仍未勾選；P0 §9.6 與 Empty Box 政策仍待負責人決定，因此本輪不改正式存檔流程及 schema。
- 尚未完成 Browser／Linked／Native 真實寫入、Chrome／Edge FSA、Windows／WebView2、實體磁碟、Builder／EXE、桌寵及 Google Sites 實機驗收。
- 未 merge main、未建立正式發布、未部署 Google Sites。

**判定：** 這是 v71.0 未稽核候選的一項核心計分修正，不是完整 v71、不是稽核通過，也不是正式穩定版。
