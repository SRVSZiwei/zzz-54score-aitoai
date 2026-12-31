import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');
const agentsStart = source.indexOf('const AGENTS = {');
assert.ok(agentsStart >= 0, 'AGENTS registry must exist');
const start = source.indexOf('      yixuan: {', agentsStart);
const end = source.indexOf('      shunguang: {', start);
assert.ok(start >= 0 && end > start, 'Yixuan record must exist before Shunguang');
const block = source.slice(start, end);

function calcP({ hp, atk, cr, cd }, crBonus) {
  const sheer = Math.max(0, atk) * 0.3 + Math.max(0, hp) * 0.1 + 900;
  const crIn = Math.min(1, Math.max(0, (cr + crBonus) / 100));
  const cdIn = Math.max(0, (cd + 100) / 100);
  return sheer * (1 + crIn * cdIn);
}

const variants = {
  m0: { input: { hp: 18250, atk: 2076, cr: 69.8, cd: 210.0 }, bonus: 32, expected: 13725.98 },
  m1: { input: { hp: 18250, atk: 2076, cr: 60.2, cd: 229.2 }, bonus: 42, expected: 14368.7576 }
};

test('Yixuan identity, disc sets and both variants are present in the ordered AGENTS registry', () => {
  assert.match(block, /name: '儀玄', tag: '玄墨・命破', role: '命破'/);
  assert.match(block, /discs: \['雲巋如我', '折枝劍歌'\]/);
  assert.match(block, /id: 'm0', label: '雲巋4\+折枝2（M0 基準）'/);
  assert.match(block, /id: 'm1', label: '雲巋4\+折枝2（M1\+ 轉暴傷）'/);
});

test('Yixuan M0 and M1 expose the four fields and exact benchmark inputs', () => {
  for (const key of ['hp', 'atk', 'cr', 'cd']) {
    assert.match(block, new RegExp("key: '" + key + "'"));
  }
  assert.match(block, /生命 18,250｜攻擊 2,076｜暴率 69\.8%｜暴傷 210\.0%/);
  assert.match(block, /生命 18,250｜攻擊 2,076｜暴率 60\.2%｜暴傷 229\.2%/);
  assert.match(block, /54 詞極限：21暴率 20暴傷 5大生 5小生 3大攻/);
  assert.match(block, /54 詞極限：17暴率 24暴傷 5大生 5小生 3大攻/);
});

test('Yixuan source formula retains sheer, CR cap and CD multiplier for both mindscape variants', () => {
  assert.equal((block.match(/Math\.max\(0, s\.atk\) \* 0\.3 \+ Math\.max\(0, s\.hp\) \* 0\.1 \+ 900/g) || []).length, 2);
  assert.match(block, /s\.cr \+ 32/);
  assert.match(block, /s\.cr \+ 42/);
  assert.equal((block.match(/Math\.min\(1, Math\.max\(0,/g) || []).length >= 2, true);
  assert.equal((block.match(/Math\.max\(0, \(s\.cd \+ 100\) \/ 100\)/g) || []).length, 2);
});

test('independent arithmetic reproduces the M0 and M1 baselines', () => {
  for (const [id, v] of Object.entries(variants)) {
    assert.ok(Math.abs(calcP(v.input, v.bonus) - v.expected) < 1e-9, id + ' baseline mismatch');
    assert.ok(Math.abs(calcP(v.input, v.bonus) / v.expected * 100 - 100) < 1e-10, id + ' must normalize to 100%');
  }
});

test('M0 and M1 critical-rate thresholds and over-cap behavior are correct to the source formula', () => {
  assert.ok(calcP({ ...variants.m0.input, cr: 67.9 }, 32) < variants.m0.expected);
  assert.ok(Math.abs(calcP({ ...variants.m0.input, cr: 68.0 }, 32) - variants.m0.expected) < 1e-9);
  assert.ok(Math.abs(calcP({ ...variants.m0.input, cr: 69.8 }, 32) - variants.m0.expected) < 1e-9);
  assert.ok(calcP({ ...variants.m1.input, cr: 57.9 }, 42) < variants.m1.expected);
  assert.ok(Math.abs(calcP({ ...variants.m1.input, cr: 58.0 }, 42) - variants.m1.expected) < 1e-9);
  assert.ok(Math.abs(calcP({ ...variants.m1.input, cr: 60.2 }, 42) - variants.m1.expected) < 1e-9);
});

test('one-step sensitivities match the independent calculations', () => {
  assert.ok(Math.abs(calcP({ ...variants.m0.input, hp: 18240 }, 32) / variants.m0.expected * 100 - 99.97012963737379) < 1e-9);
  assert.ok(Math.abs(calcP({ ...variants.m0.input, atk: 2075 }, 32) / variants.m0.expected * 100 - 99.99103889121213) < 1e-9);
  assert.ok(Math.abs(calcP({ ...variants.m0.input, cd: 209.9 }, 32) / variants.m0.expected * 100 - 99.97560975609757) < 1e-9);
  assert.ok(Math.abs(calcP({ ...variants.m1.input, cd: 229.1 }, 42) / variants.m1.expected * 100 - 99.9767008387698) < 1e-9);
});

test('the formula is a code-model calculation, not proof of a legal 54-word equipment witness', () => {
  assert.match(block, /54 詞極限/);
  assert.match(block, /非官方推薦/);
});

const breakdownStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
const breakdownEnd = source.indexOf('\n    };', breakdownStart);
assert.ok(breakdownStart >= 0 && breakdownEnd > breakdownStart);
const breakdownBlock = source.slice(breakdownStart, breakdownEnd);

const yixuanWitnesses = {
  m0: {
    target: [21, 20, 5, 5, 3],
    rows: [
      [1, 6, 1, 0, 1],
      [1, 6, 1, 1, 0],
      [1, 6, 1, 1, 0],
      [6, 0, 1, 1, 1],
      [6, 1, 1, 1, 0],
      [6, 1, 0, 1, 1]
    ]
  },
  m1: {
    target: [17, 24, 5, 5, 3],
    rows: [
      [1, 6, 1, 0, 1],
      [1, 6, 1, 1, 0],
      [1, 6, 1, 1, 0],
      [6, 0, 1, 1, 1],
      [2, 5, 1, 1, 0],
      [6, 1, 0, 1, 1]
    ]
  }
};

function validateConditionalYixuanWitness(rows, target) {
  const totals = [0, 0, 0, 0, 0];
  assert.equal(rows.length, 6);
  rows.forEach((row, index) => {
    assert.equal(row.length, 5);
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 0) assert.equal(row[3], 0, 'slot 1 HP main excludes flat HP');
    if (index === 3) assert.equal(row[1], 0, 'slot 4 CD main excludes CD');
    if (index === 5) assert.equal(row[2], 0, 'slot 6 HP% main excludes HP%');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, target);
}

test('Yixuan M0 and M1 roll breakdowns each total 54 and match the declared vectors', () => {
  assert.match(breakdownBlock, /yixuan: \{ total: 54, text: '5大生 5小生 3大攻 21暴率 20暴傷' \}/);
  assert.match(breakdownBlock, /yixuan_m1: \{ total: 54, text: '5大生 5小生 3大攻 17暴率 24暴傷' \}/);
  assert.equal(yixuanWitnesses.m0.target.reduce((a, b) => a + b, 0), 54);
  assert.equal(yixuanWitnesses.m1.target.reduce((a, b) => a + b, 0), 54);
});

test('Yixuan M0 and M1 have conditional six-slot witnesses under the declared main-stat template', () => {
  validateConditionalYixuanWitness(yixuanWitnesses.m0.rows, yixuanWitnesses.m0.target);
  validateConditionalYixuanWitness(yixuanWitnesses.m1.rows, yixuanWitnesses.m1.target);
});

test('Yixuan M1 roll conversion is minus 4 CR rolls and plus 4 CD rolls', () => {
  assert.match(source, /yixuan: \{ minM: 1, changes: \{ cr: -9\.6, cd: \+19\.2 \}/);
  assert.equal(yixuanWitnesses.m0.target[0] - yixuanWitnesses.m1.target[0], 4);
  assert.equal(yixuanWitnesses.m1.target[1] - yixuanWitnesses.m0.target[1], 4);
});

test('Yixuan remains missing-data in the product six-slot validator because it is not an ATTACK_CONFIG', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  assert.ok(attackStart >= 0 && attackEnd > attackStart);
  const configs = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  assert.equal(configs.some(item => item.id === 'yixuan'), false);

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
  assert.equal(validate('yixuan', 'm0').status, 'missing-data');
});
