import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');

function extractJsonArray(name) {
  const p = source.indexOf(`const ${name} = `);
  assert.ok(p >= 0, `${name} must exist`);
  const start = source.indexOf('[', p);
  let depth = 0, inString = false, escaped = false;
  for (let i = start; i < source.length; i++) {
    const c = source[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (c.charCodeAt(0) === 92) escaped = true;
      else if (c === '"') inString = false;
      continue;
    }
    if (c === '"') inString = true;
    else if (c === '[') depth++;
    else if (c === ']') {
      depth--;
      if (depth === 0) return JSON.parse(source.slice(start, i + 1));
    }
  }
  throw new Error(`Unclosed array: ${name}`);
}

const orderMatch = source.match(/const ORDER_KEYS = \[([\s\S]*?)\];/);
assert.ok(orderMatch, 'ORDER_KEYS must exist');
const order = [...orderMatch[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
const attack = extractJsonArray('ATTACK_CONFIGS').find(x => x.id === 'severian');
const anomaly = extractJsonArray('ANOM_CONFIGS').find(x => x.id === 'phoenix');
const attackStart = source.indexOf('function makeAttackAgent(cfg)');
const anomalyStart = source.indexOf('function makeAnomalyAgent(cfg)', attackStart);
const ruptureStart = source.indexOf('function makeRuptureAgent(cfg)', anomalyStart);
const attackFactory = source.slice(attackStart, anomalyStart);
const anomalyFactory = source.slice(anomalyStart, ruptureStart);
assert.ok(attack && anomaly && attackStart >= 0 && anomalyStart > attackStart && ruptureStart > anomalyStart);

function severianScore({ atk, cr, cd, pen }) {
  const atkIn = Math.max(0, atk) + 1000;
  const crEff = Math.min(1, Math.max(0, (cr + attack.crIn) / 100));
  const cdEff = Math.max(0, (cd + attack.cdIn) / 100);
  const defBase = 953 * (attack.isPen5 ? 0.76 : 1);
  const defEff = Math.max(1, defBase - Math.max(0, pen));
  return atkIn * (1 + crEff * cdEff) * (794 / (defEff + 794));
}
function phoenixScore({ atk, ap, am, pen }) {
  const atkIn = Math.max(0, atk) + 1000;
  const apIn = Math.max(100, ap);
  const defMult = 794 / (Math.max(1, 953 - Math.max(0, pen)) + 794);
  const amRatio = Math.min(1, Math.max(0.65, (am || 0) / anomaly.amReq));
  return atkIn * apIn * defMult * amRatio;
}
const sBase = { atk: 2820, cr: 80.2, cd: 232.4, pen: 27 };
const pBase = { atk: 2523, ap: 518, am: 255, pen: 54 };
const sExpected = 6566.97088372093;
const pExpected = 855866.3414057886;

test('ORDER_KEYS confirms Severian is 8th and Phoenix is 9th of 60', () => {
  assert.equal(order.length, 60);
  assert.equal(order[7], 'severian');
  assert.equal(order[8], 'phoenix');
});

test('Severian config identity, build, stats and only M0 input contract match source', () => {
  assert.equal(attack.name, '賽維里安');
  assert.deepEqual(attack.discs, ['拂曉生花', '啄木鳥電音']);
  assert.deepEqual(
    { atk: attack.atk, cr: attack.cr, cd: attack.cd, pen: attack.pen, crIn: attack.crIn, cdIn: attack.cdIn, isPen5: attack.isPen5 },
    { atk: 2820, cr: 80.2, cd: 232.4, pen: 27, crIn: 20, cdIn: 40, isPen5: false }
  );
  assert.equal((attackFactory.match(/id: 'm0'/g) || []).length, 1);
  for (const key of ['atk', 'cr', 'cd', 'pen']) assert.ok(attackFactory.includes(`key: '${key}'`));
  assert.ok(!attackFactory.includes("key: 'windDmg'"));
  assert.ok(!attackFactory.includes("key: 'resShred'"));
});

test('Severian source formula retains +1000 ATK, CR cap, CD and DEF/PEN calculations', () => {
  assert.match(attackFactory, /Math\.max\(0, s\.atk\) \+ 1000/);
  assert.match(attackFactory, /Math\.min\(1, Math\.max\(0, \(s\.cr \+ effectiveCrIn\) \/ 100\)\)/);
  assert.match(attackFactory, /Math\.max\(0, \(s\.cd \+ effectiveCdIn\) \/ 100\)/);
  assert.match(attackFactory, /Math\.max\(1, defBase \* \(1 - totalDefIgnore\) - Math\.max\(0, s\.pen\)\)/);
  assert.match(attackFactory, /Math\.max\(0, \(calcP\(v\) \/ maxP\) \* 100\)/);
  assert.match(attackFactory, /MODEL_FIXED_ATK_ASSUMPTION_LABEL/);
});

test('independent Severian arithmetic reproduces benchmark', () => {
  assert.ok(Math.abs(severianScore(sBase) - sExpected) < 1e-8);
  assert.ok(Math.abs(severianScore(sBase) / sExpected * 100 - 100) < 1e-10);
});

test('Severian CR is already capped at 80.0 out of combat; 80.2 benchmark gives no extra score', () => {
  assert.ok(Math.abs(severianScore({ ...sBase, cr: 80.0 }) - sExpected) < 1e-8);
  assert.ok(Math.abs(severianScore({ ...sBase, cr: 80.1 }) - sExpected) < 1e-8);
  assert.ok(Math.abs(severianScore({ ...sBase, cr: 79.9 }) / sExpected * 100 - 99.92685284640174) < 1e-9);
});

test('Severian ATK, CD and PEN can exceed benchmark; PEN only stops at effective DEF floor', () => {
  assert.ok(Math.abs(severianScore({ ...sBase, atk: 2821 }) / sExpected * 100 - 100.0261780104712) < 1e-9);
  assert.ok(Math.abs(severianScore({ ...sBase, cd: 233.4 }) / sExpected * 100 - 100.26852846401717) < 1e-9);
  assert.ok(Math.abs(severianScore({ ...sBase, pen: 28 }) / sExpected * 100 - 100.05817335660265) < 1e-9);
  assert.ok(Math.abs(severianScore({ ...sBase, pen: 952 }) / sExpected * 100 - 216.35220125786162) < 1e-8);
  assert.equal(severianScore({ ...sBase, pen: 952 }), severianScore({ ...sBase, pen: 953 }));
});

test('Severian 54-roll six-slot witness respects main/substat exclusions and per-disk 9 rolls', () => {
  const rows = [
    { main: 'HP', rolls: { CR: 2, CD: 5, ATKp: 1, ATK: 1, PEN: 0 } },
    { main: 'ATK', rolls: { CR: 3, CD: 3, ATKp: 2, ATK: 0, PEN: 1 } },
    { main: 'DEF', rolls: { CR: 5, CD: 2, ATKp: 1, ATK: 1, PEN: 0 } },
    { main: 'CD', rolls: { CR: 6, CD: 0, ATKp: 1, ATK: 1, PEN: 1 } },
    { main: 'Wind DMG (assumed; isPen5=false)', rolls: { CR: 6, CD: 1, ATKp: 1, ATK: 1, PEN: 0 } },
    { main: 'ATK%', rolls: { CR: 6, CD: 1, ATKp: 0, ATK: 1, PEN: 1 } }
  ];
  const totals = { CR: 0, CD: 0, ATKp: 0, ATK: 0, PEN: 0 };
  assert.equal(attack.isPen5, false, 'Severian does not use PEN ratio as slot 5 main stat');
  assert.ok(rows[4].main.startsWith('Wind DMG'), 'slot 5 Wind DMG is an explicit assumption, not PEN ratio');
  for (const row of rows) {
    const used = Object.entries(row.rolls).filter(([, n]) => n > 0).map(([k]) => k);
    assert.equal(used.length, 4);
    assert.equal(Object.values(row.rolls).reduce((a, b) => a + b, 0), 9);
    assert.ok(!used.includes(row.main), `main stat ${row.main} must not repeat as substat`);
    for (const key of Object.keys(totals)) totals[key] += row.rolls[key];
  }
  assert.deepEqual(totals, { CR: 28, CD: 12, ATKp: 6, ATK: 5, PEN: 3 });
  assert.equal(Object.values(totals).reduce((a, b) => a + b, 0), 54);
});

test('Phoenix config identity, build, stats and M0 contract match source', () => {
  assert.equal(anomaly.name, '菲歐妮');
  assert.deepEqual(anomaly.discs, ['自由藍調', '法厄同之歌']);
  assert.deepEqual(
    { atk: anomaly.atk, ap: anomaly.ap, pen: anomaly.pen, amReq: anomaly.amReq },
    { atk: 2523, ap: 518, pen: 54, amReq: 255 }
  );
  assert.equal((anomalyFactory.match(/id: 'm0'/g) || []).length, 1);
  for (const key of ['atk', 'ap', 'am', 'pen']) assert.ok(anomalyFactory.includes(`key: '${key}'`));
});

test('Phoenix source formula retains AP floor, AM 65% floor, 255 cap and fixed +1000 ATK', () => {
  assert.match(anomalyFactory, /Math\.max\(0, s\.atk\) \+ 1000/);
  assert.match(anomalyFactory, /Math\.max\(100, s\.ap\)/);
  assert.match(anomalyFactory, /Math\.min\(1, Math\.max\(0\.65, \(s\.am \|\| 0\) \/ amTarget\)\)/);
  assert.match(anomalyFactory, /cfg\.amReq > 0 \? amRatio : \(0\.88 \+ 0\.12 \* amRatio\)/);
  assert.match(anomalyFactory, /Math\.max\(0, \(calcP\(v\) \/ maxP\) \* 100\)/);
});

test('independent Phoenix arithmetic reproduces benchmark', () => {
  assert.ok(Math.abs(phoenixScore(pBase) - pExpected) < 1e-7);
  assert.ok(Math.abs(phoenixScore(pBase) / pExpected * 100 - 100) < 1e-10);
});

test('Phoenix AP, ATK and PEN benchmark values are not score upper clamps', () => {
  assert.ok(Math.abs(phoenixScore({ ...pBase, ap: 519 }) / pExpected * 100 - 100.1930501930502) < 1e-9);
  assert.ok(Math.abs(phoenixScore({ ...pBase, atk: 2524 }) / pExpected * 100 - 100.0283848992336) < 1e-9);
  assert.ok(Math.abs(phoenixScore({ ...pBase, pen: 55 }) / pExpected * 100 - 100.05910165484633) < 1e-9);
  assert.ok(Math.abs(phoenixScore({ ...pBase, pen: 952 }) / pExpected * 100 - 212.95597484276732) < 1e-8);
  assert.equal(phoenixScore({ ...pBase, pen: 952 }), phoenixScore({ ...pBase, pen: 953 }));
});

test('Phoenix AM proxy differs from official anomaly critical expectation', () => {
  const amMultiplier = am => Math.min(1, Math.max(0.65, am / 255));
  const critRate = am => Math.min(1, 0.30 + 0.007 * Math.max(0, am - 155));
  const expectedBase = am => 1 + critRate(am) * 0.25;
  assert.equal(amMultiplier(155), 0.65);
  assert.equal(amMultiplier(229.5), 0.9);
  assert.equal(amMultiplier(255), 1);
  assert.equal(amMultiplier(256), 1);
  assert.ok(Math.abs(expectedBase(155) / expectedBase(255) * 100 - 86) < 1e-10);
  assert.ok(Math.abs(expectedBase(229.5) / expectedBase(255) * 100 - 96.43) < 1e-10);
});

test('Phoenix 52-roll six-slot witness respects main/substat exclusions and per-disk 9 rolls', () => {
  const rows = [
    { main: 'HP', rolls: { AP: 6, ATKp: 1, ATK: 1, PEN: 1 } },
    { main: 'ATK', rolls: { AP: 6, ATKp: 1, ATK: 0, PEN: 1, HPp: 1 } },
    { main: 'DEF', rolls: { AP: 6, ATKp: 1, ATK: 1, PEN: 1 } },
    { main: 'AP', rolls: { AP: 0, ATKp: 6, ATK: 1, PEN: 1, HPp: 1 } },
    { main: 'Fire DMG', rolls: { AP: 6, ATKp: 1, ATK: 1, PEN: 1 } },
    { main: 'AM', rolls: { AP: 6, ATKp: 1, ATK: 1, PEN: 1, HPp: 0 } }
  ];
  const totals = { AP: 0, ATKp: 0, ATK: 0, PEN: 0 };
  for (const row of rows) {
    const used = Object.entries(row.rolls).filter(([, n]) => n > 0).map(([k]) => k);
    assert.equal(used.length, 4);
    assert.equal(Object.values(row.rolls).reduce((a, b) => a + b, 0), 9);
    assert.ok(!used.includes(row.main), `main stat ${row.main} must not repeat as substat`);
    for (const key of Object.keys(totals)) totals[key] += row.rolls[key];
  }
  assert.deepEqual(totals, { AP: 30, ATKp: 11, ATK: 5, PEN: 6 });
  assert.equal(Object.values(totals).reduce((a, b) => a + b, 0), 52);
});

test('Severian is accepted by the actual product six-slot validator', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  const configs = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function(
    'return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6)
  )();
  const solveStart = source.indexOf('    function solveRollSlotWitness(');
  const solveEnd = source.indexOf('\n    function validateRollBreakdown', solveStart);
  const validateStart = source.indexOf('    function validateRollBreakdown(');
  const validateEnd = source.indexOf('\n    function renderRollLegalityStatus', validateStart);
  const solve = new Function(source.slice(solveStart, solveEnd) + '; return solveRollSlotWitness;')();
  const validate = new Function(
    'ATTACK_CONFIGS',
    'AGENT_ROLL_BREAKDOWNS',
    'solveRollSlotWitness',
    source.slice(validateStart, validateEnd) + '; return validateRollBreakdown;'
  )(configs, rollBreakdowns, solve);
  const result = validate('severian', 'm0');
  assert.equal(result.status, 'feasible');
  assert.equal(result.witness.length, 6);
});

test('Phoenix 52-word breakdown matches ANOM_CONFIGS reason and roll registry', () => {
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function(
    'return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6)
  )();
  assert.equal(rollBreakdowns.phoenix.total, 52);
  assert.match(rollBreakdowns.phoenix.text, /30精通 11大攻 5小攻 6穿透值/);
  assert.equal(anomaly.amReq, 255);
  assert.match(anomaly.reason, /6號掌控\+法厄同2\+專武涅槃初翎/);
});

test('Phoenix remains missing-data in product six-slot validator because it is not an ATTACK_CONFIG', () => {
  const attackConfigs = extractJsonArray('ATTACK_CONFIGS');
  assert.equal(attackConfigs.some(x => x.id === 'phoenix'), false);
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function(
    'return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6)
  )();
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
  )(attackConfigs, rollBreakdowns, solve);
  assert.equal(validate('phoenix', 'm0').status, 'missing-data');
});
