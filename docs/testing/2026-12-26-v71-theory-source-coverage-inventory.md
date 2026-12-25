# v71.0 未稽核候選｜角色理論測定與資料來源覆蓋盤點

日期：2026-12-26  
唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`

## 目前覆蓋數
- 角色清單：60 個 ID，60 個唯一值。
- 理論已測定標記：44 個。
- 未測定：16 個，其中一般角色 15 個，前瞻預估 1 個（Kafka）。
- 一般未測定：Sunbringer、Roxy、Claret、Chinatsu、Zhao、Lucia、Astra、Caesar、Pan Yinhu、Pulchra、Seth、Piper、Soukaku、Lucy、Nicole。
- `AGENT_DATA_SOURCE_STATUS` 已登錄 Sunbringer、Claret、Roxy、Zhao、Lucia、Astra Yao、Chinatsu、Caesar、Pan Yinhu、Pulchra、Seth、Piper、Soukaku、Lucy、Nicole 共 15 名角色為 `community_reference`；其餘 45 個角色仍由 `getAgentDataSourceStatus()` 預設回傳 `unverified`。

## 意義與界線
「理論已測定」只代表產品將角色列入理論測定清單，不等於公式已由官方資料或遊戲內面板驗證。資料來源狀態是獨立軸，目前 60／60 尚未建立可追溯來源註冊。前瞻 Kafka 維持未測定，不混入正式角色理論測定。

## M1 未完成項目
- 需要為 60 個角色逐一建立公式卡：輸入欄位、權重、分母、每項 cap、整體 cap、固定戰鬥增益、隊伍條件、提示門檻、來源與版本。
- 44 個測定標記角色仍需逐角色公式與來源獨立核實；15 個一般未測定角色尚缺理論推導；Kafka 為前瞻預估。
- 所有角色資料來源仍需逐一補上官方公開、社群參考、玩家推算或未核實狀態及具體引用。
- 本盤點不修改任何角色公式，不把未核實數值補成已核實，也不改存檔格式。

**判定：** M1 資料覆蓋尚未完整；本文件只提供可回歸的覆蓋現況基準，不是公式稽核通過。


## 2026-12-26 來源覆核更新

- Sunbringer：核對 Gachabase 3.4 release data、Tpose Gaming、Icy Veins；確認初始暴傷 0.35 轉暴率已含於面板值，Eternal Day +40%、專武 +20%、Monument 4pc +12%。分類 community_reference。
- Claret：核對 Gachabase 3.4 release data、Icy Veins；確認初始暴傷 0.35 轉暴率、Crimson Inscription／指定攻擊狀態 +30%、專武 +25%、Thorned Rose 4pc DEF 門檻 +16%。Prydwen 頁面存在 +15%／+30% 文字不一致，已在來源報告標記。分類 community_reference。
- 其餘 58／60 角色來源仍未核實；M1 不得標記完成。


## 2026-12-26｜Roxy 來源衝突紀錄

- Roxy 的 Core Passive 有可追溯社群參考：Mobalytics（2026-12-18）詳細說明 0.4% CRIT DMG／0.2% Laceration 每 1% CRIT Rate，100% CRIT Rate 達上限；Icy Veins（2026-12-01）與 Prydwen（2026-12-02）亦可查到技能與配裝資訊。
- 但 Prydwen 同一頁技能文字列出 0.2% Laceration 上限 10%，詳細說明卻列出上限 20%；Gachabase 可見的舊版 3.2／3.3 資料並非 3.4 當前 release snapshot，不能拿來消除此衝突。
- 因已有可追溯社群來源，產品來源狀態登錄為 community_reference；公式上限仍標記待核實，沒有更動 Roxy 理論測定狀態、計分公式或 54 詞配置。
- 因此目前 3／60 個角色為 community_reference，57／60 仍 unverified；M1 仍未完成。


## 2026-12-26 v71.6 Roxy 來源分類

- Roxy 新增 community_reference；Mobalytics 2026-12-18 與 Icy Veins 2026-12-01 提供可追溯指南。
- Prydwen 頁面技能摘要與詳細說明對 Laceration 上限分別列 10%／20%；Gachabase 可見舊資料主要為 3.2／3.3，不能視為 3.4 當前 release 核定。
- 本次只登錄來源類別，不更改 Roxy 理論測定狀態、公式或 54 詞配置；衝突待遊戲內核實。
- 目前 3／60 community_reference，57／60 unverified；M1 未完成。

## 2026-12-26｜Zhao、Lucia、Astra Yao 來源交叉核對

- Zhao：Prydwen、Icy Veins、Pity.gg（標示已核對 3.4）均有角色技能／配裝頁；可追溯的核心參考包含初始生命值對 Core Passive 暴率／隊伍增益的縮放、27,000 HP 門檻與 Ether Veil 啟動條件。
- Prydwen：https://www.prydwen.gg/zenless/characters/zhao
- Icy Veins：https://www.icy-veins.com/zenless-zone-zero/zhao-guide-best-builds
- Pity.gg：https://pity.gg/zenless-zone-zero/characters/zhao/guide
- Lucia：Prydwen、Icy Veins 有技能／配裝與 24,000 初始 HP 門檻、Darkbreaker／Dream state／Ether Veil 條件說明。
- Prydwen：https://www.prydwen.gg/zenless/characters/lucia
- Icy Veins：https://www.icy-veins.com/zenless-zone-zero/lucia-guide-best-builds
- Astra Yao：Prydwen、Icy Veins、Guildmeta 有技能／配裝與 3,430 ATK Core Passive 門檻、Idyllic Cadenza 團隊增益條件說明；Guildmeta 標記 3.4／2026-12-05。
- Prydwen：https://www.prydwen.gg/zenless/characters/astra-yao
- Icy Veins：https://www.icy-veins.com/zenless-zone-zero/astra-yao-guide-best-builds
- Guildmeta：https://guildmeta.com/zenless-zone-zero/characters/astra-yao
- 上述三名僅登錄 community_reference；未宣稱公式卡、54 詞配裝、狀態 uptime 或遊戲內實測完成。
- 目前 6／60 個角色為 community_reference；54／60 仍 unverified。理論測定狀態獨立維持原值，M1 不得標記完成。


## 2026-12-26 v71.7 支援角色來源分類

- Zhao、Lucia、Astra Yao 新增 community_reference；依據 Prydwen／Icy Veins 角色指南及 Pity.gg／Guildmeta 的 3.4 build review。
- 只登錄可追溯社群來源，不宣稱官方來源、公式卡完整或遊戲內實機驗收。
- 目前 6／60 community_reference，54／60 unverified；理論測定狀態不變。

## 2026-12-26｜其餘 9 名一般未測定角色來源分類

- Chinatsu：Vortex Gaming 指南與日文 YouTube build／操作指南可追溯，但發布較早；僅作 community_reference，不代表 3.4 當前數值。
- Caesar：Prydwen 角色指南（頁面有更新，但部分更新追蹤仍指向較舊 patch）；僅作 community_reference。
- Pan Yinhu：Prydwen 與 Icy Veins 指南；頁面更新日期與實際 build 計算版本不同，僅作 community_reference。
- Pulchra：Prydwen 角色指南；僅作 community_reference。
- Seth：Prydwen 角色指南；頁面有新日期，但其 build tracker 指向舊 patch，僅作 community_reference。
- Piper：Prydwen 與 Icy Veins 指南；僅作 community_reference。
- Soukaku：Prydwen 角色指南；僅作 community_reference。
- Lucy：Prydwen 角色指南；僅作 community_reference。
- Nicole：Prydwen 與 Icy Veins 指南；僅作 community_reference。
- Chinatsu：https://vortexgaming.io/en/postdetail/664816 ；https://www.youtube.com/watch?v=IcdSLD1KpDw
- Caesar：https://www.prydwen.gg/zenless/characters/caesar
- Pan Yinhu：https://www.prydwen.gg/zenless/characters/pan-yinhu ；https://www.icy-veins.com/zenless-zone-zero/pan-yinhu-guide-best-builds
- Pulchra：https://www.prydwen.gg/zenless/characters/pulchra
- Seth：https://www.prydwen.gg/zenless/characters/seth
- Piper：https://www.prydwen.gg/zenless/characters/piper ；https://www.icy-veins.com/zenless-zone-zero/piper-wheel-guide-best-builds
- Soukaku：https://www.prydwen.gg/zenless/characters/soukaku
- Lucy：https://www.prydwen.gg/zenless/characters/lucy
- Nicole：https://www.prydwen.gg/zenless/characters/nicole-demara ；https://www.icy-veins.com/zenless-zone-zero/nicole-demara-guide-best-builds
- 上述 9 名僅登錄來源類別，不宣稱來源已核實到所有公式、cap、狀態 uptime 或 54 詞配裝。
- 目前 15／60 個角色為 community_reference；45／60 仍 unverified。Kafka 前瞻預估維持未測定。
