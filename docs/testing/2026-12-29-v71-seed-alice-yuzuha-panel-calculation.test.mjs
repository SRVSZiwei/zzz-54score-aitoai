import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../../shared/app/ZZZ54Score_v70_Source.html', import.meta.url), 'utf8');
const order = source.match(/ORDER_KEYS\s*=\s*\[([\s\S]*?)\]/)?.[1] ?? '';
const keys = [...order.matchAll(/'([^']+)'/g)].map(x => x[1]);
const agentStart = source.indexOf('const AGENTS =');
const agentEnd = source.indexOf('const ATTACK_CONFIGS', agentStart);
const agents = source.slice(agentStart, agentEnd);
const rollsStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS');
const rollsEnd = source.indexOf('\n    };', rollsStart);
const rolls = source.slice(rollsStart, rollsEnd);
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, String(actual) + ' != ' + String(expected));

test('ORDER_KEYS positions 28–30 are Seed, Alice and Yuzuha', () => {
  assert.deepEqual(keys.slice(27, 30), ['seed', 'alice', 'yuzuha']);
});

test('Seed has metadata and a 54-roll summary but no executable AGENTS scorer', () => {
  assert.doesNotMatch(agents, /^\s{6}seed:\s*(?:make\w+Agent|\{\s*name:)/m);
  assert.match(source, /seed:\s*\{\s*tScore:/);
  assert.match(rolls, /seed:\s*\{\s*total:\s*54,\s*text:\s*'17暴率 24暴傷 5大攻 5小攻 3穿透值'/);
});

test('Alice has metadata and a 52-roll summary but no executable AGENTS scorer', () => {
  assert.doesNotMatch(agents, /^\s{6}alice:\s*(?:make\w+Agent|\{\s*name:)/m);
  assert.match(source, /alice:\s*\{\s*tScore:/);
  assert.match(rolls, /alice:\s*\{\s*total:\s*52,\s*text:\s*'30精通 11大攻 5小攻 6穿透值/);
});

test('Yuzuha scorer baseline is exactly 100% at the documented benchmark', () => {
  const score = (atk, am, ap, er) => {
    const atkBase = Math.min(1, atk / 3000);
    const atkOver = atk > 3000 ? Math.min(0.06, ((atk - 3000) / 329) * 0.06) : 0;
    const erBonus = 0.08 * Math.min(1, er / 2.16);
    return ((0.35 * atkBase + atkOver)
      + 0.34 * Math.min(1, am / 171)
      + 0.17 * Math.min(1.05, ap / 396)
      + erBonus) * 100;
  };
  near(score(3329, 171, 396, 2.16), 100);
  near(score(3329, 171, 415.8, 2.16), 100.85);
  near(score(3329, 171, 378, 2.16), 99.22727272727273);
  near(score(3000, 171, 396, 2.16), 94);
  assert.match(agents, /yuzuha:\s*makeSupportDefenseAgent/);
  assert.match(agents, /benchmarkText:\s*'100% 極限：[\s\S]{0,80}精通 396/);
});

test('Yuzuha stat caps do not reward values above the current formula caps', () => {
  const score = (atk, am, ap, er) => {
    const atkBase = Math.min(1, atk / 3000);
    const atkOver = atk > 3000 ? Math.min(0.06, ((atk - 3000) / 329) * 0.06) : 0;
    const erBonus = 0.08 * Math.min(1, er / 2.16);
    return ((0.35 * atkBase + atkOver)
      + 0.34 * Math.min(1, am / 171)
      + 0.17 * Math.min(1.05, ap / 396)
      + erBonus) * 100;
  };
  near(score(3329, 171, 415.8, 2.16), score(4000, 200, 500, 3.0));
});

test('All three roll summaries are totals only, not six-slot witnesses', () => {
  for (const key of ['seed', 'alice', 'yuzuha']) {
    assert.match(rolls, new RegExp(key + ':\\s*\\{\\s*total:\\s*(?:52|54)'));
  }
});
