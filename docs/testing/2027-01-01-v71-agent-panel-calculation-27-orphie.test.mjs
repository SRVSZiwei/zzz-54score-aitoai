import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../../shared/app/ZZZ54Score_v70_Source.html', import.meta.url), 'utf8');

function extractAttackConfigs(source) {
  const marker = 'const ATTACK_CONFIGS = [';
  const start = source.indexOf(marker);
  assert.notEqual(start, -1, 'ATTACK_CONFIGS declaration exists');
  const bodyStart = start + marker.length - 1;
  const end = source.indexOf('];', bodyStart);
  assert.notEqual(end, -1, 'ATTACK_CONFIGS array terminator exists');
  return JSON.parse(source.slice(bodyStart, end + 1));
}

function loadProductionAttackFactory(source) {
  const start = source.indexOf('function makeAttackAgent(cfg) {');
  const end = source.indexOf('\\n    function makeAnomalyAgent', start);
  assert.ok(start >= 0 && end > start, 'production makeAttackAgent function is extractable');
  const sandbox = {
    MODEL_FIXED_ATK_ASSUMPTION_LABEL: '',
    getCritRateStatusNote: () => 'test-note'
  };
  vm.runInNewContext(`${source.slice(start, end)}
this.makeAttackAgent = makeAttackAgent;`, sandbox);
  return sandbox.makeAttackAgent;
}

const configs = extractAttackConfigs(html);
const config = configs.find((item) => item.id === 'orphie');
assert.ok(config, 'Orphie config exists in canonical product HTML');
const variant = loadProductionAttackFactory(html)(config).variants[0];
const benchmark = { atk: 2632, cr: 43.4, cd: 213.2, er: 3.74, pen: 27 };

function close(actual, expected, epsilon = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= epsilon, `${actual} ≈ ${expected}`);
}

test('Orphie production config and benchmark fields are read from canonical HTML', () => {
  assert.equal(config.erReq, 3.74);
  assert.equal(config.erMode, 'attack');
  assert.equal(config.coreDefIgnoreIn, 0.25);
  assert.equal(config.defIgnoreIn, 0.30);
  assert.equal(config.crIn, 57);
  assert.equal(config.cdIn, 40);
  assert.equal(config.isPen5, false);
  assert.equal(variant.fields.find((field) => field.key === 'er').maxVal, 3.74);
});

test('production scorer returns its own benchmark as 100 percent', () => {
  close(variant.score(benchmark).pct, 100);
});

test('production ER attack proxy caps at 3.70; 3.74 is a configuration target, not extra score', () => {
  const atCap = variant.score({ ...benchmark, er: 3.70 });
  const configured = variant.score({ ...benchmark, er: 3.74 });
  close(atCap.pct, configured.pct);
  assert.equal(atCap.bars.find((bar) => bar.name.includes('能量自動回復')).max, 3.7);
  assert.ok(variant.score({ ...benchmark, er: 3.68 }).pct < configured.pct);
});

test('production scorer caps effective CRIT Rate at 100 percent', () => {
  close(variant.score(benchmark).pct, variant.score({ ...benchmark, cr: 50 }).pct);
});

test('production combat audit currently combines core and weapon DEF ignore only', () => {
  const result = variant.score(benchmark);
  close(result.combatAudit.defIgnore, 0.55);
  assert.equal(result.combatAudit.crIn, 57);
  assert.equal(result.combatAudit.cdIn, 40);
  assert.equal(Object.hasOwn(result, 'damageBreakdown'), false);
});

const witness = [
  { slot: 1, main: 'hpFlat', rolls: { cd: 4, cr: 2, atkPct: 2, atkFlat: 1 } },
  { slot: 2, main: 'atkFlat', rolls: { cd: 4, cr: 2, atkPct: 2, pen: 1 } },
  { slot: 3, main: 'atkPct', rolls: { cd: 4, cr: 3, atkFlat: 1, pen: 1 } },
  { slot: 4, main: 'cr', rolls: { cd: 4, atkPct: 3, atkFlat: 1, pen: 1 } },
  { slot: 5, main: 'fireDmg', rolls: { cd: 4, cr: 2, atkPct: 2, atkFlat: 1 } },
  { slot: 6, main: 'er', rolls: { cd: 4, cr: 1, atkPct: 3, atkFlat: 1 } }
];

test('54-roll witness has six slots, four distinct substats per slot, and no main/sub collision', () => {
  assert.equal(witness.length, 6);
  const totals = {};
  for (const disc of witness) {
    const entries = Object.entries(disc.rolls);
    assert.equal(entries.length, 4, `slot ${disc.slot} has four distinct substats`);
    assert.equal(Object.hasOwn(disc.rolls, disc.main), false, `slot ${disc.slot} main stat is not repeated as substat`);
    assert.equal(entries.reduce((sum, [, count]) => sum + count, 0), 9, `slot ${disc.slot} has nine total rolls`);
    for (const [stat, count] of entries) {
      assert.ok(Number.isInteger(count) && count >= 1 && count <= 4, `${stat} roll count is in the assumed per-line range`);
      totals[stat] = (totals[stat] || 0) + count;
    }
  }
  assert.deepEqual(totals, { cd: 24, cr: 10, atkPct: 12, atkFlat: 5, pen: 3 });
  assert.equal(Object.values(totals).reduce((a, b) => a + b, 0), 54);
});
