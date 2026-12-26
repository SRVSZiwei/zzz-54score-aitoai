# v71.11 / 8.1 接續稽核紀錄

日期：2026-12-26
Repository：`SRVSZiwei/zzz-54score-aitoai`
分支：`work/v71.11-empty-box-import-guard-2026-12-26`
稽核基準 HEAD（本紀錄建立前）：`cee61b15fdf12aa22617fa6a717ebd737081668f`

## 本輪重新核對

- PR #17 仍為 Open，未合併。
- 候選產品唯一來源仍為 `shared/app/ZZZ54Score_v70_Source.html`。
- 候選產品 Blob：`91ca20ba2ed42760e6c0ca8d7e43bcf4ad6a2a9d`。
- 候選產品 SHA-256：`ca3ee52ded99e379c2d11bbb91e2b38ae77c12705e0affccd4e351e05857687f`。
- 產品大小：911,687 bytes。
- manifest 明確標示未稽核、不穩定、未核准玩家發布；save schema 仍為 null。
- v70 FIX8 的 Repository 歸檔目錄只有 README，尚無 byte-exact HTML；不可將先前聊天附件路徑當成已驗證交付。
- GitHub Actions Run `51837484578` 成功，但 run 的 head SHA 是 `ff50c8810c77b51710b7f5f2034ada94a392949e`；PR 關聯 head 已更新至 `cee61b15fdf12aa22617fa6a717ebd737081668f`。針對該最新 SHA 的 push 與 pull_request workflow 查詢均未回傳執行紀錄，combined status 亦無 checks。因此最新 HEAD 不得標示為已通過 CI。

## 目前可確認的產品／測試範圍

- JSON 匯入快照與補償回滾：已有隔離測試報告，涵蓋正常匯入、暫時寫入失敗、持續回滾失敗及快照讀取失敗。
- 六槽 solver：目前只對 14 組強攻配置產生存在性 witness；不涵蓋全角色、全部變體、套裝可達性及實際遊戲掉落。
- 角色來源：15/60 為 community_reference，45/60 unverified；community_reference 不等於官方公式核實或遊戲內實測。
- v70 FIX8：已知正本 SHA-256 為 `26a7ec262e196cf37924d6affbaf8f11485884194a27fca36cb8da9b16fddd3a`、735,315 bytes；正本仍未 byte-exact 歸檔到 Repository。
- 存檔 schema／WP-15／WP-18／WP-24：仍待正式核定，不自行更改政策。
- Windows EXE、WebView2、桌寵、離線、Google Sites：未取得本輪實機驗收證據；D-026 Gemini Hydrogen 1-2 交接仍為部署前置。

## 本輪處置

本輪未更動產品 HTML、評分公式、玩家資料、存檔 schema 或 v70 FIX8。沒有合併 main、沒有部署 Google Sites。

## 下一步與阻擋

1. 先讓目前 PR HEAD 取得對應 SHA 的全套 CI，再以該 SHA 作為測試基線。
2. 取得 FIX8 原始位元組後才可歸檔；禁止以文字 API 重建。
3. M1 逐角色公式卡需有明確版本、來源、條件、cap 與獨立複核；來源不足者保留 unverified。
4. M2 擴充所有已納入角色／變體的六槽模板及套裝限制；資料缺少時回報缺資料。
5. M3–M9 實機關卡需要相應瀏覽器、手機、Windows/WebView2 或遊戲內環境，靜態測試不能代替。
6. M10 依 D-026 先交接 1-2（Gemini Hydrogen）並通知專案負責人，未核准前不部署。

**結論：本紀錄是稽核與阻擋登錄，不是 v71 完成證明或發布核准。**


## 2026-12-26 後續接續稽核（Run #139 與 FIX8 原件回查）

### 最新候選 HEAD CI

- 最新 HEAD：`96fe41435b778a9d16cdfa2348eca8ab8f570f58`。
- GitHub Actions Run `51842004577`（#139）已完成，結論 SUCCESS；static-mapping job 的 51 個步驟均完成。
- 直接讀取 job log：產品 Git Blob `91ca20ba2ed42760e6c0ca8d7e43bcf4ad6a2a9d`、檔案大小 911,687 bytes；manifest SHA-256／Git Blob／byte length 測試通過。
- 本次成功覆蓋 Browser save flush、JSON 匯入交易隔離案例、Linked file write／close／abort、空 Box guard、完整 HTML inline JavaScript 語法、54 詞來源與 roll breakdown、六槽 solver、W0 182 assertions／248 production score calls 等工作流程步驟。
- 此 CI 仍是 GitHub Actions Node／VM／靜態隔離測試；不等於瀏覽器、手機、Windows／WebView2、Google Sites 或遊戲內實測。

### v70 FIX8 原始位元組重新核對

- 已在專案負責人的 ChatGPT Library 找回原始檔 `51_s_8_a_box_v70_FIX8.html`，Library 記錄大小 735,315 bytes。
- 將 Library 原件 materialize 到本次工作容器後，直接對原始位元組執行 SHA-256：`26a7ec262e196cf37924d6affbaf8f11485884194a27fca36cb8da9b16fddd3a`；大小 735,315 bytes，與 Baseline Lock 登錄完全一致。原件未修改。
- 嘗試透過文字讀取介面重建上傳內容時，文字結果 UTF-8 長度為 735,306 bytes，與原件相差 9 bytes；因此**沒有**將重建文字冒充 byte-exact 原件上傳，也沒有建立偽造的 FIX8 歸檔。
- GitHub 目錄 `shared/releases/legacy/v70-fix8/` 目前仍只有 README。要完成 M0 的 GitHub byte-exact 歸檔，仍需能直接將已核對的原始位元組上傳至 GitHub；目前可用的 GitHub 檔案更新介面只接受文字內容，故此子項暫時阻擋。

### 已知穿透值非整數提示回歸

- 歷史 v70.18 修正紀錄已明確定義：穿透值 17 ÷ 9 ≈ 1.89 次，非整數次；17.5 ÷ 9 ≈ 1.94 次，非整數次。
- 該提示是警告，不取整、不改玩家輸入、不改分數；若總值包含角色／音擎／隊伍其他來源，須先拆分核對。
- 最新候選 Run #139 的 54 詞來源／roll regression 步驟成功；這不代表已完成所有角色的穿透來源實機核對。

### 本次未做

- 未修改產品 HTML、評分公式、玩家存檔 schema 或 v70 FIX8。
- 未合併 PR #17、未合併 main、未部署 Google Sites、未產生離線包／BAT／EXE。
- WP-15／WP-18／WP-24 仍待正式核定；M1 全角色公式來源與 M2 全角色／套裝可達性仍未完成。


### 穿透值非整數提示納入 v71 CI（Run #141／#142）

- 檢查 workflow 時發現，既有 `docs/testing/2026-12-25-v70-16-pen-roll-integrity.test.mjs` 有 7 項回歸測試，但先前未接入 v71 workflow。
- 已將該測試檔加入 workflow 的 path filter 與執行步驟，確保 v71 每次相關更新都會驗證 17 ÷ 9 ≈ 1.89、17.5 ÷ 9 ≈ 1.94、整數倍、無 PEN 欄位、非 extreme 階段、英日語警告與 warning severity。
- 首次執行 Run `51843553219`（#141）發現舊測試 harness 的結尾定位仍指向舊版 `res.pct` pipeline，與目前產品的 `res.rawPct` pipeline 不符；測試在定位階段失敗，並非產品 PEN 警告邏輯失敗。
- 已修正測試 harness 定位錨點為目前產品實際的 `const rawPct = res.rawPct;`，沒有修改產品 HTML 或計分邏輯。
- Run `51843640921`（#142）對應 commit `5a72e8a30de15053112b1050bfcff90f4a5cfd65` SUCCESS；PEN warning regression step 成功，完整 workflow 53 個步驟均完成。
- Run #142 仍是 Node／VM／靜態隔離驗證，不代表瀏覽器／手機／Windows／遊戲內實測。


## 2026-12-26 負責人釐清：FIX8 的定位與 v71 主線

- 專案負責人指出 v70 FIX8 是很早期版本，質疑本專案為何回頭尋找該正本。
- 釐清：FIX8 僅屬歷史唯讀基準／來源保全用途，用於核對舊版封存與不可覆寫要求；**不是 v71 的產品基準、不是 v71 的開發起點，也不得以 FIX8 覆蓋目前產品主程式**。
- v71 唯一產品主程式仍為 `shared/app/ZZZ54Score_v70_Source.html`；開發與驗收應以候選分支最新 HEAD、該 HTML、正式決策與對應 CI 為準。
- FIX8 的 byte-exact Repository 歸檔不應阻塞可獨立進行的 v71 產品修正、測試與文件工作；列為歷史基準保全待辦，工具受限時跳過並記錄。
- 本次重新確認 PR #17 為 Open／Draft、未合併；HEAD 對應產品 HTML Blob `91ca20ba2ed42760e6c0ca8d7e43bcf4ad6a2a9d`。GitHub Actions push Run #143（`51843693982`）SUCCESS。CI 是隔離測試，不代表實機驗收或 v71 正式完成。
- 不因上述釐清而合併 main、部署 Google Sites、改動 v70 FIX8 或擅自發布。


## 2026-12-26｜v71.11 候選版重新核對（非正式發版核准）

- PR #17：Open／Draft，未合併；候選分支 `work/v71.11-empty-box-import-guard-2026-12-26`。唯一產品主程式為 `shared/app/ZZZ54Score_v70_Source.html`，Blob SHA `91ca20ba2ed42760e6c0ca8d7e43bcf4ad6a2a9d`；候選產品 SHA-256 `ca3ee52ded99e379c2d11bbb91e2b38ae77c12705e0affccd4e351e05857687f`；911,687 bytes。
- 已核對 Run #143（`51843693982`）對應舊候選 HEAD `08376d046bccce64f1fbcc3256fce9b4c363825e`，SUCCESS。稽核文件後續提交 `20756569a8cd8fb5bf09752ebcca75460d0f2bac` 尚未取得對應 CI；不可沿用舊 SHA 的成功結果冒充新 HEAD 通過。
- 發現 v71 workflow 的 push path filter 未包含 `docs/V71_ACCEPTANCE_CHECKLIST.md`，因此僅更新驗收清單不會觸發 CI。本次補入該路徑，讓後續驗收清單變更會觸發候選 workflow。
- 正式決策重查：WP-18 選項 A1／B1／C2 已提交但核定欄空白；WP-24 A2／B3／C3／D1 已提交但核定欄空白，B3「警告後是否允許直接離開」子問題未回答；WP-15 schema 仍待核定。不得自行替負責人作決策。
- D-026：Sites 線上驗收須先交接 1-2（Gemini Hydrogen）並在對話通知負責人。本次未操作 Sites、未發布。
- FIX8：僅作歷史唯讀公式回歸參照；byte-exact GitHub 歸檔列為獨立保全待辦，不阻塞 v71 開發。
- M1：目前 15／60 僅為 community_reference，45／60 unverified；沒有完成 60 角色公式卡與獨立複核。M2：14 組強攻配置 witness 不代表其餘角色／變體、套裝合法性或遊戲內可達性已完成。
- M3／M4：Node／VM 隔離測試有部分通過；真實瀏覽器／手機存檔測試未完成；localStorage 多鍵回滾為補償式而非原生原子交易。WP-15／18／24 未核定。
- M7–M9：無正式 EXE 產物與 Windows／WebView2／桌寵實機證據。M10：未依 D-026 完成線上交接與發布核准。
- 結論：v71.11 是 CI 有部分覆蓋的候選工程版，並非完整 v71。不得合併 main、部署 Sites 或標示穩定版。


## 2026-12-26｜PR #17 最新 HEAD 與 Run #146 核對

- PR #17 最新 HEAD：`d69b39917c00a7a26faa0ed9292a533989cebe4c`；PR 維持 Open／Draft，未合併。
- 最新候選 workflow：Run `51845100567`（#146），push event，結論 SUCCESS；static-mapping job 53 個步驟全部完成。
- Run #146 的 job log 直接核對：唯一產品主程式 `shared/app/ZZZ54Score_v70_Source.html`；Git Blob `91ca20ba2ed42760e6c0ca8d7e43bcf4ad6a2a9d`；911,687 bytes；SHA-256 `ca3ee52ded99e379c2d11bbb91e2b38ae77c12705e0affccd4e351e05857687f`；v71.11 markers 6。與 v71.11 manifest 一致。
- Run #146 明確執行並成功：V3 product adapter mapping、WP-24 adapter prototype、v71.9 tier gating、Browser save flush、JSON import Browser rollback、Linked write/close/abort、空 Box guard、manifest integrity、raw score/display cap、preview category exclusion、Sunbringer／Claret 200% crit-cap 邊界、完整 HTML 靜態完整性、54-roll attack source、非整數 PEN、theory/source inventory、raw-score marginal diagnostic、roll breakdown、six-slot solver、W0 actual/equivalent regression。
- 日誌確認 JSON 匯入四情境：正常匯入成功；暫時寫入失敗時回滾並取消；持續失敗時明確警告回滾不完整；快照讀取失敗時零寫入 fail-closed。Linked write/close/abort 6 個合成情境通過。W0 regression 顯示 182 assertions／248 production score calls；14 組攻擊配置 × 54 詞算術檢查。
- CI 是 GitHub Actions Node／VM／靜態隔離測試。不可延伸宣稱瀏覽器、手機、Windows／WebView2、EXE、Google Sites 或遊戲內實測通過。
- 產品 manifest 仍標記 un-audited、not stable、not approved for player release；save schema 仍為 null；Google Sites 未部署；EXE／離線產物未建立。
- 本次未修改產品 HTML／計分公式／玩家資料／schema，未合併 main。FIX8 維持只讀歷史參照，不作 v71 開發基準。

### 本次重新確認的阻擋

1. M0：版本／資料包／評分基準／save schema 尚未全部獨立鎖定；schema 為 null。FIX8 byte-exact GitHub 歸檔獨立受阻，不阻塞主線。
2. M1：60 角色完整公式卡與來源／獨立複核未完成；15/60 community reference、45/60 unverified。
3. M2：六槽 witness 仍只覆蓋 14 組強攻配置，未覆蓋全角色／變體／套裝可達性。
4. M3：Node／VM 靜態回歸有部分通過，瀏覽器／手機完整互動與存檔往返未驗收。
5. M4：WP-15／WP-18／WP-24 未正式核定；補償回滾不是 localStorage 原生多鍵交易。
6. M5／M6：完整 UI／多語與新功能驗收未完成。
7. M7–M9：無正式 EXE 與 Windows／WebView2／桌寵／離線實機證據。
8. M10：D-026 Gemini Hydrogen 1-2 交接未完成；Sites 未部署、未發布。

**結論：最新 HEAD 已有對應 CI Run #146 SUCCESS；這解除「最新 HEAD 無 CI 證據」的工程阻擋，但不等於完整 v71 驗收或發布核准。**


## 2026-12-26｜最新稽核文件提交 Run #147 與存檔缺口定位

- 前一筆稽核文件提交 `01c58fae228df7d61c3afefd100b56dce323ae7a` 已由 GitHub Actions Run `51845388947`（#147）驗證，SUCCESS；static-mapping job 53 個步驟全部完成。
- Run #147 與 Run #146 均驗證同一候選產品 Blob `91ca20ba2ed42760e6c0ca8d7e43bcf4ad6a2a9d`、SHA-256 `ca3ee52ded99e379c2d11bbb91e2b38ae77c12705e0affccd4e351e05857687f`、911,687 bytes；產品內容未因稽核文件更新而改變。
- 進一步逐段讀取 WP-18／WP-24 靜態 harness，確認目前產品仍未整合 V3 per-attempt destination result model：`createAttempt()`／`finalizeAttempt()`／`DESTINATION_RESULT` 尚不存在；Native write 仍以 `desktopDiskSaveLastOk` 舊旗標記錄，沒有 attemptId／destinationResults。
- 同一 harness 明確鎖定其他待處理缺口：共享快照以唯讀捷徑回傳 true；pagehide 呼叫 flush 但不等待完成；Native／Linked flush 沒有 per-attempt identity 或 deadline。這些測試目前是「確認缺口仍存在」的防退化盤點，不可誤讀為 V3 adapter 已整合或所有存檔路徑已安全。
- 上述缺口涉及 WP-24 關閉等待／多目的地成功語意，以及 WP-15／WP-18 正式存檔政策；未核定前不自行把 prototype 接入正式產品，以免改變玩家資料保存與關閉行為。
- Run #147 仍只代表 Node／VM／靜態測試，不代表實際瀏覽器 pagehide、手機、Windows／WebView2 或真實磁碟耐久性。

**結論：最新稽核文件提交已取得對應 CI；產品候選仍 v71.11，存檔多目的地 per-attempt 回報與關閉等待缺口明確保留為 M4 阻擋，不宣稱已修復。**


## 2026-12-26｜100 項目標拆解與 CI 觸發

- 新增 `docs/testing/2026-12-26-v71-100-point-acceptance-matrix.md`，將 M0–M10 拆成 100 個逐項驗收檢查點。
- 目前矩陣：37 項已有 Repository／CI／有限來源證據（其中部分項目明確只屬社群參考），63 項 BLOCKED。這是盤點結果，不是 37 個產品功能已完成。
- 100 項分布：M0 10、M1 10、M2 10、M3 10、M4 10、M5/M6 10、M7 10、M8 10、M9 10、M10 10。
- 更新 workflow paths，將 100-point matrix 納入觸發條件；後續矩陣變更會跑 v71 static mapping workflow。
- 建立矩陣的 commit：`b7a68b177d1132c70f1171e5cc3efb4783a14093`；workflow path 更新 commit：`a109dbef92b14e3e67ae4a4ecae96c98bd01c9a1`。
- 本次沒有修改產品 HTML、計分公式、玩家資料或存檔 schema；沒有合併 main、部署 Sites 或發布。
- 100 點盤點中真正阻擋完整 v71 的工作仍包含 M1 60 角色公式卡、M2 全角色／套裝合法性、M4 WP-15／18／24 核定及 Native／Linked per-attempt 模型、M3／M7–M9 實機驗收與 M10 D-026 交接。

**結論：完成 100 個驗收目標的逐項拆解與證據分類，沒有把待辦灌水成已完成；候選版仍不是正式 v71。**


### 100 點矩陣自動化驗證追加

- 新增 `docs/testing/2026-12-26-v71-100-point-acceptance-matrix.test.mjs`，以 Node test 驗證：恰有 100 個連續且唯一編號的檢查點、10 個工作分組各 10 點、每點均有明確 PASS／部分／BLOCKED 證據狀態。
- 新增 workflow 執行步驟「Validate 100-point v71 acceptance matrix」，並將矩陣及測試檔加入 push path filter。
- 測試檔 commit：`d6c7769bee980ebb0d7cb2f497978a01f405c5c8`；workflow 命名修正 commit：`2623a8a4ff6d64e627b4cc25b0c4075f0341ef68`。
- 自動化測試尚待最新 HEAD CI 執行結果；在結果出爐前不標示 PASS。


### 100 點矩陣最新 HEAD CI 驗證結果

- 候選 HEAD `f22d5774eb2082de1287bd2e00e15e0fc4d92a8a` 的 GitHub Actions Run `51846041318`（#155）SUCCESS，static-mapping job 55 個步驟全部完成。
- 新增的「Validate 100-point v71 acceptance matrix」步驟成功，3 個 Node tests 通過：100 項連續且唯一編號、10 組各 10 項、每項都有明確證據／阻擋狀態。
- 原有 V3 adapter、WP-24 prototype、v71.9 tier gating、Browser flush、JSON import rollback、Linked write/close/abort、empty Box、manifest、raw/display cap、preview exclusion、Sunbringer／Claret 邊界、HTML integrity、54-roll source、PEN、source inventory、marginal diagnostic、roll breakdown、six-slot solver、W0 regression 等 workflow steps 全數完成。
- Run #155 為 Node 22／VM／靜態隔離 CI；沒有完成瀏覽器、手機、Windows／WebView2、遊戲內或 Google Sites 實機驗收。
- Run #155 驗證的是產品 Blob `91ca20ba2ed42760e6c0ca8d7e43bcf4ad6a2a9d`，產品 SHA-256 `ca3ee52ded99e379c2d11bbb91e2b38ae77c12705e0affccd4e351e05857687f`，911,687 bytes。矩陣的 37／100 是有 Repository／CI／有限來源證據的檢查點，不是產品功能完成率；63／100 仍阻擋。

**結論：100 點追蹤機制與候選版靜態 CI 已通過；完整 v71 仍未達正式發版條件。**


### 2026-12-26｜M4 Browser 多區塊寫入狀態交叉覆蓋風險（新增阻擋）

- 重新讀取唯一產品主程式並追蹤 `saveNotes()`、`savePortraits()`、`savePrefs()`、`saveStorage()` 與 `flushPendingSaves()`。
- 發現 `browserStorageLastOk` 是單一全域布林值；Notes／Portraits／Prefs 的個別保存函式會在每次新呼叫時先重設為 `true`。因此若某個 key 的寫入失敗，另一個 key 後續寫入成功可能覆蓋先前失敗狀態；flush 隨後只讀取全域旗標，可能回報成功而沒有重新驗證失敗的 key。
- 此為由產品控制流程直接推導的潛在 false-success 缺陷；本輪未將它標成已重現的實機故障，也未修改產品程式。尚需在隔離 VM harness 加入跨 key 順序案例，並以每 key 結果狀態或完整 Browser flush／驗證策略修正。
- 修正可能影響匯入回滾、Native／Linked 同步與 flush 回報，故不以單純刪除旗標重設的方式草率修改；WP-15／WP-18／WP-24 未核定政策維持不變。
- **狀態：BLOCKED／待產品修正與回歸測試。** 不影響已通過的舊 CI 結果；目前產品 Blob 仍為 `91ca20ba2ed42760e6c0ca8d7e43bcf4ad6a2a9d`，本次未修改 HTML。


### 2026-12-26｜8-2 Browser per-key persistence repair

- 產品唯一主程式 `shared/app/ZZZ54Score_v70_Source.html` 已新增 `browserStorageKeyStatus`，分別追蹤 Box、Prefs、Notes、Portraits 寫入結果；成功寫入只更新自己的 key，不再重設其他 key 的失敗狀態。
- `flushPendingSaves()` 及 `saveStorage()` 在 read-blocked 狀態只標記真正被阻擋的 key，不會把其他 key 既有失敗狀態洗成成功。
- JSON 匯入成功時只清除本次確實寫入的資料區塊狀態；失敗且回滾成功時標記已嘗試且已恢復的區塊，回滾失敗則保留失敗狀態。
- 擴充 Node VM 隔離 harness：新增 Notes 失敗後 Portraits 成功、Portraits 失敗後 Notes 成功兩種反向順序；Run #164 的 11 個 save/flush 案例均執行，兩個跨 key 案例均正確回傳 false。JSON import 的 4 種案例亦通過。
- Run #162、#163 失敗原因為 harness 尚未納入 per-key helper；Run #164 已修正該 harness，但 manifest integrity test 仍因 manifest test 固定比對舊產品 Blob 而失敗。已更新 manifest 及測試預期，並新增 workflow path 使 manifest 測試變更可觸發 CI。
- 最新產品 Blob `7ee7ed4492fe21dbf306a53453f7a857b8bc9cf3`，SHA-256 `0ce08529ae7ab4a2b652ed0bd63ed2eec1d5b53ca31118f03a1cd9b3c2050486`，913,461 bytes（由 Run #164 日誌核對）。
- **尚待**：確認最新產品 commit `e6c33cc4d8f14a213f43c259e275e978c82b6974` 的完整 CI；檢查 manifest 完整性測試更新後全套回歸；補上跨 key blocked-state 案例；Browser 實機／手機／Windows 尚未驗收。
- 此修正是隔離 Node VM 證據，不是瀏覽器實機測試。WP-15／WP-18／WP-24 未核定政策不變，PR 不合併、不部署。


### 2026-12-26｜8-2 最終整合測試結果

- GitHub Actions Run #175：`51968112321`，SUCCESS，55 個 workflow 步驟全部完成。
- 已通過 100 項矩陣格式與證據測試、V3 adapter mapping、WP-24 prototype、mindscape gating、Browser save/flush 11 案例、JSON import 4 案例、Linked write/close/abort、空 Box guard、candidate manifest integrity、HTML integrity、54 詞、PEN、solver 與 W0 regression。
- Browser per-key 狀態修正之兩個反向案例：Notes 失敗後 Portraits 成功仍回傳 false；Portraits 失敗後 Notes 成功仍回傳 false。
- 產品識別：Blob `5ac6004bf8bfe7cfa53c96c6306d7158497789a9`；SHA-256 `3a4df5cd0f26b3a662c8a0939d1e5a9d60fae275acf9a520539c84ab2bf419f2`；913,541 bytes。
- Run #175 為 Node VM／靜態隔離測試，不代表 Chrome／Edge／WebView2、手機、Windows、Google Sites 或遊戲內實機驗收。
- Native／Linked per-attempt destination result 整合、WP-15／18／24 核定、M1／M2 全面核實、M7–M10 實機與發布仍未完成；PR 保持 Draft，不合併、不部署。
