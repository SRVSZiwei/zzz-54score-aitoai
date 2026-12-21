#!/usr/bin/env node
/**
 * v71 HTML save-guard and manual-input compatibility regression checks.
 * Run from repository root:
 *   node docs/testing/2026-12-19-v71-wp07-html-save-guard-static-tests.mjs
 *
 * Compiles inline JavaScript and executes production sanitizers / compatibility
 * helpers with synthetic inputs. Not a substitute for browser or Windows tests.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';

const htmlPath = 'shared/app/ZZZ54Score_v70_Source.html';
const html = fs.readFileSync(htmlPath, 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1])
  .filter(body => body.trim());

assert.ok(scripts.length > 0, 'Expected inline application scripts');
scripts.forEach((body, index) => {
  assert.doesNotThrow(() => new Function(body), 'Inline script ' + index + ' must parse');
});

const helperMatch = html.match(/function sanitizeTeamSlots\(rawSlots\) \{[\s\S]*?\n    \}/);
assert.ok(helperMatch, 'Production sanitizeTeamSlots function must exist');
const buildHelper = new Function('AGENTS', 'return (' + helperMatch[0] + ');');
const sanitizeTeamSlots = buildHelper({ alpha: {}, beta: {}, gamma: {} });

const sharedHelperStart = html.indexOf('function getCritRateStatusNote(');
const helperStart = html.indexOf('function makeAttackAgent(');
const agentEnd = html.indexOf('const ROLES =', helperStart);
assert.ok(sharedHelperStart >= 0 && helperStart > sharedHelperStart && agentEnd > helperStart,
  'Production CRIT helpers, AGENTS factories and generated agent configs must be locatable');
const agentSource = html.slice(sharedHelperStart, agentEnd);
const AGENTS = new Function('currentLang', agentSource + '\nreturn AGENTS;')('zh-TW');
const critHelperStart = html.indexOf('function getCritRateStatusNote(');
const critHelperEnd = html.indexOf('\n    }', critHelperStart) + 6;
assert.ok(critHelperStart >= 0 && critHelperEnd > critHelperStart,
  'Shared CRIT status helper must exist');
const getCritRateStatusNote = new Function(
  'return (' + html.slice(critHelperStart, critHelperEnd) + ');'
)();
const critUnderNote = getCritRateStatusNote(84.9, 15, 85);
const critExactNote = getCritRateStatusNote(85, 15, 85);
const critOverNote = getCritRateStatusNote(87, 15, 85);
assert.ok(critUnderNote.includes('未暴擊風險'), 'CRIT below 100% must warn about missed critical hits');
assert.ok(critExactNote.includes('正好 100%'), 'CRIT at 100% must be described as exact');
assert.ok(critOverNote.includes('超出 100%') && critOverNote.includes('不會直接扣分'),
  'CRIT over 100% must explain overflow without inventing a score penalty');
assert.ok(getCritRateStatusNote(99.9, 0.1, 99.9).includes('正好 100%'),
  'One-decimal floating point sums must not misclassify an exact 100% threshold');

const variantCritNotes = [
  'getCritRateStatusNote(v.cr, 12, 88)',
  'getCritRateStatusNote(v.cr, 27, 73)',
  'getCritRateStatusNote(v.cr, 32, 68)',
  'getCritRateStatusNote(v.cr, 42, 58)',
  'getCritRateStatusNote(v.cr, crInBonus, targetCr)',
  'getCritRateStatusNote(v.cr, 50, 50)',
  'getCritRateStatusNote(v.cr, 24, 76)',
  'getCritThresholdStatusNote(v.cr, 44, 200, \'二次銳暴率\')',
  'getCritThresholdStatusNote(v.cr, 43, 200, \'二次銳暴率\')',
  '超出|超額',
  '局外 50.6% 對應進戰 100.6%',
  '局外 43.4% 對應進戰 100.4%',
  '局外74.6%加進戰25%為99.6%',
  '進戰為99.0%，仍差1.0%',
  '局外33.8%對應進戰99.8%',
  '局外80.2%對應進戰100.2%',
];
variantCritNotes.forEach(token => assert.ok(html.includes(token), 'Missing CRIT helper use: ' + token));
const sharedCritStatusCases = 7;

const critThresholdStart = html.indexOf('function getCritThresholdStatusNote(');
const critThresholdEnd = html.indexOf('\n    }', critThresholdStart) + 6;
assert.ok(critThresholdStart >= 0 && critThresholdEnd > critThresholdStart,
  'Generic CRIT conversion threshold helper must exist');
const getCritThresholdStatusNote = new Function(
  'return (' + html.slice(critThresholdStart, critThresholdEnd) + ');'
)();
assert.ok(getCritThresholdStatusNote(154.5, 44, 200, '二次銳暴率').includes('還差 1.5%'),
  '198.5% must not be described as reaching a 200% cap');
assert.ok(getCritThresholdStatusNote(156, 44, 200, '二次銳暴率').includes('正好達到 200%'),
  'Exactly 200% must be described accurately');
assert.ok(getCritThresholdStatusNote(157, 44, 200, '二次銳暴率').includes('超額不增加轉化收益'),
  'Over 200% must explain that excess has no conversion benefit');
assert.ok(getCritThresholdStatusNote(199.9, 0.1, 200, '二次銳暴率').includes('正好達到 200%'),
  'One-decimal sums must not misclassify an exact 200% conversion threshold');
const sharpCritCases = 4;

const attackFactoryStart = html.indexOf('function makeAttackAgent(');
const attackFactoryEnd = html.indexOf('function makeAnomalyAgent(', attackFactoryStart);
assert.ok(attackFactoryStart >= 0 && attackFactoryEnd > attackFactoryStart,
  'Production attack-agent factory must be locatable');
const modelAssumptionStart = html.indexOf('const MODEL_FIXED_ATK_ASSUMPTION_LABEL =');
const modelAssumptionEnd = html.indexOf(';', modelAssumptionStart) + 1;
assert.ok(modelAssumptionStart >= 0 && modelAssumptionEnd > modelAssumptionStart,
  'Production fixed-ATK assumption label must be locatable');
const makeAttackAgent = new Function('cfg', 'currentLang', 'MODEL_FIXED_ATK_ASSUMPTION_LABEL',
  html.slice(critHelperStart, critHelperEnd) +
  html.slice(modelAssumptionStart, modelAssumptionEnd) +
  html.slice(attackFactoryStart, attackFactoryEnd) + '\nreturn makeAttackAgent(cfg);');
const attackFixture = {
  name: 'Crit fixture', tag: 'fixture', role: '強攻', accent: 'blue', crIn: 15,
  discs: [], tier: 'T0', label: 'fixture', sub: '', reason: '',
  atk: 3000, cr: 85, cd: 200, pen: 20, cdIn: 40, isPen5: false,
};
// The label affects benchmark display only; the isolated score fixture supplies an empty label.
const attackScore = makeAttackAgent(attackFixture, 'zh-TW', '').variants[0].score;
const critAtCap = attackScore({ atk: 3000, cr: 85, cd: 200, pen: 20 });
const critUnder = attackScore({ atk: 3000, cr: 84.9, cd: 200, pen: 20 });
const critOver = attackScore({ atk: 3000, cr: 87, cd: 200, pen: 20 });
assert.ok(critUnder.notes.some(note => note.includes('尚未達 100%') && note.includes('未暴擊風險')),
  'Below 100% in-combat CRIT must warn about missed critical hits');
assert.ok(critAtCap.notes.some(note => note.includes('正好 100%')),
  'Exactly 100% in-combat CRIT must be described accurately');
assert.ok(critOver.notes.some(note => note.includes('超出 100%') && note.includes('不會直接扣分')),
  'CRIT overflow must be disclosed without claiming a direct score penalty');
assert.equal(critOver.pct, critAtCap.pct,
  'CRIT above 100% must not score above the capped 100% rate');
const critTruthCases = 4;

const effectiveVariantStart = html.indexOf('function getEffectiveVariant(');
const effectiveVariantEnd = html.indexOf('\n    }', effectiveVariantStart) + 6;
assert.ok(effectiveVariantStart >= 0 && effectiveVariantEnd > effectiveVariantStart,
  'Production getEffectiveVariant mapper must exist');
const fixtureBaseVariant = {
  id: 'base',
  fields: [{ key: 'atk', maxVal: 100, step: 1, placeholder: '100' }],
  score: values => ({
    pct: values.atk,
    notes: ['threshold evaluated at ' + values.atk],
    bars: [{ name: 'Attack', cur: values.atk, max: 100 }]
  })
};
const fixtureState = {
  raterW0Tier: 'custom',
  raterW0Custom: { presetName: 'fixture weapon', deltas: { atk: -10 } }
};
const fixtureGetEffectiveVariant = new Function(
  'AGENTS', 'state', 'W0_RANK_SHIFTS', 'MINDSCAPE_STAT_SHIFTS',
  'WENGINE_STAT_SHIFTS', 'currentLang', 'localizeText',
  html.slice(effectiveVariantStart, effectiveVariantEnd) + '\nreturn getEffectiveVariant;'
)(
  { fixture: { variants: [fixtureBaseVariant] } },
  fixtureState,
  {},
  {},
  {},
  'zh-TW',
  value => value
);
const fixtureW0Variant = fixtureGetEffectiveVariant('fixture', 0, 0, 0);
const fixtureW0Result = fixtureW0Variant.score({ atk: 90 });
assert.equal(fixtureW0Variant.fields[0].maxVal, 90, 'W0 field cap must reflect the selected weapon delta');
assert.equal(fixtureW0Result.w0Audit.actualValues.atk, 90, 'W0 audit must preserve the actual entered stat');
assert.equal(fixtureW0Result.w0Audit.equivalentValues.atk, 100, 'W0 score mapping must retain the 0+1-equivalent value');
assert.equal(fixtureW0Result.bars[0].cur, 90, 'W0 progress bars must show the actual entered stat');
assert.equal(fixtureW0Result.bars[0].max, 90, 'W0 progress bars must use the adjusted W0 target');
assert.ok(fixtureW0Result.notes[0].includes('實際的局外面板') &&
  fixtureW0Result.notes[0].includes('0+1 等效基準值'),
  'W0 notes must explicitly distinguish actual stats from score-equivalent thresholds');
assert.deepEqual(fixtureW0Result.w0Audit.adjustedKeys, ['atk'],
  'W0 audit metadata must identify the fields transformed by the selected weapon');
const w0MappingCases = 6;


const compatibilityStart = html.indexOf('function canPreserveSameAgentVariantValues(');
const compatibilityEnd = html.indexOf('\n    }', compatibilityStart) + 6;
assert.ok(compatibilityStart >= 0 && compatibilityEnd > compatibilityStart,
  'Production variant compatibility helper must exist');
const canPreserve = new Function('AGENTS',
  'return (' + html.slice(compatibilityStart, compatibilityEnd) + ');')(AGENTS);
for (const [agent, from, to] of [
  ['miyabi', 0, 1], ['miyabi', 1, 0], ['yixuan', 0, 1], ['yixuan', 1, 0],
]) {
  assert.equal(canPreserve(agent, from, to), true, agent + ' compatible M variant transition');
}
assert.equal(canPreserve('miyabi', 0, 8), false, 'Invalid variant must not preserve values');
const compatibleVariantCases = 4;

const persistenceStart = html.indexOf('function syncDesktopDiskSave()');
const persistenceEnd = html.indexOf('let isBootstrapping = true;', persistenceStart);
assert.ok(persistenceStart >= 0 && persistenceEnd > persistenceStart,
  'Production native/linked persistence queue functions must be locatable');
const persistenceSource = html.slice(persistenceStart, persistenceEnd);

function makeFlushHarness(options) {
  const state = { nativeWrites: 0, linkedWrites: 0, cleared: [], timers: [], toasts: [] };
  const nativeApi = {
    write_save: async function () {
      state.nativeWrites += 1;
      return options.nativeFail ? false : true;
    },
  };
  const linkedHandle = {
    createWritable: async function () {
      return {
        write: async function () {
          state.linkedWrites += 1;
          if (options.linkedFail) throw new Error('synthetic linked write failure');
        },
        close: async function () {},
        abort: async function () {},
      };
    },
  };
  const deps = {
    window: {
      pywebview: { api: nativeApi },
      addEventListener: function (name, callback) { state.listeners = state.listeners || {}; state.listeners[name] = callback; },
    },
    isViewingSharedSnapshot: !!options.snapshot,
    boxStorageReadBlocked: !!options.blocked,
    notesStorageReadBlocked: false,
    portraitsStorageReadBlocked: false,
    prefsStorageReadBlocked: false,
    boxStorageRecoveryWarned: false,
    desktopDiskSaveWarned: false,
    linkedFileSaveWarned: false,
    desktopDiskSaveLastOk: true,
    linkedFileSaveLastOk: true,
    desktopDiskSaveChain: Promise.resolve(),
    linkedFileSaveChain: Promise.resolve(),
    linkedFileHandle: linkedHandle,
    fileSaveTimer: null,
    setTimeout: function (callback) { state.timers.push(callback); return 42; },
    clearTimeout: function (id) { state.cleared.push(id); },
    showShareToast: function (message) { state.toasts.push(message); },
    currentLang: 'zh-TW',
    localizeText: function (message) { return message; },
    buildFullDesktopPayload: function () { return { box: { synthetic: true } }; },
  };
  const factory = new Function('deps',
    'const {window,isViewingSharedSnapshot,boxStorageReadBlocked,notesStorageReadBlocked,portraitsStorageReadBlocked,prefsStorageReadBlocked,boxStorageRecoveryWarned}=deps;' +
    'let {desktopDiskSaveWarned,linkedFileSaveWarned,desktopDiskSaveLastOk,linkedFileSaveLastOk,desktopDiskSaveChain,linkedFileSaveChain,linkedFileHandle,fileSaveTimer}=deps;' +
    'const {setTimeout,clearTimeout,showShareToast,currentLang,localizeText,buildFullDesktopPayload}=deps;' +
    persistenceSource +
    'return {flushPendingSaves,getStatus:function(){return {desktopDiskSaveLastOk,linkedFileSaveLastOk};}};');
  return { api: factory(deps), state: state };
}

const flushSuccess = makeFlushHarness({});
assert.equal(await flushSuccess.api.flushPendingSaves(), true, 'Native and linked flush success');
assert.equal(flushSuccess.state.nativeWrites, 1);
assert.equal(flushSuccess.state.linkedWrites, 1);
const flushNativeFailure = makeFlushHarness({ nativeFail: true });
assert.equal(await flushNativeFailure.api.flushPendingSaves(), false, 'Native write failure blocks close');
const flushLinkedFailure = makeFlushHarness({ linkedFail: true });
assert.equal(await flushLinkedFailure.api.flushPendingSaves(), false, 'Linked write failure blocks close');
const flushBlocked = makeFlushHarness({ blocked: true });
assert.equal(await flushBlocked.api.flushPendingSaves(), true, 'Corruption guard does not issue overwrite writes');
assert.equal(flushBlocked.state.nativeWrites + flushBlocked.state.linkedWrites, 0);
const flushSnapshot = makeFlushHarness({ snapshot: true });
assert.equal(await flushSnapshot.api.flushPendingSaves(), true, 'Shared snapshot close does not write player data');
assert.equal(flushSnapshot.state.nativeWrites + flushSnapshot.state.linkedWrites, 0);
const flushCases = 5;

const validatorsStart = html.indexOf('function isValidBoxData(');
const validatorsEnd = html.indexOf('function sanitizeNotesData(', validatorsStart);
assert.ok(validatorsStart >= 0 && validatorsEnd > validatorsStart,
  'Production player-data section validators must exist');
const validatorSource = html.slice(validatorsStart, validatorsEnd);
const validators = new Function('AGENTS', 'sanitizeTeamSlots',
  validatorSource + '\nreturn { isValidBoxData, isValidNotesData, isValidPortraitsData, isValidPrefsData, isValidDesktopPayload, isValidW0ByVariant };'
)(AGENTS, sanitizeTeamSlots);
const presetsStart = html.indexOf('const W0_CUSTOM_PRESETS = {');
const presetsEnd = html.indexOf('\n    };', presetsStart);
assert.ok(presetsStart >= 0 && presetsEnd > presetsStart, 'W0 preset table must be locatable');
const W0_CUSTOM_PRESETS = new Function('return (' +
  html.slice(html.indexOf('{', presetsStart), presetsEnd + 6) + ');')();
const w0HelperStart = html.indexOf('function getW0ContextKey(');
const w0HelperEnd = html.indexOf('// 0+0 ~ 6+5', w0HelperStart);
assert.ok(w0HelperStart >= 0 && w0HelperEnd > w0HelperStart, 'Per-variant W0 helper functions must exist');
const w0State = {
  agent: 'miyabi', variantIdx: 0, raterW0Tier: 'f2pRank',
  raterW0Custom: { preset: '', presetName: '', deltas: {} },
  raterW0ByVariant: {},
};
let w0SaveCalls = 0;
const w0Helpers = new Function('state', 'AGENTS', 'W0_CUSTOM_PRESETS', 'savePrefs',
  html.slice(w0HelperStart, w0HelperEnd) +
  '\nreturn { getW0ContextKey, activateW0Variant, saveW0VariantSettings };'
)(w0State, AGENTS, W0_CUSTOM_PRESETS, function () { w0SaveCalls += 1; });
w0State.raterW0Tier = 'custom';
w0State.raterW0Custom = { preset: '', presetName: 'Manual', deltas: { ap: 45 } };
assert.equal(w0Helpers.saveW0VariantSettings(), true);
w0State.agent = 'yixuan';
w0State.variantIdx = 0;
w0Helpers.activateW0Variant();
assert.equal(w0State.raterW0Tier, 'f2pRank', 'W0 settings must not leak to another agent');
w0State.agent = 'miyabi';
w0State.variantIdx = 0;
w0Helpers.activateW0Variant();
assert.equal(w0State.raterW0Custom.deltas.ap, 45, 'W0 settings restore for the same agent and variant');
w0State.variantIdx = 1;
w0Helpers.activateW0Variant();
assert.equal(w0State.raterW0Tier, 'f2pRank', 'W0 settings remain isolated by variant');
assert.equal(w0SaveCalls, 1);
w0State.agent = 'zhao';
w0State.variantIdx = 0;
w0State.raterW0Tier = 'custom';
w0State.raterW0Custom = {
  preset: 'tusks_of_fury', presetName: 'Test preset', deltas: { imp: 0 },
};
assert.equal(w0Helpers.saveW0VariantSettings(), true);
assert.equal(Object.hasOwn(w0State.raterW0ByVariant['zhao::m0'].custom.deltas, 'imp'), false,
  'Role preset fields absent from the active variant must not poison the saved prefs schema');
assert.equal(validators.isValidW0ByVariant(w0State.raterW0ByVariant), true,
  'Saved W0 map must pass its own exact-variant schema validator');
const w0PresetCompatibilityCases = 2;
const w0MapValid = validators.isValidW0ByVariant({
  'miyabi::m0': { tier: 'custom', custom: { preset: '', presetName: 'Manual', deltas: { ap: 45 } } },
});
assert.equal(w0MapValid, true);
assert.equal(validators.isValidW0ByVariant({ 'unknown::m0': { tier: 'custom' } }), false);
assert.equal(validators.isValidW0ByVariant({ 'miyabi::m0': { tier: 'custom', custom: { deltas: { future: 45 } } } }), false);
const miyabiM0Keys = new Set(AGENTS.miyabi.variants.find(v => v.id === 'm0').fields.map(field => field.key));
const foreignVariantKey = Object.values(AGENTS).flatMap(agent =>
  (agent.variants || []).flatMap(variant => (variant.fields || []).map(field => field.key))
).find(key => !miyabiM0Keys.has(key));
if (foreignVariantKey) {
  assert.equal(validators.isValidW0ByVariant({
    'miyabi::m0': { tier: 'custom', custom: { deltas: { [foreignVariantKey]: 45 } } },
  }), false, 'W0 deltas must be valid for the exact agent variant');
}
const w0IsolationCases = 7;

const remielNotes = (values) => AGENTS.remiel.variants[0].score(values).notes;
const remielLowAp = remielNotes({ atk: 3997, ap: 0, pen: 54 });
assert.ok(remielLowAp.some(note => note.includes('異常精通 0') && note.includes('尚有空間')));
assert.ok(remielLowAp.some(note => note.includes('穿透值已達 54')));
const remielOverAtk = remielNotes({ atk: 4001, ap: 574, pen: 54 });
assert.ok(remielOverAtk.some(note => note.includes('已超過 4,000 核心上限')));
assert.ok(remielOverAtk.some(note => note.includes('異常精通已達 574')));
assert.ok(remielOverAtk.some(note => note.includes('穿透值已達 54')));
const kafkaApOnly = AGENTS.kafka.variants[0].score({ atk: 2999, ap: 518, er: 1.2, pen: 54 }).notes;
assert.ok(kafkaApOnly.some(note => note.includes('異常精通已達前瞻參考基準 518')));
assert.ok(kafkaApOnly.some(note => note.includes('尚有空間') && note.includes('2.16')));
const kafkaErOnly = AGENTS.kafka.variants[0].score({ atk: 2999, ap: 0, er: 2.16, pen: 54 }).notes;
assert.ok(kafkaErOnly.some(note => note.includes('異常精通 0')));
assert.ok(kafkaErOnly.some(note => note.includes('能量自動回復已達前瞻參考基準 2.16')));
const astraAtkOnly = AGENTS.astra.variants[0].score({ atk: 3429, er: 0, cr: 0, cd: 0 }).notes;
assert.ok(astraAtkOnly.some(note => note.includes('吃滿 +1,200 攻擊增益')));
assert.ok(astraAtkOnly.some(note => note.includes('尚未達 2.40')));
const astraErOnly = AGENTS.astra.variants[0].score({ atk: 0, er: 2.4, cr: 0, cd: 0 }).notes;
assert.ok(astraErOnly.some(note => note.includes('尚未達 3,429')));
assert.ok(astraErOnly.some(note => note.includes('已達 2.40')));
const robinHpOnly = AGENTS.robin.variants[0].score({ hp: 26000, er: 0, cr: 0, cd: 0 }).notes;
assert.ok(robinHpOnly.some(note => note.includes('生命已達 26,000')));
assert.ok(robinHpOnly.some(note => note.includes('尚未達 1.92')));
const robinErOnly = AGENTS.robin.variants[0].score({ hp: 0, er: 1.92, cr: 0, cd: 0 }).notes;
assert.ok(robinErOnly.some(note => note.includes('未達 26,000')));
assert.ok(robinErOnly.some(note => note.includes('能量自動回復已達 1.92')));
const lucyAtkOnly = AGENTS.lucy.variants[0].score({ atk: 2500, er: 0, cr: 0 }).notes;
assert.ok(lucyAtkOnly.some(note => note.includes('攻擊力已達 2,500')));
assert.ok(lucyAtkOnly.some(note => note.includes('尚未達 2.50')));
const lucyErOnly = AGENTS.lucy.variants[0].score({ atk: 0, er: 2.5, cr: 0 }).notes;
assert.ok(lucyErOnly.some(note => note.includes('攻擊力未達 2,500')));
assert.ok(lucyErOnly.some(note => note.includes('已達 2.50')));
const pulchraCritOnly = AGENTS.pulchra.variants[0].score({ cr: 50, imp: 0, atk: 0 }).notes;
assert.ok(pulchraCritOnly.some(note => note.includes('已達 50% 山大王')));
assert.ok(pulchraCritOnly.some(note => note.includes('衝擊力 0')));
const pulchraImpactOnly = AGENTS.pulchra.variants[0].score({ cr: 0, imp: 168, atk: 0 }).notes;
assert.ok(pulchraImpactOnly.some(note => note.includes('尚未達 50%')));
assert.ok(pulchraImpactOnly.some(note => note.includes('衝擊力已達 168')));
const piperAtGraduation = AGENTS.piper.variants[0].score({ atk: 2550, ap: 344, pen: 27 }).notes;
assert.ok(piperAtGraduation.some(note => note.includes('80% 大畢業參考區間') && note.includes('尚未到極限 430')));
const piperAtCap = AGENTS.piper.variants[0].score({ atk: 2550, ap: 430, pen: 27 }).notes;
assert.ok(piperAtCap.some(note => note.includes('已達 30 詞理論參考上限 430')));
const piperBelowGraduation = AGENTS.piper.variants[0].score({ atk: 2550, ap: 343, pen: 27 }).notes;
assert.ok(piperBelowGraduation.some(note => note.includes('距離大畢業參考線 344')));
const compoundThresholdCases = 22;

let runtimeAgentCount = 0;
let runtimeVariantCount = 0;
let runtimeFieldCount = 0;
let runtimeScoreChecks = 0;
for (const [agentId, agent] of Object.entries(AGENTS)) {
  runtimeAgentCount += 1;
  for (const variant of agent.variants || []) {
    runtimeVariantCount += 1;
    runtimeFieldCount += (variant.fields || []).length;
    for (const mode of ['zero', 'max']) {
      const values = Object.fromEntries((variant.fields || []).map(field => [
        field.key, mode === 'zero' ? 0 : field.maxVal,
      ]));
      const result = variant.score(values);
      runtimeScoreChecks += 1;
      assert.ok(Number.isFinite(result.pct),
        agentId + '/' + variant.id + ' ' + mode + ' score must be finite');
      if (mode === 'max') {
        assert.ok(Math.abs(result.pct - 100) <= 0.05,
          agentId + '/' + variant.id + ' theoretical max fields must normalize to 100%');
      }
      assert.ok(Array.isArray(result.notes),
        agentId + '/' + variant.id + ' ' + mode + ' notes must be an array');
      for (const bar of result.bars || []) {
        assert.ok(Number.isFinite(bar.cur) && Number.isFinite(bar.max),
          agentId + '/' + variant.id + ' ' + mode + ' bar values must be finite');
      }
    }
  }
}
assert.equal(runtimeAgentCount, 60, 'Runtime AGENTS count changed; refresh the inventory baseline');
assert.equal(runtimeVariantCount, 62, 'Runtime variant count changed; refresh the inventory baseline');
assert.equal(runtimeFieldCount, 245, 'Runtime field-instance count changed; refresh the inventory baseline');
assert.equal(runtimeScoreChecks, 124, 'Each variant must pass zero/max score fixtures');
const fullRuntimeSmokeCases = runtimeScoreChecks;

const rollBreakdownStart = html.indexOf('const AGENT_ROLL_BREAKDOWNS =');
const rollObjectStart = html.indexOf('{', rollBreakdownStart);
assert.ok(rollBreakdownStart >= 0 && rollObjectStart > rollBreakdownStart,
  'AGENT_ROLL_BREAKDOWNS source must be locatable');
let rollDepth = 0;
let rollQuote = null;
let rollEscape = false;
let rollObjectEnd = -1;
for (let i = rollObjectStart; i < html.length; i += 1) {
  const ch = html[i];
  if (rollQuote) {
    if (rollEscape) rollEscape = false;
    else if (ch === '\\') rollEscape = true;
    else if (ch === rollQuote) rollQuote = null;
    continue;
  }
  if (ch === "'" || ch === '"' || ch === '`') { rollQuote = ch; continue; }
  if (ch === '{') rollDepth += 1;
  else if (ch === '}') {
    rollDepth -= 1;
    if (rollDepth === 0) { rollObjectEnd = i + 1; break; }
  }
}
assert.ok(rollObjectEnd > rollObjectStart, 'Roll breakdown object must parse');
const rollBreakdowns = new Function('return (' +
  html.slice(rollObjectStart, rollObjectEnd) + ');')();
let rollBreakdownCount = 0;
for (const [agentId, entry] of Object.entries(rollBreakdowns)) {
  rollBreakdownCount += 1;
  const counts = [...entry.text.matchAll(/(\d+)(?=(?:大攻|小攻|大防|小防|大生|小生|暴率|暴傷|暴擊率|暴擊傷害|精通|掌控|穿透值|穿透率|生命|防禦|衝擊力|回能))/g)]
    .map(match => Number(match[1]));
  assert.ok(counts.length > 0, agentId + ' must expose numeric roll breakdown');
  assert.equal(counts.reduce((sum, value) => sum + value, 0), entry.total,
    agentId + ' displayed roll counts must equal its declared total');
  assert.ok(Number.isInteger(entry.total) && entry.total >= 0 && entry.total <= 54,
    agentId + ' roll total must be within the 54-roll cap');
}
assert.equal(rollBreakdownCount, 62, 'Roll breakdown inventory count changed');
const rollArithmeticCases = rollBreakdownCount;

const sectionCases = [
  ['valid minimal desktop payload', validators.isValidDesktopPayload({ box: {} }), true],
  ['valid full desktop payload', validators.isValidDesktopPayload({ version: 'v70', box: {}, notes: {}, portraits: {}, prefs: {}, lang: 'zh-TW' }), true],
  ['unsupported desktop payload version', validators.isValidDesktopPayload({ version: 'v71', box: {} }), false],
  ['valid per-variant W0 save', validators.isValidDesktopPayload({ box: {}, prefs: { w0ByVariant: { 'miyabi::m0': { tier: 'custom', custom: { deltas: { ap: 45 } } } } } }), true],
  ['invalid per-variant W0 save', validators.isValidDesktopPayload({ box: {}, prefs: { w0ByVariant: { 'unknown::m0': { tier: 'custom' } } } }), false],
  ['unknown desktop root field', validators.isValidDesktopPayload({ box: {}, future: true }), false],
  ['invalid desktop notes section', validators.isValidDesktopPayload({ box: {}, notes: [] }), false],
  ['invalid desktop prefs section', validators.isValidDesktopPayload({ box: {}, prefs: { uiFontScale: NaN } }), false],
  ['valid Box', validators.isValidBoxData({ miyabi: { owned: true, pct: 75, m: 2, w: 1 } }), true],
  ['empty Box', validators.isValidBoxData({}), true],
  ['unknown Box agent', validators.isValidBoxData({ future_agent: { owned: true } }), false],
  ['NaN Box percentage', validators.isValidBoxData({ miyabi: { pct: NaN } }), false],
  ['Box percentage over cap', validators.isValidBoxData({ miyabi: { pct: 106 } }), false],
  ['fractional Box mindscape', validators.isValidBoxData({ miyabi: { m: 2.5 } }), false],
  ['Box refinement over cap', validators.isValidBoxData({ miyabi: { w: 6 } }), false],
  ['unknown Box record field', validators.isValidBoxData({ miyabi: { owned: true, future: 1 } }), false],
  ['valid notes', validators.isValidNotesData({ miyabi: 'test note' }), true],
  ['unknown notes agent', validators.isValidNotesData({ future_agent: 'note' }), false],
  ['oversized note', validators.isValidNotesData({ miyabi: 'x'.repeat(501) }), false],
  ['valid portrait', validators.isValidPortraitsData({ miyabi: 'data:image/png;base64,abc' }), true],
  ['invalid portrait data', validators.isValidPortraitsData({ miyabi: 'file:///portrait.png' }), false],
  ['unknown portrait agent', validators.isValidPortraitsData({ future_agent: 'data:image/png;base64,abc' }), false],
  ['valid prefs', validators.isValidPrefsData({ agent: 'miyabi', variantIdx: 0, raterM: 0, raterW: 1, raterStage: 'extreme', view: 'rater' }), true],
  ['unknown prefs field', validators.isValidPrefsData({ agent: 'miyabi', unknown: true }), false],
  ['nonfinite prefs', validators.isValidPrefsData({ uiFontScale: NaN }), false],
  ['orphan variant index', validators.isValidPrefsData({ variantIdx: 1 }), false],
];
for (const [name, actual, expected] of sectionCases) {
  assert.equal(actual, expected, name);
}

const valid = [
  { id: 'alpha', pct: 85, m: 2, w: 1 },
  { id: 'beta', pct: 0, m: 0, w: 0 },
  { id: 'gamma', pct: 105, m: 6, w: 5 },
];
const cases = [
  ['valid slots', valid, true],
  ['wrong slot count', valid.slice(0, 2), false],
  ['unknown agent', [{ ...valid[0], id: 'unknown' }, valid[1], valid[2]], false],
  ['NaN percentage', [{ ...valid[0], pct: NaN }, valid[1], valid[2]], false],
  ['infinite percentage', [{ ...valid[0], pct: Infinity }, valid[1], valid[2]], false],
  ['percentage over cap', [{ ...valid[0], pct: 105.1 }, valid[1], valid[2]], false],
  ['fractional mindscape', [{ ...valid[0], m: 2.5 }, valid[1], valid[2]], false],
  ['refinement over cap', [{ ...valid[0], w: 6 }, valid[1], valid[2]], false],
  ['array slot', [valid[0], [], valid[2]], false],
];
for (const [name, input, expected] of cases) {
  assert.equal(Boolean(sanitizeTeamSlots(input)), expected, name);
}

const preservedSameVariantCalls = html.split("selectAgent(state.agent, state.variantIdx, 'keep')").length - 1;
assert.equal(preservedSameVariantCalls, 8,
  'W selection, W0 actions, language refresh, and native/linked/import rollback preserve panel values');

for (const saveFunction of ['savePrefs', 'saveStorage', 'savePortraits', 'saveNotes']) {
  const start = html.indexOf('function ' + saveFunction + '(');
  const end = html.indexOf('\n    }', start);
  assert.ok(start >= 0 && end > start &&
    html.slice(start, end).includes('storageBlockedWarned = false;'),
  saveFunction + ' must reset the browser storage warning after a successful write');
}
const storageWarningRecoveryCases = 4;
const hydrateStart = html.indexOf('const hydrateFromPywebview = async () => {');
const hydrateEnd = html.indexOf('let pywebviewBootStarted = false;', hydrateStart);
assert.ok(hydrateStart >= 0 && hydrateEnd > hydrateStart,
  'Native hydrate function must remain discoverable');
const hydrateSource = html.slice(hydrateStart, hydrateEnd);
const hydrateFinallyStart = hydrateSource.lastIndexOf('} finally {');
assert.ok(hydrateFinallyStart >= 0, 'Native hydrate must have a cleanup/finally block');
const hydrateFinally = hydrateSource.slice(hydrateFinallyStart);
assert.ok(hydrateFinally.includes('if (nativeSaveReadOk) {'),
  'Only a validated native read or explicit absent-save result may refresh browser recovery storage');
assert.ok(hydrateFinally.indexOf('syncDesktopDiskSave();') > hydrateFinally.indexOf('if (nativeSaveReadOk) {'),
  'Native disk write must remain behind the validated-read guard');
assert.ok(hydrateSource.includes('const stagedBox = sanitizeBoxData(data.box);') &&
  hydrateSource.includes('const stagedNotes =') &&
  hydrateSource.includes('const stagedPortraits =') &&
  hydrateSource.includes('const stagedPrefs = hasPrefs ? { ...data.prefs } : null;'),
  'All native player sections must be staged before live-state mutation');
assert.ok(hydrateSource.indexOf('const stagedPrefs =') < hydrateSource.indexOf('userBox = stagedBox;'),
  'Native Box state must not mutate before all sections are staged');
assert.ok(hydrateSource.includes('hydrateRollback = {') &&
  hydrateSource.includes('Object.assign(state, hydrateRollback.state);'),
  'A failed native apply phase must restore the prior browser state');
assert.ok(hydrateSource.indexOf('if (hasPrefs)') < hydrateSource.indexOf('localStorage.setItem(STORAGE_KEY'),
  'Browser recovery writes must happen only after prefs apply succeeds');
assert.ok(hydrateSource.includes('nativeSaveAbsent = true;') &&
  hydrateSource.includes('!boxStorageReadBlocked && !notesStorageReadBlocked &&'),
  'An absent native file may migrate browser data only when all browser sections are valid');
assert.ok(hydrateSource.includes('const browserCorruption = {') &&
  hydrateSource.includes('box: boxStorageReadBlocked') &&
  hydrateSource.includes('prefs: prefsStorageReadBlocked'),
  'Native hydration must snapshot pre-existing Browser corruption flags');
assert.ok(hydrateSource.includes('if (!browserCorruption.box)') &&
  hydrateSource.includes('&& !browserCorruption.notes') &&
  hydrateSource.includes('&& !browserCorruption.portraits') &&
  hydrateSource.includes('&& !browserCorruption.prefs'),
  'Native hydration must never overwrite a corrupt Browser recovery string');
assert.ok(hydrateSource.includes('prefsStorageReadBlocked = browserCorruption.prefs;'),
  'Applying valid Native prefs must not silently clear a corrupt Browser prefs block');
const nativeHydrateFailurePreservationCases = 4;


const prefsWrites = [...html.matchAll(/localStorage\.setItem\(PREFS_KEY/g)];
assert.equal(prefsWrites.length, 3, 'Expected savePrefs, manual-import, and native-hydrate prefs writes');
const savePrefsWrite = prefsWrites[0];
const importPrefsWrite = prefsWrites[1];
const hydratePrefsWrite = prefsWrites[2];
assert.ok(html.slice(savePrefsWrite.index - 500, savePrefsWrite.index).includes('if (prefsStorageReadBlocked)'),
  'User-triggered prefs writes must be blocked when the browser prefs source is corrupt');
const hydratePrefsContext = html.slice(hydratePrefsWrite.index - 1800, hydratePrefsWrite.index);
assert.ok(html.slice(importPrefsWrite.index - 1600, importPrefsWrite.index).includes('if (hasPrefs)') &&
  html.slice(importPrefsWrite.index - 1600, importPrefsWrite.index).includes('isBootstrapping = false;'),
  'Manual-import prefs cache write must follow successful staged application');
assert.ok(hydratePrefsContext.includes('if (hasPrefs)') &&
  hydratePrefsContext.includes('applyPrefsSnapshot(stagedPrefs)') &&
  hydratePrefsContext.includes('nativeSaveReadOk = true;'),
  'Native prefs recovery write must follow complete payload validation and successful apply');

for (const token of [
  'isValidBoxData',
  'isValidDesktopPayload',
  'notesStorageReadBlocked',
  'portraitsStorageReadBlocked',
  'prefsStorageReadBlocked',
  'if (boxStorageReadBlocked || notesStorageReadBlocked || portraitsStorageReadBlocked || prefsStorageReadBlocked)',
  'Invalid player save section:',
  'Linked JSON contains an invalid ',
  'Native save root or player-data schema is invalid.',
  '目前數值高於此配置的參考上限；已保留原值，不會自動降低。',
  'canPreserveSameAgentVariantValues',
  'applyPrefsSnapshot(parsed.prefs)',
  'w0ByVariant: typeof state !== \'undefined\' ? state.raterW0ByVariant : {}',
  'activateW0Variant(key, variantIdx)',
  '進戰暴率正好 100%，已滿百暴。',
  'window.__ZZZ54_FLUSH_SAVES = flushPendingSaves',
  'await desktopDiskSaveChain',
  'await linkedFileSaveChain',
  "window.addEventListener('pagehide'",
]) {
  assert.ok(html.includes(token), 'Missing save protection invariant: ' + token);
}

const linkedBindStart = html.indexOf("document.getElementById('btn-bind-local-save')?.addEventListener('click'");
const linkedBindEnd = html.indexOf('function buildCleanOfflineHtmlString()', linkedBindStart);
assert.ok(linkedBindStart >= 0 && linkedBindEnd > linkedBindStart,
  'Linked JSON bind flow must remain discoverable');
const linkedBindSource = html.slice(linkedBindStart, linkedBindEnd);
assert.ok(linkedBindSource.includes("if (!txt && !confirm(localizeText('選取的 JSON 檔案目前是空白。"),
  'Blank linked JSON must require explicit initialization confirmation before becoming a write target');
assert.ok(linkedBindSource.indexOf('if (!txt && !confirm(') < linkedBindSource.indexOf('linkedFileHandle = handle;'),
  'Blank linked JSON confirmation must occur before binding its write handle');
const nonEmptyRestoreStart = linkedBindSource.indexOf('if (txt)');
assert.ok(nonEmptyRestoreStart >= 0 &&
  linkedBindSource.indexOf('linkedFileHandle = handle;', nonEmptyRestoreStart) >
    linkedBindSource.indexOf('isBootstrapping = false;', nonEmptyRestoreStart),
  'A non-empty linked file must not become a write target until restoration completes');
assert.ok(linkedBindSource.includes('const stagedNotes =') &&
  linkedBindSource.includes('const stagedPortraits =') &&
  linkedBindSource.includes('const rollback = {') &&
  linkedBindSource.includes('Object.assign(state, rollback.state);'),
  'Linked JSON restore must stage all sections and rollback failed application');
assert.ok(linkedBindSource.includes('if (hasPrefs) prefsStorageReadBlocked = false;'),
  'A valid linked prefs section must explicitly repair the Browser prefs corruption guard');
assert.ok(linkedBindSource.indexOf('localStorage.setItem(NOTES_KEY') >
  linkedBindSource.indexOf('applyLanguage();', nonEmptyRestoreStart),
  'Linked JSON recovery-cache writes must happen after successful in-memory restore');
assert.ok(html.includes('let linkedFileSaveChain = Promise.resolve();') &&
  html.includes('linkedFileSaveChain = linkedFileSaveChain.then(async () => {'),
  'Linked JSON writes must remain serialized through a shared promise chain');
const linkedJsonBlankInitializationCases = 2;
const linkedJsonWriteSerializationCases = 1;

const importStart = html.indexOf("document.getElementById('btn-io-confirm')?.addEventListener('click'");
const importEnd = html.indexOf('function openDesktopModal()', importStart);
assert.ok(importStart >= 0 && importEnd > importStart,
  'Manual JSON import flow must remain discoverable');
const importSource = html.slice(importStart, importEnd);
assert.ok(importSource.includes('const stagedNotes =') &&
  importSource.includes('const stagedPortraits =') &&
  importSource.includes('const rollback = {') &&
  importSource.includes('Object.assign(state, rollback.state);'),
  'Manual JSON import must stage all supplied sections and rollback failed application');
assert.ok(importSource.includes("if (hasPrefs) prefsStorageReadBlocked = false;") &&
  importSource.includes('if (hasNotes) notesStorageReadBlocked = false;') &&
  importSource.includes('if (hasPortraits) portraitsStorageReadBlocked = false;'),
  'Manual import must repair only the explicitly supplied, valid sections');
assert.ok(importSource.indexOf('localStorage.setItem(STORAGE_KEY') >
  importSource.indexOf('isBootstrapping = false;'),
  'Manual import must not write Browser recovery data before the complete apply phase');
assert.ok(importSource.includes('if (!boxStorageReadBlocked && !notesStorageReadBlocked &&') &&
  importSource.includes('syncDesktopDiskSave();'),
  'Manual import must resume full native synchronization only after every corruption block is repaired');


const robinHp6Start = html.indexOf("id: 'hp6'");
const robinHp6End = html.indexOf("AGENTS.roxy.variants.push", robinHp6Start);
assert.ok(robinHp6Start >= 0 && robinHp6End > robinHp6Start, 'Robin hp6 variant must remain discoverable');
const robinHp6Source = html.slice(robinHp6Start, robinHp6End);
assert.ok(robinHp6Source.includes('v.hp < 26000') &&
  robinHp6Source.includes('v.hp < 32500') &&
  robinHp6Source.includes('32,500 的 140% 追擊極限') &&
  robinHp6Source.includes('140% 追擊生命加成皆達上限'),
  'Robin hp6 must distinguish the 26,000 base buff from the 32,500 over-cap pursuit maximum');

const roxyKing4Start = html.indexOf("id: 'king4'");
const roxyKing4End = html.indexOf("AGENTS.chinatsu.variants.push", roxyKing4Start);
assert.ok(roxyKing4Start >= 0 && roxyKing4End > roxyKing4Start, 'Roxy king4 variant must remain discoverable');
const roxyKing4Source = html.slice(roxyKing4Start, roxyKing4End);
assert.ok(roxyKing4Source.includes('v.cr < 76') &&
  roxyKing4Source.includes('(v.er || 0) < 2.88') &&
  roxyKing4Source.includes('尚未達 76.0% 進戰滿百暴門檻') &&
  roxyKing4Source.includes('尚未達 2.88 回能參考門檻'),
  'Roxy king4 notes must evaluate CRIT and ER independently');

const chinatsuAtk6Start = html.indexOf("id: 'atk6'");
const chinatsuAtk6End = html.indexOf('const W0_CUSTOM_PRESETS', chinatsuAtk6Start);
assert.ok(chinatsuAtk6Start >= 0 && chinatsuAtk6End > chinatsuAtk6Start, 'Chinatsu atk6 variant must remain discoverable');
const chinatsuAtk6Source = html.slice(chinatsuAtk6Start, chinatsuAtk6End);
assert.ok(chinatsuAtk6Source.includes('v.atk < 3500') &&
  chinatsuAtk6Source.includes('(v.er || 0) < 2.00') &&
  chinatsuAtk6Source.includes('尚未達 2.00 循環參考門檻'),
  'Chinatsu atk6 notes must evaluate attack and ER independently');
assert.ok(!chinatsuAtk6Source.includes('並維持 2.00 局外回能！'),
  'Chinatsu atk6 must not claim ER is met from attack alone');


const nicoleStart = html.indexOf("name: '妮可'");
const nicoleEnd = html.indexOf("name: '露西'", nicoleStart);
assert.ok(nicoleStart >= 0 && nicoleEnd > nicoleStart, 'Nicole support config must remain discoverable');
const nicoleSource = html.slice(nicoleStart, nicoleEnd);
assert.ok(nicoleSource.includes('(v.er || 0) < 2.88') &&
  !nicoleSource.includes('(v.er || 0) < 2.5') &&
  nicoleSource.includes('尚未達 2.88 循環基準'),
  'Nicole note threshold must match the 2.88 score/benchmark target');

const soukakuStart = html.indexOf("name: '蒼角'");
const soukakuEnd = html.indexOf("name: '潘引壺'", soukakuStart);
assert.ok(soukakuStart >= 0 && soukakuEnd > soukakuStart, 'Soukaku support config must remain discoverable');
const soukakuSource = html.slice(soukakuStart, soukakuEnd);
assert.ok(soukakuSource.includes('(v.atk || 0) < 2500') &&
  soukakuSource.includes('(v.er || 0) < 2.16') &&
  soukakuSource.includes('(v.ap || 0) < 220'),
  'Soukaku notes must independently evaluate attack, ER and AP');

const panyinhuStart = html.indexOf("name: '潘引壺'");
const panyinhuEnd = html.indexOf("name: '波可娜'", panyinhuStart);
assert.ok(panyinhuStart >= 0 && panyinhuEnd > panyinhuStart, 'Panyinhu support config must remain discoverable');
const panyinhuSource = html.slice(panyinhuStart, panyinhuEnd);
assert.ok(panyinhuSource.includes('(v.atk || 0) < 3000') &&
  panyinhuSource.includes('(v.er || 0) < 2.16') &&
  panyinhuSource.includes('(v.hp || 0) < 13500'),
  'Panyinhu notes must independently evaluate attack, ER and HP');


const velinaStart = html.indexOf("name: '維琳娜'");
const velinaEnd = html.indexOf("sunbringer:", velinaStart);
assert.ok(velinaStart >= 0 && velinaEnd > velinaStart, 'Velina anomaly config must remain discoverable');
const velinaSource = html.slice(velinaStart, velinaEnd);
assert.ok(velinaSource.includes('(v.er || 0) < 2.88') &&
  !velinaSource.includes('(v.er || 0) < 2.85'),
  'Velina ER note threshold must match the 2.88 score conversion cap');

const pulchraStart = html.indexOf("name: '波可娜'");
const pulchraEnd = html.indexOf("name: '派派'", pulchraStart);
assert.ok(pulchraStart >= 0 && pulchraEnd > pulchraStart, 'Pulchra config must remain discoverable');
const pulchraSource = html.slice(pulchraStart, pulchraEnd);
assert.ok(pulchraSource.includes('v.cr || 0) < 50') &&
  pulchraSource.includes('v.cr || 0) < 55') &&
  pulchraSource.includes('55% 個人暴率參考上限'),
  'Pulchra notes must distinguish the 50% set activation threshold from the 55% personal target');

const sethStart = html.indexOf("name: '賽斯'");
const sethEnd = html.indexOf('Object.entries(A_RANK_AGENTS)', sethStart);
assert.ok(sethStart >= 0 && sethEnd > sethStart, 'Seth config must remain discoverable');
const sethSource = html.slice(sethStart, sethEnd);
assert.ok(sethSource.includes('(v.atk || 0) < 2850') &&
  sethSource.includes('(v.er || 0) < 2.04') &&
  sethSource.includes('(v.ap || 0) < 240') &&
  sethSource.includes('技能效果，不以此面板精通欄位判定'),
  'Seth notes must independently evaluate shield, ER and personal AP without conflating the skill buff');



const orphieErVariant = AGENTS.orphie.variants[0];
const cissiaErVariant = AGENTS.cissia.variants[0];
assert.equal(orphieErVariant.fields.find(field => field.key === 'er').maxVal, 3.74,
  'Orphie must retain the 54-substat configuration reference');
assert.equal(cissiaErVariant.fields.find(field => field.key === 'er').maxVal, 3.74,
  'Cissia must retain the 54-substat configuration reference');
const erBaseValues = { atk: 0, cr: 0, cd: 0, pen: 0 };
const orphie156 = orphieErVariant.score({ ...erBaseValues, er: 1.56 });
const orphie160 = orphieErVariant.score({ ...erBaseValues, er: 1.6 });
const orphie170 = orphieErVariant.score({ ...erBaseValues, er: 1.7 });
const orphieCap = orphieErVariant.score({ ...erBaseValues, er: 3.7 });
const orphieOver = orphieErVariant.score({ ...erBaseValues, er: 3.74 });
const orphieErBar = orphieCap.bars.find(bar => bar.name.includes('能量自動回復'));
assert.equal(orphieErBar.max, 3.7, 'Orphie ER bar must use the +700 ATK cap');
assert.ok(orphieErBar.name.includes('全隊攻擊增益上限 3.70') && orphieErBar.name.includes('配置參考 3.74'));
assert.equal(orphie156.pct, orphie160.pct, 'Orphie base +280 ATK applies below the 1.6 extra-scaling threshold');
assert.ok(orphie170.pct > orphie160.pct, 'Orphie gains +20 ATK per 0.1 ER above 1.6');
assert.equal(orphieCap.pct, orphieOver.pct, 'Orphie ER above 3.70 must not add score');
assert.ok(orphieOver.notes.some(note => note.includes('+700 攻擊增益上限')));
const orphieCombatAudit = orphieErVariant.score({ ...erBaseValues, er: 3.74 }).combatAudit;
assert.ok(Math.abs(orphieCombatAudit.defIgnore - 0.55) < 1e-9,
  'Orphie 0+1 assumes 25% Zeroed In + 30% Bellicose Blaze DEF ignore');
assert.ok(orphieErVariant.score({ ...erBaseValues, er: 3.74 }).notes.some(note =>
  note.includes('Bellicose Blaze 兩層 30% DEF 無視已疊滿')));

const cissia140 = cissiaErVariant.score({ ...erBaseValues, er: 1.4 });
const cissia156 = cissiaErVariant.score({ ...erBaseValues, er: 1.56 });
const cissiaCap = cissiaErVariant.score({ ...erBaseValues, er: 3.68 });
const cissiaOver = cissiaErVariant.score({ ...erBaseValues, er: 3.74 });
const cissiaErBar = cissiaCap.bars.find(bar => bar.name.includes('能量自動回復'));
assert.equal(cissiaErBar.max, 3.68, 'Cissia ER bar must use the 25% Electric DEF-ignore cap');
assert.ok(cissiaErBar.name.includes('電屬性 DEF 無視上限 3.68') && cissiaErBar.name.includes('配置參考 3.74'));
assert.ok(cissia156.pct > cissia140.pct, 'Cissia ER above 1.4 must increase Electric DEF ignore');
assert.equal(cissiaCap.pct, cissiaOver.pct, 'Cissia ER above 3.68 must not add score');
assert.ok(cissiaOver.notes.some(note => note.includes('無視防禦 25% 上限')));
assert.ok(!cissiaOver.notes.some(note => note.includes('+700 攻擊轉化')));
const cissiaCombatAudit = cissiaErVariant.score({ ...erBaseValues, er: 3.74 }).combatAudit;
assert.equal(cissiaCombatAudit.crIn, 43, 'Cissia 0+1 combat CR must include 18% passive + 25% signature');
assert.equal(cissiaCombatAudit.cdIn, 50, 'Cissia must include 40% team + 10% personal CRIT DMG');
assert.equal(cissiaCombatAudit.defIgnore, 0.53, 'Cissia 0+1 assumes 25% ER core + 28% signature DEF ignore');
assert.ok(cissiaErVariant.score({ ...erBaseValues, er: 3.74 }).notes.some(note => note.includes('28% 電屬性 DEF 無視已觸發')),
  'Cissia 0+1 notes must disclose the conditional 28% signature DEF-ignore assumption');



const agentVariantCoverage = [];
for (const [agentId, agent] of Object.entries(AGENTS)) {
  for (const [variantIndex, variant] of agent.variants.entries()) {
    const values = Object.fromEntries((variant.fields || []).map(field => [field.key, 0]));
    const result = variant.score(values);
    assert.ok(Number.isFinite(result.pct), agentId + ' variant ' + variantIndex + ' must return a finite score');
    assert.equal(result.bars.length, variant.fields.length,
      agentId + ' variant ' + variantIndex + ' must expose one score bar per input field');
    agentVariantCoverage.push(agentId + ':' + variant.id);
  }
}
assert.equal(agentVariantCoverage.length, 62, 'Expected full production coverage of 60 agents / 62 variants');

const attackConfigMatch = html.match(/const ATTACK_CONFIGS = (\[[\s\S]*?\]);\n    ATTACK_CONFIGS\.forEach/);
assert.ok(attackConfigMatch, 'Production ATTACK_CONFIGS inventory must remain extractable');
const attackConfigs = JSON.parse(attackConfigMatch[1]);
assert.equal(attackConfigs.length, 14, 'Expected 14 production attack configurations');
for (const config of attackConfigs) {
  const rollCounts = [...config.sub.matchAll(/(\d+)(?=暴率|暴傷|大攻|小攻|穿透值)/g)].map(match => Number(match[1]));
  assert.equal(rollCounts.reduce((sum, value) => sum + value, 0), 54,
    config.name + ' substat allocation description must total 54 rolls');
}


const stunThresholdFixtures = [
  ['lycaon', {imp:0,atk:0,cr:0,cd:0,pen:0}, ['衝擊力未滿 194','尚未達 2,420','尚未達 65%','尚未達 130%','尚未達 27']],
  ['koleda', {imp:0,atk:0,cr:0,cd:0}, ['上限 194','尚未達 2,350','尚未達 60%','尚未達 120%']],
  ['qingyi', {imp:0,atk:0,cr:0,cd:0,pen:0}, ['衝擊力未滿 194','尚未達 2,480','尚未達 70%','尚未達 140%','尚未達 27']],
  ['lighter', {imp:0,atk:0,cr:0,cd:0,pen:0}, ['衝擊力未滿 194','尚未達 2,450','尚未達 70%','尚未達 140%','尚未達 27']],
];
for (const [agent, values, tokens] of stunThresholdFixtures) {
  const notes = AGENTS[agent].variants[0].score(values).notes;
  for (const token of tokens) assert.ok(notes.some(note => note.includes(token)), agent + ' missing note ' + token);
}
const jufufuThresholdNotes = AGENTS.jufufu.variants[0].score({atk:0,cr:0,cd:0,imp:0,pen:0}).notes;
for (const token of ['未達 3,400','未達 50%','尚未達 145%','尚未達 165','尚未達 27']) assert.ok(jufufuThresholdNotes.some(note => note.includes(token)), 'Jufufu missing ' + token);
const nangongyuThresholdNotes = AGENTS.nangongyu.variants[0].score({am:0,ap:0,atk:0,pen:0}).notes;
for (const token of ['尚未達專武配置 211','尚未達 410','尚未達 2,259','尚未達 54','需依實際裝備確認']) assert.ok(nangongyuThresholdNotes.some(note => note.includes(token)), 'Nangong Yu missing ' + token);
const luciaThresholdNotes = AGENTS.lucia.variants[0].score({hp:0,er:0,cr:0,cd:0}).notes;
for (const token of ['尚未達 24,000','尚未達 2.16','尚未達 50%','尚未達 100%']) assert.ok(luciaThresholdNotes.some(note => note.includes(token)), 'Lucia missing ' + token);
const chinatsuThresholdNotes = AGENTS.chinatsu.variants[0].score({atk:0,er:0,cr:0,cd:0}).notes;
for (const token of ['尚未達 3,500','尚未達 2.60','尚未達 50%','尚未達 100%']) assert.ok(chinatsuThresholdNotes.some(note => note.includes(token)), 'Chinatsu missing ' + token);

console.log('PASS: ' + scripts.length + ' inline scripts parse; ' +
  cases.length + ' team-slot fixtures pass; ' + compatibleVariantCases +
  ' C1 variant pairs pass; same-variant keep callsites=' + preservedSameVariantCalls + '.');
