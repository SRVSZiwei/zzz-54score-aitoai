# 2027-01-01｜舊版角色面板 CSV 逐欄比對稽核

## 範圍與來源

- 工作分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
- 舊檔：`mailbox/00-Shared/未整理/zzz_agents_lv60_fixed.csv`
- 舊檔 Git Blob SHA：`bcf09c44465fd0c3d676402173ae79e5ecb1849b`
- 比對基準：`docs/testing/generated/nanoka-agents-reconciled-candidate.csv`（由 Nanoka archive RAR 的 67 份 TXT 解析，不是 live crawl 的直接輸出）
- 候選檔 Git Blob SHA：`66f25ed5ab3b4e1b63c56a48ec5b2b53ac095c34`
- 候選檔是 RAR archive 的 67 份 TXT 解析結果。Run `52999291506` 是另一個獨立 live crawl，67/67 頁成功、67 個唯一 ID；與 RAR-derived candidate 比較時，沒有已確認欄位 mismatch，但 Sunbringer CRIT DMG 與 Roxy Laceration DMG 兩筆 live DOM-only 欄位維持空白＋ambiguous。兩種來源不可混稱。
- 這是第三方公開資料與舊 CSV 的欄位比對，不是官方遊戲資料核准；不得直接將候選 CSV 匯入產品。

## 一、檔案完整性

| 檢查 | 結果 |
|---|---:|
| 舊 CSV 資料列 | 67 |
| 唯一 ID | 67 |
| 重複 ID | 0 |
| Rank 欄位空白 | 67/67 |
| HP 空白 | 0 |
| ATK 空白 | 0 |
| DEF 空白 | 0 |
| Impact 空白 | 0 |
| CRIT Rate 空白 | 0 |
| CRIT DMG 空白 | 0 |
| Anomaly Mastery 空白 | 0 |
| Anomaly Proficiency 空白 | 0 |
| PEN Ratio 空白 | 6 |
| Energy Regen 空白 | 0 |

## 二、與 live candidate 的逐欄差異

比對欄位：HP、ATK、DEF、Impact、CRIT Rate、CRIT DMG、Anomaly Mastery、Anomaly Proficiency、PEN Ratio、Energy Regen。

- 共發現 32 個欄位差異，集中於 4 類：
  - **18 筆 ATK**：舊 CSV 的 ATK 與 HP 完全相同；Nanoka live panel 顯示不同 ATK。
  - **6 筆 DEF**：舊 CSV 的 DEF 與 HP 完全相同；Nanoka live panel 顯示不同 DEF。
  - **6 筆 Energy Regen**：舊 CSV 填 2 或 0，但 Nanoka 頂層面板沒有 Energy Regen；這 6 位 Rupture 的候選資料使用 Decibel Regen 欄位。不得把 Decibel Regen 當 Energy Regen。
  - **2 筆 CRIT DMG**：Sunbringer 舊值 `5`、Claret 舊值 `16%`；Nanoka 頂層面板對兩者均未提供 CRIT DMG，且欄位已由 crawler 標為 `not_present_in_top_panel`。舊值來源與語意未確認，不可直接判定為有效暴傷。
- 其餘比對欄位沒有差異。
- 32 筆差異不是 32 名不同角色；同一角色可能只在一欄有差異。

## 三、32 筆差異明細

| ID | 角色 | 欄位 | 舊 CSV | RAR-derived candidate | candidate 狀態 |
|---:|---|---|---:|---:|---|
| 1021 | Nekomata | ATK | 7560 | 910 | ok |
| 1041 | Soldier 11 | ATK | 7673 | 888 | ok |
| 1051 | Yidhari | Energy Regen | 2 | （空白） | not_present_in_top_panel |
| 1061 | Corin | ATK | 6976 | 807 | ok |
| 1071 | Caesar | DEF | 9526 | 753 | ok |
| 1081 | Billy | ATK | 6907 | 787 | ok |
| 1111 | Anton | ATK | 7219 | 791 | ok |
| 1121 | Ben | DEF | 8577 | 724 | ok |
| 1191 | Ellen | ATK | 7673 | 938 | ok |
| 1201 | Harumasa | ATK | 7405 | 915 | ok |
| 1241 | Zhu Yuan | ATK | 7482 | 919 | ok |
| 1271 | Seth | DEF | 8701 | 746 | ok |
| 1291 | Hugo | ATK | 7940 | 919 | ok |
| 1301 | Orphie & Magus | ATK | 7788 | 929 | ok |
| 1321 | Evelyn | ATK | 7788 | 929 | ok |
| 1341 | Zhao | DEF | 9117 | 701 | ok |
| 1371 | Yixuan | Energy Regen | 2 | （空白） | not_present_in_top_panel |
| 1381 | Soldier 0 - Anby | ATK | 7673 | 929 | ok |
| 1421 | Pan Yinhu | DEF | 8453 | 712 | ok |
| 1431 | Ye Shunguang | ATK | 7673 | 938 | ok |
| 1441 | Manato | Energy Regen | 0 | （空白） | not_present_in_top_panel |
| 1461 | Seed | ATK | 7673 | 929 | ok |
| 1471 | Banyue | Energy Regen | 2 | （空白） | not_present_in_top_panel |
| 1521 | Cissia | ATK | 7673 | 938 | ok |
| 1531 | Starlight - Billy | Energy Regen | 2 | （空白） | not_present_in_top_panel |
| 1551 | Pyrois | ATK | 7673 | 924 | ok |
| 1591 | Sigrid | ATK | 7788 | 938 | ok |
| 1601 | Sunbringer | CRIT DMG | 5 | （空白） | not_present_in_top_panel |
| 1611 | Claret | CRIT DMG | 16% | （空白） | not_present_in_top_panel |
| 1631 | Severian | ATK | 7826 | 933 | ok |
| 1661 | Robin | DEF | 8754 | 706 | ok |
| 1691 | Hugie | Energy Regen | 2 | （空白） | not_present_in_top_panel |

## 四、ATK／DEF 系統性異常名單

### ATK 與 HP 相同（18 筆）

Nekomata 1021、Soldier 11 1041、Corin 1061、Billy 1081、Anton 1111、Ellen 1191、Harumasa 1201、Zhu Yuan 1241、Hugo 1291、Orphie & Magus 1301、Evelyn 1321、Soldier 0 - Anby 1381、Ye Shunguang 1431、Seed 1461、Cissia 1521、Pyrois 1551、Sigrid 1591、Severian 1631。

例：Ye Shunguang（ID 1431）舊 CSV 為 HP 7673／ATK 7673；live candidate 為 HP 7673／ATK 938。舊 ATK 欄明顯沿用 HP 值，不能拿來作為攻擊面板基準。

### DEF 與 HP 相同（6 筆）

Caesar 1071、Ben 1121、Seth 1271、Zhao 1341、Pan Yinhu 1421、Robin 1661。

例：Caesar（ID 1071）舊 CSV 為 HP 9526／DEF 9526；live candidate 為 HP 9526／DEF 753。

## 五、Energy Regen 與 Decibel Regen 分流

舊 CSV 將以下六位的 Energy Regen 填入 2 或 0：Yidhari 1051、Yixuan 1371、Manato 1441、Banyue 1471、Starlight - Billy 1531、Hugie 1691。

Nanoka live crawl 在這些角色的頂層面板沒有 Energy Regen；相對地，候選資料記錄 Decibel Regen。兩者是不同欄位，不得互相填補。舊 CSV 的數值可能是舊來源、其他面板或錯誤映射，現階段保留原始值但標記不採用。

## 六、資料處理結論

1. 舊 CSV 保留原檔，不覆寫、不刪除。
2. 18 筆 ATK 與 6 筆 DEF 不採用舊 CSV 值作為目前面板基準。
3. 6 筆 Energy Regen 不可從 Decibel Regen 推定；維持來源待核實。
4. Sunbringer／Claret 的 CRIT DMG 舊值維持來源待核實；Nanoka crawler 已安全留空，不能用舊值填回。
5. 67/67 Rank 空白是舊 CSV 欄位缺漏；候選檔有 Rank Evaluation，但仍只屬第三方資料。
6. 不把 Nanoka candidate 視為官方資料，也不匯入唯一產品 HTML。
7. 後續如需建立清理版，應另存新檔並逐欄保留來源、證據狀態及原值，不得覆寫歷史 CSV。

**判定：舊 CSV 有明確系統性欄位污染，不能作為目前 67 名角色的可靠面板來源。已完成結構／欄位差異盤點；未完成官方資料核實及清理版核准。**
