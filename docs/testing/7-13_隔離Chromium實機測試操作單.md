# 7-13｜隔離 Chromium 實機測試操作單（給操作者）

## 這次要做什麼

只確認 Chrome／Edge 在隔離環境中，能否真的開啟檔案選擇器、讀取測試 JSON，並將測試資料寫回測試檔案。

**全程只用系統自動建立的合成測試檔。禁止選取日常玩家存檔、真實備份或任何私人檔案。**

這不是 Google Sites 線上版驗收，也不是 Windows／WebView2 驗收。

**版本辨識：**這輪工作的用途是 v71 保存功能測試；測試開啟的產品主程式仍顯示 ZZZ 3.4（v70）。v71 是測試工作分支，不是另一份平行產品 HTML。

## 一、由誰操作、在哪裡操作

- 操作者：專案負責人。
- 操作位置：自己的 Windows 電腦。
- 操作程式：Repository 內的 `docs/testing/run-v71-isolated-chromium-fsa.bat`。
- 實際測試程式：BAT 會自動呼叫同資料夾的 `run-v71-isolated-chromium-fsa.py`；不需要手動開啟或修改 PY。
- 測試對象：runner 複製出的唯一產品 HTML，以及 runner 自動產生的 `zzz54score-chromium-fixture.json`。

## 二、開始前準備

1. 開啟工作分支：
   `audit/w0-rupture-delta-continuation-2026-12-21`
2. 從 GitHub 下載該分支 ZIP：
   `https://github.com/SRVSZiwei/zzz-54score-aitoai/archive/refs/heads/audit/w0-rupture-delta-continuation-2026-12-21.zip`
3. 將 ZIP 解壓縮到一般資料夾；不要直接在 ZIP 預覽畫面中執行。
4. 確認資料夾內存在：
   `docs\testing\run-v71-isolated-chromium-fsa.bat`
5. 確認電腦已安裝 **Python 3.10 或更新版本**，以及 Chrome、Edge 或 Chromium 其中一種。
6. 不必安裝套件、不必修改程式、不必開啟日常瀏覽器 profile。

如果找不到 BAT、Python 或瀏覽器，請停止並回報畫面錯誤；不要自行修改 PY、BAT 或產品 HTML。

## 三、實際操作步驟

1. 在解壓縮後的資料夾中，找到 `docs\testing\run-v71-isolated-chromium-fsa.bat`。
2. **正常操作請雙擊 BAT**，由它統一檢查 Python 版本並保留結果畫面。
   - 若誤點 PY，更新後的 runner 遇到未預期例外或啟動失敗代碼，會顯示錯誤並在可互動的命令視窗等待按 Enter；但正式測試仍請使用 BAT。
3. 等待系統自動開啟新的瀏覽器視窗。這個視窗使用新建的隔離 profile，不是平常的 Chrome／Edge 使用者資料。
4. 先看「隔離 Chromium 測試前檢」頁面：
   - Secure context 必須顯示 `true`。
   - showSaveFilePicker 必須顯示「可用」。
   - showOpenFilePicker 建議記錄實際結果。
   - 隔離 profile localStorage 必須顯示「可用」。
5. 若 Secure context 不是 true，或 showSaveFilePicker 不可用：**立即停止**，不要進產品頁選檔。
6. 前檢通過後，點頁面上的「開啟本次隔離的 v71 產品 HTML」。
7. 在產品頁點擊「綁定本機自動存檔」；第一次開啟檔案選擇器時按取消（CR-02）。
8. 確認取消後沒有顯示已綁定，且測試檔沒有變化。
9. 再次點擊「綁定本機自動存檔」，這次只選 runner 建立的 `zzz54score-chromium-fixture.json`（CR-03）。
10. 等待 runner 觀察到檔案 SHA 變化；確認產品提示、檔案是否更新及 JSON 是否可解析（CR-04）。
11. 關閉這個隔離瀏覽器視窗。
12. 回到最初的黑色命令視窗，按 **Ctrl+C**，讓 runner 結束並產生觀測報告（CR-05）。

## 四、完成後要回報什麼

runner 會在暫存資料夾顯示兩份檔案路徑：

- `manual-observation.md`：請依照實際看到的畫面填寫，不確定就選「未能確認」或「未觀察」。
- `audit-observation.json`：程式自動產生的 metadata-only 觀測紀錄。

請回傳：
1. 填寫後的 `manual-observation.md`。
2. `audit-observation.json`。
3. 若有錯誤，只提供錯誤訊息或不含私人資料的畫面截圖。

**不要回傳整個日常瀏覽器資料夾、玩家 JSON、notes、portraits、帳號資訊或私人檔案。**

## 五、哪些結果才算完成

- CR-01：前檢的 Secure context 與 showSaveFilePicker 均符合要求。
- CR-02：取消 picker 後，測試 fixture SHA 不變，產品沒有顯示已綁定。
- CR-03：只選取合成 fixture，產品能讀取並顯示綁定提示。
- CR-04：真實瀏覽器 writer 執行後，fixture SHA 有變化，檔案仍可解析，且 Box 僅包含合成 miyabi 測試紀錄。
- CR-05：關閉產品頁後，fixture 仍可讀取。

每一項都要有實際觀察證據。沒有做、看不清楚或沒有證據的項目，一律記為「未測」，不可推定通過。

## 六、遇到以下情況請停止

- runner 顯示產品 Git Blob SHA 不符。
- 前檢顯示 API 不可用。
- 檔案選擇器出現的檔案不是 `zzz54score-chromium-fixture.json`。
- 不確定目前視窗是否為隔離 profile。
- 任何步驟要求選取日常玩家資料。
- 出現非預期錯誤或無法判斷檔案是否被改動。

停止後保留畫面與 runner 暫存目錄，不要重試玩家檔案。

## 七、驗收界線

- 本操作單只測試本機隔離 Chromium 的真實 FSA picker／讀取／寫入流程。
- 不代表 Google Sites 已上線或通過測試。
- 不代表 Windows／WebView2 close-flush、斷電 durability、跨裝置同步或玩家存檔復原政策已通過。
- 不修改正式產品 HTML、存檔格式或任何玩家資料。
- v70 FIX8 唯讀。
