import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const start=html.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
const end=html.indexOf('\n    };',start);
assert.ok(start>=0&&end>start,'roll breakdown registry exists');
const block=html.slice(start,end);
const entries=[...block.matchAll(/^\s{6}([a-z0-9_]+): \{ total: (\d+), text: '([^']+)' \},?$/gm)].map(m=>({id:m[1],total:Number(m[2]),text:m[3]}));
const token=/([0-9]+)(?=(?:暴率|暴傷|大攻|小攻|穿透值|精通|大生|小生|大防|小防|掌控|回能))/g;
const audited=entries.map(e=>({...e,parsed:[...e.text.matchAll(token)].map(m=>Number(m[1])).reduce((a,b)=>a+b,0)}));
const tokenPresent=/(?:暴率|暴傷|大攻|小攻|穿透值|精通|大生|小生|大防|小防|掌控|回能)/;
test('62 roll-breakdown entries are present and unique',()=>{assert.equal(entries.length,62);assert.equal(new Set(entries.map(e=>e.id)).size,62);});
test('every roll-breakdown text sums to its declared total',()=>{assert.deepEqual(audited.filter(e=>e.parsed!==e.total),[]);});
test('total distribution remains explicit for constrained roles',()=>{const dist={};for(const e of entries)dist[e.total]=(dist[e.total]||0)+1;assert.deepEqual(dist,{50:1,51:2,52:13,54:46});});
test('all totals are within the current 50-to-54 effective-roll range',()=>{assert.ok(entries.every(e=>e.total>=50&&e.total<=54));});
test('roll text contains recognized substat units for every entry',()=>{assert.ok(entries.every(e=>tokenPresent.test(e.text)));});
test('inline JavaScript blocks compile',()=>{const blocks=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(s=>s.trim());assert.equal(blocks.length,2);for(const b of blocks)assert.doesNotThrow(()=>new Function(b));});

const orderStart=html.indexOf('const ORDER_KEYS = ['),orderEnd=html.indexOf('];',orderStart);
assert.ok(orderStart>=0&&orderEnd>orderStart,'canonical role order exists');
const roleIds=[...html.slice(orderStart,orderEnd).matchAll(/['"]([a-z0-9_]+)['"]/g)].map(m=>m[1]);
test('all 60 roster roles have a base roll-breakdown entry',()=>{
 assert.equal(roleIds.length,60);
 assert.equal(roleIds.filter(id=>entries.some(e=>e.id===id)).length,60);
});
test('only Miyabi M2 and Yixuan M1 use explicit variant roll overrides',()=>{
 assert.deepEqual(entries.map(e=>e.id).filter(id=>!roleIds.includes(id)).sort(),['miyabi_m2','yixuan_m1']);
});

test('fractional PEN values such as 17 ÷ 9 are warned without rounding or score mutation',()=>{
 assert.match(html,/Math\.abs\(penValue \/ 9 - Math\.round\(penValue \/ 9\)\) > 1e-9/);
 assert.match(html,/penValue \/ 9\)\.toFixed\(2\)/);
 assert.match(html,/not a whole number/);
 assert.match(html,/此提示不會改動輸入值或分數/);
 assert.match(html,/res\.notes = Array\.isArray\(res\.notes\) \? \[\.\.\.res\.notes, penWarning\] : \[penWarning\]/);
});
