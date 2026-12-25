# v71.4 未稽核候選｜鋒御暴率加成狀態假設明示

日期：2026-12-26  
角色：挽晝、克拉蕾  
唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`

## 為什麼補這項

v71.2／v71.3 已修正兩名鋒御角色的 200% 二次銳暴封頂常數，但這些加成並非全部無條件常駐。若只顯示「進戰 +72／+71」，玩家可能誤以為任何戰鬥時間點都必定有完整加成。

## v71.4 顯示修正

- 挽晝：+72% 假設核心技能滿級、Eternal Day +40%、專武 +20%、星之碑 4 件套 +12% 均生效；不含隊友／模式額外暴率。
- 克拉蕾：+71% 假設核心技能滿級、猩紅銘刻／指定攻擊狀態 +30%、專武 +25%、荊棘玫瑰 4 件套防禦門檻 +16% 均生效；不含隊友額外暴率。
- 新增狀態假設提示，繁中／英文／日文依介面語言顯示；簡中沿用繁中轉換。
- 不改兩名角色的 score 數學、封頂邊界、理論 54 詞面板 max 或玩家資料。

## 外部交叉資料

- 挽晝標準專武配置：128% 面板 +40% Eternal Day +20% 專武 +12% 星之碑 4 件套 = 200%；參考 Tpose Gaming 的 2026-12-05 更新指南，以及 Icy Veins 的武器／套裝資料。
- 克拉蕾：滿級猩紅銘刻 +30%、專武 +25%、荊棘玫瑰 4 件套 +16%；參考 HoYoLAB 繁中攻略、Prydwen 技能頁與 Icy Veins。
- 以上只支持指定裝備／狀態組合，不代表所有隊伍、模式、音擎、套裝、影畫都已覆蓋。

## 測試

- 挽晝邊界測試擴為 10 項，新增 +40/+20/+12 狀態假設及英文／日文提示。
- 克拉蕾邊界測試擴為 10 項，新增 +30/+25/+16 狀態假設及英文／日文提示。
- 完整 HTML 靜態完整性 4 項，全部 inline JavaScript 語法編譯。
- 早期 Run 51818894910 的 manifest SHA 斷言未通過，因先前手算值與 CI 的 sha256sum 不一致；已依 CI 實際輸出修正，後續 Run 51819083819 與 51819376349 均 SUCCESS；最新 Run 51819376349 亦確認 manifest、完整 HTML、挽晝、克拉蕾及六槽測試全部通過。挽晝測試 10／10、克拉蕾測試 10／10、完整 HTML 4／4、manifest 6／6、六槽 solver 15／15；13 組獨立 Node 測試共 127／127 PASS。SHA-256 c00bc1155e1a8e693072ffa4be6d56243044b28a9f5e1665813c38fc2902fd7b、905,981 bytes、6 個版號標記均與 CI 輸出一致。

## 回退與來源

- 修改前完整產品備份：`mailbox/02-GPT-6/2026-12-26_v71.4_鋒御暴率狀態假設提示新增前完整產品備份.html`
- 修改前產品 Blob SHA：`3cfb9020a646e6c77a45ecab88b16ff81f6825c8`
- 修改後產品 Blob SHA：`08f9342ee215d6fce0153ee4c65e9c46c6115150`
- UTF-8 bytes：`905981`
- SHA-256：`c00bc1155e1a8e693072ffa4be6d56243044b28a9f5e1665813c38fc2902fd7b`
- v71.4 版號標記：6 處；僅工作分支，未 merge main、未部署 Google Sites、未產生離線包／BAT／EXE。

**判定：** 已明示鋒御角色暴率加成的狀態條件；v71.4 仍為未稽核候選。


## v71.4 簡體中文狀態提示回歸（2026-12-26）

- 挽晝 +72% 與克拉蕾 +71% 條件增益提示，各新增一項簡體中文顯示路徑回歸；確認 `zh-CN` 經 `toZhCN`／`localizeText` 後才進入診斷區。
- 首次 CI Run `51826235343` 失敗，原因是新測試的正規表示式跳脫及 UI 文字比對字串不精確；不是產品程式或計分公式失敗。已修正測試斷言。
- GitHub Actions Run `51826544319` SUCCESS（commit `3f08c8f439b75b19ee1cfcfff0f8ed705db00a4c`）。13 個獨立 Node 測試套件共 129／129 PASS；挽晝 11／11、克拉蕾 11／11、完整 HTML 4／4、manifest 6／6、六槽 solver 15／15；W0 回歸 182 assertions／248 production score calls PASS。
- 產品 HTML 未變更：Blob `08f9342ee215d6fce0153ee4c65e9c46c6115150`、SHA-256 `c00bc1155e1a8e693072ffa4be6d56243044b28a9f5e1665813c38fc2902fd7b`、905,981 bytes、6 個 v71.4 標記。此輪只增補測試，不改角色分數、公式、玩家資料或存檔。
- CI 是程式層與靜態測試；仍未完成真實瀏覽器、Google Sites、手機、Windows／WebView2、遊戲內狀態覆蓋率驗收。

## v71.4 鋒御角色來源交叉核對（2026-12-26）

本次只核對兩名已修改的鋒御角色；來源分類為 community_reference（社群參考），不是 official_public（官方公開）。Gachabase 是公開遊戲資料鏡像，不等於本專案遊戲內實機驗收。

### 挽晝（sunbringer）

- Gachabase ZZZ 3.4 release data：初始暴傷每 1% 轉為初始暴率 0.35%；Eternal Day 進戰 +40%，持續 20 秒，切換隊友／Dracaene 時停止倒數，EX 特殊技或指定強化普攻可刷新。
- Gachabase：https://zzz.gachabase.net/diff/agents/1601/sunbringer?branch=release&cur=release_3.4.0_20966653&lang=en&prev=release_3.4.0_20542020
- Tpose Gaming 明列標準專武配置：面板 128% + Eternal Day 40% + Dragonfire Mirage 20% + Monument of the Star 4 件套 12% = 200%；並明確說 128% 面板已含 0.35 暴傷轉暴率，不可再加一次。
- Tpose：https://tposegaming.com/zenless-zone-zero-sunbringer-crit-rate/
- Icy Veins 3.4 指南核對專武 +20%、Monument 4 件套 +12%、Core Skill +40%。
- Icy Veins：https://www.icy-veins.com/zenless-zone-zero/sunbringer-guide-best-builds
- 產品模型 129.3 + 72 = 201.3 與基準文字一致；超過 200 的 1.3% 不增加第二段 Laceration 成功率。只適用於滿級 Core、指定專武、Monument 4 件套及 Eternal Day 生效的基準情境。

### 克拉蕾（claret）

- Gachabase ZZZ 3.4 release data：初始暴傷每 1% 轉為初始暴率 0.35%；Crimson Inscription 或指定 Chain／Ultimate／Counter Assist／Assist Follow-Up 狀態下暴率 +30%、Gash Buildup +50%。
- Gachabase：https://zzz.gachabase.net/agents/1611/claret/release/3.4.0/20966653?lang=eng
- Icy Veins 核對 Crimson Inscription +30%、專屬 W-Engine +25%、Thorned Rose 4 件套在初始 DEF 至少 1,800 時 +16%。
- Icy Veins：https://www.icy-veins.com/zenless-zone-zero/claret-guide-best-builds
- Prydwen 頁面有來源文字不一致：技能區一段寫 +15%，但其詳細 Core Passive 說明寫 +30%；本次以 Gachabase 3.4 release data 與 Icy Veins 的 +30% 交叉核對，不把 Prydwen 的 +15% 摘錄單獨當成定論。
- Prydwen：https://www.prydwen.gg/zenless/characters/claret
- 產品模型 130.5 + 71 = 201.5 與基準文字一致；假設 Core Passive 狀態 +30%、專武 +25%、Thorned Rose 4 件套 DEF 條件 +16% 均生效，且不含隊友額外暴率。

### 來源界線

- 兩名角色的 AGENT_DATA_SOURCE_STATUS 登錄為 community_reference；其餘 58 個角色維持 unverified。
- 這只代表有可追溯社群／資料鏡像來源，不代表已完成完整角色公式卡、54 詞合法配裝、狀態覆蓋率或遊戲內實機驗收。
- 初始暴傷轉暴率已包含在局外面板暴率欄位，不可再於 score() 重複加算 0.35 轉換。
- 不修改分數公式、角色基準、玩家資料或存檔 schema。


## v71.5 來源狀態登錄結果（2026-12-26）

- 產品版本：v71.5；僅將 Sunbringer 與 Claret 兩名角色的資料來源狀態登錄為 community_reference。
- 未改 score() 公式、角色基準、玩家資料、存檔 schema、保存流程；其餘 58 個角色仍 unverified。
- 修改前完整產品備份：`mailbox/02-GPT-6/2026-12-26_v71.5_來源狀態登錄修正前完整產品備份.html`；備份 Blob SHA `08f9342ee215d6fce0153ee4c65e9c46c6115150`。
- v71.5 Product Blob `d59b5f0e05258038e20e03cae1475d45c1913557`；SHA-256 `7bf0d775950ea1101c9d64b3c3c46c76ded890592ad1a62b9ba68af3b9945490`；906,063 bytes；6 個版號標記。
- Run `51827515172` SUCCESS；13 個獨立 Node 套件 129／129 PASS；W0 182 assertions／248 production score calls PASS。
- 此項不代表 60 角色來源完整、M1 通過或 v71 已可發布。
