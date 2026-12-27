# v71.11 continuation audit｜8-4 最新候選 HEAD／CI 複核

日期：2026-12-27（Asia/Taipei）

## 核對基準

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- PR #17：Open／Draft／未合併。
- 候選分支：`work/v71.11-empty-box-import-guard-2026-12-26`
- 本輪複核起始 HEAD：`eaef55b02366a56a5317e0fb5fad14d185e2d2d7`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 產品 Blob：`5ac6004bf8bfe7cfa53c96c6306d7158497789a9`
- 產品 SHA-256：`3a4df5cd0f26b3a662c8a0939d1e5a9d60fae275acf9a520539c84ab2bf419f2`
- 產品大小：913,541 bytes；v71.11 markers：6。
- Run `51971726181`：SUCCESS，30 個 job steps 全部成功。

## 本輪實際完成

1. 重新核對 PR metadata、候選 HEAD、產品 Blob、manifest、100 點矩陣與驗收清單。
2. 取得 Run `51971726181` job details，逐項確認 30 個步驟均成功；其中測試步驟包含矩陣格式、V3 adapter、Browser flush／JSON import、Linked write／close／abort、空 Box guard、manifest、HTML integrity、54 詞、PEN、source coverage、marginal、roll breakdown、six-slot solver、W0。
3. 更新 100 點矩陣的基準 HEAD，追加 8-4 CI 證據；維持 37 PASS／部分、63 BLOCKED。
4. 更新 `docs/V71_ACCEPTANCE_CHECKLIST.md`，加入 8-4 最新候選狀態。
5. 更新 v71.11 candidate manifest 的 verification commit／status，指向 Run `51971726181` 所驗證的候選 HEAD。
6. 沒有修改唯一產品 HTML、計分公式、玩家資料、存檔 schema 或正式計分基準。

## 仍未解除的阻擋

- M1：15／60 只有 community_reference，45／60 unverified；完整公式卡、官方／遊戲內數值與獨立複核未完成。
- M2：14 組強攻配置有六槽 witness；其他角色／變體、主副詞條互斥、套裝可達性與遊戲內取得仍未完成。
- M4：Native／Linked per-attempt destination result 尚未整合正式產品；WP-15 schema 尚未核定；WP-18／WP-24 正式核定結果勾選仍未完成。WP-24 B3 子問題已回答為選項 1（警告後允許直接離開／關閉，不要求第二次確認），但尚未形成完整正式產品修改授權。
- M3／M5／M6：完整瀏覽器互動、手機／桌面操作、存檔往返、可及性及全頁四語校對未完成。
- M7–M9：無正式 EXE、SHA、建置日誌、Windows／WebView2／桌寵／離線實機證據。
- M10：依 D-026，Sites 線上驗收前需先交接 1-2（Gemini Hydrogen）並通知負責人；尚未交接、部署或發布。

## 卡關／跳過紀錄

- 跳過 Native／Linked per-attempt 產品整合：正式存檔政策仍未完整核定；雖 WP-24 B3 子問題已有答案，但 WP-18 主要來源細節與兩份核定結果勾選仍未完成，避免擅自改變來源權威、部分成功及關閉語意。
- 跳過 Windows／瀏覽器／手機／遊戲內實測：目前工具沒有這些目標實機證據，不以 Node VM 代替。
- 跳過 EXE 建置與 Sites 部署：無已核准工具鏈／實機驗收／D-026 交接與發布核准。
- v70 FIX8 保持唯讀；不合併 main、不建立平行產品 HTML、不發布玩家正式版。

## 結論

本輪完成 Repository 複核、驗收文件／manifest 更新與既有 workflow 的 CI 結果確認。CI PASS 只覆蓋 Node／VM／靜態隔離測試；v71 仍未完整，不能標示正式完成或穩定發布。


## CI 失敗修復紀錄（同日）

- Run `51987958614` 曾失敗，失敗點只有 candidate manifest integrity test 的驗證 commit 固定值仍指向舊 SHA `6ee62000d13e3a06cc37b5e4a38a00ec1e9aa966`，但 manifest 已更新為 `eaef55b02366a56a5317e0fb5fad14d185e2d2d7`。
- 原始日誌顯示 manifest 的 SHA-256、Git Blob SHA、bytes、version markers、schema null 與部署狀態測試均通過；唯一失敗是 test fixture 沒有同步。
- 已將 `docs/testing/2026-12-26-v71-candidate-manifest.test.mjs` 的 expected verification commit、Run ID 與測試名稱同步為 manifest 現值。
- 這是測試基準不同步，不是產品 HTML／玩家存檔功能失敗；仍須等待修正後新 CI 確認。未把失敗 Run 當成成功。


## WP-24 決策狀態更正（直接核對核定單）

- 直接讀取 `docs/decisions/WP-24_保存完成與關閉等待政策_負責人核定單.md`：B3 子問題已填答「選項 1」，警告後允許玩家直接離開／關閉，不要求第二次確認。
- 核定人姓名不公開，核定日期記錄為 2026-12-24；正式核定結果勾選仍未完成。
- WP-18 核定單亦記錄 A1／B1／C2、核定日期 2026-12-24、核定人姓名不公開，但正式核定結果勾選仍未完成，且主要來源選擇／讀取失敗時的操作細節待補。
- 因此，先前「B3 子問題未回答」是文件摘要過時，本次已更正；但不把已填答選項升格成正式核定授權。
- WP-15 目前在 `docs/decisions/` 未找到正式核定單；僅有舊稽核／測試文件，schema 仍未核定。


## 8-5｜WP-24 核定單校正與 WP-15 Builder AST 測試

- 直接讀取 WP-24 核定單後確認：B3 子問題已回答選項 1（警告後允許直接離開／關閉，不要求第二次確認）；核定日期記錄為 2026-12-24，核定人姓名不公開。正式核定結果勾選仍未完成。
- WP-18 核定單記錄 A1／B1／C2、核定日期 2026-12-24、核定人姓名不公開；正式核定結果勾選仍未完成，且主要來源選定／讀取失敗時的操作細節待補。
- WP-15 正式決策核定單目前不存在於 `docs/decisions/`；schema 仍未核定。
- 將既有 `docs/testing/2026-12-19-v71-wp15-production-save-guard-tests.py` 接入 v71 GitHub Actions。Run `51988274886` 使用 GitHub Ubuntu 26.04 runner、Python 3.14.4，執行 24 個 production Builder AST／合成存檔案例，**24/24 PASS**。
- 測試使用 TemporaryDirectory 合成檔案，擷取 Builder ENTRY_TEMPLATE 中的 production helper 與 ApiController load／write methods；未讀取或修改玩家真實存檔。
- Python 3.14.4 輸出一則 embedded ENTRY_TEMPLATE 的 invalid escape sequence `\\Z` SyntaxWarning；24 項測試仍全部通過。此環境不是 Builder 宣告的 Python 3.15.3 Preview，因此不能據此宣稱 Python 3.15／Windows／pywebview 相容。
- 同一 Run 的 30 個 workflow steps 全部 SUCCESS。這增加了 Builder save guard 的 AST 測試證據，但不解除 WP-15 schema 決策、Native／Linked per-attempt 整合或 Windows 實機阻擋。
