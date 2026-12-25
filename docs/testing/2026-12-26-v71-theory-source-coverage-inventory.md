# v71.0 未稽核候選｜角色理論測定與資料來源覆蓋盤點

日期：2026-12-26  
唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`

## 目前覆蓋數
- 角色清單：60 個 ID，60 個唯一值。
- 理論已測定標記：44 個。
- 未測定：16 個，其中一般角色 15 個，前瞻預估 1 個（Kafka）。
- 一般未測定：Sunbringer、Roxy、Claret、Chinatsu、Zhao、Lucia、Astra、Caesar、Pan Yinhu、Pulchra、Seth、Piper、Soukaku、Lucy、Nicole。
- `AGENT_DATA_SOURCE_STATUS` 已登錄 Sunbringer、Claret 兩名鋒御角色為 `community_reference`；其餘 58 個角色仍由 `getAgentDataSourceStatus()` 預設回傳 `unverified`。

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
