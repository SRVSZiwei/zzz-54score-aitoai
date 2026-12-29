import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const orderMatch=source.match(/const ORDER_KEYS = \[([\s\S]*?)\];/);
assert.ok(orderMatch);
const order=[...orderMatch[1].matchAll(/'([^']+)'/g)].map(x=>x[1]);
const agentStart=source.indexOf('const AGENTS = {');
const agentEnd=source.indexOf('\n    const ',agentStart+20);
const agents=source.slice(agentStart,agentEnd);
const reasonStart=source.indexOf('const AGENT_FIELD_REASONS =');
const reasonEnd=source.indexOf('\n    const ',reasonStart+20);
const reasons=source.slice(reasonStart,reasonEnd);
function norma(cr,cd,atk,er){return (.35*Math.min(1.05,cr/88)+.25*Math.min(1.05,cd/165)+.20*Math.min(1.05,atk/2572)+.20*Math.min(1,er/1.92))*100;}
function velina(atk,ap,er,pen){const atkIn=Math.max(0,atk)+1000,apIn=Math.max(100,ap),erMult=.72+.28*Math.min(1,Math.max(0,((er||1.2)-1.2)/(2.88-1.2))),defMult=794/(Math.max(1,953-Math.max(0,pen))+794);return atkIn*apIn*erMult*defMult;}
test('ORDER_KEYS confirms positions 12-15 in the 60-agent roster',()=>{assert.equal(order.length,60);assert.deepEqual(order.slice(11,15),['sigrid','promeia','norma','velina']);});
test('Sigrid and Promeia have roster metadata but no executable AGENTS or field-reason config',()=>{assert.ok(!agents.includes('sigrid:'));assert.ok(!agents.includes('promeia:'));assert.ok(!reasons.includes('sigrid:'));assert.ok(!reasons.includes('promeia:'));assert.match(source,/sigrid:\s*\{\s*minM:\s*1/);assert.match(source,/promeia:\s*\{\s*minM:\s*1/);});
test('Sigrid and Promeia roll summaries are registered and sum to 54 and 52',()=>{assert.match(source,/sigrid:\s*\{\s*total:\s*54,\s*text:\s*'12暴率 20暴傷 14大攻 5小攻 3穿透值'/);assert.match(source,/promeia:\s*\{\s*total:\s*52,\s*text:\s*'30精通 11大攻 5小攻 6穿透值（2\/4號互斥上限）'/);});
test('Norma source formula and benchmark reproduce 100 percent',()=>{assert.match(source,/norma: makeSupportDefenseAgent\(/);assert.match(source,/0\.35 \* Math\.min\(1\.05, v\.cr \/ 88\)/);assert.match(source,/0\.25 \* Math\.min\(1\.05, v\.cd \/ 165\)/);assert.match(source,/0\.20 \* Math\.min\(1\.05, v\.atk \/ 2572\)/);assert.match(source,/0\.20 \* Math\.min\(1\.0, v\.er \/ 1\.92\)/);assert.equal(norma(88,165,2572,1.92),100);});
test('Norma component over-target ceilings and ER cap reproduce',()=>{assert.ok(Math.abs(norma(92.4,165,2572,1.92)-101.75)<1e-10);assert.equal(norma(88,173.25,2572,1.92),101.25);assert.equal(norma(88,165,2700.6,1.92),101);assert.ok(Math.abs(norma(88,165,2572,1)-90.41666666666667)<1e-10);assert.equal(norma(88,165,2572,1.92),norma(88,165,2572,2.5));});
test('Norma source roll text conflict is present and recorded, both total 54',()=>{assert.match(source,/sub: '54 詞極限：[\s\S]*?20暴率 18暴傷 9大攻 4小攻 3穿透值'/);assert.match(source,/norma:\s*\{\s*total:\s*54,\s*text:\s*'20暴率 18暴傷 10大攻 3小攻 3穿透值'/);assert.match(source,/norma:\s*\{\s*cr: '高達 88%[\s\S]*?10 大攻\+3 小攻/);});
test('Velina benchmark calcP and ER/AP/PEN boundaries reproduce',()=>{assert.match(source,/const erMult = 0\.72 \+ 0\.28 \* Math\.min\(1, Math\.max\(0, \(\(s\.er \|\| 1\.2\) - 1\.2\) \/ \(2\.88 - 1\.2\)\)\)/);const base=velina(2523,578,2.88,54);assert.ok(Math.abs(base-955001.4388659184)<1e-8);assert.ok(Math.abs(velina(2523,578,1.2,54)/base*100-72)<1e-10);assert.ok(Math.abs(velina(2523,578,2.04,54)/base*100-86)<1e-10);assert.ok(Math.abs(velina(2523,100,2.88,54)/base*100-17.301038062283737)<1e-9);assert.ok(Math.abs(velina(2523,578,2.88,952)/base*100-212.95597484276732)<1e-9);});
test('Shared slot validator is restricted to attack configs and 54-roll data',()=>{assert.match(source,/if\(!ATTACK_CONFIGS\.some\(c=>c\.id===agentId\)\)return \{status:'missing-data'/);assert.match(source,/if\(!b\|\|b\.total!==54\)return \{status:'missing-data'/);});
