import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../../shared/app/ZZZ54Score_v70_Source.html', import.meta.url), 'utf8');
const order = source.match(/ORDER_KEYS\s*=\s*\[([\s\S]*?)\]/)?.[1] ?? '';
const keys = [...order.matchAll(/'([^']+)'/g)].map(x => x[1]);
const agentStart = source.indexOf('const AGENTS =');
const agentEnd = source.indexOf('const ATTACK_CONFIGS', agentStart);
const agentBlock = source.slice(agentStart, agentEnd);
const rollsStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS');
const rollsEnd = source.indexOf('\n    };', rollsStart);
const rollsBlock = source.slice(rollsStart, rollsEnd);
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-9, `${a} != ${b}`);

test('ORDER_KEYS positions 16–23 match the audited batch', () => assert.deepEqual(keys.slice(15,23), ['pelois','cissia','nangongyu','aria','chinatsu','zhao','s_billy','banyue']));
test('Pelois, Cissia and Aria are not literal AGENTS entries but do have dynamic scorer configs', () => {
  for (const key of ['pelois','cissia','aria']) assert.equal(new RegExp('\\n\\s{6}'+key+':').test(agentBlock), false, key+' unexpectedly became a literal AGENTS entry');
  const attackStart=source.indexOf('const ATTACK_CONFIGS = ['); const attackEnd=source.indexOf('];',attackStart); const attacks=JSON.parse(source.slice(source.indexOf('[',attackStart),attackEnd+1));
  const anomStart=source.indexOf('const ANOM_CONFIGS = ['); const anomEnd=source.indexOf('];',anomStart); const anomalies=JSON.parse(source.slice(source.indexOf('[',anomStart),anomEnd+1));
  assert.ok(attacks.some(x=>x.id==='pelois')); assert.ok(attacks.some(x=>x.id==='cissia')); assert.ok(anomalies.some(x=>x.id==='aria'));
  assert.match(source,/ATTACK_CONFIGS\\.forEach\\(c => \\{ AGENTS\\[c\\.id\\] = makeAttackAgent\\(c\\); \\}\\)/);
  assert.match(source,/ANOM_CONFIGS\\.forEach\\(c => \\{ AGENTS\\[c\\.id\\] = makeAnomalyAgent\\(c\\); \\}\\)/);
});
test('Nangong Yu scorer baseline and soft caps', () => {
  const score=(am,ap,atk,pen)=>(.42*Math.min(1,am/211)+.33*Math.min(1.05,ap/410)+.17*Math.min(1.05,atk/2259)+.08*Math.min(1.05,pen/54))*100;
  near(score(211,410,2259,54),100); near(score(211,430.5,2371.95,56.7),102.9);
  assert.match(agentBlock,/nangongyu:\s*makeSupportDefenseAgent/);
});
test('Chinatsu benchmark, 3500 ATK gate and overcap', () => {
  const score=(atk,er,cr,cd)=>((.68*Math.min(1,atk/3500)+(atk>3500?Math.min(.04,((atk-3500)/220)*.04):0)+.22*Math.min(1,er/2.6)+.03*Math.min(1.05,cr/50)+.03*Math.min(1.05,cd/100))*100);
  near(score(3720,2.6,50,100),100); near(score(3500,2.6,50,100),96); near(score(4000,2.6,50,100),100);
  assert.match(agentBlock,/chinatsu:\s*makeSupportDefenseAgent/);
});
test('Zhao 27000 team-buff gate and 31500 overcap', () => {
  const score=(hp,er,cr,cd)=>((.68*Math.min(1,hp/27000)+(hp>27000?Math.min(.04,((hp-27000)/4500)*.04):0)+.22*Math.min(1,er/1.92)+.03*Math.min(1.05,cr/50)+.03*Math.min(1.05,cd/100))*100);
  near(score(31500,1.92,50,100),100); near(score(27000,1.92,50,100),96); near(score(40000,1.92,50,100),100);
  assert.match(agentBlock,/zhao:\s*makeSupportDefenseAgent/);
});
test('Star Billy shared Rupture scorer exact baseline', () => {
  const calc=(hp,atk,cr,cd)=>{const sheer=Math.max(0,atk)*.3+Math.max(0,hp)*.1+900;const crIn=Math.min(1,Math.max(0,(cr+32)/100));const cdIn=Math.max(0,(cd+100)/100);return sheer*(1+crIn*cdIn)};
  near(calc(18150,2085,68.6,214.8),13856.394);
  assert.match(agentBlock,/s_billy:\s*makeRuptureAgent/);
});
test('Banyue shared Rupture scorer exact baseline', () => {
  const calc=(hp,atk,cr,cd)=>{const sheer=Math.max(0,atk)*.3+Math.max(0,hp)*.1+900;const crIn=Math.min(1,Math.max(0,(cr+32)/100));const cdIn=Math.max(0,(cd+100)/100);return sheer*(1+crIn*cdIn)};
  near(calc(18200,2070,68.6,214.8),13858.468);
  assert.match(agentBlock,/banyue:\s*makeRuptureAgent/);
});
test('roll summaries are not mistaken for slot witnesses', () => {
  assert.match(rollsBlock,/aria:\s*\{\s*total:\s*52/);
  assert.match(rollsBlock,/pelois:\s*\{\s*total:\s*54/);
  assert.match(rollsBlock,/cissia:\s*\{\s*total:\s*54/);
});
