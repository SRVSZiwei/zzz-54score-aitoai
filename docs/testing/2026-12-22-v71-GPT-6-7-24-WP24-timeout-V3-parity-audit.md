# WP-24 timeout settlement 與 V3 contract parity 稽核（GPT-6 7-24）

- GPT 對話編號：GPT-6 7-24
- 紀錄時間：2026-12-22（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本輪開始 HEAD：`bf906a5cdeeae5da33ab1e678bcf5ffe12dc142d`
- V3 contract baseline Blob SHA：`f5401ea39e54fb6843ef8c8bf54281846c290b41`
- Product HTML：`shared/app/ZZZ54Score_v70_Source.html`（本輪唯讀）
- 性質：原始碼靜態比對與最小隔離 prototype 修正；不是產品接線、正式政策或 Windows／Chromium 實機驗收。

## 1. 原始碼核對結果

在開始 HEAD 回讀：
- WP-24 prototype Blob SHA：`30679b7fc60561a6aaa7a5f28f361120823dd9c5`
- P-01～P-17 測試 Blob SHA：`738ce8a479f4e13009882064e7bfc280fd6e0bd4`

原始 prototype 的 timeout catch 將目的地標為 `unknown`，但收尾程式仍無條件填入 `finishedAt` 並設 `finalized=true`；也沒有在收尾時設定 `executionSettled=true` 或 `settledAt`。這與 P-09 原始斷言（unknown 必須保持 `finishedAt=null`、`finalized=false`，並禁止重試）直接矛盾。故上一份報告記載的 17/17 必須降級為「尚待重跑確認」，不得繼續當成本輪驗收結果。

## 2. 本輪最小修正

- Prototype 新 Blob SHA：`27a8423ec716270205cec9a9dfaddcdf5ae7bb83`
- P-01～P-17 測試檔新 Blob SHA：`0e6abe3f317c64a8b3010ceae276b21837d60b98`
- 相關提交：`54395c13c54a14b0a8e52183fb7978755332bc7e`（prototype）、`6908918af6984887771863fdd6b175162a639a51`（測試檔）
- 回讀確認 prototype 已設定 `executionSettled=true`、`settledAt=now()`；遇到任何 `unknown` 時保留 `finishedAt=null` 且 `finalized=false`。
- P-09 已增加 settledAt 為有效日期字串的斷言。
- 逾時後底層 Promise 仍不可取消；晚到的 resolve 不會自動將 unknown 改寫為成功，也不會自動重試。這只是隔離 prototype 的行為，不等於底層 I/O 已取消或已完成 reconciliation。

## 3. 與 V3 contract 的語意對照

| 情境 | V3 contract | 修正後 prototype | 判定 |
|---|---|---|---|
| timeout／unknown | unknown 非 terminal；不能 finalize | unknown 保持 finalized=false、finishedAt=null | 靜態語意對齊 |
| settled observation | V3 baseline 無 settledAt 欄位 | prototype 額外保留 settledAt 與 executionSettled | 擴充欄位，非 V3 原生欄位 |
| unknown + success | summary 為 partial_failure，仍不可 finalize | summary partial_failure，仍不可 finalize | 靜態語意對齊 |
| readonly no-write | 只有呼叫端明確宣告 readonlyNoWriteRequired 才成立 | 只有 noWriteRequired=true 才允許 | 靜態語意對齊 |
| blocked_preserved | terminal observation，但不是成功 | 不呼叫 write callback，不算 success，close gate 關閉 | 靜態語意對齊 |
| not_applicable | 明確排除；本身不能構成成功 | 明確 disposition；單獨存在不構成成功 | 靜態語意對齊 |
| late completion | V3 model 本身未定義底層 Promise cancellation | unknown 不回寫成功、不自動重試 | prototype 邊界；仍需 reconciliation 設計 |

## 4. 驗證界線

- 已完成：GitHub branch/main HEAD 核對、prototype 與測試檔回讀、V3 contract source 對照、prototype timeout settlement 最小修正、P-09 斷言補強、上一份測試報告更正。
- 靜態檢查：確認更新後 Blob SHA、回讀內容包含 settlement 欄位與 unknown 不 finalize 分支。
- 尚未完成：本輪未能在可用執行環境中直接載入 Repository 原始檔並重跑整套 Node test，因此不宣稱 17/17 runtime 通過；也沒有新的 GitHub Actions run。
- 未測：Windows WinForms、EdgeChromium／WebView2、實際 localStorage quota、Native bridge、Linked File System／實體檔案、視窗關閉時序。

## 5. 下一步與禁止事項

下一步先取得可重現的 Node test 執行證據，再做五條 production callback 的靜態接線設計（JSON import、Linked bind、Native hydrate、save flush、Linked write stages）。接線設計只能列出 callback、資料輸入、目的地結果、錯誤邊界與測試，不可先改產品。

WP-15／WP-16／WP-18／WP-21／WP-24 相關正式政策仍未全部核定。不得自動合併來源、跨來源覆寫、改變存檔格式或實作未核准的空 Box 清除政策。

本輪未修改產品 HTML、Builder、BAT、EXE、v70 FIX8、main、Google Sites、玩家資料或正式存檔格式；未 merge、deploy、publish。


## 6. 後續 Node runtime 重現（同一對話續作）

- Node.js v22.16.0 隔離環境中執行 P-01～P-17 的重建測試鏡像，結果 17/17 pass、0 fail。
- 本機 prototype module 的 Git blob SHA 與 Repository Blob SHA 完全相同：`27a8423ec716270205cec9a9dfaddcdf5ae7bb83`。
- 但本機重建 test mirror 的 hash 未與 Repository test file Blob SHA `0e6abe3f317c64a8b3010ceae276b21837d60b98` 相同；所以這是「精確 prototype 模組 + 重建測試鏡像」的 runtime 重現，不能稱為 Repository 原始 test file byte-identical 執行。
- 詳見 `docs/testing/2026-12-22-v71-GPT-6-7-24-WP24-local-runtime-reproduction.md`。
- 沒有新的 GitHub Actions run；Windows／WebView2／Native bridge／真實檔案系統仍未測。
