import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../../shared/app/ZZZ54Score_v70_Source.html', import.meta.url), 'utf8');
const helperStart = html.indexOf('    function evaluateVariantScore(');
const helperEnd = html.indexOf('\n    function updateScore()', helperStart);
assert.ok(helperStart >= 0 && helperEnd > helperStart);
const evaluateVariantScore = new Function('localizeText', html.slice(helperStart, helperEnd) + '; return evaluateVariantScore;')((s) => s);
test('27 former outer model caps are removed', () => {
  assert.equal((html.match(/^\s*const pct = Math\.min\(105,/gm) || []).length, 0);
});
test('104.9 and 105 remain unchanged', () => {
  for (const value of [104.9, 105]) { const r=evaluateVariantScore({score:()=>({pct:value,notes:[]})},{}); assert.equal(r.rawPct,value); assert.equal(r.displayPct,value); }
});
test('105.1 and 110 preserve raw values while display caps at 105', () => {
  for (const value of [105.1,110]) { const r=evaluateVariantScore({score:()=>({pct:value,notes:[]})},{}); assert.equal(r.rawPct,value); assert.equal(r.displayPct,105); assert.match(r.notes.join(' '),/105/); }
});
test('negative score is clamped for display only', () => { const r=evaluateVariantScore({score:()=>({pct:-5,notes:[]})},{}); assert.equal(r.rawPct,-5); assert.equal(r.displayPct,0); });
test('non-finite model output is safe and warned', () => { const r=evaluateVariantScore({score:()=>({pct:NaN,notes:[]})},{}); assert.equal(r.rawPct,0); assert.equal(r.displayPct,0); assert.ok(r.notes.length); });
test('rater uses rawPct while Box retains displayPct', () => { assert.match(html,/const rawPct = res\.rawPct;/); assert.match(html,/lastComputedPct = \+displayRawPct\.toFixed\(1\);/); });
test('mini panel and mini Box save use shared evaluator', () => { assert.match(html,/const res = evaluateVariantScore\(v, state\.values \|\| \{\}\);/); assert.match(html,/evaluateVariantScore\(getVariant\(\), state\.values \|\| \{\}\)\.displayPct/); });
test('both inline JavaScript blocks compile', () => { const blocks=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(s=>s.trim()); assert.equal(blocks.length,2); for(const block of blocks) assert.doesNotThrow(()=>new Function(block)); });
