import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const anchor='const boxSource = hasFullBox ? parsed.box : parsed;';
const at=html.indexOf(anchor);
assert.ok(at>=0,'JSON import derives Box payload');
const tail=html.slice(at,at+1200);
const guard=tail.indexOf('Object.keys(boxSource).length === 0');
const validator=tail.indexOf('if (!isValidBoxData(boxSource))');
const sanitizer=tail.indexOf('sanitizeBoxData(boxSource)');
test('empty Box imports are rejected before validation, sanitization, or state mutation',()=>{
 assert.ok(guard>=0,'empty Box guard exists');
 assert.ok(validator>guard,'empty Box guard runs before schema validation');
 assert.ok(sanitizer>guard,'empty Box guard runs before sanitization');
 assert.match(tail,/Empty Box imports are blocked to protect existing player data/);
 assert.match(tail,/為保護現有玩家資料，目前暫停匯入空白 Box/);
});
test('the guard rejects empty, null, array, and non-object Box payloads',()=>{
 assert.match(tail,/!boxSource \|\| typeof boxSource !== 'object' \|\| Array\.isArray\(boxSource\) \|\| Object\.keys\(boxSource\)\.length === 0/);
});
test('non-empty Box imports continue to the existing schema validator',()=>{
 assert.ok(validator>0);
 assert.ok(sanitizer>validator);
});
