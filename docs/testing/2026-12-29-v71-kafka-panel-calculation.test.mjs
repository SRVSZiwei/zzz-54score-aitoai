import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');
const agentsStart = source.indexOf('const AGENTS = {');
assert.ok(agentsStart >= 0, 'AGENTS registry must exist');
const start = source.indexOf("      kafka: {", agentsStart);
const end = source.indexOf("      velina: {", start);
assert.ok(start >= 0 && end > start, 'Kafka record must exist before Velina');
const block = source.slice(start, end);

function calcP({ atk, ap, er, pen }) {
  const atkIn = Math.max(0, atk) + 1000;
  const apIn = Math.max(100, ap);
  const erMult = 0.85 + 0.15 * Math.min(1, Math.max(0, ((er || 1.2) - 1.2) / (2.16 - 1.2)));
  const defMult = 794 / (Math.max(1, 953 - Math.max(0, pen)) + 794);
  return atkIn * apIn * erMult * defMult;
}

const baseline = { atk: 2999, ap: 518, er: 2.16, pen: 54 };
const expected = 971504.25753101;

test('Kafka identity, build, single M0 variant and four inputs match AGENTS', () => {
  assert.match(block, /name: '卡芙卡', tag: '電・異常', role: '異常'/);
  assert.match(block, /discs: \['自由藍調', '月光騎士頌'\]/);
  assert.match(block, /id: 'm0', label: '0\+1（自由4\+月光2）'/);
  for (const key of ['atk', 'ap', 'er', 'pen']) assert.match(block, new RegExp("key: '" + key + "'"));
  assert.match(block, /攻 2,999｜異常精通 518｜能量自動回復 2\.16｜穿透值 54/);
});

test('Kafka source formula retains all four score multipliers and constants', () => {
  assert.match(block, /Math\.max\(0, s\.atk\) \+ 1000/);
  assert.match(block, /Math\.max\(100, s\.ap\)/);
  assert.match(block, /0\.85 \+ 0\.15 \* Math\.min\(1, Math\.max\(0, \(\(s\.er \|\| 1\.2\) - 1\.2\) \/ \(2\.16 - 1\.2\)\)\)/);
  assert.match(block, /794 \/ \(Math\.max\(1, 953 - Math\.max\(0, s\.pen\)\) \+ 794\)/);
  assert.match(block, /const maxP = calcP\(\{ atk: 2999, ap: 518, er: 2\.16, pen: 54 \}\)/);
});

test('independent arithmetic reproduces Kafka benchmark and 100% normalization', () => {
  assert.ok(Math.abs(calcP(baseline) - expected) < 1e-7);
  assert.ok(Math.abs(calcP(baseline) / expected * 100 - 100) < 1e-10);
});

test('Kafka AP 518 and ATK 2999 are benchmark values, not score() upper clamps', () => {
  assert.ok(Math.abs(calcP({ ...baseline, ap: 517 }) / expected * 100 - 99.80694980694982) < 1e-9);
  assert.ok(Math.abs(calcP({ ...baseline, ap: 519 }) / expected * 100 - 100.1930501930502) < 1e-9);
  assert.ok(calcP({ ...baseline, ap: 519 }) > expected);
  assert.ok(Math.abs(calcP({ ...baseline, atk: 2998 }) / expected * 100 - 99.97499374843711) < 1e-9);
  assert.ok(Math.abs(calcP({ ...baseline, atk: 3000 }) / expected * 100 - 100.0250062515629) < 1e-9);
  assert.ok(calcP({ ...baseline, atk: 3000 }) > expected);
});

test('Kafka ER factor floors at 0.85, reaches 1.0 at 2.16 and is capped above it', () => {
  assert.ok(Math.abs(calcP({ ...baseline, er: 1.2 }) / expected * 100 - 85) < 1e-10);
  assert.ok(Math.abs(calcP({ ...baseline, er: 0 }) / expected * 100 - 85) < 1e-10);
  assert.ok(Math.abs(calcP({ ...baseline, er: 2.15 }) / expected * 100 - 99.84375) < 1e-9);
  assert.ok(Math.abs(calcP({ ...baseline, er: 2.17 }) / expected * 100 - 100) < 1e-10);
});

test('Kafka PEN 54 is not a score upper clamp; effective enemy DEF floors at 1', () => {
  assert.ok(Math.abs(calcP({ ...baseline, pen: 53 }) / expected * 100 - 99.94096812278632) < 1e-9);
  assert.ok(Math.abs(calcP({ ...baseline, pen: 55 }) / expected * 100 - 100.05910165484634) < 1e-9);
  assert.ok(calcP({ ...baseline, pen: 55 }) > expected);
  assert.ok(Math.abs(calcP({ ...baseline, pen: 952 }) / expected * 100 - 212.95597484276732) < 1e-8);
  assert.ok(Math.abs(calcP({ ...baseline, pen: 953 }) - calcP({ ...baseline, pen: 952 })) < 1e-9);
});

test('Kafka 52-word claim sums arithmetically but is not a six-slot legality proof', () => {
  assert.equal(30 + 11 + 5 + 6, 52);
  assert.match(block, /52 詞真實上限/);
  assert.match(block, /2 號小攻與 4 號精通互斥/);
});

const kafkaRollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
const kafkaRollEnd = source.indexOf('\n    };', kafkaRollStart);
assert.ok(kafkaRollStart >= 0 && kafkaRollEnd > kafkaRollStart);
const kafkaRollBlock = source.slice(kafkaRollStart, kafkaRollEnd);
const kafkaWitness = [
  [6, 1, 1, 1, 0],
  [6, 1, 0, 1, 1],
  [6, 1, 1, 1, 0],
  [0, 6, 1, 1, 1],
  [6, 1, 1, 1, 0],
  [6, 1, 1, 1, 0]
];

test('Kafka source records 52 scored rolls: 30 AP, 11 ATK%, 5 flat ATK, 6 PEN', () => {
  assert.match(kafkaRollBlock, /kafka: \{ total: 52, text: '30精通 11大攻 5小攻 6穿透值/);
  assert.equal([30, 11, 5, 6].reduce((a, b) => a + b, 0), 52);
});

test('Kafka 52 scored rolls fit a six-slot witness with two unscored CR filler rolls', () => {
  const totals = [0, 0, 0, 0, 0];
  assert.equal(kafkaWitness.length, 6);
  kafkaWitness.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 1) assert.equal(row[2], 0, 'slot 2 ATK flat main excludes flat ATK');
    if (index === 3) assert.equal(row[0], 0, 'slot 4 AP main excludes AP');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [30, 11, 5, 6, 2]);
  assert.equal(totals.reduce((a, b) => a + b, 0), 54);
});

test('Kafka notes now check AP and ER independently, closing historical F-187', () => {
  assert.match(block, /if \(v\.ap < 518\)/);
  assert.match(block, /if \(\(v\.er \|\| 0\) < 2\.16\)/);
  assert.match(block, /異常精通已達前瞻參考基準 518/);
  assert.match(block, /能量自動回復已達前瞻參考基準 2\.16/);
});

test('Kafka remains missing-data in the product six-slot validator because it is not an ATTACK_CONFIG', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  assert.ok(attackStart >= 0 && attackEnd > attackStart);
  const configs = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  assert.equal(configs.some(item => item.id === 'kafka'), false);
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
  assert.equal(validate('kafka', 'm0').status, 'missing-data');
});
