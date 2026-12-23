# v71 歷史決策與缺陷追蹤總表（Repository 重建版 v1.0）

> **重要定位：本文件是以目前可讀取的 GitHub Repository 重建的第一版，不是原始對話完整還原版。**
> 專案負責人已提醒本專案歷時很長，必須回看先前原始對話才可確認決策背景。當前工作階段沒有提供完整 ChatGPT／Codex 原始對話匯出，因此本文件嚴格區分「Repository 可證實」、「由歷史交接文字提供」、「需要原始對話確認」。不得將文件內的建議自動視為專案負責人核准的決策。

## 0. 文件用途、範圍與可信度標籤

本表建立以下追蹤鏈：

`原始對話／問題 → 使用者要求 → 正式決策 → 缺陷／工作包 → 影響檔案 → 修正 Commit → 測試證據 → 最新狀態`

可信度標籤：
- **R（Repository verified）**：本輪從指定 branch 實際讀取 GitHub 檔案、blob SHA、branch/main、compare 或 commit history。
- **H（Handoff record）**：由本專案既有交接摘要／使用者本輪貼上的歷史文字提供，尚未逐一回到最初原始訊息核對。
- **P（Proposal）**：文件中的候選政策／建議，尚非負責人正式決策。
- **C（Conversation required）**：必須取得原始對話或負責人再次確認，才能判定是否核准、是否被後續推翻。

本文件不把靜態檢查當作實機驗收；不把測試工具存在當作測試通過；不把文件提交當作產品修復；不把 Repository 更新當作 Google Sites 上線。

## 1. 本輪 Repository 基線（R）

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`audit/w0-rupture-delta-continuation-2026-12-21`
- 工作分支 HEAD：`cb05e356789cf135876c0fa43068b32ac5f41bea`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- 相對 main：ahead **482**、behind **2**。
- Compare changed files：**97**；其中 docs **95**、非 docs **2**。
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`，Blob SHA `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。
- Builder：`desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py`，Blob SHA `a54a223f6728a0a89d06b3b97fec646f521b13e6`。
- Master Register：`docs/testing/2026-12-19-v71-batch-closure-master-register.md`，Blob SHA `be4203b5593788f52e2807e9789ed87677cca1f7`。
- Decision Register：`docs/DECISIONS.md`，Blob SHA `0f32a703c98cbb0969e9d0e0db5498f7669a6964`。
- 工作分支相對 main 的 97 個差異：95 docs + 上述 HTML、Builder。**因此不能再引用舊回報「差異全是 docs、產品程式未改」**；這些程式修改是既有分支歷史，不是本次總表新增的修改。
- v70 FIX8：唯讀保護線；本輪沒有修改。
- Google Sites：未發布、未做線上實機驗收。
- 1-2（Gemini Hydrogen）：仍為 D-026 原交接對象；名稱更新不代表換人。

## 2. 正式決策登錄（D-001～D-026，R）

來源：`docs/DECISIONS.md`。以下為標題與狀態索引；完整原文以該檔為準。

| 決策 | 主題 | Repository 記錄狀態 | 追蹤注意 |
|---|---|---|---|
| D-001 | 網站／桌面／共用核心 A/B/C 分流、HTML 模式 | 已決定原則；實作待確認 | 共用核心單一來源、分類移檔需核准 |
| D-002 | 保留 Google Sites 外殼及既有版本頁 | 已決定 | 不代表當前 Sites 實機通過 |
| D-003 | 非官方玩家輔助站定位 | 已決定 | 工具、回饋、資料核對為重點 |
| D-004 | 首頁工具先行、回饋緊鄰 | 已決定 | 取代舊回饋第一主入口排序 |
| D-005 | 玩家案例不等於推薦 | 已決定 | 投稿先視未核實 |
| D-006 | 資料來源狀態標籤 | 待實作 | 不可寫成已完成 |
| D-007 | 公開 Repository 不提交金鑰／個資／私人資料 | 已決定 | 僅虛構測試資料 |
| D-008 | 回饋管理站公開閱覽、授權協作 | 已決定 | 公開摘要與私人原始回饋隔離 |
| D-009 | 權限由後端強制執行 | 已決定 | 隱藏頁面不是安全控制 |
| D-010 | 志願代理輕量招募、分職責授權 | 已決定 | 最小權限、可撤權 |
| D-011 | 冒險者公會獨立介面 | 介面方向已決定；部署待驗證 | 不代表工作台已上線 |
| D-012 | 正式 FP 首頁 URL | 已確認 | URL 確認不等於頁面實測 |
| D-013 | 版本入口以 Google Sites 側欄為準 | 已決定 | 首頁不寫死最新版 |
| D-014 | FP 頁即首頁、四語切換 | 前端已實作；Sites 嵌入待驗收 | 不延伸為所有工具四語已完成 |
| D-015 | v70.8／FIX8 預計日後刪除、不修 badge | 僅記錄負責人意向 | 實際刪除未執行，不授權現在刪除 |
| D-016 | 重申 D-004 首頁主次 | 已決定 | 不因舊審查改排序 |
| D-017 | SVG 圖示及提示安全留白 | 程式已實作；嵌入版待回歸 | 不等於 Sites 發布驗收 |
| D-018 | 測試者抽選已測定角色及畢業面板門檻 | 方向已確認；抽選／證明 PoC 待完成 | 44 角色、85% 為歷史快照，不可直接沿用 |
| D-019 | 公會二階統一面板資料挑戰 | 設計原則與門檻已決定；題庫／介面待做 | 通過不自動授予私人資料或 Repo 權限 |
| D-020 | 暫停首頁申請、回報改走公開 GitHub Issues、暫不建私人資料區 | Repo 程式已更新；Sites 嵌入待負責人操作 | 公開 Issues 不是私人收件匣 |
| D-021 | 每週回饋巡查與重大 Bug 雙作者交接 | GPT 排程已建立；Gemini 排程依負責人回報記錄 | GPT 不直接管理 Gemini 排程 |
| D-022 | 版本頁 GitHub 來源連結放進階資訊 | Repo 已更新；Sites 重新嵌入待做 | 來源連結不代表發布 |
| D-023 | 正式版本發布／回退／狀態流程 | 流程提案，待負責人確認 | 除已明確指示的 v70.15 分類更正外，不得視為全面核准 |
| D-024 | Ver-P 五類版本入口 | 規格草案 | 版本指派及頁面改版仍待逐項證據 |
| D-025 | 版本中心槽位由負責人正式指定 | 已決定 | 更正 D-024 初始登錄 |
| D-026 | Google Sites 網址與網站檢驗交接給 1-2 | 已決定 | 線上檢驗前先交接 1-2（Gemini Hydrogen），並告知負責人 |

### D 決策的原始對話核對狀態

- D-001～D-026 的 Repository 正文可讀（R）。
- 每項決策的最初對話、當時提出者、負責人原話、後續修訂對話尚未逐條連回（C）。
- D-023、D-024 明確不是全面正式核准；不能與 D-025、D-026 等已決定項目混為一談。
- D-026 的 1-2 身分以使用者最新更正為準：**原人員，沒有換人**（H；需原始交接訊息檔補證）。

## 3. 缺陷與修正工作包總表（27 個候選工作包，R）

來源：`docs/planning/2026-12-19-v71-correction-work-package-register.md`，Blob SHA `39e4c84794baf634d22419e45220cea39f57bb33`。

**統計口徑：27 是去重後的候選修正工作單位，不是 27 個已驗收 Bug，也不是 27 個全部尚未修正的項目。** 同一根因可能有多份 F 文件；部分程式修改已經進入目前 HTML／Builder，但各包仍需回歸或實機驗收。

### A. W0 自訂音擎與有效狀態（4 包）

| 工作包 | 關聯缺陷 | 核心問題／要求 | 最新狀態 |
|---|---|---|---|
| WP-01 | F-169 | 角色×音擎差值資料、來源、rank shift 與武器被動校正 | 多輪已修改與隔離；部分差值仍未有遊戲內依據 |
| WP-02 | F-170、F-218 相關 | W0 custom 狀態需按角色／variant／音擎隔離並持久化 | `w0ByVariant` 已進入程式；持久化及全量回歸仍需核對 |
| WP-03 | F-171 | 零差值 preset 不能跨職業／角色誤套 | 已有角色／tier 隔離；全角色適用範圍待盤點 |
| WP-04 | F-172～F-174 | 實際面板、評分等效映射、提示／benchmark／bars 分離 | 實際值／等效值已分離；全部 notes／門檻與角色被動仍待核對 |

### B. 評分公式、門檻與提示（10 包）

| 工作包 | 關聯缺陷 | 核心問題／驗收方向 | 最新狀態 |
|---|---|---|---|
| WP-05 | F-188～189、192～195、203、205、208、212、214 | 進戰暴率、有效封頂、提示與超額語意分離 | 部分角色／variant 已修；完整公式與 raw/display clamp 仍待核 |
| WP-06 | F-190、203、214 等 | 暴率溢出後未暴擊風險；不能無條件叫玩家換暴傷 | 規格已提出；需和 WP-05 一起驗收 |
| WP-07 | F-180～187、208、211、215～217 | 回能目標、評分封頂、提示門檻與 bars 對齊 | 部分強攻／支援回能及 bars 已修；全角色門檻仍待核 |
| WP-08 | F-177～187、215～217 | notes／benchmark 必須檢查其宣稱的所有條件 | Robin hp6、Roxy king4、Chinatsu atk6 及多個支援條件已有修正與 V8 回歸；全量尚未結案 |
| WP-09 | F-206、213 | 異常 AP／AM 地板、敏感度、分數分母及提示一致 | 靜態／算術盤點有進展；遊戲機制與全量覆蓋未完成 |
| WP-10 | F-196、215～217 | 隊伍增益功能門檻與個人面板分數分開 | 多條件提示已修部分；遊戲內隊伍增益仍待核 |
| WP-11 | F-197～199、200 | 珂蕾妲隱藏 ER 乘區與推薦盤組依賴 | 靜態發現；權重來源與產品決策待核 |
| WP-12 | F-200～202 | 加權公式端點、超額曲線、百分比語意 | 部分數學掃描；非全部角色／variant 全覆蓋 |
| WP-13 | F-203、214 及 A 級支援案例 | A 級乘法評分與 notes 權重一致 | 派派／真斗／賽斯等有稽核；整體仍待核 |
| WP-14 | F-208、212 等 | 固定進戰攻擊／穿透／暴率及共用公式來源 | 固定值程式位置可查；外部／遊戲來源未完全證實 |

### C. 玩家資料、存檔與多來源一致性（12 包；P0 為主）

| 工作包 | 關聯缺陷 | 核心問題／驗收方向 | 最新狀態 |
|---|---|---|---|
| WP-15 | F-223、F-226、F-228-C 及 Python writer 補充 | 完整存檔 schema、schemaVersion、HTML／Python／migration 同源驗證 | 規格及測試工具存在；13 項 baseline probe 本輪 13/13 PASS，但正式 Builder AST 與跨端 parity 未結案 |
| WP-16 | F-223、F-234 | 一般 JSON 格式辨識、未知 object／空 Box 防覆蓋 | 原子 staging／rollback 已有實作歷史；所有入口與瀏覽器故障注入待驗 |
| WP-17 | F-224、F-227 | localStorage 損壞資料原始值隔離、禁止空值回寫 | corruption guard／原始字串保留已有程式改動；瀏覽器 reload／quota 故障測試未結案 |
| WP-18 | F-227、F-225 | localStorage、native、linked JSON 權威來源及 revision 仲裁 | 決策矩陣已建立；權威來源政策仍有待負責人核定事項 |
| WP-19 | F-232 | native load 區分 not_found／error／ok，避免 I/O error 當首次啟動 | Builder load error 區分已有修改歷史；Windows 故障注入仍待 |
| WP-20 | F-222 | linked JSON 必須先讀取／驗證，才啟用 handle 與寫入 | delayed handle activation、空白檔初始化防護已有程式與 V8 測試歷史；真實 File System Access API 待驗 |
| WP-21 | F-222、F-231 | linked JSON 非同步寫入序列化，避免舊 revision 覆蓋新資料 | queue／staging 有程式改動；快速連續真實寫入與 close flush 待驗 |
| WP-22 | F-227、F-233、F-234 | teamSlots 三格、agent ID、pct/m/w 共用嚴格驗證 | HTML teamSlots 驗證已有改動；跨入口與正式 Builder parity 待驗 |
| WP-23 | F-220 | teamSlots slider 變更後自動存檔 | 靜態盤點有此候選；是否已被後續實作覆蓋須以最新 handler 回歸確認 |
| WP-24 | F-231 | native／linked 保存狀態、flush、正常關閉屏障 | close flush／fail-closed 有實作歷史；目前又發現 Boolean 可能混淆 saved 與 blocked_preserved |
| WP-25 | F-228 | 舊版搬遷失敗回復、hash、migration-state | SHA rollback／destination isolation 已有程式與測試工具；Python 3.15／Windows 實機未證 |
| WP-26 | F-225、F-234、F-229 | Box 備份、分享快照、完整桌面存檔欄位範圍區分 | 格式盤點已做；手動面板與 W0 custom 是否跨工作階段保存仍需決策 |

### D. 手動面板操作狀態（1 包）

| 工作包 | 關聯缺陷 | 核心問題 | 最新狀態 |
|---|---|---|---|
| WP-27 | F-219 相關 | 角色／M／W／variant 切換時保護手動面板輸入，但不可跨角色污染 | 舊文件記錄 16 次命中已過時；目前 HTML 19 次（1 定義＋18 呼叫），W／W0 handler 已用 keep，M variant 有有限 pair whitelist；全量 schema inventory 與瀏覽器回歸待重跑 |

## 4. F-169～F-234 缺陷索引與去重關係

> 下列範圍／映射以目前 work-package register、Master Register、單項稽核文件與交接紀錄彙整。未在目前文件中找到足夠原始描述的編號，不擅自補造標題；列為「原始 F 卡片／對話待補」。F 編號不是獨立 Bug 數，必須依共同根因去重。

| F 編號／群組 | 問題主軸 | 歸屬工作包／證據 | 狀態 |
|---|---|---|---|
| F-169 | W0 角色×音擎差值資料 | WP-01；W0 baseline／rank delta audit | 多輪修正；仍有未核定差值 |
| F-170 | W0 custom 狀態跨角色／配置隔離 | WP-02；custom-state flow／cross-agent leak audit | 隔離與持久化已有程式歷史；全量驗收待做 |
| F-171 | 零差值 preset 適用範圍 | WP-03；zero-delta preset scope audit | 部分範圍校正；逐角色核對待做 |
| F-172～F-174 | W0 實際面板／等效評分／提示與 benchmark 分流 | WP-04；impact delta、score benchmark、actual-equivalent regression | 實際值／等效值分離已有；notes 全量與遊戲門檻待核 |
| F-175～F-176 | 本輪可讀工作包索引未提供足夠獨立標題 | 原始 F 卡片／早期對話待補 | 不推測；需原始資料補齊 |
| F-177 | 耀嘉音 M2 攻擊滿拐門檻未同步評分 | WP-08；Astra M2 audit | 有獨立稽核文件；最新程式與完整回歸需核 |
| F-178～F-187 | 多角色／變體 notes、回能、AP/AM、門檻提示與封頂差異 | WP-07～WP-10；各角色專項文件 | 部分已修及 V8 regression PASS；逐角色全覆蓋未結案 |
| F-188～F-195 | 暴率有效封頂、固定進戰暴率、溢出與未暴擊風險 | WP-05／WP-06 | 部分角色提示已修；公式來源／穩定度／遊戲觸發待核 |
| F-196 | 支援／防護隊伍增益與個人面板分數界線 | WP-10 | 靜態稽核；實戰隊伍條件待驗 |
| F-197～F-199 | 珂蕾妲隱藏 ER 乘區／推薦盤組 | WP-11 | 靜態稽核；6% 權重來源待核 |
| F-200～F-202 | 加權公式端點、曲線、固定乘區／百分比語意 | WP-11／WP-12 | 有數學盤點；全角色覆蓋待做 |
| F-203 | A 級派派／真斗乘法評分與暴率提示 | WP-05／WP-13 | 有獨立稽核；實戰 buff 與全量模型待驗 |
| F-204～F-205 | 跨角色暴率／固定增益／提示邊界相關 | WP-05／WP-14 | 以主控表與交叉稽核歸類；原始 F 卡片需補 |
| F-206 | 異常 AP／AM 提示門檻與計分分母 | WP-09 | 靜態稽核；遊戲內驗證未完成 |
| F-207 | 強攻暴率容忍區間與回能封頂交叉核對 | WP-05／WP-07 | 靜態稽核；合法詞條與期望傷害待驗 |
| F-208 | 強攻 14 角色基準暴率／回能／進戰面板 | WP-05／WP-07／WP-14 | 14 組盤點及多輪回歸；外部機制與遊戲內觸發待驗 |
| F-209～F-210 | 54 詞總數、詞條算術、槽位可達性 | WP-04 | 有算術／槽位稽核；不能冒稱遊戲可達已驗 |
| F-211 | 強攻 54 詞配置統計更正與共用公式 | WP-04／WP-07 | 有獨立文件與回歸；面板來源與實機未完成 |
| F-212 | 強攻 14 角色進戰加成／基準面板來源 | WP-05／WP-14 | 來源追溯未完成 |
| F-213 | 異常掌控門檻提示與分數落差 | WP-09 | 靜態確認；外部技能文本／遊戲測試待做 |
| F-214 | 暴率提示／容忍區間與 A 級角色交叉問題 | WP-05／WP-06／WP-13 | 部分修正；全量驗收待做 |
| F-215～F-217 | 支援／防護／變體多條件 notes 只檢部分條件 | WP-07／WP-08／WP-10 | 多輪修正；V8 mock-host regression PASS；瀏覽器／遊戲實機未驗 |
| F-218 | W0 custom prefs／保存相關延伸紀錄 | WP-02 | `w0ByVariant` 已納入 prefs 的程式歷史；往返／版本相容待驗 |
| F-219 | 手動面板切換重設／欄位相容 | WP-27 | 目前程式已有 keep／whitelist；舊文件狀態需校正 |
| F-220 | teamSlots slider autosave | WP-23 | 靜態候選；最新 handler 的完整驗收待確認 |
| F-221 | 現有主控表／工作包映射不足以還原原始標題 | 原始 F 卡片／對話待補 | 不補造名稱 |
| F-222 | linked JSON 綁定過早、讀取失敗仍可能覆寫；寫入競態 | WP-20／WP-21 | 已有延後 handle、staging／queue 等程式歷史；真實 FS API 待驗 |
| F-223 | JSON 匯入／完整 payload schema 驗證不足 | WP-15／WP-16 | HTML/Python schema parity 仍有新缺口 |
| F-224 | localStorage corruption 退回空資料與後續回寫 | WP-17 | corruption guard／保留原始字串已有改動；瀏覽器實機待驗 |
| F-225 | linked JSON prefs／portraits 還原不完整、備份格式範圍混淆 | WP-26／WP-20 | 舊紀錄已更正；需完整 round-trip |
| F-226 | Python Writer／完整存檔結構 gate 不足 | WP-15／WP-08 | 結構 gate 有程式歷史；agent／variant 語意 parity 仍未完整 |
| F-227 | 多來源 partial hydrate、teamSlots／corruption 回寫 | WP-17／WP-18／WP-22 | 多來源原子 staging 已有實作；revision 仲裁與跨端測試待做 |
| F-228 | 舊版搬遷、目的檔 hash／rollback／migration-state | WP-25 | 多輪 fail-closed／rollback 修改；正式 Python 3.15／Windows 實測待做 |
| F-229 | 玩家資料保存共同根因整合與 16 項驗收矩陣 | WP-15～WP-25 的總控文件 | 文件完成，不是產品修復或 16 項實測 |
| F-230 | portable migration 與 native autosave 競態、覆蓋前目的檔 SHA 二次核對 | WP-25／WP-21 | 靜態競態已記錄；Windows 故障注入未重現 |
| F-231 | native save failure observability、linked debounce、close flush | WP-24／WP-21 | 部分 flush／fail-closed 已實作；最新 Boolean 語意混淆仍待修測 |
| F-232 | native file not-found 與 read I/O error 共用空字串 | WP-19 | load error 區分已有修改；Windows I/O fault test 待做 |
| F-233 | teamSlots pct/m/w 型別／範圍未驗證，可能污染計分 | WP-22 | HTML 驗證已有改動；跨入口 parity 待做 |
| F-234 | share snapshot／Box JSON／完整存檔欄位與 teamSlots 契約差異 | WP-16／WP-22／WP-26 | 格式邊界已記錄；匯入／分享 round-trip 待驗 |

### 去重規則

- F-222、F-230、F-231 的部分競態同屬非同步寫入／revision／關閉屏障，但仍有不同觸發入口，不能全部合併成單一測試。
- F-223、F-226、F-233、F-234 都碰到 schema／欄位驗證，但各自涵蓋完整存檔、Python Writer、teamSlots、分享快照等不同入口。
- F-224、F-227 都涉及 corruption 與混合回寫；需按原始資料來源與寫入目的地分開驗。
- F-229 是整合矩陣，不是另一個新的產品 Bug。
- F-230 是競態稽核，不代表已在 Windows 重現資料覆蓋。
- F-231 的警告存在，不代表保存結果可被其他操作可靠查詢。
- WP-27 舊盤點必須由目前 HTML SHA 重跑，不能沿用舊 16 命中結果。

## 5. 玩家資料保存決策矩陣與待核定政策（R／P／C）

來源：
- `docs/planning/2026-12-19-v71-multi-source-save-precedence-decision-matrix.md`，Blob SHA `9d8030d24a5f719c776c81701912b615d4ecc601`。
- `docs/planning/2026-12-19-v71-p0-player-data-protection-execution-plan.md`，Blob SHA `512c14ac30b269d8c9a7275bf04455189a0c54eb`。

已記錄的來源風險：
1. localStorage：損壞 parse／型別錯誤可能退回空狀態；不同 key 需分開辨識。
2. Native：曾把 not_found 與 read error 混為空字串；partial hydrate 可能與瀏覽器資料混合。
3. Linked JSON：舊流程先綁 handle 再讀檔；malformed／空白／未知格式可能進入回寫路徑。
4. 一般 JSON 匯入：未知 object 可能被 sanitizer 清成空 Box；notes／portraits 可能在完整驗證前被改寫。
5. Builder：曾只有 root／box 基本型別檢查；後續已加入 strict JSON、結構 gate、migration rollback 等改動。
6. teamSlots：pct/m/w 型別與範圍需在每個入口一致驗證。
7. flush：關閉安全放行與本次最新資料已保存是兩個不同結果，不能再用單一 Boolean 代表。

以下事項在文件中仍屬 P／C，不能當成已核准的最終政策：
- schemaVersion 的欄位名稱、版本起始值、legacy v70 mapping。
- 未知欄位採 reject／preserve／ignore 的政策。
- 未知未來版本的唯讀保留與匯出方式。
- 空 Box 匯入、空白 linked 新檔初始化是否需要二次確認。
- localStorage／native／linked JSON 衝突時的權威來源及 revision 規則。
- 多裝置／時鐘不準／revision 相同時的仲裁。
- 部分來源成功、部分來源失敗時 UI 如何呈現。
- corruption guard 下是否允許安全關閉、如何明確告知「本次未保存」。
- 手動面板 state.values、W0 custom state 是否跨工作階段保存。
- teamSlots 重複角色的政策。
- 未知 agent／variant 是拒絕整份、隔離欄位或版本遷移。
- 這些政策需回到原始對話確認，或由負責人重新明確核定（C）。

## 6. 目前已知修正與 Commit 證據（R／H）

### 6.1 存檔／Builder 主要修正里程碑

以下 Commit SHA 有出現在 Master Register 或使用者貼入的歷史交接記錄；應視為修正線索，不可僅憑 Commit message 宣稱已完成實機驗收。

| 主題 | Commit／歷史節點 | 記錄的改動／證據 | 驗證界線 |
|---|---|---|---|
| 整批主控表建立 | `2658fa941b39959bf95764fdae7ff95a521e6b69` | 建立 v71 batch closure register | 文件，不是產品修復 |
| 首批存檔安全修改 | `ba12ba443fc7344f8e2c2abd18d9b40916e2cf43` | Builder strict JSON、HTML teamSlots／匯入與保存保護等歷史紀錄 | 合成／隔離測試，不是 Windows |
| Builder rollback | `0a9a4bfb1799419e3d0e2d163d9ba2ae69709166` | WP-08 migration rollback implementation | Python／Windows 實機仍待 |
| schema／Box validators | `f104ca063a52bcec4fbfd4486005a10d1323ab72`、`b42ba9f510326cba6805cd3231744fdd9fe74ded` | Box schema validation 與主控表對齊 | 靜態／V8 隔離測試 |
| close flush | `157ba14af588c1ae123eee436575eb38058f64b2`、`7e12d2eff4b3d62a6905a234295853015e45fef6` | close-time flush integration／register update | Chromium／pywebview 尚待 |
| native hydrate recovery guard | `9702855fbd672fba937abf84928467383fa28168` | native read fail 不回寫 browser recovery data | V8 mock-host |
| native staging／rollback | `05e736eeb5c0f8abdbb8f3dbc9fdb8e73d7402c1`、`eb427d7908f31ab9b8c67780c218ca7a6762553e` | staging、rollback | V8 regression |
| linked staging／rollback | `4dcdf35c9ae72260aca676397603511cb04ba188`、`d24d0a56db678f2506748493c91d85d6e98983ee` | linked JSON 原子還原與 regression | 真實 File System Access API 尚待 |
| Browser corruption preservation | `9224319d98ebd6c126ffd433d2bb1be01d8f8163`、`1341426e5c7018c0973f918ac7d367223ecc7a02` | 保留 Browser corruption 原始字串及 regression | 瀏覽器 reload／quota 故障尚待 |
| manual import staging／rollback | `bc0ddd1ddd8ba8a6988aacad93b875d34c1e7339`、`7ac2fb9ade143046496b0312693143d8a2a8b37a` | 一般匯入原子化與 regression | 瀏覽器實機尚待 |
| close fail-closed | `2c15fedb29b0f326e7af921569649ccd1fcca201`、`c2a727e1c2e1705e2a2df8238b0c59c58781f53d` | close flush fail-closed | Python 3.15／Windows 尚待 |
| migration 故障保護 | `7b94ff2e3006920c2320c258cc918447e9658b08`、`1e14256ad7b29439ccb8ab19e41a8605e207d8ba`、`a9d32eec8421e72fb97e5da9ffdef7e5f2f672ed` | migration fail-closed、fault fixtures、測試檔換行修正 | Python 3.15／Windows 未證 |
| 多條件提示修正 | `ff9a815b41321a7a89e65e1915947a5c668ab1a6`、`32f675ebb0e185bbb1ca0f140e1a1e04d5f5a5e3`、`cf26912962ecdb46cde73ba5faaabb75bc4e0ff7` | 多角色／變體提示修正與 V8 回歸 | 非瀏覽器／遊戲內驗收 |
| W0 rank delta audit | `cd1b8a50692a35481e7a0f4373c83fab921d2738`、`07af4816eb058c0eb9b3b7a0a17faa2cc235dd44` | rank delta × variant 相容性與總帳 | 外部遊戲數值仍需核對 |
| W0 Rina／Miyabi／Orphie／Yixuan corrections | `042d29fdf350639b6f871eacd556800a620be792`、`3fde3d44d8ad3fd4bf9ee7070b6fa35b85299169`、`28c8958fa2ae05dcb65196a54245b51bce76a3d9`、`cd3f646e8c8c0ad37672cdd76a77e79a958df8bb` | 各角色 rank delta／fallback 修正與隔離 | 未核定差值不可當作正式實機數值 |
| 命破 fallback 隔離 | `c851c968ff72dc6f3436d1ce4856cf2c476fe189`、`80539d51e4b029ae12edce76c1157e3a497ff76f` | 三名命破角色 S/A/F2P fallback 隔離 | 真斗仍缺專屬 mapping |
| F-229 根因整合 | `3bd3c66c31a11c85e31b64da23a06cfc0ef1cba2`（H） | 16 項驗收矩陣 | 文件完成，不等於 16 項通過 |
| F-230 migration/autosave race | `776f82efeecb9a1cc8dfb1ac2b9d2b956a2b7801`（H） | 搬遷與 native save lock／SHA 競態靜態稽核 | Windows 故障注入未重現 |
| F-231 save failure／flush | `20ee12571f849a9bcb42d404a582174341f7bd50`（H） | 保存失敗可觀測性與 close flush 稽核 | 新 flush Boolean 語意缺口仍待 |
| F-232 native load error | `0aba2599823c0511784a10157afc644bb775698f`（H） | not-found 與 read error 混淆 | Windows I/O fault test 未完成 |
| F-233 teamSlots numeric schema | `f80bfdd3ca86356f57aaabd8be684ff07e37b40b`（H） | pct/m/w 型別與範圍污染風險 | 跨入口 parity 待驗 |
| F-234 import/share contract | `d2fe2144b027f7e0e7d497f0ebdf98a9c0d4bb29`（H） | Share snapshot、Box JSON、完整存檔範圍差異 | round-trip 待驗 |
| WP-15／WP-27 current-source correction | `cb05e356789cf135876c0fa43068b32ac5f41bea` | 本總表之前最新稽核：baseline probe rerun、WP-27 現況更正 | 文件提交；產品未修改 |

### 6.2 W0／評分線歷史注意事項

- W0 rank-specific 設定數量曾在不同快照出現 56、58、60、66 組等數字；不可拼成同一時間點。
- Master Register 某快照記錄 180 個角色×tier 組合：66 rank-specific、114 fallback，其中 90 Agent-level fallback、24 no-delta fallback。此為該快照數，不是已完成比例。
- 目前命破 audit 記錄五名角色：儀玄、伊德海莉、般岳、星徽·比利、真斗。前四名 S/A/F2P 共 12 組 rank-specific 空差值；空差值表示刻意不套未核定數值，不代表差值已完成。真斗沒有完整 S/A/F2P 專屬差值。
- 真斗共用命破工廠暴率文案 +32%、註冊 crIn 42 的來源不一致；Grill O'Wisp 精煉、Molten Edge、雲巋套裝皆有條件，不能把被動視為固定常駐值。
- 真斗 Lv.60 HP 外部來源同頁數值不一致；約 +386／-1,931 HP 只可當初估，不可寫入正式 mapping。
- 14 組強攻 54 詞算術、角色×variant×tier smoke、V8 assertions 等屬不同測試分母，不能合併成一個「全通過」數字。

## 7. 測試證據與未驗收事項

| 測試／證據 | 已知結果 | 可證明什麼 | 不能證明什麼 |
|---|---|---|---|
| WP-15 baseline probe | 13 tests／13 PASS（本輪重新執行，Python 3.13.5） | 合成案例行為符合 probe 預期；揭露簡化 writer gate 寬鬆、NaN parser 差異 | 正式 Builder write_save、Python 3.15、Windows、真實玩家存檔 |
| WP-15 production AST tests | 測試檔存在，Blob `e6a77b...` | 有可擷取正式 Builder method 的測試設計 | 本輪尚未執行，不可宣稱 PASS |
| WP-07 HTML V8 mock-host regression | 歷史多個快照曾 1,232／1,393 assertions PASS | 隔離 V8 mock-host 下的靜態／邏輯斷言 | Chromium、WebView2、File System Access API、Windows |
| W0 regression | 曾有 182 assertions PASS、17 assertions 靜態斷言等不同快照 | 對應快照下 W0 mapping／隔離邏輯 | 原生 Node／遊戲內武器數值／完整角色面板驗收 |
| WP-08 migration rollback test | Python 測試檔存在 | 測試設計與程式碼已提交 | 未執行的 Python／Windows 實機 |
| Chromium／WebView2 | 未有本表可核實的實機證據 | 無 | 真實 localStorage、File System Access、關閉 flush |
| Windows／pywebview | 未有本表可核實的完整實機證據 | 無 | Native save/load、搬遷、close lifecycle、EXE |
| Google Sites | 未發布／未完成 D-026 線上檢驗交接 | Repo 文件與程式存在 | 公開訪客、手機、iframe、正式上線 |
| 遊戲內 | 未完成五名命破及全角色面板／被動實測 | 外部資料初步交叉核對 | 真實面板數值、循環覆蓋率、傷害結果 |

## 8. 歷史快照帳（不可混算）

| 時間／節點 | Branch／Commit | 當時記錄 | 使用限制 |
|---|---|---|---|
| 2026-12-19 初始整批收斂 | `2658fa941b39959bf95764fdae7ff95a521e6b69` | 建立 Master Register；WP-01～11 總控 | 歷史基線，不是最新 |
| 2026-12-19 首批產品存檔保護 | `ba12ba443fc7344f8e2c2abd18d9b40916e2cf43` | HTML／Builder 第一批存檔安全修正 | 需按後續 commit 更新 |
| 2026-12-19 WP-15／WP-27 規格階段 | `7f820a21...`、`32f94718...`（歷史交接提供） | schema 格式、38 fixtures、C0–C4 政策等 | 舊 branch 快照；不能當 continuation HEAD |
| 2026-12-20 W0／公式大量修正 | Master Register 多段追加 | W0 mapping、暴率、ER、54 詞、notes 修正 | 各測試分母與 HTML SHA 分開保存 |
| 2026-12-20 命破續查 | `a8528e326491c10b98388df9aca09a561a0ae445` | 五名命破武器差值與真斗 CR／HP來源疑點 | 靜態／外部來源，不是遊戲內驗收 |
| 2026-12-20 保存 schema parity | `46bf3e5c31fd5cf8492284b88d044f6e6dee33cb` | HTML/Python validator parity、flush Boolean 語意問題 | 文件稽核 |
| 2026-12-20／21 本總表前最新 | `cb05e356789cf135876c0fa43068b32ac5f41bea` | WP-15 probe 13/13 重跑、WP-27 current-source correction | 本輪文件提交；沒有產品改動 |

## 9. 原始對話／使用者核准鏈缺口（C：必須補）

這是本表目前最大的限制，不可隱藏：

1. 缺少完整 ChatGPT／Codex 原始對話匯出，無法逐項定位使用者最初提出 F-169～F-234 的原話與上下文。
2. 缺少每次使用者明確核准／否決方案的原始訊息 ID、時間戳與前後文。
3. 缺少部分早期對話中的圖片、截圖、面板證據及當時指向的檔案版本。
4. 缺少 F-175、F-176、F-221 的獨立原始缺陷標題與最初上下文；目前工作包索引不足以可靠還原，禁止猜測。
5. WP-15 的 schemaVersion、空 Box、未知欄位、未知未來版本、legacy migration 的決策，需區分「我方提案」與「負責人核准」。
6. WP-18 多來源權威來源與 revision 仲裁，矩陣中有策略選項，不代表已正式選定。
7. WP-26 手動面板與 W0 custom 是否跨工作階段保存，必須找回使用者當時要求，不能由實作者代決。
8. D-023／D-024 是提案／規格草案，不能視為已核准正式發布政策。
9. 1-2（Gemini Hydrogen）更新與原交接對象身分關係，依使用者更正記為同一人；需原始交接信／訊息補齊鏈結。
10. 使用者要求「完整歷史決策與缺陷追蹤總表」本身已明確指出：**必須取得原始對話再補完決策來源**。本表不應被誤標為原始對話完整復原版。

原始對話補件後，每筆紀錄至少補欄位：
- 原始對話檔名／Conversation ID／Message ID／時間戳。
- 使用者原文（必要時節錄，不公開私人資料）。
- 助手當時提案。
- 使用者核准／否決／修訂原文。
- 對應 D／F／WP 編號。
- 影響檔案與當時 Blob SHA。
- 實際修改 Commit。
- 測試結果與測試環境。
- 是否有後續推翻／修訂；最新有效決策指向哪一則訊息。

## 10. 目前待辦排序（依風險，不代表新增決策）

1. **先補原始對話**：取得完整匯出，逐筆還原使用者要求與核准鏈；特別補 F-175／176／221。
2. **WP-15**：執行正式 Builder AST tests；補未知 agent／variant parity fixtures；每個拒絕案例驗證原始檔 SHA 不變。
3. **WP-24**：將 flush「本次保存狀態」與「是否安全關閉」分離，驗證 saved／blocked_preserved／partial／failed／timeout。
4. **WP-18**：請負責人依原始對話核定來源優先序與 revision 仲裁，不得自行選方案。
5. **WP-27**：依目前 HTML SHA 重跑 60 Agent／62 Variant／欄位 inventory，補直接 state.values 修改入口與瀏覽器回歸。
6. **WP-01**：完成命破五人武器、真斗 CR42、HP來源衝突與各 tier 差值的遊戲資料核對；未核定數字保持隔離。
7. **WP-02～WP-14**：依 27 工作包逐項補齊函式清單、外部依據、測試 fixtures 與實機證據。
8. **WP-09／WP-10／WP-11**：既有功能、Windows／桌寵、正式發布分別驗收；D-026 要求網站檢驗先交接 1-2。
9. 每次產品修改仍只針對唯一主程式 `shared/app/ZZZ54Score_v70_Source.html`；保留分支、diff、commit、SHA、測試紀錄與回退點。不得覆寫 v70 FIX8，不得未核准部署。

## 11. Repository 文件完整清冊（R）

本輪 Git tree 顯示：
- `docs/testing/`：91 份檔案（含稽核文件、測試工具、執行結果）。
- `docs/planning/`：3 份文件。
- `docs/DECISIONS.md`：1 份決策登錄。
- 合計：95 份本表納入的文件／測試資產。
- 下表 Blob SHA 是本輪工作分支 tree 中的實際 Blob SHA，可用來確認文件版本；它不是 commit SHA。

| Repository 路徑 | Blob SHA |
|---|---|
| `docs/DECISIONS.md` | `0f32a703c98cbb0969e9d0e0db5498f7669a6964` |
| `docs/planning/2026-12-19-v71-correction-work-package-register.md` | `39e4c84794baf634d22419e45220cea39f57bb33` |
| `docs/planning/2026-12-19-v71-multi-source-save-precedence-decision-matrix.md` | `9d8030d24a5f719c776c81701912b615d4ecc601` |
| `docs/planning/2026-12-19-v71-p0-player-data-protection-execution-plan.md` | `512c14ac30b269d8c9a7275bf04455189a0c54eb` |
| `docs/testing/2026-12-18-v71-a-rank-piper-manato-multiplicative-audit.md` | `d88deda2ac4ee492232c3019725e7b30c11acdbf` |
| `docs/testing/2026-12-18-v71-a-rank-support-note-vs-score-audit.md` | `105d39fd1f07f6f0189dbb42a8fa170f4a4fc3c8` |
| `docs/testing/2026-12-18-v71-anomaly-am-warning-and-score-sensitivity-audit.md` | `d3264bb930d93f9ce23494b02e7e61ee34c036d4` |
| `docs/testing/2026-12-18-v71-anomaly-ap-am-threshold-coverage-audit.md` | `5e2813dd77dded652d1c2a990aa14cfc44a5f75c` |
| `docs/testing/2026-12-18-v71-anomaly-proficiency-score-floor-audit.md` | `c570903740200aa7fd8ca1656c81248f64bbbcad` |
| `docs/testing/2026-12-18-v71-astra-lucy-multi-threshold-note-audit.md` | `d20628271d30308fcd5d6a42fc295c9ce694c048` |
| `docs/testing/2026-12-18-v71-astra-m2-attack-cap-audit.md` | `ea3da1b9f455513342352b37b1c2131e7f24b6c6` |
| `docs/testing/2026-12-18-v71-attack-14-config-benchmark-inventory.md` | `8db3d58e610d24bc920811795f8a1aebba7b6600` |
| `docs/testing/2026-12-18-v71-attack-14-config-buff-and-baseline-provenance-audit.md` | `d852152fc3d7f8c0c7822d2b2c8f767ac4e3bf81` |
| `docs/testing/2026-12-18-v71-attack-14-config-crit-er-audit.md` | `d40a154dc256f810ef71ce5cf6820fb99f506707` |
| `docs/testing/2026-12-18-v71-attack-54-roll-correction-and-shared-formula-audit.md` | `4fd260670e56d46f64ec706e89f999f64cca0801` |
| `docs/testing/2026-12-18-v71-attack-54-substat-allocation-arithmetic-audit.md` | `a8acb0c413ea56d2972e6be6dc46d8a2f266bed8` |
| `docs/testing/2026-12-18-v71-attack-54-substat-slot-feasibility-audit.md` | `e0ccb034b2b8163c6aa404a7329a1091692b4f5a` |
| `docs/testing/2026-12-18-v71-attack-agent-energy-cap-368-vs-374-audit.md` | `411440e17064f8ea11fa9b9dc36933bfd1ac0d1e` |
| `docs/testing/2026-12-18-v71-attack-fixed-crit-buff-and-overcap-advice-audit.md` | `6f5c37f3d95647bbfd214d72c7752eb18722889b` |
| `docs/testing/2026-12-18-v71-attack-shared-crit-er-boundary-audit.md` | `226025e5d220a726c3c0251c8b3649a175b60d8b` |
| `docs/testing/2026-12-18-v71-audit-progress-correction-and-coverage-inventory.md` | `f2b18d9d2233b4900e2df938447e941a83ddddec` |
| `docs/testing/2026-12-18-v71-crit-benchmark-and-combat-cap-correction-audit.md` | `dc29df71fe0fa6a41867008cc0d1a9d8b6b20c3c` |
| `docs/testing/2026-12-18-v71-crit-cap-score-model-boundary-audit.md` | `5cf783b708bd55edf79eeb7f383b1cd9b7bd9f78` |
| `docs/testing/2026-12-18-v71-crit-overcap-penalty-and-noncrit-risk.md` | `01c13f6539f153fadd039bc6e34a1def26ef977b` |
| `docs/testing/2026-12-18-v71-crit-stability-2-to-10-percent-risk.md` | `678422f052489a0a3a17c5ddf88f04753510b608` |
| `docs/testing/2026-12-18-v71-cross-character-fixed-guidance-and-cycle-audit.md` | `b0f294d732801e7178bb95a9ca747f135b7c73f5` |
| `docs/testing/2026-12-18-v71-cross-role-crit-cap-and-sharp-crit-formula-audit.md` | `08ace789c8fe29510520099a74140aae32fd6f0c` |
| `docs/testing/2026-12-18-v71-cross-role-scoring-and-guidance-consistency-audit.md` | `7416f15ec2519927ebe4b57baa384aef7558f669` |
| `docs/testing/2026-12-18-v71-kafka-anomaly-energy-note-audit.md` | `e768a55884416abc903eeec5e6027085881c31ce` |
| `docs/testing/2026-12-18-v71-mindscape-stage-message-gating-audit.md` | `d4ed9a8f3cde5380060d28b3fdca0f19812c72e5` |
| `docs/testing/2026-12-18-v71-miyabi-yixuan-crit-cap-and-note-audit.md` | `5db195a705bd9528dd9033acfe0d698cf3e10469` |
| `docs/testing/2026-12-18-v71-nicole-energy-threshold-note-audit.md` | `02d501c3c1410560d0e0b388e0235fec4d4b4240` |
| `docs/testing/2026-12-18-v71-overcap-curves-and-remiel-penalty-sweep.md` | `5eb393f95b954984d34a2bc80df1e8c97bdc12a7` |
| `docs/testing/2026-12-18-v71-remiel-attack-benchmark-vs-core-cap-audit.md` | `e18c5db470a98dbaa9adca14b141046d8e01fb92` |
| `docs/testing/2026-12-18-v71-robin-lucy-multi-threshold-note-audit.md` | `884dcf42c0b409b86442d5252cb55691f1ac1ebe` |
| `docs/testing/2026-12-18-v71-roxy-crit-cap-boundary-audit.md` | `589c7cdc650356c2935c6432d8ca82e0c92a17bd` |
| `docs/testing/2026-12-18-v71-roxy-king4-static-note-audit.md` | `a6c024081e91393e2b5233383d1ba35545b48649` |
| `docs/testing/2026-12-18-v71-roxy-nangongyu-threshold-note-audit.md` | `e603389ef57fda98ae2561118ef49af0b5a94853` |
| `docs/testing/2026-12-18-v71-rupture-crit-tolerance-boundary-audit.md` | `ad46580b457f443978eda631882b4baa8fe859f5` |
| `docs/testing/2026-12-18-v71-save-import-export-cross-path-audit.md` | `6d0d7b4038636f5926cae73ac33aeceb3bd5734d` |
| `docs/testing/2026-12-18-v71-support-breaker-guidance-branch-audit.md` | `5985064317e3b4ae9a855789e8058ab83f67e876` |
| `docs/testing/2026-12-18-v71-support-buff-cap-vs-panel-score-cap-audit.md` | `c4cf3f6ac27d9430ea6d1232422ac00b84473f0c` |
| `docs/testing/2026-12-18-v71-support-defense-energy-baseline-crosscheck.md` | `b8300352b21b24ee9f477adb999199342ab042e4` |
| `docs/testing/2026-12-18-v71-support-defense-er-target-vs-score-audit.md` | `54d05b22e2493a4e9e8ce82fad3dd5ae19d70048` |
| `docs/testing/2026-12-18-v71-support-defense-hidden-energy-score-audit.md` | `a672cf14d8707dcb1d543b6ff094be5f309a0375` |
| `docs/testing/2026-12-18-v71-variant-guidance-and-overcap-threshold-audit.md` | `cfda2bd716003732fd0c6d543c756436ecea1d9e` |
| `docs/testing/2026-12-18-v71-velina-chinatsu-variant-threshold-audit.md` | `4c443bc68dd68f79b629227ca19e245eee6b20dc` |
| `docs/testing/2026-12-18-v71-w0-batch-audit-supplement.md` | `0853596ba8c7daae2bed7a7975d9a20613896d5f` |
| `docs/testing/2026-12-18-v71-w0-custom-preset-delta-baseline-audit.md` | `ce26a48097a2ee51258553c8276207dfb999b8dd` |
| `docs/testing/2026-12-18-v71-w0-custom-state-cross-agent-leak-audit.md` | `572bd607da46e899510a12dedbb63cf9ee985777` |
| `docs/testing/2026-12-18-v71-w0-custom-state-flow-audit.md` | `e8c48cfd0bbc56357fbf8c375d409890c5e9d9bb` |
| `docs/testing/2026-12-18-v71-w0-impact-delta-correction-audit.md` | `e3b7f7276c92ce243fd8c20268d55ca8c30bfa04` |
| `docs/testing/2026-12-18-v71-w0-refinement-persistence-regression-audit.md` | `8cd20b06781462b23feca6a2a0494bdbd47b90f4` |
| `docs/testing/2026-12-18-v71-w0-score-benchmark-display-audit.md` | `4e232c50ef9e6924eed3f273907800817487183f` |
| `docs/testing/2026-12-18-v71-w0-score-threshold-inventory-audit.md` | `9adaa5bb8e3aa3aed072319f3b3a2b867912d238` |
| `docs/testing/2026-12-18-v71-w0-team-buff-and-impact-threshold-audit.md` | `4b8f28a9df15914a8fb1338e7804a1444ea3ead7` |
| `docs/testing/2026-12-18-v71-w0-zero-delta-preset-scope-audit.md` | `d5116a73c58eb22fa63d2143c06c1cb743f98e0a` |
| `docs/testing/2026-12-18-v71-weighted-score-coverage-supplement.md` | `7f933a2d8f7f62064b705aea8cb7e4e28400809b` |
| `docs/testing/2026-12-18-v71-weighted-score-endpoint-and-overcap-audit.md` | `4be36d933e400958af4fb117eaf82e690b77cb10` |
| `docs/testing/2026-12-19-v71-agent-variant-manual-input-overwrite-audit.md` | `8f41db8854c854280e6b814851226dc3a04f1630` |
| `docs/testing/2026-12-19-v71-batch-closure-master-register.md` | `be4203b5593788f52e2807e9789ed87677cca1f7` |
| `docs/testing/2026-12-19-v71-desktop-save-version-and-schema-compatibility-audit.md` | `cfe743ba1822c51ed4a6d7bc4f9a0a2c383901de` |
| `docs/testing/2026-12-19-v71-json-import-and-native-hydrate-schema-audit.md` | `a2c373f3dd7873a6a6d18c68b0b461ecc320e2ef` |
| `docs/testing/2026-12-19-v71-legacy-save-migration-recovery-audit.md` | `b0b8b2ac3766b8b71dd4f51caa2959b5720890d2` |
| `docs/testing/2026-12-19-v71-linked-json-bind-overwrite-and-write-race-audit.md` | `5a6f9809988812720eeb8e4815db64f8849eb6a7` |
| `docs/testing/2026-12-19-v71-localstorage-corruption-and-native-hydrate-writeback-audit.md` | `e0b28a4a4ed88aecce3aa13cf924e0f3733dc84e` |
| `docs/testing/2026-12-19-v71-manual-input-overwrite-callsite-inventory.md` | `bcce5918dc18c79413f497dfab9c12f8f80284c7` |
| `docs/testing/2026-12-19-v71-multi-source-save-precedence-and-partial-hydrate-matrix.md` | `3b5d5f5ab9738287b5894c8bf3e25bd4d9e77521` |
| `docs/testing/2026-12-19-v71-native-load-error-empty-save-overwrite-audit.md` | `5f820805f26db7b25f7e49695420f4a18cd463c8` |
| `docs/testing/2026-12-19-v71-player-data-persistence-root-cause-and-acceptance-matrix.md` | `e642c5bf28087c3a50d82fd645ef59786f932f92` |
| `docs/testing/2026-12-19-v71-player-data-persistence-roundtrip-matrix.md` | `f585e6417025e7e02069d36c217e8e22dbfa9033` |
| `docs/testing/2026-12-19-v71-portable-migration-and-native-save-concurrency-audit.md` | `2cf9f3cb519a023b351c4fbd76822bc99c4dbb26` |
| `docs/testing/2026-12-19-v71-save-failure-observability-and-close-flush-audit.md` | `97f2e1c4c699919f2c002ee4f375d3d78f2d6246` |
| `docs/testing/2026-12-19-v71-share-snapshot-team-slots-restore-contract-audit.md` | `cd3a4bc01a79720dfdc07f5a99367fc5ff83bcb0` |
| `docs/testing/2026-12-19-v71-team-slot-autosave-and-state-validation-audit.md` | `88d4b7d3e6ecb10ef24ddc51a3c96bed59ac8c18` |
| `docs/testing/2026-12-19-v71-team-slots-numeric-schema-and-score-contamination-audit.md` | `5166201945d23e8bf149f1629c90d6091ab60a9f` |
| `docs/testing/2026-12-19-v71-wp07-html-save-guard-static-tests.mjs` | `e7e412337e61a0cc47bf8ecd682ff7c18a628874` |
| `docs/testing/2026-12-19-v71-wp07-save-protection-second-pass-result.md` | `27794b59f25a9273ba8d4f064e981484a47f0484` |
| `docs/testing/2026-12-19-v71-wp07-wp08-save-guard-first-implementation.md` | `e81b1828021d1acf9c7d1ed8db4dc024c3db7d6e` |
| `docs/testing/2026-12-19-v71-wp08-migration-rollback-implementation.md` | `897f9dc378b292f818b2bcd388632e0f9c254baa` |
| `docs/testing/2026-12-19-v71-wp08-migration-rollback-tests.py` | `9727c1be102f01573b1975bbcfb29be0e14a872b` |
| `docs/testing/2026-12-19-v71-wp15-baseline-probe-execution-result.md` | `6051f2b797a2653bb9cbb9e40fcd08ac318ae0c6` |
| `docs/testing/2026-12-19-v71-wp15-baseline-probe.py` | `f5469741a017bb43134abbd3554c9b1e05944185` |
| `docs/testing/2026-12-19-v71-wp15-production-save-guard-tests.py` | `e6a77b256e92927b3b41673de47a89c3667d6a7b` |
| `docs/testing/2026-12-19-v71-wp15-save-format-and-validator-contract-audit.md` | `e2e7ceef145c61acaeaed63dd92e000a3d149f6f` |
| `docs/testing/2026-12-19-v71-wp15-synthetic-fixture-test-design.md` | `8a50ac1a4535b4f720740fd77ca47ed8ae2d62be` |
| `docs/testing/2026-12-19-v71-wp27-agent-variant-runtime-field-schema-inventory.md` | `a5503a21b0a2b0ab5e93ec735c97165e74fd7cb3` |
| `docs/testing/2026-12-19-v71-wp27-field-definition-static-inventory.md` | `1393252bceafd9d1ee2b8343922487a9844cfc32` |
| `docs/testing/2026-12-19-v71-wp27-manual-input-compatibility-policy.md` | `b6cb906d51d30cf786d96436913ddc5258c2afec` |
| `docs/testing/2026-12-19-v71-wp27-w0-manual-input-reset-static-audit.md` | `3947a16022bf74c1358bbbfa5203d1e9e7404a83` |
| `docs/testing/2026-12-20-v71-attack-orphie-cissia-energy-mechanic-correction.md` | `374860b4cc7974aca066deb33fb8a5c464f5d7b2` |
| `docs/testing/2026-12-20-v71-w0-actual-equivalent-regression.mjs` | `c4ae12a5d275e0f6c88195fc9582a07873c41f7e` |
| `docs/testing/2026-12-21-v71-w0-rupture-delta-audit.md` | `983ed213ced2dc8aa47b5beec3fe537fa1fbfeff` |
| `docs/testing/2026-12-21-v71-wp15-baseline-rerun-and-wp27-current-source-correction.md` | `eb2c9fc00c5eb1dc8a4fd6b24839c53844169231` |
| `docs/testing/2026-12-21-v71-wp15-schema-parity-and-flush-state-audit.md` | `3f4c70808b1053e9158f55afcf9e701f5cdc8436` |

## 12. 本表版本與維護規則

- 本版：v1.0 Repository 重建版，Commit 後以新 Blob SHA 為準。
- 本版已核對 branch HEAD、main HEAD、compare 結果、主程式／Builder SHA、DECISIONS、Master Register、27 工作包 register、P0 plan、multi-source matrix、WP-15 parity audit、W0 rupture audit、95 份文件 tree 清冊。
- 本版尚未完成原始對話逐筆核對，因此不能標示「歷史完整結案」。
- 後續只追加可追溯來源；不得覆寫歷史快照來掩蓋數字變動。
- 若新對話推翻舊決策，保留舊決策及其時間範圍，新增 superseded／replaced 關係，不刪除歷史。
- 每個工作包的狀態只可使用：未開始／靜態確認／規格完成／程式已修改／隔離測試通過／實機測試通過／負責人核准／已發布。不可用模糊的「完成」涵蓋多種層級。


## 13. CB-01 JSON import production callback VM evidence supplement（2026-12-23；R）

> 本節為追加證據，不回寫或覆蓋第 1～12 節的歷史快照。測試通過代表測試程序成功執行並符合其斷言；其中的 expected failure observations 仍是現行產品缺陷證據，不代表缺陷已修復。

### 13.1 可追溯來源

- 正式測試檔：`docs/testing/2026-12-23-v71-CB01-production-callback-vm.test.mjs`，Blob SHA `1ff21aebfc48d380f122a2636edd11115f75325f`。
- 測試結果補記：`mailbox/02-GPT-6/2026-12-23_GPT-6_7-9_CB01-CI-結果補記.md`，Blob SHA `0df9d7e4d28f9f107492a3423c1e5a20d505f90f`。
- Workflow：`.github/workflows/v71-aud01-aud02-audit.yml`，目前回讀 Blob SHA `ac430049f6e586691d0701cf03d36fbd333b2b90`。
- CI commit：`f68b38f3d3d6015c450190ed6d878c7442ea17e5`。
- GitHub Actions Run #85：`51111915023`；Job `157834215384`；結論 `success`。
- Run URL：https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51111915023
- Artifact ID：`17570490220`；SHA-256 `121bd9bd2a348a67999a18e812c6aa4fdc7888554c40d5d4e9e9b7ed5bb46747`；Artifact 尚未過期，GitHub 回傳 digest 與補記相符。
- 執行環境：GitHub-hosted Ubuntu、Node v22.24.0、Python 3.12.16。
- 被測產品來源：唯一產品主程式 `shared/app/ZZZ54Score_v70_Source.html`，Blob SHA `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。

### 13.2 測試涵蓋與判定

- CB-01 Harness 從完整 checkout 讀取上述產品 HTML，擷取 `btn-io-confirm` 原始 JSON import callback，於 Node VM 中使用 synthetic DOM／storage／Native／Linked dependencies 執行。
- 8 個 top-level cases、13 tests PASS、0 FAIL；P07 對 Browser Box／notes／portraits／prefs／lang 五個目的地分別注入寫入失敗。
- 觀察涵蓋正常匯入、Browser Box QuotaExceededError、pending sync、invalid JSON、render failure rollback，以及多個 Browser storage key 寫入故障。
- 測試觀察到：Browser destination write failure 時，現行 callback 仍可能繼續 Native sync，並關閉匯入視窗／顯示匯入成功。這是缺陷仍存在的證據，不是修復結果。
- 同一 workflow 內其他測試有刻意記錄的 expected failure observations；workflow success 僅代表各測試程序與最後 exit-code gate 成功，不能宣稱 AUD-01／AUD-02、Empty Box、Native hydrate、Linked bind 或 save/flush 缺陷已全部修復。

### 13.3 對缺陷總表的增補判定

- **F-223／WP-16：** 增加「完整產品 JSON import callback 已於 Node VM 隔離環境重現 Browser destination write failure 後仍回報匯入成功」的證據。狀態仍為程式缺陷未修復；不能因 13/13 PASS 改標為已修復。
- **WP-15：** CB-01 不是完整 schema parity 驗收，不改變 WP-15 未結案及負責人核定事項。
- **F-231／WP-24：** 本次 CB-01 只觀察匯入 callback 對 Native sync 的後續排程，不代表 close flush、目的地結果契約或正常關閉屏障已通過。
- **政策限制：** WP-15／WP-16／WP-18／WP-24 相關未核定政策維持原狀；本次測試不得推導未知欄位拒絕／保留策略、空 Box 清空確認、來源權威、partial failure rollback 或 close gate。
- **驗收界線：** Node VM synthetic dependencies 已測；真實 Chromium localStorage quota／SecurityError、Native pywebview、File System Access API、Windows／WebView2 與實體磁碟仍未驗證。
- **產品保護：** 本次證據補記沒有修改產品 HTML、Builder、BAT、EXE、正式存檔格式或玩家資料；沒有 merge、deploy、publish、改 main 或 Google Sites。

### 13.4 後續工作

1. 將 CB-01 的 Browser destination failure 結果與 UI 成功提示分離追蹤；不可只把測試標成 PASS 就關閉 F-223。
2. 待負責人核定 WP-15／WP-16／WP-18／WP-24 政策後，才提出產品 callback 修正；核定前只允許不改變正式保存政策的稽核與隔離測試。
3. 真實瀏覽器故障注入仍須獨立執行，不能由 Node VM 或 GitHub-hosted CI 代替。


## 14. CB-01 import save-chain and toast visibility follow-up（2026-12-23）

> 本節追加實際產品函式的靜態追查，不覆寫第 1～13 節。它不構成產品修改或政策核准。

### 14.1 證據來源

- 唯一產品 HTML：`shared/app/ZZZ54Score_v70_Source.html`，Blob SHA `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。
- JSON import callback marker：`btn-io-confirm` click callback。
- CB-01 production callback VM harness：`docs/testing/2026-12-23-v71-CB01-production-callback-vm.test.mjs`，Blob SHA `1ff21aebfc48d380f122a2636edd11115f75325f`。
- CB-01 static probe：`docs/testing/2026-12-23-v71-CB01-import-handler-static-probe.mjs`，Blob SHA `f30f500fb7235e9dc625d3d5f5a026643ce1ad21`。
- 本輪追查報告：`docs/testing/2026-12-23-v71-CB01-import-save-chain-and-toast-follow-up.md`，Commit `c8568afa6ac5007a55ede8cd809081b6b7a376eb`。
- P0 執行計畫 Blob SHA `512c14ac30b269d8c9a7275bf04455189a0c54eb`。
- 負責人核定請求 Blob SHA `00b7a83754b64e944ae7248a6b89a57cc5ea1975`。
- WP-18／WP-24 結果契約提案 Blob SHA `c2da4eb0969d55d927ef17eea8e0ae138fd86229`。

### 14.2 新增靜態確認

1. Import callback 對 Browser Box／notes／portraits／prefs／lang 的 setItem 失敗只呼叫 `warnStorageWriteFailure()`，沒有逐目的地結果物件或本次操作失敗旗標。
2. Browser write failure 不會設定 read-blocked flags，因此後續 `syncDesktopDiskSave()` guard 不會只因本次 quota／SecurityError 而停止 Native／Linked 排程。
3. `warnStorageWriteFailure()` 只顯示 Browser storage warning，不回傳失敗結果，也不停止後續目的地。
4. `showShareToast()` 使用單一 `#share-toast`，每次直接覆寫 `textContent`；import callback 先顯示 Browser write warning，最後再顯示 import success，後者會覆蓋前者。此為實際程式呼叫順序的靜態確認，未經真人視覺／瀏覽器實機測試。
5. 真實 `syncDesktopDiskSave()` 不回傳 Promise／結果。Native write 只在 pywebview API 存在時串入 chain；Linked write 延後 250ms timer，之後才執行 createWritable／write／close。兩條 chain 的 catch 會顯示 warning 並吞掉錯誤，不將結果回傳給 import callback。
6. Import callback 不呼叫 `flushPendingSaves()`，不等待 Native chain 或 Linked debounce；先關閉 modal，再顯示匯入成功。
7. 現有 CB-01 VM harness 擷取真實 import callback，但把 `syncDesktopDiskSave` 和 `showShareToast` 換成 synthetic stub。P03 的 pending Promise 是 stub 回傳，不是真實 `syncDesktopDiskSave()` 的回傳（該函式沒有 return Promise）；events array 也不模擬單一 toast DOM 覆寫。故既有 P03 不可解讀為真實 Native／Linked pending integration test。
8. 13/13 PASS 仍是預期斷言通過，當中包含已知缺陷行為；不是產品修復通過。

### 14.3 缺陷與工作包狀態

- **F-223／WP-16：** 維持未修復。新增證據為 Browser write warning 被後續 import success toast 覆寫，且 import operation 沒有接收逐目的地寫入結果。
- **WP-18：** Browser／Native／Linked 的部分失敗處理、來源權威與衝突政策仍待負責人核定；本次未決定 rollback／continue／retry。
- **WP-24：** import callback 未等待 Native／Linked 結果，也未使用 flush；不推定正常關閉政策。
- **WP-15／P0 §9.6：** schemaVersion、未知角色 ID／欄位處理仍待核定。
- **WP-16 Empty Box：** 合法空 Box 是否可清空非空 Box、需何種確認仍待核定。
- Owner decision request 的 D15／D16／D18／WP-24 項目仍是待核定；DECISIONS 未找到相應核准紀錄。GO、沉默或 CI 綠燈不構成核准。

### 14.4 後續稽核方向

- 使用 DOM-faithful synthetic fixture 分別執行實際 warning／toast 函式，驗證單一 toast 覆寫。
- 將真實 `syncDesktopDiskSave()`、`queueLinkedFileWrite()`、`flushPendingSaves()` 獨立擷取至隔離 VM；清楚區分實際擷取函式與 synthetic dependencies。
- 測試 Native API absent／resolve／reject／pending，Linked handle absent／delayed close／write reject／abort reject；不得再以 stub pending Promise 宣稱真實保存鏈已驗收。
- 在負責人核定前，不修改產品 HTML、Builder、存檔 schema、玩家資料、來源權威、partial-failure rollback 或 close gate。
- 真實 Chromium／Windows／WebView2／File System Access API／實體磁碟仍未驗證；Google Sites 線上檢驗依 D-026 先交接 1-2 並通知負責人。


## 15. 新增代辦｜全角色 1–6 號位主詞條顯示與來源核對（2026-12-24）

### 15.1 既有問題查證結論

- 分類：**既有稽核已揭露的資料缺口／待辦，尚非已證實的顯示 Bug。**
- F-209（2026-12-18）已明確指出，角色 `sub` 欄只描述副詞條分配，沒有提供由 54 個副詞條推導完整面板的逐項證據。
- F-210（2026-12-18）提供六槽副詞條配置與一組主詞條示範，並明確限制：示範的 slot 4／slot 6 主詞條不是所有角色實際採用或最佳選擇的證明。
- WP-04／WP-14 已涵蓋有效面板、benchmark、固定增益及來源驗證，但原工作包驗收條件沒有獨立要求逐角色保存並核對 1–6 號位主詞條顯示。
- 因此目前可確認的是「產品資料／稽核證據未完整記錄主詞條來源」；尚未逐角色比對實際 UI 與正確配置前，不得宣稱產品已顯示錯誤，也不得把本項計為已確認程式 Bug。

### 15.2 新增代辦內容

將所有角色納入主詞條盤點，逐角色建立 1–6 號位矩陣，至少記錄：

1. 角色 ID／顯示名稱、職業、角色版本或形態。
2. 1、2、3、4、5、6 號位各自的主詞條屬性。
3. 主詞條稀有度、強化等級，以及該等級對應的實際數值。
4. 遊戲內合法主詞條池與槽位限制；確認主詞條與同件副詞條互斥。
5. 產品目前顯示值、產品 benchmark／計分採用值，以及兩者是否一致。
6. 來源連結、版本／查核日期、證據摘錄及核對狀態。
7. 與角色基礎面板、音擎基礎值／副屬性、套裝、技能／核心技、影畫、隊伍增益及副詞條的面板重建關係。

### 15.3 驗收要求

- 4 號位與 6 號位分開建欄，不得共用欄位或把百分比數值互相套用。
- 不以 benchmark 面板反推主詞條；必須先取得可追溯的主詞條來源，再獨立計算面板。
- 每名角色均須有 1–6 號位資料；未採用／不適用／未知須明確標示，不得留白後當成已核對。
- 對照產品 UI 實際顯示、角色設定資料及計分基準；差異需列出角色、槽位、現值、應有值、來源與影響。
- 分別驗證「顯示正確」「數值正確」「面板推導正確」「評分基準正確」，不可用其中一項通過替代其他項目。
- 先完成唯讀盤點與報告；若發現產品顯示／計算錯誤，再列明影響範圍與可回退修正方案，未獲授權不得直接修改產品主程式。

### 15.4 狀態與界線

- 狀態：**新增代辦，未開始全角色逐項驗收。**
- 本次查證未修改產品 HTML、v70 FIX8、Builder、BAT、EXE、玩家資料、main 或 Google Sites。
- 不新增正式 WP／F 編號；先作為 WP-04／WP-14 面板來源工作下的明確待辦追蹤，避免重複計數。
