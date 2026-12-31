# 伊德海莉（Yidhari）面板計分核算｜第25／60位

## 來源與基準
- 唯一產品來源：`shared/app/ZZZ54Score_v70_Source.html`，本輪起始 Blob SHA `fee87eefb11000047270217a7cbd5a516a70252a`。
- `ORDER_KEYS[24]` = `yidhari`；AGENTS 使用共用 `makeRuptureAgent`，冰系命破，0+1（雲巋4＋折枝2）。
- 個別基準：HP 18,350、ATK 2,060、局外CR 68.6%、CD 214.8%；`crInBonus` 未另設，helper 預設32%。
- 實際公式：
  - `sheer=max(0,ATK)×0.3+max(0,HP)×0.1+900`
  - `CR_eff=min(1,max(0,(CR+32)/100))`
  - `CD_eff=max(0,(CD+100)/100)`
  - `calcP=sheer×(1+CR_eff×CD_eff)`
  - `score=max(0,calcP(v)/calcP(benchmark))×100`
- 基準 sheer = 2,060×0.3＋18,350×0.1＋900 = **3,353**。
- 基準暴擊乘區 = 1＋1.000×3.148 = **4.148**；基準 calcP = 3,353×4.148 = **13,908.244**；基準分100%。
- 局外CR達68.0%即因+32%進戰加成而封頂；配置值68.6%多0.6個百分點，對公式沒有額外收益。
- 局外CD每+1個百分點，基準附近約增加0.241080個分數百分點；HP每+1約0.002982個分數百分點；ATK每+1約0.008947個分數百分點（其他輸入固定，局外CR已封頂）。

## 屬性逐項分類
- 直接計分：HP、ATK、CR、CD。
- 公式固定加900貫穿力，並假設雲巋4＋專武帶來+32%進戰CR；這兩項不是玩家可輸入欄位，也沒有隊伍／音擎開關。+900是配0+1盧西婭情境的固定假設，沒有該增益或覆蓋不足時，分數會高估。
- 未直接計分：DEF、ER、PEN欄位、冰傷加成、敵方冰抗／減傷、技能倍率、命破以外的實際技能循環、隊伍增益時間覆蓋。
- HP、ATK、CD在公式內沒有105%封頂；欄位 maxVal 是表單參考上限，不是 scorer 公式硬上限。CR則有100%進戰硬上限。

## 詞條與配置
- `AGENT_ROLL_BREAKDOWNS.yidhari`：5大生＋5小生＋3大攻＋20暴率＋21暴傷＝54詞。
- 摘要加總成立；尚無六槽逐盤主詞條／副詞條合法 witness。不能把54總詞數當成六槽合法證明。

## 結論
- 公式、benchmark與敏感度算術：PASS。
- 68.6%局外CR對照68%實際有效目標：PASS；超出0.6%不增加分數。
- +900盧西婭貫穿假設與+32%進戰CR的實際觸發／覆蓋：未驗證，屬模型前提。
- 六槽配置、官方技能倍率、實機面板及實戰循環：未驗證。
- 本報告不修改產品 HTML、正式公式或玩家資料。


## 2027-01-01｜第25位六槽witness與W0核對

- 實際執行makeRuptureAgent scorer：Sheer3353、CR進戰封頂、CDin3.148，calcP13,908.244，100%。
- +900貫穿力是0+1盧西婭隊伍假設；不是伊德海莉個人面板。
- 局外CR有效目標68.0%，benchmark68.6超0.6%，bar max與有效目標不同步。
- 54詞摘要5HP%／5flat HP／3ATK%／20CR／21CD，在1號flat HP、4號CD、6號HP%假設下有六槽witness。
- W0只改CR+12／HP−1200，makeRuptureAgent仍固定crInBonus32；需核實替代音擎進戰CR。
- Node22 Run 53019759472：187／187 PASS／0 FAIL。
- 詳見`docs/testing/2027-01-01-v71-agent-panel-calculation-25-yidhari.md`。
