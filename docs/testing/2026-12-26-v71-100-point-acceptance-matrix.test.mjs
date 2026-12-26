import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const path='docs/testing/2026-12-26-v71-100-point-acceptance-matrix.md';
const matrix=fs.readFileSync(path,'utf8');
const numbered=[...matrix.matchAll(/^(\d+)\. \*\*(.+?)\*\* — (.+)$/gm)];
const headings=[...matrix.matchAll(/^### (M\d+(?:／M\d+)? [^\n]+)$/gm)].map(m=>m[1]);

test('v71 acceptance matrix contains exactly 100 sequential, uniquely numbered checkpoints',()=>{
 assert.equal(numbered.length,100);
 assert.deepEqual(numbered.map((m,i)=>Number(m[1])),Array.from({length:100},(_,i)=>i+1));
 assert.equal(new Set(numbered.map(m=>m[2])).size,100);
});

test('v71 acceptance matrix covers M0 through M10 workstreams in ten-point groups',()=>{
 assert.equal(headings.length,10);
 assert.ok(headings[0].startsWith('M0 '));
 assert.ok(headings.some(x=>x.startsWith('M5／M6 ')));
 assert.ok(headings.some(x=>x.startsWith('M10 ')));
 for(let i=0;i<10;i++){
  const start=matrix.indexOf('### '+headings[i]);
  const end=i===9?matrix.length:matrix.indexOf('### '+headings[i+1],start+1);
  const section=matrix.slice(start,end);
  assert.equal((section.match(/^\d+\. \*\*/gm)||[]).length,10,headings[i]);
 }
});

test('each acceptance checkpoint has an explicit evidence or blocker status',()=>{
 for(const m of numbered){
  assert.ok(m[3].startsWith('PASS｜')||m[3].startsWith('部分｜')||m[3].startsWith('BLOCKED｜'),m[2]);
 }
});


test('summary table matches the 100 individually classified checkpoints',()=>{
 const counts={PASS:0,'部分':0,'BLOCKED':0};
 for(const m of numbered){
  const status=m[3].split('｜')[0];
  assert.ok(Object.hasOwn(counts,status),status);
  counts[status]++;
 }
 assert.deepEqual(counts,{PASS:34,'部分':4,'BLOCKED':62});
 assert.match(matrix,/\| M4 玩家資料保存安全 \| 10 \| 6 \| 4 \|/);
 assert.match(matrix,/\| \*\*合計\*\* \| \*\*100\*\* \| \*\*38\*\* \| \*\*62\*\* \|/);
});
