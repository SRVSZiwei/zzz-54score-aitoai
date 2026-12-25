import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const s=html.indexOf('    function solveRollSlotWitness('),e=html.indexOf('\n    function validateRollBreakdown',s);assert.ok(s>=0&&e>s);
const solve=new Function(html.slice(s,e)+';return solveRollSlotWitness;')();
const a=html.indexOf('const ATTACK_CONFIGS = ['),b=html.indexOf('];',a),configs=JSON.parse(html.slice(html.indexOf('[',a),b+1));
const slots=[['cr','cd','atk','flat'],['cr','cd','atk','pen'],['cr','cd','atk','flat'],['cr','atk','flat','pen'],['cr','cd','atk','flat'],['cr','cd','flat','pen']],cats=['cr','cd','atk','flat','pen'];
const target=c=>{const m=c.sub.match(/54\s*詞極限[：:]\s*(\d+)暴率\s+(\d+)暴傷\s+(\d+)大攻\s+(\d+)小攻\s+(\d+)穿透值/);return m?m.slice(1).map(Number):null;};
test('14 attack configs all have a solver-generated six-slot witness',()=>{assert.equal(configs.length,14);for(const c of configs){const t=target(c);assert.ok(t,c.id);assert.equal(t.reduce((x,y)=>x+y,0),54);assert.ok(solve(t),c.id);}});
test('each slot has four distinct substats, nine total rolls, and per-stat cap six',()=>{for(const c of configs){const w=solve(target(c));assert.equal(w.length,6);for(let i=0;i<6;i++){assert.equal(w[i].reduce((x,y)=>x+y,0),9);for(let j=0;j<5;j++){if(slots[i].includes(cats[j]))assert.ok(w[i][j]>=1&&w[i][j]<=6);else assert.equal(w[i][j],0);}}}});
test('six-slot witness sums exactly to each target vector',()=>{for(const c of configs){const t=target(c),w=solve(t),sum=[0,0,0,0,0];for(const row of w)row.forEach((v,i)=>sum[i]+=v);assert.deepEqual(sum,t);}});
test('shared main-stat exclusions are encoded for slots 2, 4 and 6',()=>{assert.deepEqual(slots[1],['cr','cd','atk','pen']);assert.deepEqual(slots[3],['cr','atk','flat','pen']);assert.deepEqual(slots[5],['cr','cd','flat','pen']);});
test('impossible target has no witness',()=>{assert.equal(solve([0,54,0,0,0]),null);});
test('unsupported characters are classified as missing data',()=>{assert.match(html,/if\(!ATTACK_CONFIGS\.some\(c=>c\.id===agentId\)\)return \{status:'missing-data'/);});
test('UI shows a limited-scope result and does not claim set validation',()=>{assert.match(html,/id="roll-legality-status"/);assert.match(html,/renderRollLegalityStatus\(key,v\.id\);/);assert.match(html,/套裝相容與實際取得尚未驗證/);});

const validateStart=html.indexOf('    function validateRollBreakdown('),validateEnd=html.indexOf('\n    function renderRollLegalityStatus',validateStart);
assert.ok(validateStart>=0&&validateEnd>validateStart,'validator wrapper exists');
const validateSource=html.slice(validateStart,validateEnd);
function makeValidator(breakdowns){return new Function('ATTACK_CONFIGS','AGENT_ROLL_BREAKDOWNS','solveRollSlotWitness',validateSource+';return validateRollBreakdown;')(configs,breakdowns,solve);}
function textFor(t){return t[0]+'暴率 '+t[1]+'暴傷 '+t[2]+'大攻 '+t[3]+'小攻 '+t[4]+'穿透值';}
test('validator wrapper returns feasible with a generated witness',()=>{
 const c=configs[0],t=target(c),validate=makeValidator({[c.id]:{total:54,text:textFor(t)}});
 const result=validate(c.id,'base');assert.equal(result.status,'feasible');assert.equal(result.witness.length,6);
});
test('validator wrapper returns missing-data for unsupported agents',()=>{
 const validate=makeValidator({});assert.equal(validate('not_in_attack_configs','base').status,'missing-data');
});
test('supported attack config with no breakdown returns missing-data',()=>{
 const c=configs[0],validate=makeValidator({});assert.equal(validate(c.id,'base').status,'missing-data');
});
test('breakdown with non-54 total returns missing-data',()=>{
 const c=configs[0],t=target(c),validate=makeValidator({[c.id]:{total:53,text:textFor(t)}});
 assert.equal(validate(c.id,'base').status,'missing-data');
});
test('impossible 54-roll vector returns infeasible, not missing-data',()=>{
 const c=configs[0],validate=makeValidator({[c.id]:{total:54,text:'0暴率 54暴傷 0大攻 0小攻 0穿透值'}});
 assert.equal(validate(c.id,'base').status,'infeasible');
});
test('variant-specific breakdown takes precedence over base breakdown',()=>{
 const c=configs[0],t=target(c),validate=makeValidator({[c.id]:{total:54,text:textFor(t)},[c.id+'_m1']:{total:54,text:'0暴率 54暴傷 0大攻 0小攻 0穿透值'}});
 assert.equal(validate(c.id,'base').status,'feasible');assert.equal(validate(c.id,'m1').status,'infeasible');
});

test('inline JavaScript blocks compile',()=>{const blocks=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(Boolean);assert.equal(blocks.length,2);for(const x of blocks)assert.doesNotThrow(()=>new Function(x));});

test('feasible result exposes the generated six-slot witness details in the UI',()=>{
 assert.match(html,/Show generated six-slot witness/);
 assert.match(html,/r\.witness\.forEach\(\(row,index\)=>/);
 assert.match(html,/共用主詞條：1 HP、2 ATK、3 DEF、4 暴傷、5 屬傷／穿透%、6 大攻%/);
});
