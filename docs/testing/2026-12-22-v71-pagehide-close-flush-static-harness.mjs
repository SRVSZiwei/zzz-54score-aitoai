import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');
const py = readFileSync('desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py', 'utf8');

function between(source, start, end) {
  const a = source.indexOf(start);
  assert.notEqual(a, -1, `missing start anchor: ${start}`);
  const b = source.indexOf(end, a + start.length);
  assert.notEqual(b, -1, `missing end anchor: ${end}`);
  return source.slice(a, b);
}

const flush = between(html, 'async function flushPendingSaves()', 'window.__ZZZ54_FLUSH_SAVES = flushPendingSaves;');
const pagehide = between(html, "window.addEventListener('pagehide'", 'let isBootstrapping = true;');
const closeHelper = between(py, 'def flush_window_saves_before_close(', '\ndef init_log_path');
const closeEvent = between(py, 'def _on_closing():', '\n        try:\n            window.events.shown');

test('HTML exposes a callable flush function for the host', () => {
  assert.match(html, /window\.__ZZZ54_FLUSH_SAVES\s*=\s*flushPendingSaves/);
});

test('HTML flush awaits the Native save chain', () => {
  assert.match(flush, /await\s+desktopDiskSaveChain/);
});

test('HTML flush awaits the Linked save chain', () => {
  assert.match(flush, /await\s+linkedFileSaveChain/);
});

test('HTML flush catches queue rejection and returns false', () => {
  assert.match(flush, /catch\s*\(e\)\s*\{\s*return false;\s*\}/);
});

test('HTML flush result still depends on shared last-ok flags', () => {
  assert.match(flush, /return\s+desktopDiskSaveLastOk\s*&&\s*linkedFileSaveLastOk/);
});

test('pagehide handler invokes flush', () => {
  assert.match(pagehide, /flushPendingSaves\(\)/);
});

test('pagehide handler discards completion and suppresses rejection', () => {
  assert.match(pagehide, /flushPendingSaves\(\)\.catch\(\(\)\s*=>\s*\{\s*\}\)/);
  assert.doesNotMatch(pagehide, /await\s+flushPendingSaves/);
});

test('HTML has no beforeunload handler', () => {
  assert.doesNotMatch(html, /addEventListener\s*\(\s*['"]beforeunload['"]/);
});

test('HTML has no visibilitychange flush handler', () => {
  assert.doesNotMatch(html, /addEventListener\s*\(\s*['"]visibilitychange['"]/);
});

test('Python close helper calls the exposed HTML flush API', () => {
  assert.match(closeHelper, /window\.__ZZZ54_FLUSH_SAVES\s*\?\s*window\.__ZZZ54_FLUSH_SAVES\(\)\s*:\s*false/);
});

test('Python close helper waits for the asynchronous callback with a timeout', () => {
  assert.match(closeHelper, /completed\.wait\(max\(0\.1,\s*float\(timeout\)\)\)/);
});

test('Python close helper accepts only literal true from the callback', () => {
  assert.match(closeHelper, /result\["ok"\]\s*=\s*value\s+is\s+True/);
});

test('Python close event cancels close when flush is not confirmed', () => {
  assert.match(closeEvent, /if not flush_ok:[\s\S]*?return False/);
});

test('Python close event permits close after confirmed flush', () => {
  assert.match(closeEvent, /EVENT_CLOSE_FLUSH_OK[\s\S]*?return True/);
});

test('not-loaded window bypasses close flush in current code', () => {
  assert.match(closeEvent, /if not diag_state\["loaded"\]:\s*return True/);
});
