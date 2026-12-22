import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = name => fs.readFileSync(new URL(name, import.meta.url), 'utf8');
const json = read('./2026-12-21-v71-json-import-browser-destination-runtime-harness.mjs');
const bind = read('./2026-12-21-v71-linked-bind-runtime-harness.mjs');
const hydrate = read('./2026-12-21-v71-native-hydrate-runtime-harness.mjs');
const flush = read('./2026-12-21-v71-save-flush-runtime-harness.mjs');
const linked = read('./2026-12-21-v71-linked-write-close-abort-runtime-harness.mjs');
const v2 = read('./2026-12-21-v71-WP18-WP24-result-contract-model-harness-v2.mjs');
const v3 = read('./2026-12-22-v71-WP18-WP24-result-contract-model-harness-v3.mjs');
const matrix = read('./2026-12-22-v71-WP18-WP24-v3-evidence-matrix.md');
const has = (source, ...parts) => parts.every(part => source.includes(part));

test('EVM-01 JSON import has healthy, selective and all-key failure cases', () => {
  assert.ok(has(json, "await runCase([])", "await runCase(['box'])",
    "await runCase(['box','notes','portraits','prefs','lang'])"));
  assert.ok(has(json, "partial.successToast", "partial.nativeSyncAttempts!==1",
    "allFail.failed.length!==5"));
});
test('EVM-02 Linked bind covers three blocked guards and selective Browser failure', () => {
  assert.ok(has(bind, "const flags=['notesStorageReadBlocked','portraitsStorageReadBlocked','prefsStorageReadBlocked']",
    "results.push(await runCase(null,['synthetic-box']))"));
  assert.ok(has(bind, "r.linkedActive&&r.successToast&&r.queuedTimers===0",
    "partial.linkedCalls.join(',')==='createWritable,write,close'"));
});
test('EVM-03 Native hydrate distinguishes all-key and selective Browser recovery failures', () => {
  assert.ok(has(hydrate, "await runCase(['synthetic-box','synthetic-notes','synthetic-portraits','synthetic-prefs'])",
    "await runCase(['synthetic-box'])", "!selective.structuredDestinationResult"));
});
test('EVM-04 Save flush has all nine named scenarios', () => {
  for (const name of ['browser-only-success','browser-only-write-failure','blocked-after-previous-success',
    'no-usable-destination','native-write-false','native-write-reject','native-write-pending',
    'linked-debounce-flushed-before-close','linked-close-reject']) assert.ok(flush.includes("scenario('"+name+"'"));
  assert.ok(has(flush, "timeoutObservation:timed", "releaseNative(true)",
    "order.join(',')!=='createWritable,write,close,abort'"));
});
test('EVM-05 Linked write harness covers six failure points and exact cleanup behavior', () => {
  assert.ok(has(linked, "['none','createWritable','write','close','write_abort','close_abort']",
    "calls.includes('abort')", "context.linkedFileSaveLastOk===false"));
});
test('EVM-06 V3 model suite is separate from product runtime harnesses', () => {
  for (let i=1;i<=20;i++) assert.ok(v3.includes("'V3-"+String(i).padStart(2,'0')));
  assert.ok(v3.includes('export function createAttempt'));
  assert.ok(!v3.includes('readFileSync') && !v3.includes('ZZZ54Score_v70_Source.html'));
});
test('EVM-07 V2 R/G model tests are not runtime callback tests', () => {
  for (const label of ['R01','R15','G01','G08']) assert.ok(v2.includes("'"+label));
  assert.ok(!v2.includes('ZZZ54Score_v70_Source.html'));
});
test('EVM-08 Matrix distinguishes runtime, static, model and physical evidence', () => {
  assert.ok(has(matrix, '24 個 synthetic cases', 'MAP-01–MAP-15 共 15 tests',
    'V2 R01–R15／G01–G08 與 V3-01–20', '目前 0 cases'));
});
test('EVM-09 Matrix preserves unresolved policy boundaries', () => {
  assert.ok(has(matrix, 'WP-15 unknown role/field policy', 'WP-18 source authority/revision/conflict',
    'WP-21 ordering', 'WP-24 close gate/deadline/cancellation', 'Empty Box clear confirmation'));
});
test('EVM-10 Matrix explicitly forbids mock-to-physical overclaim', () => {
  assert.ok(has(matrix, '不是 Chromium、Windows、WebView2 或實體磁碟驗收',
    'Linked close mock resolve 不等於真實 OS durable flush',
    '任何線上實機測試前先交接 1-2（Gemini Hydrogen）'));
});
