import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const start=html.indexOf('    function calculateMarginalRows(');
const end=html.indexOf('\n    function renderMarginalDiagnostic',start);
assert.ok(start>=0&&end>start,'pure marginal calculator exists');
const calculateMarginalRows=new Function(html.slice(start,end)+'; return calculateMarginalRows;')();
test('marginal calculation reads uncapped raw model score above 105%',()=>{
 const rows=calculateMarginalRows({fields:[{key:'cr',label:'CR',step:1,maxVal:100,unit:'%'}],score:v=>({pct:110+v.cr*0.25})},{cr:2});
 assert.equal(rows[0].status,'ok');assert.equal(rows[0].delta,0.25);assert.equal(rows[0].baseRawPct,110.5);assert.equal(rows[0].nextRawPct,110.75);
});
test('each field is changed independently and input object is not mutated',()=>{
 const values={atk:100,er:1.2};
 const rows=calculateMarginalRows({fields:[{key:'atk',step:10,maxVal:500},{key:'er',step:0.1,maxVal:2}],score:v=>({pct:v.atk*0.01+v.er*2})},values);
 assert.equal(rows[0].nextValue,110);assert.equal(rows[1].nextValue,1.3);assert.equal(values.atk,100);assert.equal(values.er,1.2);
});
test('field at maximum reports cap without a fake marginal gain',()=>{
 const rows=calculateMarginalRows({fields:[{key:'x',step:1,maxVal:10}],score:v=>({pct:v.x})},{x:10});
 assert.equal(rows[0].status,'cap');assert.equal(rows[0].delta,0);
});
test('current value above field maximum is disclosed, not reduced',()=>{
 const rows=calculateMarginalRows({fields:[{key:'x',step:1,maxVal:10}],score:v=>({pct:v.x})},{x:12});
 assert.equal(rows[0].status,'over-cap');assert.equal(rows[0].currentValue,12);
});
test('non-finite base score is safely marked not calculable',()=>{
 const rows=calculateMarginalRows({fields:[{key:'x',step:1,maxVal:10}],score:()=>({pct:NaN})},{x:1});
 assert.equal(rows[0].status,'invalid');
});
test('non-finite next score is safely marked not calculable',()=>{
 const rows=calculateMarginalRows({fields:[{key:'x',step:1,maxVal:10}],score:v=>({pct:v.x>1?NaN:1})},{x:1});
 assert.equal(rows[0].status,'invalid');
});
test('score exceptions are isolated and do not mutate input',()=>{
 const values={x:1};const rows=calculateMarginalRows({fields:[{key:'x',step:1,maxVal:10}],score:()=>{throw new Error('test');}},values);
 assert.equal(rows[0].status,'invalid');assert.equal(values.x,1);
});
test('production UI renders the marginal panel from rawPct',()=>{
 assert.match(html,/id="marginal-diagnostic"/);
 assert.match(html,/renderMarginalDiagnostic\(v, state\.values, rawPct\);/);
 assert.match(html,/const nextRawPct = variant\.score\(nextValues\)\?\.pct;/);
 assert.match(html,/54-roll extreme raw score|54 詞極限原始分數/);
});
test('both inline JavaScript blocks compile',()=>{
 const blocks=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(s=>s.trim());
 assert.equal(blocks.length,2);for(const block of blocks)assert.doesNotThrow(()=>new Function(block));
});
