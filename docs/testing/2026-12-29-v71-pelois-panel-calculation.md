# 第16位｜Pelois 面板計算稽核

- ORDER_KEYS[15] = `pelois`；本輪起始主程式 Blob SHA：`fee87eefb11000047270217a7cbd5a516a70252a`。
- `AGENTS` 中沒有 Pelois 的角色 scorer／fields／benchmarkText；可見 M1/M2 描述、W0 音擎替代與推薦資料，不構成計分公式。
- `AGENT_ROLL_BREAKDOWNS` 有 Pelois 專屬54詞摘要：17暴率＋24暴傷＋5大攻＋5小攻＋3穿透值＝54；只證明摘要加總，不證明六槽合法性。
- 狀態：**BLOCKED**。無法獨立計算基準分、各屬性邊際分數或上限；不可由 84.2% 暴率敘述推算完整面板。
- 待補：官方／核定的面板基準、M0/M1/M2 影畫差異、專武／替代音擎主副屬性、日珥資源與雙終結技倍率、失衡窗口、以太傷害／抗性與減抗、六槽合法配置。
## 必查屬性範圍與證據界線
本次逐項核對生命、攻擊、防禦、暴率、暴傷、穿透值／穿透率、異常精通、異常掌控、回能、衝擊、屬性傷害／抗性、減防／無視防禦、失衡傷害、技能倍率、追加／連攜攻擊、音擎、驅動盤、影畫、層數與持續時間、隊伍增益。只有下列列明的欄位實際進入現行 scorer；未列入者不得宣稱已被分數涵蓋。技能倍率、隊伍循環及條件式效果沒有可供此公式直接運算的完整參數時，列為「實戰價值／未計分」，不是默認為零。

六槽合法性必須有每槽主詞條與副詞條配置 witness；僅有總詞數加總不等於合法配置證明。官方技能數據、遊戲內面板與實機測試另列，不以靜態程式碼取代。


## 2027-01-01｜勘誤：Pelois有可執行scorer，舊BLOCKED判斷撤回

- Pelois雖不在AGENTS字面物件，但實際存在ATTACK_CONFIGS，會由makeAttackAgent動態建立AGENTS.pelois。
- 實際M0 scorer：ATK2776／CR84.2／CD213.2／PEN27，進戰CR99.2%，calcP 7,060.186016801675，正規化100%。
- 局外CR85.0%才滿百暴，score 100.5768074%；CR bar max84.2與目標85.0不同步。
- 產品validateRollBreakdown('pelois','m0')回傳feasible，54詞向量17CR／24CD／5ATK%／5flat ATK／3PEN有六槽witness。
- 新發現：Pelois的5號PEN Ratio主詞條24%＋河豚2件套+8%應為32%（加成相加假設），但makeAttackAgent只用0.76（24%）且未計河豚2件套。Sigrid同樣isPen5=true且使用河豚2，兩者均需重算。
- 本輪未修改產品HTML。詳見`docs/testing/2027-01-01-v71-agent-panel-calculation-16-pelois.md`。
