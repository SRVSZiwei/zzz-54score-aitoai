# v71 多目的地存檔入口 regression probes 執行結果

- GPT 對話編號：GPT-6 7-3
- 日期：2026-12-21（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 測試 Commit：`1b6e55c2520d1f93e861de83aa745d8567f390a4`
- 唯一產品 HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- DECISIONS Blob：`0f32a703c98cbb0969e9d0e0db5498f7669a6964`
- 性質：只新增／調整測試探針及測試結果文件；未修改產品 HTML、Builder、BAT、EXE 或玩家資料。

## 1. Regression probes

測試檔：
`docs/testing/2026-12-21-v71-7-2-AUD01-AUD02-regression-probes.py`

測試檔 Blob SHA：`d37114e4cb568e9733250802c5e02f80b8ee3218`

新增四項 expected-failure probes：
1. Native hydrate 的 Browser cache setItem 失敗，沒有獨立目的地結果。
2. Linked bind 在其他 section corruption flags 尚未解除時，仍可能啟用 linked handle。
3. Linked bind 成功提示沒有等待確認寫入，也沒有明確唯讀狀態契約。
4. flush 沒有區分 Browser-only persistence 與 no destination。

新增一項 control：
- linked write path 目前會 await write／close，失敗時嘗試 abort。

## 2. 測試工具自身漏測修正

第一次執行 Run `50788075344`（Commit `ded75f161a056c6c654a9eb3a8f636d024e28c5b`）雖然 workflow success，但 log 顯示仍只有原本 25 tests／16 expected failures。追查發現新增測試類別被追加在 `if __name__ == "__main__": unittest.main()` 之後，導致 unittest.main 啟動時尚未載入該類別。

已將 main block 移至測試檔最後，並以新 Commit 重跑。第一次 run 不作為新探針通過證據。

## 3. 正式執行結果

GitHub Actions：
- Run ID：`50788159923`
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50788159923
- Job ID：`156731367368`
- Checkout SHA：`1b6e55c2520d1f93e861de83aa745d8567f390a4`
- Runner：Ubuntu 26.04.1
- Python：3.12.16
- Node：v22.24.0
- Artifact ID：`17432606322`
- Artifact ZIP SHA-256：`36f3cd5b733ded89ef00b942cab552a1b704fcb9372557da031a2342894ab846`

結果：
- AUD-01／AUD-02 regression probes：30 tests；20 expected failures；10 controls passed；exit 0。
- Python production save guard：24 tests PASS；exit 0。
- Node HTML static save guard：PASS；2 inline scripts parse、9 team-slot fixtures、4 C1 variant pairs、8 same-variant keep callsites。
- Actions job／workflow conclusion：success。
- Runner log 仍有 Builder ENTRY_TEMPLATE 的 invalid escape SyntaxWarning（`\\Z`、`\\_`）；未造成測試失敗，屬既有 Python template 相容性提醒，非本輪存檔測試通過證據。

四項新增 expected failures 均實際被 unittest 執行並如預期失敗；linked write close／abort control 通過。Expected failure 代表已重現的靜態缺口，不是產品修正完成。

## 4. 決策核對

讀取 `docs/planning/2026-12-21-v71-historical-decisions-and-defect-tracking-master-register.md`：
- WP-18 權威來源與 revision 仲裁仍明確待負責人核定。
- 空 Box 匯入／清空確認政策仍列為需原始對話或負責人重新核定。
- WP-24 要求將 flush 本次保存狀態與是否安全關閉分離。
- D-026 已決定：Google Sites 線上檢驗前先交接 1-2（Gemini Hydrogen），並告知負責人。
因此本輪只補探針，未更動任何產品政策或程式。

## 5. Repository 最終狀態

- 分支相對 main：ahead 536／behind 2，diverged。
- HTML／Builder／DECISIONS Blob SHA 與本輪起始基線相同。
- v70 FIX8 唯讀，未觸碰。
- Google Sites 未部署；沒有線上網站實機測試。
- 未進行瀏覽器、Windows、WebView2、File System Access API 權限／quota／磁碟滿／close 失敗故障注入。

## 6. 驗收界線與下一步

已完成：
- 30 項 regression probes 已在正確載入順序下執行。
- 20 項 expected failures、10 項 controls 的數量已由 Actions log 核實。
- Python 24 tests、Node HTML static suite 均通過。
- 原始 log 與 artifact 已上傳並保留。

尚未完成：
- Empty Box 的原始 localStorage bytes／SHA 不變目前仍是待實作產品政策與 runtime harness 的驗收要求；本輪既有兩項 empty Box tests 仍是靜態 expected failures，不能宣稱已做實際 SHA 前後測。
- F-17-02／F-20-02 的瀏覽器實際故障注入。
- WP-18／WP-24 正式政策核定。
- Windows／WebView2 實機及 D-026 線上交接。

下一步：將 empty Box 測試提升為可控瀏覽器 runtime fixture，使用虛構測試資料記錄 import 前後 STORAGE_KEY 原始 bytes／SHA-256；並為 native hydrate／linked bind 加入 mock localStorage 與 File System Access API 的可執行狀態測試。不得修改產品程式，直到相關保存政策核定。


## 7. Empty Box 隔離 runtime SHA harness（追加執行）

新增測試工具：
- `docs/testing/2026-12-21-v71-empty-box-runtime-harness.mjs`
- Blob SHA：`f1cd26035a5a86ca6d93112f2707615eaa1290ab`
- 以 Node VM 執行從唯一產品 HTML 擷取的實際 JSON import callback；Browser document／localStorage 以隔離 mock 提供，僅使用 synthetic player data。
- 不修改產品 HTML，不是完整瀏覽器實機測試。

GitHub Actions：
- Run ID：`50788568694`
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50788568694
- Job ID：`156732724985`
- Checkout SHA：`0b064c48078144db04883806dfa4dbd0f2f977fd`
- Artifact ID：`17430614897`
- Artifact ZIP SHA-256：`5b812050777e3aa448acadd07112728e04b986401c6f1609324b06c274918d53`

實際 SHA 結果：
- Box-only `{}`：原始 STORAGE_KEY SHA-256 `301ef8405923f7ce528d0db76e25fc7dcda159001fa9f71e4ec042c007d57d5c`；匯入後 SHA-256 `44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a`；原始非空資料被改成 `{}`。
- Full payload `{"box":{}}`：同樣由上述原始 SHA 變成空物件 SHA，原始非空資料被改成 `{}`。
- Summary：2 runtime cases；2 expected failures；0 passes。

這是隔離 Node VM 對實際產品 callback 的動態測試，證明兩種 empty Box 匯入目前都會改寫 Browser STORAGE_KEY。它不是實際 Chromium localStorage／使用者瀏覽器環境驗收；不能擴大宣稱為 Windows／WebView2 或 Google Sites 驗收。

同次 Actions 亦再次確認：AUD probes 30 tests／20 expected failures／10 controls；Python 24 PASS；Node HTML suite PASS；全部 exit 0，workflow conclusion success。

## 8. 最新後續工作

1. 把同一種隔離 VM harness 延伸至 Native hydrate：mock `localStorage.setItem` throw，觀察 Browser destination failure 是否有獨立結果（目前預期缺口）。
2. 延伸至 linked bind：其他 section blocked 時，驗證 handle activation、成功提示及 linked write queue 的實際控制流。
3. 對 linked write／close 失敗與 abort 進行 mock promise 故障注入。
4. WP-18／WP-24／empty Box 政策仍待負責人核定；不得改產品行為。
5. 完成隔離測試後，才安排瀏覽器／Windows／WebView2 實機驗收。


## 9. Native hydrate Browser destination failure 隔離 runtime（GPT-6 7-3 追加）

新增 harness：
- `docs/testing/2026-12-21-v71-native-hydrate-runtime-harness.mjs`
- 最終 Blob SHA：`c52121c50ba0d9ae1336ee2cdadae4d49786cc8c`
- 直接從唯一產品 HTML 擷取 `const hydrateFromPywebview` 真實 callback，Node VM 執行；以 synthetic native payload 與 mock localStorage 提供故障注入。
- Browser `localStorage.setItem` 對 Box／notes／portraits 三次全部 throw synthetic SecurityError。

最終 Actions：
- Run ID：`50792094091`
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50792094091
- Job ID：`156744601640`
- Checkout／HEAD SHA：`ad1fc5eb66bf0a816bb33b42c5d223b1ad2b2712`
- Artifact ID：`17432794338`
- Artifact ZIP SHA-256：`094f916f5bcbc70e28ab9a14b5a07e31ebe857fe6dccf508d1392b6ac6b7fd42`
- Workflow conclusion：success。

隔離 runtime 實際結果：
- 三次 Browser `setItem` 都 throw，僅出現一般 warning。
- Native hydrate 最後仍記錄 `HYDRATE_DONE ok=true;absent=false`。
- 隨後呼叫 `syncDesktopDiskSave()` 一次。
- 沒有任何獨立 Browser destination result（harness 觀察到 `structuredDestinationResult=false`）。
- 1 runtime case；1 expected failure；0 passes。

結論：目前 Native hydrate 的「Native payload 讀取／驗證成功」與「Browser cache 寫入成功」未被分離成可觀察的目的地結果。Browser cache 寫入失敗不會把 `nativeSaveReadOk` 改為 false，亦不會阻止 finally 後續 sync。這是對實際產品 callback 的 Node VM 隔離動態測試，不是 Chromium、Windows、WebView2 或使用者瀏覽器實機驗收；不得擴大解讀成 Native 寫入必然成功。

同次完整 workflow：
- AUD probes：30 tests；20 expected failures；10 controls passed。
- Empty Box harness：2 runtime cases；2 expected failures；0 passes（既有兩種空 Box 匯入仍破壞 Browser STORAGE_KEY）。
- Native hydrate harness：1 runtime case；1 expected failure；0 passes。
- Python production save guard：24 tests PASS。
- Node HTML static suite：PASS（2 inline scripts parse、9 team-slot fixtures、4 C1 variant pairs、8 same-variant keep callsites）。
- 全部 harness exit code 0，Actions workflow success；expected failures 是缺陷重現，不是產品修復通過。

## 10. 本輪界線與下一步

- 只新增 Native hydrate runtime harness、workflow 執行步驟及 trigger marker；產品 HTML／Builder／BAT／EXE／玩家資料均未修改。
- Branch 仍未合併 main；Google Sites 未部署。
- 下一步：Linked bind 以真實產品 handler 建立 VM harness，驗證其他 section corruption flags 存在時，handle activation、成功提示及 linked write queue 是否發生；再對 linked write／close failure／abort 做 mock promise 故障注入。
- WP-18／WP-24／empty Box policy 仍待負責人核定；本次 GO 不視為政策核准。


## 11. Linked bind corruption-state runtime（GPT-6 7-3 追加）

新增 harness：
- `docs/testing/2026-12-21-v71-linked-bind-runtime-harness.mjs`
- Blob SHA：`37f92ad90ce23c33b622f7229f5c6cfc185da29f`
- 直接擷取唯一產品 HTML 的 `btn-bind-local-save` click callback，以及真實 `saveStorage()`、`syncDesktopDiskSave()` function，在 Node VM 執行。
- 使用合成 Box-only JSON；分別將 notes／portraits／prefs corruption flag 設為 true。

結果：3 runtime cases；3 expected failures；0 passes。

三個情境皆觀察到：
1. linkedFileHandle 被設為新 handle（active）。
2. 顯示「已讀取並綁定本機自動存檔！」成功訊息。
3. 同時顯示資料區塊被封鎖、已暫停自動寫入警告。
4. 真實 saveStorage guard 阻止 Browser localStorage 寫入。
5. 真實 syncDesktopDiskSave guard 阻止 linked write timer／queue 排程。

結論：linked bind handler 會在其他 section 仍 blocked 時，先啟用 handle 並顯示成功；但後續保存 guard 仍封鎖寫入，形成「已綁定成功」與「實際不能保存」的不一致狀態。這是實際產品 callback／guard 的 Node VM 隔離動態測試，非 Chromium／Windows／WebView2 實機驗收。

## 12. Linked write／close／abort 故障注入 runtime

新增 harness：
- `docs/testing/2026-12-21-v71-linked-write-close-abort-runtime-harness.mjs`
- Blob SHA：`f01d4ce578929e73aa8bba96ded6e2182db50c2f`
- 直接擷取產品 `queueLinkedFileWrite()` function，在 Node VM 對 createWritable／write／close／abort 注入合成 Promise 成功與失敗。

結果：6 runtime cases；6 passes；0 failures。

| 情境 | 呼叫順序／結果 | 驗收 |
|---|---|---|
| 正常保存 | createWritable → write → close；lastOk=true | PASS |
| createWritable 失敗 | lastOk=false；warning；沒有 writable 可 abort | PASS |
| write 失敗 | createWritable → write → abort；lastOk=false | PASS |
| close 失敗 | createWritable → write → close → abort；lastOk=false | PASS |
| write 失敗且 abort 也失敗 | abort rejection 被吞掉；lastOk=false | PASS |
| close 失敗且 abort 也失敗 | abort rejection 被吞掉；lastOk=false | PASS |

結論：目前 linked write queue 在隔離測試中能 await write／close，寫入失敗時嘗試 abort，abort 本身再失敗也不會把 linkedFileSaveLastOk 誤設為成功。這是對真實 queue function 的 mock-promise 動態測試，非 File System Access API 真實瀏覽器／磁碟實機測試。

## 13. 本輪完整 Actions 證據

- Run ID：`50793373252`
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50793373252
- Job ID：`156748970410`
- Checkout SHA：`93cfd7ceb78550e5b1f56f6e02baed910060c36c`
- Artifact ID：`17434054121`
- ZIP SHA-256：`d936d4d05df84285000ad22636a44e26ebf45e1c0d8989312ce76a88b8cbd430`
- Workflow conclusion：success。

同次 workflow：
- AUD probes：30 tests（20 expected failures／10 controls）。
- Empty Box：2 runtime expected failures。
- Native hydrate Browser write：1 runtime expected failure。
- Linked bind blocked-section：3 runtime expected failures。
- Linked write／close／abort：6 runtime passes。
- Python production save guard：24 PASS。
- Node HTML static suite：PASS（2 inline scripts parse、9 team-slot fixtures、4 C1 variant pairs、8 same-variant keep callsites）。
- 所有 workflow harness exit code 0；上述 expected failures 是產品缺陷重現，linked write 6 passes 僅表示該 queue 的故障處理控制通過。

## 14. 本輪界線與下一步

- 新增兩個隔離 runtime harness、workflow 步驟及 trigger marker；產品 HTML／Builder／BAT／EXE／玩家資料未修改。
- v70 FIX8 未觸碰；branch 未合併 main；Google Sites 未部署。
- 下一步：盤點 linked bind 的 Browser cache section commit 與 native／linked 目的地狀態契約，並延伸撤權／permission／close timing 的真實瀏覽器驗收前置；產品修正仍需依正式政策核定，不以 GO 取代 WP-18／WP-24 決策。
