import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');

test('MAINSTAT-01 product version is v70.19 in all six version labels', () => {
  assert.equal((html.match(/v70\.19/g) || []).length, 6);
  assert.equal((html.match(/v70\.18/g) || []).length, 0);
});

test('MAINSTAT-02 slots 1-3 fixed main stats are localized in Traditional Chinese, English, and Japanese', () => {
  for (const label of [
    '1 號位：生命值（固定）', '2 號位：攻擊力（固定）', '3 號位：防禦力（固定）',
    'Disc 1: HP (Fixed)', 'Disc 2: ATK (Fixed)', 'Disc 3: DEF (Fixed)',
    '1番：HP（固定）', '2番：攻撃力（固定）', '3番：防御力（固定）'
  ]) assert.ok(html.includes(label), label);
});

test('MAINSTAT-03 quick estimator visibly renders fixed slots 1-3 and keeps editable selectors for slots 4-6', () => {
  assert.match(html, /<span class="text-\[10px\] text-slate-400">\$\{L\.d1\}<\/span>/);
  assert.match(html, /<span class="text-\[10px\] text-slate-400">\$\{L\.d2\}<\/span>/);
  assert.match(html, /<span class="text-\[10px\] text-slate-400">\$\{L\.d3\}<\/span>/);
  for (const slot of ['d4', 'd5', 'd6']) {
    assert.ok(html.includes('${L.' + slot + '}'));
    assert.ok(html.includes('id="lz-' + slot + '"'));
  }
});

test('MAINSTAT-04 quick estimator explicitly labels slots 4-6 as general recommendations, not per-disc simulation', () => {
  assert.ok(html.includes('1～3 號位主詞條固定；4～6 號位為通用推薦'));
  assert.ok(html.includes('Slots 1–3 are fixed; 4–6 are general recommendations'));
  assert.ok(html.includes('1～3番は固定、4～6番は汎用推奨'));
});
