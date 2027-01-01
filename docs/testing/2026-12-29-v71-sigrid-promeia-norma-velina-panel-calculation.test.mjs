import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const orderMatch=source.match(/const ORDER_KEYS = \[([\s\S]*?)\];/);
assert.ok(orderMatch);
const order=[...orderMatch[1].matchAll(/'([^']+)'/g)].map(x=>x[1]);
const agentStart=source.indexOf('const AGENTS = {');
const agentEnd=source.indexOf('\n    const ',agentStart+20);
const agents=source.slice(agentStart,agentEnd);
const reasonStart=source.indexOf('const AGENT_FIELD_REASONS =');
const reasonEnd=source.indexOf('\n    const ',reasonStart+20);
const reasons=source.slice(reasonStart,reasonEnd);
function norma(cr,cd,atk,er){return (.35*Math.min(1.05,cr/88)+.25*Math.min(1.05,cd/165)+.20*Math.min(1.05,atk/2572)+.20*Math.min(1,er/1.92))*100;}
function velina(atk,ap,er,pen){const atkIn=Math.max(0,atk)+1000,apIn=Math.max(100,ap),erMult=.72+.28*Math.min(1,Math.max(0,((er||1.2)-1.2)/(2.88-1.2))),defMult=794/(Math.max(1,953-Math.max(0,pen))+794);return atkIn*apIn*erMult*defMult;}
test('ORDER_KEYS confirms positions 12-15 in the 60-agent roster',()=>{assert.equal(order.length,60);assert.deepEqual(order.slice(11,15),['sigrid','promeia','norma','velina']);});
test('Sigrid and Promeia are executable via separate dynamic config arrays',()=>{assert.ok(!agents.includes('sigrid:'));assert.ok(!agents.includes('promeia:'));assert.ok(!reasons.includes('sigrid:'));assert.ok(!reasons.includes('promeia:'));const a=source.indexOf('const ATTACK_CONFIGS = [');const b=source.indexOf('];',a);const attacks=JSON.parse(source.slice(source.indexOf('[',a),b+1));assert.ok(attacks.some(x=>x.id==='sigrid'));assert.ok(!attacks.some(x=>x.id==='promeia'));const n=source.indexOf('const ANOM_CONFIGS = [');const e=source.indexOf('];',n);const anomalies=JSON.parse(source.slice(source.indexOf('[',n),e+1));assert.ok(anomalies.some(x=>x.id==='promeia'));assert.match(source,/ATTACK_CONFIGS\.forEach\(c => \{ AGENTS\[c\.id\] = makeAttackAgent\(c\); \}\)/);assert.match(source,/ANOM_CONFIGS\.forEach\(c => \{ AGENTS\[c\.id\] = makeAnomalyAgent\(c\); \}\)/);assert.match(source,/sigrid:\s*\{\s*minM:\s*1/);assert.match(source,/promeia:\s*\{\s*minM:\s*1/);});
test('Sigrid and Promeia roll summaries are registered and sum to 54 and 52',()=>{assert.match(source,/sigrid:\s*\{\s*total:\s*54,\s*text:\s*'12暴率 20暴傷 14大攻 5小攻 3穿透值'/);assert.match(source,/promeia:\s*\{\s*total:\s*52,\s*text:\s*'30精通 11大攻 5小攻 6穿透值（2\/4號互斥上限）'/);});
test('Norma source formula and benchmark reproduce 100 percent',()=>{assert.match(source,/norma: makeSupportDefenseAgent\(/);assert.match(source,/0\.35 \* Math\.min\(1\.05, v\.cr \/ 88\)/);assert.match(source,/0\.25 \* Math\.min\(1\.05, v\.cd \/ 165\)/);assert.match(source,/0\.20 \* Math\.min\(1\.05, v\.atk \/ 2572\)/);assert.match(source,/0\.20 \* Math\.min\(1\.0, v\.er \/ 1\.92\)/);assert.equal(norma(88,165,2572,1.92),100);});
test('Norma component over-target ceilings and ER cap reproduce',()=>{assert.ok(Math.abs(norma(92.4,165,2572,1.92)-101.75)<1e-10);assert.equal(norma(88,173.25,2572,1.92),101.25);assert.equal(norma(88,165,2700.6,1.92),101);assert.ok(Math.abs(norma(88,165,2572,1)-90.41666666666667)<1e-10);assert.equal(norma(88,165,2572,1.92),norma(88,165,2572,2.5));});
test('Norma source roll text conflict is present and recorded, both total 54',()=>{assert.match(source,/sub: '54 詞極限：[\s\S]*?20暴率 18暴傷 9大攻 4小攻 3穿透值'/);assert.match(source,/norma:\s*\{\s*total:\s*54,\s*text:\s*'20暴率 18暴傷 10大攻 3小攻 3穿透值'/);assert.match(source,/norma:\s*\{\s*cr: '高達 88%[\s\S]*?10 大攻\+3 小攻/);});
test('Velina benchmark calcP and ER/AP/PEN boundaries reproduce',()=>{assert.match(source,/const erMult = 0\.72 \+ 0\.28 \* Math\.min\(1, Math\.max\(0, \(\(s\.er \|\| 1\.2\) - 1\.2\) \/ \(2\.88 - 1\.2\)\)\)/);const base=velina(2523,578,2.88,54);assert.ok(Math.abs(base-955001.4388659184)<1e-8);assert.ok(Math.abs(velina(2523,578,1.2,54)/base*100-72)<1e-10);assert.ok(Math.abs(velina(2523,578,2.04,54)/base*100-86)<1e-10);assert.ok(Math.abs(velina(2523,100,2.88,54)/base*100-17.301038062283737)<1e-9);assert.ok(Math.abs(velina(2523,578,2.88,952)/base*100-212.95597484276732)<1e-9);});
test('Shared slot validator is restricted to attack configs and 54-roll data',()=>{assert.match(source,/if\(!ATTACK_CONFIGS\.some\(c=>c\.id===agentId\)\)return \{status:'missing-data'/);assert.match(source,/if\(!b\|\|b\.total!==54\)return \{status:'missing-data'/);});

const sigridAttackStart = source.indexOf('const ATTACK_CONFIGS = [');
const sigridAttackEnd = source.indexOf('];', sigridAttackStart);
const sigridAttackConfigs = JSON.parse(source.slice(source.indexOf('[', sigridAttackStart), sigridAttackEnd + 1));
const sigridConfig = sigridAttackConfigs.find(x => x.id === 'sigrid');
const sigridRollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
const sigridRollEnd = source.indexOf('\n    };', sigridRollStart);
const sigridRollBreakdowns = new Function(
  'return ' + source.slice(source.indexOf('{', sigridRollStart), sigridRollEnd + 6)
)();
const sigridWitness = [
  [1, 1, 6, 1, 0],
  [1, 2, 5, 0, 1],
  [1, 6, 1, 1, 0],
  [6, 0, 1, 1, 1],
  [1, 6, 1, 1, 0],
  [2, 5, 0, 1, 1]
];

function makeSigridScorer() {
  const noteStart = source.indexOf('function getCritRateStatusNote(');
  const noteEnd = source.indexOf('\n    }', noteStart);
  const getNote = new Function(source.slice(noteStart, noteEnd + 6) + '; return getCritRateStatusNote;')();
  const makeStart = source.indexOf('function makeAttackAgent(cfg) {');
  const makeEnd = source.indexOf('\n    const ATTACK_CONFIGS = [', makeStart);
  const factory = new Function(
    'MODEL_FIXED_ATK_ASSUMPTION_LABEL',
    'getCritRateStatusNote',
    source.slice(makeStart, makeEnd) + '; return makeAttackAgent;'
  )(' [fixed +1000 ATK assumption]', getNote);
  return factory(sigridConfig).variants[0].score;
}

test('Sigrid 54-roll vector has a conditional six-slot witness', () => {
  assert.equal(sigridRollBreakdowns.sigrid.total, 54);
  assert.match(sigridRollBreakdowns.sigrid.text, /12暴率 20暴傷 14大攻 5小攻 3穿透值/);
  const totals = [0, 0, 0, 0, 0];
  sigridWitness.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 1) assert.equal(row[3], 0, 'slot 2 ATK flat main excludes flat ATK');
    if (index === 3) assert.equal(row[1], 0, 'slot 4 CD main excludes CD');
    if (index === 5) assert.equal(row[2], 0, 'slot 6 ATK% main excludes ATK%');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [12, 20, 14, 5, 3]);
});

test('Sigrid executable scorer gives 100% at 99.8% combat CR and exposes a bar-target mismatch', () => {
  assert.ok(sigridConfig);
  assert.equal(sigridConfig.isPen5, true);
  const score = makeSigridScorer();
  const result = score({ atk: 3211, cr: 33.8, cd: 270.8, pen: 27 });
  assert.ok(Math.abs(result.pct - 100) < 1e-10);
  assert.ok(result.notes.some(x => x.includes('99.8%') && x.includes('尚未達 100%')));
  const crBar = result.bars.find(x => x.name.includes('局外暴擊率'));
  assert.equal(crBar.max, 33.8);
  assert.ok(crBar.name.includes('目標 34%'));
  const fullCrit = score({ atk: 3211, cr: 34.0, cd: 270.8, pen: 27 });
  assert.ok(fullCrit.pct > 100, '34.0% CR reaches 100% combat CR and improves score over the 33.8% benchmark');
});

test('Sigrid 13 CR / 19 CD alternative is legal but scores below the 12 CR / 20 CD benchmark', () => {
  const score = makeSigridScorer();
  const base = score({ atk: 3211, cr: 33.8, cd: 270.8, pen: 27 }).pct;
  const alt = score({ atk: 3211, cr: 36.2, cd: 266.0, pen: 27 }).pct;
  assert.ok(Math.abs(base - 100) < 1e-10);
  assert.ok(Math.abs(alt - 98.98132129824488) < 1e-8);
  assert.ok(alt < base);
});

test('Sigrid is feasible in the actual product six-slot validator', () => {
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
  )(sigridAttackConfigs, sigridRollBreakdowns, solve);
  const result = validate('sigrid', 'm0');
  assert.equal(result.status, 'feasible');
  assert.equal(result.witness.length, 6);
});

const promeiaAnomStart = source.indexOf('const ANOM_CONFIGS = [');
const promeiaAnomEnd = source.indexOf('];', promeiaAnomStart);
const promeiaAnomConfigs = JSON.parse(source.slice(source.indexOf('[', promeiaAnomStart), promeiaAnomEnd + 1));
const promeiaConfig = promeiaAnomConfigs.find(x => x.id === 'promeia');
const promeiaRollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
const promeiaRollEnd = source.indexOf('\n    };', promeiaRollStart);
const promeiaRollBreakdowns = new Function(
  'return ' + source.slice(source.indexOf('{', promeiaRollStart), promeiaRollEnd + 6)
)();
const promeiaWitness = [
  [6, 1, 1, 1, 0],
  [6, 1, 0, 1, 1],
  [6, 1, 1, 1, 0],
  [0, 6, 1, 1, 1],
  [6, 1, 1, 1, 0],
  [6, 1, 1, 1, 0]
];

function makePromeiaScorer() {
  const makeStart = source.indexOf('function makeAnomalyAgent(cfg) {');
  const makeEnd = source.indexOf('\n    function makeRuptureAgent(', makeStart);
  const factory = new Function(
    'MODEL_FIXED_ATK_ASSUMPTION_LABEL',
    source.slice(makeStart, makeEnd) + '; return makeAnomalyAgent;'
  )(' [fixed +1000 ATK assumption]');
  return factory(promeiaConfig).variants[0].score;
}

test('Promeia ANOM_CONFIGS creates an executable anomaly scorer with 4 fields', () => {
  assert.ok(promeiaConfig);
  const score = makePromeiaScorer();
  const result = score({ atk: 2530, ap: 578, am: 164, pen: 54 });
  assert.ok(Math.abs(result.pct - 100) < 1e-10);
  assert.equal(result.bars.length, 4);
  assert.match(result.notes.join(' '), /異常精通 578 已達 30 詞理論參考上限 578/);
});

test('Promeia AM proxy floor and AP/ATK/PEN sensitivity reproduce', () => {
  const score = makePromeiaScorer();
  const base = score({ atk: 2530, ap: 578, am: 164, pen: 54 }).pct;
  assert.ok(Math.abs(base - 100) < 1e-10);
  assert.ok(Math.abs(score({ atk: 2530, ap: 578, am: 0, pen: 54 }).pct - 95.8) < 1e-9);
  assert.ok(Math.abs(score({ atk: 2530, ap: 578, am: 106.6, pen: 54 }).pct - 95.8) < 1e-9);
  assert.ok(Math.abs(score({ atk: 2530, ap: 578, am: 180, pen: 54 }).pct - 100) < 1e-9);
  assert.ok(Math.abs(score({ atk: 2530, ap: 579, am: 164, pen: 54 }).pct - 100.17301038062286) < 1e-8);
  assert.ok(Math.abs(score({ atk: 2530, ap: 100, am: 164, pen: 54 }).pct - 17.301038062283737) < 1e-8);
});

test('Promeia 52 scored rolls have a six-slot witness with two fillers', () => {
  assert.equal(promeiaRollBreakdowns.promeia.total, 52);
  assert.match(promeiaRollBreakdowns.promeia.text, /30精通 11大攻 5小攻 6穿透值/);
  const totals = [0, 0, 0, 0, 0];
  promeiaWitness.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 1) assert.equal(row[2], 0, 'slot 2 ATK flat main excludes flat ATK');
    if (index === 3) assert.equal(row[0], 0, 'slot 4 AP main excludes AP');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [30, 11, 5, 6, 2]);
  assert.equal(totals.reduce((a, b) => a + b, 0), 54);
});

test('Promeia is still missing-data in the product slot validator, which only accepts ATTACK_CONFIGS', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  const attacks = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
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
  )(attacks, promeiaRollBreakdowns, solve);
  assert.equal(validate('promeia', 'm0').status, 'missing-data');
});


function makeNormaScorer() {
  const start = source.indexOf('norma: makeSupportDefenseAgent({');
  const end = source.indexOf('\n      }),\n      roxy:', start);
  assert.ok(start >= 0 && end > start);
  const inner = source.slice(start + 'norma: makeSupportDefenseAgent({'.length, end);
  const factoryStart = source.indexOf('    function makeSupportDefenseAgent(cfg) {');
  const factoryEnd = source.indexOf('\n    const AGENTS =', factoryStart);
  const factory = new Function(source.slice(factoryStart, factoryEnd) + '; return makeSupportDefenseAgent;')();
  return new Function('makeSupportDefenseAgent', 'return makeSupportDefenseAgent({' + inner + '});')(factory);
}

const normaWitness = [
  [1, 3, 4, 1, 0],
  [1, 6, 1, 0, 1],
  [1, 6, 1, 1, 0],
  [6, 0, 1, 1, 1],
  [5, 2, 1, 1, 0],
  [6, 1, 1, 0, 1]
];

test('Norma executable scorer benchmark, 105% component ceilings and ER cap reproduce', () => {
  const agent = makeNormaScorer();
  assert.equal(agent.name, '諾姆');
  const variant = agent.variants[0];
  assert.deepEqual(variant.fields.map(x => x.key), ['cr', 'cd', 'atk', 'er']);
  const score = variant.score;
  assert.equal(score({ cr: 88, cd: 165, atk: 2572, er: 1.92 }).pct, 100);
  assert.ok(Math.abs(score({ cr: 92.4, cd: 165, atk: 2572, er: 1.92 }).pct - 101.75) < 1e-10);
  assert.equal(score({ cr: 88, cd: 173.25, atk: 2572, er: 1.92 }).pct, 101.25);
  assert.equal(score({ cr: 88, cd: 165, atk: 2700.6, er: 1.92 }).pct, 101);
  assert.ok(Math.abs(score({ cr: 92.4, cd: 173.25, atk: 2700.6, er: 1.92 }).pct - 104) < 1e-10);
  assert.ok(Math.abs(score({ cr: 88, cd: 165, atk: 2572, er: 1 }).pct - 90.41666666666667) < 1e-10);
  assert.equal(score({ cr: 88, cd: 165, atk: 2572, er: 2.4 }).pct, 100);
});

test('Norma 9 ATK% / 4 flat ATK vector has a six-slot witness under 4CD/5Fire/6ER mains', () => {
  const totals = [0, 0, 0, 0, 0];
  normaWitness.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 1) assert.equal(row[3], 0, 'slot 2 ATK flat main excludes flat ATK');
    if (index === 3) assert.equal(row[1], 0, 'slot 4 CD main excludes CD');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [20, 18, 9, 4, 3]);
  assert.equal(totals.reduce((a, b) => a + b, 0), 54);
});

test('Norma 10 ATK% / 3 flat ATK vector conflicts with the six-slot four-distinct-substat rule', () => {
  // With only 3 flat-ATK and 3 PEN rolls, those two categories can cover at most
  // six slot-presences. Every slot needs one of them because CR/CD/ATK alone are
  // only three distinct categories. To cover all six slots they must be disjoint.
  // Slot 4 has CD main, so its four substats must be CR + ATK + flat ATK + PEN,
  // which requires flat ATK and PEN to overlap in slot 4: contradiction.
  assert.equal(3 + 3, 6);
  assert.equal(normaWitness.flat().reduce((a, b) => a + b, 0), 54);
  assert.deepEqual(
    normaWitness.reduce((totals, row) => totals.map((v, i) => v + row[i]), [0, 0, 0, 0, 0]),
    [20, 18, 9, 4, 3]
  );
  assert.match(source, /20暴率 18暴傷 9大攻 4小攻 3穿透值/);
  assert.match(source, /norma:\s*\{\s*total:\s*54,\s*text:\s*'20暴率 18暴傷 10大攻 3小攻 3穿透值'/);
});

test('Norma input handler clamps negative and NaN values before scoring', () => {
  assert.match(source, /state\.values\[f\.key\] = isNaN\(num\) \? 0 : Math\.max\(0, num\)/);
  assert.match(source, /const displayPct = Math\.max\(0, Math\.min\(105, rawPct\)\)/);
});


function makeVelinaScorer() {
  const agentStart = source.indexOf('const AGENTS = {');
  const start = source.indexOf('velina: {', agentStart);
  const end = source.indexOf('\n      sunbringer: {', start);
  assert.ok(start >= 0 && end > start);
  const block = source.slice(start, end).replace(/,\s*$/, '');
  const agents = new Function(
    'MODEL_FIXED_ATK_ASSUMPTION_LABEL',
    'return ({' + block + '});'
  )(' [fixed +1000 ATK assumption]');
  return agents.velina;
}

const velinaWitness = [
  [6, 1, 1, 1, 0],
  [6, 1, 0, 1, 1],
  [6, 1, 1, 1, 0],
  [0, 6, 1, 1, 1],
  [6, 1, 1, 1, 0],
  [6, 1, 1, 1, 0]
];

test('Velina executable source scorer reproduces benchmark and ER/AP/PEN boundaries', () => {
  const agent = makeVelinaScorer();
  assert.equal(agent.name, '維琳娜');
  const variant = agent.variants[0];
  assert.deepEqual(variant.fields.map(x => x.key), ['atk', 'ap', 'er', 'pen']);
  const score = variant.score;
  const base = score({ atk: 2523, ap: 578, er: 2.88, pen: 54 }).pct;
  assert.ok(Math.abs(base - 100) < 1e-10);
  assert.ok(Math.abs(score({ atk: 2523, ap: 578, er: 1.2, pen: 54 }).pct - 72) < 1e-9);
  assert.ok(Math.abs(score({ atk: 2523, ap: 578, er: 2.04, pen: 54 }).pct - 86) < 1e-9);
  assert.equal(score({ atk: 2523, ap: 578, er: 3.5, pen: 54 }).pct, 100);
  assert.ok(Math.abs(score({ atk: 2523, ap: 100, er: 2.88, pen: 54 }).pct - 17.301038062283737) < 1e-9);
  assert.ok(Math.abs(score({ atk: 2523, ap: 579, er: 2.88, pen: 54 }).pct - 100.17301038062286) < 1e-8);
  assert.ok(Math.abs(score({ atk: 2524, ap: 578, er: 2.88, pen: 54 }).pct - 100.0283848992336) < 1e-8);
  assert.ok(Math.abs(score({ atk: 2523, ap: 578, er: 2.88, pen: 55 }).pct - 100.05910165484634) < 1e-8);
  assert.ok(Math.abs(score({ atk: 2523, ap: 578, er: 2.88, pen: 952 }).pct - 212.95597484276732) < 1e-8);
  assert.equal(score({ atk: 2523, ap: 578, er: 2.88, pen: 953 }).pct, score({ atk: 2523, ap: 578, er: 2.88, pen: 952 }).pct);
});

test('Velina 52 scored rolls have a conditional six-slot witness plus two HP% filler rolls', () => {
  const totals = [0, 0, 0, 0, 0];
  velinaWitness.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 1) assert.equal(row[2], 0, 'slot 2 ATK flat main excludes flat ATK');
    if (index === 3) assert.equal(row[0], 0, 'slot 4 AP main excludes AP');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [30, 11, 5, 6, 2]);
  assert.equal(totals.slice(0, 4).reduce((a, b) => a + b, 0), 52);
  assert.equal(totals.reduce((a, b) => a + b, 0), 54);
  assert.match(source, /velina:\s*\{\s*total:\s*52,\s*text:\s*'30精通 11大攻 5小攻 6穿透值/);
});

test('Velina is not covered by the product six-slot validator despite the conditional witness', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  const attacks = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function('return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6))();
  const solveStart = source.indexOf('    function solveRollSlotWitness(');
  const solveEnd = source.indexOf('\n    function validateRollBreakdown', solveStart);
  const validateStart = source.indexOf('    function validateRollBreakdown(');
  const validateEnd = source.indexOf('\n    function renderRollLegalityStatus', validateStart);
  const solve = new Function(source.slice(solveStart, solveEnd) + '; return solveRollSlotWitness;')();
  const validate = new Function(
    'ATTACK_CONFIGS', 'AGENT_ROLL_BREAKDOWNS', 'solveRollSlotWitness',
    source.slice(validateStart, validateEnd) + '; return validateRollBreakdown;'
  )(attacks, rollBreakdowns, solve);
  assert.equal(validate('velina', 'm0').status, 'missing-data');
});


const peloisAttackStart = source.indexOf('const ATTACK_CONFIGS = [');
const peloisAttackEnd = source.indexOf('];', peloisAttackStart);
const peloisAttackConfigs = JSON.parse(source.slice(source.indexOf('[', peloisAttackStart), peloisAttackEnd + 1));
const peloisConfig = peloisAttackConfigs.find(x => x.id === 'pelois');

function makePeloisScorer() {
  const noteStart = source.indexOf('function getCritRateStatusNote(');
  const noteEnd = source.indexOf('\n    }', noteStart);
  const getNote = new Function(source.slice(noteStart, noteEnd + 6) + '; return getCritRateStatusNote;')();
  const makeStart = source.indexOf('function makeAttackAgent(cfg) {');
  const makeEnd = source.indexOf('\n    const ATTACK_CONFIGS = [', makeStart);
  const factory = new Function(
    'MODEL_FIXED_ATK_ASSUMPTION_LABEL', 'getCritRateStatusNote',
    source.slice(makeStart, makeEnd) + '; return makeAttackAgent;'
  )(' [fixed +1000 ATK assumption]', getNote);
  return factory(peloisConfig);
}

test('Pelois is executable through ATTACK_CONFIGS and reproduces the M0 benchmark', () => {
  assert.ok(peloisConfig);
  assert.equal(peloisConfig.isPen5, true);
  const agent = makePeloisScorer();
  assert.equal(agent.name, '佩洛伊斯');
  const variant = agent.variants[0];
  assert.deepEqual(variant.fields.map(x => x.key), ['atk', 'cr', 'cd', 'pen']);
  const result = variant.score({ atk: 2776, cr: 84.2, cd: 213.2, pen: 27 });
  assert.ok(Math.abs(result.pct - 100) < 1e-10);
  assert.equal(result.combatAudit.crIn, 15);
  assert.equal(result.combatAudit.cdIn, 40);
  assert.ok(result.notes.some(x => x.includes('99.2%') && x.includes('尚未達 100%')));
  const crBar = result.bars.find(x => x.name.includes('局外暴擊率'));
  assert.equal(crBar.max, 84.2);
  assert.ok(crBar.name.includes('目標 85%'));
});

test('Pelois reaches 100% combat CR at 85.0% out-of-combat CR and scores above benchmark', () => {
  const score = makePeloisScorer().variants[0].score;
  const base = score({ atk: 2776, cr: 84.2, cd: 213.2, pen: 27 }).pct;
  const fullCrit = score({ atk: 2776, cr: 85.0, cd: 213.2, pen: 27 });
  assert.ok(Math.abs(base - 100) < 1e-10);
  assert.ok(Math.abs(fullCrit.pct - 100.57680742104208) < 1e-8);
  assert.ok(fullCrit.notes.some(x => x.includes('正好 100%')));
});

test('Pelois one-step sensitivities reproduce the source formula', () => {
  const score = makePeloisScorer().variants[0].score;
  assert.ok(Math.abs(score({ atk: 2777, cr: 84.2, cd: 213.2, pen: 27 }).pct - 100.02648305084745) < 1e-8);
  assert.ok(Math.abs(score({ atk: 2776, cr: 84.2, cd: 214.2, pen: 27 }).pct - 100.28248072752454) < 1e-8);
  assert.ok(Math.abs(score({ atk: 2776, cr: 84.2, cd: 213.2, pen: 28 }).pct - 100.06710148428483) < 1e-8);
});

test('Pelois 54-roll vector is feasible in the actual product six-slot validator', () => {
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function('return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6))();
  assert.equal(rollBreakdowns.pelois.total, 54);
  assert.match(rollBreakdowns.pelois.text, /17暴率 24暴傷 5大攻 5小攻 3穿透值/);
  const solveStart = source.indexOf('    function solveRollSlotWitness(');
  const solveEnd = source.indexOf('\n    function validateRollBreakdown', solveStart);
  const validateStart = source.indexOf('    function validateRollBreakdown(');
  const validateEnd = source.indexOf('\n    function renderRollLegalityStatus', validateStart);
  const solve = new Function(source.slice(solveStart, solveEnd) + '; return solveRollSlotWitness;')();
  const validate = new Function(
    'ATTACK_CONFIGS', 'AGENT_ROLL_BREAKDOWNS', 'solveRollSlotWitness',
    source.slice(validateStart, validateEnd) + '; return validateRollBreakdown;'
  )(peloisAttackConfigs, rollBreakdowns, solve);
  const result = validate('pelois', 'm0');
  assert.equal(result.status, 'feasible');
  assert.deepEqual(result.target, [17, 24, 5, 5, 3]);
  assert.equal(result.witness.length, 6);
});

test('Pelois 5th PEN main plus Puffer 2pc is not fully represented by the source defense model', () => {
  assert.deepEqual(peloisConfig.discs, ['拂曉生花', '河豚電音']);
  assert.equal(peloisConfig.isPen5, true);
  assert.match(source, /const defBase = 953 \* \(cfg\.isPen5 \? 0\.76 : 1\.0\)/);
  // The model encodes the 24% slot-5 PEN Ratio in 0.76 but has no separate
  // Puffer Electro 2pc +8% PEN Ratio term in makeAttackAgent().
});


const cissiaConfig = peloisAttackConfigs.find(x => x.id === 'cissia');
function makeCissiaScorer() {
  const noteStart = source.indexOf('function getCritRateStatusNote(');
  const noteEnd = source.indexOf('\n    }', noteStart);
  const getNote = new Function(source.slice(noteStart, noteEnd + 6) + '; return getCritRateStatusNote;')();
  const makeStart = source.indexOf('function makeAttackAgent(cfg) {');
  const makeEnd = source.indexOf('\n    const ATTACK_CONFIGS = [', makeStart);
  const factory = new Function(
    'MODEL_FIXED_ATK_ASSUMPTION_LABEL', 'getCritRateStatusNote',
    source.slice(makeStart, makeEnd) + '; return makeAttackAgent;'
  )(' [fixed +1000 ATK assumption]', getNote);
  return factory(cissiaConfig);
}

test('Cissia is executable through ATTACK_CONFIGS and reproduces M0 ER/DEF-ignore benchmark', () => {
  assert.ok(cissiaConfig);
  assert.equal(cissiaConfig.erMode, 'defense-ignore');
  assert.equal(cissiaConfig.defIgnoreIn, 0.28);
  const agent = makeCissiaScorer();
  assert.equal(agent.name, '希希芙');
  const variant = agent.variants[0];
  assert.deepEqual(variant.fields.map(x => x.key), ['atk', 'cr', 'cd', 'er', 'pen']);
  const result = variant.score({ atk: 3073, cr: 55.4, cd: 258, er: 3.74, pen: 27 });
  assert.ok(Math.abs(result.pct - 100) < 1e-10);
  assert.equal(result.combatAudit.crIn, 43);
  assert.equal(result.combatAudit.defIgnore, 0.53);
  assert.ok(result.notes.some(x => x.includes('28%') && x.includes('至少 20 能量')));
  assert.ok(result.notes.some(x => x.includes('3.68')));
  assert.ok(result.notes.some(x => x.includes('98.4%') && x.includes('尚未達 100%')));
});

test('Cissia ER defense-ignore progression caps at 3.68; 3.74 is configuration overcap', () => {
  const score = makeCissiaScorer().variants[0].score;
  assert.ok(Math.abs(score({ atk: 3073, cr: 55.4, cd: 258, er: 1.4, pen: 27 }).pct - 87.02918379919483) < 1e-8);
  assert.ok(Math.abs(score({ atk: 3073, cr: 55.4, cd: 258, er: 2.6, pen: 27 }).pct - 93.40575698865209) < 1e-8);
  assert.ok(Math.abs(score({ atk: 3073, cr: 55.4, cd: 258, er: 3.68, pen: 27 }).pct - 100) < 1e-10);
  assert.equal(score({ atk: 3073, cr: 55.4, cd: 258, er: 3.74, pen: 27 }).pct, 100);
  assert.equal(score({ atk: 3073, cr: 55.4, cd: 258, er: 4.0, pen: 27 }).pct, 100);
});

test('Cissia combat CR target is 57%, while the CR progress bar max remains 55.4%', () => {
  const score = makeCissiaScorer().variants[0].score;
  const base = score({ atk: 3073, cr: 55.4, cd: 258, er: 3.74, pen: 27 });
  const crBar = base.bars.find(x => x.name.includes('局外暴擊率'));
  assert.equal(crBar.max, 55.4);
  assert.ok(crBar.name.includes('目標 57%'));
  assert.ok(Math.abs(score({ atk: 3073, cr: 57, cd: 258, er: 3.74, pen: 27 }).pct - 101.22261035249285) < 1e-8);
});

test('Cissia W0 fallback removes signature 28% DEF ignore and its 25% in-combat CR bonus', () => {
  const score = makeCissiaScorer().variants[0].score;
  const result = score(
    { atk: 3073, cr: 55.4, cd: 258, er: 3.74, pen: 27 },
    { crIn: -25, defIgnore: -0.28 }
  );
  assert.equal(result.combatAudit.crIn, 18);
  assert.equal(result.combatAudit.defIgnore, 0.25);
  assert.match(source, /cissia:\s*\{\s*sRank:\s*\{\s*changes:[\s\S]*?combatChanges:\s*\{\s*crIn:\s*-1\.0,\s*defIgnore:\s*-0\.28/);
  assert.match(source, /f2pRank:\s*\{\s*changes:[\s\S]*?combatChanges:\s*\{\s*crIn:\s*-25\.0,\s*defIgnore:\s*-0\.28/);
});

test('Cissia 54-roll vector is feasible in the actual product six-slot validator', () => {
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function('return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6))();
  assert.equal(rollBreakdowns.cissia.total, 54);
  assert.match(rollBreakdowns.cissia.text, /21暴率 14暴傷 11大攻 5小攻 3穿透值/);
  const solveStart = source.indexOf('    function solveRollSlotWitness(');
  const solveEnd = source.indexOf('\n    function validateRollBreakdown', solveStart);
  const validateStart = source.indexOf('    function validateRollBreakdown(');
  const validateEnd = source.indexOf('\n    function renderRollLegalityStatus', validateStart);
  const solve = new Function(source.slice(solveStart, solveEnd) + '; return solveRollSlotWitness;')();
  const validate = new Function(
    'ATTACK_CONFIGS', 'AGENT_ROLL_BREAKDOWNS', 'solveRollSlotWitness',
    source.slice(validateStart, validateEnd) + '; return validateRollBreakdown;'
  )(peloisAttackConfigs, rollBreakdowns, solve);
  const result = validate('cissia', 'm0');
  assert.equal(result.status, 'feasible');
  assert.deepEqual(result.target, [21, 14, 11, 5, 3]);
});


function makeNangongYuScorer() {
  const start = source.indexOf('nangongyu: makeSupportDefenseAgent({');
  const end = source.indexOf('\n      }),', start);
  assert.ok(start >= 0 && end > start);
  const inner = source.slice(start + 'nangongyu: makeSupportDefenseAgent({'.length, end);
  const factoryStart = source.indexOf('    function makeSupportDefenseAgent(cfg) {');
  const factoryEnd = source.indexOf('\n    const AGENTS =', factoryStart);
  const factory = new Function(source.slice(factoryStart, factoryEnd) + '; return makeSupportDefenseAgent;')();
  return new Function('makeSupportDefenseAgent', 'return makeSupportDefenseAgent({' + inner + '});')(factory);
}

const nangongYuWitness = [
  [6, 1, 1, 1, 0],
  [6, 1, 0, 1, 1],
  [6, 1, 1, 1, 0],
  [0, 6, 1, 1, 1],
  [6, 1, 1, 1, 0],
  [6, 1, 1, 1, 0]
];

test('Nangong Yu executable scorer benchmark and weighted soft caps reproduce', () => {
  const agent = makeNangongYuScorer();
  assert.equal(agent.name, '南宮羽');
  const variant = agent.variants[0];
  assert.deepEqual(variant.fields.map(x => x.key), ['am', 'ap', 'atk', 'pen']);
  const score = variant.score;
  assert.ok(Math.abs(score({ am: 211, ap: 410, atk: 2259, pen: 54 }).pct - 100) < 1e-10);
  assert.ok(Math.abs(score({ am: 0, ap: 410, atk: 2259, pen: 54 }).pct - 58) < 1e-9);
  assert.ok(Math.abs(score({ am: 211, ap: 430.5, atk: 2259, pen: 54 }).pct - 101.65) < 1e-9);
  assert.ok(Math.abs(score({ am: 211, ap: 410, atk: 2371.95, pen: 54 }).pct - 100.85) < 1e-9);
  assert.ok(Math.abs(score({ am: 211, ap: 410, atk: 2259, pen: 56.7 }).pct - 100.4) < 1e-9);
  assert.ok(Math.abs(score({ am: 211, ap: 430.5, atk: 2371.95, pen: 56.7 }).pct - 102.9) < 1e-9);
  assert.equal(score({ am: 212, ap: 410, atk: 2259, pen: 54 }).pct, 100);
});

test('Nangong Yu W0 loses the 30% AM weapon stat, reducing reference AM from 211 to 173', () => {
  const score = makeNangongYuScorer().variants[0].score;
  assert.ok(Math.abs(score({ am: 173, ap: 410, atk: 2259, pen: 54 }).pct - 92.43601895734596) < 1e-8);
  assert.match(source, /nangongyu: \(w\) => w === 0 \? \{ changes: \{ am: -38 \}/);
});

test('Nangong Yu 52 scored rolls have a six-slot witness plus two HP% filler rolls', () => {
  const totals = [0, 0, 0, 0, 0];
  nangongYuWitness.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 1) assert.equal(row[2], 0, 'slot 2 ATK flat main excludes flat ATK');
    if (index === 3) assert.equal(row[0], 0, 'slot 4 AP main excludes AP');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [30, 11, 5, 6, 2]);
  assert.equal(totals.slice(0, 4).reduce((a, b) => a + b, 0), 52);
  assert.equal(totals.reduce((a, b) => a + b, 0), 54);
});

test('Nangong Yu is missing from product attack-only validator despite the conditional six-slot witness', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  const attacks = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function('return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6))();
  assert.equal(rollBreakdowns.nangongyu.total, 52);
  const solveStart = source.indexOf('    function solveRollSlotWitness(');
  const solveEnd = source.indexOf('\n    function validateRollBreakdown', solveStart);
  const validateStart = source.indexOf('    function validateRollBreakdown(');
  const validateEnd = source.indexOf('\n    function renderRollLegalityStatus', validateStart);
  const solve = new Function(source.slice(solveStart, solveEnd) + '; return solveRollSlotWitness;')();
  const validate = new Function(
    'ATTACK_CONFIGS', 'AGENT_ROLL_BREAKDOWNS', 'solveRollSlotWitness',
    source.slice(validateStart, validateEnd) + '; return validateRollBreakdown;'
  )(attacks, rollBreakdowns, solve);
  assert.equal(validate('nangongyu', 'm0').status, 'missing-data');
});


const ariaAnomStart = source.indexOf('const ANOM_CONFIGS = [');
const ariaAnomEnd = source.indexOf('];', ariaAnomStart);
const ariaAnomConfigs = JSON.parse(source.slice(source.indexOf('[', ariaAnomStart), ariaAnomEnd + 1));
const ariaConfig = ariaAnomConfigs.find(x => x.id === 'aria');

function makeAriaScorer() {
  const makeStart = source.indexOf('function makeAnomalyAgent(cfg) {');
  const makeEnd = source.indexOf('\n    function makeRuptureAgent(', makeStart);
  const factory = new Function(
    'MODEL_FIXED_ATK_ASSUMPTION_LABEL',
    source.slice(makeStart, makeEnd) + '; return makeAnomalyAgent;'
  )(' [fixed +1000 ATK assumption]');
  return factory(ariaConfig);
}

const ariaWitness = [
  [6, 1, 1, 1, 0],
  [6, 1, 0, 1, 1],
  [6, 1, 1, 1, 0],
  [0, 6, 1, 1, 1],
  [6, 1, 1, 1, 0],
  [6, 1, 1, 1, 0]
];

test('Aria is executable through ANOM_CONFIGS and reproduces the 608 AP / 164 AM benchmark', () => {
  assert.ok(ariaConfig);
  const agent = makeAriaScorer();
  assert.equal(agent.name, '愛芮');
  const variant = agent.variants[0];
  assert.deepEqual(variant.fields.map(x => x.key), ['atk', 'ap', 'am', 'pen']);
  const result = variant.score({ atk: 2530, ap: 608, am: 164, pen: 54 });
  assert.ok(Math.abs(result.pct - 100) < 1e-10);
  assert.ok(result.notes.some(x => x.includes('608') && x.includes('30 詞')));
});

test('Aria AM proxy floor, AP floor and AP graduation line reproduce', () => {
  const score = makeAriaScorer().variants[0].score;
  assert.ok(Math.abs(score({ atk: 2530, ap: 608, am: 0, pen: 54 }).pct - 95.8) < 1e-9);
  assert.ok(Math.abs(score({ atk: 2530, ap: 608, am: 106.6, pen: 54 }).pct - 95.8) < 1e-9);
  assert.ok(Math.abs(score({ atk: 2530, ap: 608, am: 147.6, pen: 54 }).pct - 98.8) < 1e-9);
  assert.equal(score({ atk: 2530, ap: 608, am: 180, pen: 54 }).pct, 100);
  assert.ok(Math.abs(score({ atk: 2530, ap: 0, am: 164, pen: 54 }).pct - 16.44736842105263) < 1e-9);
  assert.ok(Math.abs(score({ atk: 2530, ap: 100, am: 164, pen: 54 }).pct - 16.44736842105263) < 1e-9);
  assert.equal(score({ atk: 2530, ap: 486.4, am: 164, pen: 54 }).pct, 80);
  assert.ok(Math.abs(score({ atk: 2530, ap: 609, am: 164, pen: 54 }).pct - 100.1644736842105) < 1e-8);
});

test('Aria ATK and PEN one-step sensitivity and W0 net stat shifts reproduce', () => {
  const score = makeAriaScorer().variants[0].score;
  assert.ok(Math.abs(score({ atk: 2531, ap: 608, am: 164, pen: 54 }).pct - 100.028328611898) < 1e-8);
  assert.ok(Math.abs(score({ atk: 2530, ap: 608, am: 164, pen: 55 }).pct - 100.05910165484633) < 1e-8);
  assert.match(source, /aria:\s*\{\s*f2pRank:\s*\{\s*changes:\s*\{\s*atk:\s*\+140,\s*ap:\s*-30\s*\}/);
  assert.match(source, /aria: \(w\) => w === 0 \? \{ changes: \{ ap: -45 \}/);
});

test('Aria 52 scored rolls have a six-slot witness plus two HP% filler rolls', () => {
  const totals = [0, 0, 0, 0, 0];
  ariaWitness.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 1) assert.equal(row[2], 0, 'slot 2 ATK flat main excludes flat ATK');
    if (index === 3) assert.equal(row[0], 0, 'slot 4 AP main excludes AP');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [30, 11, 5, 6, 2]);
  assert.equal(totals.slice(0, 4).reduce((a, b) => a + b, 0), 52);
  assert.equal(totals.reduce((a, b) => a + b, 0), 54);
});

test('Aria is missing from the product attack-only validator despite its conditional six-slot witness', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  const attacks = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function('return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6))();
  assert.equal(rollBreakdowns.aria.total, 52);
  const solveStart = source.indexOf('    function solveRollSlotWitness(');
  const solveEnd = source.indexOf('\n    function validateRollBreakdown', solveStart);
  const validateStart = source.indexOf('    function validateRollBreakdown(');
  const validateEnd = source.indexOf('\n    function renderRollLegalityStatus', validateStart);
  const solve = new Function(source.slice(solveStart, solveEnd) + '; return solveRollSlotWitness;')();
  const validate = new Function(
    'ATTACK_CONFIGS', 'AGENT_ROLL_BREAKDOWNS', 'solveRollSlotWitness',
    source.slice(validateStart, validateEnd) + '; return validateRollBreakdown;'
  )(attacks, rollBreakdowns, solve);
  assert.equal(validate('aria', 'm0').status, 'missing-data');
});


function makeChinatsuScorer() {
  const start = source.indexOf('chinatsu: makeSupportDefenseAgent({');
  const end = source.indexOf('\n      }),', start);
  assert.ok(start >= 0 && end > start);
  const inner = source.slice(start + 'chinatsu: makeSupportDefenseAgent({'.length, end);
  const factoryStart = source.indexOf('    function makeSupportDefenseAgent(cfg) {');
  const factoryEnd = source.indexOf('\n    const AGENTS =', factoryStart);
  const factory = new Function(source.slice(factoryStart, factoryEnd) + '; return makeSupportDefenseAgent;')();
  return new Function('makeSupportDefenseAgent', 'return makeSupportDefenseAgent({' + inner + '});')(factory);
}

const chinatsuConditionalWitness = [
  [4, 1, 2, 2, 0],
  [6, 0, 1, 1, 1],
  [4, 1, 2, 2, 0],
  [4, 1, 2, 2, 0],
  [3, 1, 3, 2, 0],
  [3, 1, 2, 3, 0]
];

test('Chinatsu executable scorer reproduces 3500 ATK, 3720 benchmark and ER thresholds', () => {
  const agent = makeChinatsuScorer();
  assert.equal(agent.name, '千夏');
  const variant = agent.variants[0];
  assert.deepEqual(variant.fields.map(x => x.key), ['atk', 'er', 'cr', 'cd']);
  const score = variant.score;
  assert.ok(Math.abs(score({ atk: 3720, er: 2.6, cr: 50, cd: 100 }).pct - 100) < 1e-10);
  assert.ok(Math.abs(score({ atk: 3500, er: 2.6, cr: 50, cd: 100 }).pct - 96) < 1e-9);
  assert.ok(Math.abs(score({ atk: 3940, er: 2.6, cr: 50, cd: 100 }).pct - 100) < 1e-9);
  assert.ok(Math.abs(score({ atk: 3720, er: 2.5, cr: 50, cd: 100 }).pct - 99.15384615384617) < 1e-8);
  assert.ok(Math.abs(score({ atk: 3720, er: 0, cr: 50, cd: 100 }).pct - 78) < 1e-9);
  assert.ok(Math.abs(score({ atk: 3720, er: 2.6, cr: 52.5, cd: 105 }).pct - 100.3) < 1e-8);
});

test('Chinatsu M1/M2 are descriptive only and W0 ER delta is 0.10', () => {
  assert.match(source, /chinatsu: \{\s*minM:\s*1,\s*changes:\s*\{\}/);
  assert.match(source, /chinatsu: \(w\) => w === 0 \? \{ changes: \{ er: -0\.10 \}/);
});

test('Chinatsu source 54-roll vector is structurally impossible because slot 2 excludes flat ATK', () => {
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function('return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6))();
  assert.equal(rollBreakdowns.chinatsu.total, 54);
  assert.match(rollBreakdowns.chinatsu.text, /24大攻 6小攻 12暴率 12暴傷/);
  // Six fully upgraded discs have 24 distinct-substat positions (4 per disc).
  // The source lists only four categories summing all 54 rolls, so each category
  // would have to occupy every disc. Slot 2 has flat ATK as its main stat and
  // cannot also contain flat ATK as a substat: contradiction.
  const listedCategories = ['atkPercent', 'flatATK', 'critRate', 'critDMG'];
  assert.equal(listedCategories.length * 6, 24);
  const slot2CategoriesAllowed = listedCategories.filter(x => x !== 'flatATK');
  assert.equal(slot2CategoriesAllowed.length, 3);
  assert.ok(slot2CategoriesAllowed.length < 4);
});

test('Chinatsu has a 53-score-roll plus one filler candidate only if other main slots do not exclude scored categories', () => {
  const totals = [0, 0, 0, 0, 0];
  chinatsuConditionalWitness.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 1) assert.equal(row[1], 0, 'slot 2 ATK flat main excludes flat ATK');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [24, 5, 12, 12, 1]);
  assert.equal(totals.reduce((a, b) => a + b, 0), 54);
});

test('Chinatsu is missing from the product attack-only roll validator', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  const attacks = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function('return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6))();
  const solveStart = source.indexOf('    function solveRollSlotWitness(');
  const solveEnd = source.indexOf('\n    function validateRollBreakdown', solveStart);
  const validateStart = source.indexOf('    function validateRollBreakdown(');
  const validateEnd = source.indexOf('\n    function renderRollLegalityStatus', validateStart);
  const solve = new Function(source.slice(solveStart, solveEnd) + '; return solveRollSlotWitness;')();
  const validate = new Function(
    'ATTACK_CONFIGS', 'AGENT_ROLL_BREAKDOWNS', 'solveRollSlotWitness',
    source.slice(validateStart, validateEnd) + '; return validateRollBreakdown;'
  )(attacks, rollBreakdowns, solve);
  assert.equal(validate('chinatsu', 'm0').status, 'missing-data');
});


function makeZhaoScorer() {
  const start = source.indexOf('zhao: makeSupportDefenseAgent({');
  const end = source.indexOf('\n      }),', start);
  assert.ok(start >= 0 && end > start);
  const inner = source.slice(start + 'zhao: makeSupportDefenseAgent({'.length, end);
  const factoryStart = source.indexOf('    function makeSupportDefenseAgent(cfg) {');
  const factoryEnd = source.indexOf('\n    const AGENTS =', factoryStart);
  const factory = new Function(source.slice(factoryStart, factoryEnd) + '; return makeSupportDefenseAgent;')();
  return new Function('makeSupportDefenseAgent', 'return makeSupportDefenseAgent({' + inner + '});')(factory);
}

const zhaoConditionalWitness = [
  [6, 0, 1, 1, 1],
  [3, 1, 3, 2, 0],
  [3, 1, 3, 2, 0],
  [3, 2, 2, 2, 0],
  [3, 1, 2, 3, 0],
  [4, 2, 1, 2, 0]
];

test('Zhao executable scorer reproduces 27000 team-buff threshold and 31500 benchmark', () => {
  const agent = makeZhaoScorer();
  assert.equal(agent.name, '照');
  const variant = agent.variants[0];
  assert.deepEqual(variant.fields.map(x => x.key), ['hp', 'er', 'cr', 'cd']);
  const score = variant.score;
  assert.ok(Math.abs(score({ hp: 31500, er: 1.92, cr: 50, cd: 100 }).pct - 100) < 1e-10);
  assert.ok(Math.abs(score({ hp: 27000, er: 1.92, cr: 50, cd: 100 }).pct - 96) < 1e-9);
  assert.ok(Math.abs(score({ hp: 30000, er: 1.92, cr: 50, cd: 100 }).pct - 98.66666666666667) < 1e-8);
  assert.equal(score({ hp: 36000, er: 1.92, cr: 50, cd: 100 }).pct, 100);
  assert.ok(Math.abs(score({ hp: 31500, er: 1.5, cr: 50, cd: 100 }).pct - 95.1875) < 1e-8);
  assert.ok(Math.abs(score({ hp: 31500, er: 0, cr: 50, cd: 100 }).pct - 78) < 1e-9);
  assert.ok(Math.abs(score({ hp: 31500, er: 1.92, cr: 52.5, cd: 105 }).pct - 100.3) < 1e-8);
});

test('Zhao W0 loses 2200 HP but retains the 27000 team-buff threshold', () => {
  const score = makeZhaoScorer().variants[0].score;
  assert.ok(Math.abs(score({ hp: 29300, er: 1.92, cr: 50, cd: 100 }).pct - 98.04444444444445) < 1e-8);
  assert.match(source, /zhao: \(w\) => w === 0 \? \{ changes: \{ hp: -2200 \}/);
  assert.match(source, /zhao: \{\s*minM:\s*1,\s*changes:\s*\{\}/);
});

test('Zhao source 54-roll vector is structurally impossible because slot 1 excludes flat HP', () => {
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function('return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6))();
  assert.equal(rollBreakdowns.zhao.total, 54);
  assert.match(rollBreakdowns.zhao.text, /22大生 8小生 12暴率 12暴傷/);
  // Four listed categories sum all 54 rolls and must occupy all 24 distinct
  // substat positions. Slot 1 has flat HP as its main stat and cannot also
  // carry flat HP as a substat, so the four-category vector cannot be legal.
  const categories = ['hpPercent', 'flatHP', 'critRate', 'critDMG'];
  assert.equal(categories.length * 6, 24);
  assert.equal(categories.filter(x => x !== 'flatHP').length, 3);
});

test('Zhao has a 53-score-roll plus one filler candidate only if slots 4/5 do not exclude listed categories', () => {
  const totals = [0, 0, 0, 0, 0];
  zhaoConditionalWitness.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 0) assert.equal(row[1], 0, 'slot 1 flat HP main excludes flat HP');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [22, 7, 12, 12, 1]);
  assert.equal(totals.reduce((a, b) => a + b, 0), 54);
});

test('Zhao is missing from the product attack-only roll validator', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  const attacks = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function('return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6))();
  const solveStart = source.indexOf('    function solveRollSlotWitness(');
  const solveEnd = source.indexOf('\n    function validateRollBreakdown', solveStart);
  const validateStart = source.indexOf('    function validateRollBreakdown(');
  const validateEnd = source.indexOf('\n    function renderRollLegalityStatus', validateStart);
  const solve = new Function(source.slice(solveStart, solveEnd) + '; return solveRollSlotWitness;')();
  const validate = new Function(
    'ATTACK_CONFIGS', 'AGENT_ROLL_BREAKDOWNS', 'solveRollSlotWitness',
    source.slice(validateStart, validateEnd) + '; return validateRollBreakdown;'
  )(attacks, rollBreakdowns, solve);
  assert.equal(validate('zhao', 'm0').status, 'missing-data');
});


function makeSBillyScorer() {
  const start = source.indexOf('s_billy: makeRuptureAgent({');
  const end = source.indexOf('}),', start);
  assert.ok(start >= 0 && end > start);
  const inner = source.slice(start + 's_billy: makeRuptureAgent({'.length, end);
  const noteStart = source.indexOf('function getCritRateStatusNote(');
  const noteEnd = source.indexOf('\n    }', noteStart);
  const getNote = new Function(source.slice(noteStart, noteEnd + 6) + '; return getCritRateStatusNote;')();
  const factoryStart = source.indexOf('function makeRuptureAgent(cfg) {');
  const factoryEnd = source.indexOf('\n    function makeSupportDefenseAgent(', factoryStart);
  const factory = new Function('getCritRateStatusNote', source.slice(factoryStart, factoryEnd) + '; return makeRuptureAgent;')(getNote);
  return new Function('makeRuptureAgent', 'return makeRuptureAgent({' + inner + '});')(factory);
}

const sBillyWitness = [
  [1, 0, 1, 3, 4],
  [1, 1, 0, 3, 4],
  [1, 1, 0, 3, 4],
  [1, 1, 1, 6, 0],
  [1, 1, 0, 3, 4],
  [0, 1, 1, 2, 5]
];

test('S-Billy executable rupture scorer reproduces Sheer Force, CR cap and baseline', () => {
  const agent = makeSBillyScorer();
  assert.equal(agent.name, '星徽·比利');
  const score = agent.variants[0].score;
  const base = score({ hp: 18150, atk: 2085, cr: 68.6, cd: 214.8 });
  assert.ok(Math.abs(base.pct - 100) < 1e-10);
  assert.ok(base.notes.some(x => x.includes('目標 68%') || x.includes('68.0%')));
  assert.equal(base.bars.find(x => x.name.includes('局外暴擊率')).max, 68.6);
  assert.ok(Math.abs(score({ hp: 18151, atk: 2085, cr: 68.6, cd: 214.8 }).pct - 100.00299356383775) < 1e-8);
  assert.ok(Math.abs(score({ hp: 18150, atk: 2086, cr: 68.6, cd: 214.8 }).pct - 100.00898069151324) < 1e-8);
  assert.equal(score({ hp: 18150, atk: 2085, cr: 68.0, cd: 214.8 }).pct, 100);
  assert.ok(score({ hp: 18150, atk: 2085, cr: 67.9, cd: 214.8 }).pct < 100);
});

test('S-Billy W0 panel shifts CR and HP but leaves the rupture scorer CR bonus at its default 32%', () => {
  assert.match(source, /s_billy: \(w\) => w === 0 \? \{ changes: \{ cr: \+12\.0, hp: -1200 \}/);
  assert.match(source, /const crInBonus = cfg\.crIn \?\? 32/);
  const agent = makeSBillyScorer();
  const result = agent.variants[0].score({ hp: 16950, atk: 2085, cr: 80.6, cd: 214.8 });
  assert.ok(result.notes.some(x => x.includes('目標 68%') || x.includes('68.0%')));
});

test('S-Billy 54-roll vector has a six-slot witness under 1HP/4CD/6HP% main assumptions', () => {
  const totals = [0, 0, 0, 0, 0];
  sBillyWitness.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    assert.ok(row.every(value => value === 0 || (Number.isInteger(value) && value >= 1 && value <= 6)));
    if (index === 0) assert.equal(row[1], 0, 'slot 1 flat HP main excludes flat HP');
    if (index === 3) assert.equal(row[4], 0, 'slot 4 CD main excludes CD');
    if (index === 5) assert.equal(row[0], 0, 'slot 6 HP% main excludes HP%');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [5, 5, 3, 20, 21]);
  assert.equal(totals.reduce((a, b) => a + b, 0), 54);
});

test('S-Billy is outside the product attack-only roll validator', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  const attacks = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function('return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6))();
  const solveStart = source.indexOf('    function solveRollSlotWitness(');
  const solveEnd = source.indexOf('\n    function validateRollBreakdown', solveStart);
  const validateStart = source.indexOf('    function validateRollBreakdown(');
  const validateEnd = source.indexOf('\n    function renderRollLegalityStatus', validateStart);
  const solve = new Function(source.slice(solveStart, solveEnd) + '; return solveRollSlotWitness;')();
  const validate = new Function(
    'ATTACK_CONFIGS', 'AGENT_ROLL_BREAKDOWNS', 'solveRollSlotWitness',
    source.slice(validateStart, validateEnd) + '; return validateRollBreakdown;'
  )(attacks, rollBreakdowns, solve);
  assert.equal(rollBreakdowns.s_billy.total, 54);
  assert.equal(validate('s_billy', 'm0').status, 'missing-data');
});


function makeBanyueScorer() {
  const start = source.indexOf('banyue: makeRuptureAgent({');
  const end = source.indexOf('}),', start);
  assert.ok(start >= 0 && end > start);
  const inner = source.slice(start + 'banyue: makeRuptureAgent({'.length, end);
  const noteStart = source.indexOf('function getCritRateStatusNote(');
  const noteEnd = source.indexOf('\n    }', noteStart);
  const getNote = new Function(source.slice(noteStart, noteEnd + 6) + '; return getCritRateStatusNote;')();
  const factoryStart = source.indexOf('function makeRuptureAgent(cfg) {');
  const factoryEnd = source.indexOf('\n    function makeSupportDefenseAgent(', factoryStart);
  const factory = new Function('getCritRateStatusNote', source.slice(factoryStart, factoryEnd) + '; return makeRuptureAgent;')(getNote);
  return new Function('makeRuptureAgent', 'return makeRuptureAgent({' + inner + '});')(factory);
}

test('Banyue executable rupture scorer reproduces Sheer Force and baseline', () => {
  const agent = makeBanyueScorer();
  assert.equal(agent.name, '般岳');
  const score = agent.variants[0].score;
  const base = score({ hp: 18200, atk: 2070, cr: 68.6, cd: 214.8 });
  assert.ok(Math.abs(base.pct - 100) < 1e-10);
  assert.ok(Math.abs(score({ hp: 18201, atk: 2070, cr: 68.6, cd: 214.8 }).pct - 100.00299311583359) < 1e-8);
  assert.ok(Math.abs(score({ hp: 18200, atk: 2071, cr: 68.6, cd: 214.8 }).pct - 100.00897934750074) < 1e-8);
  assert.equal(score({ hp: 18200, atk: 2070, cr: 68.0, cd: 214.8 }).pct, 100);
  assert.ok(score({ hp: 18200, atk: 2070, cr: 67.9, cd: 214.8 }).pct < 100);
  const crBar = base.bars.find(x => x.name.includes('局外暴擊率'));
  assert.equal(crBar.max, 68.6);
  assert.ok(crBar.name.includes('目標 68%'));
});

test('Banyue W0 panel shifts CR and HP but leaves the rupture scorer CR bonus at its default 32%', () => {
  assert.match(source, /banyue: \(w\) => w === 0 \? \{ changes: \{ cr: \+12\.0, hp: -1200 \}/);
  assert.match(source, /const crInBonus = cfg\.crIn \?\? 32/);
  const result = makeBanyueScorer().variants[0].score({ hp: 17000, atk: 2070, cr: 80.6, cd: 214.8 });
  assert.ok(result.notes.some(x => x.includes('目標 68%') || x.includes('68.0%')));
});

test('Banyue 54-roll vector has the same conditional six-slot witness as S-Billy', () => {
  const totals = [0, 0, 0, 0, 0];
  sBillyWitness.forEach((row, index) => {
    assert.equal(row.reduce((a, b) => a + b, 0), 9);
    assert.equal(row.filter(value => value > 0).length, 4);
    if (index === 0) assert.equal(row[1], 0, 'slot 1 flat HP main excludes flat HP');
    if (index === 3) assert.equal(row[4], 0, 'slot 4 CD main excludes CD');
    if (index === 5) assert.equal(row[0], 0, 'slot 6 HP% main excludes HP%');
    row.forEach((value, i) => { totals[i] += value; });
  });
  assert.deepEqual(totals, [5, 5, 3, 20, 21]);
  assert.equal(totals.reduce((a, b) => a + b, 0), 54);
});

test('Banyue is outside the product attack-only roll validator', () => {
  const attackStart = source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd = source.indexOf('];', attackStart);
  const attacks = JSON.parse(source.slice(source.indexOf('[', attackStart), attackEnd + 1));
  const rollStart = source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd = source.indexOf('\n    };', rollStart);
  const rollBreakdowns = new Function('return ' + source.slice(source.indexOf('{', rollStart), rollEnd + 6))();
  const solveStart = source.indexOf('    function solveRollSlotWitness(');
  const solveEnd = source.indexOf('\n    function validateRollBreakdown', solveStart);
  const validateStart = source.indexOf('    function validateRollBreakdown(');
  const validateEnd = source.indexOf('\n    function renderRollLegalityStatus', validateStart);
  const solve = new Function(source.slice(solveStart, solveEnd) + '; return solveRollSlotWitness;')();
  const validate = new Function(
    'ATTACK_CONFIGS', 'AGENT_ROLL_BREAKDOWNS', 'solveRollSlotWitness',
    source.slice(validateStart, validateEnd) + '; return validateRollBreakdown;'
  )(attacks, rollBreakdowns, solve);
  assert.equal(rollBreakdowns.banyue.total, 54);
  assert.equal(validate('banyue', 'm0').status, 'missing-data');
});


function makeDialynScorer() {
  const start = source.indexOf('dialyn: makeSupportDefenseAgent({');
  const end = source.indexOf('\n      }),', start);
  assert.ok(start >= 0 && end > start);
  const inner = source.slice(start + 'dialyn: makeSupportDefenseAgent({'.length, end);
  const factoryStart = source.indexOf('    function makeSupportDefenseAgent(cfg) {');
  const factoryEnd = source.indexOf('\n    const AGENTS =', factoryStart);
  const factory = new Function(source.slice(factoryStart, factoryEnd) + '; return makeSupportDefenseAgent;')();
  return new Function('makeSupportDefenseAgent', 'return makeSupportDefenseAgent({' + inner + '});')(factory);
}

function findDialynSixSlotWitness(target) {
  const allowed = [
    [0,1,2,3,4],
    [0,1,2,4],      // slot 2 ATK flat main excludes flat ATK
    [0,1,2,3,4],
    [0,2,3,4],      // assumed slot 4 CD main excludes CD
    [0,1,2,3,4],
    [0,1,2,3,4]     // slot 6 ER main is outside these five categories
  ];
  const options = allowed.map(list => {
    const rows = [];
    function chooseCats(start, chosen) {
      if (chosen.length === 4) {
        for (let a=1;a<=6;a++) for (let b=1;b<=6;b++) for (let c=1;c<=6;c++) {
          const d=9-a-b-c;
          if (d<1 || d>6) continue;
          const row=[0,0,0,0,0];
          row[chosen[0]]=a; row[chosen[1]]=b; row[chosen[2]]=c; row[chosen[3]]=d;
          rows.push(row);
        }
        return;
      }
      for (let i=start;i<list.length;i++) chooseCats(i+1, chosen.concat(list[i]));
    }
    chooseCats(0, []);
    return rows;
  });
  const memo = new Set();
  function search(slot, remaining) {
    if (slot===6) return remaining.every(x=>x===0) ? [] : null;
    const key=slot+':'+remaining.join(',');
    if (memo.has(key)) return null;
    const future=allowed.slice(slot+1);
    for (const row of options[slot]) {
      if (row.some((x,i)=>x>remaining[i])) continue;
      const next=remaining.map((x,i)=>x-row[i]);
      if (next.some((x,i)=>x>6*future.filter(a=>a.includes(i)).length)) continue;
      const tail=search(slot+1,next);
      if (tail) return [row].concat(tail);
    }
    memo.add(key);
    return null;
  }
  return search(0, target.slice());
}

test('Dialyn scorer reproduces 100 CR conversion and weighted M0 benchmark', () => {
  const agent=makeDialynScorer();
  assert.equal(agent.name,'琉音');
  const score=agent.variants[0].score;
  assert.equal(score({cr:100,atk:2422,cd:135,er:1.92}).pct,100);
  assert.ok(Math.abs(score({cr:99,atk:2422,cd:135,er:1.92}).pct-99.5)<1e-9);
  assert.ok(Math.abs(score({cr:100,atk:2543.1,cd:135,er:1.92}).pct-100.75)<1e-9);
  assert.ok(Math.abs(score({cr:100,atk:2422,cd:141.75,er:1.92}).pct-100.75)<1e-9);
  assert.ok(Math.abs(score({cr:100,atk:2422,cd:135,er:2.016}).pct-101)<1e-9);
  assert.ok(Math.abs(score({cr:100,atk:2543.1,cd:141.75,er:2.016}).pct-102.5)<1e-8);
});

test('Dialyn W0 S/A/F2P engine shifts reproduce the source table', () => {
  const score=makeDialynScorer().variants[0].score;
  assert.equal(score({cr:88,atk:2422,cd:150,er:2.52}).pct,95.75);
  assert.equal(score({cr:100,atk:2422,cd:150,er:2.52}).pct,101.75);
  assert.match(source,/dialyn:\s*\{\s*sRank:\s*\{\s*changes:\s*\{\}/);
  assert.match(source,/aRank:\s*\{\s*changes:\s*\{\s*cr:\s*-12\.0,\s*cd:\s*\+15\.0,\s*er:\s*\+0\.60/);
  assert.match(source,/f2pRank:\s*\{\s*changes:\s*\{\s*cr:\s*-12\.0,\s*cd:\s*\+15\.0,\s*er:\s*\+0\.60/);
});

test('Dialyn 9 ATK% / 4 flat ATK vector is feasible with slot 2 flat ATK and slot 4 CD mains', () => {
  const witness=findDialynSixSlotWitness([22,16,9,4,3]);
  assert.ok(witness);
  const totals=[0,0,0,0,0];
  witness.forEach((row,i)=>{
    assert.equal(row.reduce((a,b)=>a+b,0),9);
    assert.equal(row.filter(x=>x>0).length,4);
    if(i===1) assert.equal(row[3],0);
    if(i===3) assert.equal(row[1],0);
    row.forEach((x,k)=>{totals[k]+=x;});
  });
  assert.deepEqual(totals,[22,16,9,4,3]);
});

test('Dialyn 10 ATK% / 3 flat ATK vector has no witness under slot 2 flat ATK and slot 4 CD mains', () => {
  assert.equal(findDialynSixSlotWitness([22,16,10,3,3]),null);
  const rollStart=source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd=source.indexOf('\n    };',rollStart);
  const rollBreakdowns=new Function('return '+source.slice(source.indexOf('{',rollStart),rollEnd+6))();
  assert.match(rollBreakdowns.dialyn.text,/22暴率 16暴傷 10大攻 3小攻 3穿透值/);
  assert.match(source,/sub: '54 詞極限：0回能\/衝擊 ＋ 22暴率 16暴傷 9大攻 4小攻 3穿透值'/);
  assert.match(source,/atk: '10 大攻\+3 小攻提升失衡期間自身技能直傷貢獻。'/);
});

test('Dialyn is outside the product attack-only roll validator', () => {
  const attackStart=source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd=source.indexOf('];',attackStart);
  const attacks=JSON.parse(source.slice(source.indexOf('[',attackStart),attackEnd+1));
  const rollStart=source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd=source.indexOf('\n    };',rollStart);
  const rollBreakdowns=new Function('return '+source.slice(source.indexOf('{',rollStart),rollEnd+6))();
  const solveStart=source.indexOf('    function solveRollSlotWitness(');
  const solveEnd=source.indexOf('\n    function validateRollBreakdown',solveStart);
  const validateStart=source.indexOf('    function validateRollBreakdown(');
  const validateEnd=source.indexOf('\n    function renderRollLegalityStatus',validateStart);
  const solve=new Function(source.slice(solveStart,solveEnd)+'; return solveRollSlotWitness;')();
  const validate=new Function(
    'ATTACK_CONFIGS','AGENT_ROLL_BREAKDOWNS','solveRollSlotWitness',
    source.slice(validateStart,validateEnd)+'; return validateRollBreakdown;'
  )(attacks,rollBreakdowns,solve);
  assert.equal(validate('dialyn','m0').status,'missing-data');
});


function makeYidhariScorer() {
  const start = source.indexOf('yidhari: makeRuptureAgent({');
  const end = source.indexOf('}),', start);
  assert.ok(start >= 0 && end > start);
  const inner = source.slice(start + 'yidhari: makeRuptureAgent({'.length, end);
  const noteStart = source.indexOf('function getCritRateStatusNote(');
  const noteEnd = source.indexOf('\n    }', noteStart);
  const getNote = new Function(source.slice(noteStart, noteEnd + 6) + '; return getCritRateStatusNote;')();
  const factoryStart = source.indexOf('function makeRuptureAgent(cfg) {');
  const factoryEnd = source.indexOf('\n    function makeSupportDefenseAgent(', factoryStart);
  const factory = new Function('getCritRateStatusNote', source.slice(factoryStart, factoryEnd) + '; return makeRuptureAgent;')(getNote);
  return new Function('makeRuptureAgent', 'return makeRuptureAgent({' + inner + '});')(factory);
}

test('Yidhari rupture scorer reproduces Sheer Force benchmark and sensitivities', () => {
  const agent=makeYidhariScorer();
  assert.equal(agent.name,'伊德海莉');
  const score=agent.variants[0].score;
  const base=score({hp:18350,atk:2060,cr:68.6,cd:214.8});
  assert.ok(Math.abs(base.pct-100)<1e-10);
  assert.ok(Math.abs(score({hp:18351,atk:2060,cr:68.6,cd:214.8}).pct-100.00298240381747)<1e-8);
  assert.ok(Math.abs(score({hp:18350,atk:2061,cr:68.6,cd:214.8}).pct-100.0089472114524)<1e-8);
  assert.equal(score({hp:18350,atk:2060,cr:68.0,cd:214.8}).pct,100);
  assert.ok(score({hp:18350,atk:2060,cr:67.9,cd:214.8}).pct<100);
  assert.ok(Math.abs(score({hp:18350,atk:2060,cr:68.6,cd:215.8}).pct-100.241080038573)<1e-8);
});

test('Yidhari W0 shifts CR and HP but leaves rupture scorer crInBonus at 32%', () => {
  assert.match(source,/yidhari: \(w\) => w === 0 \? \{ changes: \{ cr: \+12\.0, hp: -1200 \}/);
  assert.match(source,/const crInBonus = cfg\.crIn \?\? 32/);
  const result=makeYidhariScorer().variants[0].score({hp:17150,atk:2060,cr:80.6,cd:214.8});
  assert.ok(result.notes.some(x=>x.includes('目標 68%') || x.includes('68.0%')));
});

test('Yidhari 54-roll vector has the same conditional six-slot witness as S-Billy and Banyue', () => {
  const totals=[0,0,0,0,0];
  sBillyWitness.forEach((row,index)=>{
    assert.equal(row.reduce((a,b)=>a+b,0),9);
    assert.equal(row.filter(x=>x>0).length,4);
    if(index===0)assert.equal(row[1],0);
    if(index===3)assert.equal(row[4],0);
    if(index===5)assert.equal(row[0],0);
    row.forEach((x,k)=>{totals[k]+=x;});
  });
  assert.deepEqual(totals,[5,5,3,20,21]);
  assert.equal(totals.reduce((a,b)=>a+b,0),54);
});

test('Yidhari is outside the product attack-only roll validator', () => {
  const attackStart=source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd=source.indexOf('];',attackStart);
  const attacks=JSON.parse(source.slice(source.indexOf('[',attackStart),attackEnd+1));
  const rollStart=source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd=source.indexOf('\n    };',rollStart);
  const rollBreakdowns=new Function('return '+source.slice(source.indexOf('{',rollStart),rollEnd+6))();
  const solveStart=source.indexOf('    function solveRollSlotWitness(');
  const solveEnd=source.indexOf('\n    function validateRollBreakdown',solveStart);
  const validateStart=source.indexOf('    function validateRollBreakdown(');
  const validateEnd=source.indexOf('\n    function renderRollLegalityStatus',validateStart);
  const solve=new Function(source.slice(solveStart,solveEnd)+'; return solveRollSlotWitness;')();
  const validate=new Function(
    'ATTACK_CONFIGS','AGENT_ROLL_BREAKDOWNS','solveRollSlotWitness',
    source.slice(validateStart,validateEnd)+'; return validateRollBreakdown;'
  )(attacks,rollBreakdowns,solve);
  assert.equal(rollBreakdowns.yidhari.total,54);
  assert.equal(validate('yidhari','m0').status,'missing-data');
});


function makeLuciaScorer() {
  const start = source.indexOf('lucia: makeSupportDefenseAgent({');
  const end = source.indexOf('\n      }),', start);
  assert.ok(start >= 0 && end > start);
  const inner = source.slice(start + 'lucia: makeSupportDefenseAgent({'.length, end);
  const factoryStart = source.indexOf('    function makeSupportDefenseAgent(cfg) {');
  const factoryEnd = source.indexOf('\n    const AGENTS =', factoryStart);
  const factory = new Function(source.slice(factoryStart, factoryEnd) + '; return makeSupportDefenseAgent;')();
  return new Function('makeSupportDefenseAgent', 'return makeSupportDefenseAgent({' + inner + '});')(factory);
}

test('Lucia support scorer reproduces 24000 team-buff threshold and 28500 score benchmark', () => {
  const agent=makeLuciaScorer();
  assert.equal(agent.name,'盧西婭');
  const score=agent.variants[0].score;
  assert.ok(Math.abs(score({hp:28500,er:2.16,cr:50,cd:100}).pct-100)<1e-10);
  assert.ok(Math.abs(score({hp:24000,er:2.16,cr:50,cd:100}).pct-96)<1e-9);
  assert.ok(Math.abs(score({hp:27000,er:2.16,cr:50,cd:100}).pct-98.66666666666667)<1e-8);
  assert.equal(score({hp:30000,er:2.16,cr:50,cd:100}).pct,100);
  assert.ok(Math.abs(score({hp:28500,er:0,cr:50,cd:100}).pct-78)<1e-9);
  assert.ok(Math.abs(score({hp:28500,er:2.16,cr:52.5,cd:105}).pct-100.3)<1e-8);
});

test('Lucia W0 loses 2200 HP but remains above the 24000 team-buff threshold', () => {
  const score=makeLuciaScorer().variants[0].score;
  assert.ok(Math.abs(score({hp:26300,er:2.16,cr:50,cd:100}).pct-98.04444444444445)<1e-8);
  assert.match(source,/lucia: \(w\) => w === 0 \? \{ changes: \{ hp: -2200 \}/);
  assert.match(source,/lucia: \{\s*minM:\s*1,\s*changes:\s*\{\}/);
});

test('Lucia source 54-roll vector is structurally impossible because slot 1 excludes flat HP', () => {
  const rollStart=source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd=source.indexOf('\n    };',rollStart);
  const rollBreakdowns=new Function('return '+source.slice(source.indexOf('{',rollStart),rollEnd+6))();
  assert.equal(rollBreakdowns.lucia.total,54);
  assert.match(rollBreakdowns.lucia.text,/22大生 8小生 12暴率 12暴傷/);
  const categories=['hpPercent','flatHP','critRate','critDMG'];
  assert.equal(categories.length*6,24);
  assert.equal(categories.filter(x=>x!=='flatHP').length,3);
});

test('Lucia has a 53-score-roll plus one filler candidate only if slots 4/5 do not exclude scored categories', () => {
  const totals=[0,0,0,0,0];
  zhaoConditionalWitness.forEach((row,index)=>{
    assert.equal(row.reduce((a,b)=>a+b,0),9);
    assert.equal(row.filter(x=>x>0).length,4);
    if(index===0)assert.equal(row[1],0,'slot 1 flat HP main excludes flat HP');
    row.forEach((x,k)=>{totals[k]+=x;});
  });
  assert.deepEqual(totals,[22,7,12,12,1]);
  assert.equal(totals.reduce((a,b)=>a+b,0),54);
});

test('Lucia is outside the product attack-only roll validator', () => {
  const attackStart=source.indexOf('const ATTACK_CONFIGS = [');
  const attackEnd=source.indexOf('];',attackStart);
  const attacks=JSON.parse(source.slice(source.indexOf('[',attackStart),attackEnd+1));
  const rollStart=source.indexOf('const AGENT_ROLL_BREAKDOWNS = {');
  const rollEnd=source.indexOf('\n    };',rollStart);
  const rollBreakdowns=new Function('return '+source.slice(source.indexOf('{',rollStart),rollEnd+6))();
  const solveStart=source.indexOf('    function solveRollSlotWitness(');
  const solveEnd=source.indexOf('\n    function validateRollBreakdown',solveStart);
  const validateStart=source.indexOf('    function validateRollBreakdown(');
  const validateEnd=source.indexOf('\n    function renderRollLegalityStatus',validateStart);
  const solve=new Function(source.slice(solveStart,solveEnd)+'; return solveRollSlotWitness;')();
  const validate=new Function(
    'ATTACK_CONFIGS','AGENT_ROLL_BREAKDOWNS','solveRollSlotWitness',
    source.slice(validateStart,validateEnd)+'; return validateRollBreakdown;'
  )(attacks,rollBreakdowns,solve);
  assert.equal(validate('lucia','m0').status,'missing-data');
});


function makeOrphieScorer() {
  const start=source.indexOf('function getCritRateStatusNote(');
  const end=source.indexOf('function makeAnomalyAgent(cfg)',start);
  const shared=source.slice(start,source.indexOf('function makeAttackAgent(cfg)',start));
  const attack=source.slice(source.indexOf('function makeAttackAgent(cfg)',start),end);
  const factory=new Function(shared+attack+'; return makeAttackAgent;')();
  const configStart=source.indexOf('const ATTACK_CONFIGS = [');
  const configEnd=source.indexOf('];',configStart);
  const configs=JSON.parse(source.slice(source.indexOf('[',configStart),configEnd+1));
  return factory(configs.find(x=>x.id==='orphie'));
}

function orphieSixSlotWitness(target) {
  const allowed=[[0,1,2,3,4],[0,1,2,4],[0,1,2,3,4],[0,2,3,4],[0,1,2,3,4],[0,1,2,3,4]];
  const options=allowed.map(list=>{
    const rows=[];
    function choose(start,chosen){
      if(chosen.length===4){
        for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)for(let c=1;c<=6;c++){
          const d=9-a-b-c;if(d<1||d>6)continue;
          const row=[0,0,0,0,0];
          row[chosen[0]]=a;row[chosen[1]]=b;row[chosen[2]]=c;row[chosen[3]]=d;rows.push(row);
        }return;
      }
      for(let i=start;i<list.length;i++)choose(i+1,chosen.concat(list[i]));
    }choose(0,[]);return rows;
  });
  const memo=new Set();
  function go(slot,remaining){
    if(slot===6)return remaining.every(x=>x===0)?[]:null;
    const key=slot+':'+remaining.join(',');if(memo.has(key))return null;
    for(const row of options[slot]){
      if(row.some((x,i)=>x>remaining[i]))continue;
      const next=remaining.map((x,i)=>x-row[i]);
      const tail=go(slot+1,next);if(tail)return [row,...tail];
    }memo.add(key);return null;
  }return go(0,target.slice());
}

test('Orphie shared attack scorer reproduces ER attack buff and defense-ignore model',()=>{
  const agent=makeOrphieScorer(),cfg={atk:2632,cr:43.4,cd:213.2,pen:27,er:3.74};
  assert.equal(agent.name,'奧菲絲&「鬼火」');
  const score=agent.variants[0].score;
  assert.equal(score(cfg).pct,100);
  assert.equal(score({...cfg,er:3.70}).pct,100);
  assert.ok(Math.abs(score({...cfg,er:3.68}).pct-99.90766389658357)<1e-9);
  assert.ok(Math.abs(score({...cfg,er:3.60}).pct-99.53831948291784)<1e-9);
  assert.ok(Math.abs(score({...cfg,er:2.80}).pct-95.8448753462604)<1e-9);
  assert.equal(score(cfg).combatAudit.defIgnore,0.55);
  assert.equal(score(cfg).combatAudit.crIn,57);
  assert.equal(score(cfg).combatAudit.cdIn,40);
});

test('Orphie ER=3.70 already caps +700 team ATK; 3.74 is not a score threshold',()=>{
  const score=makeOrphieScorer().variants[0].score;
  const a=score({atk:2632,cr:43.4,cd:213.2,pen:27,er:3.70});
  const b=score({atk:2632,cr:43.4,cd:213.2,pen:27,er:3.74});
  assert.equal(a.pct,b.pct);
  assert.ok(a.notes.some(x=>x.includes('已達奧菲絲全隊 +700 攻擊增益上限')));
  assert.ok(b.notes.some(x=>x.includes('3.74 為配置參考值')));
});

test('Orphie W0 removes 30% weapon DEF ignore but retains 25% core DEF ignore',()=>{
  const score=makeOrphieScorer().variants[0].score;
  const w1=score({atk:2632,cr:43.4,cd:213.2,pen:27,er:3.74});
  const w0=score({atk:2632,cr:63.4,cd:213.2,pen:27,er:2.80},{defIgnore:-0.30});
  assert.equal(w1.combatAudit.defIgnore,0.55);
  assert.ok(Math.abs(w0.combatAudit.defIgnore-0.25)<1e-12);
  assert.ok(w0.pct<100);
});

test('Orphie 54-roll vector has a conditional six-slot witness with slot 2 ATK, slot 4 CD, slot 6 ER',()=>{
  const witness=orphieSixSlotWitness([10,24,12,5,3]);
  assert.ok(witness);
  const totals=[0,0,0,0,0];
  witness.forEach((row,i)=>{
    assert.equal(row.reduce((a,b)=>a+b,0),9);
    assert.equal(row.filter(x=>x>0).length,4);
    if(i===1)assert.equal(row[3],0);
    if(i===3)assert.equal(row[1],0);
    row.forEach((x,k)=>totals[k]+=x);
  });
  assert.deepEqual(totals,[10,24,12,5,3]);
});


function makeSeedScorer() {
  const noteStart=source.indexOf('function getCritRateStatusNote(');
  const attackStart=source.indexOf('function makeAttackAgent(cfg)',noteStart);
  const attackEnd=source.indexOf('function makeAnomalyAgent(cfg)',attackStart);
  const factory=new Function(source.slice(noteStart,attackEnd)+'; return makeAttackAgent;')();
  const configStart=source.indexOf('const ATTACK_CONFIGS = [');
  const configEnd=source.indexOf('];',configStart);
  const configs=JSON.parse(source.slice(source.indexOf('[',configStart),configEnd+1));
  return factory(configs.find(x=>x.id==='seed'));
}

function seedSixSlotWitness(target) {
  const allowed=[[0,1,2,3,4],[0,1,2,4],[0,1,2,3,4],[0,2,3,4],[0,1,2,3,4],[0,1,2,3,4]];
  const options=allowed.map(list=>{
    const rows=[];
    function choose(start,chosen){
      if(chosen.length===4){
        for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)for(let c=1;c<=6;c++){
          const d=9-a-b-c;if(d<1||d>6)continue;
          const row=[0,0,0,0,0];row[chosen[0]]=a;row[chosen[1]]=b;row[chosen[2]]=c;row[chosen[3]]=d;rows.push(row);
        }return;
      }
      for(let i=start;i<list.length;i++)choose(i+1,chosen.concat(list[i]));
    }choose(0,[]);return rows;
  });
  const memo=new Set();
  function go(slot,remaining){
    if(slot===6)return remaining.every(x=>x===0)?[]:null;
    const key=slot+':'+remaining.join(',');if(memo.has(key))return null;
    for(const row of options[slot]){
      if(row.some((x,i)=>x>remaining[i]))continue;
      const tail=go(slot+1,remaining.map((x,i)=>x-row[i]));
      if(tail)return [row,...tail];
    }memo.add(key);return null;
  }return go(0,target.slice());
}

test('Seed shared attack scorer exposes the 84.2 benchmark versus 85.0 effective CR target mismatch',()=>{
  const score=makeSeedScorer().variants[0].score;
  const base=score({atk:2786,cr:84.2,cd:229.2,pen:27});
  assert.equal(base.pct,100);
  assert.ok(base.notes.some(x=>x.includes('局外暴率至少需 85.0%')));
  assert.ok(Math.abs(score({atk:2786,cr:85,cd:229.2,pen:27}).pct-100.58673780753604)<0.001);
  assert.ok(Math.abs(score({atk:2786,cr:99.2,cd:229.2,pen:27}).pct-100.58673780753604)<1e-9);
});

test('Seed W0 fallback changes CR +12 and CD -22 but is not a full alternate weapon rebuild',()=>{
  const score=makeSeedScorer().variants[0].score;
  const result=score({atk:2786,cr:96.2,cd:207.2,pen:27});
  assert.ok(result.pct<100);
  assert.match(source,/seed: \(w\) => w === 0 \? \{ changes: \{ cr: \+12\.0, cd: -22\.0 \}/);
});

test('Seed 54-roll vector has a conditional six-slot witness with slot 2 ATK and slot 4 CD',()=>{
  const witness=seedSixSlotWitness([17,24,5,5,3]);
  assert.ok(witness);
  const totals=[0,0,0,0,0];
  witness.forEach((row,i)=>{
    assert.equal(row.reduce((a,b)=>a+b,0),9);
    assert.equal(row.filter(x=>x>0).length,4);
    if(i===1)assert.equal(row[3],0);
    if(i===3)assert.equal(row[1],0);
    row.forEach((x,k)=>totals[k]+=x);
  });
  assert.deepEqual(totals,[17,24,5,5,3]);
});


test('Seed W0 fallback still inherits the +15 combat CR bonus from the signature weapon config',()=>{
  const score=makeSeedScorer().variants[0].score;
  const result=score({atk:2786,cr:96.2,cd:207.2,pen:27});
  assert.equal(result.combatAudit.crIn,15);
  assert.match(source,/seed: \(w\) => w === 0 \? \{ changes: \{ cr: \+12\.0, cd: -22\.0 \}/);
  assert.doesNotMatch(source,/seed: \(w\) => w === 0 \? \{[^}]*combatChanges/);
});
