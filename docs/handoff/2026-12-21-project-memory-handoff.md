# ZZZ 54 Score｜總專案對話與實作接軌備份

- 備份日期：2026-12-21（台灣時間）
- 用途：讓新對話／新協作者可直接接手，不必依賴聊天摘要或上一輪模型記憶。
- 性質：**人工整理的完整工作接軌紀錄與索引**，不是 ChatGPT 平台逐字聊天匯出。原始對話若未另行匯出，不能聲稱已逐字封存。
- 主 Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`audit/w0-custom-state-flow-2026-12-18`
- 唯一 v71 產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 主要歷史總登錄：`docs/testing/2026-12-19-v71-batch-closure-master-register.md`

---

## 0. 接手者先讀這裡

1. 本文件先讀完，再讀「歷史總登錄」及相關工作包證據文件。
2. **每次開始工作都要重新讀 GitHub 最新 branch HEAD、main HEAD、compare、實際檔案與 Blob SHA。** 本文件中的 SHA 是本次備份當下快照，不可當作下一輪永遠最新。
3. 不得把上一則聊天回覆當成 GitHub 事實。上一輪對話曾提及 Commit `4102e9c9a67394dd441f6be2dd926a93387b53f2`，但本次重新讀取實際 branch ref 後，最新 HEAD 是 `748c9da39c272f061df1742bb1fa4ef4846ee155`；前述 4102e9c 並非目前 branch HEAD，不能引用為最新交付。
4. 本次確認的最新 branch HEAD 只改正 Master Register 的比較計數，parent 為 `dc5dcc32a900aec5b0336bf4cba646b3c520cde9`。目前 HTML 最新 Blob 為 `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`，不是 branch HEAD commit 本身的產品 HTML 修改。
5. **不要把隔離 V8、靜態掃描、fixture、mock-host 測試寫成完整 Node、Chromium、Windows／pywebview 或遊戲內驗收。**
6. 不可因為 Repository 已更新就說 Google Sites 已上線。GitHub、Google Sites、離線 HTML、BAT、EXE 是不同交付物。
7. 不要詢問使用者重複提供已在此備份或歷史總登錄中的資訊；收到「GO／繼續」直接進行下一批可安全完成的工作，盡量批次處理，不要每小項停下等核准。
8. 不要報整體完成百分比；除非先建立負責人核定的固定分母、案例清單及逐項驗收證據。

## 1. 專案固定規則與正式決策

### 1.1 協作與語言
- 使用繁體中文（台灣），白話、直接、精簡。
- 專案負責人不是程式設計師；網站修改必須交付完整可用 HTML，不可只給片段、diff 或 PR。
- 使用者以「GO」「GOGOGO」「繼續」表示直接執行，不是只回計畫。
- 不要稱呼使用者名字或「哥」。
- 不要每完成一小項就停下回報；盡可能一次完成一批，最後清楚列出完成、測試、未完成。
- 不得誇大測試結果或進度。

### 1.2 版本與 Repository
- GitHub 帳號現名 `SRVSZiwei`；`Ian9777` 是同一帳號舊名稱，不是另一位協作者。
- **v70 FIX8 唯讀，不得覆寫、修改或拿來當 v71 工作副本。**
- v71 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`。不得建立平行產品 HTML。
- 所有修改必須可回退，保留分支、diff、Commit、SHA、測試紀錄。
- 不得擅自刪除歷史文件、改變正式決策、發布未核准版本。
- 未獲明確決策前，不 merge、rebase、force push、不部署 Google Sites。
- GitHub Repository 更新不代表 Google Sites 網站已上線。
- 線上網站實機測試依 D-026，先交接 1-2（Gemini Hydrogen），並通知專案負責人。
- 使用 BAT 或 PY 時，必須明確指出檔名、放置位置、操作方式。
- 優先保護玩家資料與專案隱私；測試以合成資料為主，不讀取或外傳真實玩家存檔。

### 1.3 唯一主線與工作線
- A｜v71 糾錯稽核與 B｜T榜規劃分開。
- 使用者不希望 T榜因新角色加入而不斷改動。
- v71 目前唯一主程式維持上述 source HTML；Builder 是桌面包裝／建置工具，不是第二份產品 HTML。
- 1作更新後改名為4氦，是同一位協作者，不是兩位。4氦尚未提交 WP-15 審查結果；目前主要工作仍是 ChatGPT 稽核。

### 1.4 測試與交付標籤
每個項目要明確標示其證據等級：
- 靜態檢查／文字或 AST 檢查。
- 腳本語法解析。
- 隔離 V8 fixture／assert shim／mock-host。
- 原生 Node 執行（包含 filesystem 時須確實執行）。
- Chromium／瀏覽器實機（含 File System Access API）。
- Python 版本與平台測試。
- Windows／pywebview 實機。
- 遊戲內面板／實戰驗證。
- Google Sites 發布後驗收。
不可用低層級證據冒充高層級驗收。

---

## 2. 本次 GitHub 重新核對快照（2026-12-21）

Repository：`SRVSZiwei/zzz-54score-aitoai`  
Branch：`audit/w0-custom-state-flow-2026-12-18`  
Default branch：`main`

### 2.1 分支狀態
- Branch HEAD：`748c9da39c272f061df1742bb1fa4ef4846ee155`
- HEAD commit message：`Correct final branch comparison count in audit register`
- Parent：`dc5dcc32a900aec5b0336bf4cba646b3c520cde9`
- Main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Merge base：`cbe7fb3cc7103749773ecb3d8c2656efff41a042`
- Compare：ahead 476、behind 2、status diverged。
- 本輪未 merge／rebase／force push；未部署 Google Sites。
- 本次 compare 檔案差異中包含唯一 v71 HTML 與大量 docs/testing，未見 v70 FIX8 路徑。

### 2.2 重要檔案當下 Blob SHA
| 路徑 | Blob SHA |
|---|---|
| `shared/app/ZZZ54Score_v70_Source.html` | `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee` |
| `desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py` | `a54a223f6728a0a89d06b3b97fec646f521b13e6` |
| `docs/testing/2026-12-19-v71-wp07-html-save-guard-static-tests.mjs` | `e7e412337e61a0cc47bf8ecd682ff7c18a628874` |
| `docs/testing/2026-12-19-v71-wp15-production-save-guard-tests.py` | `e6a77b256e92927b3b41673de47a89c3667d6a7b` |
| `docs/testing/2026-12-20-v71-w0-actual-equivalent-regression.mjs` | `c4ae12a5d275e0f6c88195fc9582a07873c41f7e` |
| `docs/testing/2026-12-19-v71-batch-closure-master-register.md` | `be4203b5593788f52e2807e9789ed87677cca1f7` |

### 2.3 Repository 入口
- Repo：<https://github.com/SRVSZiwei/zzz-54score-aitoai>
- 工作分支：<https://github.com/SRVSZiwei/zzz-54score-aitoai/tree/audit/w0-custom-state-flow-2026-12-18>
- v71 唯一主程式：<https://github.com/SRVSZiwei/zzz-54score-aitoai/blob/audit/w0-custom-state-flow-2026-12-18/shared/app/ZZZ54Score_v70_Source.html>
- Master Register：<https://github.com/SRVSZiwei/zzz-54score-aitoai/blob/audit/w0-custom-state-flow-2026-12-18/docs/testing/2026-12-19-v71-batch-closure-master-register.md>
- WP07：<https://github.com/SRVSZiwei/zzz-54score-aitoai/blob/audit/w0-custom-state-flow-2026-12-18/docs/testing/2026-12-19-v71-wp07-html-save-guard-static-tests.mjs>
- WP15：<https://github.com/SRVSZiwei/zzz-54score-aitoai/blob/audit/w0-custom-state-flow-2026-12-18/docs/testing/2026-12-19-v71-wp15-production-save-guard-tests.py>
- W0 regression：<https://github.com/SRVSZiwei/zzz-54score-aitoai/blob/audit/w0-custom-state-flow-2026-12-18/docs/testing/2026-12-20-v71-w0-actual-equivalent-regression.mjs>

---

## 3. 目前工作總覽

Master Register 是歷史與工作包主索引，現有約 59 KB，已記錄大量歷史修正與證據。**不要用本接軌文件取代它；應在後續每輪繼續更新 Master Register 與對應專題證據。**

### 3.1 工作包
| 工作包 | 範圍 | 狀態 |
|---|---|---|
| WP-00 | 基準、版本、schema、分支 | 持續重核 |
| WP-01 | 評分公式與固定加成 | 進行中 |
| WP-02 | 暴率、封頂、溢出、未暴擊風險 | 多項已修，仍須全角色覆核 |
| WP-03 | notes／門檻／複合條件提示 | 多項已修，仍須逐角色核對 |
| WP-04 | 54 詞合法性、roll、槽位互斥 | 有數學與部分 fixture，面板推導未結案 |
| WP-05 | W0 custom、音擎差值、benchmark | 核心模型已改善，角色×音擎完整核對未結案 |
| WP-06 | 手動面板切換與欄位保留 | 已有 schema 相容政策與部分修正，仍需入口回歸 |
| WP-07 | 匯入／匯出、Native／Linked／localStorage 持久化 | 已實作多項防護，來源仲裁、故障注入、瀏覽器 round-trip 未全結案 |
| WP-08 | Desktop Builder、遷移、嚴格 JSON | 已實作多項 gate／rollback，Windows writer／遷移實測未結案 |
| WP-09 | 單人／隊伍／Box／備註／頭像／分享／離線／四語回歸 | 未完成完整回歸 |
| WP-10 | Windows／桌寵／EXE | 未完成正式建置與實機矩陣 |
| WP-11 | Google Sites 發布與回退 | 未完成；未核准前不可部署 |
| WP-15 | Builder production save guard 測試 | 測試檔存在，Python 3.15／Windows pywebview 尚未完成實機執行 |
| WP-27 | Agent／variant 欄位 schema 與手動輸入相容 | 有靜態與 V8 證據，瀏覽器實際互動仍待驗收 |

### 3.2 歷史缺陷追蹤範圍
歷史總登錄及專題文件涵蓋：
- F-177～F-187：多角色 notes 只檢部分門檻，卻顯示整段「全部達標」。
- F-188～F-203：暴率模型、有效暴率封頂、溢出處理、未暴擊風險、二次銳暴門檻、角色提示與分數端點。
- F-204：撤回「整體 99%」錯誤進度報告；未建立固定分母前不報整體完成度。
- F-208～F-212：強攻 14 角色暴率基準、固定加成、穿透、攻擊、回能轉化與 3.68／3.74 門檻。
- F-213：異常角色 AM／AP 提示門檻與 score 分母不一致。
- F-214：真斗命破暴率提示、賽斯提示漏 ER／AP 權重。
- F-215～F-217：多名角色 notes 只檢單一門檻卻宣稱多條件達標。
- F-222～F-234：linked JSON 寫入競態、無效來源覆寫、localStorage 損壞覆蓋、schema/version gate、teamSlots 數值污染、分享快照契約差異。
- WP-07／WP-08：Native hydrate 原子化、Linked JSON 原子還原、手動 JSON 匯入原子化、Desktop close flush fail-closed、嚴格 JSON、搬遷 rollback。
- W0：自訂狀態跨角色／variant 隔離、preset delta 欄位相容、rank／weapon 優先序、實際輸入值與 0+1 等效值分離、角色×音擎差值核對。

---

## 4. 評分模型、角色提示與暴率的固定結論

### 4.1 暴率
- 極限面板原值保留；有效暴率封頂與提示判定分開計算。
- 超過 100% 的溢出量要明確列出；超額本身不直接扣分，也不應增加超過封頂的收益。
- 低於 100% 必須提醒仍有未暴擊風險。
- 正好 100% 才能描述為精準滿百。
- 不可無條件建議玩家把暴率改成暴傷；若降暴後有效暴率低於 100%，必須明示風險。
- 進戰固定加成與容忍區間不能造成 100.6%、100.4% 等被錯稱「精準滿百」。
- 共用 `getCritRateStatusNote` 已處理低於／等於／高於 100% 三態，並支援繁中／英文／日文；warning classifier 已涵蓋「超出」「超額」「exceeding」。
- `getCritThresholdStatusNote` 的 200% 二次銳暴門檻必須精確判斷，不能將 198% 稱為達標。
- 洛克茜暴率與 3.12 回能必須分開判斷。
- 星見雅、儀玄、命破、葉瞬光、洛克茜、鋒御、真斗等已做過多輪提示修正，但不能推論所有角色都驗收完成。

### 4.2 公式與權重的待核項
- 強攻、異常、支援、防護、命破、鋒御等公式要逐角色／variant 建立公式卡與外部依據。
- 固定暴率／暴傷加成、固定攻擊 +1000、穿透率與穿透值轉換、回能轉化係數，都要追溯遊戲機制來源。
- 不可把遊戲戰鬥被動當成局外面板常駐數值。
- 不可把支援角色隊伍增益門檻與個人面板滿分混成同一門檻。
- 珂蕾妲隱藏 ER 6% 曾被外部基礎 ER 1.2 × 套裝 20% = 1.44 的資料質疑；不可將 6% 當已證實。
- 蕾米埃爾攻擊 3997 benchmark 與 4000 score hard cap／notes 判斷是不同概念，不應直接判成遊戲錯誤。
- 27 個加權公式實例曾核對端點；凱撒 100.75% 不是 100%。

### 4.3 54 詞
- 目前已做多輪 54 詞算術配置、roll、槽位可達性檢查。
- 14 組強攻配置數字總和為 54 的檢查有通過紀錄。
- 這只證明配置數字加總／特定槽位數學，不等於每個角色實際能在遊戲中合法裝出完整面板。
- 尚需串接主詞條互斥、副詞條槽位、初始詞條數、強化次數、roll 值、角色專屬固定加成與實際面板推導。
- 外部舊資料只能作參考；必須記錄版本與更新日期，不可假裝為最新最終依據。

### 4.4 ER 3.68 與 3.74
- 奧菲絲、希希芙：欄位／54 詞配置參考 3.74；計分回能轉化在 3.68 已封頂（+700 攻擊）。
- 舊 bar max 使用 3.74，造成 3.68 已滿分但進度條約 98.4% 的矛盾。
- 已修 bar max 為 3.68，label 分開顯示「計分轉化上限 3.68」與「54 詞配置參考 3.74」；保留實際面板值、超額警示、配置參考與 benchmark。
- 不可將 3.68、3.70、3.74 合併成同一門檻；遊戲核心技／被動觸發門檻與計分轉化 cap 是不同概念。

---

## 5. W0 系統：目前最重要的未結案工作

### 5.1 狀態隔離與資料契約
- `w0ByVariant` 以 `agentId::variantId` 隔離 tier／preset／presetName／delta，並納入 prefs 完整存檔。
- W0 map validator 僅接受實際存在的 agent／variant；delta key 必須存在該 variant.fields；數值必須 finite，且長度／數量有上限。
- Role preset 只保存 active variant.fields 支援的 delta keys，避免不存在欄位污染 prefs。
- 同角色 W／W0 與 variant 切換時，手動值保留政策要遵循 schema 相容性，不可只因 key 同名就當成語意相容。
- `getEffectiveVariant()` 將玩家輸入映射成 0+1 基準值後呼叫 base score；實際輸入值與映射值必須分開保存與呈現。
- Score bars 應顯示實際局外面板值；notes 必須清楚說明門檻／score 使用實際值還是等效值。
- 沒有精確差值時必須明示「未調整的 0+1 參考值」或「並非精確 W0 等效分數」，不可默默套用通用值。

### 5.2 優先序
- Rank-specific `W0_RANK_SHIFTS` 應優先於角色層級 `WENGINE_STAT_SHIFTS` fallback。
- 明確 rank-specific 空差值是刻意 override，不是允許程式再套通用 fallback。
- `w0ByVariant` 的 state isolation／validator 是固定決策，不得為修差值而破壞。
- combatChanges（例如 crIn／cdIn／defIgnore）與局外面板 delta 分開處理；限時／條件式戰鬥被動不可直接變成局外面板數值。

### 5.3 目前角色×音擎盤點（以 Master Register 最新內容為準）
- W0 regression 目前盤點 60 名角色、每名三個可選音擎 tier，共 180 組 tier pairs。
- 最新 register 記錄 66 組 rank-specific tier entries、114 組 fallback tiers；fallback 進一步分成 90 組 Agent-level fallback 與 24 組 no-delta fallback。
- 26 名角色有 tier table；34 名角色尚無完整 tier table，其中 26 名仍會使用 Agent-level fallback、8 名沒有 numeric delta。
- 最新 W0 regression 顯示 99 個 rank delta keys、80 個 weapon delta keys；delta keys 對應所有 variant fields 的靜態相容檢查通過。這不是外部遊戲資料精確性驗收。
- 18 組 rank-specific 空差值有明確揭露；不得將空差值視為精確換算。
- 4 組奧菲絲／希希芙相關 combat delta 有獨立檢查；14 組強攻配置 54 詞算術檢查有記錄。
- 凱撒 F2P 無效 HP delta 已移除，保留 `imp:-18`，因其 score fields 沒有 HP。
- 嵌合編譯器 24% PEN Ratio 不可直接換成 120 穿透值；百分比穿透與固定穿透力不同。

### 5.4 2026-12-21 最近的 W0 專屬修正（重要）
以下內容取自 Master Register 最新末段，已納入目前 HTML Blob：
1. **星見雅 S／A 級替代音擎**：原通用 fallback `cr:-14, cd:-10` 不適用所有武器。新增 S Rank `atk:-30, cd:-50`；A Rank `atk:-149, cr:-24, cd:-50, ap:+75`。保留 F2P「雙生泣星」既有 mapping，但不宣稱外部推導完成。
2. **奧菲絲 S 級 Heartstring**：原暴率／暴傷符號錯誤，修為 `er:-0.94, cr:+4, cd:+50`；移除專武 30% Aftershock DEF 無視（`combatChanges.defIgnore:-0.30`），保留 Zeroed In 25% Aftershock DEF 無視。W0 實際局外值與 0+1 等效值分開驗證。
3. **儀玄 S／A 級替代音擎**：不可共用角色層級 `cr:+16, cd:-30`；新增 S／A rank-specific 空差值與明確未核定警告，揭露武器 Lv.60 白值／生命副屬性／條件式被動。另修重複 `yixuan` key 覆蓋前一個 mapping 的問題。
4. **儀玄 F2P 幻變魔方**：撤回無完整推導的 `hp:-2200, atk:+140, cr:-8, cd:-10`；改成明確空值與未核定說明。被動條件／持續時間不折成局外面板差值。
5. **伊德海莉、般岳、星徽·比利**：為三名命破角色各自新增 S／A／F2P rank-specific 空差值，阻止錯用共用 `cr:+12, hp:-1200` fallback；揭露不同本命被動、元素／物理特性與替代音擎條件。
6. **星見雅 F2P、儀玄 F2P、其餘 fallback**：尚有估算或空差值待逐一外部核對。明確空差值不代表沒有戰鬥收益，而是無法可靠折算成面板等效差值。

### 5.5 W0 下一步必做
- 逐一處理 90 組 Agent-level fallback 與 24 組 no-delta fallback，優先高影響角色與常用武器。
- 完成角色 × 音擎 × tier × variant 差值表；每筆記錄基準音擎、替代音擎、Lv.60 白值、主副屬性、特性限制、被動觸發條件、常駐／限時、外部來源、換算公式與信心等級。
- 釐清 rank-specific、weapon fallback、preset delta、玩家自訂 delta、mindscape shifts 的實際優先順序。
- 檢查同角色多 variant 切換、回存、重開、不同 tier 切換，確保不串值、不重設玩家手動輸入。
- notes 的門檻必須根據真實遊戲機制，而不是只因等效換算而誤導玩家。

---

## 6. 存檔與玩家資料安全：已實作但尚未全端驗收

### 6.1 Native hydrate 原子化
- Box、notes、portraits、lang、prefs 先完整驗證與 staging，再一次套用。
- 失敗 rollback 記憶體與 state，避免部分套用。
- Native hydrate 保留 Browser 原始 corruption flags。
- 有效 Native payload 不自動清除 Browser corruption flag，也不覆寫損壞 localStorage 原始字串。
- 健康區塊才更新 Browser recovery cache。
- 任一 Browser 區塊仍損壞，Native 自動同步保持暫停並提示匯入有效備份。
- Native 檔案不存在允許首次初始化；讀取錯誤不可當作空檔。

### 6.2 Linked JSON 原子還原
- 非空 Linked JSON 先 staging Box、notes、portraits、lang、prefs。
- 建立原始記憶體／state／storage flags 快照。
- 還原及畫面套用成功後才寫 Browser recovery cache、啟用 linked handle。
- 套用／render 失敗 rollback，避免半套用或將來源檔綁為自動寫入目標。
- 有效 prefs 匯入明確清除 prefs corruption flag；未提供的其他損壞區塊仍保持保護。
- linked JSON autosave 使用 Promise chain 序列化實際寫入，降低舊 payload 晚完成覆蓋新 payload 風險。

### 6.3 手動 JSON 匯入原子化
- 先 staging、快照原始資料與 UI／storage flags。
- 所有套用／render 成功後才寫 Browser recovery cache。
- 失敗 rollback 原始記憶體與 UI。
- 匯入只修復檔案實際提供且通過驗證的區塊；Box-only 不會解除 notes／portraits／prefs corruption write-block，也不會覆寫其原始 localStorage 字串。
- 所有區塊健康才恢復完整 Native 同步。

### 6.4 Desktop close flush fail-closed
- Builder `flush_window_saves_before_close()` 的 JS fallback：缺少 `window.__ZZZ54_FLUSH_SAVES` 時由舊 true 改 false。
- `window.events.closing` 因而取消關閉並記錄 `EVENT_CLOSE_FLUSH_BLOCKED`，避免未確認排空就退出。
- WP15 Python test 有靜態斷言檢查 false 且不得含 true。
- WP15 Python 3.15／Windows pywebview 實機尚未完成。

### 6.5 Builder／遷移
- strict JSON parser 拒絕 NaN／Infinity／-Infinity。
- load_save：檔案不存在與讀取錯誤分開；讀取錯誤不可偽裝成空檔。
- migration：複製與 migration-state 寫入失敗狀態分離，保留來源 SHA-256 與正規化 destination path，失敗回復／隔離。
- 結構 gate 涵蓋 root、version、Box records、notes、portraits、prefs、teamSlots、W0 map；agent／variant 語意由 HTML gate 核對。
- R3 是診斷 Builder，不是正式 EXE；Windows onefile 仍是 Preview，未通過 Windows 實機不得發布玩家 EXE。

---

## 7. 測試證據與不可誇大的地方

### 7.1 WP07
- 正式測試檔：`docs/testing/2026-12-19-v71-wp07-html-save-guard-static-tests.mjs`
- 內容包含 inline script compile、存檔 validators、teamSlots、Box／notes／portraits／prefs、W0 隔離、CRIT 100% 邊界、200% 門檻、靜態描述、warning classifier、close flush 等測試。
- 歷史曾出現完整 WP07 腳本執行語法錯誤（以 V8 `new Function` 包裝整支 Node 腳本時 SyntaxError）；這不等於原生 Node 腳本本身失敗，但也不能宣稱原生 Node 全量通過，除非確實執行。
- 2026-12-21 最新 Master Register 對 W0 隔離 V8 assert shim 記錄 182 assertions PASS、248 次正式 W0 tier／variant score calls；這不是完整 WP07 Node 全量執行。

### 7.2 W0 regression
- 檔案：`docs/testing/2026-12-20-v71-w0-actual-equivalent-regression.mjs`
- 用途：抽取 production `getEffectiveVariant()`，建立 synthetic fixture，驗證實際輸入、0+1 等效值、bars、notes、rank-specific 優先序、空 delta override、fallback 警告、variant field 相容與角色×tier coverage。
- 最新 Master Register 記錄隔離 V8 assert shim 182 assertions PASS、248 次正式 W0 tier／variant score calls。
- 最新覆蓋統計：60 alternatives、26 agents 有 tier table、66 explicit rank-specific tier entries、114 fallback tiers；其中 90 Agent-level fallback、24 no-delta fallback；18 rank-specific empty deltas 明確揭露。
- 這些是隔離 V8／靜態證據，不是原生 Node filesystem、Chromium、Windows／pywebview、遊戲內驗收。

### 7.3 WP15
- 檔案：`docs/testing/2026-12-19-v71-wp15-production-save-guard-tests.py`
- 針對 production Builder save methods 建立 AST／synthetic tests。
- 舊紀錄有 13 個 Python 合成測試 PASS 的證據，但不能推論目前最新 24 案例／全套已通過。
- Python 3.15.3、Windows、pywebview 的真實環境執行尚未完成；不可標 WP15 實機 PASS。

### 7.4 HTML syntax／角色 smoke
- Master Register 記錄 inline scripts 2/2 parse 通過。
- 歷史紀錄曾有 60 Agent／62 variants、124 或 248 次 score smoke；這些只驗特定合成輸入下可執行、輸出有限值或結構一致。
- 不等於所有 notes 門檻、遊戲 buff、面板值、裝備掉落或實際戰鬥輸出均正確。

### 7.5 尚未驗收
- 原生 Node filesystem 完整 WP07。
- Chromium／File System Access API／瀏覽器匯入匯出與重開 round-trip。
- Windows／Python 3.15.3／pywebview 實機。
- 正式 EXE 建置與 SHA-256、啟動、長時間穩定、搬遷、關閉 flush。
- 遊戲內角色面板、音擎被動、實戰傷害與 54 詞實際裝備驗證。
- Google Sites 發布與發布後驗收。

---

## 8. 正式文件索引（先讀主文件，再讀專題）

### 8.1 主控與決策
- `docs/testing/2026-12-19-v71-batch-closure-master-register.md`：整批工作包、歷史問題、已修正、測試證據與最新逐輪更新。
- `docs/planning/2026-12-19-v71-correction-work-package-register.md`：工作包範圍。
- `docs/planning/2026-12-19-v71-multi-source-save-precedence-decision-matrix.md`：多來源存檔優先序。
- `docs/planning/2026-12-19-v71-p0-player-data-protection-execution-plan.md`：玩家資料保護執行計畫。
- `docs/architecture/2026-12-18-database-and-formula-package-deferred.md`：資料庫／公式封裝延後決策。

### 8.2 W0
- `docs/testing/2026-12-18-v71-w0-batch-audit-supplement.md`
- `docs/testing/2026-12-18-v71-w0-custom-preset-delta-baseline-audit.md`
- `docs/testing/2026-12-18-v71-w0-custom-state-cross-agent-leak-audit.md`
- `docs/testing/2026-12-18-v71-w0-custom-state-flow-audit.md`
- `docs/testing/2026-12-18-v71-w0-impact-delta-correction-audit.md`
- `docs/testing/2026-12-18-v71-w0-refinement-persistence-regression-audit.md`
- `docs/testing/2026-12-18-v71-w0-score-benchmark-display-audit.md`
- `docs/testing/2026-12-18-v71-w0-score-threshold-inventory-audit.md`
- `docs/testing/2026-12-18-v71-w0-team-buff-and-impact-threshold-audit.md`
- `docs/testing/2026-12-18-v71-w0-zero-delta-preset-scope-audit.md`
- `docs/testing/2026-12-20-v71-w0-actual-equivalent-regression.mjs`

### 8.3 公式／提示／54 詞
- `docs/testing/2026-12-18-v71-attack-14-config-benchmark-inventory.md`
- `docs/testing/2026-12-18-v71-attack-14-config-buff-and-baseline-provenance-audit.md`
- `docs/testing/2026-12-18-v71-attack-14-config-crit-er-audit.md`
- `docs/testing/2026-12-18-v71-attack-54-roll-correction-and-shared-formula-audit.md`
- `docs/testing/2026-12-18-v71-attack-54-substat-allocation-arithmetic-audit.md`
- `docs/testing/2026-12-18-v71-attack-54-substat-slot-feasibility-audit.md`
- `docs/testing/2026-12-18-v71-attack-agent-energy-cap-368-vs-374-audit.md`
- `docs/testing/2026-12-18-v71-crit-cap-score-model-boundary-audit.md`
- `docs/testing/2026-12-18-v71-crit-overcap-penalty-and-noncrit-risk.md`
- `docs/testing/2026-12-18-v71-crit-stability-2-to-10-percent-risk.md`
- `docs/testing/2026-12-18-v71-cross-role-crit-cap-and-sharp-crit-formula-audit.md`
- `docs/testing/2026-12-18-v71-weighted-score-coverage-supplement.md`
- `docs/testing/2026-12-18-v71-weighted-score-endpoint-and-overcap-audit.md`
- 其餘角色專題檔案以 Master Register 的 F 編號與標題搜尋。

### 8.4 存檔／Builder／欄位相容
- `docs/testing/2026-12-19-v71-wp07-html-save-guard-static-tests.mjs`
- `docs/testing/2026-12-19-v71-wp15-production-save-guard-tests.py`
- `docs/testing/2026-12-19-v71-wp08-migration-rollback-tests.py`
- `docs/testing/2026-12-19-v71-player-data-persistence-root-cause-and-acceptance-matrix.md`
- `docs/testing/2026-12-19-v71-player-data-persistence-roundtrip-matrix.md`
- `docs/testing/2026-12-19-v71-multi-source-save-precedence-and-partial-hydrate-matrix.md`
- `docs/testing/2026-12-19-v71-save-failure-observability-and-close-flush-audit.md`
- `docs/testing/2026-12-19-v71-wp27-agent-variant-runtime-field-schema-inventory.md`
- `docs/testing/2026-12-19-v71-wp27-manual-input-compatibility-policy.md`
- `desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py`

---

## 9. 下一輪接手順序（收到 GO 直接做）

### P0：先保護現況
1. 重新讀 branch ref、main ref、compare。
2. fetch 本文件、Master Register、唯一 HTML、Builder、WP07、WP15、W0 regression。
3. 確認 SHA 與上表差異；若 branch 已更新，以新 SHA 取代舊值並在新紀錄中列出差異。
4. 不 merge／rebase／force push、不部署、不修改 v70 FIX8。

### P1：W0 實際值與音擎差值
1. 讀 `getEffectiveVariant()` 完整實作，建立 data-flow：使用者輸入 → rank／weapon／preset／custom delta → equivalent values → base score → bars／notes。
2. 驗證 bars 的 cur／max、field maxVal、notes threshold 分別使用哪個值；不允許實際面板被等效值覆蓋。
3. 把 90 個 Agent-level fallback、24 個 no-delta fallback 逐一分類：已外證精確、僅局部可算、條件式被動、缺資料、明確空值。
4. 優先修正錯誤的跨角色 fallback；資料不足就明確空值與警告，不猜數字。
5. 確認 rank-specific empty delta 阻止 fallback；preset delta 不得污染其他角色／variant。
6. 同步更新 W0 regression 與 Master Register，分開 commit、保留 SHA。

### P2：公式／notes／54 詞
1. 按角色 × variant 逐一建立公式卡，記錄每個權重、cap、固定加成與外部依據。
2. notes 必須逐一核對所有宣稱達標的門檻，避免只檢單一條件就宣稱整體達標。
3. 54 詞 validator 加入主詞條／副詞條互斥、roll、槽位與強化次數的完整 fixture。
4. 對資料不足的遊戲機制保留「未證實」，不可自行補完。

### P3：資料安全與實機
1. 完成 WP07 原生 Node 全量執行與 filesystem 故障注入。
2. 完成 Chromium／File System Access API 的匯入、匯出、損壞復原、重開 round-trip。
3. 在 Python 3.15.3／Windows／pywebview 執行 WP15；記錄 OS、Python、pywebview、結果與 log。
4. 完成正式 EXE 前先做 builder preflight、產物 SHA-256、Windows 實機矩陣。
5. 網站實機測試依 D-026 先交接 1-2（Gemini Hydrogen），通知專案負責人。

### P4：交付
- 需要網站修改時，交付完整可用 HTML；適用時另附 Google Sites 嵌入版。
- 提供正確 Repository／檔案連結、Commit SHA、HTML Blob SHA、產物 SHA-256、測試結果與未驗證項。
- Google Sites 上線狀態單獨列出；未發布就明確寫未發布。
- 不發布未核准版本。

---

## 10. 最近一次對話的承接事項

使用者最後要求：「將你所有對話與實作記憶備份至專案內」。

本文件即為該要求的持久化接軌備份。它整理了本專案目前可取得的專案上下文、歷史摘要、固定決策、缺陷追蹤、實作紀錄、測試邊界、Repository 現況及後續工作順序。**它不是平台所有聊天訊息的逐字匯出，也不代表未列出的私人對話已被讀取。**

上一輪回覆有部分敘述未附可核對 Commit／Blob SHA；如與本次 GitHub 實際檔案或 Master Register 不一致，應以 GitHub 現存檔案與本次重新 fetch 的證據為準。特別是：
- 不把上一輪提到的 `4102e9c...` 當成最新 HEAD。
- 本次實際 HEAD 是 `748c9da...`。
- 本次 HTML Blob 是 `d9d9f0...`。
- W0 最新具體修正細節應以 Master Register 2026-12-21 末段為準，不得沿用更早摘要中的舊統計。
