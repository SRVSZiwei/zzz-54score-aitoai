#!/usr/bin/env node
/**
 * W0 actual out-of-combat values vs 0+1-equivalent score mapping.
 * Run: node docs/testing/2026-12-20-v71-w0-actual-equivalent-regression.mjs
 * Synthetic fixture against the production getEffectiveVariant implementation.
 */
const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');

const start = html.indexOf('function getEffectiveVariant(');
const end = html.indexOf('\n    }', start) + 6;
assert.ok(start >= 0 && end > start, 'Production getEffectiveVariant must exist');
const source = html.slice(start, end);

function makeVariant() {
  return {
    id: 'base',
    fields: [{ key: 'atk', maxVal: 100, step: 1, placeholder: '100' }],
    score(values) {
      return {
        pct: values.atk,
        notes: ['threshold evaluated at ' + values.atk],
        bars: [{ name: 'Attack', cur: values.atk, max: 100 }]
      };
    }
  };
}
function buildMapper({ tier = 'custom', deltas = { atk: -10 }, wEngineShift = {} } = {}) {
  const AGENTS = { fixture: { variants: [makeVariant()] } };
  const state = { raterW0Tier: tier, raterW0Custom: { presetName: 'fixture weapon', deltas } };
  const W0_RANK_SHIFTS = {};
  const MINDSCAPE_STAT_SHIFTS = {};
  const WENGINE_STAT_SHIFTS = wEngineShift;
  const localizeText = value => value;
  return new Function(
    'AGENTS', 'state', 'W0_RANK_SHIFTS', 'MINDSCAPE_STAT_SHIFTS',
    'WENGINE_STAT_SHIFTS', 'currentLang', 'localizeText',
    source + '\nreturn getEffectiveVariant;'
  )(AGENTS, state, W0_RANK_SHIFTS, MINDSCAPE_STAT_SHIFTS, WENGINE_STAT_SHIFTS, 'zh-TW', localizeText);
}

const minusMapper = buildMapper({ deltas: { atk: -10 } });
const minusVariant = minusMapper('fixture', 0, 0, 0);
const minusResult = minusVariant.score({ atk: 90 });
assert.equal(minusVariant.fields[0].maxVal, 90);
assert.equal(minusResult.w0Audit.actualValues.atk, 90);
assert.equal(minusResult.w0Audit.equivalentValues.atk, 100);
assert.equal(minusResult.bars[0].cur, 90);
assert.equal(minusResult.bars[0].max, 90);
assert.deepEqual(minusResult.w0Audit.adjustedKeys, ['atk']);
assert.ok(minusResult.notes[0].includes('實際的局外面板'));
assert.ok(minusResult.notes[0].includes('0+1 等效基準值'));

const plusMapper = buildMapper({ deltas: { atk: 20 } });
const plusVariant = plusMapper('fixture', 0, 0, 0);
const plusResult = plusVariant.score({ atk: 120 });
assert.equal(plusVariant.fields[0].maxVal, 120);
assert.equal(plusResult.w0Audit.actualValues.atk, 120);
assert.equal(plusResult.w0Audit.equivalentValues.atk, 100);
assert.equal(plusResult.bars[0].cur, 120);
assert.equal(plusResult.bars[0].max, 120);

const fallbackMapper = buildMapper({
  tier: 'f2pRank',
  deltas: {},
  wEngineShift: { fixture: w => w === 0 ? ({ changes: {}, msg: 'W0 fallback fixture' }) : null }
});
const fallbackVariant = fallbackMapper('fixture', 0, 0, 0);
const fallbackResult = fallbackVariant.score({ atk: 87 });
assert.equal(fallbackResult.w0Audit.actualValues.atk, 87);
assert.equal(fallbackResult.w0Audit.equivalentValues.atk, 87);
assert.equal(fallbackResult.bars[0].cur, 87);
assert.ok(fallbackResult.notes[0].includes('0+1 等效基準值'));

const normalVariant = fallbackMapper('fixture', 0, 0, 1);
assert.equal(normalVariant.shiftMsg, '');
assert.equal(normalVariant.score({ atk: 87 }).w0Audit, undefined);

console.log('PASS: 3 W0 mapping scenarios, 1 non-W0 control, 21 assertions.');
