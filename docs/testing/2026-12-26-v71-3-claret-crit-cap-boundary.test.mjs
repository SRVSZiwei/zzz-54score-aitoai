import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const agentsStart=html.indexOf('const AGENTS = {');
const claretStart=html.indexOf('claret: {',agentsStart);
const claretEnd=html.indexOf('\n      yidhari: {',claretStart);
assert.ok(agentsStart>=0&&claretStart>agentsStart&&claretEnd>claretStart,'Claret config boundaries exist');
const claret=html.slice(claretStart,claretEnd);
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
const methodStart=claret.indexOf('score(v) {');
assert.ok(methodStart>=0,'Claret score method exists');
const methodOpen=claret.indexOf('{',methodStart);
const methodEnd=matchingBrace(claret,methodOpen);
const method=claret.slice(methodStart,methodEnd+1);
const noteStub=(rate,bonus,cap,label)=>`CR:${rate}+${bonus}/${cap}`;
const buildScore=(lang='zh-TW')=>new Function('getCritThresholdStatusNote','currentLang',`return ({${method}}).score;`)(noteStub,lang);
const score=buildScore();
const panel=(cr)=>({def:2980,cr,cd:78.8,pen:27});

test('Claret in-combat crit bonus is +71 for Crimson Inscription, signature and Thorned Rose 4pc',()=>{
 assert.match(claret,/const crBase = s\.cr \+ 71;/);
 assert.match(claret,/getCritThresholdStatusNote\(v\.cr, 71, 200, '二次銳暴率'\)/);
});
test('128.9 displayed crit remains 199.9 and below the cap',()=>{
 const r=score(panel(128.9));
 assert.ok(r.pct<100);
 assert.equal(r.notes[0],'CR:128.9+71/200');
});
test('129.0 displayed crit reaches exactly 200 and scores 100%',()=>{
 const r=score(panel(129.0));
 assert.ok(Math.abs(r.pct-100)<1e-10);
 assert.equal(r.notes[0],'CR:129+71/200');
});
test('129.1 and 130.5 both remain capped and have equal scores',()=>{
 const a=score(panel(129.1)),b=score(panel(130.5));
 assert.ok(Math.abs(a.pct-100)<1e-10);
 assert.ok(Math.abs(b.pct-100)<1e-10);
 assert.ok(Math.abs(a.pct-b.pct)<1e-10);
});
test('benchmark 130.5 plus 71 matches 201.5 in combat',()=>{
 assert.match(claret,/暴率 130\.5%（進戰 201\.5%）/);
 assert.equal(130.5+71,201.5);
});
test('bar retains 130.5 theoretical panel maximum and flags values above 129 cap',()=>{
 const r=score(panel(130.5));
 const crBar=r.bars.find(b=>b.name.includes('暴擊率'));
 assert.equal(crBar.max,130.5);
 assert.equal(crBar.warnOver,129);
});
test('Sunbringer remains on its separate +72 model',()=>{
 const sunStart=html.indexOf('sunbringer: {',agentsStart),sunEnd=html.indexOf('\n      claret: {',sunStart);
 const sun=html.slice(sunStart,sunEnd);
 assert.match(sun,/const crBase = s\.cr \+ 72;/);
 assert.match(sun,/getCritThresholdStatusNote\(v\.cr, 72, 200, '二次銳暴率'\)/);
});
test('shared crit-cap note explains over-cap does not directly reduce score',()=>{
 const i=html.indexOf('function getCritThresholdStatusNote');
 const block=html.slice(i,html.indexOf('\n    }',i));
 assert.match(block,/超額不增加轉化收益，也不會直接扣分/);
});

test('Claret result discloses conditional +30/+25/+16 buff assumptions',()=>{
 const note=score(panel(129)).notes[1];
 assert.match(note,/猩紅銘刻／指定攻擊狀態/);
 assert.match(note,/\+30%/);
 assert.match(note,/\+25%/);
 assert.match(note,/\+16%/);
});
test('Claret conditional buff assumption is localized in English and Japanese',()=>{
 const en=buildScore('en')(panel(129)).notes[1];
 const ja=buildScore('ja')(panel(129)).notes[1];
 assert.match(en,/active Crimson Inscription/);
 assert.match(en,/team bonuses are excluded/);
 assert.match(ja,/猩紅銘刻／対象攻撃/);
 assert.match(ja,/味方追加バフは含みません/);
});

test('Simplified Chinese display converts the conditional +71 assumption note',()=>{
 const zh=buildScore('zh-CN')(panel(129)).notes[1];
 assert.match(zh,/本項 \\+71%/);
 assert.match(html,/if \(currentLang === 'zh-CN'\) return toZhCN\(str\);/);
 assert.ok(html.includes("diagEl.innerHTML = [...prevNote, ...res.notes].map(n => `<div>${localizeText(n)}</div>`).join('');"));
});
