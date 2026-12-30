# Nanoka 爬蟲與舊 CSV 欄位稽核（2026-12-30）

## 範圍與來源

本紀錄只處理 Nanoka 公開角色資料與舊爬蟲輸出，不修改產品主程式、v70 FIX8、玩家存檔或正式網站。

- 舊爬蟲：`mailbox/00-Shared/未整理/zzz.nanoka爬蟲.py`
  - Blob SHA：`6ddc42ca30f5946b0c8c54332e45e020ff6fe58f`
- 舊 CSV：`mailbox/00-Shared/未整理/zzz_agents_lv60_fixed.csv`
  - Blob SHA：`bcf09c44465fd0c3d676402173ae79e5ecb1849b`
  - 資料筆數：67
- 原始壓縮檔：`mailbox/00-Shared/未整理/nanoka_crawl_output.rar`
  - Blob SHA：`61f6a41ccd442c89b876451901cf9f42cd4efa45`
  - 大小：2,841,263 bytes
  - SHA256：`b884136d03b700dff973b990528fa9068bc8dbbd4cd429acb61576ef9a29b009`
  - **已成功解壓與盤點：204 個檔案、16,327,048 bytes（68 HTML、68 JSON、67 TXT、1 CSV）。**
  - Manifest：67 個角色 ID、67 頁成功、0 review、0 failed；來源 `https://zzz.nanoka.cc/character`。
- 新爬蟲：`tools/nanoka_agent_crawler.py`
  - 本紀錄對應分支：`work/v71.15-nanoka-crawl-audit-2026-12-30`
  - 資料盤點產出基準 commit：`5e9705ce2f129a5e0c69486061a34d3986189c02`
  - 爬蟲 Blob SHA：`33fdba44626462fead56fadb6c50e5b654d03a60`
  - 共用解析器：`tools/nanoka_text_parser.py`，Blob SHA `68fc50b1cb90805cd39653454d8dfd10a9a97879`
  - 回歸測試：`tools/test_nanoka_text_parser.py`，Blob SHA `32bca6a1a1e8d837072250d6348dbede9bdcacd2`

## 已確認的舊 CSV 問題

本節只針對 `mailbox/00-Shared/未整理/zzz_agents_lv60_fixed.csv`；RAR 內的 `nanoka_crawl_output/agents.csv` 是另一份 67 筆資料，兩份 CSV 不可混為一談。

### 1. Rank 欄位完全空白

67 筆資料的 `Rank` 欄全部為空。這代表舊 CSV 沒有提供可用的 Rank 資料，不能把空白當成同一種稀有度或預設值。

### 2. HP 與 ATK／DEF 大量完全相同

- 18 筆角色的 ATK 數值與 HP 完全相同。
- 6 筆防禦角色的 DEF 數值與 HP 完全相同。

ATK=HP 名單：
Nekomata、Soldier 11、Corin、Billy、Anton、Ellen、Harumasa、Zhu Yuan、Hugo、Orphie & Magus、Evelyn、Soldier 0 - Anby、Ye Shunguang、Seed、Cissia、Pyrois、Sigrid、Severian。

DEF=HP 名單：
Caesar、Ben、Seth、Zhao、Pan Yinhu、Robin。

這 24 筆已全部逐一開啟 Nanoka 對應角色頁，確認為舊 CSV 欄位錯誤，並取得可回填的來源數值：

ATK（舊 CSV → Nanoka）：
| 角色 | ID | 舊 ATK | Nanoka ATK |
|---|---:|---:|---:|
| Nekomata | 1021 | 7,560 | 910 |
| Soldier 11 | 1041 | 7,673 | 888 |
| Corin | 1061 | 6,976 | 807 |
| Billy | 1081 | 6,907 | 787 |
| Anton | 1111 | 7,219 | 791 |
| Ellen | 1191 | 7,673 | 938 |
| Harumasa | 1201 | 7,405 | 915 |
| Zhu Yuan | 1241 | 7,482 | 919 |
| Hugo | 1291 | 7,940 | 919 |
| Orphie & Magus | 1301 | 7,788 | 929 |
| Evelyn | 1321 | 7,788 | 929 |
| Soldier 0 - Anby | 1381 | 7,673 | 929 |
| Ye Shunguang | 1431 | 7,673 | 938 |
| Seed | 1461 | 7,673 | 929 |
| Cissia | 1521 | 7,673 | 938 |
| Pyrois | 1551 | 7,673 | 924 |
| Sigrid | 1591 | 7,788 | 938 |
| Severian | 1631 | 7,826 | 933 |

DEF（舊 CSV → Nanoka）：
| 角色 | ID | 舊 DEF | Nanoka DEF |
|---|---:|---:|---:|
| Caesar | 1071 | 9,526 | 753 |
| Ben | 1121 | 8,577 | 724 |
| Seth | 1271 | 8,701 | 746 |
| Zhao | 1341 | 9,117 | 701 |
| Pan Yinhu | 1421 | 8,453 | 712 |
| Robin | 1661 | 8,754 | 706 |

**結論：24/24 筆已由對應角色頁逐筆確認；舊 CSV 的 ATK／DEF 不能沿用。** 這些值目前是來源交叉核對結果，尚未覆寫舊 CSV 或匯入面板工具。

### 3. CRIT DMG 欄位不符合 Nanoka 當前角色面板

舊 CSV：
- Sunbringer：CRIT DMG = `5`
- Claret：CRIT DMG = `16%`

Nanoka 角色頁目前顯示兩者皆有 `Laceration DMG 150%`，而沒有顯示 CRIT DMG 這個頂層欄位。故上述兩個 CSV 值均**不能當成已核實的 CRIT DMG**；舊 CSV 也缺少 `Laceration DMG` 欄。

直接核對：
- https://zzz.nanoka.cc/character/1601
- https://zzz.nanoka.cc/character/1611

兩頁目前可見共同面板：
- Sunbringer：HP 5,736、ATK 626、DEF 441、Impact 93、CRIT Rate 33.8%、Laceration DMG 150%、Anomaly Mastery 78、Anomaly Proficiency 77、PEN Ratio 0%、Energy Regen 0、Sharpness Regen 1.5。
- Claret：HP 5,651、ATK 626、DEF 441、Impact 93、CRIT Rate 33.8%、Laceration DMG 150%、Anomaly Mastery 80、Anomaly Proficiency 79、PEN Ratio 0%、Energy Regen 0、Sharpness Regen 1.5。

### 4. Energy Regen 與 Decibel Regen 被混為一談

舊爬蟲把「銳能自動累積」、「分貝回复」與真正的 Energy Regen 放在同一組 `Energy Regen` aliases。Nanoka 頂層面板實際會依角色顯示不同資源欄位。

獨立核對的命破角色：
- Yidhari（1051）：Nanoka 顯示 Decibel Regen 2；舊 CSV 將 2 寫入 Energy Regen。
- Yixuan（1371）：Nanoka 顯示 Decibel Regen 2；舊 CSV 將 2 寫入 Energy Regen。
- Manato（1441）：Nanoka 顯示 Decibel Regen 0；舊 CSV 將 0 寫入 Energy Regen。
- Banyue（1471）：Nanoka 顯示 Decibel Regen 2；舊 CSV 將 2 寫入 Energy Regen。
- Starlight - Billy（1531）：Nanoka 顯示 Decibel Regen 2；舊 CSV 將 2 寫入 Energy Regen。
- Hugie（1691）：Nanoka 顯示 Decibel Regen 2；舊 CSV 將 2 寫入 Energy Regen。

這是已由角色頁直接核對的欄位語義錯置，不只是格式疑慮。

### 5. Sharpness Regen 遺漏

Sunbringer 與 Claret 頂層面板均顯示 `Sharpness Regen 1.5`。舊 CSV 沒有此欄，舊爬蟲卻把「锐能自动累积／銳能自動累積」混入 Energy Regen aliases，無法保留資源機制的獨立語義。

## RAR 批次交叉核對結果（67 角色）

原始壓縮檔中的 `nanoka_crawl_output/agents.csv` 與同批 67 份 `agent-{id}.txt` 頂層面板逐欄比對。比對只採用 TXT 明確標籤和值，不以推測補值。

### 與原始頁文字一致的欄位

- HP、ATK、DEF：各 67/67 完全一致。
- Specialty：67/67 一致。
- Decibel Regen：有值的 6/6 一致。
- 其他有值且兩邊都存在的欄位，沒有發現數值不一致；問題主要是 CSV 漏抓或錯放欄位。

### CSV 漏抓與錯置

| 欄位 | 原始頁有值 | CSV 有值且相符 | CSV 漏抓 |
|---|---:|---:|---:|
| Rank Evaluation | 67 | 0 | 67 |
| Attribute | 67 | 0 | 67 |
| Damage Type | 67 | 0 | 67 |
| Impact | 67 | 57 | 10 |
| CRIT Rate | 67 | 19 | 48 |
| CRIT DMG | 65 | 39 | 26 |
| Anomaly Mastery | 67 | 56 | 11 |
| Anomaly Proficiency | 67 | 49 | 18 |
| PEN Ratio | 61 | 55 | 6 |
| Energy Regen | 61 | 36 | 25 |
| Decibel Regen | 6 | 6 | 0 |
| Sharpness Regen | 2 | 0 | 2 |
| Laceration DMG | 2 | 1 | 1 |

另外發現兩筆 CSV 值不受原始頂層面板支持：
- Sunbringer 的 CSV `CRIT DMG = 4`，但原始頁沒有 CRIT DMG 欄位。
- Roxy 的 CSV `Laceration DMG = 07`，但原始頁沒有 Laceration DMG 欄位。
- Claret 的原始頁有 `Laceration DMG 150%`，CSV 漏抓；Sunbringer 的 `Laceration DMG 150%` 有抓到。

### 已產生獨立候選 CSV

- 路徑：`docs/testing/generated/nanoka-agents-reconciled-candidate.csv`
- 67 筆角色資料、44 欄（含每個屬性的 `_status_` 欄）。
- SHA256：`da2c7baebfb7292498e87fbc7139770cc6d4f059b06f8a396a850c6b6e10e5df`
- 資料值取自壓縮檔內的角色 TXT 頂層面板，並保留原 CSV 的 ID、名稱、URL、HTML SHA、抓取時間。
- 原始 RAR 與原始 `agents.csv` 均未覆寫。
- **此 CSV 是候選資料，不代表已核定或已匯入產品／試算表。**

自動盤點與逐欄比對報告：
- `docs/testing/generated/nanoka-archive-inventory.md`
- `docs/testing/generated/nanoka-archive-inventory.json`

## 新爬蟲已修改項目

1. 每名角色新增 `agent-{id}-extraction.json`，保存每個欄位的 value、status、候選值與原始容器 evidence；CSV 保持精簡。
2. 新增 `Rank Evaluation` 欄位及別名，避免舊 CSV Rank 全空問題無法追查。
3. 新增獨立 `Sharpness Regen` 欄位。
4. 保持 `Energy Regen`、`Decibel Regen`、`Sharpness Regen`、`Laceration DMG` 分開，不互相代填。
5. 新增 Nanoka 頁首三段式 `Specialty • Attribute • Damage Type` 解析，並將原始頁首文字寫入 evidence。
6. CSV 欄位清單同步加入 Rank Evaluation 與 Sharpness Regen。
7. 把純文字面板解析器獨立成 `tools/nanoka_text_parser.py`，由爬蟲與 RAR 稽核工具共用，避免兩套解析邏輯漂移。
8. 以原始頁文字補足 DOM 漏抓欄位；若 DOM 與文字面板數值不同，清空該欄並標記 `ambiguous`，不靜默採用其中一方。
9. 移除 `Attack`／`Defense` 作為 ATK／DEF 別名，因為它們同時是 Specialty 的合法值，會把 HP 誤當 ATK／DEF。

## 尚未完成／驗證限制

- GitHub Actions 已成功執行 `python -m py_compile`，確認爬蟲、共用解析器、RAR 稽核工具與測試檔語法可編譯。
- GitHub Actions 的 4 項 parser regression tests 已全數通過：Attack Specialty 不誤判 ATK、Defense Specialty 不誤判 DEF、Armorer 的 Laceration／Sharpness／Energy Regen 分離、Decibel Regen 不誤判 Energy Regen。
- 使用與新爬蟲共用的解析器重解析壓縮檔內 67 份 TXT；HP／ATK／DEF、Impact、CRIT Rate、Anomaly Mastery、Anomaly Proficiency 等可見欄位全部成功解析，沒有 ambiguous；CRIT DMG 65、PEN Ratio 61、Energy Regen 61、Decibel Regen 6、Laceration DMG 2、Sharpness Regen 2，缺少的欄位維持空白。
- **新爬蟲尚未在實際 Python + Playwright + Chromium 環境執行完整 live crawl**；上述成功是語法編譯與既有 TXT 重解析，不是瀏覽器端到端驗收。
- 尚未用新爬蟲對全部角色重爬，也尚未比對 67 筆舊 CSV 的逐欄差異。
- 原始 RAR 已成功解壓與盤點；檔案數量、manifest 與 SHA256 已記錄在本報告及 generated inventory。
- 尚未用新爬蟲執行 live crawl；也尚未對另一份舊檔 `zzz_agents_lv60_fixed.csv` 全 67 筆逐欄重建。
- 本紀錄是資料稽核與程式修改紀錄，不代表面板資料已被正式核定或可直接匯入產品。

## 後續順序

1. 以 67 筆候選 CSV 作為比對基準，檢查新爬蟲逐欄結果與原始 HTML／JSON response 是否一致。
2. 在真實 Python + Playwright + Chromium 環境執行新爬蟲小批測試，再跑全量。
3. 確認 Rank Evaluation、Attribute、Damage Type、Sharpness Regen 與各屬性缺值狀態。
4. 完成來源、欄位語義、數值與測試紀錄後，再評估是否匯入面板核算工具；不直接覆蓋舊 CSV。
