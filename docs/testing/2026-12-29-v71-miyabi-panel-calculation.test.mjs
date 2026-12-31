import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');
const agentsStart = source.indexOf('const AGENTS = {');
assert.ok(agentsStart >= 0, 'AGENTS registry must exist');
const start = source.indexOf('      miyabi: {', agentsStart);
const end = source.indexOf('      yixuan: {', start);
assert.ok(start >= 0 && end > start, 'Miyabi record must exist before Yixuan');
const block = source.slice(start, end);

function calcP({ atk, cr, cd, ap }, crBonus) {
  const atkIn = Math.max(0, atk) + 1000;
  const crIn = Math.min(1, Math.max(0, (cr + crBonus) / 100));
  const cdIn = Math.max(0, (cd + 80) / 100);
  const direct = atkIn * (1 + crIn * cdIn);
  const anomFactor = 1 + 0.16 * (Math.max(0, ap) / 292 - 1);
  const frostBonus = Math.min(1, Math.max(0, (cr + crBonus) / 80));
  return direct * anomFactor * (0.85 + 0.15 * frostBonus);
}

const variants = {
  m0: { input: { atk: 2951, cr: 89.8, cd: 210.0, ap: 292 }, bonus: 12, expected: 15408.9 },
  m2: { input: { atk: 3048, cr: 74.6, cd: 214.8, ap: 292 }, bonus: 27, expected: 15981.504 }
};

test('Miyabi identity, disc sets and M0/M2 variants are present in AGENTS', () => {
  assert.match(block, /name: '星見雅', tag: '烈霜・異常', role: '異常'/);
  assert.match(block, /discs: \['折枝劍歌', '啄木鳥電音'\]/);
  assert.match(block, /id: 'm0', label: '折枝4\+啄木鳥2（M0-M1 推薦）'/);
  assert.match(block, /id: 'm2', label: '折枝4\+河豚2（M2\+ 推薦）'/);
});

test('Miyabi variants expose four score inputs and claimed 54-word distributions', () => {
  for (const key of ['atk', 'cr', 'cd', 'ap']) assert.match(block, new RegExp("key: '" + key + "'"));
  assert.match(block, /54 詞極限：16暴率 20暴傷 10大攻 6精通 2小攻/);
  assert.match(block, /54 詞極限：13暴率 21暴傷 12大攻 6精通 2小攻/);
  assert.match(block, /攻 2,951｜暴率 89\.8%（進戰 101\.8%）｜暴傷 210\.0%｜精通 292/);
  assert.match(block, /攻 3,048｜暴率 74\.6%（進戰 101\.6%）｜暴傷 214\.8%｜精通 292/);
});

test('Miyabi source retains attack, CR, CD, anomaly and frost conversion terms for both variants', () => {
  assert.equal((block.match(/Math\.max\(0, s\.atk\) \+ 1000/g) || []).length, 2);
  assert.match(block, /s\.cr \+ 12/);
  assert.match(block, /s\.cr \+ 27/);
  assert.equal((block.match(/Math\.max\(0, \(s\.cd \+ 80\) \/ 100\)/g) || []).length, 2);
  assert.equal((block.match(/0\.16 \* \(Math\.max\(0, s\.ap\) \/ 292 - 1\)/g) || []).length, 2);
  assert.match(block, /\(s\.cr \+ 12\) \/ 80/);
  assert.match(block, /\(s\.cr \+ 27\) \/ 80/);
});

test('independent arithmetic reproduces M0 and M2 baseline values', () => {
  for (const [id, v] of Object.entries(variants)) {
    assert.ok(Math.abs(calcP(v.input, v.bonus) - v.expected) < 1e-9, id + ' baseline mismatch');
    assert.ok(Math.abs(calcP(v.input, v.bonus) / v.expected * 100 - 100) < 1e-10, id + ' baseline must normalize to 100%');
  }
});

test('Miyabi CR full-crit and frost-conversion thresholds match the source model', () => {
  assert.ok(calcP({ ...variants.m0.input, cr: 87.9 }, 12) < variants.m0.expected);
  assert.ok(Math.abs(calcP({ ...variants.m0.input, cr: 88.0 }, 12) - variants.m0.expected) < 1e-9);
  assert.ok(calcP({ ...variants.m2.input, cr: 72.9 }, 27) < variants.m2.expected);
  assert.ok(Math.abs(calcP({ ...variants.m2.input, cr: 73.0 }, 27) - variants.m2.expected) < 1e-9);
  assert.ok(Math.abs(calcP({ ...variants.m0.input, cr: 68.0 }, 12) / variants.m0.expected * 100 - 85.12820512820512) < 1e-9);
  assert.ok(Math.abs(calcP({ ...variants.m2.input, cr: 53.0 }, 27) / variants.m2.expected * 100 - 85.06585612968593) < 1e-9);
});

test('Miyabi AP factor is floored at zero but is not capped at the benchmark 292', () => {
  assert.ok(Math.abs(calcP({ ...variants.m0.input, ap: 291 }, 12) / variants.m0.expected * 100 - 99.94520547945204) < 1e-9);
  assert.ok(Math.abs(calcP({ ...variants.m0.input, ap: 0 }, 12) / variants.m0.expected * 100 - 84) < 1e-9);
  assert.ok(Math.abs(calcP({ ...variants.m0.input, ap: 293 }, 12) / variants.m0.expected * 100 - 100.05479452054796) < 1e-9);
  assert.ok(calcP({ ...variants.m0.input, ap: 293 }, 12) > variants.m0.expected);
  assert.ok(calcP({ ...variants.m0.input, ap: -1 }, 12) < variants.m0.expected);
});

test('one-step sensitivities match independent M0/M2 calculations', () => {
  assert.ok(Math.abs(calcP({ ...variants.m0.input, atk: 2950 }, 12) / variants.m0.expected * 100 - 99.97468995191092) < 1e-9);
  assert.ok(Math.abs(calcP({ ...variants.m0.input, cd: 209.9 }, 12) / variants.m0.expected * 100 - 99.97435897435896) < 1e-9);
  assert.ok(Math.abs(calcP({ ...variants.m2.input, atk: 3047 }, 27) / variants.m2.expected * 100 - 99.97529644268775) < 1e-9);
  assert.ok(Math.abs(calcP({ ...variants.m2.input, cd: 214.7 }, 27) / variants.m2.expected * 100 - 99.9746707193516) < 1e-9);
});

const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
const rollEnd = source.indexOf('\n    };', rollStart);
assert.ok(rollStart >= 0 && rollEnd > rollStart, 'agent roll breakdown registry must exist');
const rollBlock = source.slice(rollStart, rollEnd);

const miyabiWitnesses = {
  m0: {
    target: [16, 20, 10, 6, 2],
    rows: [
      [1, 1, 6, 1, 0],
      [1, 6, 1, 1, 0],
      [1, 6, 1, 1, 0],
      [6, 0, 1, 1, 1],
      [1, 6, 1, 1, 0],
      [6, 1, 0, 1, 1]
    ]
  },
  m2Subtitle: {
    target: [13, 21, 12, 6, 2],
    rows: [
      [1, 1, 6, 1, 0],
      [1, 4, 3, 1, 0],
      [1, 6, 1, 1, 0],
      [6, 0, 1, 1, 1],
      [1, 6, 1, 1, 0],
      [3, 4, 0, 1, 1]
    ]
  },
  m2Breakdown: {
    target: [10, 21, 15, 6, 2],
    rows: [
      [1, 1, 6, 1, 0],
      [1, 2, 5, 1, 0],
      [1, 6, 1, 1, 0],
      [5, 0, 2, 1, 1],
      [1, 6, 1, 1, 0],
      [1, 6, 0, 1, 1]
    ]
  }
};

function validateConditionalMiyabiWitness(rows, target) {
  const totals = [0, 0, 0, 0, 0];
  assert.equal(rows.length, 6);
  rows.forEach((row, index) => {
    assert.equal(row.length, 5);
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 1) assert.equal(row[4], 0, 'slot 2 ATK flat main excludes flat ATK');
    if (index === 3) assert.equal(row[1], 0, 'slot 4 CD main excludes CD');
    if (index === 5) assert.equal(row[2], 0, 'slot 6 ATK% main excludes ATK%');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, target);
}

test('Miyabi M0 and M2 roll sources expose a conflicting M2 vector', () => {
  assert.match(rollBlock, /miyabi: \{ total: 54, text: '16暴率 20暴傷 10大攻 2小攻 6精通' \}/);
  assert.match(rollBlock, /miyabi_m2: \{ total: 54, text: '10暴率 21暴傷 15大攻 2小攻 6精通' \}/);
  assert.match(block, /54 詞極限：13暴率 21暴傷 12大攻 6精通 2小攻/);
  assert.ok(JSON.stringify(miyabiWitnesses.m2Subtitle.target) !== JSON.stringify(miyabiWitnesses.m2Breakdown.target),
    'M2 subtitle and AGENT_ROLL_BREAKDOWNS must remain visibly distinct pending owner decision');
});

test('Miyabi M0 and both conflicting M2 vectors have conditional six-slot witnesses', () => {
  for (const witness of Object.values(miyabiWitnesses)) {
    assert.equal(witness.target.reduce((a, b) => a + b, 0), 54);
    validateConditionalMiyabiWitness(witness.rows, witness.target);
  }
});

test('Miyabi dynamic M2 shift differs from static M2 variant and score CR cap', () => {
  assert.match(source, /miyabi: \{ minM: 2, changes: \{ cr: -15\.0, cd: \+28\.8 \}/);
  assert.match(source, /局外暴率上限降為 74\.8%/);
  assert.match(block, /攻 3,048｜暴率 74\.6%（進戰 101\.6%）｜暴傷 214\.8%/);
  assert.match(block, /s\.cr \+ 27/);
  assert.match(source, /alreadyBakedM = \(baseV\.id === 'm2' && agentId === 'miyabi'\)/);
  assert.equal(100 - 27, 73, 'M2 score() full-crit cap is 73% out of combat, not 74.8%');
});

test('Miyabi AP factor is uncapped above 292 in both M0 and M2 score functions', () => {
  for (const [id, v] of Object.entries(variants)) {
    const above = calcP({ ...v.input, ap: 293 }, v.bonus) / v.expected * 100;
    assert.ok(Math.abs(above - 100.05479452054796) < 1e-9, id + ' AP293 should exceed its 100% benchmark');
  }
});

test('Miyabi remains missing-data in the product six-slot validator because it is not an ATTACK_CONFIG', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  assert.ok(attackStart >= 0 && attackEnd > attackStart);
  const configs = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  assert.equal(configs.some(item => item.id === 'miyabi'), false);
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
  assert.equal(validate('miyabi', 'm0').status, 'missing-data');
});
