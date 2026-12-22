/**
 * CB-01 static probe.
 *
 * Usage from repository root:
 *   node docs/testing/2026-12-23-v71-CB01-import-handler-static-probe.mjs shared/app/ZZZ54Score_v70_Source.html
 *
 * This reads and inspects the actual checked-out product source. It does NOT execute
 * the production callback, emulate browser storage, or prove durable persistence.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const sourcePath = process.argv[2];
if (!sourcePath) throw new Error('Usage: node <probe.mjs> <product-html-path>');
const source = fs.readFileSync(sourcePath, 'utf8');
const marker = "document.getElementById('btn-io-confirm')?.addEventListener('click', () => {";
const start = source.indexOf(marker);
if (start < 0) throw new Error('CB-01 import handler marker not found');
const open = source.indexOf('{', start + marker.length - 1);
let depth = 0, quote = null, escaped = false, end = -1;
for (let i = open; i < source.length; i++) {
  const c = source[i];
  if (quote) {
    if (escaped) escaped = false;
    else if (c === '\\') escaped = true;
    else if (c === quote) quote = null;
    continue;
  }
  if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
  if (c === '{') depth++;
  else if (c === '}') {
    depth--;
    if (depth === 0) { end = i + 1; break; }
  }
}
if (end < 0) throw new Error('Could not isolate balanced import callback');
const handler = source.slice(start, end);
const pos = (s) => handler.indexOf(s);

test('CB01-S01 production import handler is locatable and balanced', () => {
  assert.ok(start >= 0 && end > start);
});
test('CB01-S02 JSON parse and root-object gate precede memory mutation', () => {
  assert.ok(pos('JSON.parse(raw)') >= 0);
  assert.ok(pos("if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))") > pos('JSON.parse(raw)'));
  assert.ok(pos('userBox = cleaned;') > pos('JSON.parse(raw)'));
});
test('CB01-S03 apply phase has an explicit rollback snapshot and restoration path', () => {
  assert.ok(pos('const rollback = {') >= 0);
  assert.ok(pos('} catch(importError) {') > pos('const rollback = {'));
  assert.ok(pos('userBox = rollback.userBox;') > pos('} catch(importError) {'));
  assert.ok(pos('throw importError;') > pos('userBox = rollback.userBox;'));
});
test('CB01-S04 Browser Box write exception is caught and only warns', () => {
  const i = pos('localStorage.setItem(STORAGE_KEY, JSON.stringify(userBox))');
  assert.ok(i >= 0);
  assert.ok(handler.indexOf('catch(e) { warnStorageWriteFailure(); }', i) > i);
});
test('CB01-S05 supplied Browser sections have distinct write callsites', () => {
  for (const key of ['STORAGE_KEY','NOTES_KEY','PORTRAITS_KEY','PREFS_KEY','LANG_KEY'])
    assert.ok(pos(`localStorage.setItem(${key},`) >= 0, `${key} write missing`);
});
test('CB01-S06 desktop sync call follows Browser write attempts', () => {
  const lastBrowserWrite = Math.max(...['STORAGE_KEY','NOTES_KEY','PORTRAITS_KEY','PREFS_KEY','LANG_KEY'].map(k => pos(`localStorage.setItem(${k},`)));
  assert.ok(pos('syncDesktopDiskSave();') > lastBrowserWrite);
});
test('CB01-S07 modal close and success toast follow writes without checking their outcomes', () => {
  const closeAt = pos("document.getElementById('io-modal')?.classList.add('hidden')");
  const toastAt = pos('showShareToast(');
  assert.ok(closeAt > pos('syncDesktopDiskSave();'));
  assert.ok(toastAt > closeAt);
  assert.equal(handler.includes('browserWriteSucceeded'), false);
  assert.equal(handler.includes('throw e;'), false);
});
test('CB01-S08 success toast has no per-destination result aggregation gate', () => {
  assert.ok(pos('showShareToast(') >= 0);
  assert.equal(handler.includes('destinationResults'), false);
  assert.equal(handler.includes('saveResult'), false);
  assert.equal(handler.includes('Promise.allSettled'), false);
});
test('CB01-S09 outer catch displays import failure for thrown errors', () => {
  assert.ok(handler.includes('catch (err) {'));
  assert.ok(handler.includes('JSON 格式錯誤，匯入失敗：'));
});
test('CB01-S10 this suite is source-static, not a runtime persistence test', () => {
  assert.ok(handler.includes('localStorage.setItem('));
  assert.ok(handler.includes('warnStorageWriteFailure()'));
});

test('CB01-S11 desktop sync is invoked without awaiting its completion before success toast', () => {
  const syncAt = pos('syncDesktopDiskSave();');
  const toastAt = pos('showShareToast(');
  assert.ok(syncAt >= 0 && toastAt > syncAt);
  assert.equal(handler.includes('await syncDesktopDiskSave()'), false);
});
test('CB01-S12 warning toast and import-success toast are both reachable in the same handler', () => {
  const warningAt = pos('warnStorageWriteFailure()');
  const successAt = pos('showShareToast(');
  assert.ok(warningAt >= 0 && successAt > warningAt);
});
