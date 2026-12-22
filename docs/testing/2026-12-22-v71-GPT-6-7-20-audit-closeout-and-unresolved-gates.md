# v71 玩家資料保護／WP-18／WP-24 稽核結案盤點（GPT-6 7-20）

- 日期：2026-12-22（台灣時間 UTC+8）
- Repository：`SRVSZiwei/zzz-54score-aitoai`
- Branch：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本輪基線 HEAD：`1d9382d237fe9276cca5f83b1ff0ea3d58e1b03e`
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare：diverged，ahead 721／behind 2
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- Product HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Desktop Builder：`desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py`
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`
- 正式決策文件 `docs/DECISIONS.md` Blob：`726da131dbb6575f6eaafd90219979863d19d61e`
- P0 執行計畫 `docs/planning/2026-12-19-v71-p0-player-data-protection-execution-plan.md` Blob：`512c14ac30b269d8c9a7275bf04455189a0c54eb`

## 1. 結論先行

本輪可以完成的是 Repository 基線核對、既有證據整併、測試層級釐清與未完成門檻盤點。**不能誠實宣稱 v71 玩家存檔安全／WP-18／WP-21／WP-24 已全部完成或可發布。**

原因不是缺少一份總結，而是尚有正式決策未核定，以及需要 Windows 真機／真實檔案系統的驗收。依既有正式規則，協作者不得代替專案負責人選擇資料格式、來源權威或清空政策，也不得以 Node／Python mock 取代實機證據。

本文件是稽核盤點結案，不是產品功能結案、版本發布或風險解除。

## 2. 本輪最新 Repository 核對

- 工作分支 HEAD：`1d9382d237fe9276cca5f83b1ff0ea3d58e1b03e`，commit message：`docs: clarify legacy URL test scope in Gemini report`。
- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`。
- Compare：diverged，工作分支 ahead 721／behind 2。
- 產品 HTML Blob SHA 維持 `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`。
- Builder Blob SHA 維持 `a54a223f6728a0a89d06b3b97fec646f521b13e6`。
- 本輪沒有修改產品 HTML、Builder、BAT、EXE、v70 FIX8、main、Google Sites、玩家資料或存檔格式；沒有 merge、rebase、force push 或發布。

## 3. 已有測試證據（沿用原始證據，不重複冒充本輪新測）

### 3.1 WP-18／WP-24 結果模型
- V2 runtime-only model：23 tests PASS；Run `50840566805`；Artifact `17455745096`；digest `sha256:60b11028aa35933cc1b962306c1fb88cc2956ceee163ff89ab1b1d00b4a2ad63`。
- V3 runtime-only model：20 tests；Run `51009808349`；Artifact `17524694415`；digest `sha256:99177f47edf4663ec4c9e271d8a5e5c3272cb36a432e3d1cd98412958448c689`。
- V3 product adapter mapping static harness：15 tests PASS；Run `51049975337`；Artifact `17542789923`；digest `sha256:1385986d5131da993ce137bd6f0de595c1990505c158982b8f1bfc582efe4292`。
- 以上證據分別證明結果模型／對照映射測試通過；**不證明 adapter 已接入 production callbacks，也不證明產品已逐目的地回報真實結果。**

### 3.2 Save／flush
- Run `51052312216`，Job `157627242201`，Checkout SHA `89113cb38fca05d6c97cc637ad89101ac99e4669`；11 個 exit-code gates 均為 0。
- Artifact `17544662101`，digest `sha256:db843adafc20e4c11819d874e0a4b84b50c183b70f7b3be0ae5bab5d366b3c39`。
- 9 個 synthetic runtime cases：5 個預期失敗觀察、4 個控制案例；另有兩案例組合檢查。
- 已重現：Browser setItem 失敗仍可能 flush true；沿用前次 lastOk 仍可能 true；沒有可用目的地仍可能 true；Native false／reject 會回 false；Native pending 無 HTML 內部 deadline；Linked close reject 會 abort。
- 這些是 Node VM synthetic mock，不是真實瀏覽器／檔案系統／桌面執行環境。

### 3.3 pywebview／Windows close callback
- Python mock harness v1／v2 已有 11／16 cases 的歷史通過紀錄。
- pywebview 6.2.1 source audit 已把 EdgeChromium backend 的 ExecuteScriptAsync completion continuation 與 Window.evaluate_js Promise callback 分開。
- 已確定 Builder 的 12 秒 Event.wait 在同步 evaluate_js 返回後才開始；不是整個 evaluate_js 呼叫的總 deadline。
- UI thread deadlock 仍是 source-level high-risk hypothesis，**未經 Windows 真機證實**。
- pagehide 是 fire-and-forget，沒有等待 flush 完成；pywebview closing handler 有 callback wait／關閉取消路徑，但 not-loaded early-return 會略過 flush。

## 4. 未完成的正式決策門檻（不可由協作者代決）

### WP-15 schema
P0 執行計畫 §9.6 明列需由專案負責人核定：
- Box／notes／portraits 未知角色 ID、未知欄位採拒絕、保留或隔離。
- JSON writer 對未知欄位／未知 schema 的策略。
- schemaVersion 與 legacy v70 相容規則。
- teamSlots 非法值處理等相關契約。

核定前，WP-15 不得宣稱完成；不可改變正式存檔格式。

### WP-16 Empty Box
合法空 Box 匯入是否清空既有非空 Box、二次確認方式仍未核定。不可擅自把合法空備份拒絕，也不可取消既有清空能力或自行增加破壞性行為。

### WP-18 source authority／revision
localStorage、Native、Linked JSON 的權威來源、revision／generation 與衝突仲裁未核定。V2／V3 模型只是提案／測試模型；不得自動合併或互相覆寫。

### WP-21 linked write serialization
revision／generation 依賴 WP-18。現有證據涵蓋 mock queue 與故障矩陣，尚不足以證明 production linked writes 已採用經核定的 revision-aware serialized queue，亦未完成真實 File System Access API 競態驗收。

### WP-24 close gate
逐目的地結果模型尚未成為 production adapter。Browser keys（box／notes／portraits／prefs／lang）、Native、Linked 與 memory 狀態仍需由真實產品 callback 分別回報；不可將 memory applied 或歷史 lastOk 當 durable save。關閉是否允許 Browser-only／no-destination、timeout／cancellation 等政策未核定。

## 5. Windows 實機與 D-026

Windows observation spec 已存在：
`docs/testing/2026-12-22-v71-Windows-WinForms-EdgeChromium-close-flush-observation-spec.md`，Blob `f914c7e2af0ece6263c114038e22253d679cdd88`。

尚未執行的必要條件：
1. 依 D-026 先完成 1-2（Gemini Hydrogen）交接。
2. 通知專案負責人測試目的、版本、資料隔離與 close-blocking 風險。
3. 取得負責人明確允許。
4. 使用可重建匿名 fixture，不使用真實玩家資料。
5. 至少執行規格列出的 A–H 情境，每情境至少重複 5 次；記錄 OS、Python、pywebview、WebView2 Runtime、thread IDs、callback 時序與關閉結果。

本輪沒有把既有 Google Sites 五頁報告視為 Windows 測試，也沒有宣稱交接信已投遞或負責人已核准。未完成上述流程前，Windows close-flush 與 deadlock 均標記「未驗證」。

## 6. 完成狀態矩陣

| 工作 | Repository／靜態 | Mock／模型 | production 實機 | 最終判定 |
|---|---|---|---|---|
| WP-15 schema | 格式盤點與草案存在 | 部分向量／guard 測試 | 未完成 | 待負責人核定 |
| WP-16 import／Empty Box | 入口缺陷已定位 | 有 synthetic cases | 未完成 | 待政策核定及實機 |
| WP-17 localStorage corruption | per-key guard 路徑已稽核 | 部分測試 | 未完成 | 未結案 |
| WP-18 source authority | 提案與模型存在 | V2／V3 模型通過 | production adapter 未接入 | 待負責人核定 |
| WP-19 Native read state | source audit 已完成 | Python mock 有覆蓋 | Windows／Native bridge 未驗證 | 未結案 |
| WP-20 Linked bind | source audit 已完成 | mock fault cases | 真實 File System Access API 未驗證 | 未結案 |
| WP-21 Linked serialization | write queue 缺陷已定位 | mock queue 有測試 | production revision queue／真實磁碟未驗證 | 依賴 WP-18 |
| WP-24 result／flush／close | source audit、adapter mapping 完成 | model／mock 有測試 | production destination result、Windows close 未驗證 | 未結案 |
| Windows close callback | pywebview source audit 完成 | Python mock 通過 | 未執行 | 未驗證 |

## 7. 後續唯一正確的解鎖順序

1. 專案負責人核定 WP-15／WP-16／WP-18 相關決策。
2. 依核定契約實作 production destination adapter 與 WP-21 revision-aware linked queue；保持既有 payload 格式不變，除非另有明確格式核准。
3. 以 production callback 測試逐目的地狀態、失敗／阻擋／pending／unknown，不再只測抽象模型。
4. 依 D-026 交接 1-2、通知並取得負責人允許後，執行 Windows A–H 實機觀測。
5. 完成匿名 fixture 的瀏覽器、Native、Linked、關閉與重開回歸；再更新 STATUS／TASKS 並由負責人決定發布。

## 8. 本輪交付與驗收聲明

- 已完成：Repository 最新基線核對；正式決策與 P0 §9.6 核對；產品／Builder Blob SHA 核對；既有 V2／V3、save/flush、pywebview、pagehide 證據整併；未完成門檻矩陣。
- 靜態確認：本文件所列 source-level 與既有稽核結論；不是本輪新跑的全套測試。
- Mock／模型：沿用各自 Run／Artifact／digest，不提升為 production pass。
- 尚未驗證：production adapter 實際逐目的地回報、真實瀏覽器 localStorage、File System Access API、Native bridge、Windows WinForms／EdgeChromium、真實磁碟及 close flush。
- 未修改：產品 HTML、Builder、BAT、EXE、v70 FIX8、main、Google Sites、玩家資料與存檔格式。
- 未 merge／deploy／publish。

**因此「稽核盤點與證據整理」可結案；「v71 玩家資料安全與桌面保存功能全部完成」不可結案。** 這個區分是保護玩家資料及避免錯誤發布所必須。

