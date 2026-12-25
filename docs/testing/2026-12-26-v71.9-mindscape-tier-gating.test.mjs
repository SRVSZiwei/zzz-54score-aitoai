import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const helperStart=html.indexOf('function getMindscapeTierMessage');
const helperEnd=html.indexOf('function getEffectiveVariant',helperStart);
assert.ok(helperStart>=0&&helperEnd>helperStart,'tier-message helper exists before production variant resolver');
const helperSource=html.slice(helperStart,helperEnd);
const getMessage=new Function(helperSource+'; return getMindscapeTierMessage;')();

const original={
 'zh-TW':'M1/M2 實戰強化：M1 降低抗性，M2 提高傷害。',
 'zh-CN':'M1/M2 实战强化：M1 降低抗性，M2 提高伤害。',
 en:'M1/M2 Boost: M1 shreds resistance; M2 increases damage.',
 ja:'M1/M2強化：M1は耐性低下、M2はダメージ上昇。'
};

test('M1 never displays combined M1/M2 details in any supported language',()=>{
 for(const lang of Object.keys(original)){
  const shown=getMessage({msg:original},1,lang);
  assert.ok(shown.includes('M1'));
  assert.ok(!/M2.*(?:damage|傷害|ダメージ|提高)|(?:damage|傷害|ダメージ|提高).*M2/i.test(shown),lang);
  assert.match(shown,/under review|待核對|待核对|確認中/i);
 }
});
test('M2 displays the complete verified source message unchanged',()=>{
 for(const lang of Object.keys(original)) assert.equal(getMessage({msg:original},2,lang),original[lang]);
});
test('M3 and higher retain the full source message unchanged',()=>{
 for(const lang of Object.keys(original)) assert.equal(getMessage({msg:original},6,lang),original[lang]);
});
test('single-tier messages remain unchanged at M1',()=>{
 const onlyM1={msg:{'zh-TW':'M1 回能優化：額外回復能量。'}};
 assert.equal(getMessage(onlyM1,1,'zh-TW'),onlyM1.msg['zh-TW']);
});
test('combined M1/M2 messages are gated for all 39 affected entries',()=>{
 const start=html.indexOf('const MINDSCAPE_STAT_SHIFTS =');
 const end=html.indexOf('\n    };',start);
 assert.ok(start>=0&&end>start);
 const block=html.slice(start,end);
 const affected=[...block.matchAll(/minM:\s*1,\s*changes:\s*\{\},\s*msg:\s*\{[^}]*M1\/M2/gs)];
 assert.equal(affected.length,39);
 assert.match(block,/roxy:\s*\{ minM: 1/);
});
test('production resolver uses the tier-gated message in both mindscape paths',()=>{
 assert.equal((html.match(/msgs\.push\(getMindscapeTierMessage\(mShift, mVal, currentLang\)\);/g)||[]).length,2);
 assert.doesNotMatch(html,/msgs\.push\(mShift\.msg\[currentLang\]/);
});
