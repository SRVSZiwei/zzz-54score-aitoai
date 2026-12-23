# 2026-12-24｜GPT-6 7-13 接續稽核：結果收集器原型與正式保存鏈交叉核對

## 1. 本輪範圍與保護界線

- 工作範圍：接續 7-13，檢查新建 save-attempt result collector PoC 是否對應既有 WP-18／WP-24 正式結果模型及產品保存流程。
- 僅檢查 Repository 文件、唯一產品 HTML、Node VM 合成測試與 workflow。
- 未修改產品 HTML、Builder、BAT、EXE、v70 FIX8、存檔 schema、玩家資料或 Google Sites。
- 不把 Node VM／合成 API 結果當作 Chrome／Edge／Windows／WebView2 實機驗收。
- 不新增正式 WP／F 編號，不把 PoC 建議升格成產品政策。

## 2. Repository 基線

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本輪開始 HEAD：`28e97b681553b921b78ff2ca118af50bf7c7f1f4`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged，ahead 987／behind 2（本輪開始核對）。
- 唯一產品 HTML（工作分支）：`shared/app/ZZZ54Score_v70_Source.html`
  - Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
  - 長度：754,853 字元。
- 同一路徑在 main 的 Blob SHA：`1923bfe9ea6e1d892a9ec2630f064ed207fd97db`，長度 702,795 字元。
- 工作分支與 main 的產品 HTML 並非同一版本；不得以 main 的舊檔覆蓋工作分支，也不得直接 merge。
- main 落後的兩個提交均只變更 `docs/testing/2026-12-18-v71-mindscape-stage-message-gating-audit.md`（一筆加入、一筆 revert）；沒有發現這兩個提交直接修改唯一產品 HTML。仍維持未 merge。
- 本輪未修改產品 HTML；工作分支產品 Blob SHA 維持不變。

## 3. 新建 PoC 的交叉核對結果

檔案：`docs/testing/2026-12-24-v71-save-attempt-result-collector-poc.mjs`

- 初始 Blob SHA：`1b3dc1e920b28ebcc00ed986c5323ac21a9b0376`
- 修正 Commit：`534055a09a472a2fab5c1f6961fbe75562e1c09b`
- 修正後 Blob SHA：`ca4d0a2fb5703b4e67064786e195b417827c2213`

本輪檢查發現 PoC 原先有一個狀態彙總缺口：若一個目的地 succeeded、另一個適用目的地仍 not_attempted，原邏輯會把整體結果判成 all_applicable_succeeded。這會把未執行的保存目的地錯誤算成成功。

已修正：
- 只要仍有適用目的地 not_attempted，且不是全部都 not_attempted，整體結果回報 incomplete。
- 只有所有適用目的地均 succeeded，才允許 all_applicable_succeeded。
- 增加「一個目的地成功、另一個仍未嘗試」的合成斷言。
- 明確註記此檔是探索性 PoC，並非正式結果模型，也未接入 CI。

## 4. 已存在的權威模型與測試，不應重複計算

Repository 已有正式度較高的 WP-18／WP-24 結果模型測試：
- `docs/testing/2026-12-21-v71-WP18-WP24-result-contract-model-harness.mjs`
- Blob SHA：`ba1b28f45ee2289229326ae19a90c1f06c8aba40`
- 使用 Node `node:test`，已有 R01–R15 及 G01–G04。
- 已涵蓋 Browser key 分項結果、跨目的地部分失敗、queued／pending 不算成功、blocked_preserved、attempt 隔離、not_applicable、readonly_no_write_required、not_attempted 導致 incomplete、非法狀態轉移拒絕。
- 其中 G03 已直接斷言適用目的地 not_attempted 時，整體狀態為 incomplete。

因此本輪 PoC 的價值只在暴露並修正其自身的分類缺口；不得把它算成新增一套正式模型，也不得與既有 20 個模型案例重複計算。

## 5. 產品真實保存流程的既有證據

產品來源：`shared/app/ZZZ54Score_v70_Source.html`，本輪只讀。

已讀取原始函式：
- `syncDesktopDiskSave()`
- `queueLinkedFileWrite()`
- `flushPendingSaves()`
- `savePrefs()`
- `saveStorage()`

重點：
1. `saveStorage()` 的 Browser Box `localStorage.setItem` 失敗只呼叫警告；沒有把失敗結果回傳給呼叫者，之後仍呼叫 `savePrefs()`。
2. `savePrefs()` 的 Prefs 寫入失敗也只警告；之後仍呼叫 `syncDesktopDiskSave()`。
3. `syncDesktopDiskSave()` 對 Linked writer 使用 250ms debounce，沒有把首次寫入結果直接回傳給 bind callback。
4. `queueLinkedFileWrite()` 會 await createWritable／write／close；失敗時嘗試 abort 並把 `linkedFileSaveLastOk` 設為 false。
5. `flushPendingSaves()` 在非 blocked 路徑先重設部分結果旗標，再同步／等待 Native 與 Linked chain；blocked 路徑會清除 timer，但現有結果旗標是否屬於本次 attempt，必須獨立判定，不能把舊成功值當成本次成功。

既有生產函式合成測試：
- `docs/testing/2026-12-21-v71-save-flush-runtime-harness.mjs`
- Blob SHA：`1caedef2a322f5a0146dfdbe25b8ee6a0022d2d2`
- 它以 Node VM／合成 Storage、Native Promise、Linked handle 觀察下列已知問題：
  1. Browser setItem 失敗仍可能讓 flush 回傳 true。
  2. blocked-after-previous-success 情境可能沿用先前成功旗標。
  3. 只有 Browser storage 時，flush true 無法表達 Native／Linked 是否成功。
  4. 沒有可用目的地時，flush 仍可能回傳 true。
  5. Native Promise 永久 pending 時，flush 沒有 deadline。
- 該 harness 將這些記錄為 expected failure observations；這不是修復，也不是實機驗收。
- 這些既有證據比新 PoC 更接近產品實際函式，本輪不重複建立同類測試。

## 6. CI 接線狀態

- Workflow：`.github/workflows/v71-aud01-aud02-audit.yml`
- Blob SHA：`1696c7f640a416387a15073e1e3bb4a1b38791cd`
- Workflow 已執行正式結果模型 harness、save/flush runtime harness、combined destination fault harness、CB-01 callback、CB-05／CB-06 callback 與 exact save-chain integration harness。
- 新建 PoC 不在 workflow path filter，也未納入 workflow step；本輪沒有宣稱 PoC 已由 GitHub Actions 驗證。
- 本輪沒有新增 CI run 證據。

## 7. 判定與下一步

### 已完成
- 回讀 7-13 歷史交接與 7-12 接續報告。
- 重新核對 branch／main／compare／產品 SHA。
- 確認 main 落後兩個提交是同一份文件的加入與 revert，不應因此覆蓋工作分支。
- 找出 PoC 對「成功＋未嘗試」的錯誤總結，已修正並提交。
- 找到 Repository 已有更完整的權威結果模型與正式保存鏈合成測試，避免重複造輪子。

### 尚未完成
1. 將正式結果模型逐一映射到產品實際 Browser／Native／Linked 寫入回執，特別是 Browser key 的 setItem 結果。
2. 將每次 flush 建立獨立 attempt identity，確保 blocked／not_attempted 不沿用上一次成功狀態；目前只存在模型／測試證據，產品未修。
3. 定義 Browser-only、無目的地、Native pending deadline 的可觀察狀態；close gate／deadline 仍受 WP-24 正式政策約束。
4. 依核定政策才能決定部分成功後是否繼續其他目的地、如何提示、是否 rollback。
5. 真實 Chromium／Edge FSA、Windows／WebView2 與實體磁碟 durability 仍需操作者實機測試。

### 禁止越界
- 不修改產品 HTML／Builder／BAT／EXE。
- 不更改存檔 schema 或玩家資料。
- 不擅自選定 WP-18／WP-24 尚未明確的來源權威、rollback、deadline／cancel、Empty Box 或 P0 §9.6 unknown-field policy。
- 不 merge main、不部署、不發布 Google Sites。
- v70 FIX8 維持唯讀。

## 8. 寫入呼叫點補充核對（產品原始碼唯讀）

本輪另讀取產品 L4700–4790、L7820–7870、L8020–8110、L9000–9080：

| 路徑 | Browser 寫入行為 | 後續 UI／同步行為 | 結果是否逐項回傳 |
|---|---|---|---|
| saveNotes | NOTES setItem 失敗只警告 | 仍呼叫 syncDesktopDiskSave | 否 |
| savePortraits | PORTRAITS setItem 失敗只警告；超過長度門檻時只提示 | 仍呼叫 syncDesktopDiskSave | 否 |
| saveStorage | BOX setItem 失敗只警告；接著呼叫 savePrefs | savePrefs 寫 PREFS 後呼叫 syncDesktopDiskSave | 否 |
| JSON import | BOX／NOTES／PORTRAITS／PREFS／LANG 分別 setItem；catch 後繼續 | 最後仍可能 syncDesktopDiskSave，並顯示匯入成功 | 否 |
| Linked bind | import 後先嘗試 Browser recovery writes，再設定 linkedFileHandle、呼叫 saveStorage | 緊接著顯示「已讀取並綁定」 | 否；callback 不 await 首次 Linked close |
| Native hydrate | 依資料區塊逐項刷新健康的 Browser cache；catch 後繼續 | Native read/apply 成功旗標與 Browser cache 寫入結果分離不足 | 否 |

這表示結果模型不能只包住 `flushPendingSaves()`：匯入／hydrate 的 Browser recovery writes 發生在各自 callback 內，且目前失敗會被 catch 後吞掉；若要如實顯示 Browser／Native／Linked 結果，必須在這些原始呼叫點取得每個 key 的 write outcome。此處是靜態程式碼觀察，尚未修改產品，也未推定部分失敗後應 rollback 或停止其他目的地。

## 9. 本輪結束時的保護與驗收界線

- 唯一產品 HTML Blob SHA 仍為 `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`；本輪沒有產品 diff。
- v70 FIX8 唯讀；Builder／BAT／EXE 未修改。
- 本輪只有 PoC 與稽核文件 commit；PoC 未接入 workflow，未宣稱 CI PASS。
- 未執行真實 Chrome／Edge picker、FSA permission、Windows／WebView2 或實體磁碟 durability。
- 未接觸玩家正式存檔；未 merge、deploy、publish 或修改 Google Sites。

## 10. 修正後分類規則的局部執行檢查

- 使用 Node.js 對修正後的 summary 分類規則執行 5 個獨立斷言：
  1. succeeded + not_attempted → incomplete。
  2. succeeded + failed → partial_failure。
  3. 所有適用目的地 succeeded → all_applicable_succeeded。
  4. 全部未嘗試且另一項 not_applicable → not_attempted。
  5. pending + succeeded → pending。
- 結果：5 個局部斷言 PASS。
- 限制：這是對分類規則的局部執行檢查，不是對 GitHub 上整份 PoC 檔案執行 node --test，也不是 CI 或產品整合測試；PoC 仍未接入 workflow。

## 11. CB-01 既有 callback harness 的逐 key 覆蓋確認

另回讀 `docs/testing/2026-12-23-v71-CB01-production-callback-vm.test.mjs`，Blob SHA：`1ff21aebfc48d380f122a2636edd11115f75325f`。

- CB01-P02 已確認 Browser Box QuotaExceededError 後仍繼續 desktop sync 並顯示匯入成功。
- CB01-P06 確認完整 payload 會嘗試每個 supplied Browser section。
- CB01-P07 對 BOX／NOTES／PORTRAITS／PREFS／LANG 各自注入寫入失敗，並斷言後續寫入／sync／成功 toast 仍會發生。
- 這些案例 PASS 的意義是「測試成功重現目前行為」，不是「部分失敗處理正確」。
- 因此下一個實質缺口不是再做一套逐 key 故障注入，而是讓正式產品 callback 收集每個 setItem 的 outcome，並在政策核定後依 outcome 決定 UI 成功／部分成功／失敗狀態。

## 12. 下一個實機步驟已整理成負責人可直接照做的操作單

新增：`docs/testing/7-13_隔離Chromium實機測試操作單.md`
- Blob SHA：`0b15d26b865c5481b81c224eb04f4be9e4d1d6fd`
- Commit：`5e317fd58b6d8d394f16edc91ca4f9717772847b`
- 明確列出操作者、操作位置、BAT 檔名、下載分支 ZIP 的位置、雙擊方式、前檢停止條件、CR-02 至 CR-05 操作、回傳檔案及禁止事項。
- 不要求負責人修改程式或手動執行 PY；只需雙擊 BAT，並回傳兩份 metadata／人工觀察紀錄。
- 此操作單是待執行交接，不代表已經有人在 Windows 上執行或通過。

## 13. 既有 GitHub Actions 證據再次回讀（不是本輪新跑）

### 隔離 Chromium runner 靜態契約
- Run #96：ID `51128912746`，執行 commit `a89521f973cf3553a6ae2dd8c48fc900dd3d00b8`，SUCCESS。
- `Validate isolated Chromium FSA runner syntax`：SUCCESS。
- `Validate isolated Chromium FSA runner and production contract`：SUCCESS。
- Artifact ID：`17575244973`；SHA-256：`978a076e6139f838c67245ea9f6cec1d830926b93c4044ab18034a5c0542b975`。
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51128912746

### 保存鏈整合與目的地結果模型
- Run #122：ID `51409953102`，執行 commit `bbeb4f1e859c068a5d98bf4ef63d3b3d6a4246a5`，SUCCESS。
- Save/flush、combined Browser／Native／Linked、WP-18／WP-24 result model、CB-01、CB-05／CB-06 callback、exact production save-chain integration 等步驟均 SUCCESS。
- Artifact ID：`17695900515`；SHA-256：`eb59d122f21b3b98aa9c92dd6f68d895d56ebf4a4038eb4e5d21fee7afc61beb`。
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51409953102

兩次都是歷史 CI 證據，不是本輪 HEAD 的新執行；Run #96 的 static runner PASS 不等於真實 Chromium picker／FSA 實機 PASS，Run #122 的 save-chain PASS 也不代表目前已修復已知 expected-failure observations。

## 14. flush boolean 的語意缺口

再核對 `flushPendingSaves()` 的回傳型態：目前只回傳 boolean。它至少把下列不同情況壓成同一個 `true`：
- shared snapshot 模式下直接 return true（實際上不需要寫入）；
- 只有 Browser localStorage 可用且 Browser 寫入已在其他同步函式完成；
- 沒有 Native／Linked 目的地，但旗標仍維持 true；
- Native／Linked 實際寫入鏈成功。

既有模型 G02 已有 `readonly_no_write_required`，但產品端目前沒有對應的結構化結果回執。未來若要讓 UI 如實區分「不需要寫入」與「保存完成」，不能只沿用 boolean。這是結果契約的靜態差異，不代表本輪已修改或核准產品提示方式。

## 15. 對照結果契約提案後，模型仍有一個覆蓋缺口

回讀 `docs/planning/2026-12-21-v71-WP18-WP24-per-destination-result-contract-proposal.md` 的 §3–§5 後確認：提案除了 destination status，還明確列出 memory 狀態 `not_attempted／applied／rolled_back／failed`，並要求 memory apply 與各目的地持久化結果分開記錄。

目前模型 harness 的 `createAttempt()` 只有初始化 `memory: 'not_attempted'`；`transition()` 與既有 R01–R15／G01–G04 測試沒有實際轉換或驗證 memory 狀態。因此目前「目的地結果模型」測試不等於整份操作結果模型已完整。

下一步若繼續擴充，應只在測試模型層補 memory 狀態轉換與交叉組合案例（例如 memory applied + Browser failed、memory rolled_back + all destinations not_attempted），不改產品 rollback 行為、不更改 WP-18／WP-24 政策，也不寫入玩家 payload。

## 16. 記憶體套用狀態模型補強（測試層）

已擴充既有結果模型 harness：
- 檔案：`docs/testing/2026-12-21-v71-WP18-WP24-result-contract-model-harness.mjs`
- 修改 Commit：`ab86da397c3528292112005d6c589953455743da`
- 新 Blob SHA：`fd2da3d4c49dd1e3ac9f5acb1683ee8d027ad33e`
- 新增 `setMemoryOutcome()`，只允許 not_attempted → applied／rolled_back／failed，以及 applied → rolled_back；不觸碰產品記憶體或玩家資料。
- 新增 M01–M04：memory applied + Browser partial failure、memory rolled_back + destinations not_attempted、memory failed + destinations not_attempted、禁止覆寫 terminal memory outcome。
- 本機 Node 對等規則的 4 個局部斷言 PASS；未在本輪執行整份 Repository harness。
- 查詢此 commit 的 GitHub Actions push run 未取得新 run；不得宣稱 CI PASS。Workflow path filter 有包含此 harness，但 GitHub 透過 API 建立內容的提交未觀察到自動觸發，後續需確認觸發機制或由有權限者手動 dispatch。

這項補強只定義可觀察狀態，不決定 memory rollback 何時發生，也不修改產品行為。

## 17. 本輪新增 memory 模型後的 CI 原始 Artifact 已回讀

- Run #150：ID `51423583698`，執行 commit `ab86da397c3528292112005d6c589953455743da`，SUCCESS。
- 正式結果模型 harness：**23/23 PASS、0 FAIL**；Artifact 內 `result-contract-model.log` 已逐項回讀，確認 M01–M04 均執行成功。
- Artifact ID：`17700926901`；大小 12,091 bytes；SHA-256：`13acaeed7dac8d71970d3a0aaefae60afd47781b351b9246069f398cfd08673d`。
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51423583698
- Artifact ZIP 已下載；本機重新計算 SHA-256 與 GitHub digest 完全一致；已讀取其中 `result-contract-model.log`、`save-flush-runtime.log`、`combined-destination-runtime.log`、`json-import-runtime.log`、`linked-bind-runtime.log`、`native-hydrate-runtime.log` 等原始 log。
- 重要界線：整個 workflow SUCCESS 不等於已知缺陷修復。Artifact 仍明確記錄 save/flush 5 個 expected failure observations、combined destination failure、JSON import success-after-Browser-write-failure、Linked bind partial failure、Native hydrate Browser recovery write failure，以及 Empty Box 2 個 expected failures。這些失敗觀察保留為現況證據，未被 23/23 模型測試 PASS 抵銷。

## 18. Chromium launcher Python 版本檢查修正與兩次 CI 驗證

發現 runner 使用 `Path | None` 型別語法，最低需求為 Python 3.10；原 BAT 只檢查「有沒有 Python 3」，未先檢查版本，舊版 Python 可能在啟動後才因語法錯誤中止。

已修正：
- `docs/testing/run-v71-isolated-chromium-fsa.bat` 增加 Python 3.10+ 版本檢查；低於 3.10 會明確停止，不會啟動 runner。
- BAT Blob SHA：`ea9dad48df3fe05d792529edcefcbf47463b8848`。
- `docs/testing/2026-12-23-v71-isolated-chromium-fsa-static-contract.test.mjs` 新增版本檢查斷言；Blob SHA：`66d9e70db4aec73de3671715e491a6200374917a`。

CI：
- Run #151：ID `51423847149`，commit `7862700bd98c04fdf6a82f5fd3e3bc193461ce0c`，SUCCESS；Artifact ID `17699673821`；SHA-256 `94aabfeb2310fabce4a21a68afcaec5983968cefc277077c469988467bc77983`。
- Run #152：ID `51423864599`，commit `b351bb128797c212d4153c71d1e3cdeeb4360970`，SUCCESS；Artifact ID `17701436505`；SHA-256 `ee8d4f4356520c50cf1213cef1e63e7831bffcd519759a1162d1f266075f178f`。
- Run #152 Artifact 已下載並重新計算 SHA-256，與 GitHub digest 一致；其中 result-contract-model.log 再次確認 23/23 PASS。
- Run #151／#152 的 runner syntax、isolated Chromium static contract、完整 audit workflow 與最後 exit-code gate 均成功。
- 這仍是靜態／CI 驗證；未在負責人 Windows 電腦實際執行 BAT，未完成 CR-01 至 CR-05 真實瀏覽器測試。
