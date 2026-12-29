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
