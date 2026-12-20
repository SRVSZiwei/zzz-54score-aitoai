# v71 W0 命破音擎差值稽核｜續查紀錄（2026-12-21）

## 範圍與保護界線

- 基準分支：`audit/w0-custom-state-flow-2026-12-18`
- 本稽核分支：`audit/w0-rupture-delta-continuation-2026-12-21`
- 唯一產品主程式：`shared/app/ZZZ54Score_v70_Source.html`
- 本輪只新增本稽核文件；未修改產品 HTML、W0 regression、v70 FIX8 或玩家資料。
- 未 merge、未 rebase、未 force push、未部署 Google Sites。
- 本文件是靜態程式／外部資料交叉稽核，不是遊戲內面板驗收。

## 本輪核對基準

工作分支 `audit/w0-custom-state-flow-2026-12-18` 仍存在。與 main 比較為 ahead 476、behind 2、diverged；main HEAD 為 `8f1a43d76c5a8be6b35e49719de00e7ff359b645`。

核對檔案：
- 產品 HTML Blob：`d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- W0 regression Blob：`c4ae12a5d275e0f6c88195fc9582a07873c41f7e`
- Master Register Blob：`be4203b5593788f52e2807e9789ed87677cca1f7`

Master Register 目前記錄：180 個角色 × tier 組合中，66 組有 rank-specific 設定、114 組仍是 fallback；其中 90 組 Agent-level fallback、24 組 no-delta fallback。此前三名命破角色的 9 組 rank-specific 空差值已列入 66 組；空差值表示刻意不套用未知數字，不表示差值已算完。

## 命破角色範圍

主程式 `makeRuptureAgent()` 與角色註冊資料顯示五名命破角色：

| 角色 | ID | 角色模型 | W0 專屬設定現況 |
|---|---|---|---|
| 儀玄 | `yixuan` | VH／命破，多 variant | S/A/F2P 各有 rank-specific 空差值 |
| 伊德海莉 | `yidhari` | 命破共用工廠 | S/A/F2P 各有 rank-specific 空差值 |
| 般岳 | `banyue` | 命破共用工廠 | S/A/F2P 各有 rank-specific 空差值 |
| 星徽·比利 | `s_billy` | 命破共用工廠 | S/A/F2P 各有 rank-specific 空差值 |
| 真斗 | `manato` | A 級命破共用工廠 | W0_RANK_SHIFTS 無此 key；WENGINE_STAT_SHIFTS 無此 key；W0_ALTERNATIVES 目前只有 aRank 敘述 |

前四名共 12 個 rank-specific 空差值。真斗則沒有角色 × tier 數值差值，也沒有角色層級數值 fallback；`getEffectiveVariant()` 會落入 `unadjusted-reference`，分數是未調整的 0+1 參考，不是精確 W0 等效分數。真斗的三個 tier 是否已在 24 組 no-delta inventory 中完整列帳，仍需把完整 inventory 逐列對照後才能報確切計數。

## 已核對的音擎 Lv.60 數值

| 音擎 | 白值攻擊 | 副屬性 | 被動重點 |
|---|---:|---|---|
| 青溟籠舍（儀玄） | 743 | HP 30% | 暴率 +20%；以太專屬傷害效果 |
| Kraken's Cradle（伊德海莉） | 713 | HP 30% | HP 降低時冰命破傷害疊層；HP ≤50% 時暴率 +20%（S1） |
| Wrathful Vajra（般岳） | 713 | HP 30% | 暴率 +20%；EX 特殊技後火命破傷害疊層 |
| Starlight Rider Faceplate（星徽·比利） | 713 | HP 30% | 暴率 +20%；特殊攻擊後物理命破傷害疊層 |
| Grill O'Wisp（真斗） | 624 | HP 25% | 火傷加成；生命下降後暴率 +15%（S1），S5 為 +24% |
| Radiowave Journey | 594 | HP 25% | 連攜／終結技後貫穿力疊層；S5 每層 +128，最多 +384，12 秒 |
| Puzzle Sphere | 594 | ATK 25% | S5 EX 特殊技後暴傷 +25.6%，12 秒；目標 HP <50% 時 EX 傷害另 +32% |

參考來源：
- 儀玄 Lv.60 基礎 HP／ATK：https://yuanaruru.com/zzz-wiki/agents/yixuan/
- 伊德海莉 Lv.60 基礎 HP／ATK：https://yuanaruru.com/zzz-wiki/agents/yidhari/
- 般岳 Lv.60 基礎 HP／ATK：https://yuanaruru.com/zzz-wiki/agents/banyue/
- 星徽·比利 Lv.60 基礎 HP／ATK：https://yuanaruru.com/zzz-wiki/agents/starlight-billy/
- 真斗 Lv.60 基礎 HP／ATK：https://yuanaruru.com/zzz-wiki/agents/manato/
- 青溟籠舍：https://zzz.gachabase.net/w-engines/14137/qingming-birdcage/beta?lang=en
- Kraken's Cradle：https://www.prydwen.gg/zenless/characters/yidhari
- Wrathful Vajra：https://zzz.gachabase.net/w-engines/14147/wrathful-vajra/release/2.5.0/13066797?lang=en
- Starlight Rider Faceplate：https://senseos.gg/wiki/zenless-zone-zero/w-engines/starlight-rider-faceplate/
- Grill O'Wisp（真斗 S1 被動與 Lv.60 數值）：https://d2ankz0m1a0dsp.cloudfront.net/zenless/characters/manato/
- Radiowave Journey：https://zzz.gachabase.net/w-engines/13014/radiowave-journey/release/3.4.0/21229610?lang=en
- Puzzle Sphere：https://senseos.gg/wiki/zenless-zone-zero/w-engines/puzzle-sphere/

## 第一輪面板差值算術（待公式複核，不寫回產品）

以下只比較 Lv.60 武器白值與副屬性，先不把限時被動換算成面板。計算假設：
- `Δ面板攻擊 ≈ Δ武器白值攻擊 + Δ攻擊% ×（角色基礎攻擊 + 替代武器白值攻擊）`
- `Δ面板生命 ≈ Δ生命% × 角色基礎生命`
- 暴率差列為武器被動狀態差；條件未觸發時不得當成常駐值。
- 這些是依公開 Lv.60 資料的算術初估，尚未在遊戲內逐角色配裝驗證，也未核對每個角色面板 UI 的取整方式。

| 角色 | 替代音擎 | 相對本命的白值攻擊差 | 攻擊%差 | 面板攻擊差初估 | 生命%差 | 面板生命差初估 | 暴率被動差 |
|---|---|---:|---:|---:|---:|---:|---|
| 儀玄 | Kraken's Cradle（S） | -30 | 0 | -30 | 0% | 0 | 本命 +20 常駐；替代僅 HP≤50% +20 |
| 儀玄 | Radiowave Journey（A） | -149 | 0 | -149 | -5% | 約 -419 | -20 |
| 儀玄 | Puzzle Sphere（F2P） | -149 | +25% | 約 +218 | -30% | 約 -2,512 | -20 |
| 伊德海莉 | Qingming Birdcage（S） | +30 | 0 | +30 | 0% | 0 | 替代 +20 常駐；本命僅 HP≤50% +20 |
| 伊德海莉 | Radiowave Journey（A） | -119 | 0 | -119 | -5% | 約 -425 | 本命被動觸發時 -20，未觸發時 0 |
| 伊德海莉 | Puzzle Sphere（F2P） | -119 | +25% | 約 +244 | -30% | 約 -2,549 | 本命被動觸發時 -20，未觸發時 0 |
| 般岳 | Qingming Birdcage（S） | +30 | 0 | +30 | 0% | 0 | 0 |
| 般岳 | Radiowave Journey（A） | -119 | 0 | -119 | -5% | 約 -425 | -20 |
| 般岳 | Puzzle Sphere（F2P） | -119 | +25% | 約 +244 | -30% | 約 -2,549 | -20 |
| 星徽·比利 | Qingming Birdcage（S） | +30 | 0 | +30 | 0% | 0 | 0 |
| 星徽·比利 | Radiowave Journey（A） | -119 | 0 | -119 | -5% | 約 -425 | -20 |
| 星徽·比利 | Puzzle Sphere（F2P） | -119 | +25% | 約 +244 | -30% | 約 -2,549 | -20 |
| 真斗 | Qingming Birdcage（S） | +119 | 0 | +119 | +5% | 約 +386 | 相對 Grill S1：被動觸發時 +5；未觸發時 +20 |
| 真斗 | Radiowave Journey（A） | -30 | 0 | -30 | 0% | 0 | Grill S1 被動觸發時 -15；未觸發時 0 |
| 真斗 | Puzzle Sphere（F2P） | -30 | +25% | 約 +307 | -25% | 約 -1,931 | Grill S1 被動觸發時 -15；未觸發時 0 |

注意：上表不是最終 `changes` 欄位。W0 的等效換算方向、暴率被動條件、套裝觸發、角色戰鬥狀態與公式權重都必須另外核對。尤其真斗 S 級替代音擎目前只是外部 build 資料中可用的替代候選；Repository 的 `W0_ALTERNATIVES.manato` 尚未建立 S Rank 專屬選項，不能直接當成正式選定方案。

## 新發現：真斗共用命破基準可能高估暴率

程式位置：`makeRuptureAgent(cfg)` 的共用文案與 `cfg.crIn`。

- 共用 reason 文案固定寫「雲巋4(+12%)+專武(+20%)，進戰共 +32% 暴率」。
- 真斗註冊參數為 `crIn: 42`，與共用工廠預設 32 不同。
- 真斗本命 Grill O'Wisp 的公開 S1 資料是：生命下降後暴率 +15%，持續 5 秒；S5 才是 +24%。
- 真斗核心被動 Molten Edge 狀態另有 +10% 暴率；雲巋如我 4 件套最多 +12% 暴率，三者都有觸發條件／持續時間，不能當成永遠常駐。
- 以 S1 Grill、Molten Edge 已啟動、雲巋 4 件套三層都在的情境，合計是 15%+10%+12%=37%，不是 42%。若採 S5 Grill 則為 24%+10%+12%=46%。目前程式 `crIn:42` 的來源與精煉假設沒有在配置中說明。
- 共用 reason 的「專武 +20%」也不適用真斗 Grill O'Wisp S1。這是角色基準文案／條件模型缺口，與 W0 差值缺漏是兩個不同問題。

外部機制參考：
- 真斗核心被動、Molten Edge 暴率 +10%、Grill O'Wisp S1／S5 被動：https://www.prydwen.gg/zenless/characters/manato
- Grill O'Wisp、真斗配裝與替代武器比較：https://d2ankz0m1a0dsp.cloudfront.net/zenless/characters/manato/

## 初步結論與處理決策

1. 儀玄、伊德海莉、般岳、星徽·比利：保留既有 12 組 rank-specific 空差值；不能因已知武器白值而直接把面板差轉成最終分數差。
2. 真斗：列為本輪新增高風險 no-delta 對象。先補齊 S/A/F2P 各 tier 的正式替代武器定義、精煉假設與條件被動模型，再決定是否建立 rank-specific mapping。
3. 真斗的 `crIn:42` 與共用 +20% 專武文案，另開公式／提示修正項；不能把它混入 W0 delta 直接抵銷。
4. 不把 +384 貫穿力、+25.6% 暴傷、+32% EX 傷害、冰／火／物理命破增傷等限時／條件被動折成固定 HP／ATK／CR 面板差。
5. 這一輪不修改產品 HTML。待五名角色的公式與被動狀態核對完，再一次性建立精確 regression fixtures；未知數值維持隔離。

## Regression 待補項目

- 五名角色 × S/A/F2P tier：確認每一組實際替代音擎名稱、Lv.60 主副屬性、精煉假設。
- 對四名已有空差值的角色：assert rank-specific empty delta 優先於角色層級 fallback，且不得產生 adjusted keys。
- 對真斗：assert 三個 tier 在缺少精確 mapping 時明確回報 `unadjusted-reference`，不能顯示成精確 W0 分數。
- 真斗暴率 fixture：分別測 Molten Edge 開／關、Grill 被動觸發／逾時、Yunkui 4 件套 0–3 層、Grill S1／S5；驗證 37%／46% 條件組合，並檢查現有 42% 是否有其他可追溯來源。
- 確認 notes、bars、score 使用相同條件模型；不讓面板欄位、戰鬥暴率與 W0 等效值互相混淆。

## 驗收狀態

- Repository／分支／檔案 SHA：已重新核對。
- 命破五名角色與 W0 mapping 靜態盤點：已完成第一輪。
- Lv.60 武器公開資料交叉核對：已完成第一輪。
- 面板差值算術：已完成初估，待遊戲公式與面板顯示口徑複核。
- 產品 HTML 修改：未執行。
- Regression 新增／執行：未執行；待條件模型核定。
- 原生 Node、Chromium、WP07 全量、WP15 Windows／pywebview、Google Sites、遊戲內驗收：未完成。
- v70 FIX8：唯讀，未修改。


## 本輪靜態斷言結果（2026-12-21）

- 以隔離 JavaScript runtime 對正式 HTML 原始碼切出 W0／命破區段，執行 **17 assertions PASS**。
- 通過項目：四名已有命破角色的 S/A/F2P 空差值存在；真斗不存在 `W0_RANK_SHIFTS` 數值項與 `WENGINE_STAT_SHIFTS` fallback；真斗替代音擎目前只列 A Rank；命破工廠預設 +32 與真斗個別 +42 均確認；no-delta 路徑為 `unadjusted-reference`；六項 ATK／HP 初估算術重算一致。
- 這 17 項是本輪針對原始碼與算術的隔離靜態斷言，不是既有 182 assertions W0 regression 的重跑，也不是原生 Node、Chromium 或遊戲內測試。


### 追加來源一致性警示：真斗基礎生命

Yuanaruru 同一頁同時列出 Lv.60 最終 Base HP 7,724（包含六項 Core Skill Enhancement），以及 promotion 表中 Lv.60／5 promotions 的 HP 6,881；其 Core Skill Enhancement 表另列 HP +18%。但 6,881 × 1.18 = 8,119.58，與 7,724 不一致。故本文件真斗的 +386／-1,931 HP 差值只能視為以 7,724 直接套算的暫估，不能當成已核定面板差。後續須以遊戲內面板或另一份可追溯的底層成長資料確認「百分比主屬性實際乘算基數」，再更新真斗 HP 差值。

- 真斗 Grill O'Wisp 暴率被動精煉數值（S1 +15%／S5 +24%）：https://www.icy-veins.com/zenless-zone-zero/komano-manato-guide-best-builds
- 真斗 Molten Edge +10% 暴率、雲巋如我 4 件套最高 +12% 暴率（3 層、15 秒）：https://www.prydwen.gg/zenless/characters/manato
