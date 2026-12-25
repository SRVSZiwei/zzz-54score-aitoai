import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');
const attackStart = html.indexOf('const ATTACK_CONFIGS = ');
const arrayStart = html.indexOf('[', attackStart);
const arrayEnd = html.indexOf('];', arrayStart);
assert.ok(attackStart >= 0 && arrayEnd > arrayStart, 'ATTACK_CONFIGS JSON must be present');
const configs = JSON.parse(html.slice(arrayStart, arrayEnd + 1));
const witness = fs.readFileSync('docs/testing/2026-12-18-v71-attack-54-substat-slot-feasibility-audit.md', 'utf8');

test('54-01 all 14 current attack configs sum to exactly 54', () => {
  assert.equal(configs.length, 14);
  for (const cfg of configs) {
    const m = cfg.sub.match(/54 詞極限：(\d+)暴率\s+(\d+)暴傷\s+(\d+)大攻\s+(\d+)小攻\s+(\d+)穿透值/);
    assert.ok(m, cfg.name + ' must have a parseable five-category allocation');
    assert.equal(m.slice(1).map(Number).reduce((a, b) => a + b, 0), 54, cfg.name);
    assert.equal(Number(m[4]), 5, cfg.name + ' fixed ATK substat count');
    assert.equal(Number(m[5]), 3, cfg.name + ' fixed PEN substat count');
  }
});

test('54-02 F-210 witness table contains six legal slots for all 14 current attack configs', () => {
  const lines = witness.split(/\r?\n/).filter(line => /^\| [^|]+\| \d+\/\d+/.test(line));
  const byName = new Map(lines.map(line => {
    const cells = line.split('|').slice(1, -1).map(x => x.trim());
    return [cells[0], cells.slice(1).map(x => x.split('/').map(Number))];
  }));
  const fixedCount = [1, 1, 1, 2, 1, 2];
  const required = [
    { cr: 1, cd: 1, atk: 1 }, { cr: 1, cd: 1, atk: 1 },
    { cr: 1, cd: 1, atk: 1 }, { cr: 1, cd: 0, atk: 1 },
    { cr: 1, cd: 1, atk: 1 }, { cr: 1, cd: 1, atk: 0 }
  ];
  assert.equal(byName.size, 14);
  for (const cfg of configs) {
    const m = cfg.sub.match(/54 詞極限：(\d+)暴率\s+(\d+)暴傷\s+(\d+)大攻\s+(\d+)小攻\s+(\d+)穿透值/);
    const target = m.slice(1).map(Number);
    const slots = byName.get(cfg.name);
    assert.ok(slots, cfg.name + ' must have a witness');
    assert.equal(slots.length, 6);
    const totals = [0, 0, 0];
    slots.forEach(([cr, cd, atk], i) => {
      totals[0] += cr; totals[1] += cd; totals[2] += atk;
      assert.ok(cr >= required[i].cr && cr <= 6, cfg.name + ' slot ' + (i + 1) + ' CR');
      assert.ok(cd >= required[i].cd && cd <= 6, cfg.name + ' slot ' + (i + 1) + ' CD');
      assert.ok(atk >= required[i].atk && atk <= 6, cfg.name + ' slot ' + (i + 1) + ' ATK');
      if (!required[i].cd) assert.equal(cd, 0);
      if (!required[i].atk) assert.equal(atk, 0);
      assert.equal(cr + cd + atk + fixedCount[i], 9, cfg.name + ' slot ' + (i + 1) + ' total');
    });
    assert.deepEqual(totals, target.slice(0, 3), cfg.name + ' category totals');
    assert.equal(target[3], 5);
    assert.equal(target[4], 3);
  }
});

test('54-03 Seth score weights and notes cover all three score inputs separately', () => {
  const marker = "seth: makeSupportDefenseAgent({";
  const start = html.indexOf(marker);
  const end = html.indexOf("\n      })", start);
  assert.ok(start >= 0 && end > start);
  const block = html.slice(start, end);
  assert.match(block, /0\.60 \* atkS \+ 0\.25 \* erS \+ 0\.15 \* apS/);
  assert.match(block, /尚未達 2,850 護盾厚度參考上限/);
  assert.match(block, /尚未達 2\.04 循環參考門檻/);
  assert.match(block, /尚未達 240 個人補傷參考基準/);
  assert.match(block, /核心技升滿後提供的 \+100 異常精通是技能效果/);
});

test('54-04 current shared crit note keeps the 58% out-of-combat floor for Manato', () => {
  const start = html.indexOf('function getCritRateStatusNote(');
  const end = html.indexOf('\n    function getCritThresholdStatusNote', start);
  assert.ok(start >= 0 && end > start);
  const fn = html.slice(start, end);
  const context = { currentLang: 'zh-TW' };
  vm.runInNewContext(fn + '\nthis.note = getCritRateStatusNote;', context);
  const below = context.note(57.9, 42, 58);
  const exact = context.note(58, 42, 58);
  const over = context.note(60, 42, 58);
  assert.match(below, /尚未達 100%/);
  assert.match(below, /至少需 58\.0%/);
  assert.match(exact, /正好 100%/);
  assert.match(over, /超出 100%/);
  assert.match(over, /至少 58\.0%/);
});

test('54-05 every literal 54-roll extreme allocation in the product sums to 54', () => {
  const matches = [...html.matchAll(/54\\s*詞極限[：:]\\s*(\\d+)暴率\\s+(\\d+)暴傷\\s+(\\d+)大攻\\s+(\\d+)小攻\\s+(\\d+)穿透值/g)];
  assert.equal(matches.length, 15);
  for (const match of matches) {
    const values = match.slice(1).map(Number);
    assert.equal(values.reduce((a, b) => a + b, 0), 54);
    assert.equal(values[3], 5);
    assert.equal(values[4], 3);
  }
});

test('54-06 attack benchmark crit rates are explicitly classified against 100%', () => {
  const below = [];
  const atOrAbove = [];
  for (const cfg of configs) {
    const inCombat = Math.round((cfg.cr + cfg.crIn) * 10) / 10;
    const floor = Math.max(0, +(100 - cfg.crIn).toFixed(1));
    assert.ok(floor >= 0);
    if (inCombat < 100) below.push(cfg.name);
    else atOrAbove.push(cfg.name);
  }
  assert.equal(below.length, 11);
  assert.equal(atOrAbove.length, 3);
  assert.match(html, /notes\.push\(getCritRateStatusNote\(v\.cr, effectiveCrIn, targetCr\)\)/);
});
