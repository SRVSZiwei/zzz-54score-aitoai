# 2026-12-29｜v71 交接存取限制排除與直接證據核對

## 1. 本次目的與結論

本報告處理前一位交接者提出的限制：無法讀取 2 筆 Open Issues、13 筆 Open PRs 內文，以及 828 KB 唯一產品主程式逐行內容。

**本次已排除該存取障礙。** 透過 GitHub Repository 連線介面重新查詢後：
- 2 筆 Open Issues 均成功取得內文；Issue #7 另取得 3 則留言，Issue #3 無留言。
- 13 筆 Open PR 均成功列出並取得 PR 內文。
- PR #8 的 17 則對話留言均成功取得；其餘 12 筆 PR 的 GitHub 搜尋結果留言數皆為 0。
- PR #8 的 review submissions 為 0、inline review threads 為 0。
- 唯一產品 HTML 完整下載至本次讀取工作階段，取得 776,698 字元、10,022 行；Blob SHA 與候選 manifest 一致。

因此，先前的「無法直接讀取」只能視為當時工具／權限環境的歷史限制，不可沿用為本次稽核的限制或結案理由。

## 2. Repository 與分支基準

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 本次工作分支：`work/v71.13-severian-phoenix-audit-2026-12-29`
- 本次讀取前工作分支 HEAD：`d133381402dfe5b3582d6b41ed797bac105e56a4`
- main HEAD：`c08e378a9d1a11e66327a23413554a2f6a4fd99b`
- Compare（main → 工作分支）：diverged；工作分支 ahead 1,607、behind 4；merge base `cbe7fb3cc7103749773ecb3d8c2656efff41a042`。
- 不得因可讀取 PR 內容而合併 PR；目前工作分支與 main 有大量歷史分歧，仍須依正式流程審查。
- v70 FIX8 維持唯讀；本次沒有修改產品 HTML、玩家資料、main、Google Sites 或 EXE。

## 3. 2 筆 Open Issues 直接核對

| Issue | 標題 | 直接讀取結果 | 目前判讀 |
|---|---|---|---|
| #3 | [玩家回報] 評分問題 - 54 詞條評分器（網頁版） | 內文可讀；0 則留言 | 內容記載為首頁公開回報流程測試，尚未正式提交；不是已確認的實際玩家計分 Bug。 |
| #7 | 需求紀錄：瀏覽器本機持久化與 Box／單人面板存檔 | 內文可讀；3 則留言 | 需求、驗收範圍及 2026-12-14 實作／測試補記均可讀。留言記錄 v71 分支曾完成單人面板保存、JSON 匯入合併等候選工作及 Chromium 測試，但明確不等於 Google Sites、file://、Windows／WebView2 或手機實機通過。 |

### Issue #7 留言重點

1. 第一則留言記錄 v70.15 與 main 共用主程式差異，以及獨立分支移植單人面板保存、300ms 防抖、pagehide／hidden flush、完整 JSON 備份／匯入等工作。
2. 第二則留言記錄 Chromium 自動預測試成功；同時說明無效 JSON 與乾淨 context 分享連結等新增案例當時尚待 CI。
3. 第三則留言記錄將 PR #5、#6 與 v70.15 成果整合至單一 v71 候選工作線；明確保留未合併、未部署及需重新驗證的限制。

## 4. 13 筆 Open PR 內文直接核對

本次查得 13 筆 Open PR，全部仍為 Draft／Open；沒有任何一筆因本次查核而改變狀態。

| PR | 標題／範圍 | 內文核對摘要 |
|---|---|---|
| #18 | v71.12 candidate: bounded save flush observation | 8,000ms flush 觀察期限；逾時回傳 false，但不取消 Native／Linked I/O，也不釋放序列佇列。明確列出 WP-15／18／24、M1/M2/M3/M7–M10 未完成。 |
| #17 | v71.11 candidate: rollback-safe player data import | Browser per-key 保存狀態、JSON 匯入回滾；有多筆 CI 記錄，但仍列出 Native／Linked 結果整合、正式存檔政策與全角色稽核未完成。 |
| #15 | v71.9 candidate: gate M1/M2 mindscape hints and verify regressions | F-179 影畫提示閘門及回歸測試；CI 記錄不等於全角色公式、六槽合法性或實機驗收。 |
| #14 | fix(preflight): detect WebView2 Runtime by EdgeUpdate client GUID | 修正 WebView2 Runtime Registry 探測 false negative；CPython 3.14／3.15.3 Preflight 與依賴鎖定通過，但不是 EXE／GUI 驗收。 |
| #13 | fix(ci): use pip-tools 7.7.0 for Windows dependency lock | 更新 pip-tools 版本以修復 Python 3.14／3.15.3 雜湊依賴鎖定流程。 |
| #12 | handoff: v71 Google Sites read-only verification to 1-2 | D-026 唯讀網站核驗交接文件；不修改網站、不發布。PR 仍 Open／Draft，不能視為 Gemini Hydrogen 已完成回報。 |
| #11 | 首頁與版本中心靜態核查紀錄 | 記錄首頁／嵌入 SHA、版本路徑與 D-026 限制；僅文件，沒有線上實測。 |
| #10 | 桌面 Builder／Python 版本相容性盤點 | 記錄 Builder／BAT／Python 相容性、預設 HTML 缺失與 Windows 實測需求；僅靜態稽核。 |
| #9 | 整理未整理收件區並歸檔 v63 原始來源 | 33 個檔案搬遷與 Blob SHA 保留；另明確揭露公開倉庫內部分截圖含個人化 UI／Box 玩家資料，pending-privacy-review 標籤不等於存取保護。 |
| #8 | feat(v71): consolidate v70.15, prior v71 fixes, and homepage draft | 整合 v70.15、PR #5、#6 與 v71 候選；包含單人面板保存、JSON、modelPct、分享格式、首頁草稿及測試。此 PR 有 17 則留言，詳見第 5 節。 |
| #6 | fix(site): preserve all existing feedback drafts | 修正首頁本機回饋草稿讀寫截斷與四語 aria；靜態檢查通過，真實瀏覽器與 Google Sites 尚未驗收。 |
| #5 | fix(v71): separate model score from display cap and gate preview agents | 分離模型分數與顯示封頂、分享 payload 第四欄、前瞻角色搜尋閘門及 BUG-SCORE-01 候選修正；明確列出遊戲內與獨立公式複核未完成。 |
| #4 | fix: 依截圖精簡 Ver-P 五張版本卡 | 精簡版本中心五卡與四語文案；靜態驗證有紀錄，線上四語與手機真機尚未驗收。 |

### PR 狀態與留言數

- 13／13 筆目前均為 Open／Draft。
- PR #8：17 則頂層對話留言；本次另查 review submissions 0、inline review threads 0。
- 其餘 PR #4、#5、#6、#9–#15、#17、#18：搜尋結果留言數皆為 0。
- PR #16 不在 13 筆 Open PR 清單中；PR #17 內文記載 #16 已關閉且未合併，由 #17 接替。

## 5. PR #8 的 17 則留言核對

17 則留言均可取得，內容集中在：
1. D-026 網站實機測試交接與正確 Google Sites 網址更正。
2. 正式網站訪客存取、首頁導覽、四語切換、v70.15／v63 頁面互動測試紀錄。
3. v71_candidate 的一般訪客測試與五個主要頁面操作紀錄。
4. Google Sites 內 Box／單人面板重整後遺失的重現、根因診斷與 Gemini Hydrogen 交接。
5. GitHub Pages 固定 Origin 測試部署及玩家回報的 Box 保存／重開結果。
6. 1-2 對 Google Sites iframe Origin 的獨立診斷與後續待確認步驟。
7. D-027 網站保存與玩家資料隱私決策。

**重要決策核對：D-027 已在 PR #8 第 17 則留言中明確記載。** 網站版 LocalStorage 為 best-effort，不承諾 Google Sites iframe 跨重整穩定；重要資料由玩家自行匯出完整 JSON；不得新增私人雲端資料庫、伺服端玩家存檔、Google Sheets／Apps Script、帳號綁定或背景同步。桌面版仍須獨立驗收關閉／重開與 Portable／System 存檔路徑。

PR #8 的留言內容是歷史證據，不代表所有留言中的候選測試在目前產品 SHA 上仍然成立；應依留言所記錄的當時 commit／Blob SHA 判讀，不能把舊測試結果直接套到目前候選檔。

## 6. 唯一產品主程式完整讀取結果

檔案：`shared/app/ZZZ54Score_v70_Source.html`

| 欄位 | 本次讀取結果 |
|---|---|
| Git Blob SHA | `fee87eefb11000047270217a7cbd5a516a70252a` |
| SHA-256 | `4032fb2e034f77665cf702234fd78b4e815bc996a5da13d7d414fca2c136b197` |
| 位元組 | 914,263（候選 manifest） |
| 讀取字元 | 776,698 |
| 行數 | 10,022 |
| 版本標記 | v71.12，共 6 處 |
| Manifest | `docs/builds/v71.12-candidate-manifest.json`，Blob `715441401d8a52fc8ee76836a5b9276232d3a9c5` |
| 候選狀態 | un-audited；not stable；not approved for player release |
| save schema | null；WP-15 尚未核定 |
| 部署／建置 | 未合併 main、未部署 Google Sites、未建置離線 HTML／BAT／EXE |

本次是**完整檔案讀取成功＋針對性靜態定位**，不是宣稱 10,022 行已全部完成人工逐行語意審查。後續仍須按功能區塊逐段稽核，並把靜態檢視、算術測試、Node／VM、瀏覽器與實機驗收分開記錄。

### 已定位的程式區塊

- `ORDER_KEYS`：第 1,019 行附近；共 60 個角色 ID。
- `makeAttackAgent`：第 1,152 行。
- `makeAnomalyAgent`：第 1,226 行。
- `makeSupportDefenseAgent`：第 1,319 行。
- `AGENTS`：第 1,342 行。
- `ATTACK_CONFIGS`：第 2,196 行。
- `ANOM_CONFIGS`：第 2,199 行。
- `flushPendingSaves`：第 4,902 行；預設觀察期限 8,000ms。
- `AGENT_ROLL_BREAKDOWNS`：第 5,538 行。
- JSON 匯入／回滾：第 8,100 行附近；尚需完整逐路徑測試。

### 下一批第 31–34 位角色的直接定位

依唯一產品主程式 `ORDER_KEYS[30:34]`，順序為：

| 位置 | ID | 顯示名稱 | scorer／輸入欄位初步定位 | 副詞條摘要 |
|---:|---|---|---|---|
| 31 | `jufufu` | 橘福福 | 有直接 scorer；ATK、CR、CD、IMP、PEN | 54 詞 |
| 32 | `hugo` | 雨果 | 有 `makeAttackAgent` scorer；ATK、CR、CD、PEN | 54 詞 |
| 33 | `vivian` | 薇薇安 | 有 `makeAnomalyAgent` scorer；ATK、AP、AM、PEN | 52 詞，註明 2／4 號主詞條互斥 |
| 34 | `trigger` | 「扳機」 | 有直接 scorer；CR、CD、ATK、IMP、PEN | 54 詞 |

本表只證明目前程式有可執行 scorer／欄位設定，不等於公式已獨立算術驗證、官方機制已核實或六槽合法 witness 已成立。52 詞也不能單憑總數判違法；須按角色主詞條互斥及六槽限制檢查。

### 本次靜態掃描發現的待查點（不直接判定為 Bug）

- 雨果的角色說明提到專武「千面日隕」的減防乘區，但其 `ATTACK_CONFIGS` 目前未見 `defIgnoreIn`／`coreDefIgnoreIn` 設定；通用 scorer 只有在這些欄位存在時才會計入該類無視防禦。需核對官方效果與模型假設，確認說明是否超出實際計分。
- 薇薇安 scorer 以 ATK／AP／AM／PEN 計算，沒有 ER 輸入欄位；這可能是刻意不計循環屬性，也可能是實戰條件未納入，需對照技能能量需求與評分目標再決定，不能直接當成漏算。
- 橘福福的攻擊分項 3,580 是分數參考值，而說明中的 3,400 是全隊暴傷增益門檻；兩者不同，不可混為一個封頂值。
- 扳機的 90% 暴率與 165 衝擊力在公式中各自封頂；其餘攻擊／暴傷／穿透分項允許至 105% 子項。需在角色報告中分開記錄計分封頂與實戰觸發門檻。

## 7. 交接文件本身的校正

先前交接文件第 16 節把「最終工作分支 HEAD」寫成建立交接文件的 commit `ca6ec249bf57d1fe72caa75c52a6c1ad20a3bf23`；其後已有驗證補記 commit `d133381402dfe5b3582d6b41ed797bac105e56a4`。本次以後者作為本輪讀取前工作分支 HEAD，不再把初次建立文件的 commit 誤稱為最新 HEAD。

本報告新增後仍會再更新交接文件及 README 索引，最後以 GitHub 回讀的最新 SHA／HEAD 為準。

## 8. 本輪操作界線與下一步

### 本輪已完成
- 直接取得 2 Issues 內文及留言。
- 直接取得 13 PR 內文及 PR #8 全部 17 則留言。
- 查核 PR #8 review submissions／inline review threads。
- 完整取得唯一產品 HTML，核對 Blob SHA、manifest、版本標記及程式區塊位置。
- 確認第 31–34 位角色的實際順序與 scorer 存在狀態。

### 本輪未執行
- 未修改唯一產品 HTML、正式公式、玩家存檔或 v70 FIX8。
- 未修改 main、未合併／關閉任何 PR、未改 Issue。
- 未部署 Google Sites、GitHub Pages 或正式網站。
- 未建置 BAT／EXE。
- 尚未完成第 31–34 位角色完整算術核算、官方技能來源核實、六槽合法 witness。

### 下一步
1. 先完成第 31–34 位逐角色 scorer 算術核算，將實際公式輸入、逐步代入、結果、封頂／下限及缺少的實戰屬性列入報告。
2. 雨果專武減防與薇薇安 ER 是否納入評分列為明確待查點。
3. 逐位建立六槽主副詞條 witness；未完成不得宣稱 54／52 詞合法配置通過。
4. 依四人一批更新 Auto、TASKS、測試及 CI；不合併 main、不發布。

---

**結論：前一位交接者提出的 GitHub Issues／PR／主程式讀取限制，已由本次直接存取排除。後續不得再以該限制作為不查原始內容的理由；但也不得把「成功讀取」誇大成「完整逐行稽核或實機驗收已完成」。**
