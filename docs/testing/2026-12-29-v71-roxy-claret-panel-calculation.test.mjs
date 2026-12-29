import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const s=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const m=s.match(/const ORDER_KEYS = \[([\s\S]*?)\];/);assert.ok(m);
const order=[...m[1].matchAll(/'([^']+)'/g)].map(x=>x[1]);
function r({cr,er,cd,atk}){const a=.38*Math.min(1,cr/76)+.34*Math.min(1,er/3.12)+.16*Math.min(1.05,cd/155)+.12*Math.min(1.05,atk/2480);const f=.94+.06*Math.min(1,Math.max(0,er/1.44));return 100*a*f;}
function c({def,cr,pen}){const e=Math.max(0,def)*1.15,b=cr+71,p1=Math.min(1,Math.max(0,b/100)),p2=Math.min(1,Math.max(0,(b-100)/100)),sh=(1+1.5*p1)*(1+1.5*p2),dm=794/(Math.max(1,953-Math.max(0,pen))+794);return e*sh*dm;}
test('ORDER_KEYS confirms Roxy and Claret are positions 10 and 11',()=>{assert.equal(order.length,60);assert.equal(order[9],'roxy');assert.equal(order[10],'claret');});
test('Roxy source config and shared ER wrapper exist',()=>{assert.match(s,/roxy: makeSupportDefenseAgent/);assert.match(s,/0\.94\s*\+\s*0\.06\s*\*\s*erRatio/);});
test('Roxy benchmark and CR/ER caps reproduce',()=>{assert.equal(r({cr:76,er:3.12,cd:155,atk:2480}),100);assert.equal(r({cr:77,er:3.13,cd:155,atk:2480}),100);assert.ok(r({cr:76,er:3.12,cd:162.75,atk:2480})>100);});
test('Claret benchmark calcP and second Sharp Crit cap reproduce',()=>{const b=c({def:2980,cr:130.5,pen:27});assert.ok(Math.abs(b-9887.492732558138)<1e-9);assert.equal(c({def:2980,cr:129,pen:27}),b);assert.ok(Math.abs(c({def:2980,cr:128,pen:27})/b*100-99.4)<1e-9);});
test('Claret DEF and PEN sensitivity are positive',()=>{const b=c({def:2980,cr:130.5,pen:27});assert.ok(c({def:2981,cr:130.5,pen:27})>b);assert.ok(c({def:2980,cr:130.5,pen:28})>b);});
test('Both roll breakdowns are present and sum to 54',()=>{assert.match(s,/roxy:\s*\{\s*total:\s*54,\s*text:\s*'14暴率 19暴傷 13大攻 5小攻 3穿透值'/);assert.match(s,/claret:\s*\{\s*total:\s*54,\s*text:\s*'25大防 5小防 15暴率 6暴傷 3穿透值'/);});
