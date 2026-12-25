import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
function listFrom(startMarker,endMarker){const i=html.indexOf(startMarker);assert.ok(i>=0,startMarker);const a=html.indexOf('[',i),b=html.indexOf(endMarker,a);assert.ok(b>a);return [...html.slice(a+1,b).matchAll(/['"]([a-z0-9_]+)['"]/g)].map(m=>m[1]);}
const order=listFrom('const ORDER_KEYS = [','];');
const measured=listFrom('const THEORY_MEASURED_AGENT_IDS = new Set([',']);');
const p=html.indexOf('const PREVIEW_AGENTS = {'),pe=html.indexOf('};',p);
const preview=[...html.slice(p,pe).matchAll(/^\s*([a-z0-9_]+):/gm)].map(m=>m[1]);
const unmeasured=order.filter(id=>!measured.includes(id));
test('roster contains 60 unique agent IDs',()=>{assert.equal(order.length,60);assert.equal(new Set(order).size,60);});
test('44 agents are theory-measured and 16 remain unmeasured',()=>{assert.equal(measured.length,44);assert.equal(unmeasured.length,16);});
test('15 regular unmeasured agents and one preview agent are separated',()=>{assert.equal(unmeasured.filter(id=>!preview.includes(id)).length,15);assert.equal(preview.length,1);assert.ok(preview.every(id=>unmeasured.includes(id)));});
test('preview gate overrides theory-measured lookup',()=>{assert.match(html,/if \(!agentId \|\| PREVIEW_AGENTS\[agentId\]\) return 'unmeasured';/);});
test('only the two source-reviewed Armorer agents are community references',()=>{
 const start=html.indexOf('const AGENT_DATA_SOURCE_STATUS = Object.freeze(');
 const open=html.indexOf('{',start),close=html.indexOf('}',open);
 assert.ok(start>=0&&open>start&&close>open);
 const entries=[...html.slice(open+1,close).matchAll(/([a-z0-9_]+):\s*'([a-z_]+)'/g)].map(m=>[m[1],m[2]]).sort((a,b)=>a[0].localeCompare(b[0]));
 assert.deepEqual(entries,[['astra_yao','community_reference'],['caesar','community_reference'],['chinatsu','community_reference'],['claret','community_reference'],['lucia','community_reference'],['lucy','community_reference'],['nicole','community_reference'],['panyinhu','community_reference'],['piper','community_reference'],['pulchra','community_reference'],['roxy','community_reference'],['seth','community_reference'],['soukaku','community_reference'],['sunbringer','community_reference'],['zhao','community_reference']]);
 assert.match(html,/return DATA_SOURCE_STATUS_VALUES\.includes\(status\) \? status : 'unverified';/);
 assert.equal(order.length-entries.length,45);
});
test('all inline JavaScript blocks compile',()=>{const blocks=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(s=>s.trim());assert.equal(blocks.length,2);for(const block of blocks)assert.doesNotThrow(()=>new Function(block));});

test('missing roll-breakdown data never defaults to a fabricated 54-roll claim',()=>{
 assert.match(html,/const rollNum = rb \? String\(rb\.total\) : null;/);
 assert.match(html,/Effective-roll breakdown: not registered/);
 assert.match(html,/有效詞條分配：尚未登錄/);
 assert.match(html,/Unverified roll breakdown:/);
 assert.doesNotMatch(html,/const rollNum = rb \? String\(rb\.total\) : '54';/);
});

test('unregistered breakdown is not formatted as a numeric roll total in any language',()=>{
 assert.match(html,/有効サブステ配分：未登録/);
 assert.match(html,/詞條分配尚未獨立登錄：/);
 assert.match(html,/Unverified roll breakdown:/);
 assert.match(html,/未検証のサブステ配分：/);
 assert.doesNotMatch(html,/Roll Breakdown \(54\):/);
});
