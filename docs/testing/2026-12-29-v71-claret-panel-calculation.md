# 克拉蕾（Claret）第11／60位稽核

起始HEAD `9dd21fdff756efe60adae049de418b8f45b1f50e`；產品HTML Blob `fee87eefb11000047270217a7cbd5a516a70252a`。

程式設定：電・鋒御，0+1；荊棘玫瑰4＋啄木鳥電音；DEF2980、局外CR130.5%（已含0.35 CD→CR轉化）、CD78.8%、PEN27。公式：effDEF=DEF×1.15；crBase=CR+71；p1=clamp(crBase/100,0,1)；p2=clamp((crBase−100)/100,0,1)；sharp=(1+1.5p1)(1+1.5p2)；defMult=794/(max(1,953−PEN)+794)。

基準有效DEF3427、進戰CR201.5%、p1=p2=1、sharp6.25、有效敵防926、defMult=0.46162790697674416、calcP=9,887.492732558138（100%）。CR129已達200%二次銳暴，與CR130.5得分相同；CR128相對99.4%。DEF+1為100.033557%；PEN+1為100.058173%；PEN0為98.454493%。

CD不直接進score，因CR欄位已含0.35轉化；只改CD而不同步更新CR時分數不變，介面需明示。benchmark CR130.5比滿二次銳暴所需129多1.5個百分點，超額無收益；bars warnOver=129但maxVal/benchmarkText=130.5，標示不一致。54詞加總25大防＋5小防＋15暴率＋6暴傷＋3穿透值=54；尚無六槽合法witness，不宣稱合法可達。未改產品公式。