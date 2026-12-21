# v71 WP-18／WP-24：單次 flush Native 呼叫次數與 Browser 寫入結果稽核

- GPT 對話編號：7-4
- 記錄時間：2026-12-21 22:30 UTC+8
- Repository：SRVSZiwei/zzz-54score-aitoai
- Branch：audit/w0-rupture-delta-continuation-2026-12-21
- 本報告性質：Node 22／GitHub Actions synthetic runtime evidence；不是實機驗收。

## 1. 稽核問題

本輪拆分兩個證據問題：
1. 單獨呼叫一次 flushPendingSaves() 時，Native write 是否被呼叫多次？
2. Browser localStorage 的 setItem 失敗時，是否能準確區分該 key 的 write attempt 與 sibling key 的 write success？

## 2. Harness 修正

在 docs/testing/2026-12-21-v71-WP18-WP24-combined-destination-fault-harness.mjs：
- 新增 preSave 控制，single-flush-native-call-count 不先呼叫 saveStorage()。
- 新增 successfulWrites，只在 synthetic setItem 未 throw 時記錄。
- selective Browser failure assertion 改為要求 synthetic-box 不在 successfulWrites，且 synthetic-prefs 在 successfulWrites。
- Harness Blob SHA：7b62aaa5d6e86b5504523a20e47e9ca87916bc07。

## 3. 實際測試結果

### 3.1 單次 flush

Node 22 runner 輸出：
- flushResult=true
- order=["native-write"]
- Native write call count=1

結論：單次 flush 只呼叫一次 Native write。combined scenarios 中先前觀察到的兩次 native-write，來自 harness 先呼叫 saveStorage() 再呼叫 flushPendingSaves()，不能當成單次 flush 重複呼叫的證據。

### 3.2 Browser selective failure

Run 64 的 combined Browser／Native／Linked failure case：
- writes=[synthetic-box, synthetic-prefs]：代表兩個 setItem 都曾被嘗試。
- successfulWrites=[synthetic-prefs]：代表 Box setItem throw，prefs sibling key 寫入成功。
- Native write rejected，desktopDiskSaveLastOk=false。
- Linked close rejected，linkedFileSaveLastOk=false，且呼叫 abort。
- flushResult=false。

結論：Browser Box failure 與 sibling prefs success 已由獨立成功集合直接證實。舊 harness 僅有 writes attempt list，證據不足；本輪已修正並補測。

## 4. GitHub Actions 證據

- Run 63：50821457146；completed/success；checkout 764e84b1b04511c456cf9569fc4ccf2cfeb0ad30。單次 flush call-count control 通過，但 Browser success accounting 尚未修正，因此不作最終 partial-write 證據。
- Run 64：50822416387；completed/success；Job 156848128786；checkout 831a102a27f3d644fb1f00665ff8be47cb6d12b3。
- Run 64 URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50822416387
- Artifact ID：17446998021；6,756 bytes。
- GitHub artifact digest：sha256:3f2bb3860794f1474ab36509c46f9288f4058e03ab1b9915771c7f1ef068d98f。
- ZIP 已下載並列出 10 個 log；本地 sha256sum 與 GitHub digest 一致。

Run 64 其他測試：AUD-01／02 30 tests（20 expected failures、10 controls）；Empty Box 2 expected failures；Native hydrate Browser-write 1 expected failure；Linked bind blocked-section 3 expected failures；Linked write／close／abort 6 passes；Save/flush 9 cases（5 expected failures）；Python production save guard 24 PASS；Node HTML static guard PASS。

## 5. 最新檔案與版本基線

- Run 64 checkout commit：831a102a27f3d644fb1f00665ff8be47cb6d12b3。
- Run trigger commit：9cf70dd927df92568dac0eddb9525c9bcdbaf3ff。
- main HEAD：8f1a43d76c5a8be6b35e49719de00e7ff359b645。
- Branch compare：ahead 620／behind 2（備份提交前）。
- Product HTML Blob：d9d9f0b2b5c823fb6245699c5b11b8407ae82dee（未修改）。
- Builder Blob：a54a223f6728a0a89d06b3b97fec646f521b13e6（未修改）。
- DECISIONS Blob：0f32a703c98cbb0969e9d0e0db5498f7669a6964（未修改）。
- Worklog Blob：af88335fafee874e56385a0dd87d41861d4c8227。

## 6. 尚未修復／未核定事項

- Browser setItem failure 仍未納入 flush result；stale last-ok flags、no destination false success、flush Promise 無 deadline 仍存在。
- JSON import、Linked bind、Native hydrate 的 Browser recovery copy failure 仍缺完整 per-destination result contract。
- WP-18 source authority/revision、WP-24 destination result/close policy、Empty Box destructive confirmation、P0 §9.6 unknown role/field policy 均未核定。
- 未修改產品 HTML、Builder、BAT、EXE、玩家資料；未修改 main；未 merge；未部署 Google Sites。
- 未做 Chromium／Windows／WebView2、真實 localStorage、File System Access API、實際磁碟與 close timing 實機測試。
- 進行 Google Sites 線上檢驗前依 D-026 必須先交接 1-2（Gemini Hydrogen），並通知專案負責人。

## 7. 驗收分類

- 已完成：Harness 修正；Run 64 執行成功；單次 flush Native call count=1；Browser Box attempt failed／prefs successful 已直接觀察；artifact digest readback。
- 靜態／runner：AUD-01／02、Python save guard、Node HTML static guard。
- 尚未完成：產品層缺陷修復及各目的地結果模型。
- 尚未驗證：真實瀏覽器、Windows、WebView2、實際磁碟與 close timing。

