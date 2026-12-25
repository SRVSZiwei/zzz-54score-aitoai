# v70.17 唯一產品主程式靜態回歸與主詞條資料核對

日期：2026-12-25（UTC+8）
Repository：`SRVSZiwei/zzz-54score-aitoai`
Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
產品 Blob SHA：`72e7a619e29bde7b5b5265e972833f3a80ff8dc5`
產品版本：v70.17

## 1. 本輪唯讀基線

- 工作分支相對 main：diverged，ahead 1085／behind 2。
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`。
- v70 FIX8 未讀寫修改。
- 本輪沒有修改產品 HTML、Builder、BAT、EXE、玩家資料或 Google Sites；沒有 merge、deploy 或 publish。

## 2. 產品靜態檢查

| 項目 | 結果 | 界線 |
|---|---|---|
| HTML 來源大小 | 755,779 字元 | GitHub fetch 完整內容 |
| 產品版號 | v70.17 出現 6 次 | title／badge／四語字典等版本標記 |
| Inline script | 2 段均可由 JavaScript Function parser 編譯 | 僅語法編譯，非瀏覽器執行 |
| 靜態 ID 掃描 | 未發現可確定的固定 ID 重複 | 唯一重複字串是模板佔位符 `${k}`，不能當成實際 DOM 重複 ID |
| PEN 警告 severity | `hasWarn` matcher 含「未符合」 | 警告可套用 warning severity |

## 3. 穿透值 17／小數輸入回歸

從產品實際 `updateScore()` 擷取 PEN warning block，在隔離 JavaScript 執行環境直接執行：

| PEN 輸入 | 是否警告 | 輸入值是否改動 | 測試分數是否改動 |
|---:|---|---|---|
| 0 | 否 | 否 | 否 |
| 9 | 否 | 否 | 否 |
| 17 | 是 | 否 | 否 |
| 17.5 | 是 | 否 | 否 |
| 18 | 否 | 否 | 否 |
| 27 | 否 | 否 | 否 |
| 36 | 否 | 否 | 否 |
| 54 | 否 | 否 | 否 |

另確認：
- 沒有 PEN 欄位的 variant 不顯示提醒。
- 非 extreme 階段不顯示這個 54 詞極限提醒。
- English／Japanese 提醒字串存在。
- 17 的警告明確表示：若數值包含其他來源，應先拆分核對；提醒不改輸入及分數。
- 現行輸入 handler 仍以 `parseFloat` 接收值；HTML 的 `step=1` 並沒有在 handler 內被強制驗證。因此 17.5 仍能進入計分，只會在 extreme 階段收到提醒。這是已確認的輸入驗證缺口，但不能在未確認欄位來源前將總面板值一律限制成 +9 倍數或整數。

## 4. 6 號位 DEF% 主詞條資料

外部資料交叉核對：
- Prydwen 的 S 級 +15 主詞條表列 DEF% 為 48%，ATK%／HP% 為 30%。
- Yuanaruru 的資料同樣列出 S 級 +15 DEF% 48%；並說明 4、5、6 號位都可能有 DEF% 主詞條。
- GameVika 的版本資料亦列出 DEF% 48%。

參考：
- https://www.prydwen.gg/zenless/guides/disk-drives-stats
- https://yuanaruru.com/zzz-wiki/systems/drive-disc-stats/
- https://gamevika.com/en/zzz/wiki/drive-disc-stats

結論：
1. 若基準指 S 級 +15 驅動盤的 DEF% 主詞條，30% 不正確；應核對 48%。
2. 這不代表所有角色 6 號位都應選 DEF%。主詞條是否推薦仍須逐角色、逐 variant 核對。
3. 目前產品的懶人快選模型以 d4／d5／d6 的 auto／wrong heuristic 計算固定 mainBonus，沒有逐角色儲存主詞條實際數值；d6 通用提示目前列 ATK%／ER／Impact／AM，沒有列 DEF%。這個提示不能當成全角色主詞條推薦已完整核實。
4. Sunbringer／Claret 的特殊 benchmark 使用防禦力總值，並沒有在輸入欄直接以 DEF% 表示；不能單憑總防禦 benchmark 反推主詞條 30% 或 48%。

## 5. 本輪結論與下一步

- 已完成：最新產品 SHA 核對、兩段 inline script 語法編譯、PEN warning 8 組值測試、severity matcher 確認、DEF% 主詞條上限外部交叉核對。
- 未完成：全角色／variant 的 4／5／6 號位主詞條來源與推薦核對；PEN 總值的來源拆分；完整瀏覽器、Chrome／Edge、Windows／WebView2、實體磁碟測試。
- 本輪沒有修改產品程式。原因是目前可證明 48% 是 S 級 DEF% 主詞條數值，但尚未有足夠角色逐一資料支持把 6 號位推薦統一改成 DEF% 或改寫現有角色 benchmark。
- 不把靜態語法編譯、隔離 snippet test 或外部資料查核冒充完整頁面實機驗收。
