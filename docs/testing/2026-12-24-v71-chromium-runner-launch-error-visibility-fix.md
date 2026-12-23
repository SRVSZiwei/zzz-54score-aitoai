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


## CI 追蹤補記

- 新增靜態 workflow：`.github/workflows/v71-isolated-chromium-runner-static.yml`。
- Run ID `51426788884`，測試 commit `5dcc4a3cf2faf67a61778bec2fab0911eac24dfc`。
- Python 3.12 語法檢查：**PASS**。
- Node 靜態測試：**FAIL**。失敗原因是我新增的斷言把 JavaScript 正規表示式跳脫寫得過多，Node 在載入測試檔時即報 `SyntaxError: Invalid regular expression`，不是 runner Python 語法錯誤。
- 已於 commit `3446e8c06f14086f44a49db75d3703123f4781b3` 將該斷言改為字串包含檢查，避免不必要的 regex 跳脫。
- 截至本補記時，修正後 commit 尚未取得新的對應 workflow run；因此 Node 靜態測試**仍未確認通過**。不得把第一次 CI 的 FAIL 當成 PASS，也不得把修正後尚未重跑的測試寫成已通過。


## 7-14 追加驗證與操作辨識

- 將瀏覽器啟動流程抽成 `launch_browser()`，讓啟動失敗處理可獨立測試。
- 新增 `docs/testing/test-v71-chromium-launch-failure.py`：以模擬 `Popen` 失敗驗證錯誤紀錄內容、錯誤訊息輸出，以及 localhost server 關閉。
- GitHub Actions 加入 Python 單元測試步驟。
- Run ID `51427354498`，commit `871b0cbe3f3f473bf8125430e1fc4aab8bc5f975`：Python 語法檢查 PASS、啟動失敗單元測試 1/1 PASS、Node 靜態契約 10/10 PASS；整體 SUCCESS。
- 操作前檢頁增加明確版本辨識：本次用途為 v71 保存功能測試，產品主程式仍是 ZZZ 3.4（v70）。這是測試工具上的提示，沒有更改產品 HTML。
- 上述版本辨識及其靜態斷言已提交，最新對應 CI 尚待完成；不可提前宣稱該最新 commit 的 workflow 通過。

## 本輪未完成事項

- Windows 實機雙擊 BAT／PY 的錯誤畫面保留，尚未由負責人電腦驗證。
- Chrome／Edge 真實 FSA picker、合成 fixture 讀寫、close 後重讀，仍待實機操作單回傳證據。
- 不代表產品保存缺陷已修復；不代表 CR-01～CR-05 通過。


### 最終 CI 補記

- Run ID `51427491454`，commit `01aeb0deeb374d1fcc9971989d68ac788fadef42`：**SUCCESS**。
- Python syntax：PASS。
- Chromium 啟動失敗單元測試：1/1 PASS。
- Node 靜態契約：11/11 PASS，包含「v71 測試分支／v70 產品畫面」辨識斷言。
- CI 連結：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51427491454
- 其後僅追加操作單與報告文件索引／說明，未改 runner、測試程式或產品 HTML。


### 7-14 最後補強：正常／失敗雙路徑測試

- `test-v71-chromium-launch-failure.py` 現在同時測試：
  - 啟動成功：回傳 process handle，不提前關閉本機 server。
  - 啟動失敗：寫出多行診斷檔、輸出錯誤路徑，並關閉本機 server。
- Run ID `51427749923`，commit `ba631f90a27b44dbc2ba920b9e305d23603fca6a`：**SUCCESS**。
- Python syntax：PASS；啟動正常／失敗單元測試：2/2 PASS；Node 靜態契約：11/11 PASS。
- CI 連結：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51427749923


### 啟動器最後一輪改善

- BAT 啟動 runner 時設定 `ZZZ54SCORE_LAUNCHED_BY_BAT=1`；Python 只有在直接雙擊 PY、且命令視窗可互動時才自行等待 Enter。透過 BAT 啟動時交由 BAT 統一暫停，避免錯誤時連續要求按兩次 Enter。
- BAT 結束訊息改為「測試工具已結束」，並明確提醒這不代表 CR-01～CR-05 通過，避免把工具正常結束誤認為產品驗收通過。
- 新增靜態斷言檢查 BAT 環境標記、錯誤／結束訊息及 direct-PY pause guard。
- Run ID `51427960028`，commit `f59a67ca307b0cb1f4ca8edb6fa93adc20f3f823`：**SUCCESS**；Python syntax PASS、啟動正常／失敗單元測試 2/2 PASS、Node 靜態契約 11/11 PASS。
- CI：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51427960028


### 直接雙擊 PY 的提前結束代碼補強（7-14）

- 重新檢查發現：先前只在「未預期例外」時等待 Enter；若 `main()` 正常回傳錯誤代碼（例如找不到瀏覽器、產品 SHA 不符），直接雙擊 PY 仍可能立即關閉視窗。
- 新增 `pause_for_direct_python_failure()`：直接雙擊 PY 遇到非零結束代碼時會保留錯誤畫面；由 BAT 啟動時則交由 BAT 統一暫停，不會要求連按兩次。
- 新增單元測試，驗證直接 PY 的非零結束會暫停、BAT 模式與成功結束不會額外暫停。
- Node 靜態測試同步檢查此 helper 與呼叫點。
- 本段最新 CI 正在執行；完成前不記為 PASS。


## 7-14 最新驗證結果（2026-12-24）

### 隔離 Chromium runner 工具檢查

- Run ID `51428351174`，commit `80d3c3768a5489d6031b5f9d7234e995fd474527`：**SUCCESS**。
- Python syntax：PASS。
- launcher 單元測試：3/3 PASS（Popen 正常啟動、Popen 啟動失敗、直接雙擊 PY 的非零結束代碼暫停規則）。
- Node 靜態契約：11/11 PASS。
- CI：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51428351174

### 完整保存鏈稽核

- Run ID `51428351157`，同一 commit：**SUCCESS**。
- 所有 workflow steps 均完成，包括 AUD-01／AUD-02、Empty Box、Native hydrate、Linked bind／write-close、save／flush、combined destinations、JSON import、result-contract model、production callback VM harness。
- AUD-01／AUD-02 Python probes：30 tests，20 個標記為 expected failure；整體測試程序回報 OK。這些 expected failures 是被刻意保留的產品缺陷證據，不是修復通過。
- Linked write-close abort harness：6/6 PASS。
- Result-contract model：23/23 PASS。
- 其他 runtime harness 仍保留預期缺陷觀察：Empty Box 2、Native hydrate 2、Linked bind 4、save／flush 5、combined destinations 2、JSON import 2。不得因 workflow SUCCESS 而宣稱這些產品問題已修復。
- Artifact ID `17703520568`，ZIP 大小 12,095 bytes，GitHub digest：`sha256:f58bbc8d369b78b6d18a15bc358d048cd58cc093c9ba6c3236804bfe060e068f`。
- 已下載 Artifact 並用 SHA-256 重新計算，結果與 GitHub digest 完全一致；已檢視其中測試日誌。
- CI：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51428351157

### 驗收界線

上述均為 CI／自動化 harness 證據，不是 Windows 電腦上的實際雙擊測試，也不是 Chrome／Edge FSA 真實 picker／讀寫／close 的實機驗收。CR-01～CR-05 仍待操作者回傳證據。


### 最終版本辨識文字驗證

- 測試頁按鈕文字已從容易誤解的「v71 產品 HTML」改為「v70 產品主程式（v71 保存功能測試）」；不再讓操作人員誤以為產品本體已升到 v71。
- Node 靜態測試新增按鈕文字斷言。
- Run ID `51428605583`，commit `cf885cd085001d2caefe70ec813433b99e566660`：Python syntax PASS、launcher 單元測試 3/3 PASS、Node 靜態契約 12/12 PASS；SUCCESS。
- 同一 commit 的完整 AUD-01／AUD-02 保存鏈工作流程 Run ID `51428605493`：SUCCESS，所有 47 個 workflow steps 完成。
- CI：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51428605583
- 完整稽核：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51428605493


- 最終版本標籤更新後的 AUD Artifact ID `17702834556`，大小 12,076 bytes，GitHub digest：`sha256:53adbf6633c41ae69b05acf8c81b1e05bd7f2d44d80a7a8c73a35d9d926540e7`。
- 已下載最終 Artifact 並重新計算 SHA-256，結果與 GitHub digest 完全一致；ZIP 內含 15 份日誌。


### 變更範圍核對

- 從 7-14 開始 HEAD `c26069defb91a14fadee8c4251a24875271c9141` 比較至本輪最後稽核 commit `8b281303b2993cde9e726b8582ab0edd0bfb58ed`，共 41 commits、9 個檔案有變更。
- 變更只涉及隔離 Chromium runner／BAT／測試、操作單、測試文件索引與本輪 mailbox 備份。
- Compare 檔案清單沒有 `shared/app/`、產品主程式或 WP-18／WP-24 決策單；產品 HTML Blob SHA 保持 `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。
