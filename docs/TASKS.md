# 任務清單

> 本清單只追蹤近期可執行事項；中長期候選功能見 docs/ROADMAP.md。最新證據與整體判定見 [docs/STATUS.md](STATUS.md)。首頁驗收門檻見 [docs/HOMEPAGE_MVP_ACCEPTANCE.md](HOMEPAGE_MVP_ACCEPTANCE.md)。

## 現況基線（2026-12-13）

- [x] 專案負責人確認 A／B／C 分類；Repository 已在 main 建立 `site/`、`desktop/`、`shared/`。
- [x] 初版首頁已放入 `site/index.html`（Blob SHA：`2eda19d0756c25ddece0bba7d1eb3ba097d4ce0c`）；只代表初版檔案已保存，不代表通過驗收。
- [x] GPT-6 已對首頁初版提出靜態初審：2 項 P1、4 項 P2；尚未對搬遷後的 main 檔案完成修正版重審。
- [x] Claude Sonnet 5.5 已提交網站規劃與安全第一輪審查。
- [x] 首頁最新 Repository 來源已更新四語切換與 D-020 公開回報告知。當前 `site/index.html` Blob SHA `bdd14438ebffef48f9f5e527d1ed09fac597cde3`、嵌入片段 SHA `7d78e24744f1b989570d4f5f3ac7882fbdf6e5b3`；片段來源 SHA 已核對一致。**最新告知版尚未重新嵌入 Google Sites**，先前 SVG／Modal 實測只代表前一輪嵌入版本。
- [ ] 回饋資料契約、Apps Script 後端、報名後端、資料整理頁與冒險者公會尚未實作。

## 現階段｜Phase 1 首頁 MVP

- [x] GPT-6（2 號作者）：已讀取五階段最新版本與目標，建立首頁 MVP 驗收規格，明確列出範圍、阻擋決策、程式修正項目、URL 狀態及 Google Sites 桌面／手機驗收條件。此項是規格交付，不代表首頁程式已修正或實測通過。

- [x] GPT-6（2 號作者）：已重做 `site/index.html` 首頁 MVP；改成內嵌 CSS，移除 Tailwind CDN／外部字型，落實 D-004 工具先行與 D-013 側欄版本導覽，並修正本機草稿回報。
- [x] GPT-6（2 號作者）：同時補回饋分類、Blob URL 延後釋放、本機草稿資料格式驗證、對話框 Escape 與焦點管理。
- [x] GPT-6（2 號作者）：已直接提交新版至 main；新版 Blob SHA：`a65cdab91f5c747da84a30e37a1a90924dcb7c07`。
- [x] GPT-6（2 號作者）：已對 main 新版完成靜態檢查：JS 語法編譯通過、DOM ID 唯一且程式引用完整、無 CDN／外部字型依賴、P1 儲存錯誤處理及 P2 Blob／資料驗證／Escape／焦點邏輯已落實。
- [ ] GPT-6（2 號作者）：仍須實際瀏覽器執行與回歸測試；靜態編譯不等於互動驗收。
- [x] 3 號作者 Claude Sonnet 5.5：專案負責人回報其目前無法繼續本輪工作，已解除本輪獨立程式審查任務；既有第一輪安全審查保留，不再列為本輪阻塞依賴。
- [x] 專案負責人：上一版（首頁 SHA `5fa20106742c5b0cfea3f34f5ca1549752798a93`）已回報桌面無雙層捲軸／裁切、兩個 Modal 顯示正常；手機首屏、響應式與側欄選單正常。
- [x] 專案負責人：新版 SVG／提示條安全留白嵌入片段已重新嵌入正式 FP，桌面回歸通過；手機回饋 Modal 的填寫、產生草稿、內部捲動及關閉亦已確認無問題。
- [x] 專案負責人提供正式公開 FP 首頁網址：https://sites.google.com/view/zzz-54score-all/fp，已登錄為 D-012；自第五輪起首頁本身就是該 FP 頁內容，不再設置 fpUrl 或返回首頁連結。
- [x] GPT-6（2 號作者）：`SITE_CONFIG` 集中管理工具／資料／管理站／人工回饋／Apps Script URL；上述未核實項目維持空白。FP URL 不放入設定，因為首頁本身即為 FP。
- [ ] 專案負責人：重新確認舊 HoYoLAB 文章是否仍為指定人工回饋管道；確認前 `manualFeedbackUrl` 保持空白。
- [x] D-004 已決定且本輪維持：首頁以「開啟評分工具」為第一主入口，意見回饋作為醒目且緊鄰的第二主要入口；手機版工具先、回饋緊接其後。1-2 再提的回饋優先建議沿用舊方向，不採納，不調換。
- [x] D-013 已決定：版本會持續更新，最新版與歷史版本入口以 Google Sites 側邊欄的現行導覽為準；首頁不硬編碼最新版本號。
- [x] 建立公開截圖暫存目錄 `mailbox/00-Shared/未整理/`，供專案負責人放入可公開的側邊欄與網站畫面。
- [x] 已取得並檢視側邊欄截圖；當時可見 FP、v70.15、v70.8、v63、v1，已建立 `docs/GOOGLE_SITES_SIDEBAR_REFERENCE.md` 保存畫面觀察與來源。
- [x] 已取得 v70.15、v70.8 對應頁面截圖，確認網址分別為 `/v70-15`、`/v70-8`，並更新版本對照紀錄。
- [x] 專案負責人已澄清 v70.8 紅色註記：它指向來源檔 `51_s_8_a_box_v70_FIX8.html`，應辨識為 `v70 FIX8`，不是 v1.8；已在 ChatGPT 檔案庫找到原始檔並檢查 `v70-fix8` 內部標記。
- [ ] 專案負責人日後依其決定刪除 Google Sites 上的 v70.8／v70 FIX8 頁面；刪除尚未執行。本專案協作者不修正該版四語系 badge，也不再把 FIX8 原始檔歸檔列為 badge 修正的前置工作。
- [ ] 補充 v63、v1 對應頁面截圖／網址；手機側邊欄另行實測。

## 歷史規格｜私人回饋架構與資料契約（依 D-020 暫停）

> 本節 v0.1.1 契約、Private／Public Store、Apps Script、查詢憑證與代理權限均為歷史設計；以下尚未完成項目全部暫停，不是目前的近期任務。現行公開回報流程改依 D-020 與「D-020 公開回報 MVP 操作化」任務執行。若要重啟，必須重新取得專案負責人同意。

- [x] GPT-6（2 號作者）：已提交回饋資料契約 v0.1.1 修訂草案，定義提交欄位、API、錯誤碼、Private／Public Store 隔離、查詢憑證與權限邊界；尚未核准實作。
- [x] GPT-6（2 號作者）：已把 Claude 網站審查 P0-1（投稿／站長端部署身份分離）、P0-2（核准後推送獨立公開資料）、P0-3（公式注入／Stored XSS）及 P1 查詢憑證、資料最小化、濫用與代理範圍，整理成契約及驗收條件。
- [x] Gemini Hydrogen（1 號作者）：已完成原 v0.1 契約與首頁欄位映射複核，結論有條件通過；意見摘要已歸檔於 Gemini 信箱。
- [x] Gemini Hydrogen（1 號作者）：已完成 v0.1.1 第二次複核，結論為通過，可作為 Phase 2 PoC 與待核准規格基準；仍須由專案負責人核准 §14 O-01～O-09、保存期限及隱私告知。
- [ ] 專案負責人：審閱 v0.1.1 的資料收集範圍、公開摘要同意、查詢憑證與站長管理方式，核准後才進入正式串接。
- [ ] 決定回饋資料保存期限、刪除要求、備份週期與通知政策。
- [ ] 以虛構資料驗證 Apps Script 投稿端／站長端部署身份、Google Sites 嵌入及跨網域 POST；PoC 通過前不開放正式收件。
- [ ] 代理身份驗證、案件指派與最小權限留待後續獨立設計；未確認前不開發私人工作台。

## 待後續評估｜不代表近期承諾

- [ ] 版本區：建立網站可讀的版本索引與核實下載入口；共用 HTML 快照維持放在 `shared/releases/`。
- [ ] 資料整理頁：角色資料 schema、理論基準、來源、版本、核對狀態與過期標記。
- [ ] 玩家案例投稿格式、審核、授權與公開規則。
- [ ] 報名流程：招募狀態、最少資料欄位、保存期限及管理流程。
- [ ] 冒險者公會公開大廳；私人工作台必須等身份驗證與後端授權通過設計審查再做。
- [ ] 設計各協作查核職責的考核題型、評分準則及低風險試用任務。
- [ ] 確認內部查核名冊、登入身份驗證及後端逐案授權方案。
- [ ] 輕量養成備忘或個人目標紀錄（先評估是否真的需要帳號／雲端同步）。
- [ ] 備份還原、回歸測試、資料過期檢查與維護成本檢視。

## 測試者報名資格規格

- [x] 專案負責人已確認採固定欄位、不設選擇題／長篇簡答考卷，改以隨機抽選申請者完整 Box 中的一名已測定角色，並核對抽中角色是否達到該版本畢業面板門檻。
- [x] GPT-6（2 號作者）：建立 `docs/TESTER_REGISTRATION_SPEC.md` v0.2 與 D-018；當時的 v70.15 歷史快照記錄 44 名理論已測定角色及 Box 整體 ≥85% 門檻。v70.15 現已確認不完整，該 44 名名單僅供歷史追溯，不可直接用於未來招募。
- [ ] 建立版本鎖定的理論測定名單／整體畢業門檻資料介面；避免複製第二份不同步的角色資料。
- [x] GPT-6（2 號作者）：建立不連資料庫的純抽選核心 PoC `site/guild/poc/TESTER_DRAW_CORE.gs`；本地 V8 模擬自測 192 個確定性案例與 3 個輸入驗證案例通過。
- [ ] 在真實 Apps Script V8 執行 `Utilities.getUuid()`／`computeDigest()` 測試，並整合 LockService、候選快照凍結、同批次去重、資料持久化及不可重抽紀錄。
- [ ] 實作遊戲內完整角色清單截圖與 Box 分享快照的完整性核對；目前沒有已驗證的官方帳號 API，不能保證分享快照等於完整持有名單。
- [ ] 建立抽中角色的局外面板證明與同版本單人評分核驗；未抽離伺服端計分模組前，不可只信任客戶端百分比。
- [ ] 核准 Tester Store 的聯絡資料／角色清單與面板證明圖片告知、存取權、保存期限與刪除政策。
- [ ] 獨立報名表與後端上線前，首頁測試者入口維持未開放；不得接入一般回饋 API。

## 任務交付格式

每項實作任務應包含：負責者、輸入版本／檔案、預期成果、驗收條件、未完成事項及測試證據。未實測項目標記「未驗證」，聊天中的程式碼預覽不等於已提交或已部署。


- [x] GPT-6（2 號作者）：已備份第二輪修正前 HTML 至 `mailbox/02-GPT-6/2026-12-13_首頁第二輪修正前備份.html`（來源 Blob SHA：`a65cdab91f5c747da84a30e37a1a90924dcb7c07`）。
- [x] GPT-6（2 號作者）：已採納 Gemini 1-1／1-2 有效技術意見：補 `SITE_CONFIG`、保留空白 `APPS_SCRIPT_URL`、未確認人工回饋連結不啟用、版本 placeholder 改成動態描述；依現行 D-004 拒絕過期的「回饋優先」順序建議。
- [x] GPT-6（2 號作者）：第二輪靜態檢查通過：JS 語法可編譯、DOM ID 無重複、腳本 ID 引用完整、HTML 無硬編碼外部 href、未確認 HoYoLAB URL 已移除、工具入口仍在回饋入口之前。
- [ ] 1 號作者 Gemini Hydrogen：如可投入，對目前 Blob `2529e11dc29bbe3d52fbafaae024b4fb566018cc` 進行獨立複核；先前報告針對舊 Blob，不可視為本輪複核。
- [ ] 專案負責人：在 Google Sites 預覽／發布環境檢查 iframe 高度、桌面與手機版；不需要自行撰寫 HTML。


## 首頁第三輪語言修正（2026-12-13）

- [x] GPT-6（2 號作者）：先備份第二輪 HTML 至 `mailbox/02-GPT-6/2026-12-13_首頁第三輪語言與文案修正前備份.html`，再更新首頁。
- [x] GPT-6（2 號作者）：首頁採 `zh-Hant-TW` 語系標記，主要 UI 標籤改為台灣繁體中文；保留必要品牌／專有名稱。
- [x] GPT-6（2 號作者）：修正回饋入口與「測試者報名」文案，確保不暗示外部回饋管道已確認或已完成正式報名。
- [x] GPT-6（2 號作者）：第三輪靜態檢查通過；首頁 Blob SHA：`3484838415cf742244ff4499dfe8dbb895c5cacc`。
- [ ] GPT-6（2 號作者）：進行真實瀏覽器互動測試及 Google Sites 桌面／手機 iframe 驗收。
- [x] v70 FIX8 四語系 badge 修正需求已依專案負責人最新決定取消；該版預計日後刪除，不在本輪修改版本來源。


## 首頁第四輪本機草稿安全操作（2026-12-13）

- [x] GPT-6（2 號作者）：先備份第三輪 HTML 至 `mailbox/02-GPT-6/2026-12-13_首頁第四輪草稿清除確認修正前備份.html`，再修改正式首頁。
- [x] GPT-6（2 號作者）：清空本機草稿需二次確認；取消會關閉確認區並恢復原按鈕焦點。
- [x] GPT-6（2 號作者）：第四輪靜態檢查通過（JS 語法、DOM ID 唯一性／引用完整性、刪除確認流程檢查）；Blob SHA：`aa1f0bed7c30c153430638d0b96d4d209588f092`。
- [ ] GPT-6（2 號作者）：在真實瀏覽器測試清空確認區、取消、確認清空及 localStorage 寫入失敗情境。


## Google Sites 嵌入準備（2026-12-13）

- [x] GPT-6（2 號作者）：從首頁來源 Blob `aa1f0bed7c30c153430638d0b96d4d209588f092` 產生 `site/GOOGLE_SITES_EMBED_CODE.html`；包含內嵌 CSS、頁面 HTML 與 JavaScript，不含完整文件外殼。
- [x] GPT-6（2 號作者）：新增 `site/GOOGLE_SITES_EMBED_GUIDE.md`，說明 Google Sites Embed Code 操作與驗收注意事項。
- [ ] 專案負責人：在 Google Sites FP 編輯器插入嵌入片段，完成桌面與手機預覽；未通過前不要發布新版首頁。


## 首頁第五輪：FP 定位與四語切換（2026-12-13）

- [x] GPT-6（2 號作者）：首頁正式定位為 Google Sites FP 頁本身；移除品牌返回連結、頁尾返回首頁連結及不必要的 `fpUrl` 設定。
- [x] GPT-6（2 號作者）：加入繁體中文、簡體中文、English、日本語四語切換，涵蓋主頁、表單、對話框、提示、草稿與草稿輸出；語言偏好盡力保存於瀏覽器。
- [x] GPT-6（2 號作者）：第五輪第一個完整四語首頁 Blob SHA：`d9206358e25043786865efde2feac52448af9323`；修改前備份：`mailbox/02-GPT-6/2026-12-13_首頁第五輪多語切換與FP定位修正前備份.html`。
- [x] GPT-6（2 號作者）：重新產生最終嵌入片段 Blob SHA `34510b2173ccd22e59166c22558525d4ea95f9e9`，更新操作說明 Blob SHA `f28a60a392f4970e671bb2cd6759edf00b89beac`。
- [x] GPT-6（2 號作者）：靜態檢查四語字典 key 完整、JS 語法、DOM ID 唯一性及引用完整性、無返回首頁連結。
- [ ] 專案負責人：實際測試四語切換、重新載入後語言記憶、Google Sites 桌面／手機 iframe 高度與裁切。
- [ ] 專案負責人：日後按其決定刪除 Google Sites v70.8／v70 FIX8 舊頁；尚未執行，本輪不修正該版 badge。
- [x] 截圖視覺判讀（2026-12-14 後續完成）：2026-12-13 22:01:24 至 22:02:23 新增的五張截圖已逐張開啟，判定為歷史 FP／版本／回饋 UI；其中包含已停用的聯絡欄與測試者報名選項，不作為現行介面依據。


## 四語切換補強：既有草稿分類標籤（2026-12-13）

- [x] GPT-6（2 號作者）：既有本機草稿的分類與受影響項目標籤會隨首頁語言切換；產生／複製／下載草稿時使用當前語言標籤。
- [x] GPT-6（2 號作者）：玩家自由輸入的詳細說明、角色／頁面與聯絡內容保留原文，不自動翻譯。
- [x] GPT-6（2 號作者）：更新後首頁 Blob SHA `5fa20106742c5b0cfea3f34f5ca1549752798a93`，並重新產生嵌入片段 Blob SHA `34510b2173ccd22e59166c22558525d4ea95f9e9`；修改前已備份舊首頁與舊嵌入片段。
- [ ] 專案負責人：實際建立不同語言草稿後切換語言，確認既有草稿卡片與複製／下載內容標籤同步。


## 1-2 複核與 Sites 實機回報後修正

- [x] 紀錄 1-2 檢查基準：首頁 SHA `5fa20106742c5b0cfea3f34f5ca1549752798a93` 衍生的嵌入片段；其入口主次建議依現行 D-004 不採納。
- [x] 專案負責人回報舊版桌面：無雙層捲軸、頁尾完整、工具與回饋 Modal 可顯示／關閉且無裁切。
- [x] 專案負責人回報手機首屏：響應式、漢堡側欄及主要排版正常；手機 Modal 尚未點測。
- [x] GPT-6 以內嵌 SVG 取代三處可能缺字的符號，並增加側邊提示條左側留白。
- [x] 新首頁 Blob SHA `fc16afdb90f65317f2178a42a67ac75dccb278d5`、新嵌入片段 Blob SHA `3acfa74b623263a759fb38ad1bd72f051073bfae`；修正前完整備份另存於 `mailbox/02-GPT-6/2026-12-13_桌機手機實機驗收後SVG圖示與提示條安全區修正前備份.html`。
- [x] 最新版嵌入片段已由專案負責人回報在正式 FP 頁面完成桌面回歸：SVG 正常、提示條避開 `(i)`、回饋 Modal 表單產生草稿／捲動／關閉通過。
- [x] 專案負責人：已確認手機版新版回饋 Modal 的填寫、產生草稿後捲動與關閉均無問題。
- [x] 最新版嵌入片段獲獨立程式碼審查通過；工具卡片 `▦` 偏小記為低風險、不阻擋項目。
- [ ] tools/data/adminSite 等空白設定欄位維持預留，不在對應頁面／功能完成前建立假按鈕。


## 最新版手機 Modal 實機結果

- [x] 專案負責人確認手機版回饋 Modal 可正常填寫、產生草稿、內部捲動及關閉。
- [x] 桌面版新版回饋 Modal 與 SVG／提示條安全區亦已通過專案負責人實機回報。
- [ ] 四語切換與語言記憶、既有草稿管理、複製／下載實際操作、localStorage 失敗情境、鍵盤／焦點循環仍列為後續專項回歸；不得與本次 Modal 通過混為一談。


## 歷史規格｜Phase 2 私人資料契約 v0.1.1 審查紀錄（依 D-020 暫停）

> 以下是已完成的規格審查紀錄；後續 PoC、核准與部署清單暫停，不要依此建立私人資料區或後端。

- [x] GPT-6（2 號作者）：完成 v0.1 原審查版；Blob SHA：c832874c6aef2719ee7b0e0aae3176a7bc317e99。
- [x] Gemini Hydrogen（1 號作者）：完成 v0.1 前端可串接性複核，結論為有條件通過；審查摘要已歸檔於 mailbox/01-Gemini-Hydrogen/2026-12-13_回覆_Gemini_Phase2契約複核摘要.md。
- [x] GPT-6（2 號作者）：完成送審版 v0.1.1；Gemini 實際審查基準 Blob SHA：271af6ca6cc473b26e59351e42c5c3e76c26ef99。後續追加複核紀錄後，現行文件 Blob SHA 另見 GitHub 最新檔案版本。
- [x] GPT-6（2 號作者）：更新 FEEDBACK_SYSTEM 與 docs 文件索引，並將原審查意見轉為 v0.1.1 修改紀錄。
- [ ] 專案負責人：核准／修訂資料收集、公開同意、查詢憑證遺失風險、保存期限與部署方向。
- [ ] 以虛構資料執行 Apps Script fetch POST 與直接嵌入 Web App 比較 PoC；核對 CORS、302 redirect、授權提示及四種瀏覽器。
- [ ] 以虛構資料測試 256-bit token、同 requestId 同 payload 重試、重複提交、LockService 逾時、公式注入與純文字輸出。
- [ ] GPT-6（2 號作者）：PoC 通過且專案負責人核准後，才建立正式 Apps Script／資料表及串接首頁。


## 冒險者公會二階實作挑戰（D-019）

- [x] GPT-6（2 號作者）：依專案負責人授權，確定二階題目數量、屬性、測試方式與統一評分線；建立 `docs/INTERVIEW_CHALLENGE_SPEC.md` v0.1。
- [x] GPT-6（2 號作者）：釐清 D-018 一階工具測試者資格與公會二階志願協作招募的界線；只有一階通過且受邀者進入二階，一階通過者不必自動參加，二階未通過不影響一階資格。
- [ ] 建立 12 欄面板與六個驅動盤槽位（6 主詞條＋最多 24 副詞條）的測試輸入介面。
- [ ] 建立 4 個植入錯誤的虛構題目包、答案鍵、100 分自動評分與一次補測機制。
- [ ] 驗證穿透率／穿透值、百分比／固定數值、空值／0 的欄位區分及保存還原。
- [ ] 建立二階後續低風險試作與逐項最小權限授權流程；二階通過不直接授權內部資料或管理權限。
- [ ] 定期招募觀察只檢查新申請者及邀請候選，不安排已加入者重考。


## 2026-12-14｜首頁公開 GitHub 回報流程（D-020）

- [x] GPT-6（2 號作者）：移除首頁測試者申請按鈕、一般回饋中的測試者申請分類及事件監聽器；D-018 規格與 PoC 保留，申請暫時關閉。
- [x] GPT-6（2 號作者）：移除回報表單的稱呼／聯絡方式欄位，更新四語公開回報告知與確認勾選。
- [x] GPT-6（2 號作者）：回報預覽可建立預填 GitHub 公開 Issue；首頁不含 GitHub Token，使用者仍須自行在 GitHub 確認並提交。
- [x] GPT-6（2 號作者）：建立 `feedback/README.md` 與 `feedback/inbox/README.md`，定義公開 Issue 收件及人工核准後歸檔流程。
- [x] GPT-6（2 號作者）：建立 `.github/ISSUE_TEMPLATE/config.yml`，允許首頁預填的空白 Issue。
- [ ] 專案負責人：把 `site/GOOGLE_SITES_EMBED_CODE.html` 重新嵌入正式 Google Sites FP 首頁；確認桌面及手機版。
- [ ] GPT-6（2 號作者）：待正式嵌入後，依專案負責人回報檢查四語切換、公開確認、GitHub Issue 標題／內文預填與錯誤情境。
- [ ] 管理者：收到真實回報後，確認內容適合公開，再將去識別化摘要手動歸檔到 `feedback/inbox/`；目前不是自動寫檔。

## 2026-12-14｜公開回報流程實機驗收補記

- [x] GPT-6（2 號作者）：從 mailbox/00-Shared/未整理/ 直接檢視四張截圖；手機、桌面各包含首頁預覽與 GitHub Issue 預填畫面。
- [x] GPT-6（2 號作者）：核對公開 Issue #3（https://github.com/SRVSZiwei/zzz-54score-aitoai/issues/3），確認標題、分類、受影響項目、測試角色、v70.15 與預設測試說明吻合，Issue 已成功建立且保持 open。
- [x] GPT-6（2 號作者）：確認「首頁公開回報流程測試，尚未正式提交。」是先前指定的測試文字，保留作證，不要求使用者修改或重建。
- [x] GPT-6（2 號作者）：更新 docs/STATUS.md 及本資料夾 README，記錄四張圖片用途與證據界線。
- [ ] GPT-6（2 號作者）：核對 Google Sites 目前發布內容是否精確對應改名後的最新嵌入片段 SHA；截圖與 Issue #3 可證明流程曾成功，但截圖不能證明發布內容的完整 SHA。
- [ ] GPT-6（2 號作者）：測試未勾選公開同意時是否阻止產生／前往 GitHub；完成 zh-TW／zh-CN／en／ja 四語切換與語言記憶回歸。
- [ ] GPT-6（2 號作者）：測試草稿複製、.txt 下載、暫存／讀取、舊草稿 contact 欄位清理、localStorage 失敗提示及鍵盤焦點操作。
> 提醒：專案負責人無需重新上傳四張圖片、無需重建 Issue #3，也無需更改 Issue #3 的測試說明。


## 2026-12-14｜D-020 公開回報 MVP 操作化

- [x] GPT-6（2 號作者）：核對首頁實際分類／模組選項、450 字說明限制，以及目前 Repository 可用的 GitHub 預設標籤。
- [x] GPT-6（2 號作者）：建立 `feedback/OPERATIONS.md`，補齊公開安全檢查、Issue 分類、標籤對照、核查紀錄、回覆範本、開／關狀態及人工歸檔流程。
- [x] GPT-6（2 號作者）：更新 `feedback/README.md` 和 `feedback/inbox/README.md`，使其與 D-020 及首頁欄位一致。
- [x] GPT-6（2 號作者）：新增 `feedback/inbox/TEMPLATE.md`，規定歸檔前要去識別化及站長核准，排除流程測試 Issue #3。
- [x] GPT-6（2 號作者）：更新 `docs/ROADMAP.md`、`docs/README.md`，標示私人回饋後端暫停及公開回報 MVP 現行範圍。
- [ ] 管理者：第一筆真實玩家回報出現後，完成一次分類、留言回覆、核查、站長核准及去識別化歸檔的完整演練。
- [ ] 若未來要恢復測試者報名或私人後端：先取得專案負責人新授權，重啟獨立需求與安全審查，不得直接依照歷史契約部署。


## 2026-12-14｜公開回報帳號可見性告知（必要待辦）

- [x] GPT-6（2 號作者）：確認 GitHub Issue 公開頁會顯示提交者的 GitHub 帳號名稱及公開個人資料。
- [x] GPT-6（2 號作者）：在公開回報 README 與操作手冊加註「本流程不是匿名投稿」。
- [x] GPT-6（2 號作者）：更新首頁 zh-TW／zh-CN／en／ja 的公開確認文字與回報預覽警告，明示提交者使用的 GitHub 帳號名稱／公開個人資料也會公開；首頁 SHA `bdd14438ebffef48f9f5e527d1ed09fac597cde3`。
- [x] GPT-6（2 號作者）：重新同步 Google Sites 嵌入片段並確認來源 SHA 一致；嵌入 SHA `7d78e24744f1b989570d4f5f3ac7882fbdf6e5b3`，並更新嵌入操作說明。
- [ ] 專案負責人：把最新嵌入片段重新貼回正式 Google Sites FP，完成桌面／手機公開告知及預填流程回歸。
- [ ] 專案負責人：將新版嵌入片段更新至正式 FP，完成桌面與手機公開告知回歸；舊 Issue #3 與四張舊截圖只作既有版本證據，不要求重建。


## 2026-12-14｜每週回饋巡查排程（取代公會招募觀察）

- [x] GPT-6（2 號作者）：確認原「公會招募觀察」排程已改為每週公開 GitHub 回饋巡查；因 D-020 暫停測試者報名，改為公開 GitHub 回饋巡查，不另建立重複排程。
- [x] GPT-6（2 號作者）：建立 `feedback/TRIAGE_POLICY.md`，定義 Severity S0–S4、Priority P0–P3、10 分制及證據信心 C0–C3。
- [x] GPT-6（2 號作者）：建立 `feedback/REVIEW_LOG.md` 作為巡查游標、去重及每次結果紀錄。
- [x] GPT-6（2 號作者）：建立 Gemini 信箱交接規格，提供其定期讀取重大 Bug 交接文件的排程指令；Gemini 排程由專案負責人自行安裝。
- [x] GPT-6（2 號作者）：更新回饋 README、文件索引、STATUS、TASKS、ROADMAP，記錄排程用途及分工。
- [ ] GPT-6（2 號作者）：完成第一次正式排程巡查，驗證 Issue 分頁、時間游標、去重及通知結果。
- [x] 專案負責人：依交接規格建立 Gemini 每週重大 Bug 複核排程；依其確認訊息，排程於每週日傍晚至夜間檢查新交接，並在目前 Gemini 對話通知複核摘要與草稿。


- [x] 專案負責人：將「每週回饋巡查」改為每週日 16:00（Asia/Taipei，彈性時間）；GPT-6 已核對現行排程，未覆寫使用者設定。
- [x] GPT-6（2 號作者）：同步修正 D-021、STATUS、TASKS 與 Gemini 交接規格；版本影響只判斷是否影響目前最新正式發布版本。


- [x] GPT-6（2 號作者）：人工複查公開 GitHub Issues 與 Gemini 信箱；排除 Issue #3 流程測試及 #1／#2 已合併 PR，確認目前無實質玩家 Bug 或待複核重大交接。
- [x] GPT-6（2 號作者）：修訂 Gemini 交接規格，要求每次掃描所有尚無對應 `Gemini_複核` 回覆的交接檔，避免兩個週日彈性排程重疊造成漏件。
- [ ] 專案負責人：評估是否將 Gemini 每週複核排程改至星期二，以降低其早於 GPT-6 完成週日巡查的風險；若保留週日，維持全量未複核交接掃描規則。


- [x] 專案負責人：同意 GPT-6 提前巡查；GPT-6 排程已更新為每週六下午（目標 15:00，Asia/Taipei），Gemini 維持每週日傍晚至夜間複核。


## 2026-12-14｜版本資訊索引初版

- [x] GPT-6（2 號作者）：新增 `site/versions/index.html` 完整獨立頁面，採四語切換；v70.15 當時曾以正式入口呈現，後依專案負責人更正為不完整留存版。
- [x] GPT-6（2 號作者）：新增 `site/versions/GOOGLE_SITES_EMBED_CODE.html`；來源 Blob SHA `9b77dce9d24ab292ac141964e4cf94ca283efb71` 與嵌入檔內註記一致。
- [x] GPT-6（2 號作者）：更新 `site/versions/README.md`，明確記錄版本入口核實規則、嵌入方式與未核實下載不得公開的限制。
- [x] GPT-6（2 號作者）：靜態結構檢查未發現重複 ID；四語切換按鈕、script 標籤及來源 SHA 註記均通過檢查。
- [ ] 專案負責人：將版本區嵌入片段貼入 Google Sites 的版本總覽頁，預覽並驗收桌面／手機版。
- [x] GPT-6（2 號作者）：收到 1-2 回報後，獨立核對 main 的版本頁來源 SHA、嵌入片段 SHA、片段來源註記及完整 body 一致性，全部相符。
- [x] 專案負責人：已回報手機真機 ver-p 的四語按鈕換行、卡片間距、Google Sites 側欄入口及頁尾通過；不再要求重測。

**目前狀態（歷史複核紀錄）：** ver-p 桌面端依 1-2 回報有條件通過，手機版另由專案負責人回報通過。已發布頁是否逐位元對應指定 GitHub SHA 無法由頁面本身直接證明；這是來源追溯限制，不是要求專案負責人重新發布。沒有已核實的正式 EXE／安裝包 Release，不得建立桌面下載按鈕。

## 2026-12-14｜ver-p 正式頁面複核歸檔

- [x] 1-2 已回覆 ver-p 一般訪客桌面實機複核：1280×937、免登入存取、原生側邊欄、版面／捲軸、v70.15 三個連結及四語切換通過；未發現 S0–S3 桌面阻擋缺陷。
- [x] GPT-6（2 號作者）：將 1-2 回覆完整歸檔至 `mailbox/01-Gemini-Hydrogen/2026-12-14_回覆_1-2_ver-p正式頁面實機複核.md`，並追加 main Blob SHA 獨立比對結果。
- [x] GPT-6（2 號作者）：確認版本來源 SHA 與嵌入片段來源註記一致，兩份檔案的頁面 body／嵌入內容一致；此結果不等於證明 Google Sites 已發布頁綁定該 SHA。
- [x] 專案負責人：回報手機版四語按鈕換行、卡片間距、手機側欄入口及頁尾均通過；GitHub 外部連結的顯著性另作降低處理。
- [ ] 專案負責人／1-2：若需直接證明線上頁面的嵌入來源，提供 Google Sites 編輯器中嵌入區塊的程式碼比對，或在發布後重新貼入目前 main 嵌入片段並保存發布紀錄。

**判定：** ver-p 桌面端有條件通過；程式碼無需因本次桌面複核修改。手機端與線上 SHA 綁定證據仍待補齊。

## 2026-12-14｜GitHub 來源連結顯示層級調整（D-022）

- [x] 專案負責人採納 GPT-6 建議：保留 GitHub 版本說明與 HTML 原始碼連結，但將其收納於預設收合的「進階資訊（GitHub）」。
- [x] GPT-6（2 號作者）：更新 `site/versions/index.html`，四語均顯示進階區標題與說明；主要入口只保留 v70.15 Google Sites 留存頁，且明確標示不完整。
- [x] GPT-6（2 號作者）：重新產生 `site/versions/GOOGLE_SITES_EMBED_CODE.html`，來源 SHA 與目前完整頁面一致。
- [x] GPT-6（2 號作者）：更新 `site/versions/README.md` 及 D-022，說明公開唯讀、無 Token、不要求授權的安全界線；收合不等於保密。
- [ ] 專案負責人：重新嵌入最新版本區片段，確認進階區預設收合、展開後兩個 GitHub 連結可用；不需重做已通過的整套手機測試。


## 2026-12-14｜全 Repository 清理與版本狀態更正

- [x] GPT-6（2 號作者）：盤點 main 共 112 個追蹤檔案與 11 個分支；讀取主要規格、協作、回饋、版本、網站及桌面建置文件。
- [x] GPT-6（2 號作者）：將 v70.15 從 `shared/releases/stable/` 改列至 `shared/releases/incomplete/`；原始 HTML Blob SHA 不變，版本說明改為不完整留存版。
- [x] GPT-6（2 號作者）：同步更正 Ver-P 四語文字、GitHub 進階連結路徑、版本索引 README 與共用版本目錄規則。
- [x] GPT-6（2 號作者）：在未整理 README 記錄 v63 為專案負責人指定的舊版本；不移動、不推薦、不自動列入正式版本入口。
- [x] GPT-6（2 號作者）：修正 Preview 1.2／1.3／1.4 HTML title 中錯誤沿用 1.1 的標籤；只更動 title metadata。
- [x] GPT-6（2 號作者）：從 BAT .txt 檢查副本移除機器專用絕對路徑，重新檢查 goto 標籤。
- [x] GPT-6（2 號作者）：將 v70.15 的 44 名測定角色資格資料改註為歷史基準；未來測試者招募須以新通過驗收的版本重建清單。
- [x] GPT-6（2 號作者）：將三個相同空白 placeholder 保留原因寫入 archive README，未刪除原檔。
- [x] 專案負責人：已確認新版 Ver-P 已發布；「不完整留存版」與 GitHub 進階區的更新不再列為待辦。
- [ ] 專案負責人：將首頁最新版嵌入碼重新貼回 FP。
- [ ] 專案負責人：確認 D-023 正式發版／回退流程提案；確認前不做自動發版或刪除舊分支。
- [ ] GPT-6：檢查完其餘 Markdown 與 HTML 歷史備份，完成分支保留／封存建議；PNG 需另做視覺盤點。


## 2026-12-14｜全 Repository 稽核後的現行任務（以本節覆蓋過期快照）

- [x] GPT-6：核對 `main` 完整遞迴樹，共 116 個追蹤檔案、40 個資料夾；確認 11 個分支、0 個開啟中的 Pull Request。
- [x] GPT-6：讀取主要專案／系統／網站／桌面／回饋／版本文件，並實際開啟 `mailbox/00-Shared/未整理/` 中全部 12 張 PNG；完整盤點範圍及未做逐行程式審查的界線見 `docs/FILE_AUDIT.md`。
- [x] GPT-6：從 ChatGPT 檔案庫找回 `51_s_8_a_box_v70_FIX8.html`，核對 735,315 bytes、SHA-256 `26a7ec262e196cf37924d6affbaf8f11485884194a27fca36cb8da9b16fddd3a`。來源已驗真，但正本尚未 byte-exact 上傳 GitHub。
- [x] GPT-6：更新 v71 checklist，將 FIX8 原始檔來源與 hash 核驗標為通過；v71 canonical source 與 manifest 仍未完成 M0。
- [x] GPT-6：Ver-P 不完整狀態 pill 改為警示色，GitHub 連結保持預設收合，source/embed 同步且 SHA 註記、body、警示樣式已靜態核對一致。
- [x] GPT-6：修正文檔與 D-004 工具第一／D-020 公開回報及暫停私人後端不一致的地方；保留歷史設計與舊版本，未刪除分支。
- [x] 專案負責人：已確認最新版本區早已發布；v70.15 警示標籤與 GitHub 進階區更新不再要求重做。
- [ ] 專案負責人：將首頁 D-020 最新嵌入片段貼回 FP 並發布；這是獨立於 ver-p 的另一項發布。
- [x] GPT-6：依專案負責人指示，從目前 main 刪除含個人 GitHub 使用者名稱的 `mailbox/00-Shared/未整理/IMG_3739.png`（commit `94d2645d2b43747a96dde821cbd7d7750c7d9364`）；重新檢查 main tree 已不存在。未重寫 Git 歷史，舊 commit 仍可能存取原圖。
- [ ] GPT-6：以已驗真的 FIX8 為唯讀基準，比對 `shared/app/ZZZ54Score_v70_Source.html` 與 v71 診斷／候選檔，先交付公式、資料、功能差異表；不覆蓋 FIX8 或共用 HTML。
- [ ] 專案負責人：確認 D-023 正式發版／回退流程提案；確認前仍維持草案。


## 2026-12-14｜v71 整合計畫後續（新增）

- [x] GPT-6：新增 docs/V71_INTEGRATION_PLAN.md，列出 v70 FIX8、main 共用來源、Hotfix 3、邊際診斷線、0.4.8／0.4.9 與 R3 Builder 的差異及不可混淆事項。
- [x] GPT-6：實際解壓並執行 0.4.9 Baseline Lock 內附 verify_baseline.py；結果 PASS，FIX8 的 bytes／SHA-256 與 Library 原件一致。
- [x] GPT-6：補正 desktop/build、desktop、desktop/releases 文件，將 Python 3.15.3 Preview R3 Builder 明確限定為診斷預覽線；它預設需要的 HTML 不在 main，沒有正式 EXE。
- [x] GPT-6：更新 Google Sites 截圖參考文件，完成五張歷史截圖視覺判讀狀態，補入手機側欄通過的專案負責人回報。
- [ ] GPT-6：完成 FIX8／main v70 Source／Hotfix 3／邊際診斷線的函式級差異報告，並選定 v71 canonical source 前的依據；不得先合併整份 HTML。
- [ ] GPT-6：對四條大型 HTML 做行級／AST 差異，檢視計分函式、角色 variant、狀態分類、Box／JSON／localStorage、模式切換與下載 UI。
- [ ] GPT-6：以獨立測試案例驗證 105% clamp、固定 overflow 權重、逐角色條件、54 詞槽位合法性；所有數值差異先記錄，不寫回 FIX8。
- [ ] 專案負責人：將 FP 的 D-020 最新嵌入碼貼回 Google Sites 並發布（與已完成發布的 Ver-P 分開追蹤）。
- [x] GPT-6：已依專案負責人指示，從目前 main 移除 IMG_3739.png；未重寫 Git 歷史，舊 commit 仍可能存取原圖。


## 2026-12-14｜初步 HTML 行級差異結果

- [x] GPT-6：對 FIX8、Hotfix 3、邊際診斷三份 Library HTML 執行逐行文字 diff；分別得到 33、3、36 個 diff hunks。
- [x] GPT-6：對三份 HTML 共六個 inline JavaScript 區塊執行 node --check，全部通過。
- [x] GPT-6：確認 Hotfix 3 新增理論測定與資料來源狀態函式；診斷線增加四態邊際顯示，但仍先將 res.pct 截至 105%，未解決未截斷 raw score 問題。
- [x] GPT-6：建立 docs/V71_CODE_DIFF_REPORT.md 並連結於文件索引。
- [ ] GPT-6：取得 main 共用 HTML raw 內容並納入同一工具鏈 diff；目前只核對 Blob／尺寸／結構標記，不能稱四方差異已完成。
- [ ] GPT-6：逐個檢查 44 個 THEORY_MEASURED_AGENT_IDS 的 benchmark、54 詞合法性與來源依據，決定是否保留「已測定」狀態。
- [ ] GPT-6：為每個角色建立 raw score／display score 測試，修正 105% clamp 對邊際診斷的遮蔽；不改寫 FIX8。
- [ ] GPT-6：對 Hotfix 3 的下載流程、版本旗標、BAT／EXE 說明做 Windows 實測前的安全與檔案依賴檢查。


## 2026-12-14｜最後檔案總數校正

- [x] GPT-6：新增 v71 整合計畫與程式差異報告後，重新盤點 main：116 個追蹤檔案、40 個資料夾、75 Markdown、23 HTML、12 PNG、6 個其他檔案；11 個分支、0 個開啟中的 PR。


## 2026-12-14｜Ver-P 五類版本入口規格

- [x] GPT-6：建立 `docs/VERSION_CENTER_SPEC.md`，記錄最新正式、最新半成、最穩定、最初、正在趕工中五個入口及其資料模型。
- [x] GPT-6：建立 `site/versions/VERSION_REGISTRY.json`；依 main 的最新可追溯預覽快照登錄 Preview 1.4 為最新半成候選，其他未核實槽位維持 null；「正在趕工中」因沒有最新正式版基準而隱藏。
- [x] GPT-6：明確定義「正在趕工中」只在最新半成存在、最新正式存在，且半成 updatedAt 嚴格晚於正式 releaseDate 時顯示；缺值、同日或無效日期一律隱藏。
- [x] GPT-6：保留 v63 在未整理區，不把 v63、v70.15 或任何未驗收版本自動指定為正式／最穩定／最初。
- [ ] GPT-6：建立版本登錄資料檔，逐筆核實可用快照、版本日期、SHA、狀態與入口。
- [ ] GPT-6：依已核實資料實作 Ver-P 五個版本槽位與四語文案；沒有可核實資料的槽位保持空白／隱藏，不填假資訊。
- [x] 專案負責人：Ver-P 新版已發布（專案負責人於 2026-12-14 對話確認早已完成）；不再要求重貼。


## 2026-12-14｜Ver-P 五類版本入口前端實作

- [x] GPT-6：依 D-024 將 Ver-P 改為五個獨立槽位：最新正式、最新半成、最穩定、最初、正在趕工中。
- [x] GPT-6：前端讀取 VERSION_REGISTRY.json 的已核實資料快照；Preview 1.4 顯示為內部測試快照，不提供公開下載入口。
- [x] GPT-6：最新正式、最穩定、最初目前均維持誠實空狀態；未將 v63、v70.15 或其他未核實版本填入。
- [x] GPT-6：實作「正在趕工中」嚴格日期條件；缺少正式版、缺日期、無效日期或半成日期不晚於正式發布日期時隱藏。
- [x] GPT-6：補齊五槽位繁中、簡中、英文、日文文案與手機單欄／桌面雙欄版面。
- [x] GPT-6：重新產生 Google Sites embed；已核對 embed 來源 SHA 指向最新 index.html，且嵌入 fragment 與來源頁中的主體完全一致。
- [ ] GPT-6：進一步執行 JavaScript 語法檢查與實際瀏覽器互動測試；目前完成的是來源／嵌入一致性及靜態條件檢查，不能宣稱瀏覽器驗收通過。
- [x] 專案負責人：Ver-P 新版已發布；此歷史部署任務完成。


- [x] GPT-6：Ver-P 最終修正後 SHA 更新：source 942119e68e1d183794848193e9d4143540edda18；embed 682025c932ee1d76da6a0d4b8cb76862c824e10c。已通過 inline JavaScript 語法解析及 source/embed 主體一致性複核。

## 2026-12-14｜D-025 版本中心更正與下一步

- [x] GPT-6：新增 `mailbox/02-GPT-6/2026-12-14_GPT-6_記憶備份_版本沿革與版本中心更正.md`，備份本輪版本沿革、v63 暫存原因、五槽位指定及證據界線。
- [x] GPT-6：新增 D-025，確認最新正式 v63、最新半成 v70.15、最穩定且完整 v63、最初 v1、正在趕工中 TRUE。
- [x] GPT-6：更正 v63 放在「未整理」的原因：負責人當時不確定應放哪個資料夾，先暫放並提供 GPT-6 檢視。撤回「因 v64–v70 品質不佳所以放入」等錯誤推論。
- [x] GPT-6：保留 v63 原始檔原路徑與 Blob SHA，不擅自搬移。
- [x] GPT-6：保留 v70.15 不完整留存狀態，同時依負責人指定列為最新半成；不再把「不完整」錯誤等同「不能列最新半成」。
- [x] GPT-6：以 `owner-override` 更新「正在趕工中」邏輯，顯示 v71 整合與驗收中；不偽裝日期比較已通過。
- [x] GPT-6：更新 `VERSION_REGISTRY.json`、Ver-P 四語 source／embed、版本中心規格、決策、README、稽核、STATUS。
- [x] GPT-6：通過 inline JavaScript 語法解析、五槽位 DOM ID、四語文案鍵、來源 SHA 註記與 source/embed 主體一致性檢查。
- [x] 專案負責人：Ver-P 新版已發布（依專案負責人 2026-12-14 對話確認）；不再要求重貼。
- [ ] GPT-6／專案負責人：發布後以桌面及手機檢查五槽位、四語切換、v70.15 留存頁連結與 v71 工作卡。
- [ ] 後續補證：確認 v63、v1 的 Google Sites 頁面網址與原始檔來源；在有證據前不新增猜測 URL／下載。
- [ ] 後續評估：如要將 v63 從暫存區移至正式歸檔位置，先核對依賴並另行記錄，不在本輪擅自搬動。

### Ver-P D-025 最終 Blob SHA（2026-12-14）

- source：`site/versions/index.html` — `70f0006ebed9ff546a570d60c35a3553f4480248`。
- embed：`site/versions/GOOGLE_SITES_EMBED_CODE.html` — `4a71ea9b7b3f56963cfbaa75889b89023953e1b8`。
- embed 首行來源 SHA 與 source 一致；獨立登錄資料與 inline registry 相同。

## 2026-12-14｜D-026 Google Sites 網址與網站驗收流程

- [x] 專案負責人提供 FP、ver-p、v70.15、v63、v1 五個正式 Google Sites 網址。
- [x] GPT-6：更新 `docs/GOOGLE_SITES_SIDEBAR_REFERENCE.md`，補齊 v63／v1 網址並記錄五頁完整 URL map。
- [x] GPT-6：新增 D-026，規定未來需要檢驗線上網站時先交接給 1-2（Gemini Hydrogen），並在目前對話告知專案負責人。
- [x] GPT-6：更新 `VERSION_REGISTRY.json` 的 v63／v1 publicUrl。
- [x] GPT-6：更新 Ver-P 四語介面，為最新正式 v63、最穩定 v63、最初 v1 加入 Google Sites 開啟連結。
- [x] GPT-6：同步更新 source/embed，核對資料登錄與 inline registry 相同、source/embed 主體一致及來源 SHA。
- [x] GPT-6：更新專案協作記憶、版本中心說明、網站稽核及本次記憶備份。
- [x] 專案負責人：Ver-P 新版已發布（依專案負責人 2026-12-14 對話確認）；不再要求重貼。
- [ ] GPT-6：需要線上網站實機檢驗時，先寄交接信至 `mailbox/01-Gemini-Hydrogen/`，再告知專案負責人；尚未發出任何本次測試請求。
- [ ] 1-2：收到具體交接後，依指定桌面／手機／訪客權限測試項目回傳結果與證據；未測項目需明列。

## 2026-12-14｜Ver-P 已發布確認與 v71 下一個工程關卡（狀態校正）

- [x] 專案負責人已在對話確認 Ver-P 早已完成發布；此前 TASKS／STATUS 中要求再次貼回 Ver-P embed 的舊項目視為過期，不再要求專案負責人重做。日後只有出現新的 Ver-P source/embed 變更時，才建立新的部署任務。
- [x] GPT-6：重新讀取 main 共用來源 `shared/app/ZZZ54Score_v70_Source.html`，確認 105% clamp 位於模型及顯示路徑；`updateScore()` 在寫入 `lastComputedPct` 前已限制為 105%。
- [x] GPT-6：核對 FIX8、Hotfix 3、邊際診斷線三份 Library HTML，三者均有 36 個 `Math.min(105,`，均未真正提供可供診斷使用的未封頂分數。
- [x] GPT-6：核對 Preview 1.4 的 Kafka 排除修正：動態陣營集合、成員名稱與 predicate 都排除 `PREVIEW_AGENTS`；此修正在 Preview 1.4 分支，尚未同步至 main 共用來源。
- [x] GPT-6：將本輪證據及未完成界線補入 `docs/V71_CODE_DIFF_REPORT.md`。
- [ ] GPT-6：以既有 shared/app/ZZZ54Score_v70_Source.html 為唯一產品主程式基底，在可回退工作分支上鎖定來源／版本／SHA；不另造平行 HTML，不覆寫 FIX8。
- [ ] GPT-6：將 Preview 1.4 的 Kafka 前瞻排除邏輯移植至既有主程式的工作分支，測試一般前瞻狀態與「解除旗標」的獨立測試情境。
- [ ] GPT-6：逐個盤點角色 variant 的 105% clamp，實作 rawPct／displayPct 分離及 104.9／105.0／105.1／110% 邊界測試。
- [ ] GPT-6：複核 44 個 THEORY_MEASURED_AGENT_IDS 的理論基準依據、54 詞合法性與資料來源；來源狀態不得因理論公式已完成而自動升格。
- [ ] GPT-6：完成以上核心回歸後，再決定 canonical source 並整合 Hotfix 3 UI／資料狀態與四態診斷；未完成前不建立正式 v71 下載或穩定發布。

## 2026-12-14｜Ver-P 四類狀態盤點版驗收紀錄（最新）

- [x] 專案負責人提供新版 Ver-P 一般訪客桌面實機結果：免登入、側欄、1280×937 版面、1030×880 iframe、頁尾及 (i) 留白通過。
- [x] 四語切換實測通過：主橫幅、四張版本狀態卡、兩張提醒卡及頁尾皆正確切換。
- [x] 目前已發布頁的四類狀態內容已記錄：無已完成驗收的最新正式版；最新測試快照為 v70.x Preview 1.4（Blob 285a16a9182f860faa589036304a4e181828b1d5）；最穩定及最初暫不指定／尚未核實；不提供 Preview／未核實 EXE 公開下載。
- [ ] GPT-6：取得此版實際 site/versions/index.html 與 GOOGLE_SITES_EMBED_CODE.html，核對後同步 Repository。不得拿舊 main 五槽位 embed 覆蓋已發布四類狀態頁。
- [ ] GPT-6：修正 EN／日本語仍固定顯示中文日期格式（S3／P2，不阻擋使用）；完成前保留已發布頁的其他版面。
- [ ] 手機真機：卡片堆疊、四語按鈕換行、導覽選單尚未測；只補測未測項目，不重做桌面／四語已通過項目。
- **狀態：** Ver-P 已有條件通過的桌面／四語驗收回報；無需重新貼 embed。Repository source/embed 與已發布頁目前呈現不同版型，先同步真實來源，不重新部署舊碼。

## 2026-12-14｜v71 整合基底更正：在既有主程式上修，不另造平行 HTML

- [x] GPT-6：核對 main 的 shared/app/ZZZ54Score_v70_Source.html 與 handover/v71-desktop-relaunch-2026-12-13 根目錄主程式的 Blob SHA 相同，均為 1923bfe9ea6e1d892a9ec2630f064ed207fd97db。
- [x] GPT-6：確認 handover 分支的 R3 Builder 是 Python 3.15.3 Preview 診斷線，Build ID v71-py315-diag-r3-20261213；它預設需要的 ZZZ54Score_v71_Hotfix4_Py315_Preview.html 不在該分支 Repository tree，不能當成完整 v71 主程式。
- [x] GPT-6：更正整合策略措辭：不另造一份平行產品 HTML；以現有 shared/app/ZZZ54Score_v70_Source.html 為唯一產品主程式基底，在版本控制工作分支上逐項移植與修正。工作分支只提供回退與審查，不是第二條產品線。
- [ ] GPT-6：在既有主程式上整合 Preview 1.4 Kafka 排除邏輯、Hotfix 3 資料狀態／下載 UI、邊際診斷四態；逐區塊合併，不整份覆蓋。
- [ ] GPT-6：在既有角色 score variant 模型層分離 rawPct／displayPct，執行 104.9／105.0／105.1／110 邊界回歸，保持 FIX8 唯讀。
- [ ] GPT-6：在同一主程式解決 v71 Box 寫入、重新開啟、JSON roundtrip、v70→v71 遷移與失敗回退；不以小型 0.4.x 實驗原型代替完整產品。
- [ ] GPT-6：最後從同一 canonical source 產出網站／離線 HTML／BAT／EXE 來源，建立 manifest／SHA；R3 在補齊指定 HTML及 Windows 驗收前只維持診斷線。


## 2026-12-22｜Google Sites 正式網址更正與人工複核

- [x] 專案負責人更正正式 Google Sites 網站識別字：移除 `-all`；D-026 現行正式網址改以 `zzz-54score/*` 五頁為準，舊 `zzz-54score-all/*` 僅保留歷史追溯。
- [x] GPT-6：將 Gemini Hydrogen 五頁回報存檔並更正分類；舊網域五頁 BLOCKED 不套用至現行網址。
- [x] GPT-6：記錄現行五頁外層免登入開啟 PASS；iframe 全白仍待人工複核，不升格為整頁 PASS。
- [ ] 專案負責人：以一般桌面瀏覽器及手機實機複核現行 `zzz-54score/*` 五頁 iframe，記錄每頁實際顯示、互動、網址、裝置／瀏覽器與截圖證據。
- [ ] GPT-6：收到人工複核證據後，獨立核對並更新 STATUS；不修改 Google Sites 發布內容或權限，除非另有明確授權。

## 2026-12-24｜全角色驅動盤主詞條資料與顯示（新增待辦）

- [ ] **建立全角色 1–6 號位主詞條資料矩陣**：逐角色／變體記錄 1、2、3、4、5、6 號位的主詞條屬性、主詞條數值、磁碟稀有度／強化等級、套裝與必要條件；4 號位與 6 號位必須分欄，不得共用或推定。
- [ ] **追溯主詞條數值來源**：核對遊戲內可用主詞條池、官方／可靠資料來源及對應版本；分開記錄「來源值」「產品採用值」「核對狀態」，不得以 benchmark 面板反推主詞條。
- [ ] **將六槽主詞條納入產品顯示**：在角色評分／基準資訊中清楚顯示 1–6 號位主詞條，讓玩家能直接辨識配置；需同時評估窄螢幕可讀性、不同職業／角色／變體資料缺漏時的呈現，以及資料來源提示。
- [ ] **建立主詞條與副詞條互斥驗證**：依每個槽位的合法主詞條池，檢查主副詞條不可重複、詞條值及強化等級合法；與既有 54 詞副詞條算術／可達性測試分開報告。
- [ ] **補齊全角色面板重建鏈**：角色基礎值、音擎基礎值與副屬性、主詞條、副詞條、套裝、技能／影畫／條件增益，逐項推導至最終面板與評分 benchmark；未能重建者標記資料缺口。
- [ ] **驗收範圍**：全角色與全部 variant 的資料覆蓋、4／6 號位欄位辨識、顯示與實際採用值一致、缺值不猜測、桌面／手機介面回歸。先完成唯讀盤點與規格，再提出唯一產品主程式 `shared/app/ZZZ54Score_v70_Source.html` 的修改方案；不得修改 v70 FIX8。
- 分類：**新增功能／資料完整性待辦**，不是已確認的既有 F 編號 BUG。F-208／F-209／F-210 是相關歷史依據，但其既有驗算不等於已完成主詞條顯示或全角色面板來源驗收。
- 狀態：未開始；本次只登錄待辦，沒有修改產品 HTML、Builder、BAT、EXE、玩家資料或 Google Sites。

## 2026-12-24｜v71 玩家資料保存鏈：首次綁定與多目的地結果（7-12 接續）

### 已完成的證據工作（不等於產品修復）
- [x] 追查既有 JSON 綁定與空白 JSON 初始化 callback，確認提示可能早於首次 Linked writer 的 write／close。
- [x] 以真實產品 callback／save scheduler／Linked writer／flush 函式建立 Node VM 合成測試；Run #149 整合測試 26／26 PASS。測試不包含真實瀏覽器、原生 picker 或實體磁碟。
- [x] 確認保存進行中 `linkedFileSaveLastOk` 可能暫時仍為 true；應以 await 後的 flush 最終結果判斷，不可將該旗標當成 in-flight 狀態。
- [x] 確認 Browser localStorage 警告可能被後續 bind toast 覆蓋；Browser 與 Linked 同時失敗時，單一 toast 只保留最後一則訊息。
- [x] 完成測試／稽核索引與 GPT-6 mailbox 導覽，保留全部歷史開始／結束／補充備份。

### 尚待完成／阻擋事項
- [ ] 由操作者在 Chrome／Edge secure context 實測原生 picker、取消、權限、實際 write／close 與重新讀取。操作單：[Chrome／Edge 實際保存測試操作單](testing/7-12_Chrome_Edge_實際保存測試操作單.md)。
- [ ] 在 Windows／WebView2 實測 Native／Linked 保存、關閉流程及實體磁碟 durability；不得用 Node VM PASS 代替。操作單：[Windows／WebView2 實體磁碟保存測試操作單](testing/7-12_Windows_WebView2_實體磁碟保存測試操作單.md)。
- [x] 已收到 WP-18 選項填答 A1／B1／C2，並記入核定單；正式核定結果、核定人／日期及主要來源讀取失敗時的保護細節仍待補。核定單：[WP-18 負責人核定單](decisions/WP-18_存檔來源權威與衝突處理_負責人核定單.md)。
- [ ] WP-24 已收到選項填答 A2／B3／C3／D1，且 B3 子問題已回答「警告後允許直接離開／關閉，不需第二次確認」；正式核定結果勾選仍空白，且 A2 依賴 WP-18 A1 的主要來源選定方式。核定單：[WP-24 負責人核定單](decisions/WP-24_保存完成與關閉等待政策_負責人核定單.md)。
- [ ] 待政策核定後，提出唯一產品主程式 `shared/app/ZZZ54Score_v70_Source.html` 的最小可回退修正：首次保存完成前不得宣稱保存成功；逐目的地結果須可辨識且不被單一 toast 靜默覆蓋。
- [ ] 對 JSON 匯入、既有綁定、空白初始化、Browser write failure、Linked create／write／close failure、Native failure 與多目的地混合成功／失敗執行完整回歸。

**狀態界線：** 本節已完成項目只代表程式追查、合成測試與文件歸檔完成。產品 HTML 未修改，正式保存政策未核定，實機驗收未完成；不得將本節勾選項解讀為 v71 已修復或已發布。


## 2026-12-25｜v71 保存鏈收尾核對（7-15）

- [x] GPT-6：重新核對 branch/main compare、唯一產品 HTML SHA、WP-18、WP-24、P0 §9.6、結果模型與既有保存鏈交叉稽核。
- [x] GPT-6：停止 BAT／PY runner 路線，不再要求專案負責人下載、解壓、雙擊或回傳 runner 日誌。
- [x] GPT-6：建立 [保存鏈現況、正式核定阻擋與無 BAT 後續方案](testing/2026-12-25-v71-save-chain-current-blockers-and-no-BAT-plan.md)。
- [x] GPT-6：唯讀追查穿透值輸入；確認 number input 的 step=1 未在 input handler 強制驗證，parseFloat 後可將任意數值直接送入計分。外部資料交叉支持 PEN 副詞條 B／A／S 每次 +3／+6／+9；若欄位只代表驅動盤副詞條累加，17 不可達，但若含角色／音擎／隊伍固定加成則須先拆來源。尚未修改程式。
- [ ] 專案負責人：完成 WP-18／WP-24 正式核定結果欄；WP-18 主要來源選定／讀取失敗保護細節仍須補足。
- [ ] 專案負責人：核定 P0 §9.6／WP-15 未知角色 ID、未知欄位與 schema／legacy mapping 政策。
- [ ] 專案負責人：核定 Empty Box 匯入清空確認政策。
- [ ] GPT-6：以上政策完整核定後，才可在唯一產品 HTML 上施工保存鏈最小修正；本輪未修改產品 HTML、Builder、BAT、EXE、玩家資料或 Google Sites。

**狀態界線：** 本輪完成的是 Repository 核對、缺陷根因整理、決策阻擋盤點與文件歸檔；不是產品修復或實機驗收。v70 FIX8 唯讀，未 merge／deploy／publish。


## 2026-12-26｜v71.0 未稽核候選持續施工

- [x] 修正 27 個角色／變體公式外層 105% 截斷；新增 rawPct／displayPct 共用結果轉換，Box 仍保留既有 0–105 儲存值。Node CI 8／8 PASS（Run 51812129993）。
- [x] 四語版號 badge 標示 v71.0 未稽核候選；建立修正前完整 HTML 備份。
- [ ] 建立並驗證完整邊際收益診斷 UI；rawPct 目前已可供診斷使用，但不能把「原始值分離」視為診斷功能完成。
- [x] 修正搜尋分類計數排除 preview-only agents；新增 Node 測試；CI 5／5 PASS（Run 51812361415）。
- [ ] 全角色公式卡／面板重建、54 詞合法性驗證器、挽晝暴率邊界審查及獨立複核。
- [ ] WP-18／WP-24／P0 §9.6／Empty Box 政策正式核定後，才可完成保存鏈修改；Chrome／Edge 與 Windows／WebView2 實機測試仍待執行。
- [ ] Windows Builder／EXE／桌寵及 Google Sites 交付／實機驗收。

**狀態：** 以上已勾選項目只表示分支程式修改與指定 CI 測試完成；不代表完整 v71 或正式發布核准。


## 2026-12-26｜v71.0 M0 來源追溯補充

- [x] 建立候選來源 manifest，記錄 canonical HTML 路徑、Git Blob SHA、SHA-256、byte length、source commit、建置模式、驗證時間及回退來源。
- [x] 分開記錄產品版號、遊戲資料標籤、54 詞計分基準標籤與存檔 schema 狀態；schemaVersion 未宣告，不虛構版號。
- [ ] v70 FIX8 byte-exact 歸檔至 GitHub；目前仍以檔案庫正本為受保護參照。
- [ ] 存檔 schema／legacy mapping 正式核定；離線 HTML／BAT／EXE 及 Google Sites 衍生產物建置／驗收。


## 2026-12-26｜v71.0 邊際診斷與回歸紀錄

- [x] 新增未封頂 rawPct 的局部邊際診斷 UI：每次只變更一欄下一格；上限、超上限、非有限值分別顯示；不寫回 Box。
- [x] 邊際診斷 Node CI 9／9 PASS（Run 51814187599）。
- [x] v71.0 source manifest 完成 SHA-256／Git Blob／byte length／四語 badge 驗證（manifest tests 6／6 PASS）。
- [x] 60 角色覆蓋盤點測試 6／6 PASS：44 理論測定、16 未測定；資料來源狀態仍 60／60 未核實。
- [ ] 建立完整 60 角色公式卡與官方／遊戲內資料來源；W0 114 組 fallback tier 仍需獨立核實。
- [ ] 建立可重新推導的六槽／主副詞條／初始 roll／上限／套裝合法性驗證器。
- [ ] 完成挽晝暴率邊界獨立公式審查及完整手機／桌面實機回歸。
- [ ] WP-18／WP-24／P0 §9.6／Empty Box 政策核定及 Browser／Linked／Native、Windows／WebView2、EXE、桌寵、Google Sites 實機驗收。


## 2026-12-26｜v71.0 六槽合法性驗證器（有限範圍）

- [x] 建立六槽 DFS／memoized backtracking 存在性求解器，針對 14 組強攻 54 詞總數重新產生 witness。
- [ ] 其餘角色／變體六槽模板與合法性資料；目前 UI 明確回報缺資料。
- [ ] 套裝組合、主副詞條完整互斥、初始 roll 品質／分布、遊戲內實際可裝備與可取得性。
- [ ] M2 已知合法／非法／邊界／缺資料全類測試及全角色驗收。
- [ ] 瀏覽器／手機實機驗收；目前只有 Node／靜態測試。


## 2026-12-26｜六槽求解器 CI 結果

- [x] 14 組強攻六槽 witness 求解器 Node CI 8／8 PASS（Run 51815179776）。
- [x] 14／14 強攻目標分配均找到符合共用槽位模板的六槽存在性見證。
- [ ] 其餘角色／變體六槽資料、套裝相容、實際取得與全角色驗證仍未完成；M2 不得勾選完成。
- [ ] 公式來源 60／60 未核實；M1 不得勾選完成。


## 2026-12-26｜六槽見證 UI 結案紀錄

- [x] 可展開檢視求解器產生的六槽 witness，逐槽列出副詞條 roll 數與共用主詞條假設。
- [x] 六槽 solver／UI Node CI 9／9 PASS（Run 51815959655）。
- [ ] 其餘角色／變體的槽位模板與套裝限制仍缺資料；M2 不得標記完成。


## 2026-12-26｜v71.1 未登錄詞條數顯示修正

- [x] GPT-6：重新核對工作分支唯一產品主程式，發現缺少 `AGENT_ROLL_BREAKDOWNS` 紀錄時，角色面板將有效詞條數錯誤預設為 54。
- [x] GPT-6：建立修改前完整 HTML 備份；修正缺資料時顯示「尚未登錄」，保留有紀錄角色原本 50／51／52／54 詞數字及分配文字。
- [x] GPT-6：產品版號推進為 v71.1，四語 badge 維持未稽核候選標示；未修改計分公式、玩家資料、存檔 schema、保存流程或 v70 FIX8。
- [x] GPT-6：新增回歸斷言，防止缺資料再次預設為 54；更新候選 manifest 的 Git Blob SHA、UTF-8 bytes 與 SHA-256。
- [x] GPT-6：核對 GitHub Actions Run 51816929974；manifest 6／6、理論／來源覆蓋 8／8、raw score 8／8、邊際診斷 9／9、分配算術 6／6、六槽 solver／UI 9／9，其他本 workflow suites 全部 PASS。
- [ ] GPT-6：完成 60 角色公式／來源卡、全角色六槽／套裝合法性、挽晝暴率邊界、保存鏈政策核定後的安全修正。
- [ ] 專案負責人／1-2：依 D-026，任何 Google Sites 線上驗收前先完成 Gemini Hydrogen 交接；本輪未執行線上驗收。

**狀態界線：** v71.1 仍為未稽核候選；GitHub 工作分支已修改，尚未 merge main、未部署 Google Sites，瀏覽器／手機／Windows 實機尚未驗收。


## 2026-12-26｜v71.1 CI 結果

- [x] 修正缺少詞條分配資料時的假 54 詞顯示；四語皆明確顯示尚未登錄。
- [x] v71.1 manifest identity 6／6 PASS（Run 51817210739）。
- [x] 六槽 solver／wrapper／witness UI 15／15 PASS；14／14 強攻配置找到 witness。
- [ ] 其餘角色／變體六槽模板、套裝相容及遊戲內可取得性仍缺資料；M2 不得勾選完成。
- [ ] 60 角色公式來源、挽晝邊界、保存政策核定與實機驗收仍未完成。


## 2026-12-26｜v71.2 挽晝暴率封頂修正

- [x] GPT-6：重新核對挽晝原始 score，確認舊版 +44 與 benchmark 129.3 → 201.3 不一致。
- [x] GPT-6：交叉核對滿級核心 +40%、專武 +20%、星之碑 4 件套 +12%，合計 +72%；依專案負責人先前指定的 128% 封頂邊界，將挽晝 score／提示 +44 修正為 +72。
- [x] GPT-6：bar 保留理論面板 max 129.3，over-cap 提示門檻改為 128；不降低理論面板，不把超額直接扣分。
- [x] GPT-6：建立修改前完整產品備份；產品版號推進至 v71.2。
- [x] GPT-6：GitHub Actions Run 51817870944 SUCCESS；挽晝邊界 8／8、manifest 6／6、六槽 solver 15／15，11 組獨立測試共 111／111 PASS；manifest SHA-256／Blob／bytes／版號標記與 CI 一致。
- [ ] GPT-6：補查遊戲內觸發條件、隊伍額外暴率與其他音擎／套裝變體。
- [ ] GPT-6：克拉蕾 +43 模型獨立核對，不因挽晝修正自動套用。


## 2026-12-26｜v71.3 克拉蕾暴率封頂修正

- [x] GPT-6：核對克拉蕾 0+1／荊棘玫瑰4／專武 benchmark 130.5%→201.5%，確認舊版 +43 不一致。
- [x] GPT-6：交叉核對滿級核心猩紅銘刻 +30%、專武 +25%、荊棘玫瑰4件套 +16%，合計 +71%；score／提示 +43 修正為 +71。
- [x] GPT-6：保留理論面板 max 130.5%，新增 over-cap 警示 129%；挽晝 +72 模型不受影響。
- [x] GPT-6：建立修改前完整產品備份，版號推進至 v71.3。
- [x] GPT-6：GitHub Actions Run 51818345598 SUCCESS；Claret 邊界 8／8、Sunbringer 8／8、manifest 6／6、六槽 solver 15／15，12 組獨立測試共 119／119 PASS；manifest SHA-256／Blob／bytes／版號標記與 CI 一致。
- [ ] GPT-6：確認猩紅銘刻／指定攻擊狀態覆蓋率、其他武器與套裝變體。


## 2026-12-26｜v71.3 完整 HTML 靜態檢查

- [x] GPT-6：新增完整 HTML、script/style 標籤成對、所有 inline JavaScript 語法編譯、核心模組存在性 4 項測試。
- [x] GPT-6：GitHub Actions Run 51818564666 SUCCESS；完整 HTML 4／4，13 組獨立測試合計 123／123 PASS。
- [ ] GPT-6：瀏覽器／Google Sites／手機／Windows WebView2 實機驗收仍未完成；依 D-026 先完成 Gemini Hydrogen 交接。


## 2026-12-26｜v71.4 鋒御暴率狀態假設明示

- [x] GPT-6：為挽晝 +72 模型補充核心滿級／Eternal Day／專武／星之碑4件套假設提示。
- [x] GPT-6：為克拉蕾 +71 模型補充猩紅銘刻／指定攻擊／專武／荊棘玫瑰4件套假設提示。
- [x] GPT-6：繁中／英文／日文狀態提示與兩名角色的 Node 回歸測試已加入。
- [x] GPT-6：GitHub Actions Run 51819376349 SUCCESS；挽晝／克拉蕾狀態假設各 10／10、完整 HTML 4／4、manifest 6／6、六槽 solver 15／15，13 組獨立 Node 測試共 127／127 PASS；SHA-256 以 CI sha256sum 實際輸出核對。
- [ ] GPT-6：確認遊戲內各觸發時段、隊伍額外暴率與不同配裝變體。


## 2026-12-26｜v71.4 簡體中文提示回歸

- [x] GPT-6：補上挽晝 +72% 與克拉蕾 +71% 條件增益提示的 zh-CN 轉換路徑測試。
- [x] GPT-6：修正測試自身兩項字串斷言後，GitHub Actions Run 51826544319 全部通過；13 個獨立 Node 套件 129／129 PASS。
- [ ] GPT-6／專案負責人：仍需真實瀏覽器、Google Sites 桌面／手機及遊戲內 buff 覆蓋率驗收；本次未做。


## 2026-12-26｜v71.5 來源狀態登錄

- [x] GPT-6：完成 Sunbringer、Claret 兩名鋒御角色來源交叉核對，僅登錄 community_reference，不冒充官方來源。
- [x] GPT-6：產品來源狀態登錄只改兩名角色；其餘 58 名仍 unverified；產品版本 v71.5。
- [x] GPT-6：修改前完整 v71.4 HTML 備份、更新 manifest／SHA／回歸測試；Run 51827515172 SUCCESS，129／129 PASS。
- [ ] GPT-6：逐一補齊其餘 58 角色來源證據及 60 角色公式卡；M1 仍未完成。


## 2026-12-26｜v71.6 Roxy 來源衝突紀錄

- [x] GPT-6：Roxy 有可追溯社群資料，登錄 community_reference；同時保留 10%／20% Laceration 上限來源衝突，不改公式。
- [x] GPT-6：Roxy 理論測定狀態不變；來源狀態與理論測定分開處理。3 名角色有社群來源、57 名仍未核實。
- [x] GPT-6：建立 v71.6 修改前完整 HTML 備份、更新 Manifest／SHA／測試；Run 51828209996 SUCCESS，129／129 PASS。
- [ ] GPT-6：釐清 Roxy 3.4 上限並完成其餘 57 角色來源與公式卡；M1 未完成。


## 2026-12-26｜v71.7 三名支援角色來源參考

- [x] GPT-6：Zhao、Lucia、Astra Yao 有可追溯社群指南／3.4 資料頁，登錄 community_reference；未宣稱公式完整核實。
- [x] GPT-6：來源狀態 6／60，剩餘 54／60 unverified；理論測定欄位不更動。
- [x] GPT-6：完整 v71.6 產品備份、v71.7 Manifest／SHA／回歸測試；Run 51828785299 SUCCESS，129／129 PASS。
- [ ] GPT-6：繼續逐角色核對來源與公式；M1／M2 未完成。


## 2026-12-26｜v71.8 來源盤點與版本紀錄更新

- [x] 九名一般未測定角色新增 community_reference 來源類別；來源狀態合計 15／60，45／60 仍 unverified。來源類別不等於公式已驗證。
- [x] 產品版號 v71.8；唯一 HTML source Blob 2280c3573e30af4adc5aa544fb6b2af6a21eaef1；SHA-256 e698d045be72b6e27f9ff120f543a95be866d4b01e54ad6002a9f930620f4762；906,543 bytes。
- [x] Run 51829387282 SUCCESS：14 組 Node 測試 150／150 PASS，W0 182 assertions／248 production score calls PASS。
- [x] 建立 docs/builds/v71.8-candidate-manifest.json；manifest 測試與 workflow 改為使用 v71.8 專屬路徑。
- [x] 新 manifest 路徑與驗證 commit 的追加 CI 已由 Run 51831319493 完成；14 組 Node 測試 151／151 PASS，W0 182 assertions／248 production score calls PASS。
- [ ] M1／M2、存檔政策核定、實機驗收均未完成；不 merge、不部署、不宣稱完整穩定版。


## 2026-12-26｜F-179 影畫提示分階修正（待處理）

- [ ] GPT-6：逐筆整理影畫資料中同時包含 M1／M2 效果的提示，改為依目前影畫階數顯示已解鎖效果；不可用簡單字串切割猜測遊戲機制。
- [ ] GPT-6：補齊繁中／簡中／英文／日文分階文案及 M0／M1／M2／M4／M6 Node 測試。
- [ ] GPT-6：確認修正前後相同輸入的計分結果完全一致；此修正只應改變提示呈現。
- [ ] 專案負責人／1-2：產品候選完成後再安排瀏覽器、手機與 Google Sites 驗收；線上檢驗依 D-026 先交接 Gemini Hydrogen。
- 詳細證據：`docs/testing/2026-12-26-F179-mindscape-tier-hint.md`。


## 2026-12-26｜v71.9 影畫提示分階防誤導修正

- [x] GPT-6：建立 `work/v71.9-mindscape-tier-gating-2026-12-26`，保存 v71.8 完整 HTML 備份，唯一產品主程式版號由 v71.8 推進為 v71.9。
- [x] GPT-6：M1 遇到混合 M1／M2 提示時，改顯示四語系安全通用提示；M2 以上保留原始文案；單獨 M1 提示維持原樣。
- [x] GPT-6：新增 6 項 Node 測試，並讓 v71.9 分支執行既有 v71 靜態回歸 workflow。
- [ ] GPT-6：取得 CI 結果、更新 v71.9 manifest 與完整驗證紀錄。
- [ ] GPT-6：逐角色補齊 M1 精確文案；不得把通用提示視為已完成逐階效果核實。
- [ ] GPT-6／專案負責人：存檔政策核定、全角色公式／54 詞合法性、瀏覽器／Sites／手機／Windows 實機與正式發布驗收仍待完成。

- [x] GPT-6：CI 首輪 5／6 通過，發現受影響資料筆數斷言高估 1 筆；回查目前 source 確認 38 筆，已修正測試預期值與報告數字。


## 2026-12-26｜v71.9 靜態回歸結案紀錄（本輪）

- [x] GPT-6：F-179 目前 38 筆混合 M1／M2 提示在 M1 改用通用安全提示，M2 以上保留來源文案；Node 6／6 PASS。
- [x] GPT-6：v71.9 manifest 7／7 PASS；Run 51833977567 SUCCESS，workflow 18 個測試／檢查步驟成功。
- [x] GPT-6：17 ÷ 9 穿透詞條換算不為整數時，程式會加警告，不取整、不改輸入、不改分數；新增 Node 回歸測試，roll breakdown 9／9 PASS。
- [x] GPT-6：完整 HTML、raw/display、前瞻分類、挽晝／克拉蕾封頂、54 詞攻擊回歸、來源覆蓋、邊際診斷、六槽 solver、W0 182 assertions／248 score calls 均通過本次 CI。
- [ ] GPT-6：M1 逐角色精確文案、45 個未核實角色來源、全角色公式卡及全角色六槽／套裝合法性尚未完成。
- [ ] 專案負責人：WP-18／WP-24 正式核定與 WP-24 B3 子問題仍待完成；不得自行改保存政策。
- [ ] 1-2（Gemini Hydrogen）／專案負責人：Google Sites、手機、瀏覽器與 Windows／WebView2 實機驗收仍待交接與回報。


## v71.10 新增項目
- [x] 空 Box 匯入保護：空 Box 不再能清空現有資料；新增回歸測試並接入 CI。
- [ ] WP-15／WP-18／WP-24 正式決策仍待負責人核定；本修正不替代政策核定。
- [ ] Browser localStorage 寫入失敗仍需完整匯入交易／回滾測試。
- [ ] 60 角色公式、全角色 54 詞、實機矩陣與 Sites 發布仍未完成。


## v71.10 存檔安全更新
- [x] Browser 寫入結果納入 flush 回傳；失敗回傳 false。
- [x] JSON 匯入部分 Browser 寫入失敗不再顯示完整成功，改為警告並建議立即備份。
- [ ] Browser 多鍵存檔交易原子性／失敗回滾仍未完成。
- [ ] WP-15／WP-18／WP-24 正式決策仍待負責人核定。


## v71.10 CI 結果
- [x] Run 51836164127 SUCCESS：完整靜態／Node VM 回歸步驟全部通過。
- [ ] Browser 多鍵匯入失敗回滾、正式保存 schema／權威政策及關閉等待決策仍未完成。
- [ ] M1／M2 全角色驗收、M3 實機、M7–M10 Windows／Sites 發布仍未完成。


## v71.11 新增工作紀錄（2026-12-26）

- [x] 建立 Browser 匯入寫入前的舊值快照。
- [x] Browser 匯入任一寫入失敗時，逐鍵嘗試還原舊值。
- [x] Browser 回滾失敗時明確顯示高風險警告；不顯示完整匯入成功。
- [x] 回滾失敗路徑回復記憶體中的 Box／備註／頭像／語言／偏好狀態與主要畫面。
- [x] 增加 Node VM 三情境回歸測試與靜態映射測試。
- [ ] CI 全項目通過後更新 v71.11 manifest 驗證紀錄。
- [ ] 真實 Chromium／手機 localStorage 配額、SecurityError、關閉中斷與重開往返測試。
- [ ] WP-15／WP-18／WP-24 正式政策仍待負責人核定，不得自行定案。


## v71.11 候選驗證結果（2026-12-26）

- [x] Run `51837351793`：28 個 workflow 步驟全數 SUCCESS。
- [x] JSON 匯入正常／暫時寫入失敗回滾／回滾失敗警告／快照失敗 fail-closed：4 情境 PASS。
- [x] Browser flush、Linked write-close-abort、空 Box 匯入保護、manifest、54 詞、來源覆蓋、roll breakdown、六槽 solver、W0 回歸 PASS。
- [ ] Browser／手機／Windows／WebView2／遊戲內實機驗收。
- [ ] M0–M10 其餘阻擋依 `docs/V71_ACCEPTANCE_CHECKLIST.md` 逐項解除；未解除前不得宣稱 v71 結案。


## 2026-12-27｜8-6 文件一致性校正與候選基準複核

- [x] 重新核對 PR #17、候選 HEAD、唯一產品主程式、100 點矩陣、manifest 與正式決策紀錄。
- [x] 校正舊任務文字：WP-24 B3 子問題已於 2026-12-24 回答「選項 1：警告後允許直接離開／關閉，不要求第二次確認」；仍未完成的是 WP-24 正式核定結果勾選，不得再寫成 B3 子問題尚未回答。
- [x] 將 Native／Linked per-attempt 整合列為需政策核定後的產品工作；不自行推定 WP-15 schema、WP-18 主要來源細節或 WP-24 正式授權。
- [x] 維持 100 點矩陣 37 PASS／部分、63 BLOCKED；不把統計換算成完成率。
- [ ] 尚未解除：WP-15 schema 核定、WP-18／WP-24 正式核定、M1／M2 全角色資料、瀏覽器／手機／Windows 實機、EXE／桌寵、D-026 交接及 Sites 發布。
- 本次僅修正協作文件，不修改產品 HTML、玩家資料、schema、保存政策，不合併 main、不部署、不發布。


## 2026-12-27｜8-7 數量複核與候選 CI 基準

- [x] 重新解析 100 點驗收矩陣：34 PASS、4 部分、62 BLOCKED；合計 38 PASS／部分。修正 M4 第 49 項部分狀態漏計造成的摘要錯誤。
- [x] 核對前置 HEAD `67a85d18e896feff19e1449630a6ef91a8495ec4` 的 Run `51990988774` SUCCESS；主要工作步驟全數成功，涵蓋 WP-15 Builder AST、100 點矩陣、V3 mapping、WP-24 prototype、Browser flush/import、Linked write／close／abort、空 Box、manifest、HTML integrity、54 詞／PEN／source coverage／marginal／roll breakdown／six-slot solver／W0。
- [ ] 新增 8-7 文件與 fixture 修正後的新 HEAD CI 尚待結果。
- [ ] 尚有 62 個驗收 BLOCKED 點；全角色公式、六槽合法性、正式保存政策、實機、EXE／桌寵、D-026 交接及 Sites 發布均未結案。

- [x] 8-7 manifest 測試 fixture 的舊 Run ID 預期值已修正；Run `51991844823` SUCCESS（HEAD `819f762d3daebb7b0debf96ea55275801a8d3e4a`）。


## 2026-12-27｜v71.12 Native／Linked flush 觀察期限修正

- [x] 建立獨立可回退分支 `work/v71.12-bounded-save-flush-2026-12-27`，以 v71.11 候選 HEAD `3fa4553566e84a5442878fb579d944d22fe165eb` 為起點。
- [x] 唯一產品主程式版號推進至 v71.12；flush 預設 8,000 ms 觀察期限，逾時回傳 false。
- [x] 逾時只結束呼叫端的等待觀察，不取消 Native／Linked I/O、不釋放序列佇列，避免新寫入越過舊寫入。
- [x] Native Promise 永不 settle 合成案例：flush 在 35 ms 測試期限回傳 false；底層 chain 保持 pending；釋放晚到 Promise 後原 chain 完成；11／11 runtime cases PASS，0 expected failure observations。
- [x] V3 static contract 21／21、WP-15 Builder Python 24／24、WP-24 prototype 17／17、100 點矩陣 4／4；Run `52060134698` SUCCESS，31／31 job steps。
- [x] 建立 v71.12 candidate manifest 與 bounded flush audit；PR #18 Draft／Open，base v71.11，不合併 main、不部署、不發布。
- [ ] Native／Linked per-attempt destination result 尚未整合；WP-15 schema、WP-18／WP-24 正式核定仍待完成。
- [ ] Chrome／Edge／手機／Windows／WebView2／pagehide 真實關閉流程與 Google Sites 實機仍未驗收。
- [ ] M1 全角色公式來源、M2 全角色合法性、M3 完整互動、M7–M10 EXE／桌寵／離線／D-026／Sites 仍未結案。

**狀態界線：** v71.12 是保存 flush 觀察期限的候選修正，不等於 v71 全部完成或正式發布。產品 Blob SHA `fee87eefb11000047270217a7cbd5a516a70252a`；SHA-256 `4032fb2e034f77665cf702234fd78b4e815bc996a5da13d7d414fca2c136b197`；914,263 bytes。


## 2026-12-28｜v71.12 flush zero-deadline 邊界測試（Auto 0002）

- [x] 在既有 production-function Node VM harness 新增 `timeoutMs: 0` 的 Native pending 情境；明確斷言 flush 在零等待期限回傳 `false`、底層序列 chain 仍 pending、釋放晚到 Native Promise 後原 chain 可完成，且先前 flush 結果不被改寫。
- [x] GitHub Actions Run `52204833610`（#236）實際執行 12 個 isolated runtime cases，0 expected failure observations；zero-deadline case 驗證逾時回傳 false、序列 chain 保持 pending、晚到 Native Promise 仍可完成。
- [x] 最終文件 HEAD `1205ce513b1678c5a5828164648e4e6ece0de722` 的 Run `52204866860`（#237）整套 workflow SUCCESS。
- 本項只擴充測試，不修改產品 HTML、玩家資料、schema、正式存檔政策或 v70 FIX8；100 點驗收分類不變（待本輪重新核對逐筆矩陣）。


## 2026-12-28｜全角色面板數值計算初步稽核

- [x] 以 v71.12 候選 HEAD `e00d91a8cfc55a7bee3fca95f981ea611a4e4df0` 為基準，核對唯一產品主程式 Blob SHA `fee87eefb11000047270217a7cbd5a516a70252a`。
- [x] 盤點 60 個角色 ID、44 個理論測定標記、16 個未測定標記、15 個 community_reference 與 45 個 unverified 來源狀態。
- [x] 建立全角色面板計算初步稽核及 12 項修改表：`docs/testing/2026-12-28-v71-all-agent-panel-stat-calculation-audit.md`。
- [ ] 尚待目前 HEAD 全部角色／variant 的 fields、score、bars、benchmark 逐筆自動化對照與端點測試。
- [ ] 尚待 60 名角色官方來源、角色技能增益條件、裝備可達性及遊戲內面板實測；本次未修改產品公式。
- **狀態界線：** 本次為初步靜態盤點及修改計畫，不代表 60 名角色已完成公式驗收，不代表 v71 結案；v70 FIX8 唯讀，PR #18 保持 Draft／Open，不合併、不部署、不發布。


## 2026-12-28｜全角色面板逐角計算（第 1／60 位）

- [x] 依 `ORDER_KEYS` 順序完成第 1 位挽晝（sunbringer）逐欄位、逐公式與 10 個邊界／敏感度情境實算。
- [x] 基準 DEF 3,023／CR 129.3／CD 78.8／PEN 27，模型有效防禦 3,476.45、銳暴倍率 6.25、防禦倍率 0.5191578396756897、calcP 11,280.164198378447、分數 100.0000%。
- [x] 確認 CR 128.0 已達進戰 200% 封頂，基準 CR 129.3 多 1.3 個百分點；欄位 max／benchmark 與封頂提示語意需調整，但先待來源核定，不擅改公式。
- [x] 確認 CD 欄位在本模型不直接進 score，需依「已轉換至 CR」輸入語意使用；官方來源及遊戲內面板尚未驗收。
- [x] 詳細算式與邊界紀錄：`docs/testing/2026-12-28-v71-agent-panel-calculation-01-sunbringer.md`。
- [ ] 官方技能／音擎／套裝來源與遊戲內面板實測。
- [ ] 其餘 59 名角色逐一計算；下一位為蕾米埃爾（remiel）。
- **狀態界線：** 第 1 位程式數學核算完成，但未取得官方來源與實機證據，不標記為完整通過；本輪未修改產品 HTML／公式，v70 FIX8 唯讀，PR #18 維持 Draft／Open。


## 2026-12-28｜全角色面板逐角計算（第 2／60 位）

- [x] 依序完成第 2 位蕾米埃爾（remiel）逐欄位、公式及 10 個邊界／敏感度情境實算。
- [x] 基準 ATK 3,997／AP 574／PEN 54，防禦倍率 0.4689899586532782、calcP 1,345,193.5806261075、分數 100.0000%。
- [x] 確認 ATK 4,000 得 100.0600%，ATK 4,001 得 100.0475%；3,997 配裝基準與 4,000 核心上限之間存在可重現的基準端點差異。
- [x] 確認 AP 100 地板及 PEN 敵防夾限的數學行為；遊戲機制來源仍待核實。
- [x] 詳細紀錄：`docs/testing/2026-12-28-v71-agent-panel-calculation-02-remiel.md`。
- [ ] 官方技能／專武／套裝來源與遊戲內異常傷害實測。
- [ ] 其餘 58 名角色逐一計算；下一位葉瞬光（shunguang）。
- **狀態界線：** 第 2 位程式數學核算完成，但來源與實機未完成；本輪未修改產品 HTML／公式，v70 FIX8 唯讀，PR #18 維持 Draft／Open。


## 2026-12-28｜挽晝傷害模型補充更正
- [x] 重新核對挽晝 score()：確認目前沒有燎源／火傷傷害欄位或乘區。
- [x] 拆分自身 DEF 與敵方 DEF：自身 3,023×1.15＝3,476.45；敵方防禦 953×0.80−27＝735.4；敵方防禦倍率 0.5191578396756897。
- [x] 更正先前驗收：先前 100% 僅代表現有四欄模型，不能代表完整燎源／火傷輸出；挽晝完整傷害模型改列未通過。
- [ ] 核實燎源傷害類型、技能傷害段、星之碑／啄木鳥／音擎實際增傷條件與 1.15 自身防禦倍率來源。
- [ ] 補齊傷害乘區與欄位後，重算挽晝完整 100% 基準與敏感度測試。


## 2026-12-28｜挽晝 DEF 3,023 極限數值撤回待驗證
- [x] 確認 3,023 是產品 HTML 寫死的 `maxVal`、placeholder 與 benchmark 分母，不是由挽晝 54 詞求解器證明的最大值。
- [x] 查核既有 54 詞 solver 記錄：已知 14 組 witness 僅為強攻配置，沒有挽晝六槽合法 witness，故不能援引為挽晝 3,023 可達證據。
- [x] 外部配裝指南將挽晝 endgame DEF 列為 2,300–2,600+，屬目標值而非上限；3,023 仍未證明可達或不可達。
- [ ] 取得挽晝六槽完整詞條／roll／主詞條／套裝限制，實際求解 54 詞最高局外 DEF，輸出 witness 並重算。
- [ ] 區分局外 DEF 與戰鬥增益 DEF，分別計算。
- [ ] 在取得求解證據前，產品介面「100% 極限：防 3,023」不得視為已驗證；暫不擅自改產品 HTML。
- **狀態：** 3,023 僅為程式 benchmark，真正極限未驗證；挽晝完整傷害模型未通過。


## 2026-12-29｜v71.13 葉瞬光面板公式逐角核算（Auto 0003）

- [x] 依 ORDER_KEYS 完成第 3／60 位葉瞬光（shunguang）M0 variant 現有 fields、benchmark、score()、bars 對照；四欄一致。
- [x] 獨立重算 benchmark calcP = 9,762.487908374012，基準分數 100%。
- [x] 確認程式 CR +50% 後封頂 100%；局外 CR 50.0% 即達封頂，benchmark 50.6% 多出的 0.6% 不增加 CR 乘區。
- [x] 新增 7 項 Node source-contract／獨立算術測試：`docs/testing/2026-12-29-v71-shunguang-panel-calculation.test.mjs`。
- [ ] 本輪測試需由新 HEAD CI 實際執行；前置 HEAD Run #244 不算本輪測試。
- [x] 發現 v71.12 candidate manifest 的 `build.artifact_sha256` 與 `canonical_source.sha256` 不一致；因兩者的 `artifact_path`／canonical path 同為唯一 HTML，已修正為相同 SHA-256，並在 manifest regression test 新增一致性 assertion。\n- [ ] CR +50%、CD +80%、DEF 953×0.76、794 防禦常數與 27 PEN 的官方機制來源仍待核實；不把程式公式當成官方公式。
- [ ] 葉瞬光 54 詞六槽合法 witness、裝備可達性與遊戲內面板仍待驗收。
- [ ] 第 4／60 位儀玄（yixuan）逐角核算。
- 狀態界線：本輪不修改產品 HTML／公式，不改矩陣 PASS；v70 FIX8 唯讀，不合併 main、不部署 Sites、不發布正式玩家版。稽核：`docs/testing/2026-12-29 Auto 0003.md`。


- [x] Auto 0003：葉瞬光第 3／60 位程式公式與 bars／fields 核算；新增 7 個 source-contract／算術 Node tests。
- [x] Auto 0003：修正 candidate manifest 同一路徑 artifact_sha256 與 canonical_source.sha256 不一致，並新增 manifest regression assertion。
- [x] Auto 0003：修正測試 selector 錨點（避免命中前面的 tier map），並確認 V8 source assertions 8 組通過。
- [x] Auto 0003：修正 workflow branch/path/test 接線；實際檢查 workflow 已包含 v71.13 branch 與新 Node test step。
- [ ] Auto 0003：GitHub Actions 新 HEAD run 尚未出現（API empty array / branch runs total_count=0）；Node test runner／CI 結果待執行，不標 PASS。
- [ ] 葉瞬光 CR／CD／DEF／PEN 公式官方來源、54 詞 witness 與遊戲內面板仍待核實；下一位儀玄。
- 稽核：`docs/testing/2026-12-29 Auto 0003.md`；branch `work/v71.13-shunguang-panel-audit-2026-12-29`；final HEAD `a91ee403c089bc77d44181f273b6296eadace14d`。


## 2026-12-29｜Auto 0004 逐字元測試修復與儀玄第 4／60 位核算

- [x] 重新核對 v71.13 分支及唯一產品主程式；產品 Blob SHA 仍為 `fee87eefb11000047270217a7cbd5a516a70252a`，本輪未修改產品 HTML。
- [x] 逐字元檢查葉瞬光測試檔，確認 2 處字面反斜線+n 被誤當換行，已修正並重新讀回；最終檔案不含該類錯誤序列。
- [x] 逐字元檢查候選 manifest 測試檔，修正 2 處非法字面反斜線+n；另檢查並恢復換行正規表示式為 `/\\r?\\n/`，重新讀回確認正規表示式完整。
- [x] 新增專屬 Node.js 測試：`docs/testing/2026-12-29-v71-yixuan-panel-calculation.test.mjs`；新增逐步算式紀錄：`docs/testing/2026-12-29-v71-yixuan-panel-calculation.md`。
- [x] 依 `ORDER_KEYS` 核算第 4／60 位儀玄（yixuan）兩種程式變體：M0 原始模型分 13,725.98；M1 原始模型分 14,368.7576。兩者分別以自身 benchmark 正規化為 100%，不得解讀為跨角色／跨變體實際傷害比較。
- [x] M0 公式：`sheer=max(0,ATK)×0.3+max(0,HP)×0.1+900`；`CR_eff=clamp((CR+32)/100,0,1)`；`CD_mult=max(0,(CD+100)/100)`；`calcP=sheer×(1+CR_eff×CD_mult)`。輸入 HP 18,250／ATK 2,076／CR 69.8／CD 210.0；sheer 3,347.8、進戰 CR 100%、CD multiplier 3.10。
- [x] M1 同式但 CR bonus 改為 +42；輸入 HP 18,250／ATK 2,076／CR 60.2／CD 229.2；sheer 3,347.8、進戰 CR 100%、CD multiplier 3.292。
- [x] 重新逐筆讀取 100 項矩陣：100 項均有狀態，34 PASS、4 部分、62 BLOCKED，尚未完全通過 66。因新測試尚未執行、角色公式仍缺官方／實機證據，本輪不把新增計算改標 PASS。
- [x] 新增 `.github/workflows/v71-13-node-validation.yml`，固定 Node.js 22 執行 manifest、葉瞬光及儀玄三個測試檔；包含工作分支與 TASKS 路徑觸發。
- [ ] GitHub Actions Run `52511159976` 對 commit `d871476a6ecc9dde08cb8ed17992fb62fca38120` 已排入佇列；需等候實際結果。新增 TASKS 後的新 HEAD 亦須以對應 run 判定。
- [ ] 儀玄 M0／M1 所列 54 詞加總雖均為 54，但尚無六槽主副詞條、互斥、roll 檔位及每盤次數完整 witness；不認定合法可達。
- [ ] 雲巋套裝、專武、影畫及盧西婭 +900 等加成的官方機制來源與遊戲內面板仍待核實；程式公式核算不等於官方公式驗證。
- 狀態界線：本輪沒有修改正式計分公式、玩家資料、存檔 schema、Google Sites 或 v70 FIX8；不合併 main、不部署、不發布。


### Auto 0004 CI 實際結果補記

- [x] GitHub Actions Run `52511241486`（workflow run #3）對 commit `cae6634072179e6d78c072d509b9f059261f93e6` 執行 Node.js `v22.24.0`；`node --test` 三個檔案共 21 tests，21 PASS、0 FAIL。
- [x] 21 項包含 manifest 7 項、葉瞬光 7 項、儀玄 7 項；原始 TAP log 已取得，checkout SHA 與該 commit 相同。
- [ ] 同一 commit 的完整 v71 V3 Product Adapter Static Mapping Run `52511241515`（#251）仍在執行；需待結果，不能以 Node 21/21 代替整套 CI。
- [ ] 本補記提交會產生新 HEAD；Node 22 workflow 已監看 TASKS 路徑，仍須以新 HEAD 的對應 run 判定。


## 2026-12-29｜Auto 0005 星見雅第 5／60 位面板核算

- [x] 依 `ORDER_KEYS` 逐角完成第 5／60 位星見雅（miyabi）M0、M2 兩個 variant 的四欄、score()、bars／benchmark 對照。
- [x] M0 輸入 ATK 2,951／CR 89.8／CD 210.0／AP 292；有效 ATK 3,951、進戰 CR 100%、CD multiplier 2.90、calcP 15,408.9。
- [x] M2 輸入 ATK 3,048／CR 74.6／CD 214.8／AP 292；有效 ATK 4,048、進戰 CR 100%、CD multiplier 2.948、calcP 15,981.504。
- [x] 發現 benchmark CR 超額：M0 完整暴擊門檻局外 88%，benchmark 89.8%；M2 門檻 73%，benchmark 74.6%。寒炎係數分別在局外 CR 68%／53% 封頂。
- [x] 發現 AP 292 並非 score() 公式上限：AP 293 在相同其他輸入下為 100.0547945205%，因 anomaly factor 沒有上限 clamp；已新增回歸測試鎖定此行為。此為程式模型發現，不代表遊戲中 AP 293 合法可達。
- [x] 新增 `docs/testing/2026-12-29-v71-miyabi-panel-calculation.test.mjs`、`docs/testing/2026-12-29-v71-miyabi-panel-calculation.md`，Node.js 22 Run `52511753428`（對應 HEAD `ac999adcf59d5ed785f6153aff33308e9d99c392`）28／28 PASS。
- [x] 新增本輪稽核：`docs/testing/2026-12-29 Auto 0005.md`。
- [ ] M0／M2 54 詞六槽合法 witness、官方技能／套裝來源與遊戲內面板仍未完成。
- [ ] 第 6／60 位 Kafka（kafka）待接續。
- [x] 100 點矩陣重新逐項解析：34 PASS、4 部分、62 BLOCKED；66 項尚未完全通過。本輪角色公式核算不解除來源／合法 witness／實機阻擋，不增加 PASS。
- 狀態界線：未修改產品 HTML／正式公式／玩家資料／save schema；v70 FIX8 唯讀；不合併 main、不部署、不發布。


## 2026-12-29｜8-5 卡芙卡第 6／60 位逐角核算

- [x] GPT-6（2 號作者）：依唯一產品主程式 `ORDER_KEYS` 確認卡芙卡為第 6／60 位，並擷取唯一 M0／0+1 variant 的實際公式、欄位與 benchmark。
- [x] GPT-6（2 號作者）：新增 `docs/testing/2026-12-29-v71-kafka-panel-calculation.md`，獨立計算基準 calcP 971,504.25753101，核對 ATK／AP／ER／PEN 邊界。
- [x] GPT-6（2 號作者）：新增 `docs/testing/2026-12-29-v71-kafka-panel-calculation.test.mjs`，涵蓋公式結構、基準算術、三個未封頂輸入與 ER 轉換邊界；納入 v71.13 Node 22 workflow。
- [x] GPT-6（2 號作者）：新增 `docs/testing/2026-12-29 Auto 0006.md` 記錄結果與驗收界線。
- [x] Node 22 GitHub Actions Run `52513142868`（測試 commit `7d7429e54df5a659c778111658be4c7b8f28a0c9`）：35 tests／35 PASS／0 FAIL，Kafka 新增 7 項全數通過。後續 TASKS／紀錄文件提交未更動程式與測試。
- [ ] 52 詞合法 witness、官方技能／專武／套裝來源與遊戲內面板仍待核實；不得把詞數加總當成六槽合法證明。


## 2026-12-29｜8-5 知更鳥第 7／60 位逐角核算

- [x] GPT-6（2 號作者）：依唯一產品主程式 ORDER_KEYS 確認知更鳥為第 7／60 位，擷取唯一 0+1 variant、欄位與 score() 公式。
- [x] GPT-6（2 號作者）：新增 `docs/testing/2026-12-29-v71-robin-panel-calculation.md`，獨立計算基準100%，核對生命、回能、暴率與暴傷門檻。
- [x] GPT-6（2 號作者）：新增 `docs/testing/2026-12-29-v71-robin-panel-calculation.test.mjs`，涵蓋公式權重、基準、HP/ER門檻、CR/CD超標至100.3%及52詞聲稱界線；納入Node22 workflow。
- [x] GPT-6（2 號作者）：新增 `docs/testing/2026-12-29 Auto 0007.md`。
- [x] Node 22 GitHub Actions Run `52514660134`（測試 commit `f9144f6e38b6823eba2637a756b463cab41fcd57`）：42 tests／42 PASS／0 FAIL，知更鳥新增7項全數通過。首輪 Run `52514596544` 因兩項測試期望值／文字比對錯誤失敗，已修正並重跑通過；產品公式未修改。
- [ ] 52詞合法六槽 witness、官方技能／音擎／音碟來源及遊戲內實測仍待核實。

## 2026-12-29｜v71.13 全 60 角色屬性完整性初掃

- [x] GPT-6：核對最新分支 HEAD 與唯一產品 HTML Blob SHA；確認 `ORDER_KEYS` 的 60 個角色 ID 全部有對應設定。
- [x] GPT-6：靜態盤點 29 個直接／自訂設定、14 個強攻共用設定、9 個異常共用設定及 8 個 A 級設定。
- [x] GPT-6：整理 60 位角色欄位清單與屬性覆蓋統計；計入支援／防護 factory 依套裝自動補入的 ER 欄位，以及派派的異常共用欄位。
- [x] GPT-6：記錄元素傷害／一般增傷、敵方抗性／減抗、穿透率、異常掌控、能量循環、隊伍增益覆蓋與技能傷害段等模型覆蓋疑點；本輪未修改產品公式。
- [ ] GPT-6：依角色逐一核實「目前未輸入」屬性是否應納入該角色的評分目標；補官方技能／音擎／驅動盤／影畫來源，不能只依欄位缺席就判定公式錯誤。
- [ ] GPT-6：釐清分數的正式定義是副詞條養成達成率、角色面板效益，或完整實戰傷害；未核定前不得宣稱完整 DPS。
- [ ] GPT-6：建立全 60 角色 fields／score／bars／benchmark／主詞條設定的自動一致性測試。
- [ ] GPT-6：分離個人面板分數、隊伍增益／覆蓋率、破韌／失衡效率及技能輪轉模型；待來源與決策核准後再修改產品。
- [ ] GPT-6：完成角色逐項來源與遊戲內面板／輪轉實測；目前均未驗證。

報告：`docs/testing/2026-12-29-v71-60-agent-attribute-completeness-sweep.md`。本次僅提交稽核文件與任務紀錄，未修改唯一產品 HTML、未碰 v70 FIX8、未合併 main、未部署 Google Sites、未發布玩家版。

## 2026-12-29｜v71.13 賽維里安／菲歐妮第 8、9 位雙角色深查

- [x] GPT-6：重新核對 v71.13 稽核分支、main 分支決策與唯一產品 HTML；確認 main 的舊產品檔不可直接覆蓋 v71.13 候選主程式，保留分支隔離。
- [x] GPT-6：依 `ORDER_KEYS` 確認賽維里安（severian）第 8／60 位、菲歐妮（phoenix）第 9／60 位；擷取各自實際 config、variant、fields 與共用 score() 公式。
- [x] GPT-6：新增 `docs/testing/2026-12-29-v71-severian-panel-calculation.md`；獨立計算 calcP 6,566.97088372093，檢查 CR 封頂、ATK／CD／PEN 超標邊界及角色被動／專武缺口。
- [x] GPT-6：新增 `docs/testing/2026-12-29-v71-phoenix-panel-calculation.md`；獨立計算 calcP 855,866.3414057886，檢查 AP／AM／PEN 邊界，對照 AM 255 異常暴擊機制與程式線性 AM proxy。
- [x] GPT-6：為賽維里安 54 詞及菲歐妮 52 詞各構造六槽主副詞條 witness，逐槽驗證四種不同副詞條、每槽 9 次記錄與主副詞條互斥。
- [x] GPT-6：新增 `docs/testing/2026-12-29-v71-severian-phoenix-panel-calculation.test.mjs`，涵蓋角色順序、設定、公式、基準算術、邊界、AM 機制差異及兩組六槽 witness。
- [x] GPT-6：將新測試納入 `.github/workflows/v71-13-node-validation.yml`，並加入本稽核分支觸發條件。
- [x] GPT-6：首輪 Node 22 Run `52523821175` 為 53 PASS／2 FAIL；兩項失敗皆為新測試見證／期望值錯誤（Severian PEN 上限百分比、Phoenix 2 號 ATK 主詞條與小攻副詞條衝突），已修正測試及文件，未修改產品公式。
- [x] GPT-6：修正後 Node 22 Run `52523949982`（測試 commit `82ad56c7f4b0c8e7197e3a885a2a9320c96622dd`）：Node v22.24.0，55／55 PASS、0 FAIL；涵蓋本批兩位與先前候選測試。
- [x] GPT-6：完整雙角色報告 HEAD `313cc37044f63581570a5257c1e01a6f52a4ebd7` 的 Node 22 Run `52523996125` 再次通過：55／55 PASS、0 FAIL，Node v22.24.0。
- [x] GPT-6：TASKS 狀態更新 commit `ca9b5f4e756db64be7224b46d1bb454e85d935ba` 的 Run `52524128522` 再次通過：55／55 PASS、0 FAIL，Node v22.24.0。
- [x] GPT-6：Run 後只回填 Auto 0008-0009 驗證文字，未修改產品 HTML／測試檔；產品 Blob SHA 維持 `fee87eefb11000047270217a7cbd5a516a70252a`。
- [ ] GPT-6：賽維里安 CD +40 的來源／技能等級與外部最大核心被動 +60 的差額、局外面板分解、隊伍觸發覆蓋仍待遊戲內核對。
- [ ] GPT-6：菲歐妮 AP 518 是否已包含核心被動 +85 與專武 +90、AM 權重應採養成 proxy 或實際異常暴擊期望值、隊伍暴傷與專武火傷覆蓋仍待正式模型定義。
- [ ] GPT-6：兩位遊戲內面板、實際隊伍輪轉及實戰傷害尚未測試。

稽核紀錄：`docs/testing/2026-12-29 Auto 0008-0009.md`。本輪沒有修改唯一產品 HTML／正式公式／玩家資料／save schema；v70 FIX8 唯讀；不合併 main、不部署 Google Sites、不發布玩家版。100 點矩陣維持上一輪已讀取數字 34 PASS／4 部分／62 BLOCKED，本批公式核算不解除其他來源及實機阻擋。


## 2026-12-29｜洛克茜／克拉蕾第10、11位雙角色深查

- [x] 依ORDER_KEYS確認洛克茜第10／60位、克拉蕾第11／60位。
- [x] 新增兩份獨立公式報告，重算benchmark、敏感度及屬性缺項。
- [x] 確認克拉蕾CR129已達200%二次銳暴門檻，benchmark130.5多列1.5個百分點。
- [x] 新增雙角色Node測試並納入Node22 workflow。
- [ ] 兩位54詞六槽合法witness仍待完成；目前只核對詞數加總。
- [ ] 遊戲內面板、專武／套裝觸發覆蓋及實戰輪轉未驗證。
- [x] GitHub Actions Run 52530043070（HEAD `04216869ddc8d99f438e8e6aab8e1e0bd0832f0a`）：Node 22，61 tests／61 PASS／0 FAIL；後續本次CI回填提交仍須由新HEAD workflow再驗證。


## 2026-12-29｜第12–15位四角色逐項核算（Sigrid／Promeia／Norma／Velina）

- [x] 重新核對 HEAD、D-026、唯一產品 HTML Blob；確認 ORDER_KEYS 第12–15位依序為 sigrid、promeia、norma、velina。
- [x] 希格莉德：確認角色識別、M1/M2、音擎與54詞摘要有資料，但唯一產品 HTML 的 AGENTS 與 AGENT_FIELD_REASONS 缺少計分設定；無法計算score，列 BLOCKED，不反推公式。
- [x] 普羅米娅：確認M1/M2、W0差值、音擎與52詞摘要有資料，但 AGENTS 與 AGENT_FIELD_REASONS 缺少計分設定；無法計算score，列 BLOCKED，不反推公式。
- [x] 諾姆：獨立重算四項加權基準100%；三個直接傷害欄位各可達105%分項，三項同時超基準時總分104%；ER在1.92封頂。
- [x] 諾姆：發現 AGENTS.sub 的9大攻4小攻，與 AGENT_ROLL_BREAKDOWNS／AGENT_FIELD_REASONS 的10大攻3小攻矛盾；兩者總詞數皆54，待正式核定。
- [x] 維琳娜：獨立重算基準calcP 955,001.4388659184；驗算ER 1.20/2.04/2.88為72%/86%/100%乘區、AP100地板、PEN952敵防地板。
- [x] 新增四份角色報告、Auto 0012–0015紀錄與Node 22測試，納入v71.13 workflow。
- [ ] 四位六槽主副詞條合法witness均未完成；52詞異常配置不能套用54詞強攻驗證器。
- [ ] 官方技能／音擎／套裝完整觸發、遊戲內面板與實戰輪轉仍待核實。
- [x] 首輪 Run 52531255768（commit `2742470fd680a395c3a9eaf298fa8c4badad3416`）：69 tests，68 PASS／1 FAIL；唯一失敗是 Norma 101.75% 浮點嚴格相等（實際101.74999999999999）。已將斷言改為1e-10容差，未改公式；第二次 Run 52531374748（commit `421056df8611ea5e4ea4d82fdf5509c988ba3ca7`）仍68／69，為 Norma ER=1.00 嚴格浮點相等誤差約2e-14；已將該斷言改為1e-10容差，未改公式。最終HEAD CI待回填。

修正前次全60初掃紀錄的過度概括：ORDER_KEYS有60個角色ID，不代表60位均有可執行評分設定；本批已確認Sigrid與Promeia在AGENTS缺項。報告：`docs/testing/2026-12-29-v71-sigrid-panel-calculation.md`、`docs/testing/2026-12-29-v71-promeia-panel-calculation.md`、`docs/testing/2026-12-29-v71-norma-panel-calculation.md`、`docs/testing/2026-12-29-v71-velina-panel-calculation.md`。本批不修改唯一產品HTML／正式公式／v70 FIX8，不合併main、不部署Google Sites、不發布玩家版。

- [x] 第12–15位最終 Node 22 驗證：Run 52531476478（測試樹 HEAD `21dde036c8d15cfdaeac8f43adaf17535c20a60f`）69／69 PASS；其後僅更新 Auto／TASKS 紀錄，未變更產品 HTML、測試程式或 workflow。Auto 紀錄更新樹 Run 52531556533（HEAD `b7a751d14c7276042f36759786af05cad478d6b7`）亦成功。

## 2026-12-29｜v71 第16–23位角色逐項面板核算

- [x] GPT-6：依唯一主程式 `ORDER_KEYS[15:23]` 確認順序：Pelois、Cissia、南宮羽、Aria、千夏、照、星徽·比利、般岳。
- [x] GPT-6：完成8份獨立角色核算／阻塞報告；南宮羽、千夏、照、星徽·比利、般岳依實際 scorer 重算；Pelois、Cissia、Aria 因缺少角色 scorer 不推算。
- [x] GPT-6：新增8角色 Node 22 獨立算術與來源結構測試；確認52／54詞摘要只代表加總，不當成六槽合法 witness。
- [ ] 待補：Pelois、Cissia、Aria 的正式 scorer、面板基準與六槽配置；另補8位官方技能倍率／音擎／隊伍條件及遊戲內面板證據。
- [ ] 待補：8位六槽主副詞條 witness；完成前不宣稱詞條配置已證明合法。
- [ ] 線上 Google Sites 實機測試依 D-026 先交接 1-2（Gemini Hydrogen）；本輪只有 Repository 靜態檢查與 Node CI，沒有進行線上／手機／遊戲內測試。


- [x] GPT-6：v71角色面板逐項核算累計至第23／60位；目前可執行公式核算18位，5位因缺少正式 scorer 阻塞（前輪2位、本輪3位）。

- [x] GPT-6：第16–23位八角色稽核文件及獨立測試已提交分支；累計第23／60位，18位有可執行公式，5位因缺少 scorer 阻塞。


## 2026-12-29｜v71 第24–27位四角色逐項面板核算

- [x] 依最新唯一產品HTML的ORDER_KEYS確認第24–27位：琉音、伊德海莉、盧西婭、奧菲。
- [x] 琉音：重算四項加權基準100%、三項105%同時達標102.5%；發現AGENTS.sub與詞條摘要的大攻／小攻分配矛盾，保留待核定。
- [x] 伊德海莉：重算共用命破公式sheer=3353、暴擊乘區4.148、benchmark calcP=13908.244；局外暴率68.6%中0.6%超過有效68%目標。
- [x] 盧西婭：重算HP／ER／雙暴公式；確認HP24,000隊伍+900貫穿門檻與HP28,500評分封頂不同；雙暴105%超額總分100.3%。
- [x] 奧菲：確認有欄位理由與54詞摘要但缺少AGENTS scorer／fields／benchmarkText，不反推公式，列BLOCKED。
- [x] 新增四份報告、一份Auto 0024–0027紀錄與Node 22獨立測試，納入workflow。
- [ ] 待補：琉音詞條衝突正式核定；奧菲scorer與基準；四位六槽合法witness及遊戲內／官方技能條件驗證。
- [ ] Google Sites線上實機測試未進行；若啟動，依D-026先交接1-2並告知專案負責人。
- [x] 累計第27／60位；21位有可執行公式完成算術核算，6位因缺少正式 scorer 阻塞（前批5位＋本批奧菲）。\n- [x] 最終 Node 22 CI Run 52539183291（測試HEAD `f1b1d91b7f99c7af63104adc99c97d0223b1ca79`）：84 tests／84 PASS／0 FAIL。CI不等於遊戲內或瀏覽器實機驗收。


## 2026-12-29｜v71 第28–30位三角色逐項面板核算

- [x] 依最新唯一產品HTML的 `ORDER_KEYS[27:30]` 確認順序：席德（Seed）、愛麗絲（Alice）、浮波柚葉（Yuzuha）。
- [x] 席德：確認有角色總評、M1/M2、音擎資料及54詞摘要，但缺少 `AGENTS` scorer／fields／benchmarkText；列 BLOCKED，不反推公式。
- [x] 愛麗絲：確認有角色資料、M1/M2、專武及52詞摘要，但缺少 `AGENTS` scorer／fields／benchmarkText；列 BLOCKED，不套用其他角色公式。
- [x] 浮波柚葉：依現行 `makeSupportDefenseAgent` scorer 獨立重算 ATK3329／AM171／AP396／ER2.16，結果100.00%，與benchmarkText一致；AP415.8才會取得1.05精通子項上限，總分100.85%。初版手算誤把上限當基準值，已更正。
- [x] 新增三份獨立角色報告、一份Auto 0028–0030紀錄及六項Node 22測試。
- [ ] 待補：席德、愛麗絲正式 scorer／基準；柚葉初版手算誤差已更正，基準一致；仍需驗證超額AP欄位是否可輸入及實機面板。
- [ ] 待補：三位六槽合法配置 witness、官方技能倍率、音擎／套裝觸發、隊伍增益覆蓋及遊戲內面板。
- [ ] Google Sites線上實機測試未進行；若啟動，依D-026先交接1-2（Gemini Hydrogen）並通知專案負責人。
- [x] 累計第30／60位；22位有可執行公式完成算術核算，8位因缺少正式 scorer 阻塞。Node CI只代表自動化算術／來源測試，不代表瀏覽器或遊戲實機驗收。

- [x] 第28–30位最終 Node 22 CI Run `52541009821`：90 tests／90 PASS／0 FAIL（Node v22.24.0）；本輪只修改稽核文件／測試，唯一產品 HTML Blob SHA 未變。

- [x] 交接文件前覆核：修正第30位浮波柚葉報告表格中 AP396 誤標 17.85% 的文字算術錯誤；公式／產品 HTML 未變。Node 測試既有邊界為 AP396=100.00%、AP415.8=100.85%。


### 2026-12-31｜Nanoka crawler top-panel confirmation guard（Auto 0031）

- [x] 已依 2026-12-30 live crawl validation 發現的兩筆 DOM-only 值（Sunbringer CRIT DMG「4」、Roxy Laceration DMG「07」）確認根因：DOM 擷取器可能命中頂層面板以外的技能／影畫區塊，而舊 reconciliation 在 body text 無對應欄位時保留 DOM 值。
- [x] 新增 `reconcile_dom_body_value()`：DOM 值只有在頂層 body panel／header 獨立確認時才接受；DOM-only 值、DOM／body 不一致及 body ambiguous 均保留空值並標記 ambiguous；body-only 明確值仍可作為 fallback。
- [x] 新增 5 項 parser regression tests：DOM-only、DOM/body agreement、disagreement、body fallback、ambiguous body。原有 4 項測試保留。
- [x] 更新 Nanoka crawler 使用共用 reconciliation helper；不修改產品 HTML、玩家資料、v70 FIX8 或正式計分。
- [ ] 最新 HEAD 的 Node／Python workflow parser step 已回報 success；完整 live crawl／candidate comparison 尚在執行，最終結果待 workflow 完成。
- [ ] 最新候選 manifest 仍只有 v71.12；尚無 v71.15 專屬 manifest，產品識別需在後續建立與核對，不可把 v71.12 manifest 當成 v71.15 manifest。
- [ ] 100 點矩陣逐項狀態檔仍為 2026-12-26 基準：34 PASS、4 部分、62 BLOCKED；本次只修正爬蟲來源抽取，不足以提升角色公式／六槽／遊戲內驗收狀態。


### 2027-01-01｜自動化盤點與 Nanoka 驗證流程重整（Auto 0032）

- [x] 查核 ChatGPT 排程：每日 v71 排程啟用、每日 09:00 Asia/Taipei，最近一次 2026-12-31 執行產出 Auto 0031；週末重大 Bug 巡檢啟用、每週六 19:00，最近一次 2026-12-26 未發現新增重大 Bug。
- [x] 查核 Repository 12 份 GitHub Actions workflow；沒有 cron／schedule trigger，均為 push／workflow_dispatch 事件觸發。v71.13 Node 22 workflow branch filter 不包含 v71.15。
- [x] 確認舊 Nanoka live crawl Run 52725122775 爬取 67/67 頁，但 comparison partial：Sunbringer CRIT DMG DOM-only「4」、Roxy Laceration DMG DOM-only「07」。
- [x] 確認 Run 52876635804 parser compile／9 tests 與 67/67 crawl 成功，report comparison partial；最終 commit 因 concurrent rebase conflict 失敗。Run 52876635814 archive inventory 成功。
- [x] 確認兩個舊 workflow 並行寫入 generated JSON 會 rebase conflict；Playwright／crawler continue-on-error 會掩蓋失敗；workflow_run branch filter 曾縮排錯誤，Run 52999038199、52999058478 無 job。
- [x] 將 Nanoka full validation 改成單一串行 workflow：archive inventory → parser tests → Playwright live crawl → raw evidence artifact → comparison → status gate → single commit；移除 continue-on-error；artifact 保留 14 天。
- [x] archive-only workflow 改為手動 artifact-only，不再與 full workflow 同時寫回 branch。
- [x] 從 archive inventory artifact 獨立檢查原始 RAR：SHA256 b884136d03b700dff973b990528fa9068bc8dbbd4cd429acb61576ef9a29b009；204 files／16,327,048 uncompressed bytes／67 TXT；67 unique IDs；54 S-Rank、13 A-Rank。
- [x] 候選 CSV 核對：HP／ATK／DEF／Impact／CRIT Rate 67/67；CRIT DMG 65、Laceration 2、Energy Regen 61、Decibel Regen 6、Sharpness Regen 2；沒有 HP=ATK／HP=DEF／ATK=DEF 整欄相同異常。6 Rupture 的 Decibel Regen 與 2 Armorer 的 Laceration／Sharpness／Energy Regen 欄位保持分離。
- [x] Run 52999291506：compile／9 parser tests、RAR inventory、Playwright／Chromium 安裝、67/67 live crawl、raw artifact 上傳及逐欄比較均完成；67 unique IDs、missing 0、extra 0、mismatch 0、candidate-only 0、live-only 0；Sunbringer CRIT DMG 與 Roxy Laceration DMG 共 2 欄維持空白＋ambiguous，validation status partial，status gate failure 為預期人工檢視阻擋，不是 crawler failure。
- [x] Raw live artifact ID 18343363799，271 files，SHA256 7048c74ecbe6fb3c388e2388033e9290ee614be555ebc679dc3ee0e879d09449；per-field evidence 已核對兩筆 DOM-only 假值的來源容器。
- [x] 建立 `docs/builds/v71.15-audit-manifest.json`；明確標示 audit-only、非新產品 release，保留 save_schema_version=null 與 v70 FIX8 唯讀。
- [x] 重新逐項讀取 100 點矩陣並計數：34 PASS／4 部分／62 BLOCKED／66 尚未完全通過；本輪不提高角色公式、六槽或實機驗收狀態。
- [x] 本輪未修改唯一產品 HTML／v70 FIX8／玩家資料；未合併 main、未部署 Sites、未發布玩家版。

稽核報告：`docs/testing/2027-01-01 Auto 0032.md`。


### 2027-01-01｜舊版角色 CSV 稽核與第 3／60 位葉瞬光逐項核算（Auto 0033）

- [x] 找回舊檔 `mailbox/00-Shared/未整理/zzz_agents_lv60_fixed.csv`，核對 67 rows／67 unique IDs／0 duplicate IDs；Rank 欄 67/67 空白。
- [x] 對照 Nanoka RAR-derived candidate 的 10 個共同面板欄位（候選檔由 archive 67 TXT 解析；live crawl 是獨立驗證來源），找到 32 個差異：18 筆 ATK、6 筆 DEF、6 筆 Energy Regen、2 筆 CRIT DMG。
- [x] 確認 18 名強攻角色舊 ATK 與 HP 完全相同、6 名防禦角色舊 DEF 與 HP 完全相同；舊 CSV 不可直接作為目前面板基準。
- [x] 確認 6 名 Rupture 的 Energy Regen 與 Decibel Regen 不可混用；Sunbringer／Claret 舊 CRIT DMG 缺乏 Nanoka 頂層面板確認，保留來源待核實。
- [x] 依唯一產品 HTML 的 ORDER_KEYS 核對葉瞬光為第 3／60 位；四個 fields／score／bars 逐項對照 4/4，基準 calcP 9,762.487908374012、基準分數 100%。
- [x] 實算葉瞬光 ATK／CR／CD／PEN 邊界；確認 CR 50.6% 比公式有效封頂 50% 多 0.6 個百分點。
- [x] 為葉瞬光 54 詞向量 13暴率／23暴傷／10大攻／5小攻／3穿透值建立共用模板六槽 witness；每槽 9 次、4 種不同副詞條、每類每槽 1–6 次。
- [x] 確認產品六槽 validator 目前因 ATTACK_CONFIGS 未包含 shunguang 而回傳 missing-data；AGENT_ROLL_BREAKDOWNS 雖有其 54 詞資料，UI 覆蓋仍缺漏。
- [x] 擴充葉瞬光 Node 測試 3 項，並將 v71.15 audit branch 加入既有 Node 22 workflow；Run 53001470776：93/93 PASS。
- [ ] 官方技能／音擎／音碟來源、遊戲內面板、隊伍增益與實戰輪轉仍待核實；六槽 witness 的實際主詞條／套裝相容性仍待核實。
- [ ] 決定是否將 shunguang 加入產品六槽 validator；本輪未修改產品 HTML／solver／UI。
- [ ] 舊 CSV 清理版如需建立，必須另存新檔、保留原始欄位與來源狀態，不得覆寫舊檔。
- [ ] 下一位：第 4／60 位儀玄（yixuan）。

報告：`docs/testing/2027-01-01-v71-legacy-csv-audit.md`、`docs/testing/2027-01-01-v71-agent-panel-calculation-03-shunguang.md`、`docs/testing/2027-01-01 Auto 0033.md`。


### 2027-01-01｜第 4／60 位儀玄 M0／M1 逐項核算（Auto 0034）

- [x] 依 ORDER_KEYS 確認儀玄（yixuan）第 4／60 位，分開核對 M0 與 M1。
- [x] 對照 HP／ATK／CR／CD 四欄 fields、score 與 bars；重算共同 sheer 3,347.8。
- [x] M0 calcP 13,725.98／100%；M1 calcP 14,368.7576／100%；完成 HP、ATK、CR、CD 邊界與敏感度。
- [x] 確認 M0 有效 CR 封頂 68%／欄位極限 69.8%；M1 有效封頂 58%／欄位極限 60.2%；依 F-188 保留理論極限面板，不要求玩家降低暴率。
- [x] 確認 M1 相對 M0 為 CR -4 詞／CD +4 詞，即 -9.6% CR／+19.2% CD。
- [x] 依明示主詞條假設建立 M0／M1 兩組 54 詞六槽 witness；每槽 9 次、4 種不同副詞條、主副詞條互斥符合假設。
- [x] 確認產品 ATTACK_CONFIGS 不含 yixuan，現行六槽 validator 回傳 missing-data；不誤判為 infeasible。
- [x] 擴充 Yixuan 測試 4 項；完整 test 檔隔離 JavaScript 執行 11／11 PASS（非 Node node:test）。
- [x] GitHub Actions Run 53002088238：Node 22，97／97 PASS／0 FAIL；Yixuan 新增四項測試全數通過。
- [ ] 官方主詞條／音碟／技能／專武與 +900 盧西婭增益來源、遊戲內面板及輪轉仍待核實。
- [ ] 下一位：第 5／60 位星見雅（miyabi）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-04-yixuan.md`、`docs/testing/2027-01-01 Auto 0034.md`。


### 2027-01-01｜第 5／60 位星見雅 M0／M2 逐項核算（Auto 0035）

- [x] 依 ORDER_KEYS 確認星見雅（miyabi）第 5／60 位，分開核對 M0、M2+。
- [x] 重算 M0 calcP 15,408.9／100%，M2 calcP 15,981.504／100%。
- [x] 核對 M0 寒炎封頂局外 CR68%、直接百暴88%；M2 寒炎封頂53%、直接百暴73%；保留欄位理論極限與有效評分門檻的區別。
- [x] 確認 AP292 在 score() 中沒有上限，AP293 在其他輸入不變時得分100.0547945%；AP292 是否合法全域極限待核實。
- [x] 發現並記錄 M2 三處資料不一致：AGENTS subtitle 13/21/12、AGENT_ROLL_BREAKDOWNS 10/21/15、MINDSCAPE_STAT_SHIFTS 動態 -15 CR／+28.8 CD（動態欄位74.8／238.8）；靜態 M2 benchmark 為74.6／214.8。
- [x] 為 M0、兩種 M2 向量建立條件式六槽 witness；每槽9次、4類副詞條，主詞條假設明確列出。
- [x] 確認產品 validator 因星見雅不在 ATTACK_CONFIGS 而回傳 missing-data。
- [x] 新增 M2 衝突／動態轉換／AP293／三組 witness／validator 測試；GitHub Actions Run 53002674179：Node 22，102／102 PASS／0 FAIL。
- [ ] 負責人核定正式 M2 roll vector 與動態轉換規則；核實 AP292 是否全域上限。
- [ ] 官方主詞條／音碟／音擎／技能來源及遊戲內面板／輪轉驗證。
- [ ] 下一位：第 6／60 位卡芙卡（kafka）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-05-miyabi.md`、`docs/testing/2027-01-01 Auto 0035.md`。


### 2027-01-01｜第 6／60 位卡芙卡公式、52 詞 witness 與 F-187 複查（Auto 0036）

- [x] 依 ORDER_KEYS 確認卡芙卡（kafka）第 6／60 位，核對 ATK／AP／ER／PEN 四欄。
- [x] 獨立重算 benchmark calcP 971,504.25753101／100%。
- [x] 實算 ATK、AP、ER、PEN 邊界；確認 ATK／AP／PEN 無 benchmark 上限夾制，ER 1.2–2.16 封頂。
- [x] 依產品 2號ATK flat／4號AP／6號ER 假設建立 52 計分詞＋2 filler 的六槽 witness；六槽各9次、4種不同副詞條。
- [x] 確認產品 ATTACK_CONFIGS 不含 Kafka，validator 回傳 missing-data。
- [x] 複查歷史 F-187：目前 source 已獨立檢查 AP<518 與 ER<2.16；新增回歸測試。
- [x] GitHub Actions Run 53002937713：Node 22，106／106 PASS／0 FAIL。
- [ ] 官方 1／3／5 號主詞條、音碟、專武、遊戲內面板與循環驗證。
- [ ] 下一位：第 7／60 位知更鳥（robin）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-06-kafka.md`、`docs/testing/2027-01-01 Auto 0036.md`。


### 2027-01-01｜第 7／60 位知更鳥公式、52 詞 witness 與 F-182 複查（Auto 0037）

- [x] 依 ORDER_KEYS 確認知更鳥（robin）第 7／60 位，核對 HP／ER／CR／CD 四欄。
- [x] 重算權重 72% HP基礎＋4% HP溢出＋18% ER＋3% CR＋3% CD，benchmark 100%。
- [x] 實算 HP 26,000／29,860、ER1.92、CR/CD 1.05 上限；確認 CR＋CD 同時超標可達100.3%。
- [x] 建立 52 計分詞＋2 filler 六槽 witness；六槽各9次、4種不同副詞條，1/4號互斥。
- [x] 複查 F-182：目前 source 已分別檢查 HP26,000 與 ER1.92，舊提示漏檢已修正。
- [x] 確認 helper 不會因重複 ER 欄位再次包裝分數。
- [x] 確認產品 ATTACK_CONFIGS 不含 Robin，validator 回傳 missing-data。
- [x] GitHub Actions Run 53003176773：Node 22，111／111 PASS／0 FAIL。
- [ ] HP／ER／CR／CD 負值與 NaN 的 UI 輸入限制、官方主詞條／套裝來源及遊戲內面板仍待驗證。
- [ ] 下一位：第 8／60 位 severian。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-07-robin.md`、`docs/testing/2027-01-01 Auto 0037.md`。


### 2027-01-01｜第 8／60 位賽維里安重核算與 5 號主詞條勘誤（Auto 0038）

- [x] 依 ORDER_KEYS 確認賽維里安（severian）第 8／60 位。
- [x] 核對 ATTACK_CONFIGS 與 makeAttackAgent()；基準 calcP 6,566.97088372093／100%。
- [x] 確認局外 CR80.0%已達有效百暴，benchmark80.2%多0.2%不增加分數。
- [x] 確認54詞向量 28CR／12CD／6大攻／5小攻／3穿透值，手工六槽 witness 可行。
- [x] 直接呼叫產品 validateRollBreakdown('severian','m0')，回傳 feasible，六槽 witness 6格。
- [x] 勘誤舊報告將5號寫成PEN Ratio的錯誤：source isPen5=false，5號非穿透率；改標風傷（推定，待實機確認），產品HTML未改。
- [x] 隔離 JavaScript 執行測試 14／14 PASS。
- [x] GitHub Actions Run 53003470734：Node 22，112／112 PASS／0 FAIL，包含實際產品 validator feasible 測試。
- [ ] 5號風傷主詞條、官方技能／專武／風抗乘區與遊戲內面板／實戰循環仍待驗證。
- [ ] 下一位：第 9／60 位菲歐妮（phoenix）。

報告：`docs/testing/2026-12-29-v71-severian-panel-calculation.md`、`docs/testing/2027-01-01 Auto 0038.md`。


### 2027-01-01｜第 9／60 位菲歐妮異常公式、52 詞 witness 與 validator 複查（Auto 0039）

- [x] 依 ORDER_KEYS 確認菲歐妮（phoenix）第 9／60 位。
- [x] 核對 ANOM_CONFIGS：ATK2523／AP518／AM255／PEN54，calcP 855,866.3414057886／100%。
- [x] 實算 AP floor100、AM 65%–100%夾制、ATK／AP／PEN未設benchmark上限與敵防地板。
- [x] 對照產品 AM/255 proxy 與暴擊期望模型；明確記錄兩者不是同一乘數。
- [x] 建立52計分詞＋2 filler六槽 witness；六槽各9次、4種不同副詞條。
- [x] 確認產品 validator 因 Phoenix 不在 ATTACK_CONFIGS 而回傳 missing-data。
- [x] GitHub Actions Run 53003722982：Node 22，114／114 PASS／0 FAIL。
- [ ] 官方核心被動／專武／音碟來源、實機面板及實戰輪轉仍待驗證。
- [ ] 下一位：第 10／60 位洛克茜（roxy）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-09-phoenix.md`、`docs/testing/2027-01-01 Auto 0039.md`。


### 2027-01-01｜第 10／60 位洛克茜公式、54 詞 witness 與 F-179 複查（Auto 0040）

- [x] 依 ORDER_KEYS 確認洛克茜（roxy）第 10／60 位，核對 CR／ER／CD／ATK。
- [x] 重算權重38%／34%／16%／12%，benchmark100%；CD／ATK同時1.05倍可達100.3%。
- [x] 複查 F-179：75.9%未滿、76.0%滿轉；發現75.95% note四捨五入到100.0%但score略低於100。
- [x] 建立4號CR與4號CD兩組54詞六槽 witness，兩組均合法於明示假設。
- [x] 確認 Roxy fields已有ER，helper不會再乘第二層ER wrapper；修正測試模型先前錯誤套用wrapper。
- [x] 記錄 label 的搖擺4選項與 discs 陣列未列搖擺爵士的資料差異。
- [x] 確認產品 validator 因 Roxy 不在 ATTACK_CONFIGS 而回傳 missing-data。
- [x] GitHub Actions Run 53004185240：Node 22，120／120 PASS／0 FAIL。
- [ ] 核實4號主詞條、搖擺4／赤翼4+月光2套裝選擇、官方技能與遊戲內面板。
- [ ] 下一位：第 11／60 位 Claret（claret）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-10-roxy.md`、`docs/testing/2027-01-01 Auto 0040.md`。


### 2027-01-01｜第 11／60 位克拉蕾公式、54 詞主詞條可行性與穿透模型核對（Auto 0041）

- [x] 依 ORDER_KEYS 確認克拉蕾（claret）第 11／60 位。
- [x] 重算 DEF／CR／CD／PEN benchmark calcP 9,887.492732558138／100%。
- [x] 確認二次銳暴有效封頂局外CR129%，benchmark130.5%多1.5%無額外收益。
- [x] 確認CD不直接進score，因0.35 CD→CR轉化已包含在CR欄位。
- [x] 54詞向量在5號PEN%主詞條下有witness；在5號DEF%主詞條下因四槽都需PEN、但只有3詞而無解。
- [x] 確認5號PEN%主詞條未被score建模（score只計flat PEN），列為待核定缺口。
- [x] 確認產品validator因Claret不在ATTACK_CONFIGS而回傳missing-data。
- [x] GitHub Actions Run 53004624537：Node 22，126／126 PASS／0 FAIL。
- [ ] 負責人核定5號DEF%／PEN%正式選擇與穿透率計分方式；官方主詞條、隊伍減防及遊戲內面板驗證。
- [ ] 下一位：第 12／60 位希格莉德（sigrid）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-11-claret.md`、`docs/testing/2027-01-01 Auto 0041.md`。


### 2027-01-01｜第 12／60 位希格莉德 M0 scorer 勘誤與六槽驗證（Auto 0042）

- [x] 依 ORDER_KEYS 確認希格莉德（sigrid）第 12／60 位。
- [x] 更正舊報告錯誤：ATTACK_CONFIGS 包含 Sigrid，後續 forEach 動態建立 AGENTS.sigrid，並非 BLOCKED。
- [x] 以 makeAttackAgent 實際重算 M0 calcP 9,196.431431157129／100%。
- [x] 確認進戰CR99.8%，局外滿百暴目標34.0%；bar max33.8與目標34.0不一致。
- [x] 建立54詞六槽 witness，實際產品 validateRollBreakdown 回傳 feasible。
- [x] 比較13CR／19CD替代向量合法但只得98.9813213%，低於12／20分配。
- [x] 更正 Sigrid／Promeia 測試：Sigrid executable；Promeia 仍 preview-only。
- [x] GitHub Actions Run 53005188028：Node 22，130／130 PASS／0 FAIL。
- [ ] 官方技能／核心被動／專武／冰傷倍率與實戰驗證；修正CR bar benchmark max與有效目標不同步。
- [ ] 下一位：第 13／60 位普羅米婭（promeia）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-12-sigrid.md`、`docs/testing/2027-01-01 Auto 0042.md`。


### 2027-01-01｜第 13／60 位普羅米婭 ANOM_CONFIGS scorer 與 52 詞 witness（Auto 0043）

- [x] 依 ORDER_KEYS 確認普羅米婭（promeia）第 13／60 位。
- [x] 更正舊報告誤判：Promeia 不在 ATTACK_CONFIGS，但在 ANOM_CONFIGS，會由 makeAnomalyAgent 動態建立 executable scorer。
- [x] 重算 benchmark ATK2530／AP578／AM164／PEN54，calcP 956,898.9722386296／100%。
- [x] 實算 AM65% floor、AM164 target、AP100 floor、80%大畢業參考線462.4與AP579超基準。
- [x] 建立52計分詞＋2 filler六槽 witness；六槽各9次、4種不同副詞條。
- [x] 確認產品validator僅接受ATTACK_CONFIGS，對Promeia回傳missing-data；這是validator缺口，不是scorer缺失。
- [x] GitHub Actions Run 53005546702：Node 22，134／134 PASS／0 FAIL。
- [ ] 官方核心被動、專武、音碟、冰傷／碎冰／異放倍率與遊戲內輪轉驗證；異常角色validator覆蓋決策。
- [ ] 下一位：第 14／60 位諾姆（norma）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-13-promeia.md`、`docs/testing/2027-01-01 Auto 0043.md`。


### 2027-01-01｜第 14／60 位諾姆 M0 scorer 與 54 詞六槽矛盾稽核（Auto 0044）

- [x] 依 ORDER_KEYS 確認諾姆（norma）第14／60位。
- [x] 從產品 source 抽取 makeSupportDefenseAgent 並實際執行 scorer；CR88／CD165／ATK2572／ER1.92＝100%。
- [x] 重算CR／CD／ATK 105%個別貢獻與同時105%時104%原始總分。
- [x] 重算ER1.00／1.44／1.92以上封頂。
- [x] 確認已有ER欄位，不會再次套用月光／搖擺ER wrapper。
- [x] 建立9大攻＋4小攻六槽witness（2號ATK flat、4號CD、5號火傷、6號ER假設）。
- [x] 證明10大攻＋3小攻在相同主詞條假設下不可行。
- [x] 核對UI輸入負值／NaN歸零及畫面分數0–105%封頂。
- [x] Node 22 Run 53016176685：138／138 PASS／0 FAIL。
- [ ] 核定主詞條假設並修正subtitle／field reason／roll breakdown資料矛盾；本輪未改產品HTML。
- [ ] 官方技能、專武、音碟、火傷／失衡乘區及實戰輪轉驗證；確認與挽晝搭配時4件套切換。
- [ ] 下一位：第15／60位維莉娜（velina）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-14-norma.md`、`docs/testing/2026-12-29-v71-norma-panel-calculation.md`。


### 2027-01-01｜第 15／60 位維琳娜 scorer 與 52 詞六槽 witness（Auto 0045）

- [x] 依 ORDER_KEYS 確認維琳娜（velina）第15／60位。
- [x] 從 AGENTS.velina 抽取並執行實際 scorer；benchmark calcP 955,001.4388659184／100%。
- [x] 重算ER1.20／2.04／2.88／3.50，確認0.72–1.00代理乘數及2.88封頂。
- [x] 重算AP100地板、AP579超基準、ATK+1、PEN+1及PEN952敵防地板。
- [x] 建立30AP／11ATK%／5flat ATK／6PEN＋2HP% filler的六槽witness；每槽9次、4種不同副詞條。
- [x] 確認產品validator對Velina回傳missing-data是schema範圍限制，不是witness無解。
- [x] GitHub Actions Run 53016424223：Node 22，141／141 PASS／0 FAIL。
- [ ] 官方專武、核心技、套裝條件、固定AP加成及實戰倍率驗證；遊戲內面板確認2／4／5／6號主詞條。
- [ ] 下一位：第16／60位佩洛伊絲（pelois）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-15-velina.md`、`docs/testing/2026-12-29-v71-velina-panel-calculation.md`。


### 2027-01-01｜第16／60位佩洛伊斯與第17／60位希希芙動態scorer勘誤（Auto 0046）

- [x] 更正Pelois舊BLOCKED判斷：ATTACK_CONFIGS有資料，makeAttackAgent動態建立scorer。
- [x] 重算Pelois M0 calcP 7,060.186016801675／100%；進戰CR99.2%，局外85%才滿百暴。
- [x] Pelois 54詞六槽產品validator feasible。
- [x] 發現Pelois及Sigrid的5號PEN Ratio＋河豚2件套+8%未完整進入makeAttackAgent；現公式只編碼24%主詞條。需後續修正及重算兩角色。
- [x] 更正Cissia舊BLOCKED判斷：ATTACK_CONFIGS有資料，makeAttackAgent動態建立scorer。
- [x] 重算Cissia M0，ER3.68達核心25% DEF ignore上限，連同專武28%假設總53%；ER3.74為配置值而非得分上限。
- [x] Cissia進戰CR98.4%，局外57%才滿百暴；bar max55.4與目標57不同步。
- [x] Cissia W0 rank shifts有移除專武28% DEF ignore及進戰CR的combatChanges。
- [x] Cissia 54詞六槽產品validator feasible。
- [x] GitHub Actions Run 53017236718：Node 22，151／151 PASS／0 FAIL。
- [ ] 修正PEN Ratio／河豚2套裝模型及重算Pelois、Sigrid；修正CR bar max／戰鬥目標呈現。
- [ ] 官方專武觸發覆蓋、M1/M2倍率與實戰輪轉驗證。
- [ ] 下一位：第18／60位南宮羽（nangongyu）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-16-pelois.md`、`docs/testing/2027-01-01-v71-agent-panel-calculation-17-cissia.md`。


### 2027-01-01｜第18／60位南宮羽 scorer 與52詞六槽 witness（Auto 0047）

- [x] 依ORDER_KEYS確認南宮羽第18／60位，實際執行makeSupportDefenseAgent scorer。
- [x] AM211／AP410／ATK2259／PEN54＝100%；AM173相對0+1 benchmark＝92.43601896%。
- [x] AM封頂211；AP／ATK／PEN各105%同時達標時公式102.9%。
- [x] 核對W0失去專武+30%掌控，AM211降至173；UI等效映射與實際面板分開記錄。
- [x] 建立30AP／11ATK%／5flat ATK／6PEN＋2HP% filler六槽witness。
- [x] 確認產品validator只支援ATTACK_CONFIGS，對南宮羽回傳missing-data，不是六槽無解。
- [x] GitHub Actions Run 53017490993：Node22，155／155 PASS／0 FAIL。
- [ ] 官方專武、核心被動、異放倍率、隊伍循環與遊戲內面板驗證；異常／擊破52詞validator支援。
- [ ] 下一位：第19／60位愛芮（aria）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-18-nangongyu.md`。


### 2027-01-01｜第19／60位愛芮 ANOM_CONFIGS scorer與52詞witness（Auto 0048）

- [x] 更正Aria舊BLOCKED判斷：ANOM_CONFIGS包含Aria，makeAnomalyAgent動態建立scorer。
- [x] M0 benchmark ATK2530／AP608／AM164／PEN54，calcP 1,006,565.0088600118／100%。
- [x] AM65% floor、AM164 cap、AP100 floor、AP486.4 80%參考線、AP609超基準已實算。
- [x] 建立30AP／11ATK%／5flat ATK／6PEN＋2HP% filler六槽witness。
- [x] 確認產品validator只支援ATTACK_CONFIGS，對Aria回傳missing-data，非scorer缺失。
- [x] Node22 Run 53017726933：160／160 PASS／0 FAIL。
- [ ] 官方專武、核心被動、法厄同4件套、M1/M2與實戰異放倍率驗證；異常52詞validator支援。
- [ ] 下一位：第20／60位千夏（chinatsu）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-19-aria.md`。


### 2027-01-01｜第20／60位千夏 scorer與54詞結構矛盾（Auto 0049）

- [x] 依ORDER_KEYS確認千夏第20／60位，抽取並執行makeSupportDefenseAgent scorer。
- [x] ATK3720／ER2.60／CR50／CD100＝100%；ATK3500＝96%；3720以上攻擊超額段封頂。
- [x] ER2.50＝99.153846%，ER2.60封頂；CR/CD同時105%時公式100.30%。
- [x] 證明原始24大攻＋6小攻＋12暴率＋12暴傷54詞向量因2號flat ATK互斥而不可能。
- [x] 建立僅考慮2號互斥的53計分roll＋1 filler候選；4／5號主詞條仍待核定。
- [x] Node22 Run 53018022516：165／165 PASS／0 FAIL。
- [ ] 核定4／5號主詞條並修正正式roll breakdown；官方帷幕、M1/M2與實戰輪轉驗證。
- [ ] 下一位：第21／60位趙（zhao）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-20-chinatsu.md`。


### 2027-01-01｜第21／60位照 scorer與54詞結構矛盾（Auto 0050）

- [x] 依ORDER_KEYS確認照第21／60位，抽取並執行makeSupportDefenseAgent scorer。
- [x] HP31500／ER1.92／CR50／CD100＝100%；HP27000＝96%；HP31500額外4分上限。
- [x] ER1.92封頂；CR/CD同時105%時公式100.30%。
- [x] W0 HP−2200，原始面板參考29300；UI等效映射需與實際面板分開記錄。
- [x] 證明原始22大生＋8小生＋12暴率＋12暴傷54詞向量因1號flat HP互斥而不可能。
- [x] 建立僅處理1號互斥的53計分roll＋1 filler候選；4／5號主詞條待核定。
- [x] Node22 Run 53018338894：170／170 PASS／0 FAIL。
- [ ] 核定4／5號主詞條並修正正式roll breakdown；官方護盾／M1/M2／實戰覆蓋率驗證。
- [ ] 下一位：第22／60位S比利（s_billy）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-21-zhao.md`。


### 2027-01-01｜第22／60位星徽・比利 scorer與54詞六槽（Auto 0051）

- [x] 依ORDER_KEYS確認s_billy第22／60位，抽取並執行makeRuptureAgent scorer。
- [x] Sheer3340.5、calcP13856.394、benchmark100%。
- [x] 核對0+1盧西婭+900 Sheer硬編碼隊伍假設。
- [x] 局外CR有效目標68.0%，benchmark68.6超出0.6%，bar max與目標不同步。
- [x] 依1號flat HP／4號CD／6號HP%假設建立5HP%／5flat HP／3ATK%／20CR／21CD六槽witness。
- [x] 確認W0只改CR+12／HP−1200，score仍固定crInBonus32，替代音擎CR條件待核實。
- [x] Node22 Run 53018864338：174／174 PASS／0 FAIL。
- [ ] 核實W0替代音擎進戰CR加成、6號HP%主詞條、盧西婭+900條件與M1/M2貫穿倍率。
- [ ] 下一位：第23／60位半月（banyue）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-22-s-billy.md`。


### 2027-01-01｜第23／60位般岳 scorer與54詞六槽（Auto 0052）

- [x] 依ORDER_KEYS確認banyue第23／60位，抽取並執行makeRuptureAgent scorer。
- [x] Sheer3341、calcP13858.468、benchmark100%。
- [x] 確認+900貫穿力是0+1盧西婭隊伍硬編碼假設。
- [x] 局外CR有效目標68.0%，benchmark68.6超出0.6%，bar max與目標不同步。
- [x] 依1號flat HP／4號CD／6號HP%假設建立5HP%／5flat HP／3ATK%／20CR／21CD六槽witness。
- [x] 確認W0只改CR+12／HP−1200，score仍固定crInBonus32。
- [x] Node22 Run 53019020159：178／178 PASS／0 FAIL。
- [ ] 核實W0替代音擎進戰CR、6號HP%主詞條、盧西婭+900與M1/M2貫穿倍率。
- [ ] 下一位：第24／60位琉音（dialyn）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-23-banyue.md`。


### 2027-01-01｜第24／60位琉音 scorer與roll分配衝突（Auto 0053）

- [x] 依ORDER_KEYS確認Dialyn第24／60位，執行makeSupportDefenseAgent scorer。
- [x] CR100／ATK2422／CD135／ER1.92＝100%；ATK／CD／ER同時105%時102.5%。
- [x] W0 S rank替代不變；A/F2P變化CR−12、CD+15、ER+0.60。
- [x] 記錄AGENTS.sub 9大攻／4小攻與breakdown／field reasons 10大攻／3小攻衝突。
- [x] 2號flat ATK、4號CD、6號ER假設下，9／4向量有合法六槽witness。
- [x] 同假設下10／3向量窮舉無解；未擅自修改正式資料。
- [x] Node22 Run 53019560281：183／183 PASS／0 FAIL。
- [ ] 核定4號主詞條並決定9／4或10／3；M1/M2、210衝擊轉化與實戰輪轉驗證。
- [ ] 下一位：第25／60位伊德海莉（yidhari）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-24-dialyn.md`。


### 2027-01-01｜第25／60位伊德海莉 scorer與54詞六槽（Auto 0054）

- [x] 依ORDER_KEYS確認yidhari第25／60位，抽取並執行makeRuptureAgent scorer。
- [x] Sheer3353、calcP13908.244、benchmark100%。
- [x] 確認+900貫穿力是0+1盧西婭隊伍硬編碼假設。
- [x] 局外CR有效目標68.0%，benchmark68.6超0.6%，bar max不同步。
- [x] 依1號flat HP／4號CD／6號HP%假設建立5HP%／5flat HP／3ATK%／20CR／21CD六槽witness。
- [x] 確認W0只改CR+12／HP−1200，score仍固定crInBonus32。
- [x] Node22 Run 53019759472：187／187 PASS／0 FAIL。
- [ ] 核實W0替代音擎進戰CR、6號HP%主詞條、盧西婭+900覆蓋條件與M1/M2冰貫穿倍率。
- [ ] 下一位：第26／60位盧西婭（lucia）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-25-yidhari.md`。


### 2027-01-01｜第26／60位盧西婭 scorer與54詞結構矛盾（Auto 0055）

- [x] 依ORDER_KEYS確認Lucia第26／60位，抽取並執行makeSupportDefenseAgent scorer。
- [x] HP28500／ER2.16／CR50／CD100＝100%；HP24000僅96%，是+900貫穿滿拐門檻。
- [x] HP28500額外4分封頂；ER2.16封頂；CR/CD同時105%時100.30%。
- [x] W0 HP−2200，原始參考HP26300仍超過24000 buff門檻。
- [x] 證明原始22大生＋8小生＋12暴率＋12暴傷54詞向量因1號flat HP互斥而不可能。
- [x] 建立僅處理1號互斥的53計分roll＋1 filler候選；4／5號主詞條待核定。
- [x] Node22 Run 53019931347：192／192 PASS／0 FAIL。
- [ ] 核定4／5號主詞條並修正正式roll breakdown；官方護盾、M1/M2、隊伍buff覆蓋驗證。
- [ ] 下一位：第27／60位奧菲（orphie）。

報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-26-lucia.md`。


## 2027-01-01｜Auto 0056 奧菲絲第 27／60 位公式、DEF proxy 與 54 詞 witness

- [x] 依產品 `ORDER_KEYS` 確認奧菲絲（orphie）第 27／60 位；下一位 Seed（第 28／60 位）。
- [x] 直接讀取唯一產品 HTML 的 `ATTACK_CONFIGS` 與 `makeAttackAgent`，核對 ATK 2632／CR 43.4／CD 213.2／ER 3.74／PEN 27、進戰 CR +57／CD +40、core DEF ignore 25% 與 weapon DEF ignore 30%。
- [x] 逐步代入產品 DEF proxy：ER_ATK cap 700、CR_eff 100%、CD_eff 2.532、DEF_eff 401.85、有效 ATK 4332、calcP 10,159.046248275286；以同一 benchmark 正規化 100%。
- [x] 確認產品 ER_ATK 在 3.70 已達 +700 上限，3.74 是配置參考值；CR 43.4 + 57 = 100.4% 已封頂。
- [x] 建立六槽／54 roll witness：CD24、CR10、ATK%12、ATK flat5、PEN3；各槽4種副詞條、每槽9 roll、主副詞條不重複。主詞條假設 1 HP flat／2 ATK flat／3 ATK%／4 CR／5 Fire DMG／6 ER，仍待官方／遊戲內核實。
- [x] 新增 `docs/testing/2027-01-01-v71-agent-panel-calculation-27-orphie.test.mjs`，直接由 canonical HTML 擷取產品 config 與 scorer factory；測試 benchmark、ER cap、CR cap、DEF audit 及 54 roll witness。
- [x] 更新 `.github/workflows/v71-13-node-validation.yml`，加入 v71.16 branch、測試路徑與 Node 22 test command。
- [ ] 最新 HEAD 對應 GitHub Actions 尚待確認；本地 Node 22.16.0 使用最小 fixture harness 6／6 PASS，不可冒充 canonical checkout CI。
- [ ] 官方 2.2 更新公告確認 Orphie 為 Fire／Attack，Aftershock 造成 Fire DMG，Zeroed In 提升 ATK 並令 Aftershock 無視部分 DEF；完整 Fire DMG／Aftershock multiplier／觸發頻率／Zeroed In 精確數值尚未取得權威資料，故完整傷害 scorer BLOCKED。
- [ ] 100 點矩陣原始逐項檔尚未定位；`docs/V71_ACCEPTANCE_CHECKLIST.md` 是 M0–M10 清單，不可代替 100 點矩陣。本輪不沿用 34／4／62，也不調整 PASS。
- [ ] 本輪未修改產品 HTML、正式公式、玩家資料、存檔 schema 或 v70 FIX8；未合併 main、未部署 Sites、未發布玩家版。
- [ ] 下一位依 ORDER_KEYS：第 28／60 位 Seed（seed）。
- 稽核：`docs/testing/2027-01-01 Auto 0056.md`；角色報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-27-orphie.md`。
