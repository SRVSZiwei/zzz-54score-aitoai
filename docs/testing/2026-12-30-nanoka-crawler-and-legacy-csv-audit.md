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

## 最新 live crawl 驗證結果（2027-01-01）

- GitHub Actions Run `52999291506` 已完成 Python compile、9 項 parser regression tests、RAR inventory、Playwright／Chromium 安裝與完整 live crawl。
- Live crawl：67 discovered／67 successful／0 review／0 failed；67 unique IDs，沒有缺少或多出的角色 ID。
- Candidate／live compare：0 mismatch、0 candidate-only、0 live-only；各欄位可核對值均一致。
- 最終 validation status：`partial`，不是 pass；原因是保留 2 個 ambiguous DOM-only 值，validation gate 因此刻意回報 failure。Crawler、comparison、artifact upload 及 generated report commit 均成功。
- Sunbringer（1601）CRIT DMG：DOM 只找到 `4`，容器文字是 `4 CRIT Rate › DEF% › CRIT DMG`，頂層 body panel 無對應欄位；結果空白＋`ambiguous`。
- Roxy（1621）Laceration DMG：DOM 只找到 `07`，容器文字屬於 `Wind, Stun Increases CRIT DMG or Laceration DMG dealt by the whole squad` 的其他區塊，頂層 body panel 無對應欄位；結果空白＋`ambiguous`。
- Claret（1611）CRIT DMG 仍為 missing 空白；兩名 Armorer 的 Laceration DMG 150%、Energy Regen 0、Sharpness Regen 1.5 皆與候選資料一致。
- Raw live artifact：ID `18343363799`，271 files，ZIP 29,804,475 bytes，SHA256 `7048c74ecbe6fb3c388e2388033e9290ee614be555ebc679dc3ee0e879d09449`。包含角色 HTML、TXT、JSON response、per-field extraction JSON、agents.csv 與 run manifest。
- Archive inventory artifact：RAR SHA256 `b884136d03b700dff973b990528fa9068bc8dbbd4cd429acb61576ef9a29b009`；204 files、16,327,048 bytes 解壓內容。
- 新 workflow 的 generated report commit `9e8408e4dcd6e1ca5f564b0cd77d1ae2348c26b7` 已成功 rebase／push，未再發生先前 concurrent write conflict。
- 兩個 ambiguous 欄位是刻意保留的安全拒收，不得補成 4 或 07；仍維持人工檢視狀態。

## 尚未完成／驗證限制

- 另一份舊檔 `zzz_agents_lv60_fixed.csv` 的 67 筆仍未逐欄獨立重建；本輪比較對象是 RAR 內同批資料重建的 candidate CSV，不是這份舊 CSV。
- Nanoka 是第三方資料庫；live crawl 成功不等於官方遊戲公式、官方角色數值或遊戲內面板核定。
- 沒有把 candidate CSV 匯入面板核算工具或產品 HTML；沒有修改玩家資料、正式公式、v70 FIX8。
- 沒有執行 Google Sites、手機、Windows、WebView2 或遊戲內實測。
- 67 頁成功代表頁面抓取完整，不代表每個 optional stat 都有值；空白與 ambiguous 必須保留，不可當 0。

## 後續順序

1. 保留兩個 ambiguous DOM-only 值為空白，不將 4／07 寫入角色面板。
2. 接續重建與核對另一份舊檔 `zzz_agents_lv60_fixed.csv` 的 67 筆資料，與 RAR candidate 分開比較。
3. 按欄位語義核對 Rank Evaluation、Attribute、Damage Type、PEN Ratio、Energy Regen、Decibel Regen、Laceration DMG、Sharpness Regen；第三方資料只作面板來源佐證。
4. 依 ORDER_KEYS 接續下一名未完成角色的正式 scorer／面板／公式／六槽稽核，不因爬蟲任務完成而宣稱 v71 完成。
5. 只有在來源、欄位語義、數值與負責人核定完成後，才評估是否匯入面板核算工具；不直接覆蓋舊 CSV。
## 後續順序

1. 以 67 筆候選 CSV 作為比對基準，檢查新爬蟲逐欄結果與原始 HTML／JSON response 是否一致。
2. 在真實 Python + Playwright + Chromium 環境執行新爬蟲小批測試，再跑全量。
3. 確認 Rank Evaluation、Attribute、Damage Type、Sharpness Regen 與各屬性缺值狀態。
4. 完成來源、欄位語義、數值與測試紀錄後，再評估是否匯入面板核算工具；不直接覆蓋舊 CSV。
