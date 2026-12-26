# v71.11 continuation audit｜8-3 Native／Linked persistence

日期：2026-12-26（Asia/Taipei）

## 本次核對基準

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- PR：[#17](https://github.com/SRVSZiwei/zzz-54score-aitoai/pull/17)，Open／Draft／未合併。
- 候選分支：`work/v71.11-empty-box-import-guard-2026-12-26`
- PR HEAD：`f94e4ba959cc92dbe0dd0fc54262645728f71e2c`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 Blob：`5ac6004bf8bfe7cfa53c96c6306d7158497789a9`
- 產品 SHA-256：`3a4df5cd0f26b3a662c8a0939d1e5a9d60fae275acf9a520539c84ab2bf419f2`
- 產品大小：913,541 bytes；v71.11 markers：6。
- 最新 HEAD push CI：Run #179（51968229492）SUCCESS。

## Native／Linked 程式現況

1. Native `syncDesktopDiskSave()` 透過 Promise chain 串行呼叫 `nativeApi.write_save(payloadStr)`，結果寫入單一 `desktopDiskSaveLastOk`。
2. Linked `queueLinkedFileWrite()` 透過 Promise chain 執行 `createWritable()`、`write()`、`close()`；失敗時嘗試 `abort()`，結果寫入單一 `linkedFileSaveLastOk`。
3. 兩者目前都沒有每次保存的唯一 attemptId、獨立結果物件或可供 UI 查詢的目的地結果歷史。
4. `flushPendingSaves()` 讀取兩條 chain 後回報全域旗標；不能當作可稽核的每次保存結果。
5. `pagehide` handler 呼叫 flush，但沒有等待 Promise 完成。不能由 Node VM 測試推論瀏覽器關閉時已完成磁碟保存。

## 正式決策限制

- WP-18：已收到 A1／B1／C2，但正式核定結果勾選仍未完成；核定日期記錄為 2026-12-24，核定人姓名不公開。
- WP-24：已收到 A2／B3／C3／D1，但正式核定結果勾選仍未完成；核定日期記錄為 2026-12-24，核定人姓名不公開。B3 子問題已回答：選項 1，警告後允許直接離開／關閉，不要求第二次確認。
- WP-15：save schema 尚未核定；manifest 的 `save_schema_version.value` 為 null。
- 上述選項不是修改授權。未核定前不將 V3 per-attempt prototype 接入正式產品，不改變主要存檔來源、部分成功回報或關閉等待政策。

## 本輪已完成

- 重新核對 PR #17 metadata、HEAD、產品 HTML Blob、manifest、WP-18／WP-24 決策紀錄及 Run #179。
- 對 Native／Linked 函式做直接 source-level review，確認每次保存識別與目的地結果仍缺。
- 更新 100-point acceptance matrix 的基準 HEAD，並追加 8-3 複核紀錄；原 37 PASS／部分、63 BLOCKED 數字不變。
- 本文件是程式碼閱讀與 CI 證據整理，不是 Native／Linked 實機測試。

## 卡關／跳過紀錄

- **跳過 Native／Linked 產品整合**：WP-15／18／24 未正式核定，擅自實作會改變玩家資料保存與關閉語意。
- **未修改 pagehide／關閉行為**：雖然 WP-24 B3 子問題已回答為警告後允許直接離開，但正式核定結果勾選仍未完成，且 WP-18 主要來源細節未完整，不能將選項視為正式產品授權。
- **跳過 Chrome／Edge／WebView2／Windows／手機實測**：目前工作環境無法提供這些實機證據；不得以 Node VM 代替。
- **跳過 Sites 部署及發布**：D-026 仍要求先完成 1-2（Gemini Hydrogen）交接並通知負責人；未核准不得發布。
- v70 FIX8 保持唯讀；不合併 main、不建立平行產品 HTML、不修改玩家資料。

## 下一個可解除的阻擋

1. 負責人正式核定 WP-15、WP-18、WP-24，尤其 WP-24 B3 子問題。
2. 依核定政策設計 Native／Linked per-attempt model，為各目的地分別回報狀態，再加上失敗、重試、順序競態、關閉前 pending 與 timeout 測試。
3. 將實際產品 HTML 與測試 harness 同步修改，執行最新 HEAD CI。
4. 取得 Chrome／Edge／WebView2／Windows／手機實機證據；之後才可進 D-026 發布交接流程。

**結論：本次有實際 Repository 文件更新與程式碼複核；v71 仍未完整，不能標示完成或正式發布。**
