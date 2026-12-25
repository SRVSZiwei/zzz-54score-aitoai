# v71.1 未稽核候選｜14 組強攻六槽 54 詞存在性驗證器

日期：2026-12-26  
驗證範圍：目前產品內 14 組強攻配置

## 求解模型
- 六槽固定模板：1／3／5 號使用暴率、暴傷、大攻%、小攻；2 號使用暴率、暴傷、大攻%、穿透值；4 號使用暴率、大攻%、小攻、穿透值；6 號使用暴率、暴傷、小攻、穿透值。
- 每槽恰有 4 種不同副詞條，合計 9 次 roll；每種副詞條在單槽為 1–6 次。
- 對每個角色從現有 54 詞分配文字抽取五類總數，再以 DFS／memoized backtracking 搜尋六槽分配；找到解才回報「可實現」。

## 驗證結果
- 14／14 強攻配置均找到六槽 witness。
- 每個 witness 六槽合計均為 54；每槽 9 次、4 種不同副詞條、每種每槽 1–6 次；五類總數與目標分配完全一致。
- 不可能目標向量（例如 54 次暴傷且其他類別為 0）會回傳無解。
- 目前不在 14 組 ATTACK_CONFIGS 的角色／變體一律顯示「缺資料」，不將缺資料偽裝成不可實現。

## 明確限制
- 這是存在性 witness，不是全域最佳化。
- 使用共用主詞條模板，不涵蓋每個角色不同的最佳主詞條選擇。
- 尚未驗證 2／4 件套裝組合、實際遊戲內掉落、roll 數值大小／品質分布、角色特定技能或隊伍條件。
- 其餘角色／變體尚未建立完整六槽模板，仍屬 M2 未完成。

**判定：** 14 組強攻六槽存在性驗證已實作；全角色 M2 尚未完成。


## CI 結果（2026-12-26）

- GitHub Actions Run `51815179776` SUCCESS；六槽 54 詞 solver 測試 8／8 PASS。
- 14／14 強攻配置均找到 solver-generated witness；每槽 9 次、4 種相異副詞條、單槽單類 1–6 次；五類總數回加吻合。
- 同次 CI：raw score 8／8、preview count 5／5、54 詞回歸 6／6、manifest 6／6、角色覆蓋 6／6、邊際診斷 9／9、分配算術 6／6 PASS；W0 182 assertions／248 production calls PASS。
- Pagehide／Pywebview Close Flush Static Audit workflow 同次 SUCCESS；這是靜態稽核，不是 WebView2／Windows 實機驗收。


## 六槽見證明細 UI（2026-12-26）

- 可行結果新增可展開的六槽見證分配明細，逐槽列出暴率／暴傷／大攻／小攻／穿透值 roll 次數及共用主詞條假設。
- 新增一項 UI 明細回歸測試，六槽 validator 測試由 8 項增至 9 項；CI 待執行。


## 六槽見證明細 UI 的 CI 修正（2026-12-26）

- Run `51815776523`：產品語法、前置回歸與 Git Blob SHA／byte length 均通過；manifest 的 SHA-256 欄位與 CI 實際 sha256sum 不一致，導致 manifest suite 5／6。這是 manifest hash 記錄錯誤，不是產品測試失敗。
- 已改用 GitHub Actions 的精確 SHA-256：`9190291f0dbe3cb81b675840b53089630b499fc3b9c0f45ee390f89bf2581de4`，903,931 bytes；重新執行 CI 待回報。


## 六槽見證明細 UI CI 結果

- Run `51815959655` SUCCESS；六槽 validator／見證明細測試 9／9 PASS。
- 新增可展開見證分配，逐槽列出五類副詞條次數與共用主詞條模板；只顯示求解器產生的存在性見證。
- 同次 CI manifest 6／6、角色來源覆蓋 6／6、邊際診斷 9／9、分配算術 6／6、W0 182 assertions／248 score calls PASS。


## v71.1 CI 驗證（2026-12-26）

- GitHub Actions Run `51817210739` SUCCESS。
- 六槽 solver／validator wrapper／可展開 witness UI：15／15 PASS；含可實現、不可實現、缺資料、變體覆寫與 witness 明細測試。
- Manifest identity 6／6 PASS；產品 SHA-256 `299956311f8db05067845be993267b1a023746c5cffd3dc8d57b5f5a951d7d69`，Git Blob `c73948006b9a5e4e1f011749db0dfbef794a5119`，904,348 bytes。
