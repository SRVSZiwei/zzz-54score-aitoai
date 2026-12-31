import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const s=source;
const m=s.match(/const ORDER_KEYS = \[([\s\S]*?)\];/);assert.ok(m);
const order=[...m[1].matchAll(/'([^']+)'/g)].map(x=>x[1]);
function r({cr,er,cd,atk}){return 100*(.38*Math.min(1,cr/76)+.34*Math.min(1,er/3.12)+.16*Math.min(1.05,cd/155)+.12*Math.min(1.05,atk/2480));}
function c({def,cr,pen}){const e=Math.max(0,def)*1.15,b=cr+71,p1=Math.min(1,Math.max(0,b/100)),p2=Math.min(1,Math.max(0,(b-100)/100)),sh=(1+1.5*p1)*(1+1.5*p2),dm=794/(Math.max(1,953-Math.max(0,pen))+794);return e*sh*dm;}
test('ORDER_KEYS confirms Roxy and Claret are positions 10 and 11',()=>{assert.equal(order.length,60);assert.equal(order[9],'roxy');assert.equal(order[10],'claret');});
test('Roxy source config and shared ER wrapper exist',()=>{assert.match(s,/roxy: makeSupportDefenseAgent/);assert.match(s,/0\.94\s*\+\s*0\.06\s*\*\s*erRatio/);});
test('Roxy benchmark and CR/ER caps reproduce',()=>{assert.equal(r({cr:76,er:3.12,cd:155,atk:2480}),100);assert.equal(r({cr:77,er:3.13,cd:155,atk:2480}),100);assert.ok(r({cr:76,er:3.12,cd:162.75,atk:2480})>100);});
test('Claret benchmark calcP and second Sharp Crit cap reproduce',()=>{const b=c({def:2980,cr:130.5,pen:27});assert.ok(Math.abs(b-9887.492732558138)<1e-9);assert.equal(c({def:2980,cr:129,pen:27}),b);assert.ok(Math.abs(c({def:2980,cr:128,pen:27})/b*100-99.4)<1e-9);});
test('Claret DEF and PEN sensitivity are positive',()=>{const b=c({def:2980,cr:130.5,pen:27});assert.ok(c({def:2981,cr:130.5,pen:27})>b);assert.ok(c({def:2980,cr:130.5,pen:28})>b);});
test('Both roll breakdowns are present and sum to 54',()=>{assert.match(s,/roxy:\s*\{\s*total:\s*54,\s*text:\s*'14暴率 19暴傷 13大攻 5小攻 3穿透值'/);assert.match(s,/claret:\s*\{\s*total:\s*54,\s*text:\s*'25大防 5小防 15暴率 6暴傷 3穿透值'/);});

const roxyRollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
const roxyRollEnd = source.indexOf('\n    };', roxyRollStart);
const roxyRollBreakdowns = new Function(
  'return ' + source.slice(source.indexOf('{', roxyRollStart), roxyRollEnd + 6)
)();
const roxyWitnesses = {
  slot4CR: [
    [1, 1, 5, 2, 0],
    [1, 3, 4, 0, 1],
    [1, 6, 1, 1, 0],
    [0, 6, 1, 1, 1],
    [5, 2, 1, 1, 0],
    [6, 1, 1, 0, 1]
  ],
  slot4CD: [
    [1, 1, 5, 2, 0],
    [1, 3, 4, 0, 1],
    [1, 6, 1, 1, 0],
    [6, 0, 1, 1, 1],
    [1, 6, 1, 1, 0],
    [4, 3, 1, 0, 1]
  ]
};

function validateConditionalRoxyWitness(rows, slot4Main) {
  const totals = [0, 0, 0, 0, 0];
  assert.equal(rows.length, 6);
  rows.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 1) assert.equal(row[3], 0, 'slot 2 ATK flat main excludes flat ATK');
    if (index === 3 && slot4Main === 'CR') assert.equal(row[0], 0, 'slot 4 CR main excludes CR');
    if (index === 3 && slot4Main === 'CD') assert.equal(row[1], 0, 'slot 4 CD main excludes CD');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [14, 19, 13, 5, 3]);
}

test('Roxy roll registry contains the exact 54-word vector', () => {
  assert.equal(roxyRollBreakdowns.roxy.total, 54);
  assert.match(roxyRollBreakdowns.roxy.text, /14暴率 19暴傷 13大攻 5小攻 3穿透值/);
  assert.equal([14, 19, 13, 5, 3].reduce((a, b) => a + b, 0), 54);
});

test('Roxy 54-word vector has witnesses for both possible slot 4 CR and CD mains', () => {
  validateConditionalRoxyWitness(roxyWitnesses.slot4CR, 'CR');
  validateConditionalRoxyWitness(roxyWitnesses.slot4CD, 'CD');
});

test('Roxy F-179 note threshold is 76%, with a 75.95 rounding edge', () => {
  const noteStart = source.indexOf('function getCritRateStatusNote(');
  const noteEnd = source.indexOf('\n    }', noteStart);
  const getNote = new Function(source.slice(noteStart, noteEnd + 6) + '; return getCritRateStatusNote;')();
  assert.match(getNote(75.9, 24, 76), /進戰暴率 99\.9%，尚未達 100%/);
  assert.match(getNote(76.0, 24, 76), /進戰暴率正好 100%，已滿百暴/);
  assert.match(getNote(75.95, 24, 76), /進戰暴率正好 100%，已滿百暴/);
  assert.ok(Math.abs(r({ cr: 76, er: 1.2, cd: 155, atk: 2480 }) - 79.07692307692307) < 1e-9, 'Roxy ER is already in cfg.score; do not multiply a second wrapper');
  assert.ok(r({ cr: 75.95, er: 3.12, cd: 155, atk: 2480 }) < 100,
    'score remains slightly below 100 even though the note rounds 75.95 to 100.0');
});

test('Roxy helper does not add a second ER wrapper because ER is already a configured field', () => {
  const roxyStart = source.indexOf('roxy: makeSupportDefenseAgent(');
  const roxyEnd = source.indexOf('\n      }),', roxyStart);
  const roxyBlock = source.slice(roxyStart, roxyEnd);
  assert.match(roxyBlock, /key: 'er', label: '能量自動回復/);
  assert.match(source, /const hasEr = \(cfg\.fields \|\| \[\]\)\.some\(f => f\.key === 'er'\)/);
  assert.match(source, /const wrappedScore = \(hasEr \|\| !hasErDisc\) \? cfg\.score/);
});

test('Roxy set label and discs metadata need reconciliation', () => {
  const roxyStart = source.indexOf('roxy: makeSupportDefenseAgent(');
  const roxyEnd = source.indexOf('\n      }),', roxyStart);
  const roxyBlock = source.slice(roxyStart, roxyEnd);
  assert.match(roxyBlock, /搖擺4\/赤翼4\+月光2/);
  assert.match(roxyBlock, /discs: \['赤翼夜曲', '月光騎士頌'\]/);
  assert.equal(roxyBlock.includes('搖擺爵士'), false);
});

test('Roxy remains missing-data in product six-slot validator because it is not an ATTACK_CONFIG', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  const configs = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  assert.equal(configs.some(item => item.id === 'roxy'), false);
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
  )(configs, roxyRollBreakdowns, solve);
  assert.equal(validate('roxy', 'm0').status, 'missing-data');
});

const claretRollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
const claretRollEnd = source.indexOf('\n    };', claretRollStart);
const claretRollBreakdowns = new Function(
  'return ' + source.slice(source.indexOf('{', claretRollStart), claretRollEnd + 6)
)();
const claretWitnessPen5 = [
  [1, 1, 5, 2, 0],
  [1, 1, 6, 1, 0],
  [5, 0, 2, 1, 1],
  [6, 1, 0, 1, 1],
  [6, 1, 1, 1, 0],
  [6, 1, 1, 0, 1]
];

test('Claret roll registry contains the exact 54-word vector', () => {
  assert.equal(claretRollBreakdowns.claret.total, 54);
  assert.match(claretRollBreakdowns.claret.text, /25大防 5小防 15暴率 6暴傷 3穿透值/);
  assert.equal([25, 5, 15, 6, 3].reduce((a, b) => a + b, 0), 54);
});

test('Claret has a six-slot witness under slot 5 PEN ratio main-stat assumption', () => {
  const totals = [0, 0, 0, 0, 0];
  claretWitnessPen5.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 2) assert.equal(row[1], 0, 'slot 3 DEF flat main excludes flat DEF');
    if (index === 3) assert.equal(row[2], 0, 'slot 4 CR main excludes CR');
    if (index === 5) assert.equal(row[3], 0, 'slot 6 CD main excludes CD');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [25, 5, 15, 6, 3]);
});

test('Claret 54-word vector is impossible under slot 5 DEF% main with only 3 PEN rolls', () => {
  const categories = ['DEF%', 'flat DEF', 'CR', 'CD', 'PEN'];
  const exclusions = [
    null,
    null,
    'flat DEF',
    'CR',
    'DEF%',
    'CD'
  ];
  const forcedPenSlots = exclusions.filter(excluded => {
    const available = categories.filter(category => category !== excluded);
    return available.length === 4 && available.includes('PEN');
  });
  assert.equal(forcedPenSlots.length, 4);
  const penCount = Number(claretRollBreakdowns.claret.text.match(/(\\d+)穿透值/)[1]);
  assert.equal(penCount, 3);
  assert.ok(forcedPenSlots.length > penCount, 'four forced PEN lines exceed the three PEN rolls available');
});

test('Claret score uses CR after 0.35 CD conversion and does not read CD directly', () => {
  const claretStart = source.indexOf('claret: {', source.indexOf('const AGENTS = {'));
  const scoreStart = source.indexOf('score(v) {', claretStart);
  const calcStart = source.indexOf('const calcP = (s) => {', scoreStart);
  const calcEnd = source.indexOf('\n            };', calcStart);
  const calcBlock = source.slice(calcStart, calcEnd);
  assert.match(source.slice(claretStart, scoreStart), /0\.35 暴傷轉化/);
  assert.ok(!calcBlock.includes('s.cd') && !calcBlock.includes('v.cd'));
  assert.match(calcBlock, /const crBase = s\.cr \+ 71/);
});

test('Claret second Sharp Crit threshold is 129% out of combat, with note rounding edge', () => {
  const noteStart = source.indexOf('function getCritThresholdStatusNote(');
  const noteEnd = source.indexOf('\n    }', noteStart);
  const getNote = new Function(source.slice(noteStart, noteEnd + 6) + '; return getCritThresholdStatusNote;')();
  assert.match(getNote(128.9, 71, 200, '二次銳暴率'), /目前 199\.9%，距離 200% 轉化上限還差 0\.1%/);
  assert.match(getNote(129, 71, 200, '二次銳暴率'), /正好達到 200%/);
  assert.match(getNote(128.95, 71, 200, '二次銳暴率'), /正好達到 200%/);
  assert.ok(Math.abs(c({ def: 2980, cr: 128.95, pen: 27 }) / c({ def: 2980, cr: 130.5, pen: 27 }) * 100 - 99.97) < 1e-8);
});

test('Claret remains missing-data in product six-slot validator because it is not an ATTACK_CONFIG', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  const configs = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  assert.equal(configs.some(item => item.id === 'claret'), false);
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
  )(configs, claretRollBreakdowns, solve);
  assert.equal(validate('claret', 'm0').status, 'missing-data');
});
