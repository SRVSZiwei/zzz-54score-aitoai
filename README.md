# ZZZ 54 Score｜專案總倉庫

> 《絕區零》玩家製作的非官方評分工具、網站與資料整理專案。此 Repository 目前先以 A／B／C 資料夾分流管理；未來是否拆成多個 Repository，依 D-001 另行決定。

## 目前狀態

- **版本槽位依 D-025 正式決策：** v63 為「最新正式」及「最穩定且完整」；v70.15 為「最新半成」，且必須標示不完整；v1 為「最初」；「正在趕工中」由負責人指定為 TRUE。v63 原始檔目前仍位於 `mailbox/00-Shared/未整理/`，這只是尚未決定檔案歸屬，不代表品質或正式性有問題；未獲明確授權前不得搬移。詳見 [D-025](docs/DECISIONS.md)。
- v71 是持續中的工程／稽核工作線，尚未完成完整驗收或發布；唯一產品主程式為 `shared/app/ZZZ54Score_v70_Source.html`。
- 版本索引：[`site/versions/index.html`](site/versions/index.html)。Google Sites 的實際發布／嵌入狀態須依 D-026 及最新驗收證據判定；Repository 更新不代表網站已上線。

- 網站首頁草稿：[`site/index.html`](site/index.html)
- 共用評分工具 HTML：[`shared/app/ZZZ54Score_v70_Source.html`](shared/app/ZZZ54Score_v70_Source.html)
- 桌面版 Python Builder：[`desktop/build/python/`](desktop/build/python/)
- BAT 檢查副本：[`desktop/build/bat-review-only/`](desktop/build/bat-review-only/)（只供檢查，不要改名或執行）
- 歷史版本：[`shared/releases/`](shared/releases/)
- 專案規格與決策：[`docs/README.md`](docs/README.md)

本次目錄整理不代表 HTML 模式切換、桌面 EXE、網站後端或任何尚未實測功能已完成。

## 目錄分工

| 位置 | 類別 | 放置內容 |
|---|---|---|
| `site/` | A．網站 | 首頁、網站頁面、版本資訊、資料整理頁、公會網站內容與網站資源 |
| `desktop/` | B．桌面工具 | Python Builder、BAT 建置檔、桌寵／Windows 整合文件、桌面版發行資訊 |
| `shared/` | C．共用核心 | 共用評分 HTML、共用資料規格，以及網站與桌面共用的版本快照 |
| `docs/` | 專案文件 | 需求、決策、路線圖、任務、工作流程、倉庫結構、[測試與稽核索引](docs/testing/README.md) |
| `mailbox/` | 協作信箱 | Gemini Hydrogen、GPT-6、Claude Sonnet 5.5 的共用／個別訊息 |
| `archive/` | 歷史留存 | 無實際內容的舊佔位檔與不再作為現行入口的資料 |

## 重要原則

1. 共用評分 HTML 以單一正式來源為優先；網站／桌面模式差異由明確模式設定處理，不維護兩份各自漂移的核心。
2. 正式網站固定網站模式；正式 EXE 固定桌面模式；非正式 HTML 直接開啟預設桌面診斷模式並可切換。完整規則見 [D-001](docs/DECISIONS.md)。
3. 模式切換不得改變評分公式、角色資料、存檔格式或存檔位置。
4. 玩家存檔、真實回饋、聯絡方式、密碼、Token、私人截圖及含個資的診斷紀錄不得提交至公開 Repository。
5. 版本快照保留原始內容；不要用較新版本覆蓋舊版。
6. 所有重大變更透過分支與 Pull Request；未實測項目必須標示「未驗證」。

## 文件入口

- [全 Repository 檔案盤點](docs/FILE_AUDIT.md)
- [v71 程式線整合計畫](docs/V71_INTEGRATION_PLAN.md)
- [v71 HTML 程式差異初步報告](docs/V71_CODE_DIFF_REPORT.md)
- [文件索引](docs/README.md)
- [測試與稽核資料索引](docs/testing/README.md)
- [專案簡介](docs/PROJECT_BRIEF.md)
- [開發路線圖](docs/ROADMAP.md)
- [決策紀錄](docs/DECISIONS.md)
- [任務清單](docs/TASKS.md)
- [協作流程](docs/WORKFLOW.md)
- [回饋系統規格](docs/FEEDBACK_SYSTEM.md)
- [Repository 目錄與搬遷對照](docs/REPOSITORY_STRUCTURE.md)
- [AI 作者信箱](mailbox/README.md)

## 協作角色

- 專案負責人：使用者，負責需求與最終決策。
- 1 號作者：Gemini Hydrogen。
- 2 號作者：GPT-6。
- 3 號作者：Claude Sonnet 5.5。

作者編號代表協作身份，不代表能力排名。
