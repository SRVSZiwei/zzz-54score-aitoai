import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');
const start = source.indexOf("      robin: makeSupportDefenseAgent({");
const end = source.indexOf("\n      }),", start);
assert.ok(start >= 0 && end > start, 'Robin support-defense config must exist');
const block = source.slice(start, end);

function score({ hp, er, cr, cd }) {
  const hpBase = Math.min(1.0, hp / 26000);
  const hpOver = Math.max(0, Math.min(1.0, (hp - 26000) / 3860));
  const erScore = Math.min(1.0, (er || 0) / 1.92);
  const crScore = Math.min(1.05, (cr || 0) / 52.6);
  const cdScore = Math.min(1.05, (cd || 0) / 115);
  return (0.72 * hpBase + 0.18 * erScore + 0.04 * hpOver + 0.03 * crScore + 0.03 * cdScore) * 100;
}
const base = { hp: 29860, er: 1.92, cr: 52.6, cd: 115 };

test('Robin identity, build, four fields and benchmark match product source', () => {
  assert.match(block, /name: '知更鳥', tag: '以太・防護', role: '防護'/);
  assert.match(block, /label: '0\+1（雪兔4\+雲巋2）'/);
  assert.match(block, /discs: \['雪兔夢遊仙境', '雲巋如我'\]/);
  assert.match(block, /生命 29,860（26,000 滿拐）｜回能 1\.92｜暴率 52\.6%｜暴傷 115\.0%/);
  for (const key of ['hp', 'er', 'cr', 'cd']) assert.match(block, new RegExp("key: '" + key + "'"));
});

test('Robin score formula retains exact weights, caps and HP over-cap range', () => {
  assert.match(block, /Math\.min\(1\.0, v\.hp \/ 26000\)/);
  assert.match(block, /Math\.max\(0, Math\.min\(1\.0, \(v\.hp - 26000\) \/ 3860\)\)/);
  assert.match(block, /Math\.min\(1\.0, \(v\.er \|\| 0\) \/ 1\.92\)/);
  assert.match(block, /Math\.min\(1\.05, \(v\.cr \|\| 0\) \/ 52\.6\)/);
  assert.match(block, /Math\.min\(1\.05, \(v\.cd \|\| 0\) \/ 115\)/);
  assert.match(block, /0\.72 \* hpBase \+ 0\.18 \* erScore \+ 0\.04 \* hpOver \+ 0\.03 \* crScore \+ 0\.03 \* cdScore/);
});

test('independent arithmetic reproduces Robin benchmark at exactly 100 percent', () => {
  assert.ok(Math.abs(score(base) - 100) < 1e-12);
});

test('HP full-support threshold is 26000 and overflow score reaches cap at 29860', () => {
  assert.ok(Math.abs(score({ ...base, hp: 26000 }) - 96) < 1e-12);
  assert.ok(Math.abs(score(base) - 100) < 1e-12);
  assert.equal(score({ ...base, hp: 30000 }), 100);
  assert.ok(Math.abs(score({ ...base, hp: 25999 }) - 95.99723076923077) < 1e-9);
  assert.ok(Math.abs(score({ ...base, hp: 26001 }) - 96.00103626943005) < 1e-9);
});

test('ER is capped at 1.92 but has no lower clamp', () => {
  assert.equal(score({ ...base, er: 1.92 }), 100);
  assert.equal(score({ ...base, er: 2.0 }), 100);
  assert.ok(Math.abs(score({ ...base, er: 1.91 }) - 99.90625) < 1e-9);
  assert.ok(Math.abs(score({ ...base, er: 0 }) - 82) < 1e-12);
  assert.ok(score({ ...base, er: -0.01 }) < score({ ...base, er: 0 }));
});

test('CR and CD score factors permit 5 percent overflow above benchmark', () => {
  assert.ok(Math.abs(score({ ...base, cr: 52.6 * 1.05 }) - 100.15) < 1e-10);
  assert.ok(Math.abs(score({ ...base, cd: 115 * 1.05 }) - 100.15) < 1e-10);
  assert.ok(Math.abs(score({ ...base, cr: 52.6 * 1.05, cd: 115 * 1.05 }) - 100.3) < 1e-10);
  assert.equal(score({ ...base, cr: 52.6 * 1.06 }), score({ ...base, cr: 52.6 * 1.05 }));
  assert.equal(score({ ...base, cd: 115 * 1.06 }), score({ ...base, cd: 115 * 1.05 }));
});

test('Robin 52-roll distribution sums arithmetically but is not itself a six-slot witness', () => {
  assert.equal(14 + 10 + 14 + 14, 52);
  assert.match(block, /14大生 10小生 14暴率 14暴傷/);
  assert.match(block, /1 號小生命與 4 號大生命互斥/);
});

const robinRollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
const robinRollEnd = source.indexOf('\n    };', robinRollStart);
assert.ok(robinRollStart >= 0 && robinRollEnd > robinRollStart);
const robinRollBlock = source.slice(robinRollStart, robinRollEnd);
const robinWitness = [
  [1, 0, 1, 6, 1],
  [1, 1, 3, 4, 0],
  [1, 1, 6, 1, 0],
  [0, 5, 2, 1, 1],
  [5, 2, 1, 1, 0],
  [6, 1, 1, 1, 0]
];

test('Robin source records the exact 52-word distribution and 1/4 main-stat exclusion', () => {
  assert.match(robinRollBlock, /robin: \{ total: 52, text: '14大生 10小生 14暴率 14暴傷（1\/4號互斥上限）' \}/);
  assert.equal([14, 10, 14, 14].reduce((a, b) => a + b, 0), 52);
});

test('Robin 52 scored rolls have a six-slot witness with two unscored fillers', () => {
  const totals = [0, 0, 0, 0, 0];
  assert.equal(robinWitness.length, 6);
  robinWitness.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 0) assert.equal(row[1], 0, 'slot 1 HP flat main excludes flat HP');
    if (index === 3) assert.equal(row[0], 0, 'slot 4 HP% main excludes HP%');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [14, 10, 14, 14, 2]);
  assert.equal(totals.reduce((a, b) => a + b, 0), 54);
});

test('Robin current notes independently check HP 26000 and ER 1.92, closing F-182', () => {
  assert.match(block, /if \(v\.hp < 26000\)/);
  assert.match(block, /if \(\(v\.er \|\| 0\) < 1\.92\)/);
  assert.match(block, /生命已達 26,000 滿拐門檻/);
  assert.match(block, /能量自動回復已達 1\.92 循環門檻/);
  assert.match(block, /v\.hp >= 26000 && \(v\.er \|\| 0\) >= 1\.92/);
});

test('Robin helper does not add a duplicate ER wrapper when ER is already a configured field', () => {
  assert.match(source, /const hasEr = \(cfg\.fields \|\| \[\]\)\.some\(f => f\.key === 'er'\)/);
  assert.match(source, /const wrappedScore = \(hasEr \|\| !hasErDisc\) \? cfg\.score/);
  assert.match(block, /key: 'er', label: '能量自動回復（6號回能 1\.92）'/);
});

test('Robin remains missing-data in the product six-slot validator because it is not an ATTACK_CONFIG', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  assert.ok(attackStart >= 0 && attackEnd > attackStart);
  const configs = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  assert.equal(configs.some(item => item.id === 'robin'), false);
  const solveStart = source.indexOf('    function solveRollSlotWitness(');
  const solveEnd = source.indexOf('\n    function validateRollBreakdown', solveStart);
  const validateStart = source.indexOf('    function validateRollBreakdown(');
  const validateEnd = source.indexOf('\n    function renderRollLegalityStatus', validateStart);
  assert.ok(solveStart >= 0 && solveEnd > solveStart && validateStart >= 0 && validateEnd > validateStart);
  const solve = new Function(source.slice(solveStart, solveEnd) + '; return solveRollSlotWitness;')();
  const validate = new Function(
    'ATTACK_CONFIGS',
    'AGENT_ROLL_BREAKDOWNS',
    'solveRollSlotWitness',
    source.slice(validateStart, validateEnd) + '; return validateRollBreakdown;'
  )(configs, {}, solve);
  assert.equal(validate('robin', 'm0').status, 'missing-data');
});
