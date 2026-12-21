# v71 多入口 Browser／Native／Linked 部分成功狀態稽核

- GPT 對話編號：GPT-6 7-6
- 紀錄時間：2026-12-21（台灣時間 UTC+8）
- Repo：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 稽核基線 Branch HEAD：`8468660fb663822e9c9f0382a00a00dfcc7dd2fe`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged；ahead 600／behind 2
- 唯一產品 HTML：`shared/app/ZZZ54Score_v70_Source.html`
- HTML Blob SHA：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder Blob SHA：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- DECISIONS Blob SHA：`0f32a703c98cbb0969e9d0e0db5498f7669a6964`

## 0. 接手提醒

接手者先回報最新記憶紀錄：最新 GPT 對話編號、紀錄時間、備份路徑、接續來源、Repo 基線。不得把 GPT handoff 摘要誤稱負責人原始指示。v70 FIX8 唯讀；v71 唯一產品主程式仍為上述 HTML。

## 1. 本輪範圍與保護

本輪唯讀檢查唯一產品 HTML、Builder、正式決策文件、既有 runtime harness 與稽核報告。沒有修改產品 HTML、Builder、BAT、EXE、玩家資料；沒有修改 main、沒有 merge、沒有部署 Google Sites。以下結果是靜態控制流程追查，既有 Node VM runtime 結果另行標示，不冒充本輪新做的瀏覽器實機測試。

## 2. 核心結論

三條入口均可能出現「記憶體套用／來源讀取成功，但 Browser cache 寫入失敗」的部分成功狀態；但呼叫端沒有統一的逐目的地 attempt result。

- 一般 JSON import：每個 Browser `setItem` failure 只 warning；後續仍可能呼叫 `syncDesktopDiskSave()`，將目前記憶體 payload 排入 Native／Linked。
- Linked JSON bind：Browser recovery copy 失敗只 warning；隨後先設定 `linkedFileHandle`，再呼叫 `saveStorage()`。若 corruption flag 仍 blocked，`saveStorage()` 會直接 return，但 handler 仍顯示「已讀取並綁定本機自動存檔」。
- Native hydrate：Browser recovery copy 失敗只 warning；不會把 `nativeSaveReadOk` 改為 false。finally 仍可能呼叫 `syncDesktopDiskSave()`，使 Native／Linked 目的地繼續同步。
- 一般保存：`saveStorage()`／`savePrefs()` 的 Browser `setItem` failure 被 catch 後仍會繼續呼叫下一層保存或多目的地同步。
- Flush：目前 Boolean 只合併 Native／Linked 的 last-ok flags；不含 Browser 寫入結果，亦不能區分 Browser-only 成功、沒有可用目的地、blocked_preserved 與本次 attempt 全部成功。

## 3. 入口逐段追查

### 3.1 一般 JSON import（HTML 約 7748–7865 行）

1. 先 parse／validate payload，stage sections，建立 rollback snapshot。
2. 套用記憶體 `userBox/userNotes/userPortraits/currentLang` 與 prefs，解除有提供且驗證成功的 section blocked flag。
3. rollback 範圍主要涵蓋 apply/render 階段；Browser writes 位於該 try/finally 之後。
4. 依序寫 Box、選配 notes、portraits、prefs、lang 到 Browser localStorage。每個 setItem 失敗只呼叫 warning，沒有將本次 import 標成 partial／failed，也不回復已套用的記憶體。
5. 所有 section flags 清除後呼叫 `syncDesktopDiskSave()`；Native／Linked 可能收到目前記憶體 payload。
6. 隨後關閉 modal 並顯示匯入成功訊息。

判讀：Browser 寫入失敗不等於匯入 transaction 失敗。記憶體已套用；Browser 一個或多個 key 可能維持舊值；Native／Linked 又可能寫入新 payload。此為跨目的地部分成功，現有 UI 沒有精確揭露。

### 3.2 Linked JSON bind（HTML 約 7981–8115 行）

1. 先選取檔案並讀取、parse、validate。
2. 非空 JSON 先 stage／apply；apply/render 失敗時 rollback。
3. Browser recovery copy（lang／notes／portraits）逐項 setItem；失敗只 warning。
4. 隨後設定 `linkedFileHandle = handle`，再呼叫 `saveStorage()`。
5. 若其他 section corruption flag 尚 blocked，`saveStorage()` 直接 return；沒有進一步排入 Native／Linked write queue。
6. handler 仍顯示「已讀取並綁定本機自動存檔」，再開啟設定視窗。

判讀：這條路徑同時存在兩種不一致：
- Browser recovery copy 可能部分失敗，但仍繼續其他目的地同步。
- blocked section 存在時，handle 已啟用、成功 toast 已顯示，卻沒有實際寫入。既有 GPT-6 7-3 runtime harness 已對此重現 3 項 expected failures；本輪靜態追查確認目前 HTML 仍保留相同控制順序。

空白檔路徑是另一分支：使用者確認後才啟用 handle 並呼叫 `syncDesktopDiskSave()`。本輪不重新裁定空白檔政策。

### 3.3 Native hydrate（HTML 約 8958–9100 行）

1. Native `load_save()` 回傳後，先驗證完整 payload、stage 各 section、記錄 Browser corruption flags，再套用記憶體。
2. 設定 `nativeSaveReadOk = true`。
3. 對健康 Browser sections 寫 recovery copy；每個 setItem catch 只呼叫 warning。
4. Browser setItem failure 不會改變 `nativeSaveReadOk`，亦沒有獨立 Browser destination result。
5. finally 仍將 `isBootstrapping=false`；若 nativeSaveReadOk 且所有 corruption flags 解除，呼叫 `syncDesktopDiskSave()`。
6. 因此 Native hydrate 的來源讀取／驗證成功與 Browser recovery copy 成功被合併在同一個整體成功語意中；後續 Native／Linked 亦可能被排程。

既有 GPT-6 7-3 runtime harness：對 Box／notes／portraits 的 Browser setItem 注入 SecurityError，結果仍記錄 `HYDRATE_DONE ok=true;absent=false`，沒有 structured Browser destination result。這是 Node VM 對真實 hydrate callback 的隔離測試，不是 Chromium／Windows／WebView2 實機測試。

### 3.4 一般 save／flush（HTML 約 4789–4888、4923–4948 行）

- `saveStorage()` 寫 Box localStorage 失敗只 warning，仍呼叫 `savePrefs()`。
- `savePrefs()` 寫 prefs localStorage 失敗只 warning，仍呼叫 `syncDesktopDiskSave()`。
- `syncDesktopDiskSave()` 只檢查 corruption flags；不讀取先前 Browser setItem 的結果。
- Native 與 Linked 各有獨立 Promise chain／last-ok flag，但沒有同一 attempt identity 或共同 revision。
- `flushPendingSaves()` 先將 Native／Linked last-ok 設為 true，再排程寫入；最後只回傳兩個 last-ok flag 的 AND。Browser 結果不在其中。
- `pagehide` handler 只呼叫 flush 並 catch；沒有可等待的頁面關閉屏障。Browser tab／Google Sites 頁面生命週期不能等同 Builder 的 pywebview close wrapper。

## 4. 本輪逐目的地狀態矩陣

| 入口／故障 | Memory | Browser localStorage | Native | Linked | 目前可觀察結果 |
|---|---|---|---|---|---|
| JSON import，Browser setItem throw | 已套用新資料 | 失敗的 key 保留舊值；其他 key 可能已成功 | 若 flags 全解除，可能排程新 payload | 若 handle 存在，可能排程新 payload | 仍顯示匯入成功；無 partial result |
| Linked bind，Browser recovery copy throw | 已套用來源資料 | 失敗 key 保留舊值；其他 key 可能成功 | saveStorage 可繼續排程（未 blocked 時） | handle 啟用後可排程寫入 | 仍顯示已綁定；無 Browser result |
| Linked bind，其他 section blocked | 已套用可套用 section | recovery copy 可能部分成功 | saveStorage guard 阻止排程 | handle 已啟用但 queue 未排程 | 仍顯示已綁定；既有 runtime 已重現 |
| Native hydrate，Browser setItem throw | Native payload 已套用 | 失敗 key 保留舊值；其他 key 可能成功 | finally 仍可能再排程 Native write | 有 handle 時可能排程 Linked write | hydrate 仍記錄成功；無 Browser result |
| saveStorage／savePrefs，Browser setItem throw | 呼叫前已有新狀態 | 可能部分失敗 | sync 仍可排程 | sync 仍可排程 | warning 不等於整體失敗 |
| flush，Browser-only | 保持記憶體 | 可能成功 | 不存在 | 不存在 | Boolean 可能 true，不能代表存在持久化目的地 |
| flush，無目的地／舊 lastOk | 保持記憶體 | 不納入結果 | 可能 absent／沿用舊 flag | 可能 absent／沿用舊 flag | Boolean 可能誤報 true |

「可能排程」不代表本次磁碟寫入已完成；Native／Linked 實際結果仍取決於各自 Promise chain 與目的地存在狀態。

## 5. 新增確認的缺口（去重後）

1. **Browser destination result 缺失**：所有入口的 Browser setItem failure 都沒有納入統一 attempt result。
2. **Memory commit 與 persistence commit 不同階段**：import／linked bind／native hydrate 在 Browser write 前已完成記憶體套用，Browser failure 不會回滾。
3. **跨目的地不同步**：Browser failure 後仍可排 Native／Linked，產生部分成功。
4. **Linked bind success 語意錯誤**：handle 啟用或檔案讀取成功被呈現成自動存檔已綁定成功；blocked guard 可能使實際 queue 不執行。
5. **Flush attempt identity 缺失**：舊 lastOk 可能污染本次結果；Browser-only／no-destination／blocked-preserved 語意無法區分。
6. **pagehide 無等待保障**：pagehide 呼叫 flush 但不阻止頁面終止；pywebview close wrapper 12 秒取消關閉機制不能套用到一般瀏覽器。

## 6. 相關既有證據（不是本輪新測試）

- GPT-6 7-3 Native hydrate Browser-write runtime：1 expected failure；真實 callback + mock localStorage。
- GPT-6 7-3 Linked bind blocked-section runtime：3 expected failures；真實 handler／save guard + VM mock。
- GPT-6 7-5 flush runtime：9 cases；5 expected-failure observations、4 controls passed。
- GPT-6 7-5 Python production save guard：24 PASS；Node HTML static suite PASS。
- GitHub Actions Run：`50801361243`；Artifact ZIP digest：`sha256:27fe6ee9a1326d88eda3ae88a883fc925b50fd30e4440200a4ef60f656602c67`。
- 以上不構成 Chromium／Windows／WebView2／真實 File System Access API／磁碟實機驗收。

## 7. 政策邊界

以下仍需專案負責人正式核定；本報告不替負責人選擇：
- WP-18 Browser／Native／Linked source authority、revision／generation conflict policy。
- WP-24 per-destination attempt result、Browser-only、partial success 與 close policy。
- Empty Box destructive confirmation。
- P0 §9.6 unknown role／unknown field 的拒絕、保留或隔離政策。

不得因使用者說 GO 就把提案當核准。政策未核定前不改產品程式、資料格式或自動覆寫行為。

## 8. 下一步

1. 建立隔離 VM fault-injection harness，對 JSON import、Linked bind、Native hydrate 各自注入 Browser setItem throw；逐一記錄 memory、Browser key、Native write call、Linked createWritable/write/close、toast／status。
2. 增加每個入口的「部分 key 成功、部分 key 失敗」情境，確認不把一個成功 key 推論為整體成功。
3. 對 import／linked bind 測試 apply 成功後 Browser failure、Native reject、Linked close reject 的組合；只觀察，不修改政策。
4. 針對 pagehide 與 Builder close wrapper 分別建立生命週期測試規格；Chromium／Windows／WebView2 實機前依 D-026 先交接 1-2（Gemini Hydrogen）並通知專案負責人。
5. 產品修正前先取得 WP-18／WP-24 正式決策；不修改唯一 HTML。

## 9. 交付狀態

- 已完成：Repository 最新 refs／compare、HTML／Builder／DECISIONS SHA 核對；三入口靜態控制流程追查；逐目的地矩陣與缺陷去重。
- 靜態檢查：本報告所列程式行為及呼叫順序。
- 既有 runtime 證據：引用第 6 節，非本輪重新執行。
- 尚未驗證：本輪新增 fault-injection 組合、Chromium／Windows／WebView2、真實 localStorage／File System Access API／磁碟、pagehide 真實關閉時序。
- 未完成：產品修正、網站部署、實機驗收。
