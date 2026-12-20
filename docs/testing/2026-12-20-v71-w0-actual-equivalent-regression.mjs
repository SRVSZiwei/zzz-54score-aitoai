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
function buildMapper({ tier = 'custom', deltas = { atk: -10 }, wEngineShift = {}, rankShifts = {}, preset = '' } = {}) {
  const AGENTS = { fixture: { variants: [makeVariant()] } };
  const state = { raterW0Tier: tier, raterW0Custom: { preset, presetName: 'fixture weapon', deltas } };
  const W0_RANK_SHIFTS = rankShifts;
  const MINDSCAPE_STAT_SHIFTS = {};
  const WENGINE_STAT_SHIFTS = wEngineShift;
  const W0_CUSTOM_PRESETS = preset ? { [preset]: { role: '強攻' } } : {};
  const localizeText = value => value;
  return new Function(
    'AGENTS', 'state', 'W0_RANK_SHIFTS', 'MINDSCAPE_STAT_SHIFTS',
    'WENGINE_STAT_SHIFTS', 'W0_CUSTOM_PRESETS', 'currentLang', 'localizeText',
    source + '\nreturn getEffectiveVariant;'
  )(AGENTS, state, W0_RANK_SHIFTS, MINDSCAPE_STAT_SHIFTS, WENGINE_STAT_SHIFTS, W0_CUSTOM_PRESETS, 'zh-TW', localizeText);
}

const minusMapper = buildMapper({ deltas: { atk: -10 }, preset: 'fixture-template' });
const minusVariant = minusMapper('fixture', 0, 0, 0);
const minusResult = minusVariant.score({ atk: 90 });
assert.equal(minusVariant.fields[0].maxVal, 90);
assert.equal(minusResult.w0Audit.actualValues.atk, 90);
assert.equal(minusResult.w0Audit.equivalentValues.atk, 100);
assert.equal(minusResult.bars[0].cur, 90);
assert.equal(minusResult.bars[0].max, 90);
assert.deepEqual(minusResult.w0Audit.adjustedKeys, ['atk']);
assert.equal(minusResult.w0Audit.mappingApplied, true);
assert.equal(minusResult.w0Audit.genericPreset, true);
assert.ok(minusResult.notes.some(note => note.includes('實際的局外面板')));
assert.ok(minusResult.notes.some(note => note.includes('0+1 等效基準值')));
assert.ok(minusResult.notes.some(note => note.includes('跨角色共用模板')));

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
assert.equal(fallbackResult.w0Audit.mappingApplied, false);
assert.deepEqual(fallbackResult.w0Audit.adjustedKeys, []);
assert.equal(fallbackResult.w0Audit.deltaSource, 'agent-weapon-fallback');
assert.ok(fallbackResult.notes.some(note => note.includes('未調整的 0+1 參考值')));
assert.ok(fallbackResult.notes.some(note => note.includes('角色 × 所選音擎')));
assert.equal(fallbackResult.w0Audit.rankShiftFallbackUsed, false);

const rankSpecificMapper = buildMapper({
  tier: 'sRank',
  rankShifts: { fixture: { sRank: { changes: { atk: -20 }, msg: 'exact rank weapon fixture' } } },
  wEngineShift: { fixture: w => w === 0 ? ({ changes: { atk: -10 }, msg: 'generic fallback must not win' }) : null }
});
const rankSpecificVariant = rankSpecificMapper('fixture', 0, 0, 0);
assert.equal(rankSpecificVariant.fields[0].maxVal, 80);
const rankSpecificResult = rankSpecificVariant.score({ atk: 80 });
assert.equal(rankSpecificResult.w0Audit.deltaSource, 'rank-specific');
assert.equal(rankSpecificResult.w0Audit.rankShiftFallbackUsed, false);
assert.ok(!rankSpecificResult.notes.some(note => note.includes('角色 × 所選音擎')));

// An explicit rank-specific empty delta is an intentional override, not permission
// to silently borrow a different generic weapon's incompatible stat delta.
const emptyRankSpecificMapper = buildMapper({
  tier: 'sRank',
  rankShifts: { fixture: { sRank: { changes: {}, msg: 'exact rank-specific zero stat delta' } } },
  wEngineShift: { fixture: w => w === 0 ? ({ changes: { atk: -10 }, msg: 'generic fallback must not win' }) : null }
});
const emptyRankSpecificVariant = emptyRankSpecificMapper('fixture', 0, 0, 0);
const emptyRankSpecificResult = emptyRankSpecificVariant.score({ atk: 87 });
assert.equal(emptyRankSpecificVariant.fields[0].maxVal, 100);
assert.equal(emptyRankSpecificResult.w0Audit.deltaSource, 'rank-specific');
assert.equal(emptyRankSpecificResult.w0Audit.mappingApplied, false);
assert.equal(emptyRankSpecificResult.w0Audit.equivalentValues.atk, 87);
assert.ok(!emptyRankSpecificResult.notes.some(note => note.includes('generic fallback must not win')));
assert.ok(emptyRankSpecificResult.notes.some(note => note.includes('未調整的 0+1 參考值')));

const customPresets = extractObject('const W0_CUSTOM_PRESETS =', 'let state =');
assert.deepEqual(customPresets.compiler.deltas, {}, 'Fusion Compiler PEN Ratio must not be converted to flat PEN');
assert.ok(customPresets.compiler.label.includes('不折算為穿透值'));
assert.ok(!JSON.stringify(customPresets.compiler.deltas).includes('pen: 120'));

const normalVariant = fallbackMapper('fixture', 0, 0, 1);
assert.equal(normalVariant.shiftMsg, '');
assert.equal(normalVariant.score({ atk: 87 }).w0Audit, undefined);

function extractDeclaration(declaration, nextDeclaration, name) {
  const start = html.indexOf(declaration);
  const end = html.indexOf(nextDeclaration, start);
  assert.ok(start >= 0 && end > start, 'Could not locate ' + declaration);
  return new Function(html.slice(start, end) + '\nreturn ' + name + ';')();
}
const productionAgentStart = html.indexOf('function getCritRateStatusNote(');
const productionAgentEnd = html.indexOf('const ROLES =', productionAgentStart);
const productionAgents = new Function(
  'currentLang', html.slice(productionAgentStart, productionAgentEnd) + '\nreturn AGENTS;'
)('zh-TW');
const productionMindscape = extractDeclaration(
  'const MINDSCAPE_STAT_SHIFTS =', 'const WENGINE_STAT_SHIFTS =', 'MINDSCAPE_STAT_SHIFTS'
);
const productionWeaponShifts = extractDeclaration(
  'const WENGINE_STAT_SHIFTS =', 'const W0_RANK_SHIFTS =', 'WENGINE_STAT_SHIFTS'
);
const productionRankShifts = extractDeclaration(
  'const W0_RANK_SHIFTS =', 'const W0_ALTERNATIVES =', 'W0_RANK_SHIFTS'
);
const productionCustomPresets = extractDeclaration(
  'const W0_CUSTOM_PRESETS =', 'let state =', 'W0_CUSTOM_PRESETS'
);
const rankDeltaEntries = Object.entries(productionRankShifts).flatMap(([agentId, tiers]) =>
  Object.entries(tiers).map(([tier, entry]) => ({ agentId, tier, entry }))
);
assert.equal(Object.keys(productionRankShifts).length, 26, 'W0 rank table agent coverage must remain explicit');
assert.equal(rankDeltaEntries.length, 66, 'W0 rank-specific tier entry count must remain audited');
const invalidRankDeltaFields = [];
for (const { agentId, tier, entry } of rankDeltaEntries) {
  const deltaKeys = Object.keys(entry.changes || {});
  for (let variantIdx = 0; variantIdx < productionAgents[agentId].variants.length; variantIdx++) {
    const variant = productionAgents[agentId].variants[variantIdx];
    for (const key of deltaKeys) {
      if (!variant.fields.some(field => field.key === key)) {
        invalidRankDeltaFields.push(agentId + ':' + tier + ':' + variant.id + ':' + key);
      }
    }
  }
}
assert.deepEqual(invalidRankDeltaFields, [],
  'Every W0 rank-specific stat delta must exist in every supported variant, not silently disappear');
const emptyRankDeltaEntries = rankDeltaEntries.filter(({ entry }) =>
  Object.keys(entry.changes || {}).length === 0
).map(({ agentId, tier }) => agentId + ':' + tier).sort();
assert.deepEqual(emptyRankDeltaEntries,
  ['banyue:aRank', 'banyue:f2pRank', 'banyue:sRank', 'caesar:sRank', 'dialyn:sRank', 'lucia:sRank', 'rina:sRank', 'robin:sRank', 's_billy:aRank', 's_billy:f2pRank', 's_billy:sRank', 'yidhari:aRank', 'yidhari:f2pRank', 'yidhari:sRank', 'yixuan:aRank', 'yixuan:f2pRank', 'yixuan:sRank', 'zhao:sRank'],
  'Empty rank-specific entries must stay explicit; they intentionally do not imply a numeric mapping');
const saveW0SettingsStart = html.indexOf('function saveW0VariantSettings()');
const saveW0SettingsEnd = html.indexOf('\n    function ', saveW0SettingsStart + 20);
const saveW0SettingsSource = html.slice(saveW0SettingsStart, saveW0SettingsEnd);
assert.ok(saveW0SettingsSource.includes('allowedDeltaKeys.has(k)'),
  'Saved custom W0 deltas must be filtered to the active variant field keys');
assert.ok(saveW0SettingsSource.includes('Object.entries(custom.deltas || {})'),
  'W0 custom delta persistence must validate each key against the active variant');

const effectiveStart = html.indexOf('function getEffectiveVariant(');
const effectiveEnd = html.indexOf('\n    function ', effectiveStart + 20);
const productionState = { raterW0Tier: 'f2pRank', raterW0Custom: { preset: '', presetName: '', deltas: {} } };
const productionGetEffectiveVariant = new Function(
  'AGENTS', 'state', 'MINDSCAPE_STAT_SHIFTS', 'WENGINE_STAT_SHIFTS',
  'W0_RANK_SHIFTS', 'W0_CUSTOM_PRESETS', 'currentLang', 'localizeText',
  html.slice(effectiveStart, effectiveEnd) + '\nreturn getEffectiveVariant;'
)(
  productionAgents, productionState, productionMindscape, productionWeaponShifts,
  productionRankShifts, productionCustomPresets, 'zh-TW', value => value
);
let productionVariantCount = 0;
let productionW0Calls = 0;
const productionW0Failures = [];
for (const [agentId, agent] of Object.entries(productionAgents)) {
  for (let variantIdx = 0; variantIdx < agent.variants.length; variantIdx++) {
    const baseVariant = agent.variants[variantIdx];
    productionVariantCount++;
    for (const tier of ['sRank', 'aRank', 'f2pRank', 'custom']) {
      productionState.raterW0Tier = tier;
      const effective = productionGetEffectiveVariant(agentId, variantIdx, 0, 0);
      const actualValues = Object.fromEntries(effective.fields.map(field => [field.key, field.maxVal]));
      const result = effective.score(actualValues);
      productionW0Calls++;
      if (!result.w0Audit || !Number.isFinite(result.pct) ||
          !Array.isArray(result.bars) || result.bars.length !== baseVariant.fields.length ||
          result.bars.some(bar => !Number.isFinite(bar.cur) || !Number.isFinite(bar.max))) {
        productionW0Failures.push(agentId + ':' + baseVariant.id + ':' + tier);
      }
    }
  }
}
assert.equal(Object.keys(productionAgents).length, 60);
assert.equal(productionVariantCount, 62);
assert.equal(productionW0Calls, 248);
assert.deepEqual(productionW0Failures, [], 'All production W0 tier/variant score calls must remain finite and auditable');

function productionValues(variant, er) {
  return Object.fromEntries(variant.fields.map(field => [field.key, field.key === 'er' ? er : field.maxVal]));
}
const orphieVariant = productionAgents.orphie.variants[0];
const cissiaVariant = productionAgents.cissia.variants[0];
const orphie156 = orphieVariant.score(productionValues(orphieVariant, 1.56));
const orphie160 = orphieVariant.score(productionValues(orphieVariant, 1.6));
const orphie170 = orphieVariant.score(productionValues(orphieVariant, 1.7));
const orphie370 = orphieVariant.score(productionValues(orphieVariant, 3.7));
const orphie374 = orphieVariant.score(productionValues(orphieVariant, 3.74));
const cissia140 = cissiaVariant.score(productionValues(cissiaVariant, 1.4));
const cissia156 = cissiaVariant.score(productionValues(cissiaVariant, 1.56));
const cissia368 = cissiaVariant.score(productionValues(cissiaVariant, 3.68));
const cissia374 = cissiaVariant.score(productionValues(cissiaVariant, 3.74));
const orphieErBar = orphie370.bars.find(bar => bar.name.includes('能量自動回復'));
const cissiaErBar = cissia368.bars.find(bar => bar.name.includes('能量自動回復'));
assert.equal(orphieErBar.max, 3.7, 'Orphie ATK conversion cap must be 3.70');
assert.equal(cissiaErBar.max, 3.68, 'Cissia DEF-ignore cap must be 3.68');
assert.ok(orphieErBar.name.includes('全隊攻擊增益上限 3.70'));
assert.ok(cissiaErBar.name.includes('電屬性 DEF 無視上限 3.68'));
assert.equal(orphie156.pct, orphie160.pct, 'Orphie baseline +280 ATK applies below the 1.6 extra-scaling threshold');
assert.ok(orphie170.pct > orphie160.pct, 'Orphie gains +20 ATK per 0.1 ER above 1.6');
assert.equal(orphie370.pct, orphie374.pct, 'Orphie score must stop increasing at the +700 ATK cap');
assert.ok(orphie374.notes.some(note => note.includes('+700 攻擊增益上限')));
assert.ok(cissia156.pct > cissia140.pct, 'Cissia ER above 1.4 must increase Electric DEF ignore');
assert.equal(cissia368.pct, cissia374.pct, 'Cissia score must stop increasing at 25% DEF ignore');
assert.ok(cissia374.notes.some(note => note.includes('無視防禦 25% 上限')));
assert.ok(!cissia374.notes.some(note => note.includes('+700 攻擊轉化')));

productionState.raterW0Tier = 'sRank';
const cissiaW0Variant = productionGetEffectiveVariant('cissia', 0, 0, 0);
const cissiaW0Actual = Object.fromEntries(cissiaW0Variant.fields.map(field => [field.key, field.maxVal]));
const cissiaW0Result = cissiaW0Variant.score(cissiaW0Actual);
assert.equal(cissiaW0Actual.er, 2.8, 'Cissia S-rank W0 actual ER must reflect the weapon delta');
assert.equal(cissiaW0Result.w0Audit.equivalentValues.er, 3.74, 'Cissia W0 scoring must retain the 0+1 equivalent ER');
assert.equal(cissiaW0Result.w0Audit.actualErDerived.kind, 'electric-defense-ignore');
assert.ok(cissiaW0Result.notes.some(note => note.includes('實際面板回能 2.80') && note.includes('17.7%')));
assert.ok(cissiaW0Result.notes.some(note => note.includes('25% 上限') && note.includes('3.68')));
assert.equal(cissiaW0Result.w0Audit.combatChanges.crIn, -1);
assert.equal(cissiaW0Result.w0Audit.combatBonuses.crIn, 42,
  'Cissia S-rank Heartstring Nocturne must replace signature 25% CR with 24% CR');
assert.equal(cissiaW0Result.w0Audit.combatBonuses.cdIn, 50,
  'Cissia must include the 40% team + 10% personal CRIT DMG bonus');
assert.equal(cissiaW0Result.w0Audit.combatChanges.defIgnore, -0.28);
assert.equal(cissiaW0Result.w0Audit.combatBonuses.defIgnore, 0.25,
  'W0 Cissia keeps the 25% ER-based core DEF ignore but removes the signature 28%');
assert.ok(cissiaW0Result.notes.some(note => note.includes('不含專武額外 28% DEF 無視')));
const cissiaBaseCombat = productionAgents.cissia.variants[0].score(
  productionValues(productionAgents.cissia.variants[0], 3.74)
).combatAudit;
assert.equal(cissiaBaseCombat.defIgnore, 0.53,
  'Cissia 0+1 baseline assumes 25% core + 28% signature DEF ignore');

productionState.raterW0Tier = 'aRank';
const cissiaAResult = productionGetEffectiveVariant('cissia', 0, 0, 0);
const cissiaAValues = Object.fromEntries(cissiaAResult.fields.map(field => [field.key, field.maxVal]));
assert.equal(cissiaAResult.score(cissiaAValues).w0Audit.combatBonuses.crIn, 38,
  'Cissia A-rank Marcato Desire must use 18% passive + 20% weapon CR');

productionState.raterW0Tier = 'f2pRank';
const cissiaF2PResult = productionGetEffectiveVariant('cissia', 0, 0, 0);
const cissiaF2PValues = Object.fromEntries(cissiaF2PResult.fields.map(field => [field.key, field.maxVal]));
assert.equal(cissiaF2PResult.score(cissiaF2PValues).w0Audit.combatBonuses.crIn, 18,
  'Cissia F2P Starlight Engine must not retain signature weapon CR');
assert.equal(cissiaF2PResult.score(cissiaF2PValues).w0Audit.combatBonuses.defIgnore, 0.25);
productionState.raterW0Tier = 'custom';
const cissiaCustomVariant = productionGetEffectiveVariant('cissia', 0, 0, 0);
const cissiaCustomValues = Object.fromEntries(cissiaCustomVariant.fields.map(field => [field.key, field.maxVal]));
const cissiaCustomResult = cissiaCustomVariant.score(cissiaCustomValues);
assert.equal(cissiaCustomResult.w0Audit.combatChanges.crIn, -25);
assert.equal(cissiaCustomResult.w0Audit.combatChanges.defIgnore, -0.28);
assert.equal(cissiaCustomResult.w0Audit.combatBonuses.crIn, 18);
assert.equal(cissiaCustomResult.w0Audit.combatBonuses.defIgnore, 0.25);

productionState.raterW0Tier = 'sRank';
const yixuanSW0Variant = productionGetEffectiveVariant('yixuan', 0, 0, 0);
const yixuanSW0Values = Object.fromEntries(yixuanSW0Variant.fields.map(field => [field.key, field.maxVal]));
const yixuanSW0Result = yixuanSW0Variant.score(yixuanSW0Values);
assert.equal(yixuanSW0Result.w0Audit.deltaSource, 'rank-specific');
assert.ok(yixuanSW0Result.notes.some(note => note.includes('並非精確的 W0 等效分數')),
  'Yixuan S-rank with empty weapon-specific deltas must visibly warn that its score is an unadjusted 0+1 reference');
productionState.raterW0Tier = 'aRank';
const yixuanAW0Variant = productionGetEffectiveVariant('yixuan', 0, 0, 0);
const yixuanAW0Values = Object.fromEntries(yixuanAW0Variant.fields.map(field => [field.key, field.maxVal]));
const yixuanAW0Result = yixuanAW0Variant.score(yixuanAW0Values);
assert.equal(yixuanAW0Result.w0Audit.deltaSource, 'rank-specific');
assert.ok(yixuanAW0Result.notes.some(note => note.includes('並非精確的 W0 等效分數')),
  'Yixuan A-rank with empty weapon-specific deltas must visibly warn that its score is an unadjusted 0+1 reference');
productionState.raterW0Tier = 'f2pRank';
const yixuanF2PW0Variant = productionGetEffectiveVariant('yixuan', 0, 0, 0);
const yixuanF2PW0Values = Object.fromEntries(yixuanF2PW0Variant.fields.map(field => [field.key, field.maxVal]));
const yixuanF2PW0Result = yixuanF2PW0Variant.score(yixuanF2PW0Values);
assert.equal(yixuanF2PW0Result.w0Audit.deltaSource, 'rank-specific');
assert.deepEqual(yixuanF2PW0Result.w0Audit.adjustedKeys, []);
assert.ok(yixuanF2PW0Result.notes.some(note => note.includes('並非精確的 W0 等效分數')),
  'Yixuan F2P Puzzle Sphere must visibly disclose that its numeric W0 delta is unverified');
for (const agentId of ['yidhari', 'banyue', 's_billy']) {
  for (const tier of ['sRank', 'aRank', 'f2pRank']) {
    productionState.raterW0Tier = tier;
    const variant = productionGetEffectiveVariant(agentId, 0, 0, 0);
    const values = Object.fromEntries(variant.fields.map(field => [field.key, field.maxVal]));
    const result = variant.score(values);
    assert.equal(result.w0Audit.deltaSource, 'rank-specific', agentId + ' ' + tier + ' must bypass generic weapon fallback');
    assert.deepEqual(result.w0Audit.adjustedKeys, [], agentId + ' ' + tier + ' remains unquantified until its weapon mapping is proven');
    assert.ok(result.notes.some(note => note.includes('並非精確的 W0 等效分數')), agentId + ' ' + tier + ' must warn visibly');
  }
}
assert.ok(html.includes("Wrathful Vajra") && html.includes("Starlight Rider Faceplate") && html.includes("Kraken's Cradle"),
  'Rupture W0 alternatives must disclose each character signature identity');
assert.ok(html.includes('S5 強化特殊技後暴傷 +25.6%') && html.includes('本命青溟籠舍為白值攻擊 743'),
  'Yixuan F2P weapon details must disclose the Lv.60 stats and conditional combat passive');

productionState.raterW0Tier = 'sRank';
const orphieW0Variant = productionGetEffectiveVariant('orphie', 0, 0, 0);
const orphieW0Actual = Object.fromEntries(orphieW0Variant.fields.map(field => [field.key, field.maxVal]));
const orphieW0Result = orphieW0Variant.score(orphieW0Actual);
assert.equal(orphieW0Result.w0Audit.actualErDerived.kind, 'attack-buff');
assert.equal(orphieW0Result.w0Audit.actualErDerived.value, 520,
  'Orphie W0 actual ER 2.80 must show the actual +520 Zeroed In attack buff');
assert.equal(orphieW0Result.w0Audit.combatChanges.defIgnore, -0.30);
assert.equal(orphieW0Result.w0Audit.deltaSource, 'rank-specific');
assert.equal(orphieW0Actual.er, 2.8);
assert.equal(orphieW0Actual.cr, 47.4);
assert.equal(orphieW0Actual.cd, 263.2);
assert.equal(orphieW0Result.w0Audit.equivalentValues.cr, 43.4);
assert.equal(orphieW0Result.w0Audit.equivalentValues.cd, 213.2);
assert.ok(Math.abs(orphieW0Result.w0Audit.combatBonuses.defIgnore - 0.25) < 1e-9,
  'Orphie W0 must retain Zeroed In 25% Aftershock DEF ignore but remove Bellicose Blaze 30%');
assert.ok(orphieW0Result.notes.some(note => note.includes('不含專武額外 30% DEF 無視')));
const orphieBaseCombat = productionAgents.orphie.variants[0].score(
  productionValues(productionAgents.orphie.variants[0], 3.74)
).combatAudit;
assert.equal(orphieBaseCombat.defIgnore, 0.55,
  'Orphie 0+1 baseline assumes 25% Zeroed In + 30% Bellicose Blaze DEF ignore');

const fixedAtkLabel = '模型固定額外 +1000 ATK（隊伍條件未核定）';
for (const agentId of ['orphie', 'cissia', 'jane', 'shunguang', 'remiel', 'kafka', 'velina']) {
  assert.ok(productionAgents[agentId].variants[0].benchmarkText.includes(fixedAtkLabel),
    agentId + ' benchmark must disclose the fixed +1000 ATK model assumption');
}
assert.ok(productionAgents.miyabi.variants.every(variant => variant.benchmarkText.includes(fixedAtkLabel)),
  'All Miyabi variants using the fixed +1000 ATK formula must disclose the assumption');

const attackConfigStart = html.indexOf('const ATTACK_CONFIGS =');
const attackConfigEnd = html.indexOf('];', attackConfigStart) + 2;
assert.ok(attackConfigStart >= 0 && attackConfigEnd > attackConfigStart,
  'Production ATTACK_CONFIGS must be locatable');
const attackConfigs = new Function(html.slice(attackConfigStart, attackConfigEnd) + '\nreturn ATTACK_CONFIGS;')();
const attack54Totals = attackConfigs.map(config =>
  [...config.sub.matchAll(/(\d+)(?=暴率|暴傷|大攻|小攻|穿透值)/g)]
    .map(match => Number(match[1])).reduce((sum, value) => sum + value, 0)
);
assert.equal(attackConfigs.length, 14);
assert.deepEqual(attack54Totals.filter(total => total !== 54), [],
  'All 14 attack configs must have 54 allocated substat rolls');

function extractObject(declaration, nextDeclaration) {
  const declarationStart = html.indexOf(declaration);
  const objectStart = html.indexOf('{', declarationStart);
  const objectEnd = html.indexOf(nextDeclaration, objectStart);
  assert.ok(declarationStart >= 0 && objectStart > declarationStart && objectEnd > objectStart,
    'Could not locate ' + declaration);
  const close = html.lastIndexOf('}', objectEnd);
  return new Function('return (' + html.slice(objectStart, close + 1) + ');')();
}
const rankSectionStart = html.indexOf('const W0_RANK_SHIFTS =');
const rankSectionEnd = html.indexOf('const W0_ALTERNATIVES =', rankSectionStart);
const rankSection = html.slice(rankSectionStart, rankSectionEnd);
const rankAgents = [...rankSection.matchAll(/^\s{6}([a-z0-9_]+): \{/gm)];
const weaponShifts = extractObject('const WENGINE_STAT_SHIFTS =', 'const W0_RANK_SHIFTS =');
const alternatives = extractObject('const W0_ALTERNATIVES =', 'function getW0F2PDefault(');
assert.ok(alternatives.orphie.sRank.why.includes('+24% 暴率') && alternatives.orphie.sRank.why.includes('+50% 暴傷'),
  'Heartstring Nocturne must disclose both 24% CRIT Rate and 50% CRIT DMG');
const rankShiftStart = html.indexOf('const W0_RANK_SHIFTS =');
const rankShiftEnd = html.indexOf('const W0_ALTERNATIVES =', rankShiftStart);
const rankShifts = new Function(html.slice(rankShiftStart, rankShiftEnd) + '\nreturn W0_RANK_SHIFTS;')();
assert.ok(alternatives.rina.sRank.name.includes('未核定'),
  'Rina W0 must not present her own signature W-Engine as an S-rank substitute');
assert.ok(alternatives.rina.sRank.why.includes('不可同時列為 W0 替代'),
  'Rina W0 S-rank alternative must explicitly disclose the signature conflict');
assert.deepEqual(rankShifts.rina.sRank.changes, {},
  'Rina W0 S-rank remains unscored until a genuine non-signature S-rank weapon is validated');
assert.ok(rankShifts.rina.sRank.msg.includes('未核定'),
  'Rina W0 S-rank score note must disclose that the mapping is not verified');
assert.ok(alternatives.rina.aRank.why.includes('20% 穿透率'),
  'Rina Slice of Time alternative must state its actual Lv.60 PEN Ratio substat');
assert.ok(!alternatives.rina.aRank.why.includes('24% 穿透率'),
  'Rina Slice of Time must not inherit Weeping Cradle\'s 24% PEN Ratio value');
assert.equal(rankShifts.rina.aRank.changes.pen_p, -4,
  'Rina W0 A-rank mapping must convert 24% signature PEN to 20% Slice of Time PEN');
assert.deepEqual(rankShifts.yixuan.sRank.changes, {},
  'Yixuan Kraken’s Cradle S-rank must not inherit the generic weapon fallback as an exact delta');
assert.deepEqual(rankShifts.yixuan.aRank.changes, {},
  'Yixuan Radiowave Journey A-rank must not inherit the generic weapon fallback as an exact delta');
assert.ok(rankShifts.yixuan.sRank.msg.includes('差值未核定') && rankShifts.yixuan.aRank.msg.includes('差值未核定'),
  'Both Yixuan W0 tiers must explicitly disclose their unverified weapon-specific score mappings');
assert.ok(alternatives.yixuan.sRank.why.includes('713') && alternatives.yixuan.sRank.why.includes('50% 以下'),
  'Yixuan S-rank Kraken’s Cradle alternative must disclose its actual base ATK and conditional CRIT passive');
assert.ok(alternatives.yixuan.aRank.why.includes('594') && alternatives.yixuan.aRank.why.includes('+384'),
  'Yixuan A-rank Radiowave Journey alternative must disclose its Lv.60 base ATK and max Sheer Force passive');
assert.deepEqual(rankShifts.miyabi.sRank.changes, { atk: -30, cd: -50 },
  'Miyabi W0 S-rank Heartstring must preserve equal CRIT Rate, remove its ineligible CRIT DMG passive, and map the 30 ATK base-stat gap');
assert.deepEqual(rankShifts.miyabi.aRank.changes, { atk: -149, cr: -24, cd: -50, ap: 75 },
  'Miyabi W0 A-rank Electro-Lip Gloss must map Lv.60 base ATK, CRIT, CRIT DMG and Anomaly Proficiency deltas');
assert.ok(rankShifts.miyabi.aRank.msg.includes('不折入局外面板差值'),
  'Miyabi conditional Electro-Lip Gloss combat passive must not be represented as an out-of-combat panel stat');
assert.ok(alternatives.miyabi.sRank.why.includes('不能計入其 +50% 暴傷'),
  'Miyabi Heartstring alternative must disclose its specialty-ineligible passive');
assert.deepEqual(rankShifts.orphie.sRank.changes, { er: -0.94, cr: 4, cd: 50 },
  'Orphie Heartstring W0 mapping must add 4 CRIT Rate and 50 CRIT DMG while removing 0.94 ER');
assert.equal(rankShifts.orphie.sRank.combatChanges.defIgnore, -0.30,
  'Orphie W0 must still remove the signature 30% Aftershock DEF ignore');
assert.ok(rankShifts.orphie.sRank.msg.includes('暴傷增加 50%'),
  'Orphie W0 note must describe the positive Heartstring CRIT DMG delta');
const missingRankSpecificAgents = Object.keys(alternatives).filter(agentId => !rankAgents.some(match => match[1] === agentId));
const missingRankWithAgentFallback = missingRankSpecificAgents.filter(agentId => !!weaponShifts[agentId]);
const missingRankWithoutAgentFallback = missingRankSpecificAgents.filter(agentId => !weaponShifts[agentId]);
const tierPairs = Object.keys(alternatives).flatMap(agentId =>
  ['sRank', 'aRank', 'f2pRank'].map(tier => ({ agentId, tier }))
);
const rankSpecificTierPairs = tierPairs.filter(({ agentId, tier }) => !!rankShifts[agentId]?.[tier]);
const agentFallbackPairs = tierPairs.filter(({ agentId, tier }) =>
  !rankShifts[agentId]?.[tier] && !!weaponShifts[agentId]
);
const noDeltaPairs = tierPairs.filter(({ agentId, tier }) =>
  !rankShifts[agentId]?.[tier] && !weaponShifts[agentId]
);
assert.equal(Object.keys(alternatives).length, 60, 'Every production Agent must expose a W0 weapon alternative');
assert.equal(rankAgents.length, 26, 'Exact character × weapon tier deltas must be counted explicitly');
assert.equal(missingRankSpecificAgents.length, 34, 'Unverified tier fallbacks must not be silently treated as exact');
assert.equal(missingRankWithAgentFallback.length, 26, 'Agent-level weapon fallback coverage must remain explicit');
assert.equal(missingRankWithoutAgentFallback.length, 8, 'No-delta fallbacks must remain explicit');
assert.equal(tierPairs.length, 180, 'All 60 Agents must be checked across three selectable weapon tiers');
assert.equal(rankSpecificTierPairs.length, 66, 'Only explicitly configured Agent × weapon tiers count as rank-specific; this does not imply external in-game validation');
assert.equal(agentFallbackPairs.length, 90, 'Missing tiers using Agent-level weapon deltas must be counted as estimates');
assert.equal(noDeltaPairs.length, 24, 'Missing tiers without numeric deltas must be counted separately');
const combatDeltaEntries = Object.entries(rankShifts).flatMap(([agentId, tiers]) =>
  Object.entries(tiers).filter(([, entry]) => !!entry.combatChanges).map(([tier, entry]) => ({ agentId, tier, changes: entry.combatChanges }))
);
assert.equal(combatDeltaEntries.length, 4, 'All Cissia weapon tiers must declare their combat-stat delta');
assert.ok(combatDeltaEntries.every(({ changes }) =>
  Object.keys(changes).every(key => ['crIn', 'cdIn', 'defIgnore'].includes(key) && Number.isFinite(changes[key]))
), 'Combat deltas must use supported finite combat-bonus keys');
const agentStart = html.indexOf('function getCritRateStatusNote(');
const agentEnd = html.indexOf('const ROLES =', agentStart);
const AGENTS = new Function('currentLang', html.slice(agentStart, agentEnd) + '\nreturn AGENTS;')('zh-TW');
let checkedRankDeltaKeys = 0;
let checkedWeaponDeltaKeys = 0;
const invalidDeltaKeys = [];
for (const [agentId, agent] of Object.entries(AGENTS)) {
  for (const variant of agent.variants) {
    const fieldKeys = new Set(variant.fields.map(field => field.key));
    const rankIndex = rankAgents.findIndex(match => match[1] === agentId);
    if (rankIndex >= 0) {
      const blockStart = rankAgents[rankIndex].index;
      const blockEnd = rankAgents[rankIndex + 1]?.index ?? rankSection.length;
      const agentBlock = rankSection.slice(blockStart, blockEnd);
      const changeBlocks = [...agentBlock.matchAll(/(sRank|aRank|f2pRank): \{ changes: \{([^}]*)\}/g)];
      for (const [, tier, changes] of changeBlocks) {
        const keys = [...changes.matchAll(/([a-z_]+):/g)].map(match => match[1]);
        for (const key of keys) {
          checkedRankDeltaKeys++;
          if (!fieldKeys.has(key)) invalidDeltaKeys.push(agentId + ':' + variant.id + ':' + tier + ':' + key);
        }
      }
    }
    if (weaponShifts[agentId]) {
      for (const key of Object.keys(weaponShifts[agentId](0)?.changes || {})) {
        checkedWeaponDeltaKeys++;
        if (!fieldKeys.has(key)) invalidDeltaKeys.push(agentId + ':' + variant.id + ':weapon:' + key);
      }
    }
  }
}
assert.deepEqual(invalidDeltaKeys, [],
  'Every production W0 rank / weapon delta must map to a real field in every agent variant');
assert.ok(checkedRankDeltaKeys > 0 && checkedWeaponDeltaKeys > 0,
  'W0 delta inventory checks must cover rank presets and weapon-specific shifts');
const caesarBlock = rankSection.slice(rankSection.indexOf('caesar: {'), rankSection.indexOf('roxy: {', rankSection.indexOf('caesar: {')));
assert.ok(caesarBlock.includes('f2pRank: { changes: { imp: -18 }'),
  'Caesar F2P W0 shift must not carry an unused HP delta absent from its scored fields');

console.log('PASS: 4 W0 mapping scenarios, 1 non-W0 control, 60 alternatives / 26 Agents with tier tables / 69 explicit rank-specific tier entries / 111 fallback tiers; all 60 delta sets are field-compatible across every variant; 18 empty-delta entries remain explicitly disclosed (96 Agent-level / 24 no-delta), 34 Agents without tier tables (26 Agent-level / 8 no-delta), ' + checkedRankDeltaKeys + ' rank delta keys, ' + checkedWeaponDeltaKeys + ' weapon delta keys, ' + productionW0Calls + ' production W0 tier/variant score calls, Orphie ER→ATK / Cissia ER→DEF fixtures, actual-versus-equivalent W0 ER notes, fixed +1000 ATK disclosure, Cissia and Orphie W0 combat DEF-ignore deltas, 14 attack configs × 54-roll arithmetic, 164 assertions.');
