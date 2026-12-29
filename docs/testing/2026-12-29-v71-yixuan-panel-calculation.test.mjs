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
