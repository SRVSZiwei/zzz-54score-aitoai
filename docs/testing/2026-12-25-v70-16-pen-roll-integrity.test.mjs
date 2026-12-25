import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');
const start = html.indexOf('      const penValue = Number(state.values?.pen);');
const end = html.indexOf('      const rawPct = Math.min(105, Math.max(0, res.pct));', start);
if (start < 0 || end < 0) throw new Error('PEN integrity warning block not found');
const productionBlock = html.slice(start, end);

function run({ pen, hasPen = true, stage = 'extreme', lang = 'zh-TW' }) {
  const state = { values: { pen } };
  const v = { fields: hasPen ? [{ key: 'pen' }] : [] };
  const res = { pct: 100, notes: ['existing note'] };
  const context = {
    state, v, stage, res, currentLang: lang,
    localizeText: x => x
  };
  vm.runInNewContext(productionBlock, context);
  return { state, res };
}

test('PEN-01 value 17 produces an advisory because it is not a whole +9 S-rank roll', () => {
  const out = run({ pen: 17 });
  assert.equal(out.state.values.pen, 17, 'input must remain unchanged');
  assert.equal(out.res.pct, 100, 'score must remain unchanged');
  assert.equal(out.res.notes.length, 2);
  assert.match(out.res.notes[1], /17/);
  assert.match(out.res.notes[1], /\+9/);
});

test('PEN-02 value 18 is a whole-number multiple of +9 and produces no advisory', () => {
  const out = run({ pen: 18 });
  assert.equal(out.res.notes.length, 1);
});

test('PEN-03 advisory is not shown for variants without a PEN field', () => {
  const out = run({ pen: 17, hasPen: false });
  assert.equal(out.res.notes.length, 1);
});

test('PEN-04 advisory is limited to the 54-roll extreme baseline', () => {
  const out = run({ pen: 17, stage: 'mid' });
  assert.equal(out.res.notes.length, 1);
});

test('PEN-05 English and Japanese warning strings are available', () => {
  assert.match(run({ pen: 17, lang: 'en' }).res.notes[1], /1.89/);
  assert.match(run({ pen: 17, lang: 'ja' }).res.notes[1], /1.89/);
});

test('PEN-06 fractional PEN input shows a fractional S-rank roll equivalent without changing input or score', () => {\n  const out = run({ pen: 17.5 });\n  assert.equal(out.state.values.pen, 17.5);\n  assert.equal(out.res.pct, 100);\n  assert.match(out.res.notes[1], /1.94/);\n});\n\ntest('PEN-07 production diagnostic severity recognizes the non-multiple warning', () => {
  const matcher = html.match(/const hasWarn = res\.notes\.some\(n => \/([^/]+)\//);
  assert.ok(matcher, 'production warning matcher must be locatable');
  assert.match(matcher[1], /未符合/);
});
