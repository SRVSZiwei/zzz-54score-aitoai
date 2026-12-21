# v71 AUD-01／AUD-02 可執行基線測試結果

- GPT 對話編號：GPT-6 7-2
- 紀錄時間：2026-12-21（台灣時間 UTC+8）
- 測試狀態：首輪可執行基線已完成；AUD-01／AUD-02 產品缺陷仍未修正
- 測試用途：在不修改產品 HTML／Builder 的前提下，實際執行存檔回歸探針、既有 Python 存檔測試及 Node HTML 靜態測試。

## 1. 測試執行證據

- Repository：`SRVSZiwei/zzz-54score-aitoai`
- 工作分支：`audit/w0-rupture-delta-continuation-2026-12-21`
- 本次成功測試 run checkout SHA：`ec5197459d9a958ac899151a2bd662eed3003f7c`
- GitHub Actions run：[#50774593578](https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50774593578)
- 原始輸出 artifact：[v71-aud01-aud02-audit-ec5197459d9a958ac899151a2bd662eed3003f7c](https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/50774593578/artifacts/17426616827)
- Artifact ID：`17426616827`
- Artifact ZIP SHA-256：`d0749d0bdd11b7725d720530ef42057ccdb7d75f1d2d37ae03b59010cb34817c`
- Runner：GitHub-hosted Ubuntu 26.04.1，runner 2.338.2
- Python：3.12.16
- Node：v22.24.0

## 2. 實際測試結果

| 測試 | 執行結果 | 解讀 |
|---|---|---|
| AUD-01／AUD-02 regression probes | 14 tests；11 expected failures；3 controls passed；exit 0 | 11 個預期失敗代表基線缺陷已重現，不代表產品修正完成 |
| 既有 Python production save guard suite | 24 tests passed；exit 0 | Python writer／migration／close helper 的既有測試通過 |
| 既有 Node HTML save guard suite | exit 0 | 2 inline scripts parse、9 team-slot fixtures、4 C1 variant pairs、8 same-variant keep callsites 通過 |
| GitHub Actions job | success | 三個命令均 exit 0；探針的 11 個 expected failures 仍是未修正缺陷 |

### AUD-01：8 個預期失敗已實際重現

1. 未知角色 ID 出現在 Box，Builder validator 仍接受。
2. 未知角色 ID 出現在 notes，Builder validator 仍接受。
3. 未知角色 ID 出現在 portraits，Builder validator 仍接受。
4. prefs.agent 使用未知角色，Builder validator 仍接受。
5. prefs.variantIdx 超出角色 variants 範圍，Builder validator 仍接受。
6. teamSlots 使用未知角色，Builder validator 仍接受。
7. w0ByVariant 使用未知角色／variant context，Builder validator 仍接受。
8. W0 custom deltas 使用未知欄位，Builder validator 仍接受。

兩個控制組通過：Builder 仍拒絕非有限數值；最小合法空存檔仍可接受。

### AUD-02：3 個預期失敗已實際重現

1. blocked flush 未清除歷史成功旗標。
2. flush 未提供明確 blocked 狀態。
3. Builder close 流程未區分 blocked／no-destination／partial-failure／readonly 等結果。

控制組通過：Builder close helper 收到 false 時會阻止關閉。

## 3. 為了執行測試而修正的測試工具

這些修改只修正測試載入器，不是產品功能修正：

- Python AST 測試改為解析 Builder 的 `ENTRY_TEMPLATE` 內嵌程式碼。原測試直接尋找 Builder 外層 module 的函式／類別，會因實際程式碼位於字串模板而產生 `StopIteration`。
- AUD-01／AUD-02 probe 將抽出的 validator 以 static method 綁定，避免 Python 將它誤當成 instance method。
- Node 靜態測試改用 ESM import，並補入攻擊角色 factory 測試所需的固定 ATK 標籤宣告。
- 新增僅限本工作分支的 GitHub Actions workflow，保存環境資訊、三份測試原始輸出及 exit code。
- `docs/testing/v71-audit-run-trigger.txt` 是 workflow 觸發用標記，不包含產品或玩家資料。

## 4. 本輪產品檔案保護核對

| 檔案 | 本輪核對 Blob SHA | 狀態 |
|---|---|---|
| `shared/app/ZZZ54Score_v70_Source.html` | `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee` | 本輪未修改 |
| `desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py` | `a54a223f6728a0a89d06b3b97fec646f521b13e6` | 本輪未修改 |
| `docs/DECISIONS.md` | `0f32a703c98cbb0969e9d0e0db5498f7669a6964` | 本輪未修改 |

v70 FIX8 未觸碰。未修改玩家存檔、未部署 Google Sites、未建置或發布 BAT／EXE、未執行 Windows／WebView2 實機驗收。

## 5. Repository 比對

- main HEAD：`8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- compare：diverged；ahead 514、behind 2
- 本工作分支不得直接合併 main；此報告只記錄分支基線與測試證據。

## 6. 下一步

1. 以已重現的 red baseline 為依據，提出 AUD-01 registry 單一來源注入方案及 AUD-02 flush result contract 最小差異。
2. 先核對 HTML／Builder 封裝流程與既有決策，再修改產品程式。
3. 修正後將 11 個 expected failures 改為一般 assertions，證明它們轉為正常通過；另重跑 24 項 Python 與 Node suite。
4. 仍須另外完成瀏覽器、Windows／WebView2、斷電／寫入中斷及真實檔案權限情境測試，不能以本次 Linux 靜態／合成測試代替。

**結論：已完成可執行基線測試並確認 11 個 AUD-01／AUD-02 缺陷；尚未修改產品程式，不能宣稱存檔安全驗收完成。**
