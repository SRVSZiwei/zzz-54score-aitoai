import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../../shared/app/ZZZ54Score_v70_Source.html', import.meta.url), 'utf8');
const order = source.match(/ORDER_KEYS\s*=\s*\[([\s\S]*?)\]/)?.[1] ?? '';
const keys = [...order.matchAll(/'([^']+)'/g)].map(x => x[1]);
const agentStart = source.indexOf('const AGENTS =');
const agentEnd = source.indexOf('const ATTACK_CONFIGS', agentStart);
const agentBlock = source.slice(agentStart, agentEnd);
const fieldStart = source.indexOf('const AGENT_FIELD_REASONS');
const fieldEnd = source.indexOf('const ', fieldStart + 10);
const fieldBlock = source.slice(fieldStart, fieldEnd);
const rollsStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS');
const rollsEnd = source.indexOf('\n    };', rollsStart);
const rollsBlock = source.slice(rollsStart, rollsEnd);
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

test('ORDER_KEYS positions 24–27 are Dialyn, Yidhari, Lucia and Orphie', () => {
  assert.deepEqual(keys.slice(23,27), ['dialyn','yidhari','lucia','orphie']);
});

test('Dialyn scorer baseline and simultaneous 105% soft caps', () => {
  const score=(cr,atk,cd,er)=>(.50*Math.min(1,cr/100)+.15*Math.min(1.05,atk/2422)+.15*Math.min(1.05,cd/135)+.20*Math.min(1.05,er/1.92))*100;
  near(score(100,2422,135,1.92),100);
  near(score(100,2543.1,141.75,2.016),102.5);
  near(score(99,2422,135,1.92),99.5);
  assert.match(agentBlock,/dialyn:\s*makeSupportDefenseAgent/);
});

test('Dialyn conflicting roll breakdown is preserved, not silently reconciled', () => {
  assert.match(agentBlock,/54 詞極限：[\s\S]{0,120}22暴率 16暴傷 9大攻 4小攻 3穿透值/);
  assert.match(rollsBlock,/dialyn:\s*\{\s*total:\s*54,\s*text:\s*'22暴率 16暴傷 10大攻 3小攻 3穿透值'/);
  assert.match(fieldBlock,/dialyn:\s*\{[\s\S]{0,180}10 大攻\+3 小攻/);
});

test('Yidhari shared Rupture formula baseline, CR cap and sensitivity', () => {
  const calc=(hp,atk,cr,cd)=>{
    const sheer=Math.max(0,atk)*.3+Math.max(0,hp)*.1+900;
    const crEff=Math.min(1,Math.max(0,(cr+32)/100));
    const cdEff=Math.max(0,(cd+100)/100);
    return sheer*(1+crEff*cdEff);
  };
  near(calc(18350,2060,68.6,214.8),13908.244);
  near(calc(18350,2060,68,214.8),13908.244);
  near(calc(18350,2060,68.6,215.8),13908.244+33.53);
  assert.match(agentBlock,/yidhari:\s*makeRuptureAgent/);
});

test('Lucia score baseline, team-buff gate, HP cap and overcap ceiling', () => {
  const score=(hp,er,cr,cd)=>{
    const hpBase=Math.min(1,hp/24000);
    const hpOver=hp>24000?Math.min(.04,((hp-24000)/4500)*.04):0;
    return ((.68*hpBase+hpOver)+.22*Math.min(1,er/2.16)+.03*Math.min(1.05,cr/50)+.03*Math.min(1.05,cd/100))*100;
  };
  near(score(28500,2.16,50,100),100);
  near(score(24000,2.16,50,100),96);
  near(score(30000,2.16,50,100),100);
  near(score(28500,2.16,52.5,105),100.3);
  assert.match(agentBlock,/lucia:\s*makeSupportDefenseAgent/);
});

test('Orphie has metadata and roll summary but no executable scorer entry', () => {
  assert.doesNotMatch(agentBlock,/\n\s{6}orphie:\s*(?:make\w+Agent|\{\s*name:)/);
  assert.match(fieldBlock,/orphie:\s*\{/);
  assert.match(rollsBlock,/orphie:\s*\{\s*total:\s*54/);
});

test('All four roll summaries total 54; totals are not slot witnesses', () => {
  for (const key of ['dialyn','yidhari','lucia','orphie']) {
    assert.match(rollsBlock,new RegExp(key+':\\s*\\{\\s*total:\\s*54'));
  }
});
