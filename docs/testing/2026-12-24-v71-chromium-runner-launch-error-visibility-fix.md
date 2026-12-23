# v71 Chromium runner 啟動錯誤可見性修正

日期：2026-12-24（台灣時間）
工作分支：`audit/w0-rupture-delta-continuation-2026-12-21`

## 問題來源

負責人回報啟動測試工具時命令視窗一閃即逝，無法看到錯誤。先前操作單只建議雙擊 BAT，但負責人實際曾直接點選 PY。舊 runner 在瀏覽器版本查詢或 `subprocess.Popen` 等位置若拋出未捕捉例外，Python 進程會直接結束，雙擊啟動的視窗可能隨即關閉。

目前尚無法只憑先前回報判定實際失敗點；本修正針對「例外不可見」這個已確認的工具缺口，不宣稱已證實原始錯誤就是瀏覽器路徑或 Popen。

## 本次修改

1. `docs/testing/run-v71-isolated-chromium-fsa.py`
   - 對啟動隔離瀏覽器的 `Popen` 增加錯誤攔截。
   - 啟動失敗時關閉本次 localhost server，寫出 metadata-only `launcher-error.txt`，顯示執行檔位置及錯誤類型／內容。
   - 最外層捕捉未預期例外並輸出 traceback；若由互動式命令視窗啟動，等待操作者按 Enter，避免錯誤訊息一閃即逝。
   - 失敗一律以非零結束碼退出，不會標記測試通過。
2. `docs/testing/2026-12-23-v71-isolated-chromium-fsa-static-contract.test.mjs`
   - 增加靜態斷言，確認啟動錯誤紀錄、錯誤顯示與互動暫停邏輯存在。
3. `docs/testing/7-13_隔離Chromium實機測試操作單.md`
   - 保留 BAT 為正式入口；補充誤點 PY 時錯誤會留在畫面上的說明。
4. `docs/testing/README.md)
   - 加入本修正報告索引。

## 安全界線

- 不修改唯一產品主程式 `shared/app/ZZZ54Score_v70_Source.html`。
- 不修改存檔格式、Browser／Linked／Native 保存行為或未核定的 WP-18／WP-24 政策。
- 不讀取玩家資料；測試仍只允許 runner 自動建立的合成 fixture。
- v70 FIX8 唯讀；未 merge、未部署、未發布 Google Sites。

## 驗證狀態

- GitHub 原始檔核對：完成。
- 靜態測試新增：完成，尚待 CI 實際執行。
- Python 語法／Windows 雙擊實測：尚未驗證。
- Chrome／Edge FSA picker、讀取、寫入與 close：尚未驗證。
- 本修正只讓失敗原因可見，不等於修復未知的瀏覽器啟動根因，也不等於 CR-01 至 CR-05 通過。
