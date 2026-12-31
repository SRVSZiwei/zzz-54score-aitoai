# 第17位｜Cissia 面板計算稽核

- ORDER_KEYS[16] = `cissia`；本輪起始主程式 Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`。
- `AGENTS` 沒有 Cissia 的 scorer／fields／benchmarkText；M1/M2 文字只描述電系倍率與抗性無視提升，不能代替可執行公式。
- `AGENT_ROLL_BREAKDOWNS` 有 Cissia 專屬54詞摘要：21暴率＋14暴傷＋11大攻＋5小攻＋3穿透值＝54；只證明摘要加總，不證明六槽合法性。
- 狀態：**BLOCKED**。55.4% 暴率是描述文字，不足以決定局內暴率、暴傷、攻擊、音擎與計分權重。
- 待補：正式 scorer、基準面板、M0/M1/M2、專武／替代音擎、電直傷技能倍率、抗性無視作用範圍、隊伍增益與六槽配置。
## 必查屬性範圍與證據界線
本次逐項核對生命、攻擊、防禦、暴率、暴傷、穿透值／穿透率、異常精通、異常掌控、回能、衝擊、屬性傷害／抗性、減防／無視防禦、失衡傷害、技能倍率、追加／連攜攻擊、音擎、驅動盤、影畫、層數與持續時間、隊伍增益。只有下列列明的欄位實際進入現行 scorer；未列入者不得宣稱已被分數涵蓋。技能倍率、隊伍循環及條件式效果沒有可供此公式直接運算的完整參數時，列為「實戰價值／未計分」，不是默認為零。

六槽合法性必須有每槽主詞條與副詞條配置 witness；僅有總詞數加總不等於合法配置證明。官方技能數據、遊戲內面板與實機測試另列，不以靜態程式碼取代。


## 2027-01-01｜勘誤：Cissia有可執行ATTACK_CONFIGS scorer

- 舊報告只檢查AGENTS字面物件，錯判Cissia沒有scorer；實際ATTACK_CONFIGS包含Cissia，會由makeAttackAgent動態建立。
- M0 benchmark實際score100%；ER3.68即達核心電屬性DEF ignore25%上限，3.74為54詞配置參考值，無額外得分。
- 專武28%電屬性DEF ignore被假設已觸發（至少消耗20能量），與ER核心6%–25%疊加；目前未建模實戰覆蓋率。
- 進戰CR98.4%，局外57%才滿百暴；bar max55.4與目標57不同步。
- 54詞六槽產品validator回傳feasible。
- Node22 Run 53017236718：151／151 PASS／0 FAIL。
- 詳細重算：`docs/testing/2027-01-01-v71-agent-panel-calculation-17-cissia.md`。
