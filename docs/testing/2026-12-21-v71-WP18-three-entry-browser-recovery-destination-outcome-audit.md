# v71 WP-18：JSON import／Linked bind／Native hydrate Browser recovery destination outcome audit

- GPT 對話編號：7-4
- 記錄時間：2026-12-21 22:48 UTC+8
- Repository：SRVSZiwei/zzz-54score-aitoai
- Branch：audit/w0-rupture-delta-continuation-2026-12-21
- 性質：Node 22 GitHub Actions runner，執行產品 HTML 中的正式 callback；Storage／Native／File System API 為 synthetic mocks。不是 Chromium／Windows／WebView2 實機驗收。

## 1. 結論

三個入口皆可能在 Browser recovery copy 失敗後繼續後續流程，且沒有一致的 per-destination result contract。成功 toast／hydrate ok 狀態不代表 Browser、Native、Linked 所有目的地均成功。

## 2. JSON import（3 cases）

- Healthy control：Browser box／notes／portraits／prefs／lang 五個 key 全部成功；Native sync attempt 1；顯示匯入成功。
- Box-only failure：box failed；notes／portraits／prefs／lang succeeded；Native sync attempt 1；仍顯示匯入成功。
- All Browser recovery keys fail：五個 key 全部 failed；Native sync attempt 1；仍顯示匯入成功。
- 結果：2 expected failure observations、1 healthy control。

## 3. Linked bind（4 cases）

- notes／portraits／prefs 各自 blocked：3 cases 均啟用 Linked handle 並顯示成功，但 Browser attempted writes=0、queued timers=0。3 expected failure observations。
- Selective Browser failure：Box attempted and failed；prefs sibling successful；Linked handle active；成功 toast 顯示；queued timers=2。1 expected failure observation。
- 結論：Linked bind success UI／handle activation 不反映 Browser recovery destination 的完整結果；blocked guards 可使寫入與排程未發生，但仍顯示成功。

## 4. Native hydrate（2 cases）

- Full Browser recovery failure：Box／notes／portraits／prefs 四個 key 全部 failed；HYDRATE_DONE 仍為 ok=true;absent=false；Native sync attempt=1；沒有 structured destination result。
- Selective failure：Box failed；notes／portraits／prefs successful；HYDRATE_DONE 仍為 ok=true;absent=false；Native sync attempt=1；沒有 structured destination result。
- 結果：2 expected failure observations。
- 結論：nativeSaveReadOk 代表 Native payload read/apply success，但不代表 Browser recovery copy success；兩者狀態未分離。

## 5. Actions Run 81

- Run：50826064395；Job：156860827356；completed／success。
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50826064395
- Checkout SHA：469a2439e7f939b12ac18869a763b5a8398279c4。
- Artifact ID：17448816207；7,576 bytes。
- GitHub digest：sha256:fce4c4c7b937fcdd916625156031be7b98306112760ea6bbf344777e8f71ecb5。
- ZIP 已下載至 /mnt/data/v71-audit-run-81.zip；本地 SHA-256 與 GitHub digest 一致；ZIP 內 11 個 log。
- Runner matrix：AUD-01／02 30 tests（20 expected failures／10 controls）；Empty Box 2 expected failures；Native hydrate 2 expected failures；Linked bind 4 expected failures；Linked write／close／abort 6 passes；Save／flush 9 cases（5 expected failures）；Combined destination 2 expected failures + single flush Native count 1 pass；JSON import 3 cases（2 expected failures + 1 healthy control）；Python save guard 24 PASS；Node HTML static guard PASS。

## 6. 相關程式與報告 Blob

- JSON import harness：345bf0f7a7a49b2b7d1caea561ab15b692f865ab。
- Native hydrate harness：1208787987cb9253b780060616582016f7097bc9。
- Linked bind harness：0bf1c356379d131185f5ebe84d7bc177c92b2dec。
- Combined destination harness：7b62aaa5d6e86b5504523a20e47e9ca87916bc07。
- Save／flush harness：1caedef2a322f5a0146dfdbe25b8ee6a0022d2d2。
- Worklog：docs/testing/2026-12-21-v71-GPT-6-7-4-WP18-WP24-combined-destination-worklog.md；最新更新 Blob 5736506f8dc89672ba5af000a22a0a9fe0d979e5。

## 7. Repository baseline

- Branch HEAD at Run 81：469a2439e7f939b12ac18869a763b5a8398279c4。
- main HEAD：8f1a43d76c5a8be6b35e49719de00e7ff359b645；compare ahead 643／behind 2（本次文件提交前）。
- Product HTML Blob：d9d9f0b2b5c823fb6245699c5b11b8407ae82dee（未修改）。
- Builder Blob：a54a223f6728a0a89d06b3b97fec646f521b13e6（未修改）。
- DECISIONS Blob：0f32a703c98cbb0969e9d0e0db5498f7669a6964（未修改）。

## 8. 限制與未核定決策

- 本輪只新增測試與文件，沒有修正產品 callback 或存檔格式。
- WP-18 source authority/revision、WP-24 destination result/close policy、Empty Box destructive confirmation、P0 §9.6 unknown role/field policy 未核定。
- 尚未做 Chromium／Windows／WebView2、真實 localStorage、File System Access API、實際磁碟與 close timing 實機測試。
- v70 FIX8、玩家資料、BAT、EXE、main、Google Sites 未修改；未 merge、未部署。
- Google Sites 線上測試依 D-026，必須先交接 1-2（Gemini Hydrogen）並通知專案負責人。
## 9. Linked bind queued write completion follow-up（Run 82）

Run 81 的 Linked bind case 已證實 Browser Box failure／prefs sibling success，但尚未執行 debounce timer 與 Linked queue chain。為確認 Linked destination 本身是否完成，Run 82 將正式 queueLinkedFileWrite() 納入 harness，執行未取消 timer，並 await linkedFileSaveChain。

- Run 82：50826521158；Job 156862440291；completed／success。
- URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50826521158
- Checkout SHA：e60075f86c2443da150be6c6fffa8f10fac6388c。
- Artifact ID：17447772794；7,612 bytes；digest：sha256:aff9be3ebdcc870a500a44bdb78ba1965f60d32f9cb3bafd8aa9dd7bed05a6c6。
- Artifact 已下載至 /mnt/data/v71-audit-run-82.zip；本地 sha256sum 與 GitHub digest 一致；ZIP 內 11 logs。
- Browser Box：attempted and failed；Browser prefs sibling：attempted and successful。
- Linked mock：createWritable → write → close；linkedFileSaveLastOk=true。
- UI 仍顯示 bind success，未揭露 Browser Box failure。

結論：Browser、Linked destinations 的結果可在同一次 bind flow 中分歧；Linked mock 成功不代表 Browser recovery copy 成功。這是 Node VM synthetic API 驗證，不是實際 File System Access API／磁碟驗收。

Run 82 test matrix：AUD-01／02 30 tests（20 expected failures／10 controls）；Empty Box 2 expected failures；Native hydrate 2 expected failures；Linked bind 4 expected failures；Linked write／close／abort 6 passes；Save／flush 9 cases（5 expected failures）；Combined destination 2 expected failures + single-flush Native call-count 1 pass；JSON import 3 cases（2 expected failures + 1 healthy control）；Python save guard 24 PASS；Node HTML static guard PASS。