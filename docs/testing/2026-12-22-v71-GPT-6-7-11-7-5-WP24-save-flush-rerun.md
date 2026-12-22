# GPT-6 7-11｜7-5 WP-24 Save／Flush 故障矩陣重跑紀錄

- 紀錄時間：2026-12-22（台灣時間 UTC+8）
- Repository：SRVSZiwei/zzz-54score-aitoai
- Branch：audit/w0-rupture-delta-continuation-2026-12-21
- 本輪目的：依使用者「7-5GO」重新執行既有 7-5 save／flush fault matrix；不改產品 callback 或保存政策。
- 證據性質：Node VM 執行產品 HTML 擷取函式，搭配 synthetic localStorage、Native Promise、File System Access mock；不是實機驗收。

## 1. 本輪基線與來源

- 本輪開始 HEAD：a5248a23105658196a5a26d058d37e660db7f7d7（7-11 開始備份 commit）
- main HEAD：8f1a43d76c5a8be6b35e49719de00e7ff359b645
- Product HTML Blob：d9d9f0b2b5c823fb6245699c5b11b8407ae82dee
- Save／flush runtime harness Blob：1caedef2a322f5a0146dfdbe25b8ee6a0022d2d2
- Combined destination harness Blob：7b62aaa5d6e86b5504523a20e47e9ca87916bc07
- Workflow：.github/workflows/v71-aud01-aud02-audit.yml
- Trigger marker 僅追加本輪 rerun 註記，未改測試邏輯。

## 2. GitHub Actions rerun

- Run ID：51052312216
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51052312216
- Job ID：157627242201（audit）
- Checkout／Head SHA：89113cb38fca05d6c97cc637ad89101ac99e4669
- Workflow：completed／success
- 所有 18 個 job steps completed／success。
- 全部 11 個 exit-code gates 均為 0：AUD-01／02 probes、Python suite、Node suite、Empty Box、Native hydrate、Linked bind、Linked write、Save／flush、Combined destination、JSON import、Result contract model。
- Artifact ID：17544662101
- Artifact name：v71-aud01-aud02-audit-89113cb38fca05d6c97cc637ad89101ac99e4669
- Artifact size：8,657 bytes
- ZIP digest：sha256:db843adafc20e4c11819d874e0a4b84b50c183b70f7b3be0ae5bab5d366b3c39

## 3. 7-5 Save／Flush 9 個 runtime cases 重跑結果

| Case | 本次觀察 | 判讀 |
|---|---|---|
| browser-only-success | Browser Box／prefs setItem 均成功；flush true；無 Native／Linked event | Boolean true 不包含逐目的地結果 |
| browser-only-write-failure | 兩個 Browser setItem 均 throw；2 warnings；flush true | Expected failure：Browser 失敗未納入 flush |
| blocked-after-previous-success | 本次沒有 Browser writes；沿用 prior lastOk；flush true | Expected failure：前次成功狀態污染本次結果 |
| no-usable-destination | Browser Box／prefs 寫入皆 throw；Native／Linked absent；無外部 write event；flush true | Expected failure：沒有成功目的地仍回報 true |
| native-write-false | Native write_save 回傳 false；flush false；Native lastOk false | 控制：明確失敗可回報 |
| native-write-reject | Native Promise reject；flush false；Native lastOk false | 控制：拒絕可回報 |
| native-write-pending | 35ms 外部觀察窗口內 flush pending；釋放 Promise 後 eventual true | Expected failure：HTML flush 本身無 deadline |
| linked-debounce-flushed-before-close | createWritable → write → close；flush true | 控制：mock close 成功 |
| linked-close-reject | createWritable → write → close → abort；flush false | 控制：close failure 與 abort cleanup |

結果：9 cases；5 expected-failure observations；4 controls。35ms 僅是 harness 的外部觀察窗口，不是產品 timeout，也不是 Builder 12 秒 close guard 的實機測量。

### 3.1 Native call count 的必要區分

同一輪另跑 combined harness 的 single-flush-native-call-count：
- 沒有先呼叫 saveStorage（preSave=false）。
- 單獨呼叫一次 flushPendingSaves()。
- order=[native-write]，Native write call count=1，flushResult=true。
- SINGLE_FLUSH_NATIVE_CALL_COUNT_PASS。

因此，9-case harness 中 native-write-false／reject／pending 的 order 出現兩次 native-write，是該 fixture 先呼叫 saveStorage()，再呼叫 flushPendingSaves() 的結果；不能解讀成單次 flush 重複呼叫 Native。單次 flush 已有獨立 1 次呼叫控制證據。

## 4. Combined Browser／Native／Linked 故障矩陣重跑

兩個 combined cases 均觀察到 Native write reject、Linked close reject，Linked cleanup 依序 abort，最終 flush false。

- Case A：Browser Box／prefs 均成功；Native false、Linked false。
- Case B：Browser Box setItem throw，prefs sibling 成功；writes=[synthetic-box, synthetic-prefs]、successfulWrites=[synthetic-prefs]；Native write reject；Linked close reject 並 abort；flush false。
- COMBINED_SUMMARY：2 isolated cases／2 expected-failure observations。

這再次保留 attempted writes 與 successful writes 的差異；不把 Browser Box failure 誤判成整個 Browser 儲存都失敗，也不把 prefs sibling success 當成 Box success。

## 5. 本輪整合判讀

1. Browser localStorage setItem failure 仍未納入 flush Boolean。
2. blocked 本次可能繼承前次 lastOk，產生 false-positive success。
3. Browser 寫入皆失敗且沒有 Native／Linked destination 時，flush 仍可能 true。
4. Native false／reject 可回報 false；單次 flush 獨立呼叫 Native write 一次。
5. Native Promise pending 時，HTML flush 沒有自身 deadline；35ms 只作為外部觀察窗口。
6. Linked debounce 可由 flush 提前排入並等待 mock close；close reject 會 abort 並回報 false。
7. Combined failure case 可同時呈現 Browser Box failed、prefs succeeded、Native failed、Linked failed，證明單一 Boolean 無法保留完整部分成功狀態。

## 6. 正式政策及保護界線

- WP-15 unknown role／field policy 未核定。
- WP-18 source authority／revision／conflict policy 未核定。
- WP-21 ordering 未核定。
- WP-24 close gate／deadline／cancellation、Browser-only／no-destination／readonly 語意未核定。
- Empty Box clear confirmation 未核定。
- 本輪不以測試結果代替負責人核准，不新增 production adapter。
- 未修改唯一產品 HTML、Builder、BAT、EXE、v70 FIX8、main、Google Sites、玩家資料或 save format；未 merge、未部署。
- 未執行真實 Chromium／Windows／WebView2／localStorage quota／Native bridge／File System Access API／實體磁碟測試。
- 線上實機測試仍依 D-026 先交接 1-2（Gemini Hydrogen）並通知專案負責人。

## 7. 驗證分類

- 已完成：7-5 既有 save／flush 9 cases rerun；combined 2 cases rerun；single-flush Native call count=1；Actions 11 個 exit-code gates 全部 0；artifact metadata 已讀回。
- Runtime mock：上述產品函式在 Node VM + mock APIs 的控制流程證據。
- 靜態／model：同一 workflow 其餘 static／Python／model suites；不得與 runtime mock 混稱實機。
- 尚未完成：產品缺陷修復、V3 adapter integration、正式保存政策核定。
- 尚未驗證：任何真實瀏覽器／Windows／WebView2／實體磁碟情境。
