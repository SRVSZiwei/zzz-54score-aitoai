import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const agentsStart=html.indexOf('const AGENTS = {');
const sunStart=html.indexOf('sunbringer: {',agentsStart);
const sunEnd=html.indexOf('\n      claret: {',sunStart);
assert.ok(agentsStart>=0&&sunStart>agentsStart&&sunEnd>sunStart,'Sunbringer and Claret config boundaries exist');
const sun=html.slice(sunStart,sunEnd);
function matchingBrace(source,open){
 let depth=0,quote=null,escaped=false;
 for(let i=open;i<source.length;i++){
  const c=source[i];
  if(quote){if(escaped){escaped=false;continue;}if(c==='\\\\'){escaped=true;continue;}if(c===quote)quote=null;continue;}
  if(c==="'"||c==='"'||c==='`'){quote=c;continue;}
  if(c==='{')depth++;
  else if(c==='}'&&--depth===0)return i;
 }
 throw new Error('Unclosed method body');
}
const methodStart=sun.indexOf('score(v) {');
assert.ok(methodStart>=0,'Sunbringer score method exists');
const methodOpen=sun.indexOf('{',methodStart);
const methodEnd=matchingBrace(sun,methodOpen);
const method=sun.slice(methodStart,methodEnd+1);
const noteStub=(rate,bonus,cap,label)=>`CR:${rate}+${bonus}/${cap}`;
const buildScore=(lang='zh-TW')=>new Function('getCritThresholdStatusNote','currentLang',`return ({${method}}).score;`)(noteStub,lang);
const score=buildScore();
const panel=(cr)=>({def:3023,cr,cd:78.8,pen:27});

test('Sunbringer in-combat crit bonus is +72 for 0+1 Monument 4pc and signature',()=>{
 assert.match(sun,/const crBase = s\.cr \+ 72;/);
 assert.match(sun,/getCritThresholdStatusNote\(v\.cr, 72, 200, '二次銳暴率'\)/);
});
test('127.9 displayed crit is 199.9 in combat and remains below the cap',()=>{
 const r=score(panel(127.9));
 assert.ok(r.pct<100);
 assert.equal(r.notes[0],'CR:127.9+72/200');
});
test('128.0 displayed crit reaches exactly 200 and scores 100%',()=>{
 const r=score(panel(128.0));
 assert.ok(Math.abs(r.pct-100)<1e-10);
 assert.equal(r.notes[0],'CR:128+72/200');
});
test('128.1 and 129.3 both remain capped and have equal scores',()=>{
 const a=score(panel(128.1)),b=score(panel(129.3));
 assert.ok(Math.abs(a.pct-100)<1e-10);
 assert.ok(Math.abs(b.pct-100)<1e-10);
 assert.ok(Math.abs(a.pct-b.pct)<1e-10);
 assert.equal(a.notes[0],'CR:128.1+72/200');
 assert.equal(b.notes[0],'CR:129.3+72/200');
});
test('benchmark 129.3 plus 72 matches the displayed 201.3 in-combat reference',()=>{
 assert.match(sun,/暴率 129\.3%（進戰 201\.3%）/);
 assert.equal(129.3+72,201.3);
});
test('bar retains the 129.3 theoretical panel maximum and flags values above the 128 cap',()=>{
 const r=score(panel(129.3));
 const crBar=r.bars.find(b=>b.name.includes('暴擊率'));
 assert.equal(crBar.max,129.3);
 assert.equal(crBar.warnOver,128);
});
test('Claret uses its own +71 model, separate from Sunbringer +72',()=>{
 const claret=html.slice(sunEnd,html.indexOf('\n      yidhari: {',sunEnd));
 assert.match(claret,/const crBase = s\.cr \+ 71;/);
 assert.match(claret,/getCritThresholdStatusNote\(v\.cr, 71, 200, '二次銳暴率'\)/);
});
test('shared crit-cap note explains over-cap does not directly reduce score',()=>{
 const i=html.indexOf('function getCritThresholdStatusNote');
 const block=html.slice(i,html.indexOf('\n    }',i));
 assert.match(block,/超額不增加轉化收益，也不會直接扣分/);
});

test('Sunbringer result discloses the conditional +40/+20/+12 buff assumptions',()=>{
 const note=score(panel(128)).notes[1];
 assert.match(note,/核心技能滿級/);
 assert.match(note,/\+40%/);
 assert.match(note,/\+20%/);
 assert.match(note,/\+12%/);
});
test('Sunbringer conditional buff assumption is localized in English and Japanese',()=>{
 const en=buildScore('en')(panel(128)).notes[1];
 const ja=buildScore('ja')(panel(128)).notes[1];
 assert.match(en,/max Core Skill/);
 assert.match(en,/team\/mode bonuses are excluded/);
 assert.match(ja,/コアスキル最大/);
 assert.match(ja,/味方／モード追加バフは含みません/);
});

test('Simplified Chinese display converts the conditional +72 assumption note',()=>{
 const zh=buildScore('zh-CN')(panel(128)).notes[1];
 assert.match(zh,/本項 \\+72%/);
 assert.match(html,/if \(currentLang === 'zh-CN'\) return toZhCN\(str\);/);
 assert.ok(html.includes("diagEl.innerHTML = [...prevNote, ...res.notes].map(n => `<div>${localizeText(n)}</div>`).join('');"));
});
