# 維琳娜（Velina）第 15／60 位稽核

- 核對分支起始 HEAD：`32f039480ca423826f1453f85c0c6709c97f567e`
- 唯一產品 HTML Blob：`fee87eefb11000047270217a7cbd5a516a70252a`
- `ORDER_KEYS[14]`：`velina`，第 15／60 位。
- 設定：風・異常，0+1；呼嘯沙龍4＋月光騎士頌2；ATK2523、AP578、ER2.88、PEN54。主軸文字記載專武60%＋6號回能60%＋月光2件20%達2.88。

## 實際程式公式

`ATKeff=max(0,ATK)+1000`
`APeff=max(100,AP)`
`ERmult=0.72+0.28×min(1,max(0,((ER||1.2)-1.2)/(2.88-1.2)))`
`DEFmult=794/(max(1,953-max(0,PEN))+794)`
`calcP=ATKeff×APeff×ERmult×DEFmult`
`score=100×calcP/benchmarkCalcP`

## 獨立重算與邊界

基準有效 ATK=3523、AP=578、ERmult=1、敵方有效防禦=899、DEFmult=794/1693；基準 `calcP` = **955,001.4388659184**，正規化100%。

- ER1.20：ERmult=0.72，得基準的 **72.00%**。
- ER2.04：ERmult=0.86，得 **86.00%**。
- ER2.88：ERmult=1.00，封頂；超過2.88不再增加該乘區。
- AP低於100時採100地板；AP100在其他欄位基準時約為基準分數 **17.301038%**。AP578以上沒有程式上限。
- ATK+1（2524）約 **100.028385%**；PEN+1（55）約 **100.059102%**。
- PEN952時敵方有效防禦已到1地板，得基準約 **212.955975%**；PEN再增加不會繼續改善此防禦乘區。
- ATK與AP沒有benchmark上限夾制；100%只代表該組參考輸入，不是全域最大。

## 詞條與驗證界線

`AGENT_ROLL_BREAKDOWNS.velina` 為52詞：30精通＋11大攻＋5小攻＋6穿透值。文字註明2／4號位互斥；不能將52詞擴寫成54詞。現有共用六槽驗證器只支援指定強攻模板且要求54詞，因此對維琳娜會回報 missing-data；這是驗證器範圍限制，不代表52詞方案不合法。尚未建立逐槽主副詞條 witness。

## 屬性完整性

直接計分 ATK、AP、ER、PEN。角色資料另稱2.88回能吃滿核心技+35%增傷與+84掌控轉化；程式只用ER乘區作代理，沒有獨立計入風化異常積蓄率、亂流／紊亂觸發次數、風傷、敵方風抗／減抗、隊伍增益覆蓋或輪轉。AP是否已含核心／專武固定加成，需以遊戲內面板定義核對，避免重複加算。

**狀態：公式與算術 PASS；52詞加總 PASS；六槽 witness、技能觸發與遊戲內面板未驗證。** 未修改產品公式。


## 2027-01-01｜第15位重核算勘誤

先前報告「尚未建立逐槽主副詞條 witness」已更新：本輪依2號ATK flat、4號AP、5號風傷、6號ER主詞條假設，找到52個計分roll＋2個HP% filler的六槽配置：
- 1號：6AP／1ATK%／1flat ATK／1PEN
- 2號：6AP／1ATK%／1PEN／1HP% filler
- 3號：6AP／1ATK%／1flat ATK／1PEN
- 4號：6ATK%／1flat ATK／1PEN／1HP% filler
- 5號：6AP／1ATK%／1flat ATK／1PEN
- 6號：6AP／1ATK%／1flat ATK／1PEN

六槽各9次、各4種不同副詞條；總計30AP／11ATK%／5flat ATK／6PEN／2HP% filler＝54次roll。產品validator仍因只支援ATTACK_CONFIGS及54詞五類格式而回報missing-data，這不推翻條件式witness。

Node22 Run `53016424223`：141／141 PASS／0 FAIL。
詳細報告：`docs/testing/2027-01-01-v71-agent-panel-calculation-15-velina.md`。
