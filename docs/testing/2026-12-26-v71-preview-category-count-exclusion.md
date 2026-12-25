# v71.0 未稽核候選｜前瞻角色分類計數排除

日期：2026-12-26  
工作分支：`audit/w0-rupture-delta-continuation-2026-12-21`  
修改對象：唯一產品主程式 `shared/app/ZZZ54Score_v70_Source.html`

## 修正內容
搜尋分類資料夾的數字原先直接計算 `SEARCH_CATEGORY_PRESETS` 的符合數量，未排除 `PREVIEW_AGENTS`。這會讓尚未實裝的前瞻角色混入「已測定／未測定、資料來源、陣營、稀有度」等分類的計數。

本次改為先排除所有 preview-only agent，再計算分類數量。一般搜尋結果原有 preview gate、角色篩選計數與 T 度榜排除規則均保留；明確搜尋前瞻關鍵字仍可查看前瞻角色，不會被永久隱藏。

## 檢查
- 產品 inline JavaScript：2／2 語法解析 PASS。
- 新增 Node 回歸測試：5 項，納入 v71 V3 Product Adapter CI。
- 未改角色資料、陣營歸屬、正式評分基準、玩家存檔或 schema。
- 未改 v70 FIX8、main、Google Sites。

## 邊界
這項修正只處理搜尋分類的計數污染，不代表已完成全角色資料來源、陣營映射或理論公式稽核。


Node CI：Run `51812361415`，job `static-mapping` SUCCESS；preview category exclusion **5／5 PASS**（Node v22）。
