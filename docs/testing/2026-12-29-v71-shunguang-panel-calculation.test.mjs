import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');
const agentsStart = source.indexOf('const AGENTS = {');
assert.ok(agentsStart >= 0, 'AGENTS registry must exist');
const start = source.indexOf('      shunguang: {', agentsStart);
const end = source.indexOf('      remiel: {', start);
assert.ok(start >= 0 && end > start, 'Shunguang variant block must exist before Remiel');
const block = source.slice(start, end);

function calcP({ atk, cr, cd, pen }) {
  const atkIn = Math.max(0, atk) + 1000;
  const crIn = Math.min(1, Math.max(0, (cr + 50) / 100));
  const cdIn = Math.max(0, (cd + 80) / 100);
  const defEff = Math.max(1, 953 * 0.76 - Math.max(0, pen));
  return atkIn * (1 + crIn * cdIn) * (794 / (defEff + 794));
}

const baseline = { atk: 3053, cr: 50.6, cd: 272.4, pen: 27 };
const maxP = calcP(baseline);
const pct = (v) => Math.max(0, calcP(v) / maxP * 100);

test('Shunguang is an S-rank Honed Edge Attack agent in current product record', () => {
  assert.match(block, /name: '葉瞬光', tag: '凜刃・強攻', role: '強攻', accent: 'rose', isVH: true/);
  assert.match(block, /discs: \['滄浪', '折枝劍歌'\]/);
});

test('Shunguang M0 variant exposes four fields matching the score inputs and benchmark', () => {
  assert.match(block, /id: 'm0', label: '0\+1（滄浪4\+折枝2｜5號穿透）'/);
  assert.match(block, /benchmarkText: '100% 極限（5號穿透）：攻 3,053｜暴率 50\.6%（進戰 100\.6%）｜暴傷 272\.4%｜穿透值 27'/);
  assert.match(block, /key: 'atk'.*?maxVal: 3053/s);
  assert.match(block, /key: 'cr'.*?maxVal: 50\.6/s);
  assert.match(block, /key: 'cd'.*?maxVal: 272\.4/s);
  assert.match(block, /key: 'pen'.*?maxVal: 27/s);
  assert.equal((block.match(/\{ key: '(?:atk|cr|cd|pen)'/g) || []).length, 4);
});

test('Shunguang production score source retains its four exact formula terms', () => {
  assert.match(block, /Math\.max\(0, s\.atk\) \+ 1000/);
  assert.match(block, /Math\.min\(1, Math\.max\(0, \(s\.cr \+ 50\) \/ 100\)\)/);
  assert.match(block, /Math\.max\(0, \(s\.cd \+ 80\) \/ 100\)/);
  assert.match(block, /Math\.max\(1, 953 \* 0\.76 - Math\.max\(0, s\.pen\)\)/);
  assert.match(block, /794 \/ \(defEff \+ 794\)/);
});

test('independent baseline arithmetic reproduces the source benchmark at 100 percent', () => {
  assert.ok(Math.abs(maxP - 9762.487908374012) < 1e-9);
  assert.ok(Math.abs(pct(baseline) - 100) < 1e-10);
});

test('critical-rate conversion cap begins at 50 percent out-of-combat CR', () => {
  assert.ok(pct({ ...baseline, cr: 49.9 }) < 100);
  assert.ok(Math.abs(pct({ ...baseline, cr: 50 }) - 100) < 1e-10);
  assert.ok(Math.abs(pct({ ...baseline, cr: 70 }) - 100) < 1e-10);
});

test('one-step sensitivities and defense floor behave as coded', () => {
  assert.ok(Math.abs(pct({ ...baseline, atk: 3052 }) - 99.97532691833212) < 1e-9);
  assert.ok(Math.abs(pct({ ...baseline, cd: 272.3 }) - 99.97789566755085) < 1e-9);
  assert.ok(Math.abs(pct({ ...baseline, pen: 26 }) - 99.9329884472083) < 1e-9);
  assert.ok(Math.abs(pct({ ...baseline, pen: 0 }) - 98.22167189187766) < 1e-9);
  assert.ok(Math.abs(pct({ ...baseline, pen: 100 }) - 105.1470795611586) < 1e-9);
  assert.ok(Math.abs(pct({ ...baseline, pen: 1000 }) - 187.5823899371069) < 1e-9);
});

test('negative inputs are floored and raw score is not capped by this variant formula', () => {
  assert.ok(Math.abs(pct({ atk: 0, cr: 0, cd: 0, pen: 0 }) - 7.499566456685256) < 1e-9);
  assert.ok(pct({ ...baseline, pen: 1000 }) > 105);
});

const solveStart = source.indexOf('    function solveRollSlotWitness(');
const solveEnd = source.indexOf('\n    function validateRollBreakdown', solveStart);
assert.ok(solveStart >= 0 && solveEnd > solveStart, 'production six-slot solver must exist');
const solveRollSlotWitness = new Function(source.slice(solveStart, solveEnd) + '; return solveRollSlotWitness;')();

test('Shunguang roll breakdown is exactly 54 rolls: 13 CR, 23 CD, 10 ATK%, 5 flat ATK, 3 PEN', () => {
  const start = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const end = source.indexOf('\n    };', start);
  assert.ok(start >= 0 && end > start);
  const block = source.slice(start, end);
  assert.match(block, /shunguang: \{ total: 54, text: '10大攻 5小攻 13暴率 23暴傷 3穿透值' \}/);
  assert.deepEqual([13, 23, 10, 5, 3].reduce((a, b) => a + b, 0), 54);
});

test('Shunguang target has a valid witness under the production shared six-slot template', () => {
  const target = [13, 23, 10, 5, 3];
  const witness = solveRollSlotWitness(target);
  assert.ok(witness, 'solver should find a witness for Shunguang');
  assert.equal(witness.length, 6);
  const sums = [0, 0, 0, 0, 0];
  for (const row of witness) {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    row.forEach((value, index) => { sums[index] += value; });
  }
  assert.deepEqual(sums, target);
});

test('Shunguang is still rejected by the product validator because ATTACK_CONFIGS omits the role', () => {
  const start = source.indexOf('const ATTACK_CONFIGS = [');
  const end = source.indexOf('];', start);
  assert.ok(start >= 0 && end > start);
  const configs = JSON.parse(source.slice(source.indexOf('[', start), end + 1));
  assert.equal(configs.some(item => item.id === 'shunguang'), false);

  const validateStart = source.indexOf('    function validateRollBreakdown(');
  const validateEnd = source.indexOf('\n    function renderRollLegalityStatus', validateStart);
  assert.ok(validateStart >= 0 && validateEnd > validateStart);
  const validate = new Function(
    'ATTACK_CONFIGS',
    'AGENT_ROLL_BREAKDOWNS',
    'solveRollSlotWitness',
    source.slice(validateStart, validateEnd) + '; return validateRollBreakdown;'
  )(configs, {}, solveRollSlotWitness);
  assert.equal(validate('shunguang', 'm0').status, 'missing-data');
});
