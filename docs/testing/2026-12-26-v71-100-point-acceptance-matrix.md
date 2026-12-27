# v71 100 項目標稽核矩陣（候選版）

日期：2026-12-26  
基準：PR #17 候選分支 `work/v71.11-empty-box-import-guard-2026-12-26`；本輪初始 HEAD `eb88851b0e37b757aa9aba6d7f2b8e9b6282efd3`（2026-12-27 09:24 Asia/Taipei）；唯一產品主程式 `shared/app/ZZZ54Score_v70_Source.html`。

## 判讀規則

- `PASS｜CI` 僅代表 GitHub Actions Node／VM／靜態隔離測試通過，不代表實機。
- `PASS｜Repository` 代表檔案、版本識別或 GitHub 狀態已直接核對。
- `部分` 代表已有社群來源或部分證據，不代表官方核實或公式完成。
- `BLOCKED` 代表證據缺失、實機不可由目前工具完成，或需專案負責人正式決策。
- 100 項是驗收檢查點數量，不是 100 項全數完成；不得把未通過項目改標完成。

## 數量摘要

| 分類 | 檢查點 | PASS／部分 | BLOCKED |
|---|---:|---:|---:|
| M0 基準與可追溯性 | 10 | 10 | 0 |
| M1 角色公式與來源 | 10 | 9 | 1 |
| M2 六槽與合法性 | 10 | 3 | 7 |
| M3 功能與回歸 | 10 | 8 | 2 |
| M4 玩家資料保存安全 | 10 | 6 | 4 |
| M5／M6 介面與擴充 | 10 | 2 | 8 |
| M7 Windows Builder／EXE | 10 | 0 | 10 |
| M8 桌面寵物 | 10 | 0 | 10 |
| M9 Windows／WebView2／離線矩陣 | 10 | 0 | 10 |
| M10 發布與回退 | 10 | 0 | 10 |
| **合計** | **100** | **38** | **62** |

## 100 個逐項檢查點

### M0 基準與可追溯性

1. **唯一產品主程式路徑固定為 shared/app/ZZZ54Score_v70_Source.html** — PASS｜Repository
2. **產品 Git Blob SHA 已核對** — PASS｜Repository
3. **產品 SHA-256 已核對** — PASS｜CI log
4. **產品 byte length 已核對** — PASS｜CI log
5. **v71.11 版號標記數已核對為 6** — PASS｜CI log
6. **候選 manifest 存在且記錄 canonical source** — PASS｜Repository
7. **manifest 的 schemaVersion 明確標為 null，未虛構** — PASS｜Repository
8. **候選分支名稱及 HEAD 已核對** — PASS｜GitHub
9. **PR #17 維持 Draft／Open／未合併** — PASS｜GitHub
10. **main 未合併、Sites 未部署、未發布玩家版** — PASS｜GitHub／manifest

### M1 角色公式與來源

11. **60 個角色 ID 數量已盤點** — PASS｜靜態盤點
12. **60 個角色 ID 唯一性已盤點** — PASS｜靜態盤點
13. **44 個理論測定標記數已盤點** — PASS｜靜態盤點
14. **16 個未測定標記數已盤點** — PASS｜靜態盤點
15. **15／60 community_reference 狀態已登錄** — PASS｜來源登錄，不等於公式核實
16. **45／60 unverified 已明確保留** — PASS｜來源登錄
17. **Sunbringer 來源差異與條件提示已記錄** — 部分｜社群來源
18. **Claret +15／+30 來源差異已記錄** — 部分｜社群來源
19. **Roxy 10%／20% Laceration 上限衝突已記錄** — 部分｜社群來源
20. **60 張公式卡、逐角色獨立複核及遊戲內面板核對** — BLOCKED｜未完成

### M2 六槽與合法性

21. **14 組強攻配置 solver witness 已重新測試** — PASS｜Node／VM
22. **14 組 × 54 詞算術檢查已執行** — PASS｜Node／VM
23. **六槽 witness UI／wrapper 回歸已執行** — PASS｜Node／VM
24. **其餘角色六槽模板完整性** — BLOCKED｜缺資料
25. **所有角色變體六槽合法性** — BLOCKED｜缺資料
26. **套裝件數及套裝互斥驗證** — BLOCKED｜未完成
27. **主詞條與副詞條互斥驗證** — BLOCKED｜未完成
28. **初始 roll 品質／分布合法性** — BLOCKED｜未完成
29. **實際遊戲可裝備／可取得性** — BLOCKED｜未實測
30. **全角色已知合法／非法／邊界／缺資料測試** — BLOCKED｜未完成

### M3 功能與回歸

31. **完整 HTML script／style 靜態完整性** — PASS｜CI
32. **Inline JavaScript 語法編譯** — PASS｜CI
33. **54 詞攻擊來源回歸** — PASS｜CI
34. **非整數 PEN 17／9 與 17.5／9 警告回歸** — PASS｜CI
35. **raw score 與 display cap 分離回歸** — PASS｜CI
36. **preview-only 角色分類計數排除回歸** — PASS｜CI
37. **Sunbringer 200% crit-cap 邊界隔離測試** — PASS｜CI
38. **Claret 200% crit-cap 邊界隔離測試** — PASS｜CI
39. **完整瀏覽器互動及跨頁操作** — BLOCKED｜未實機
40. **手機／桌面完整操作與存檔往返** — BLOCKED｜未實機

### M4 玩家資料保存安全

41. **Browser 匯入前舊值快照測試** — PASS｜Node／VM
42. **Browser 多鍵暫時失敗補償回滾測試** — PASS｜Node／VM
43. **持續失敗時回滾不完整警告測試** — PASS｜Node／VM
44. **快照讀取失敗 fail-closed 測試** — PASS｜Node／VM
45. **Linked write／close／abort 合成情境** — PASS｜Node／VM
46. **WP-15 save schema 正式核定** — BLOCKED｜待負責人
47. **WP-18 來源權威正式核定** — BLOCKED｜待負責人
48. **WP-24 關閉等待／離開政策正式核定** — BLOCKED｜待負責人
49. **Browser per-key 結果旗標與跨 key 回歸** — 部分｜Node VM 反向順序 2 案例通過；Native／Linked per-attempt result 整合仍待完成
50. **Chrome／Edge／WebView2 實體磁碟及 pagehide 驗收** — BLOCKED｜未實機

### M5／M6 介面與擴充

51. **v71.9 mindscape tier-gating 靜態回歸** — PASS｜CI
52. **四語缺資料提示路徑已有測試** — PASS｜CI
53. **完整 UI 桌面視窗尺寸回歸** — BLOCKED｜未實機
54. **窄螢幕／手機版排版回歸** — BLOCKED｜未實機
55. **所有互動元件鍵盤操作** — BLOCKED｜未實機
56. **焦點管理與螢幕閱讀器驗收** — BLOCKED｜未驗收
57. **全頁四語文案逐項校對** — BLOCKED｜未完成
58. **1–6 號位主詞條完整顯示** — BLOCKED｜資料與 UI 未完成
59. **主詞條來源與槽位互斥提示** — BLOCKED｜未完成
60. **完整新功能需求與負責人核定** — BLOCKED｜未完成

### M7 Windows Builder／EXE

61. **正式 Builder 來源與版本鎖定** — BLOCKED｜未核定
62. **正式建置環境與工具鏈鎖定** — BLOCKED｜未建立
63. **EXE 成品產生** — BLOCKED｜不存在
64. **EXE SHA-256 與檔案大小** — BLOCKED｜無成品
65. **Windows 乾淨環境啟動測試** — BLOCKED｜未實機
66. **安裝／Portable／升級路徑測試** — BLOCKED｜未實機
67. **資料遷移及回退測試** — BLOCKED｜未實機
68. **離線使用與長時間執行測試** — BLOCKED｜未實機
69. **正式 GitHub Release 附件** — BLOCKED｜不存在
70. **EXE 發布核准** — BLOCKED｜未核准

### M8 桌面寵物

71. **透明視窗真透明驗收** — BLOCKED｜未實機
72. **滑鼠穿透開關驗收** — BLOCKED｜未實機
73. **多螢幕座標與 DPI 驗收** — BLOCKED｜未實機
74. **視窗置頂／焦點行為** — BLOCKED｜未實機
75. **T1 啟動情境** — BLOCKED｜未驗收
76. **T2 拖曳情境** — BLOCKED｜未驗收
77. **T3 穿透切換情境** — BLOCKED｜未驗收
78. **T4 多螢幕情境** — BLOCKED｜未驗收
79. **T5 DPI 變更情境** — BLOCKED｜未驗收
80. **T6–T9 完整情境與長時間穩定性** — BLOCKED｜未驗收

### M9 Windows／WebView2／離線矩陣

81. **Windows 版本矩陣** — BLOCKED｜未實機
82. **WebView2 runtime 版本矩陣** — BLOCKED｜未實機
83. **中文使用者名稱／特殊字元路徑** — BLOCKED｜未實機
84. **OneDrive 重新導向資料夾** — BLOCKED｜未實機
85. **Defender／SmartScreen／第三方防毒** — BLOCKED｜未實機
86. **繁中／英文系統語言** — BLOCKED｜未實機
87. **Portable／System 寫入位置** — BLOCKED｜未實機
88. **重複啟動／捷徑／固定圖示** — BLOCKED｜未實機
89. **離線存檔、重新啟動與資料往返** — BLOCKED｜未實機
90. **Windows 實測截圖、日誌與環境紀錄** — BLOCKED｜未建立

### M10 發布與回退

91. **獨立審查者完整複核** — BLOCKED｜未完成
92. **負責人正式版號與發布內容核准** — BLOCKED｜未核准
93. **唯讀版本快照及回退說明** — BLOCKED｜未建立正式版
94. **stable 目錄正式版歸檔** — BLOCKED｜未核准
95. **離線 HTML 衍生物與來源 SHA 對應** — BLOCKED｜未建立
96. **Gemini Hydrogen 1-2 D-026 交接** — BLOCKED｜未完成
97. **Google Sites 桌面／手機重嵌與實測** — BLOCKED｜未開始
98. **公開入口／四語／主要功能發布後抽查** — BLOCKED｜未發布
99. **正式發布前 P0／P1 清零** — BLOCKED｜未完成
100. **正式發布與回退演練** — BLOCKED｜未核准

## 結論

本矩陣將 v71 拆成 100 個可追蹤驗收點。已完成的項目集中在 Repository 識別、CI 靜態回歸及有限的 Node／VM 存檔測試；角色公式全覆蓋、全角色六槽合法性、正式存檔政策、瀏覽器／手機／Windows 實測、D-026 交接及發布核准仍是阻擋。這份矩陣不授權合併 main、Sites 部署或玩家發布。



## 2026-12-26｜8-3 Native／Linked 保存路徑現況複核

- 本次直接讀取 PR #17 HEAD `f94e4ba959cc92dbe0dd0fc54262645728f71e2c` 的唯一產品主程式；產品 Blob 仍為 `5ac6004bf8bfe7cfa53c96c6306d7158497789a9`。
- Native `syncDesktopDiskSave()` 仍以全域 `desktopDiskSaveLastOk` 記錄最後結果；Linked `queueLinkedFileWrite()` 仍以全域 `linkedFileSaveLastOk` 記錄最後結果。兩者沒有 per-attempt identity、attemptId 或各目的地結果物件。
- `flushPendingSaves()` 仍先重設 Native／Linked 狀態，再排入／等待目前的 Promise chain；回報的是當前全域旗標，不是可追溯的單次保存結果。
- `pagehide` handler 只呼叫 flush 並附加 catch，不等待完成。這是現行程式行為盤點；是否改為等待或允許離開，受 WP-24 未核定的 B3 子問題限制，不擅自更改。
- WP-18 已收到 A1／B1／C2 選項，但正式核定欄仍空白；WP-24 已收到 A2／B3／C3／D1，但 B3 子問題及核定欄仍空白。不得將選項提交視為產品修改授權。WP-15 schema 亦未核定，manifest 的 save_schema_version.value 仍為 null。
- 因上述正式決策未核定，本輪不把 V3 per-attempt prototype 接入正式產品，避免改變主要來源、部分成功與關閉等待語意。
- 最新 HEAD 對應 push CI Run `51968229492`（#179）SUCCESS；此為 Node／VM／靜態隔離測試，不代表 Native 實際磁碟、File System Access API、pagehide、Chrome／Edge／WebView2 或 Windows 實測。
- 100 點矩陣原有 37 PASS／部分、63 BLOCKED 統計不變；本次只更新基準 HEAD 與補充證據，不把缺少的實機或負責人核定改標通過。

**結論：Native／Linked per-attempt destination result 仍是 M4 阻擋；此輪完成最新 HEAD 與程式行為複核，沒有擅自更改存檔政策、產品 HTML、玩家資料或發布狀態。**


## 2026-12-27｜8-4 最新候選 HEAD 與 CI 重新核對

- PR #17 最新核對：Open／Draft／未合併；候選分支 `work/v71.11-empty-box-import-guard-2026-12-26`。
- 本節基準 HEAD：`eaef55b02366a56a5317e0fb5fad14d185e2d2d7`。
- 唯一產品主程式 Blob：`5ac6004bf8bfe7cfa53c96c6306d7158497789a9`；SHA-256：`3a4df5cd0f26b3a662c8a0939d1e5a9d60fae275acf9a520539c84ab2bf419f2`；913,541 bytes；v71.11 markers 6。
- 最新 HEAD 對應 GitHub Actions Run `51971726181` SUCCESS；30 個 job steps 全部成功。包含 100 點矩陣格式、V3 mapping、WP-24 prototype、Browser flush／JSON import、Linked write／close／abort、空 Box guard、manifest、完整 HTML、54 詞、PEN、來源覆蓋、邊際診斷、roll breakdown、六槽 solver、W0 回歸。
- 上述仍是 GitHub Actions Node 22／VM／靜態隔離測試，不代表 Chrome／Edge／WebView2、手機、Windows、Google Sites 或遊戲內實機驗收。
- 100 點狀態統計維持 37 PASS／部分、63 BLOCKED；本輪沒有任何實機項目取得新證據，因此不改標記。
- 8-3 的 Native／Linked source-level review 仍成立：每次保存結果識別未整合正式產品；WP-15／WP-18／WP-24 未核定，不能擅自變更資料保存政策。
- 此次只更新追蹤基準與證據，不修改產品 HTML、玩家資料、正式計分基準、存檔 schema；不合併 main、不部署 Sites、不發布。


## 2026-12-27｜WP-15 Builder AST 與正式決策狀態補充

- 新增 CI step 執行 `docs/testing/2026-12-19-v71-wp15-production-save-guard-tests.py`；Run `51988274886` 使用 Ubuntu 26.04／Python 3.14.4，24 tests／24 PASS。
- 測試擷取 Builder ENTRY_TEMPLATE 的 production helper 與 ApiController load／write methods，使用合成 TemporaryDirectory；沒有玩家資料讀寫。
- Python 3.14.4 有 embedded ENTRY_TEMPLATE invalid escape `\\Z` SyntaxWarning；不是 Python 3.15.3 Preview／Windows 實測。
- WP-24 B3 子問題已在核定單填答為選項 1（警告後允許直接離開／關閉）；正式核定結果勾選仍未完成。
- WP-18 正式核定結果勾選仍未完成，主要來源選定及讀取失敗細節待補。
- WP-15 尚未找到正式核定單；save schema 仍為 null。上述 24/24 測試不代表正式 schema 核定或整體 M4 通過。


## 2026-12-27｜8-6 狀態更正

- WP-24 B3 子問題狀態已更正：已回答選項 1，警告後允許直接離開／關閉，不要求第二次確認。舊段落若稱「B3 子問題未回答」均以本補充為準。
- WP-24 正式核定結果勾選仍未完成；WP-18 正式核定結果勾選仍未完成，且主要來源選定／讀取失敗細節待補；WP-15 schema 未核定。
- Native／Linked per-attempt destination result 尚未整合正式產品，因保存政策未完整核定而繼續跳過。
- 100 點狀態維持 37 PASS／部分、63 BLOCKED；此為證據狀態分類，不是完成百分比。
- 本次只修正紀錄，不修改唯一產品 HTML、玩家資料、schema、保存政策或發布狀態。


## 2026-12-27｜8-7 狀態數量重新計算

逐筆解析 100 個編號檢查點後，實際分類為 **34 PASS、4 部分、62 BLOCKED**；因此 PASS／部分合計 **38**，BLOCKED 為 **62**。舊摘要表 M4 少計 1 個部分項目（第 49 項 Browser per-key 結果旗標與跨 key 回歸），已修正 M4 分組為 6／4 及總計 38／62。此為狀態分類校正，不代表完成率或實際功能完成數。
