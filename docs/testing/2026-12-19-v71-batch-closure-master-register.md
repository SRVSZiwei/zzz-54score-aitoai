# v71 一次性整批收斂總登錄（執行主控表）

日期：2026-12-19  
主線：A｜v71 糾錯稽核  
分支：`audit/w0-custom-state-flow-2026-12-18`  
唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`  
本文件用途：把既有稽核結果、待修問題、驗收門檻集中為單一執行主控表；不取代各專題證據，不代表任何尚未執行項目已完成。

## 1. 本輪重新核對的 Repository 基線

- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- audit HEAD（本文件提交前）：`383cbf9fe6b8557218c124976c6ac4f795e30742`
- audit 相對 main：ahead 269、behind 2
- main...audit 差異檔：92（截至本次 compare）；包含本輪產品 HTML 與 Builder 修正，不能再視為純 docs 差異
- v71 唯一主程式 Blob：`d4a01ceae43be18177aaf2e8d2febcbccc1e7e7f`
- Builder Blob：`6a7bffbd7e2ecb4630e253112a3dbd23766fd0d1`
- WP-27 C0–C4 政策 Blob：`b6cb906d51d30cf786d96436913ddc5258c2afec`
- WP-15 執行紀錄 Blob：`6051f2b797a2653bb9cbb9e40fcd08ac318ae0c6`
- testing 資料夾：78 個檔案（截至本輪查詢）；其中包含 2026-12-18 評分／提示／W0 稽核、2026-12-19 存檔／資料持久性／手動面板稽核與測試工具。

## 2. 整批工作包與完成條件

| 工作包 | 已有證據／已知問題 | 必須完成的修正與驗收 | 當前狀態 |
|---|---|---|---|
| WP-00 基準與版本線 | FIX8 唯讀；main v71 source 唯一；audit branch 落後 main 2 commits | 鎖定來源、版本／資料／存檔 schema、manifest；比對正式基準；保留回退點 | 進行中 |
| WP-01 評分公式 | 已盤點強攻、異常、支援、防護等公式與固定加成疑點 | 逐角色／variant 公式卡、外部依據、邊界與獨立複核 | 進行中 |
| WP-02 暴率與溢出 | 已識別有效暴率封頂、超額不應直接扣分、低於封頂有未暴擊風險、raw/display clamp 混用 | 已修正通用強攻、Miyabi/Yixuan 多變體、命破、葉瞬光、洛克茜的100%提示；鋒御二次銳暴200%改精確門檻；超額警告分類修正。raw/display clamp與完整角色公式仍待核對 | 進行中 |
| WP-03 notes／門檻提示 | 多份角色稽核指出只檢單一條件卻宣稱多條全達標；支援隊伍門檻與個人分數不同 | 已將相關暴率提示改為精確短缺／精確溢出／剛好達標三態，洛克茜暴率與回能拆開判斷；其他角色複合門檻仍待逐一核對 | 進行中 |
| WP-04 54 詞合法性 | 已有 roll、槽位、主副詞條與算術稽核 | 可重現 validator、合法／非法／邊界／缺資料 fixture；不可改寫正式基準 | 進行中 |
| WP-05 W0 custom | 已盤點 tier、preset、apply、delta 與 benchmark 的交互；有跨角色洩漏、零差值範圍及分數／顯示一致性疑點 | 已新增 `w0ByVariant`，以 agentId::variantId 隔離 tier/preset/delta，納入 prefs 完整存檔並驗證 delta key 對應精確 variant；preset delta 也只保存 active variant 支援的欄位，避免角色共用 preset 污染整份 prefs schema。V8隔離／preset相容 fixture 通過。delta基準／音擎個別保存／benchmarks與notes仍待核對 | 進行中 |
| WP-06 手動面板相容 | `selectAgent` 共 16 命中（含定義），15 個呼叫點；W／W0 同角色也會 max 重設；完整 AGENTS 執行期展開 60 Agent／62 Variant／245 欄位實例；`er` 有 17 個 `/s` 與 3 個空 unit | 解析完整 agent/variant schema；同角色 W/W0 C0 與 Miyabi/Yixuan M variant C1 已實作；跨角色不沿用；ER 單位與其他相容邊界仍需核對及回歸 | 進行中 |
| WP-07 存檔匯入／匯出 | 已記錄 F-222～F-234：linked JSON 寫入競態、無效來源覆寫、localStorage 損壞覆蓋、schema/version gate 不足、teamSlots 數值污染、分享快照契約差異 | 已實作 Box record / notes / portraits / prefs validators、localStorage 損壞封鎖、native/linked 寫入保護、prefs hydrate/import、teamSlots驗證、close flush與W0 prefs持久化；來源revision仲裁、round-trip／瀏覽器故障注入仍待完成 | 進行中 |
| WP-08 桌面 Builder／遷移 | 原 Builder 只驗 root dict + box dict；Python JSON 接受 NaN/Infinity；LOCALAPPDATA／portable 搬遷回復不足 | 已實作 strict JSON、load error/not_found 區分、搬遷 SHA 失敗回復／隔離；新增完整結構 gate（root/version/Box records/notes/portraits/prefs/teamSlots/W0 map），但 agent/variant ID 語意仍由 HTML gate 核對；Windows writer／搬遷實測待完成 | 進行中 |
| WP-09 既有功能回歸 | v71 全功能尚無完整證據 | 單人／隊伍／Box／備註／頭像／分享／離線／重開／四語逐項回歸 | 未完成 |
| WP-10 Windows／桌寵 | R3 是診斷 Builder，不是正式 EXE；長時間無響應根因未定；透明／穿透／多螢幕需實機 | 正式建置、產物 SHA、Windows 實機矩陣、長時間與資料安全測試 | 未完成 |
| WP-11 發布／網站 | Repository 提交不等於 Google Sites 更新；目前無已核實完整穩定版 | 非實作者複核、負責人核准、完整 HTML／嵌入版／SHA／發布後驗收與回退 | 未完成 |

## 3. 已有測試證據，不可過度解讀

### WP-15
- 13 個 Python 合成測試：13 PASS、0 FAIL、0 ERROR。
- 驗證的是測試檔本身描述的 JSON／writer gate 行為。
- **不是**正式 Builder 的 `write_save()` 執行，不是 Windows 實測，也不是完整存檔流程通過。

### WP-27
- 靜態確認 `selectAgent` 預設 max 會逐欄把 `state.values` 設為目標 `maxVal`。
- 已確認 W 音擎、W0 tier、W0 preset、W0 apply 等同角色入口可觸發重設。
- 完整 AGENTS 執行期展開已完成：60 Agent／62 Variant／245 欄位實例；只有 Miyabi m0/m2 與 Yixuan m0/m1 兩組多 variant。
- 同角色 W/W0 C0 與兩組 M variant C1 保留修正已實作；跨角色不沿用。
- ER 單位 17 筆為 `/s`、3 筆為空，仍待官方欄位契約核實。
- V8 inline script compile 2/2、teamSlots 9/9、Box／notes／portraits／prefs 19/19、C1 pair 4/4；W0 per-agent/variant隔離與prefs schema fixture通過；瀏覽器互動及 Windows／pywebview 未測。

## 4. 整批實作順序（不可跳關）

1. **基準鎖定：** 重新確認 main/audit、FIX8、唯一 source、Builder、版本與 schema 版本。
2. **公式與資料規格：** 完成 raw score、display score、有效封頂、提示門檻、54 詞 validator 的明確契約。
3. **純函式測試：** 建立角色／variant fixtures，涵蓋公式端點、門檻、NaN／Infinity、缺欄、超限與未知欄位。
4. **資料安全修正：** 先實作讀取驗證、來源仲裁、寫入佇列、錯誤回報、flush 與備份／回復。
5. **面板／W0 修正：** 依 schema 相容性保留手動值，W0 不得意外重設；跨角色隔離。
6. **產品主程式整合：** 僅修改唯一主程式；每個工作包分開 commit，保留可回退點。
7. **瀏覽器與桌面驗證：** 靜態／fixture／瀏覽器／Windows／pywebview 分層記錄。
8. **交付與發布：** 完整 HTML、適用的嵌入版、來源 SHA、產物 SHA-256、測試紀錄；網站發布另行驗收。

## 5. 必須維持的安全原則

- 不覆寫 v70 FIX8。
- 不建立平行產品 HTML；v71 唯一主程式維持 `shared/app/ZZZ54Score_v70_Source.html`。
- 不把 `keep` 無差別套用所有切換；欄位 key 相同不是語意相容證明。
- 不把未知／損壞存檔清理成空資料後自動回寫。
- 不把不同來源的舊資料混合後直接覆蓋；先驗證、仲裁、備份、再寫入。
- 不以 13 項合成測試或靜態掃描宣稱存檔安全、Windows 穩定或產品驗收完成。
- 不 merge／rebase／force push，不部署 Google Sites，不發布未核准版本。
- 所有玩家資料測試使用合成資料，不讀取或外傳真實玩家存檔。

## 6. 本輪結論

目前已完成的是：Repository 基線重核、既有 78 份 testing 文件清點、WP-15／WP-27 證據邊界重核，以及整批工作包集中登錄。

目前尚未完成的是：產品 HTML 修正、Builder 修正、完整公式與 schema 驗證、瀏覽器／Windows 實測、正式交付與發布。

**不得填寫整體完成百分比。** 現有資料沒有經負責人核定的完整測試案例分母，也尚未完成所有工作包的執行；以文件數或已知問題數計算百分比會造成假進度。

## 7. 下一個實際交付目標

下一步優先完成 WP-07 剩餘來源仲裁、linked/native flush 與故障注入；同時將 60 Agent／62 Variant 欄位 schema 套入逐入口相容回歸。公式／提示工作包持續獨立處理，不把靜態盤點視為驗收。


## 8. 2026-12-19｜WP-07／WP-08 第一批實作更新

本輪實際修改（均在 audit branch，未發布）：

- Builder `load_save()`：讀檔例外改為記錄後拋出 RuntimeError；檔案不存在回傳 None，避免讀取錯誤被偽裝成空存檔。
- Builder 存檔相關 JSON 解析：改用嚴格 JSON parser，拒絕 NaN／Infinity／-Infinity。
- HTML `sanitizeTeamSlots()`：統一驗證 JSON import、localStorage、native hydrate、share restore 的三個 team slots；拒絕非有限數值與非法 m/w 範圍。
- linked JSON：root／Box 驗證通過才綁定寫入目標；驗證失敗顯示錯誤，不再繼續宣稱成功綁定。
- linked JSON autosave：新增 Promise chain 序列化實際寫入，降低舊 payload 晚完成覆蓋新 payload 的風險。
- 新增 AST production-method 測試檔：`docs/testing/2026-12-19-v71-wp15-production-save-guard-tests.py`；已擴充完整存檔結構、未知版本、非法 Box/prefs/teamSlots/W0 map 及拒絕覆寫案例。
- 新增實作紀錄：`docs/testing/2026-12-19-v71-wp07-wp08-save-guard-first-implementation.md`。

驗證：
- v71 HTML inline scripts：V8 編譯 2/2 通過。
- teamSlots sanitizer：7 組合成案例 7/7 通過。
- Builder save guard 隔離方法鏡像測試：8/8 通過；此結果不是 AST production-method 測試，也不是 Windows 實機驗收。
- AST production-method 測試檔已提交，尚未在本執行環境直接執行。
- pagehide／關閉 flush、localStorage 損壞保護、完整存檔 schema、Windows／pywebview 實機仍未完成。

本更新不改變 WP-07／WP-08 整體狀態：仍為進行中。


### WP-07／WP-08 追加收斂（2026-12-19）

在第一批實作後追加：
- localStorage Box parse/root/record 異常時啟用 recovery block，阻止 browser／native autosave 覆蓋原始 Box；有效匯入或合法 native hydrate 才解除。
- native hydrate 嚴格要求 root object + Box object，完整 hydrate 成功後才標記讀取成功；invalid native payload 不觸發 native writeback。
- 一般 JSON import 拒絕未知 root object、錯誤 Box 型別及非空但無法辨識的 Box。
- linked full payload 匯入補上 portraits 還原。
- 最新 inline script V8 syntax compile 2/2 成功。
- 本追加仍未覆蓋 prefs/notes/portraits 各自損壞保護、close/pagehide flush、完整 schema、Windows／pywebview 實機。


## 2026-12-19 第二輪執行追加（WP-07 / WP-08）

- 已完成：Builder 對存檔 JSON 使用 strict parser，拒絕 NaN / Infinity；native read I/O error 不再偽裝成空存檔。
- 已完成：唯一產品 HTML 增加 notes / portraits / prefs 損壞讀取封鎖；任何區塊無法安全讀取時，暫停完整 native / linked payload 寫入。
- 已完成：完整匯入及 linked JSON 綁定對明確存在但型別錯誤的 notes / portraits / prefs 欄位拒絕處理。
- 已完成：teamSlots 嚴格數值驗證。
- 已完成：AGENTS 執行期 schema 展開，60 Agent／62 Variant／245 欄位實例；只有 Miyabi m0/m2、Yixuan m0/m1 兩組多 variant，四方向 key/label/unit/step 相同。已加入 C1 保留白名單及超新上限保留原值警示。
- 已確認：ER 欄位 unit 17 筆為 `/s`、3 筆為空，暫列待核定；`pen` 與 `pen_p` 不混用。
- 已完成：同角色同 variant 的 W 變更、W0 tier、W0 custom preset 與 apply 四個操作改採 `keep`，符合 C0 欄位定義不變原則；不再將手動面板值重設成 max。跨角色不沿用；兩組已知 M variant pair 已有欄位逐欄比對與 C1 保留。
- 靜態驗證：產品 HTML 兩個 inline script 均可編譯；抽取正式 sanitizeTeamSlots 執行 9 組合成案例，9/9 通過。
- 已新增可重跑測試：`docs/testing/2026-12-19-v71-wp07-html-save-guard-static-tests.mjs`、`docs/testing/2026-12-19-v71-wp15-production-save-guard-tests.py`。
- 已完成：Node 測試檔語法編譯檢查，並在 V8 重跑核心邏輯（inline scripts 2/2、teamSlots fixtures 9/9、Box/notes/portraits/prefs section schema fixtures 24/24、C1 變體 pair 4/4、same-variant keep 呼叫點 5）。
- 尚未實測：Node CLI 在 Repository 工作目錄執行、Builder AST 測試實際執行、瀏覽器 localStorage 故障注入、linked JSON 真實寫入競速、pywebview / Windows、關閉 flush、Google Sites。
- 執行紀錄：`docs/testing/2026-12-19-v71-wp07-save-protection-second-pass-result.md`。
- 產品 HTML Blob SHA：`aa35eb6596859d568702870928ca42e8cc2f4d46`；Builder Blob SHA：`f564865e5bbf68e3ced55860520abd02db6f0003`。
- 本次追加不代表整批結案；其餘 WP 仍依原登錄逐項關閉，不宣稱整體百分比。


## 2026-12-19｜WP-08 搬遷回復保護追加

- 已修正：舊存檔搬遷目的檔 SHA-256 驗證失敗時，若原目的檔有備份，先驗證備份 SHA 再原子還原。
- 已修正：備份還原失敗時，嘗試隔離 active destination；首次搬遷無舊目的檔時，隔離未驗證目的檔，不讓下次啟動直接讀取。
- 新增正式 Builder AST 回歸測試：`docs/testing/2026-12-19-v71-wp08-migration-rollback-tests.py`，涵蓋既有目的檔還原、首次搬遷隔離、還原失敗隔離、正常搬遷。
- 尚未執行該 Python 測試檔；Windows／portable／LOCALAPPDATA 實機搬遷尚未驗收。
- Builder Blob SHA：`f564865e5bbf68e3ced55860520abd02db6f0003`。
- 執行紀錄：`docs/testing/2026-12-19-v71-wp08-migration-rollback-implementation.md`。


## 2026-12-19｜WP-07 Box schema 與 WP-08 rollback 再追加

- Box record validator 已套用至 localStorage、native hydrate、JSON import、linked JSON；驗證 agent id、record object、owned/pct/m/w 型別與範圍、拒絕未知 record 欄位。
- native hydrate 的 PREFS_KEY 直接寫入已受 `prefsStorageReadBlocked` 保護；損壞 prefs 不會在 finally 被預設值覆蓋。
- 完整玩家存檔匯入會套用經驗證的 prefs；notes／portraits／prefs 各自通過對應 validator 才解除封鎖。
- 合成資料驗證：Box／notes／portraits／prefs／full-payload schema fixtures 24/24；teamSlots 9/9；C1 變體 pair 4/4；inline script compile 2/2；prefs 寫入守門 2/2。
- WP-08 搬遷 SHA 核對失敗時，有備份則先核對備份再還原；無舊目的檔或還原失敗時隔離未驗證 destination。
- 新增 `docs/testing/2026-12-19-v71-wp08-migration-rollback-tests.py`，尚未實際執行；Windows / portable / LOCALAPPDATA 實機搬遷仍未驗收。
- 最新產品 HTML Blob SHA：`aa35eb6596859d568702870928ca42e8cc2f4d46`；Builder Blob SHA：`f564865e5bbf68e3ced55860520abd02db6f0003`。


## 2026-12-19｜完整 native payload schema 再追加

- 新增 `isValidDesktopPayload`：完整驗證 root keys、Box records、notes、portraits、prefs、lang 等欄位；native hydrate、完整 JSON import、linked full JSON bind 共用此 gate。
- 未知 root 欄位或任何已知區塊格式錯誤時，拒絕整份 full payload；避免只還原可辨識部分後把未知資料靜默丟棄。
- Native hydrate 的 PREFS_KEY finally write 只有在 `prefsStorageReadBlocked === false` 時執行；不再繞過 prefs corruption guard。
- V8 合成驗證：Box／notes／portraits／prefs／full payload schema 24/24；兩個 inline scripts compile 2/2；prefs direct-write guard 2/2。
- 最新產品 HTML Blob SHA：`aa35eb6596859d568702870928ca42e8cc2f4d46`；Node regression script Blob SHA：`461fb85b331f91d491f69d303960a186d1921753`。


## 2026-12-19｜WP-07 / WP-10 close-time flush 追加

- HTML 新增 `flushPendingSaves()`，關閉前排入最新 native / linked JSON payload，等待 native write chain 與 linked write chain 完成並檢查結果；pagehide 另做 best-effort。
- Builder 新增 `flush_window_saves_before_close()`，接入 pywebview `window.events.closing`；等 JS flush callback，最多 12 秒，未確認成功即取消關閉，避免未寫完就退出。
- V8 抽取並執行正式 flush 函式 mock：成功、native write fail、linked write fail、資料封鎖、shared snapshot 共 5/5 通過。
- Node regression script 全部測項在 V8 mock host 執行通過；Python AST close helper 測試已新增但未實際執行。
- 尚未驗證：真實 Chromium／pywebview callback、Windows 關閉流程、WebView2、實際檔案系統權限與關閉競速。
- HTML Blob SHA：`aa35eb6596859d568702870928ca42e8cc2f4d46`；Builder Blob SHA：`f564865e5bbf68e3ced55860520abd02db6f0003`。
- Node test Blob SHA：`50571cc2c9b73381f7eb673fc4cc9be49035a17a`；Python test Blob SHA：`8bea71973d3251b13a169893c088f5202df4dbec`。


## 2026-12-19｜WP-02／WP-03／WP-05 連續修正追加

- W0 custom 新增 `w0ByVariant` prefs map，以 `agentId::variantId` 為 key，分別保存 tier、preset、presetName、delta；切換 agent／variant 時載入對應狀態，不再共用單一全域 custom state。
- W0 map validator 只接受實際存在的 agent/variant；delta key 必須存在於該 variant.fields，數值必須為有限數字且受長度／數量上限限制；native、linked、browser prefs hydrate 皆經共同 prefs validator。
- CRIT 提示新增共用狀態函式：低於100%明示未暴擊風險；超過100%列出溢出量並明示超額不加收益、不直接扣分；剛好100%才顯示精準滿百。
- 修正通用強攻、星見雅 M0/M2、儀玄 M0/M1、命破共用工廠、葉瞬光與洛克茜提示；洛克茜暴率與3.12回能拆開判斷，避免只滿一項卻宣稱全部達標。
- 鋒御挽晝／克拉蕾200%二次銳暴門檻由198%容忍判定改為精確200%，並明示差距／超額；超出／超額提示會觸發警告樣式。
- 修正葉瞬光與奧菲絲靜態描述：進戰100.6%／100.4%是溢出，不再稱「不溢出」；星見雅與儀玄描述亦改為符合加成後的實際數值。
- Regression harness 加入W0隔離、W0 schema、CRIT低於／剛好／超過100%、200%二次銳暴邊界、超額警告與靜態描述檢查；在V8 mock host執行通過，inline scripts compile 2/2。
- 本輪產品 HTML Blob SHA：`bdd68c504458e0b314320c9d77e0943708a9bd92`；Node regression test Blob SHA：`c3072c70906c153c996de09ef711d81b688fc6e4`。
- 本輪尚未完成：真實瀏覽器互動、玩家資料往返、Windows／pywebview實機；W0 delta依據、各角色公式外部依據及其他複合提示仍需整批核對。

- 追加發現並修正：W0 role presets 可能包含當前 agent/variant 不具備的欄位（例如防護 preset 的 imp、支援 preset 的 pen_p、強攻 preset 的 er）。原先全域欄位 allowlist 會把這些 key 寫入 prefs，與精確 variant validator 衝突。現改為保存前只保留 active variant.fields 的 delta keys，並新增「角色 preset 含不支援欄位」回歸案例。


## 2026-12-19｜WP-08 Builder 完整結構守門追加

- Builder 的 `_is_valid_player_save_dict()` 已由 root dict + box dict 最小 gate，擴充為結構驗證：root keys、v70 version、Box record欄位與數值、notes、portraits、prefs、teamSlots、W0 context map、delta型別與數值界線。
- Builder 不持有完整 AGENTS registry，因此只檢查 W0 context key 的結構與 delta 型別；agentId／variantId 是否存在、delta key 是否屬於該 variant，仍由 HTML `isValidDesktopPayload/isValidPrefsData/isValidW0ByVariant` 最後守門。
- Python regression test 已加入完整合法 payload、未知 root/version、非法 Box record、notes/portraits/prefs/teamSlots/W0 delta、invalid write 不覆蓋原檔等案例。
- 嚴格 JSON 仍拒絕 NaN／Infinity；`load_save()` 的 missing 與 read error 保持不同結果；atomic replace 流程未改。
- 本輪 Builder Blob SHA：`6a7bffbd7e2ecb4630e253112a3dbd23766fd0d1`；Python regression test Blob SHA：`b2f1155c02e5821cb5b897c29bd9dce2c09bad6d`。
- Node V8 regression harness（對最新 HTML）通過；Python AST production-method test 已擴充但尚未在實際 Python／Windows Builder 環境執行；不可把鏡像邏輯檢查當成正式測試通過。

- 追加 WP-07 修正（2026-12-19）：native hydrate 讀取失敗／JSON無效時，finally 區塊先前仍會將記憶體中的 Box/prefs 回寫 browser localStorage，可能破壞瀏覽器端原有復原副本。現已將 localStorage 回寫與 native sync 全部置於 `nativeSaveReadOk` 成功閘門內；native read error、timeout、parse/schema fail 不會回寫 browser recovery data。測試新增4項守門斷言，V8隔離回歸腳本通過。
- 最新 HTML Blob SHA：`401e354f30bbeafe6fdc943f8714c2515ef09ea8`；最新 regression script Blob SHA：`c3072c70906c153c996de09ef711d81b688fc6e4`。
- 此測試仍屬 V8 隔離／靜態 harness，不等同真實 Chromium、pywebview 或 Windows 檔案系統故障注入。

## 2026-12-20｜WP-20 Linked JSON 空白目的地初始化防護追加

- 重新核對最新 audit branch 與 main：audit 相對 main ahead 287、behind 2；merge base `cbe7fb3cc7103749773ecb3d8c2656efff41a042`。不合併、不 rebase、不 force push。
- 最新主程式先前 Blob SHA：`401e354f30bbeafe6fdc943f8714c2515ef09ea8`；本次修改後 Blob SHA：`57400893fbea75c615c0396bd3c8e4c6f0767160`。
- 發現目前 linked JSON 寫入已具備 `linkedFileSaveChain` 序列化佇列，舊稽核文件「完全沒有 chain」的敘述已過時；但選取空白檔案仍會直接把 handle 綁成寫入目標，隨後將目前資料寫入，缺少明確初始化確認。
- 修正：空白 JSON 檔在綁定前顯示確認，明確告知會以目前畫面玩家資料初始化；取消即不設定 `linkedFileHandle`、不排程寫入。非空 JSON 仍須通過原有 JSON／Box／完整 payload schema 驗證。
- Regression harness 新增空白檔確認必須早於 handle 綁定的斷言，以及 linked write chain 存在的斷言。V8 隔離執行：2 個 inline scripts parse、9 個 teamSlots fixtures、4 個 C1 pairs、5 個 same-variant keep callsites 均通過；新增 linked JSON 靜態守門亦通過。
- Regression test Blob SHA：`60667ab076c8bbbc0b64f2c92b23716ace97f008`；HTML Blob SHA：`57400893fbea75c615c0396bd3c8e4c6f0767160`。
- 本次 commits：`dd9b8747b1decbd2a4d8158929b2de9dd69f9cfa`（HTML）、`67cd0163fa3c335b65c2a0bc59f620345d6a91ef`（regression）。
- 驗證界線：以上是 GitHub 實際檔案的 V8 mock-host／靜態回歸執行，不是 Chromium File System Access API 或 Windows pywebview 實機；未驗證真實檔案 SHA 往返、延遲寫入競態、關閉時 flush。Native hydrate 的全欄 staging／rollback 與 localStorage corrupt 原始值保留仍未結案。

- 第二輪修正（2026-12-20）：非空 linked JSON 即使通過 schema 驗證，也延後到 Box／notes／portraits／prefs 還原流程完成後才正式指派 `linkedFileHandle`；若還原流程拋錯，該檔案不會成為後續自動保存目的地。空白檔仍須先取得明確初始化確認，再啟用 handle。
- 第二輪產品 HTML Blob SHA：`123318d30c7c8fe49e8ba424a2a795a5c414b592`；回歸腳本 Blob SHA：`1322ead33d9a3ee7f6ecb68859496bc2205f6fc5`。
- 第二輪 commits：`7dfc57af930c3208e52e4e38ed09eb0498832562`（延後 handle 啟用）、`20becb9d8518d3a5e65561d46c9d2a5885e3aabe`（增加回歸守門）。
- 更新後 V8 mock-host regression 再次通過：2 個 inline scripts parse、9 個 teamSlots fixtures、4 個 C1 pairs、5 個 same-variant keep callsites；新增 linked blank-file 與 delayed-handle 靜態斷言通過。這仍非真實瀏覽器／Windows 實機驗收。

## 2026-12-20｜Native hydrate 原子 staging／回復與多來源衝突政策

### 正式資料來源優先序（此版本採用）
1. 啟動時先讀取 Browser localStorage 作為可用的復原快取；每個區塊獨立驗證，損壞區塊保留原始字串並設定 write-block，不可靜默清空後覆寫。
2. Native 存檔存在且完整通過 root、Box、notes、portraits、prefs 驗證時，Native 為桌面版權威來源；所有區塊先 staging/sanitize，再一次進入記憶體套用流程。缺少 optional 區塊沿用已驗證的 Browser 快取；若 Browser 對應區塊損壞，保留其 blocked 狀態，不允許整包 Native 寫回覆蓋該損壞快取。
3. Native 檔案不存在（Python `load_save()` 明確回傳 `None`）才屬首次初始化：Browser 快取所有區塊均健康時，才允許 Browser → Native 初始化；任一區塊損壞則暫停初始化並保留原始資料。
4. Native 讀取例外、timeout、JSON/schema 無效，均不是「不存在」；保留 Browser 畫面資料，不對 Native 寫入。
5. 使用者手動選擇 Linked JSON 時，該檔案為本次明確選定的還原來源；完整驗證及還原成功後才啟用該檔案 handle。空白檔案需使用者明確確認初始化。綁定後寫入沿用單一 Promise chain 序列化，避免舊 payload 逆序覆蓋。
6. 任何來源都不以時間戳自動猜新舊；不做跨來源靜默合併。Native 的 optional 區塊 fallback 至 Browser 是舊格式相容／保留既有資料策略，不是版本衝突解決。未來若需自動同步多裝置，必須另訂 revision/hash 與使用者可見衝突處理。

### 本次實作
- Native hydrate 改成先驗證完整 payload，再 staging Box、notes、portraits、lang、prefs；完成所有 sanitize 後才開始修改 live state。
- 在 live state commit 前快照 Box、notes、portraits、語言、storage-block flags、字體設定與 state；若 prefs apply／render 發生例外，回復快照並重新套用舊畫面狀態。
- localStorage recovery cache 寫入移到完整 prefs apply 成功之後；任何 staging/apply 失敗不會先寫入部分資料。
- 首次 Native save 不存在時，只有四個 Browser 區塊全部健康才會初始化 native；任一損壞即停寫並提示，避免將空物件當成玩家資料。
- Python Builder 實際 `load_save()` 已確認：檔案不存在回傳 `None`；讀取例外 raise RuntimeError。因此上述首次初始化判斷有 Python 端語意依據。
- HTML Blob SHA：`5ce18446a322eb029f6d8252d5fb69f1a5a7b60a`；回歸腳本 Blob SHA：`9887677092bd8337ef4173d1ac5636d4ed62e102`。
- Commits：`05e736eeb5c0f8abdbb8f3dbc9fdb8e73d7402c1`（staging）、`eb427d7908f31ab9b8c67780c218ca7a6762553e`（rollback）、`508af0f2439a2aadc8f7d38e08f67054261ff4cb`（staging/rollback regression）、`c7917731f82adfe1fff0586eb6a137914284e1ce`（prefs guard regression）。
- V8 mock-host regression：2 inline scripts parse、9 teamSlots fixtures、4 C1 pairs、6 same-variant keep callsites，全部 PASS。Native hydrate staging、rollback、absent-file gating 與 Linked JSON 綁定順序靜態斷言 PASS。
- 驗證限制：尚未執行真正瀏覽器 localStorage corruption/reload 測試、pywebview Windows 實機、檔案系統損壞／鎖定／磁碟滿壓力測試。這一批不得標示為完整實機驗收。

### 後續補強：Linked JSON 原子還原與 Browser 損壞字串保留（2026-12-20）
- Linked JSON 非空檔案現在先 staging Box、notes、portraits、lang、prefs，建立原始記憶體／state／storage flags 快照；所有還原與畫面套用成功後才寫 Browser recovery cache、啟用 linked handle。套用或 render 發生例外時回復原始記憶體與畫面狀態，不會留下半套用資料或把來源檔綁成自動寫入目標。
- Native hydrate 進一步保存 Browser 初始損壞 flags。即使 Native payload 有效，也不會自動清除 Browser corruption flag 或覆寫對應損壞的 localStorage 原始字串；健康區塊才允許更新 recovery cache。只要任一 Browser 區塊仍損壞，Native 自動寫入同步保持暫停並提示使用者先匯入有效備份修復，避免把未知損壞資料當成空值。
- Linked JSON 若明確提供有效對應區塊，可修復該區塊；未提供的損壞區塊仍保持 write-block，不會因為只匯入 Box 就解除其他資料保護。
- 最新 HTML Blob SHA：`790b39783e6c12763b48b54b4007f4d121ae8a95`；Regression Blob SHA：`8c4cafddd8be05aad4c742eff9d3da29bc6e63d1`。
- Commits：`4dcdf35c9ae72260aca676397603511cb04ba188`（Linked staging/rollback）、`d24d0a56db678f2506748493c91d85d6e98983ee`（Linked regression）、`51059851d8900649a7630a07760d8b4f3c3bf839`（keep-callsite regression）、`9224319d98ebd6c126ffd433d2bb1be01d8f8163`（保留 Browser corruption 原始字串）、`1341426e5c7018c0973f918ac7d367223ecc7a02`（corruption regression）。
- 最新 V8 mock-host regression 再次 PASS：2 inline scripts parse、9 teamSlots fixtures、4 C1 pairs、7 same-variant keep callsites；包含 Native staging/rollback、Browser corruption flags、Native first-run gating、Linked staging/rollback、Linked handle 延後啟用與序列化佇列靜態守門。
- 狀態界線：程式碼與隔離回歸已完成；尚未完成真正 Chromium localStorage corruption/reload、File System Access API 多次快速寫入／關閉、Windows pywebview 多來源還原實機驗收。不得標示整個存檔系統已完成實機驗收。

### 再補強：手動 JSON 匯入原子化與逐區塊修復（2026-12-20）
- 延伸檢查發現：手動 JSON 匯入舊流程雖然先驗證 JSON schema，卻先改寫 userBox／notes／portraits，再呼叫 prefs apply；若 apply 或 render 失敗，可能留下部分套用。另有 prefs apply 回傳值未檢查的風險。
- 現在手動匯入先 staging Box、notes、portraits、lang，快照原始資料、storage corruption flags、字體設定與 UI state；所有套用及 render 成功後才寫 Browser recovery cache。失敗會回復原始記憶體與 UI。
- 匯入只修復該檔案實際提供且通過驗證的區塊；例如 Box-only 匯入不會解除損壞的 notes／portraits／prefs write-block，也不會覆寫其原始 localStorage 字串。所有區塊都健康後才恢復完整 Native 同步。
- Linked JSON 完整匯入若含有效 prefs，現在明確解除 prefs corruption guard；未提供的其他損壞區塊仍維持保護。
- 最新 HTML Blob SHA：`d7fd86cfa1c290c980105980060df74cc329b4de`；Regression Blob SHA：`51d5d915eaa4733863d79d5efe5608caac79d7d8`。
- Commits：`48d122f205f74ccc65c0f6162f389b9dba33d39d`（Linked prefs repair）、`53cdbe3b7bfc293253bc7c5664063de205ccdfcb`（Linked prefs regression）、`bc0ddd1ddd8ba8a6988aacad93b875d34c1e7339`（manual import atomic staging/rollback）、`7ac2fb9ade143046496b0312693143d8a2a8b37a`（import regression）、`08823185d8bf2e543f799d72e37578d4a88b48ad`（keep-callsite regression）、`6b50062967e1bebf8b23b752e0d193f2bea1f83d`（prefs write regression）。
- V8 mock-host regression PASS：2 inline scripts parse、9 teamSlots fixtures、4 C1 pairs、8 same-variant keep callsites；新增 manual import staging／rollback、逐區塊修復與 prefs write 順序守門。
- 尚未進行 Chromium 實機 localStorage 損壞重載及 Windows pywebview 真實檔案流程驗收。

### 關閉排空 fail-closed 補強（2026-12-20）
- 檢查 Builder 關閉流程時發現：Python `flush_window_saves_before_close()` 在 HTML 未成功註冊 `window.__ZZZ54_FLUSH_SAVES` 時，舊 JavaScript fallback 回傳 `true`，可能把「flush hook 不存在」誤當成「已成功排空」。
- 已改為 hook 不存在就回傳 `false`；Builder `window.events.closing` 因而取消關閉並記錄 `EVENT_CLOSE_FLUSH_BLOCKED`，不會把未確認狀態當成成功。
- WP15 正式 Python 測試腳本新增對 JS fallback 必須為 `: false`、不得含 `: true` 的來源斷言。測試腳本已更新，但本輪未能在真實 Python 3.15／Windows pywebview 環境執行，不能標示該測試 PASS。
- Builder Blob SHA：`d60179ab9b2b5407ac003dc6bffc70e686f6c755`；WP15 test Blob SHA：`0446d30d06636327f8e0adf9a632541a23306a6a`。
- Commits：`2c15fedb29b0f326e7af921569649ccd1fcca201`（fail-closed）、`c2a727e1c2e1705e2a2df8238b0c59c58781f53d`（WP15 regression）。

### WP15 擴充：Portable migration production-method fixtures（2026-12-20）
- WP15 Python 測試腳本擴充 AST 抽取正式 Builder 的實際遷移函式：`_atomic_write_verified_bytes`、`read_migration_state`、`write_migration_state`、`evaluate_legacy_migration_status`、`copy_and_verify_legacy_save` 等；仍不匯入 Windows UI／pywebview 依賴。
- 新增 5 個合成暫存檔測試：目的檔存在時拒絕覆蓋、首次搬遷並核對 migration state/hash、覆蓋前備份內容與 SHA、搬遷後目的檔遭修改可偵測 hash mismatch、migration-state 寫入失敗時明確回報 copy 已完成且保留來源。
- 測試檔 Blob SHA：`f30f9c3dc0bbec45ca94c85ab0088facd651deee`。此為測試程式碼新增，尚未在 Python 3.15／Windows 實機執行；未標示 PASS。
- 最新 Builder Blob SHA：`d60179ab9b2b5407ac003dc6bffc70e686f6c755`；關閉 flush fail-closed 的 WP15 斷言已納入同一測試檔。

### 搬遷目的檔讀取／備份失敗 fail-closed 補強（2026-12-20）
- 新檢查發現 copy_and_verify_legacy_save() 在目的檔讀取或覆蓋前備份建立失敗時，例外會直接逸出，沒有明確可辨識的結果狀態。
- 已補上 destination_read_failed 與 destination_backup_failed；兩種情況均在目的檔寫入前返回，保留來源，不會進入覆蓋流程。備份失敗時一併回報目的檔 SHA 與保留狀態。
- WP15 新增兩個合成故障注入案例：目的路徑不可讀（以目錄代替檔案）及備份 writer 拋錯；測試檔另修正 3 處誤寫的字面 \\n，恢復為真正換行，避免 Python 語法解析失敗。
- 本次程式與測試檔尚未在 Python 3.15／Windows pywebview 實際執行；只完成來源修改，不能標示 PASS。

### WP-15 搬遷備份故障防護與測試檔語法修復（2026-12-20 追加）
- Builder 已補目的檔讀取失敗狀態 destination_read_failed、備份建立／驗證失敗狀態 destination_backup_failed；兩者均在寫入目的存檔前返回，來源保留，目的檔不進入覆蓋流程。
- WP-15 測試新增目的檔讀取失敗與備份 writer 故障注入兩例，目前測試方法共 24 個；這是案例數，不代表已執行或通過。
- 額外修正 WP-15 測試檔 3 處字面反斜線+n，避免 Python 原始碼語法錯誤。重新讀取確認 literal backslash-n 數量為 0；尚未以 Python 3.15 執行 AST parse 或 unittest，不能標示 PASS。
- Builder Blob SHA：a54a223f6728a0a89d06b3b97fec646f521b13e6；WP-15 測試 Blob SHA：e6a77b256e92927b3b41673de47a89c3667d6a7b。
- Commits：7b94ff2e3006920c2320c258cc918447e9658b08（Builder fail-closed）、1e14256ad7b29439ccb8ab19e41a8605e207d8ba（新增故障測試）、a9d32eec8421e72fb97e5da9ffdef7e5f2f672ed（修復測試檔換行）。
- 存檔 queue 靜態追查：Native 與 Linked 各自使用 Promise chain 串行化；flush 會清除延遲 timer、補排 Linked 最新 payload，再等待兩條 chain 並檢查結果。未發現明確的 chain 自我等待／循環等待；pywebview closing callback 是否在實際 Windows UI thread 上造成阻塞，仍須 Windows 實機驗證。

### 多條件角色變體提示修正（2026-12-20）
- 重新核對 F-217 原始案例，確認 Robin hp6、Roxy king4、Chinatsu atk6 三處舊提示仍會在必要條件不足時宣稱整段達標。
- Robin hp6 現分成 26,000 基礎生命滿拐、32,500 的 140% 追擊生命加成上限兩階段；中間區間明示差距，不再提前宣稱追擊倍率拉滿。
- Roxy king4 現分開檢查局外暴率 76% 與回能 2.88；任一未達均獨立提示，不再固定宣稱兩者皆達標。
- Chinatsu atk6 現分開檢查攻擊 3,500 與回能 2.00；攻擊達標不再掩蓋回能不足。
- WP07 regression 新增三個變體的靜態門檻與文案斷言；需重新執行 regression 才能標示測試結果。本次尚未執行 Chromium／遊戲內驗收。

### 多條件提示修正後的 regression 結果（2026-12-20）
- 更新後 WP07 regression 已用 V8 mock-host 實際執行，結果 PASS；包含 inline script parse、既有 teamSlots／C1／W0／存檔保護斷言，以及本輪 Robin hp6、Roxy king4、Chinatsu atk6 三個新變體提示守門。
- WP07 regression Blob SHA：19f6981b0653140859542c2bdc4219132bcad923；v71 HTML Blob SHA：ade36b6251eb25b0f438afcbcda356925e8a3052。
- 此結果只代表 V8 mock-host 中的 JavaScript parse 與靜態／合成斷言通過，不代表 Chromium、File System Access API、Windows pywebview 或遊戲內驗收。
- 相關 commits：be381fc3503904b1b30128523c06d07368e070f7（HTML 三變體提示修正）、440b6c27d8d0dbe3d4822067e53e9f2cdc854e59（WP07 regression 新增斷言）。

### 支援角色多門檻提示再修正（2026-12-20）
- 妮可計分／benchmark 回能目標為 2.88，舊提示卻以 2.50 判定達標；已統一為 2.88，並避免僅依面板回能就宣稱實戰減防／聚怪覆蓋率完整。
- 蒼角提示原本只檢查 2,500 攻擊，未提示 2.16 回能與 220 異常精通；現拆成攻擊、回能、精通三項獨立狀態。
- 潘引壺提示原本只檢查 3,000 攻擊，未提示 2.16 回能與 13,500 生命；現拆成攻擊、回能、生命三項獨立狀態。
- WP07 regression 新增三個支援角色的門檻一致性斷言；尚待本輪重新執行。

### 支援角色多門檻提示 regression 結果（2026-12-20）
- 更新後 WP07 regression 已再次以 V8 mock-host 執行，結果 PASS；涵蓋妮可 2.88 回能基準、蒼角攻擊／回能／異常精通、潘引壺攻擊／回能／生命三組獨立提示守門，以及前輪三個角色變體修正。
- WP07 regression Blob SHA：4465c7982966e2e8a1ed9e7b2c23d358711c16d7；v71 HTML Blob SHA：4bedd3446245601124a463b27c1a891b5f1d8cef。
- 此為 V8 mock-host JavaScript parse 與靜態斷言結果，不代表瀏覽器或遊戲實機驗收。
- WP15 環境盤點：目前可用本機 Python 為 3.13.5，非專案要求的 Python 3.15；Container 對 raw.githubusercontent.com DNS 解析失敗，無法將 GitHub 上的完整 Builder／WP15 檔案拉入本機執行。Repo 分支未設 `.github/workflows` 目錄，沒有可用的專案 CI workflow 代跑。故 WP15 24 個案例仍未執行，不能標示 PASS；Windows／pywebview 與 Chromium／File System Access API 仍待實機驗收。

### 異常／擊破／防護提示門檻再校正（2026-12-20）
- 維琳娜計分公式的回能轉化上限為 2.88，舊 notes 卻在 2.85 就顯示吃滿；已改為 2.88，與 score、field、benchmark 對齊。
- 波可娜 notes 區分山大王 4 件套 50% 全隊暴傷觸發門檻與 55% 個人暴率參考上限，避免把觸發門檻誤當個人滿配。
- 賽斯 notes 拆分 2,850 攻擊護盾參考、2.04 回能與 240 個人異常精通；另明示核心技 +100 異常精通屬技能效果，不以面板精通欄位判定。
- WP07 regression 新增三項守門，待本輪執行。

### 擊破／支援角色多門檻提示擴充（2026-12-20）
- 萊卡恩、珂蕾妲、青衣、萊特：從單一衝擊力提示擴充為逐項提示攻擊、暴率、暴傷及穿透參考基準；衝擊力仍獨立判定。
- 橘福福：攻擊 3,400、山大王 50% 觸發／68% 個人暴率、暴傷 145%、衝擊 165、穿透 27 分項顯示。
- 南宮羽：掌控 211、精通 410、攻擊 2,259、穿透 54 分項顯示；提醒專武掌控加成需依實際裝備確認，不再無條件宣稱已補滿。
- 盧西婭與千夏：保留生命／攻擊滿拐提示，補上回能及個人雙暴補傷參考，不再讓加權欄位沒有狀態說明。
- WP07 新增以上角色的合成門檻 fixture；尚待執行。

### 本輪多角色門檻提示擴充與驗證（2026-12-20）
- 維琳娜：回能提示門檻由 2.85 修正為與計分轉化一致的 2.88。
- 波可娜：明確區分山大王 4 件套 50% 全隊暴傷觸發門檻與 55% 個人暴率參考上限。
- 賽斯：攻擊 2,850 護盾參考、回能 2.04、個人異常精通 240 分開提示，並說明核心技 +100 精通為技能效果。
- 擊破：萊卡恩、珂蕾妲、青衣、萊特逐項顯示衝擊／攻擊／暴率／暴傷／穿透參考。
- 支援／擊破：橘福福逐項提示攻擊、山大王觸發與個人暴率、暴傷、衝擊、穿透；南宮羽逐項提示掌控、精通、攻擊、穿透，並提醒專武加成需實際裝備。
- 支援：盧西婭、千夏新增回能與雙暴補傷狀態，避免只有生命／攻擊提示。
- WP07 regression 已以 V8 mock-host 執行 PASS：1,232 個 assert checks；2 inline scripts parse、既有存檔／W0／C1／teamSlots 與新增多角色 fixtures 通過。
- HTML Blob SHA：bf7cdd9490dc5140535d670f19509b37b6454f26；WP07 Blob SHA：c75500769f9eb7e76d9e58f8bcd99099b64318df。
- 本測試仍是 V8 mock-host，不代表 Chromium、File System Access API、Windows／pywebview 或遊戲內驗收。WP15 Python 24 案例仍未執行。
- 本輪主要 commits：cddef0a90156d964918ec64a5782ae2cc18a008f（維琳娜／賽斯／波可娜）、92af87ef663822793170c83244219b4d247ec73f（盧西婭／千夏）、895370940937a9d9af932e5c51ddd28d401319d2（橘福福）、18226a1c853e7868d571aaadd4c57ae29a94662f（四名擊破）、99c14a8e0b1c52953fcf3c130297ea5e109313fc（南宮羽）、ae885f48ed4766b398e5a97280509386561c97a4（WP07 tests）。


### 強攻回能計分封頂與 bars 顯示分離（2026-12-20）
- 交叉核對 `makeAttackAgent()` 發現奧菲絲與希希芙的局外回能配置參考為 3.74，但計分公式的回能轉攻擊轉化在 3.68 已封頂（+700 攻擊轉化）。原 bars 卻以 `cfg.erReq`（3.74）作為最大值，造成 3.68 已吃滿計分轉化時，進度條仍只有約 98.4%，與 notes「已吃滿 3.68」矛盾。
- 已修正唯一 v71 主程式：回能 bar 最大值改為 3.68，標籤清楚區分「計分轉化上限 3.68」與「54 詞配置參考 3.74」，並保留實際面板數值與超額警示；欄位配置參考 3.74、benchmark 與 +700 轉化公式均不變，沒有把玩家目標強行降到 3.68。
- WP07 新增奧菲絲、希希芙兩組動態 fixture：確認欄位仍保留 3.74、bar 上限為 3.68、bar 標籤區分兩種用途、3.68 與 3.74 的 score 相同、3.68 notes 正確顯示轉化已吃滿。
- 本輪 V8 執行環境直接抽取正式 HTML 的 agent factory 與兩組 production configs，2 個 inline scripts 均成功 parse；兩角色共 10 項針對性動態檢查通過。這是針對性 V8 fixture 執行，不等同整份 WP07 1,232+ regression 全量重跑，也不是瀏覽器／遊戲實機驗收。
- HTML Blob SHA：`fa0397c1faf1764331c4fe2a3f2dbea8fe1a48c5`；WP07 Blob SHA：`41a0a2a74ab76c187c6ace20b9de632cbdfbb87a`。
- Commits：`59eeab2e932dd33e4b7c0e2abab38e76a32e1b94`（HTML bar 修正）、`4127e15825269ab5aef9c58ee201588f3732040e`（回歸測試）。
- 狀態界線：此修正已提交分支並完成針對性 V8 fixture；Chromium／File System Access API、Windows／pywebview、遊戲內實際詞條與外部機制資料仍未驗證。


### 角色／variant 全量執行覆核與 54 詞回歸擴充（2026-12-20）
- 以目前 v71 主程式 Blob `fa0397c1faf1764331c4fe2a3f2dbea8fe1a48c5` 動態載入正式 AGENTS factory，逐一對 60 名角色、62 個 variants 使用各自欄位的合成 0 值執行 score；62/62 均回傳有限分數、無例外，且 bars 數量與輸入 fields 數量一致。
- 另以目前 `ATTACK_CONFIGS` JSON 重新抽取 14 名強攻角色 `sub` 配置描述，逐筆依暴率／暴傷／大攻／小攻／穿透值數字加總；14/14 均為 54 詞。
- 這是程式模型合成輸入的結構與算術檢查，不代表所有 notes 門檻、遊戲 buff 觸發、面板數字來源或實際裝備掉落均已驗證；54 詞槽位存在性仍依 F-210 的既有數學見證，不能擴張成角色面板驗收。
- WP07 新增 62 variants 有限分數／bars 欄位數量一致性守門，以及 14 筆強攻 54 詞加總守門。測試檔最新 Blob SHA：`ca0c7a81e5f30fa4949d1cacbe0b7c681092ccc2`。
- WP07 新增回歸 commits：`453709570c5ba23e729327699c626687fdf9255b`（全量 fixture）、`03ef4990f09c187fc54851893433ba0c81137567`（修正測試 regex escaping）。
- 本輪已在 V8 直接抽取正式 factory 執行 60/62 variants、14/14 詞條算術及奧菲絲／希希芙 3.68／3.74 差異測試；未宣稱整份 Node WP07 測試腳本全量 PASS。
- W0 仍有獨立未結案：`getEffectiveVariant()` 將玩家實際輸入映射為 0+1 基準值後呼叫 base score，現有 notes／固定武器描述可能把映射值誤呈為 W0 實際面板；角色 × 音擎的通用 preset delta 亦未完成全量差值重算。此類需重建實際輸入與計分映射雙資料流，不能只改文案或套一組全職業 delta。


### W0 實際面板／等效評分分離、差值欄位守門（2026-12-20）
- `getEffectiveVariant()` 原本將玩家輸入值按 `ratioMap` 轉成 0+1 等效值後交給 base score 產生 notes；畫面輸入與 bars 則顯示 W0 實際面板。已在 notes 明確區分兩者，並附 `w0Audit.actualValues`、`equivalentValues`、`adjustedKeys`、`mappingApplied` 供測試與診斷。
- 若沒有任何可對應的數值差值，現在明確警告分數仍是未調整的 0+1 參考值，不會冒稱精確 W0 等效分數。
- 跨角色共用的 W0_CUSTOM_PRESETS 會顯示「尚未按角色基礎白值逐一重算」估算警告。UI 同步提示共用預設不是角色專屬精確值；手動輸入差值仍可使用。
- Fusion Compiler 的 +24% PEN Ratio 原本被錯誤映射成 `pen:120`（角色 score 的 `pen` 是平面穿透值，不是穿透率）。已取消這個假換算，改為無數值差值並在預設名稱明示「不折算為穿透值」。未建立獨立 PEN Ratio 計分欄位前不得把兩者混算。
- 全量 W0 rank / weapon 差值欄位檢查發現凱撒 F2P preset 有 `hp:+1200`，但凱撒 score fields 無 HP 欄位，該差值完全不會生效。已移除無效 HP 差值，保留 `imp:-18`。
- W0 regression：3 種映射情境、1 個非 W0 對照、101 個 rank delta keys、80 個 weapon delta keys、30 assertions PASS。涵蓋負差值、正差值、無映射、共享預設估算提示、Compiler PEN Ratio fail-closed、所有 W0 rank/weapon 差值鍵都必須存在於角色 variants fields。
- WP07 regression 以 V8 async mock-host 執行：1,393 assert calls PASS；2 inline scripts parse；既有存檔／W0／C1／角色 notes 等 fixture 通過。此為 V8 mock-host，不是實際 Node filesystem、Chromium、File System Access API 或 Windows pywebview。
- 最新 HTML Blob SHA：`b44f772e4a574de568a7ddcfd26d26a5b43ae8bb`；W0 regression Blob SHA：`f7202d6a6ed4cf454050338e76af2ce0a180b8e2`；WP07 Blob SHA：`071c86e00b53007b005df002a9cc21fc96887fb3`。
- 外部基準核對：Prydwen W-Engine 清單標示 2026-12-02 更新、106 款音擎；Agent Lv.60 stats 標示 2026-12-06 更新。不同角色基礎攻擊差異明顯（例如 Lv.60 凱撒 711、朱鳶 919、希希芙 938），因此固定 `atk:+160/+180/+240` 等跨角色共用差值不能當作精確角色換算。後續需以角色基礎白值＋音擎 Lv.60 白值／副屬性建立角色 × 音擎差值表，再逐一取代通用估算。
- Drive Disc 外部資料：每盤最多 4 副詞條，主詞條與同名副詞條不能同盤共存；S 級單次強化數值包括 ATK% 3%、暴率 2.4%、暴傷 4.8%、穿透值 9、異常精通 9。這支持詞條槽位互斥與每次 roll 算術，但來源頁面最後更新 2024-07-04，需搭配現行遊戲版本資料再次確認後才可作正式封版基準。
- 來源：Prydwen W-Engines（更新 2026-12-02）`https://www.prydwen.gg/zenless/w-engines`；Prydwen Agent Stats（更新 2026-12-06）`https://www.prydwen.gg/zenless/stats`；Prydwen Drive Disks Stats（更新 2024-07-04）`https://www.prydwen.gg/zenless/guides/disk-drives-stats`。
- 尚未完成：43 個通用預設中的固定百分比轉點數值仍有角色依賴性，現階段已明示估算，不得宣稱精確；需要角色基礎白值與每把音擎數值資料逐項重算。公式中的 PEN Ratio、固定攻擊加成、角色被動與套裝觸發條件仍需獨立納入正確計算模型，不能以扁平欄位代替。


### W0 覆蓋率與角色 score smoke 補充（2026-12-20）
- 60/60 個正式 AGENTS 均有至少一條 W0 專屬資料路徑：`W0_RANK_SHIFTS` 或 `WENGINE_STAT_SHIFTS`；其中 8 個 A 級／支援角色由 rank shift 表提供，沒有遺漏成完全無資料的角色。
- 重新對 60 名角色、62 個 variants 各跑一次全零與各欄位 maxVal 合成輸入：124/124 score 呼叫均回傳有限分數，bars 數量等於 fields 數量，無例外。
- 此 smoke 僅確認執行穩定與欄位結構，不代表每個 score 的遊戲公式、係數或門檻都已經外部驗證。


### W0 音擎 tier fallback 防誤判與覆蓋盤點（2026-12-20）
- 重新對照 `W0_ALTERNATIVES`、`W0_RANK_SHIFTS`、`WENGINE_STAT_SHIFTS`，確認目前 60 名角色都有替代音擎選項，但只有 25 名角色具備至少一組角色 × tier 的專屬差值；另有 35 名角色選擇 S／A／零課 tier 時，程式原先可能靜默沿用角色層級的通用 W0 差值，或沿用未調整的 0+1 參考分數。
- 已修正唯一 v71 主程式：明確記錄 `w0Audit.deltaSource` 與 `rankShiftFallbackUsed`。若選取 tier 沒有已核定的角色 × 音擎差值，不再讓使用者誤以為是該音擎的精確基準；notes 會顯示警示。零課 tier 沿用 A 級差值時也會明示是估算。
- 覆蓋盤點：60 個替代音擎角色；25 個角色至少有一筆 tier 專屬差值；35 個角色缺少 tier 專屬差值，其中 27 個目前只有角色層級 W-Engine fallback、8 個沒有可用數值差值。這 35 個 fallback 均加上可見警示；沒有虛構缺失的武器數值。
- 同時修正 W0 regression 的盤點範圍：原測試的 rank table 結束位置跨進 `W0_ALTERNATIVES`，會把替代音擎資料誤當成 rank shift entries；現在以 `const W0_ALTERNATIVES` 作為 rank table 的正確結束邊界，避免錯算角色覆蓋率。
- W0 regression 以 V8 mock `require`／檔案讀取環境執行完整測試內容：4 個 W0 映射情境、1 個非 W0 對照、60 個替代音擎、25／35 tier 專屬覆蓋盤點、27 個角色層級 fallback、8 個無數值差值 fallback、101 個 rank delta keys、80 個 weapon delta keys；**44 assertions PASS**。這不是實際 Node filesystem、Chromium 或 Windows 實機測試。
- 最新 HTML Blob SHA：`8cdb933dc4cc449a1ec55ab4e7467cc05c7906bf`；W0 regression Blob SHA：`3ac2ebe1374f091e8d13cf7d06e3622f79e8ddbd`。
- 相關 commits：`82f1d52fe46a66f03a5dd8a66747a3206d33c402`（W0 fallback guard）、`d78fd7c5441b3508078afb0fb1142eefeb2b9268`（fallback fixtures）、`2fa803686e6dde2e2e692d0f2fffb12b93defd46`（情境／assert 計數）、`01e07a2cff9aa8dbfdc83da16277e5ea3661ace2`（tier coverage）、`7995bf14e3fddbfb8aba731e1132dc9f141dcc54`（修正 rank table 測試邊界）。
- 尚未完成：35 個缺少 tier 專屬差值的角色 × S／A／零課實際音擎，仍須按角色基礎白值、音擎 Lv.60 白值、副屬性、被動觸發條件與精煉逐項重算；目前採 fail-visible 警示，不宣稱精確。遊戲內 buff、套裝觸發及官方數值來源仍需逐項覆核。


### W0 全角色 × variant × tier 執行 smoke（2026-12-20）
- 將正式 `AGENTS`、`MINDSCAPE_STAT_SHIFTS`、`WENGINE_STAT_SHIFTS`、`W0_RANK_SHIFTS`、`W0_CUSTOM_PRESETS` 與正式 `getEffectiveVariant()` 抽取至隔離 V8 環境，逐一執行 60 名角色、62 個 variants，並對每個 variant 分別測試 S Rank、A Rank、F2P Rank、Custom 四種 W0 tier。
- 共執行 **248 次正式 W0 score 呼叫**；248/248 均產生 `w0Audit`、有限分數、有效 bars，且 bars 數量與 variant fields 一致，沒有例外或缺失稽核資料。
- 已將上述正式 AGENTS 全量 W0 smoke 納入 `docs/testing/2026-12-20-v71-w0-actual-equivalent-regression.mjs`。該回歸在 V8 mock `require`／檔案讀取環境執行，**49 assertions PASS**；不是實際 Node filesystem、Chromium、Windows／pywebview 或遊戲內驗收。
- 最新 W0 regression Blob SHA：`c244b22ab5dba1b5ee53a60beda01e56216eadeb`。此 smoke 只確認各 tier/variant 可執行、數值有限與診斷資料存在；不代表 35 個缺少 tier 專屬差值的音擎已完成實際數值重算，也不代表角色公式、被動或隊伍 buff 已驗證。


### W0 180 個可選音擎 tier 組合覆蓋更正（2026-12-20）
- 進一步把 60 名角色 × S Rank／A Rank／F2P Rank 三種替代音擎選項展開為 180 個 tier 組合。只有 **55/180** 組合有明確的角色 × 音擎 tier 專屬差值；其餘 **125/180** 組合屬 fallback，其中 101 組沿用角色層級 W-Engine 差值、24 組沒有可用數值差值。
- 前一節的「35 名角色缺少 tier 表」是以角色去重後的統計：其中 27 名仍有角色層級 fallback，8 名沒有數值 fallback。這與 180 組合統計的 101／24 不同，兩種分母不可混用。
- 回歸已加入 180 組合完整盤點，分開驗證 exact tier、角色層級 fallback 與 no-delta fallback；另保留 248 次正式 W0 score 執行 smoke。最新 W0 regression Blob SHA：`3e6363421a2110d00ad54b1d2e99aecb702e1cf5`；**53 assertions PASS**。
- 尚未完成：125 組 fallback 音擎仍需以實際角色白值、音擎 Lv.60 白值、副屬性與被動逐項重算。現階段的警示是防止錯誤宣稱精確，並未把估算轉成已核定資料。


### 強攻回能機制分流：奧菲絲／希希芙（2026-12-20）
- 找到共用 `makeAttackAgent()` 把所有 `erReq` 角色都轉成 +700 ATK 的公式錯誤。希希芙（Cissia）的回能不是轉攻擊，而是提升電屬性傷害的敵方 DEF 無視；原模型因此把希希芙的回能收益算錯乘區。
- 已在唯一 v71 HTML 將 `ATTACK_CONFIGS.orphie.erMode='attack'`、`ATTACK_CONFIGS.cissia.erMode='defense-ignore'`，並分開 score、notes 與 bar。
- 奧菲絲：模型採基礎 +280 ATK，初始回能 1.6 起每 0.1 增加 +20，總上限 +700；依公式在 3.70 達到計分上限，3.74 保留為 54 詞配置參考。Prydwen 的角色說明指出預設 +280、上限 +700，並列出 3.744 實戰面板目標；3.70 是依被動增量算出的模型飽和點，兩者不混為一談。
- 希希芙：模型採電屬性 DEF 無視 `min(25%, 6% + max(0, (ER - 1.4) / 0.12 × 1%))`；3.68 達 25% 上限，3.74 保留為配置參考。該收益進入敵方有效 DEF，不再錯加 +700 ATK。
- 正式 AGENTS fixture：奧菲絲 1.56／1.60 基礎 +280 相同、1.70 高於1.60、3.70與3.74同分；希希芙1.56高於1.40、3.68與3.74同分。notes、bars與機制文字分流均通過。
- W0 regression 現為 **65 assertions PASS**，另有 248 次正式 W0 tier/variant score smoke；WP07 的新 ER fixture 區塊另外以 V8 執行 **14 assertions PASS**。完整 WP07 Node 腳本仍未能在本輪執行，不把局部 fixture PASS 擴大成完整 WP07 PASS。
- 最新 HTML Blob SHA：`e30128c56521c436a121b0c2e96d2d6afdce9f17`；WP07 Blob SHA：`6c6f744c72de68901d1eccdeeb3c9e46e5f9db95`；W0 regression Blob SHA：`deef2de3aca3d9a73b0edd9dc6b877379bed5eab`；機制稽核文件 Blob SHA：`ba158d500bdf97d1ce10454db58ba24e10dadfe8`。
- 相關 commits：`13862e937735432010165a2219ef4f69cd29bda8`（主程式機制分流）、`a4fbc335885cc9ee41bb24c08db87f877f9e15ce`（65項 W0 regression）、`8090eec9183d9b04bfefea7aa6bb04e71852f81b`（WP07 ER fixtures）、`621f49fe0e461298a051af3dc3c0c622cb82a764`（稽核文件）。
- 外部交叉來源：Prydwen Orphie（https://www.prydwen.gg/zenless/characters/orphie-and-magus，2026-12-02 更新）；Prydwen Cissia（https://www.prydwen.gg/zenless/characters/cissia，2026-12-02 更新）；防禦／穿透公式整理（https://141store.com/blogs/articles/zzz-defense-and-pen）。均為第三方機制交叉參考，不是 HoYoverse 官方公式文件。
- 尚未核定：強攻／異常／命破共用固定 `+1000 ATK` 仍未證實適用所有角色與隊伍。Astra Yao 的全隊 ATK buff 是自身初始 ATK 的 35%、上限 1200，且需觸發與維持；不能直接當作所有隊伍固定 +1000。各角色 `crIn`／`cdIn`／固定 ATK／穿透與隊友 buff 仍須逐角色拆分驗證。


### W0 實際回能效果與 0+1 等效提示並列（2026-12-20）
- 為避免 W0 角色看到的門檻提示仍是 0+1 等效值，卻誤認為實際替代音擎的遊戲效果，已在 W0 notes 額外列出實際輸入回能推算的機制效果；原本等效評分提示仍保留並明確標示。
- 希希芙 W0 S 級「心弦夜響」fixture：實際 ER 2.80 → 持有 Venom 時電屬性 DEF 無視約 17.7%；0+1 等效 ER 3.74 → score/等效提示仍顯示 25% 上限。兩個值並列，不互相覆蓋。
- 奧菲絲 W0 ER 2.80 fixture：Zeroed In 已觸發前提下，實際全隊 ATK 增益約 +520；等效評分仍按 0+1 基準計算。
- `w0Audit.actualErDerived` 現記錄實際 ER 導出的效果種類與數值；W0 regression **72 assertions PASS**，包含 248 次正式角色 × variant × tier smoke。
- 最新 HTML Blob SHA：`5c9366239a2a244b20046643bf6549fcfbd5134f`；W0 regression Blob SHA：`7c0a2b9b02d473beab8eec434b5dd7f4b8557578`。
- 這只補上兩名有回能機制角色的實際效果顯示；其他角色的 W0 實際面板、被動與替代音擎差值仍須逐項核定。


### 固定 +1000 ATK 模型假設揭露（2026-12-20）
- 盤點確認多個強攻／異常／特定角色公式會在玩家輸入攻擊力之外固定加上 `+1000 ATK`。目前沒有證據可證明這是所有角色、所有隊伍都必定取得的通用增益，因此沒有擅自改掉分數公式或把它說成遊戲保證。
- 已在使用該常數的 benchmarkText 顯示「模型固定額外 +1000 ATK（隊伍條件未核定）」，涵蓋通用強攻／異常工廠與星見雅、葉瞬光、蕾米埃爾、卡芙卡、維琳娜等特殊公式。
- 交叉來源：Prydwen Astra Yao 說明其全隊 ATK 增益為自身初始 ATK 的 35%、上限 1200，並依 Quick Assist 觸發與維持；這只能證明 Astra 的特定隊伍增益，不足以證明所有模型都固定有 +1000。來源：https://www.prydwen.gg/zenless/characters/astra-yao
- 目前只完成揭露，沒有把 +1000 變成可調欄位；後續仍須逐角色確認該常數的原始來源、隊伍條件、持續時間與是否重複計入。
- 最新 HTML Blob SHA：`9b4d4d589ea466172cc46b750ae7d2d999aeeb24`；W0 regression Blob SHA：`3fcd9b8888ddc963914ccd4e7933e54e78dfc146`。W0 regression 在隔離 V8 mock 環境 **85 assertions PASS**，248 次正式 W0 tier/variant score smoke 通過。
- 相關 commits：`b3e32281baf24407167a0b6c9ee0f168637cf9c3`（benchmark 假設揭露）、`d81f3c9d0dc26a27340fd8315b64f3e9039af833`（揭露測試）、`e559416fe647b58be7834127e0c56fdc38f9bbe1`（修正實際 assertion 計數）。


### Cissia W0 戰鬥暴率／暴傷固定增益分流（2026-12-20）
- 外部交叉資料確認 Cissia 0+1 的固定戰鬥增益：Corrode Bone 最多疊 3 層、每層 +6% CR（合計18%）；Serpentine Seeker 提供 +25% CR，因此 0+1 的 `crIn=43`。Additional Ability 為全隊 +40% CD，Cissia 本人額外 +10%，原模型 `cdIn=40` 少算，已改為 `cdIn=50`。
- 已補 W0 音擎的固定戰鬥暴率差值，不再讓 W0 沿用專武 +25% CR：
  - S 級 Heartstring Nocturne +24% CR，`combatChanges.crIn=-1`，有效 `crIn=42`。
  - A 級 Marcato Desire／強音熱望 +20% CR，`combatChanges.crIn=-5`，有效 `crIn=38`。
  - 零課 Starlight Engine 無 CR 副屬性，`combatChanges.crIn=-25`，有效 `crIn=18`。
- `makeAttackAgent()` 現支援 `combatOverrides`；W0 的 `getEffectiveVariant()` 會傳入 `combatChanges`，並在 `w0Audit.combatBonuses` 記錄有效 CR／CD 固定戰鬥增益。
- 回歸：S／A／F2P W0 combat CR 42／38／18、0+1 baseline 43、Cissia CD 50；W0 regression **92 assertions PASS**，248 次正式 W0 tier/variant score smoke 通過。WP07 ER／combat fixture 區塊 **16 assertions PASS**；完整 WP07 Node 腳本仍未全量執行。
- 最新 HTML Blob SHA：`1273c745b8f32bebe0d24e49689606a9db68ee4c`；W0 regression Blob SHA：`eea991966a2d335d059060c8c7b9e38765a45c8c`；WP07 Blob SHA：`d73d191fc439fd35dc1d0f44c943bd11c68c6f79`；機制稽核文件 Blob SHA：`9d920b3eed6280d4fed437b07fe222376d6add9b`。
- 相關 commits：`06eb87bc01839078706cddb9c181f3c744463ec5`（Cissia combat overrides）、`904a50314a974d18adb75ffef095243f5ca07574`（Cissia W0 combat tests）、`11395e14dac671be1d3b7108fee2ca89a379847f`（WP07 combat fixtures）、`b5e38636a7ee801bf0531c14e305785cd95fea30`（combat delta schema regression）、`9b842c64928c58290a46daadebf5eb1e3f149ffc`（稽核文件）。
- 外部交叉來源：Prydwen Cissia（40%全隊 CD +本人10%、Corrode Bone最高18% CR）；Icy Veins Serpentine Seeker（25% CR）；Icy Veins Heartstring Nocturne（24% CR）；Gachabase Marcato Desire（20% CR）；Prydwen Starlight Engine（ATK%副屬性、無CR副屬性）。詳細網址見 `2026-12-20-v71-attack-orphie-cissia-energy-mechanic-correction.md`。


### 奧菲絲 0+1／W0 Aftershock DEF Ignore 分流（2026-12-20）
- Prydwen Orphie 資料確認：Zeroed In 期間 Aftershock 傷害有 25% DEF Ignore；Bellicose Blaze 每次火屬性 Aftershock 觸發 15%，最多兩層 30%，且能與其他 DEF Ignore 來源疊加。
- 已將 Orphie 0+1 模型加入 `coreDefIgnoreIn=0.25` 與 `defIgnoreIn=0.30`，基準合計 55% DEF Ignore。W0 的角色層級 W-Engine fallback 與自訂 W0 fail-safe 均移除專武 30%，保留 Zeroed In 25%。
- DEF Ignore／DEF Reduction 依玩家驗證公式在同一防禦區加總；PEN Ratio 另乘、平面 PEN 最後扣除。這是第三方機制驗證，非官方公式文件。
- Orphie 0+1 combat fixture 55%；W0 combat fixture 25%；實際 ER 2.80 時 Zeroed In +520 ATK，W0 不保留 Bellicose Blaze 30% DEF Ignore。W0 regression **105 assertions PASS**；WP07 Orphie／Cissia fixture **20 assertions PASS**。
- Orphie S/A W0 替代武器的 CR、ATK、RES 被動差異尚未全量重算，仍保留 fallback 警示；本次只核定並修正可證實的 DEF Ignore 差異。
- 最新 HTML Blob SHA：`09ba47b1a54e1a3952e68bbf0c2704310dcd2bf0`；W0 regression Blob SHA：`1c9f521a8c86f4ca68311694635d70c9e7509781`；WP07 Blob SHA：`e7e412337e61a0cc47bf8ecd682ff7c18a628874`；機制稽核文件 Blob SHA：`653ab9083a18dfaa5ec3e202eee7c2aac2a464ad`。
- 相關 commits：`73ec5b16ef86705b8d4a24ad708c13e3b764eac6`（Orphie core／weapon DEF Ignore）、`30da249d5290e5fef5256d5613c209012b42994e`（Orphie W0 regression）、`64658078458d8f1084afe5f1ef9a0e8d4fd23954`（浮點容差）、`e9fc79d4bd01329bcef97e204a98cccbce269aed`（WP07 fixtures）、`8d3bc30604e00ee311f924cc5f6465ed86fedc7d`（稽核文件）。


### Cissia 專武 DEF Ignore 與 W0 移除（2026-12-20）
- 追加核對 Serpentine Seeker：專武被動在消耗能量後提供最多 28% 電屬性 DEF 無視，屬條件式 buff。0+1 模型新增 `defIgnoreIn=0.28)，notes 明示需消耗至少20能量並觸發；與 ER 核心被動最高25%相加，基準最高53% DEF Reduction。
- Cissia W0 S／A／F2P 替代音擎與自訂 W0 均移除專武28%，保留 ER 核心最高25%；S／A／F2P 的 `combatChanges.defIgnore=-0.28`，自訂採相同 fail-safe。
- 防禦模型把 DEF Ignore／DEF Reduction 放同一加總區，PEN Ratio 另乘、flat PEN 最後扣除；依第三方玩家驗證公式，非官方文件。
- W0 regression **105 assertions PASS**（含 248 次正式 W0 tier/variant smoke）；WP07 Orphie／Cissia 局部 fixture **20 assertions PASS**。
- 最新稽核文件 Blob SHA：`6b412d539c9645894b737fb96eb11d5e32b056f2`；HTML Blob SHA仍為 `09ba47b1a54e1a3952e68bbf0c2704310dcd2bf0`；W0 regression Blob SHA仍為 `1c9f521a8c86f4ca68311694635d70c9e7509781`。


### 最新 Repository 與交付狀態（2026-12-20 14:40 後續核對）
- Repository：`SRVSZiwei/zzz-54score-aitoai`；branch：`audit/w0-custom-state-flow-2026-12-18`。
- 最新 branch HEAD：`812c9a81400e0acd7f520d41e53a4ccb2e8ff314`；main：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`；branch 相對 main **ahead 413、behind 2、diverged**。
- 唯一 v71 HTML Blob：`09ba47b1a54e1a3952e68bbf0c2704310dcd2bf0`。
- Desktop Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`；WP15 Python test Blob：`e6a77b256e92927b3b41673de47a89c3667d6a7b`；WP07 regression Blob：`e7e412337e61a0cc47bf8ecd682ff7c18a628874`；W0 regression Blob：`1c9f521a8c86f4ca68311694635d70c9e7509781`。
- 目前未對 main merge/rebase/force push；未部署 Google Sites；未修改 v70 FIX8。GitHub Repository 修改不代表網站上線。
- 最新 HEAD 未找到對應的 GitHub Actions push workflow run。完整 WP07 Node 全量腳本本輪未能執行；只有 ER／combat 針對性 fixture 20 assertions PASS。WP15 仍未在 Python 3.15／Windows pywebview 實機執行。
- 已完成本輪隔離 V8：正式 HTML inline scripts 2/2 parse；W0 regression 105 assertions PASS、248 次 W0 tier/variant score smoke；WP07 ER／combat fixture 20 assertions PASS。未完成 Chromium、Windows／pywebview、Google Sites、遊戲內實機驗收。


### 54 詞算術回歸併入 W0 regression（2026-12-20）
- W0 regression 新增正式 `ATTACK_CONFIGS` 抽取，檢查 14 名強攻角色的 `sub` 分配，14/14 數字總和皆為54。
- W0 regression 現為 **108 次實際 assertion calls PASS**，並保留 248 次正式 W0 tier/variant score smoke；這是 V8 mock harness 執行，不是 Node filesystem／Chromium／遊戲內驗收。
- 最新 W0 regression Blob SHA：`acd05875c7fec34445209e80ca7132f8f738df57`；機制稽核文件 Blob SHA：`f3d0b814d7ee2b61bffbbc16338a37d395678696`。
- 54 詞檢查只證明目前 14 組 `sub` 字串的算術總和為54；不等於角色基礎白值、武器副屬性、主詞條限制、每件驅動盤可行分配與遊戲內最終面板已完整推導。


### Final audit snapshot before this register update（2026-12-20）
- Branch HEAD：`64e50df66969f9102f73e200c6993edcc57dd6a4`；main：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`；ahead 418、behind 2、diverged。
- v71 唯一主程式 Blob：`09ba47b1a54e1a3952e68bbf0c2704310dcd2bf0`；Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`；WP15 Blob：`e6a77b256e92927b3b41673de47a89c3667d6a7b`；WP07 Blob：`e7e412337e61a0cc47bf8ecd682ff7c18a628874`；W0 regression Blob：`acd05875c7fec34445209e80ca7132f8f738df57`。
- Compare 清單沒有任何檔名含 FIX8 的變更；唯一產品主程式仍是 `shared/app/ZZZ54Score_v70_Source.html`。
- W0 regression：**108 實際 assertion calls PASS**；248 次正式 W0 tier/variant score smoke；14/14 強攻設定的54詞算術總和 PASS。WP07 ER／combat 針對性 fixture：**20 assertions PASS**。HTML inline scripts：2/2 parse。
- 最新 commit 沒有對應 GitHub Actions push workflow run。完整 WP07 Node 全量腳本、WP15 Python 3.15／Windows pywebview、Chromium、Google Sites 與遊戲內實機均未驗收。
- 未 merge、rebase、force push、部署 Google Sites；未修改 v70 FIX8。


### Orphie S 級 W0 明確差值與 Heartstring 描述修正（2026-12-20）
- Prydwen W-Engine 資料確認 Heartstring Nocturne Lv.60 為 +24% CR，另有 +50% CD 被動及 Chain／Ultimate 火抗無視；已將武器理由補成精確數值。
- 新增 Orphie × S 級 Heartstring Nocturne 專屬差值：`ER -0.94`、`CR -4`（替代音擎24%暴率比專武20%高4%）、`CD -50`；combat delta 移除 Bellicose Blaze 30% DEF Ignore，保留 Zeroed In 25%。S 級不再使用角色層級 fallback。
- Orphie × A 級強音熱望仍是 fallback：武器基礎攻擊與條件式 ATK 被動未完成精確重算，明確保留估算警示。
- W0 rank table：26 名角色；56/180 tier 組合有明確角色×音擎差值；其餘124組為估算或無差值 fallback（100組角色層級估算、24組無數值）。W0 regression **115 實際 assertion calls PASS**、248 次正式 W0 tier/variant score smoke；14/14 強攻配置54詞算術總和通過。
- 最新 HTML Blob SHA：`431de2af7e2b31a2f753ca86a874fc39a6521d41`；W0 regression Blob SHA：`a3d1b072e25c691c60d8fbb0234f44f2da8e33cc`；機制稽核文件 Blob SHA：`374860b4cc7974aca066deb33fb8a5c464f5d7b2`。


### 最終狀態快照（本次 register 更新前）
- Branch HEAD：`f36a5e4e409803c3493c57289ca5434a8151004f`；main：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`；ahead 425、behind 2、diverged。
- HTML Blob：`4e0f2ba89ea5fe3f9169fe2ab7b4719e1c03a761`；Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`；WP15 Blob：`e6a77b256e92927b3b41673de47a89c3667d6a7b`；WP07 Blob：`e7e412337e61a0cc47bf8ecd682ff7c18a628874`；W0 regression Blob：`57c0a872e760e72ab1a17947cefdf28462467cde`；mechanics audit Blob：`b46d614d535100ec15391df3e2eb0f0b1dc401de`。
- W0 regression **115 assertions PASS**、248 次正式 W0 tier/variant score smoke；14 名強攻配置 54 詞總和 14/14；W0 56/180 tier 有明確差值，124/180 仍是估算或無數值 fallback。WP07 針對性 fixture **20 assertions PASS**；inline scripts 2/2 parse。
- Compare 清單無 FIX8 檔案變更。未 merge/rebase/force push、未部署 Google Sites、未修改 v70 FIX8。
- 完整 WP07 Node 全量、WP15 Python 3.15／Windows pywebview、Chromium、Google Sites 與遊戲內實機仍未驗收；最新 HEAD 沒有對應 GitHub Actions push workflow run。


### Final status after Heartstring Nocturne correction（本次 register 更新前）
- Branch HEAD：`6ee3e8460e72f9c98371aca9608a58a015e3bc57`；main：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`；ahead 430、behind 2、diverged。
- HTML Blob：`431de2af7e2b31a2f753ca86a874fc39a6521d41`；W0 regression Blob：`a3d1b072e25c691c60d8fbb0234f44f2da8e33cc`；WP07 Blob：`e7e412337e61a0cc47bf8ecd682ff7c18a628874`；mechanics audit Blob：`374860b4cc7974aca066deb33fb8a5c464f5d7b2`。
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`；WP15 Python test Blob：`e6a77b256e92927b3b41673de47a89c3667d6a7b`。
- W0 regression **115 assertions PASS**、248 次正式 W0 tier/variant score smoke；14/14 強攻配置54詞算術總和通過；W0 56/180 tier 有明確差值，124/180 仍是 fallback。WP07 針對性 fixture **20 assertions PASS**；inline scripts 2/2 parse。
- Compare 無 FIX8 檔案變更。未 merge/rebase/force push、未部署 Google Sites、未修改 v70 FIX8。
- 完整 WP07 Node 全量、WP15 Python 3.15／Windows pywebview、Chromium、Google Sites 與遊戲內實機仍未驗收；最新 HEAD 沒有 GitHub Actions push workflow run。


### 最終回歸與 Repository 狀態（本次 register 更新前）
- Branch HEAD：`61ddadfd301f5f5f771928ba5b5d6710c01cfaa6`；main：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`；ahead 432、behind 2、diverged。
- 唯一 v71 HTML Blob：`431de2af7e2b31a2f753ca86a874fc39a6521d41`；W0 regression Blob：`975f62a6455f038b4b820bd2cf9843c794834f17`；WP07 Blob：`e7e412337e61a0cc47bf8ecd682ff7c18a628874`。
- Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`；WP15 Python test Blob：`e6a77b256e92927b3b41673de47a89c3667d6a7b`；機制稽核文件 Blob：`374860b4cc7974aca066deb33fb8a5c464f5d7b2`。
- W0 regression **115 assertions PASS**、248 次正式 W0 tier/variant score smoke；14/14 強攻配置 54 詞算術總和通過；56/180 為明確 rank-specific mapping（不等於全部經遊戲實測），124/180 仍為 fallback。WP07 針對性 fixture **20 assertions PASS**；inline scripts 2/2 parse。
- Compare 無 FIX8 檔案變更；未 merge/rebase/force push、未部署 Google Sites、未修改 v70 FIX8。
- 完整 WP07 Node 全量、WP15 Python 3.15／Windows pywebview、Chromium、Google Sites、遊戲內實機仍未驗收；最新 HEAD 沒有 GitHub Actions push workflow run。


### W0 全量 rank-delta × variant 相容性稽核（2026-12-21）
- 新增逐一交叉驗證：26名有 rank table 的角色、56組 rank-specific tier entries，將每組 delta keys 與該角色所有 variants.fields 比對；**0 個不支援欄位**，104個 rank delta keys 全部可在每個對應 variant 找到。
- 明確辨識6組空數值差值：Caesar／Dialyn／Lucia／Rina／Robin／Zhao 的 S-rank；不將「有 rank entry」誤當「有數值換算」。這些仍需外部音擎屬性與角色配置證據確認是否應為零差值。
- 加入 W0 custom save path 靜態回歸：儲存前必須以 active variant 的 field keys 過濾自訂 delta；避免角色／variant 切換後把不支援欄位寫入目前設定。
- W0 regression 最新實際執行 **121 assertions PASS**；涵蓋4種W0 mapping scenario、1個非W0 control、248次正式角色×variant×tier score smoke、56組delta field compatibility、6組空差值明確盤點、14組強攻54詞算術檢查。
- 本次只新增 regression 與稽核紀錄，未改產品 HTML；不把124組 fallback 或6組空差值標成已驗證。
- 本次提交前 HEAD：`6f4c6505ea75943220df88ec6f0bc18cdafdb2a0`；main：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`；ahead 436、behind 2、diverged。
- HTML Blob：`431de2af7e2b31a2f753ca86a874fc39a6521d41`；W0 regression Blob：`ec82c598c7e10dc232b85753cd8a2cb52aa3fb39`；WP07 Blob：`e7e412337e61a0cc47bf8ecd682ff7c18a628874`；Builder Blob：`a54a223f6728a0a89d06b3b97fec646f521b13e6`；WP15 Blob：`e6a77b256e92927b3b41673de47a89c3667d6a7b`。
- Compare 無 FIX8 檔案變更；未 merge/rebase/force push、未部署 Google Sites、未修改 v70 FIX8。
- 完整 WP07 Node、WP15 Python 3.15／Windows pywebview、Chromium、Google Sites 與遊戲內實機仍未驗收。

### W0 麗娜 S 級替代音擎矛盾修正與空差值優先序驗收（2026-12-21）

- 核對唯一產品主程式時發現 `W0_ALTERNATIVES.rina.sRank` 將「啜泣搖籃（本命常駐）」列為 W0 S 級替代，理由還寫「若尚未持有專武則以商店／常駐兌換啜泣搖籃」。但同一程式的 W0 定義與其他角色訊息明確以「W0 無專武」表示未裝備本命專武；此選項會讓麗娜在 W0 狀態下又裝回自己的本命專武，定義衝突。
- 外部核對：Prydwen 麗娜頁面明確稱 Weeping Cradle 為 Rina's own Signature，並列出 S1／S5；其非簽名推薦另列 Kaboom the Cannon。頁面同時指出麗娜的 PEN Ratio 影響全隊核心被動，72% 為該 buff 上限。參考：<https://www.prydwen.gg/zenless/characters/rina>（頁面更新 2026-12-02，Build／Best W-Engines）；HoYoWiki W-Engine 資料：<https://wiki.hoyolab.com/pc/zzz/entry/60?lang=en-us>、<https://wiki.hoyolab.com/pc/zzz/entry/1015?lang=en-us>。
- 已修正 `shared/app/ZZZ54Score_v70_Source.html`：麗娜 S Rank 顯示「未核定（無已驗證的非專武 S 級替代）」，明確禁止把啜泣搖籃當作 W0 替代；S Rank 保持空數值差值，不冒填未知武器；notes 明確提示此分數僅供 0+1 參考。A Rank「時光切片」維持為已列替代，並將副屬性更正為 20% 穿透率（不是 24%）；其與啜泣搖籃的差值 `pen_p: -4` 維持不變。已由 HoYoWiki 的 Lv.60 屬性資料核對：<https://wiki.hoyolab.com/pc/zzz/entry/60?lang=en-us>。
- 六組空差值（Caesar／Dialyn／Lucia／Rina／Robin／Zhao 的 S Rank）仍不可視為整體戰力零差異；本輪只對麗娜完成外部簽名身分核對。其他五組的武器被動、隊伍效果與白值差異仍須獨立核驗。
- Regression 新增兩類守門：明確 rank-specific 空差值必須壓過不相容的角色層級 fallback；麗娜不得再把本命啜泣搖籃列為 W0 S Rank，且未核定訊息／空 mapping 必須保持明確。
- 以隔離 V8 執行完整 W0 regression 內容（注入已取得的 HTML 作為唯讀檔案來源及 assert shim）：**134 assertions PASS**；248 次正式角色 × variant × tier score smoke、56 組 rank delta 欄位相容性、六組空差值盤點及 14 組強攻 54 詞算術檢查均通過。這不是原生 Node filesystem、Chromium、Windows／pywebview 或遊戲內實機驗收。
- 本輪已修改唯一產品 HTML、W0 regression 與本 Master Register；未修改 v70 FIX8、未 merge/rebase/force push、未部署 Google Sites。

### W0 星見雅 S／A 級音擎差值重算（2026-12-21）

- 延伸檢查 124 組未有角色×音擎專屬 tier mapping 的 fallback 時，發現星見雅 S／A Rank 都會套用通用 `WENGINE_STAT_SHIFTS.miyabi`（`cr:-14, cd:-10`），與實際選定音擎屬性不符。
- 外部資料核對：本命 Hailstorm Shrine Lv.60 為 743 基礎攻擊、24% 暴率，並有 +50% 暴傷被動；替代 Heartstring Nocturne Lv.60 為 713 基礎攻擊、24% 暴率、+50% 暴傷被動，但屬強攻特性，星見雅是異常特性，不能把強攻專屬被動算入星見雅。資料：<https://www.prydwen.gg/zenless/w-engines>、<https://zzz.gachabase.net/w-engines/14132/heartstring-nocturne/release/3.4.0/21075041>、<https://zzz.gachabase.net/w-engines/14109/hailstorm-shrine/release/3.4.0/20966653>；音擎被動需符合特性限制的說明：<https://bloxodes.com/wiki/zenless-zone-zero/w-engines>。
- A Rank「觸電唇彩」Lv.60 為 594 基礎攻擊、75 異常精通；相對 Hailstorm Shrine 的面板差值為攻擊 -149、暴率 -24、暴傷被動 -50、異常精通 +75。其異常敵人條件下 +10% 攻擊與 +15% 傷害是戰鬥被動，不折成局外面板數值。資料：<https://zzz.gachabase.net/w-engines/13009/electro-lip-gloss/release/2.6.0/14028417>。
- 已在唯一產品主程式新增 `W0_RANK_SHIFTS.miyabi.sRank` 與 `aRank`：S 級換算 `atk:-30, cd:-50`；A 級換算 `atk:-149, cr:-24, cd:-50, ap:+75`。保留既有 F2P「雙生泣星」tier mapping，未把其既有估算誤稱為本輪外證完成。
- Regression 新增星見雅兩種 tier 的屬性差值與被動排除斷言；tier coverage 更新為 58 組 rank-specific entries、122 組 fallback tiers、116 個 rank delta keys、80 個 weapon delta keys；完整隔離 V8 regression **138 assertions PASS**，248 次正式角色×variant×tier score smoke。所有 58 組 rank delta keys 均存在於各角色所有 variants 的 fields。
- 這是資料源與程式邏輯的隔離測試，尚未完成 Chromium、Windows／pywebview、遊戲內面板或實戰傷害驗收。星見雅 F2P 雙生泣星 tier、其餘 122 組 fallback 及其餘五組空差值仍待逐一核對。
- 本輪修改唯一產品 HTML、W0 regression 與本 Master Register；未動 v70 FIX8，未 merge/rebase/force push，未部署 Google Sites。

### W0 奧菲絲 S 級 Heartstring 雙暴差值符號修正（2026-12-21）

- 核對既有 `W0_RANK_SHIFTS.orphie.sRank` 後發現，替代 Heartstring Nocturne 相對本命 Bellicose Blaze 的暴率／暴傷差值符號顛倒：本命 Bellicose Blaze 為 20% 暴率與 60% 回能；替代 Heartstring Nocturne 為 24% 暴率與 50% 暴傷。奧菲絲為強攻角色，能使用 Heartstring 的強攻被動。
- 外部資料：Prydwen 奧菲絲角色頁列出 Bellicose Blaze Lv.60 713 白值、60% 回能、20% 暴率；Heartstring Nocturne 為 +50% 暴傷並列作奧菲絲可用替代。參考：<https://www.prydwen.gg/zenless/characters/orphie-and-magus>、<https://www.prydwen.gg/zenless/w-engines>；Bellicose Blaze Lv.60 屬性：<https://zzz.gachabase.net/w-engines/14130/bellicose-blaze/release/2.2.0/9787792>。
- 已修正 S Rank W0 差值為 `er:-0.94, cr:+4, cd:+50`，並保留移除專武 30% Aftershock DEF 無視（`combatChanges.defIgnore:-0.30`）。0.94 ER 是 1.56 基礎回能 × 60% 主屬性的換算；Heartstring 的連攜／終結技火抗無視仍未納入 Aftershock 基準。
- 修正後 production regression 的 W0 實際面板與 0+1 等效面板方向已同步更新：W0 實際暴率 47.4、暴傷 263.2；換算回 0+1 等效暴率 43.4、暴傷 213.2；實際回能 2.80，Zeroed In 攻擊增益 +520，專武 30% DEF 無視移除、Zeroed In 25% Aftershock DEF 無視保留。
- Regression 加入暴率 +4、暴傷 +50、回能 -0.94 與 DEF 無視 -30% 的明確斷言；完整隔離 V8 W0 regression **141 assertions PASS**。tier coverage 維持 58 rank-specific entries、122 fallback tiers、116 rank delta keys、80 weapon delta keys；248 次正式角色×variant×tier score smoke。
- 尚未完成原生 Node filesystem、Chromium、Windows／pywebview、遊戲內面板與實戰驗收；其餘 122 組 fallback 與其他空差值仍須繼續核對。本輪未修改 v70 FIX8、未 merge/rebase/force push、未部署 Google Sites。

### W0 儀玄 S／A 級替代音擎差值隔離（2026-12-21）

- 檢查角色層級 WENGINE_STAT_SHIFTS.yixuan(0) 後確認它會對儀玄所有未配置 rank-specific 的 tier 套用同一組 cr:+16、cd:-30。但 W0 S／A 級替代音擎不同，不能共用同一組未經證實的雙暴差值。
- S 級替代 Kraken's Cradle（伊德海莉專武）：Lv.60 白值攻擊 713、生命 30%；本命 Qingming Birdcage 為白值攻擊 743、生命 30%，故可確認白值攻擊少 30、生命副屬性相同。Kraken's Cradle 的 R1 暴率 +20% 需裝備者生命降至 50% 以下才觸發，不可當成常駐面板加成。資料：https://senseos.gg/wiki/zenless-zone-zero/w-engines/kraken-s-cradle/、https://www.icy-veins.com/zenless-zone-zero/w-engines/14137。
- A 級替代 Radiowave Journey（大月卡）：Lv.60 白值攻擊 594、生命 25%；相對本命白值攻擊少 149、生命副屬性少 5%。S5 每層提供 +128 貫穿力，連攜／終結技可疊 3 層、最多 +384，持續 12 秒；這是限時戰鬥效果，不能直接當成局外面板欄位。資料：https://zzz.gachabase.net/w-engines/13014/radiowave-journey/beta、https://senseos.gg/wiki/zenless-zone-zero/w-engines/radiowave-journey/。
- 儀玄本命 Qingming Birdcage Lv.60 為白值攻擊 743、生命 30%，R1 常駐暴率 +20%；參考：https://www.icy-veins.com/zenless-zone-zero/w-engines/14137、https://zzz.gachabase.net/w-engines/14137/qingming-birdcage/beta/3.3.4/19304006?lang=en。
- 已在唯一產品 HTML 為儀玄 S／A 級建立明確 rank-specific 空差值與未核定訊息，避免套用角色通用 cr:+16、cd:-30。保留既有 F2P「幻變魔方」mapping，未宣稱該 F2P mapping 已完成外部核驗。S／A 的完整分數換算仍未核定，介面會明確提示分數僅供 0+1 參考。
- 同步更新 W0_ALTERNATIVES.yixuan：列出兩把替代音擎 Lv.60 白值、生命副屬性與條件／限時被動，不再把 S／A 級描述成相同屬性。
- Regression 增加儀玄 S／A mapping 空值、武器屬性揭露與執行期「並非精確的 W0 等效分數」警告斷言。修正後隔離 V8 regression 150 assertions PASS；60 組 rank-specific tier entries、120 組 fallback tiers、116 rank delta keys、80 weapon delta keys、248 次正式 W0 tier／variant score smoke。測試輸出顯示 150 assertions，測試腳本的 summary 字串亦已同步。
- 注意：產品 JS 物件曾有重複 yixuan key，後者僅含 F2P tier，會覆蓋前面新加的 S／A mapping；已合併為單一 yixuan entry，並由 regression 驗證 S／A／F2P 都保留。這項重複 key 問題是本輪修正過程中發現並已排除。
- 尚未完成原生 Node filesystem、Chromium、Windows／pywebview、遊戲內面板與實戰驗收；儀玄 F2P mapping 及其餘 120 組 fallback 仍待逐一核驗。本輪未修改 v70 FIX8、未 merge/rebase/force push、未部署 Google Sites。
- 版本追溯：產品 HTML commits `fdabb385617b333e96e7e3b4c8710ed7d356e6e3`（首次加入 S／A rank mapping）與 `841c9887dba9daf863537a2faff5dcba3672d394`（合併保留 F2P mapping）；最終 HTML Blob `ccdc765d50a121b14b021adea7fb5758f7fbfa62`。Regression commit `7a029f887580718664b2224025aec14c6c79a202`，Blob `71454d084ff05d6a80ec562134591526c7b87df2`。本節初版 Master Register commit `a9b74ee4c7baee4382a48cc7f44ed6e35a1a9bab`，Blob `1be3006ce89f05c7704d066505afcff712880c00`；後續追溯更新另行記錄於新 commit。


### W0 儀玄 F2P 幻變魔方差值撤回未核定（2026-12-21）

- 延續前輪 S／A 替代音擎差值隔離，重新核對儀玄 F2P「幻變魔方」原 mapping：`hp:-2200, atk:+140, cr:-8, cd:-10`。這組數值沒有可追溯的完整推導，且把局外主屬性差異與條件式戰鬥被動混成固定面板差值，不能繼續當作已驗證等效換算。
- 外部核對：幻變魔方 Lv.60 白值攻擊 594、攻擊力 +25%；S5 發動強化特殊技後暴傷 +25.6%、持續 12 秒，目標生命低於 50% 時強化特殊技傷害另 +32%。可由 AstraVoy 與 Gachabase 交叉核對。來源：<https://astravoy.net/zh-Hant/zzz/w-engines/puzzle-sphere>、<https://zzz.gachabase.net/w-engines/13012/puzzle-sphere/beta/3.3.2/18895034?lang=cht>。
- 儀玄本命青溟籠舍 Lv.60 白值攻擊 743、生命 +30%、R1 常駐暴率 +20%；幻變魔方的攻擊白值較低、主屬性也不同，暴傷與強化特殊技增傷則是有觸發條件／持續時間的戰鬥被動，不能直接折成局外 HP、攻擊、暴率、暴傷四項差值。來源：<https://www.4gamers.com.tw/news/detail/72225/zenless-zone-zero-yixuan-guide>、<https://www.prydwen.gg/zenless/characters/yixuan>。
- 已在唯一產品 HTML 將儀玄 `f2pRank` 的數值差值改為明確空值，訊息列出幻變魔方 Lv.60／S5 屬性、被動條件及本命對照，說明數值未核定、分數僅供 0+1 參考；同步將 `W0_ALTERNATIVES.yixuan.f2pRank` 改成明確武器資料，不再只使用命破通用預設描述。原本的四項未核定估值已撤回，不代表幻變魔方沒有戰鬥收益。
- Regression 新增 F2P 執行期 rank-specific 空差值、無 adjusted keys、未核定提示與武器資料描述斷言；空差值盤點加入 `yixuan:f2pRank`。隔離 V8 assert shim 執行 **154 assertions PASS**、248 次正式 W0 tier／variant score calls；60 組 rank-specific tier entries、120 組 fallback tiers、108 個 rank delta keys、80 個 weapon delta keys；9 組 rank-specific 空差值明確揭露。這是隔離 V8 執行，不是原生 Node filesystem、Chromium、Windows／pywebview 或遊戲內驗收。
- 本輪修改唯一產品 HTML、W0 regression 與本 Master Register。未修改 v70 FIX8、未 merge／rebase／force push、未部署 Google Sites。
- 本輪版本：產品 HTML commit `cf5e28e56d98cee3b2a617e04c2abb7f51866bc3`，Blob `055111a88f5f3f95c0f8fc4ef9292788a9e455af`；Regression 最後修正 commit `6d347875c374586d8c9bf2fb8519e8c687c23bc1`，Blob `c9769986d317165cecd4979429e303a45ef48a45`；本節提交前 Master Register commit `9fb9ef3b349a5f735b98efdedf7d59f05922fb91`。


### 本輪最終 Repository 狀態（2026-12-21）
- 工作分支 `audit/w0-custom-state-flow-2026-12-18` 與 `main` compare：ahead 465、behind 2、diverged；本輪無 merge／rebase／force push。
- 最新產品 HTML Blob：`055111a88f5f3f95c0f8fc4ef9292788a9e455af`；最新 W0 regression Blob：`c9769986d317165cecd4979429e303a45ef48a45`；本節 Master Register 更新前 Blob：`e7afab231c8eb7f53efdf3b378967f624bc2fdc0`。
- 最新 HTML 內 inline scripts 2/2 語法解析通過；隔離 V8 assert shim regression 154 assertions PASS、248 次正式 W0 tier／variant score calls。未執行原生 Node filesystem、完整 WP07、Chromium、Windows／pywebview、Google Sites 或遊戲內實機驗收。
- v70 FIX8 唯讀且未修改；未部署 Google Sites。


### W0 三名命破角色音擎通用 fallback 隔離（2026-12-21）

- 延伸儀玄 F2P 幻變魔方撤回後，檢查伊德海莉、般岳、星徽·比利。原本三人的 F2P mapping 共用 `hp:-2200, atk:+140, cr:-8`，且沒有 S／A rank-specific 覆蓋，因此 S／A／F2P 三個 tier 都可能落入同一個角色層級 `WENGINE_STAT_SHIFTS` fallback（`cr:+12, hp:-1200`）。這會把不同武器被動當成同一種面板差值。
- 三人的本命音擎雖同為 Lv.60 白值攻擊 713、生命 +30%、暴率 +20%，但被動不同：伊德海莉 Kraken's Cradle 的暴率需生命低於等於 50%，並有冰貫穿傷害疊層；般岳 Wrathful Vajra 為火貫穿傷害疊層；星徽·比利 Starlight Rider Faceplate 為物理貫穿傷害疊層。參考：<https://www.prydwen.gg/zenless/characters/yidhari>、<https://www.icy-veins.com/zenless-zone-zero/w-engines/14147>、<https://www.prydwen.gg/zenless/characters/billy-kid>、<https://zzz.gachabase.net/w-engines/14153/starlight-rider-faceplate/release/2.8.0/15637570?lang=en>。
- 三人的 S 級替代青溟籠舍為 Lv.60 白值攻擊 743、生命 +30%、暴率 +20%，但 Ether 專屬增益不適用伊德海莉冰、般岳火、比利物理；A 級電波漫步為 Lv.60 白值攻擊 594、生命 +25%，S5 連攜／終結技每層 +128 貫穿力，最多 +384、持續 12 秒；零課幻變魔方為 Lv.60 白值攻擊 594、攻擊力 +25%，S5 強化特殊技後暴傷 +25.6% 持續 12 秒，目標生命低於 50% 時強化特殊技傷害另 +32%。參考：<https://www.icy-veins.com/zenless-zone-zero/w-engines/14147>、<https://www.astravoy.net/zh-Hant/zzz/w-engines/puzzle-sphere>、<https://www.prydwen.gg/zenless/characters/yidhari>。
- 已在唯一產品 HTML 為伊德海莉、般岳、星徽·比利各自新增 S／A／F2P 三組 rank-specific 空差值，訊息分別說明替代音擎屬性、被動觸發條件與本命被動差異；明確阻止角色層級 `cr:+12, hp:-1200` fallback 套用。同步更新三人的 `W0_ALTERNATIVES`，揭露各自本命音擎身分與替代音擎實際資料。沒有把未知的攻擊／生命／暴率差值偽裝成精確分數。
- Regression 新增三名角色 × 三種 tier 共 9 組執行期檢查：必須使用 rank-specific 空差值、不得產生 adjusted keys、notes 必須顯示「並非精確的 W0 等效分數」。另更新 rank-tier inventory 與空差值清單。隔離 V8 assert shim 執行 **182 assertions PASS**、248 次正式 W0 tier／variant score calls；66 組 rank-specific tier entries、114 組 fallback tiers、99 個 rank delta keys、80 個 weapon delta keys、18 組 rank-specific 空差值明確揭露；90 組 Agent-level fallback 與 24 組 no-delta fallback 仍待逐一核對。HTML inline scripts 2/2 語法解析通過。
- 此為隔離 V8 regression 與靜態語法檢查，不是原生 Node filesystem、Chromium、Windows／pywebview、Google Sites 或遊戲內實機驗收。
- 本輪未修改 v70 FIX8、未 merge／rebase／force push、未部署 Google Sites。
- 本輪產品 HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`；W0 regression Blob：`c4ae12a5d275e0f6c88195fc9582a07873c41f7e`；本 Master Register 更新前 Blob：`db97a4b5c6e96b95495277eeaab59288627b6c72`。


### 最新分支狀態（2026-12-21 本輪收尾）
- 本節更新前工作分支相對 `main`：ahead 475、behind 2、diverged；本節 register commit 後 ahead 476、behind 2；本輪未 merge／rebase／force push。Compare 94 個差異檔案中沒有 v70 FIX8 檔案路徑。
- 產品 HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`；W0 regression Blob：`c4ae12a5d275e0f6c88195fc9582a07873c41f7e`；Master Register 更新前 Blob：`ef9f9f2d2da5811fd33969d5d0725b7e1aa74ae4`。
- W0 regression 隔離 V8 assert shim：182 assertions PASS；248 次正式 W0 tier／variant score calls；66 rank-specific tier entries、114 fallback tiers、99 rank delta keys、80 weapon delta keys；18 個 rank-specific 空差值明確揭露。HTML inline scripts 2/2 語法解析通過。
- 本節更新前最新 Master Register commit：`dc5dcc32a900aec5b0336bf4cba646b3c520cde9`；該 commit 的 GitHub Actions push workflow runs 為 0。
- 仍未完成原生 Node filesystem、完整 WP07、WP15 Python 3.15／Windows pywebview、Chromium、Google Sites 與遊戲內實機驗收；未部署 Google Sites，v70 FIX8 維持唯讀。
