import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const read=p=>fs.readFileSync(p,'utf8');
const files={
  json:read('docs/testing/2026-12-21-v71-json-import-browser-destination-runtime-harness.mjs'),
  bind:read('docs/testing/2026-12-21-v71-linked-bind-runtime-harness.mjs'),
  hydrate:read('docs/testing/2026-12-21-v71-native-hydrate-runtime-harness.mjs'),
  flush:read('docs/testing/2026-12-21-v71-save-flush-runtime-harness.mjs'),
  linked:read('docs/testing/2026-12-21-v71-linked-write-close-abort-runtime-harness.mjs')
};
const has=(source,...needles)=>needles.every(n=>source.includes(n));

test('MAP-01 product source contains the JSON import callback anchor',()=>{
 assert.ok(html.includes("document.getElementById('btn-io-confirm')?.addEventListener('click', () => {"));
 assert.ok(files.json.includes("btn-io-confirm"));
});
test('MAP-02 JSON import separates in-memory apply from Browser writes',()=>{
 assert.ok(has(html,'isBootstrapping = true;','userBox = cleaned;','localStorage.setItem(STORAGE_KEY, JSON.stringify(userBox))'));
 assert.ok(files.json.includes('browser-write-warning'));
});
test('MAP-03 JSON import Browser writes are staged and rolled back after a failed destination',()=>{
 assert.ok(has(html,'importWrites.push([NOTES_KEY, JSON.stringify(userNotes)])','importWrites.push([PORTRAITS_KEY, JSON.stringify(userPortraits)])','importWrites.push([PREFS_KEY, JSON.stringify(buildFullDesktopPayload().prefs)])','importWrites.push([LANG_KEY, currentLang])'));
 assert.ok(has(html,'localStorage.getItem(key)','attemptedBrowserKeys.push(key)','localStorage.removeItem(key)','browserRollbackFailed'));
 assert.ok(files.json.includes('cancelledWithRollback'));
});
test('MAP-04 JSON import sync schedule and success toast are distinct later events',()=>{
 assert.ok(has(html,'syncDesktopDiskSave();',"匯入成功（共載入"));
 assert.ok(files.json.includes('nativeSyncAttempts'));
});
test('MAP-05 Linked bind has separate picker/read/restore/handle activation anchors',()=>{
 assert.ok(has(html,'window.showSaveFilePicker','handle.getFile()','linkedFileHandle = handle;','已讀取並綁定本機自動存檔'));
 assert.ok(files.bind.includes('linkedActive'));
});
test('MAP-06 Linked bind calls saveStorage after handle activation and has guard behavior',()=>{
 assert.ok(has(html,'linkedFileHandle = handle;','saveStorage();','if (boxStorageReadBlocked || notesStorageReadBlocked || portraitsStorageReadBlocked || prefsStorageReadBlocked)'));
 assert.ok(files.bind.includes('queuedTimers'));
});
test('MAP-07 Native hydrate read is a source read with explicit timeout',()=>{
 assert.ok(has(html,'const hydrateFromPywebview = async () => {','window.pywebview.api.load_save()','Native save read timed out'));
 assert.ok(files.hydrate.includes('HYDRATE_DONE'));
});
test('MAP-08 Native hydrate applies before Browser recovery writes and catches each write',()=>{
 const apply=html.indexOf('nativeSaveReadOk = true;',html.indexOf('const hydrateFromPywebview = async () => {'));
 const boxWrite=html.indexOf('localStorage.setItem(STORAGE_KEY',apply);
 assert.ok(apply>=0&&boxWrite>apply);
 assert.ok(files.hydrate.includes('structuredDestinationResult'));
});
test('MAP-09 HYDRATE_DONE read status is separate from destination result',()=>{
 assert.ok(has(html,"'HYDRATE_DONE'","'ok=' + String(nativeSaveReadOk)"));
 assert.ok(!files.hydrate.includes("stage:'DESTINATION_RESULT'"));
});
test('MAP-10 Native and Linked durable write APIs are distinct',()=>{
 assert.ok(has(html,'nativeApi.write_save(payloadStr)','targetHandle.createWritable()','await writable.write(payloadStr)','await writable.close()'));
 assert.ok(files.linked.includes("failurePoint==='close'"));
});
test('MAP-11 Linked abort is cleanup after write/close failure, not success',()=>{
 const q=html.indexOf('function queueLinkedFileWrite(targetHandle, payloadStr) {');
 const abort=html.indexOf('await writable.abort()',q);
 const success=html.indexOf('linkedFileSaveLastOk = true;',q);
 assert.ok(q>=0&&abort>q&&success>abort);
 assert.ok(files.linked.includes('expectedAbort'));
});
test('MAP-12 flush awaits both serialized chains through a bounded Promise race without Browser writes',()=>{
 const start=html.indexOf('async function flushPendingSaves(options = {}) {');
 const end=html.indexOf('window.__ZZZ54_FLUSH_SAVES = flushPendingSaves;',start);
 const flush=html.slice(start,end);
 assert.ok(has(flush,'Promise.all([desktopDiskSaveChain, linkedFileSaveChain])','Promise.race([writesSettled, deadline])','return browserStorageLastOk && desktopDiskSaveLastOk && linkedFileSaveLastOk'));
 assert.ok(!flush.includes('localStorage.setItem'));
 assert.ok(files.flush.includes('browser-only-write-failure'));
});
test('MAP-13 flush has an 8-second default observation deadline and preserves serialized chains on timeout',()=>{
 const start=html.indexOf('async function flushPendingSaves(options = {}) {');
 const end=html.indexOf('window.__ZZZ54_FLUSH_SAVES = flushPendingSaves;',start);
 const flush=html.slice(start,end);
 assert.ok(has(flush,'desktopDiskSaveLastOk = true;','linkedFileSaveLastOk = true;'));
 assert.ok(flush.includes('Promise.race([writesSettled, deadline])'));
 assert.ok(flush.includes('? options.timeoutMs : 8000'));
 assert.ok(flush.includes('It does not cancel Native/Linked I/O'));
 assert.ok(files.flush.includes('chainStayedPending'));
 assert.ok(files.flush.includes('lateNativeWriteSettled'));
});
test('MAP-14 saveStorage and syncDesktopDiskSave corruption guards return before persistence scheduling',()=>{
 const a=html.indexOf('function saveStorage() {'),b=html.indexOf('function syncDesktopDiskSave() {',a);
 const save=html.slice(a,b);
 const c=html.indexOf('function syncDesktopDiskSave() {'),d=html.indexOf('function queueLinkedFileWrite',c);
 const sync=html.slice(c,d);
 assert.ok(save.indexOf('if (boxStorageReadBlocked')<save.indexOf('localStorage.setItem'));
 assert.ok(sync.indexOf('if (boxStorageReadBlocked')<sync.indexOf('nativeApi.write_save'));
});
test('MAP-15 existing VM harnesses explicitly limit their claims to synthetic runtime',()=>{
 assert.ok(files.json.includes('Node VM only'));
 assert.ok(files.bind.includes('mocked File System Access APIs only'));
 assert.ok(files.hydrate.includes('not a browser/Windows test'));
 assert.ok(files.flush.includes('synthetic storage only'));
 assert.ok(files.linked.includes('mocked createWritable/write/close/abort promises'));
});


test('MAP-16 production HTML has not yet integrated the V3 per-attempt result model',()=>{
 assert.ok(!html.includes('createAttempt('));
 assert.ok(!html.includes('finalizeAttempt('));
 assert.ok(!html.includes('DESTINATION_RESULT'));
});

test('MAP-17 Native writes still expose only legacy last-ok state, not per-attempt destination identity',()=>{
 const start=html.indexOf('function syncDesktopDiskSave() {');
 const end=html.indexOf('function queueLinkedFileWrite',start);
 const sync=html.slice(start,end);
 assert.ok(sync.includes('nativeApi.write_save(payloadStr)'));
 assert.ok(sync.includes('desktopDiskSaveLastOk = true;'));
 assert.ok(!sync.includes('attemptId'));
 assert.ok(!sync.includes('destinationResults'));
});

test('MAP-18 flush snapshot shortcut can return true without a persistence destination attempt',()=>{
 const start=html.indexOf('async function flushPendingSaves(options = {}) {');
 const flush=html.slice(start,html.indexOf('window.__ZZZ54_FLUSH_SAVES',start));
 assert.ok(flush.includes('if (typeof isViewingSharedSnapshot !== \'undefined\' && isViewingSharedSnapshot) return true;'));
 assert.ok(!flush.includes('destinationResults'));
});

test('MAP-19 pagehide invokes flush without awaiting its completion',()=>{
 const start=html.indexOf('window.__ZZZ54_FLUSH_SAVES = flushPendingSaves;');
 const pagehide=html.slice(start,start+260);
 assert.ok(pagehide.includes("window.addEventListener('pagehide'"));
 assert.ok(pagehide.includes('flushPendingSaves().catch(() => {})'));
 assert.ok(!pagehide.includes('await flushPendingSaves'));
});

test('MAP-20 Linked durable success is recorded only after close resolves',()=>{
 const start=html.indexOf('function queueLinkedFileWrite(targetHandle, payloadStr) {');
 const end=html.indexOf('async function flushPendingSaves()',start);
 const queue=html.slice(start,end);
 assert.ok(queue.indexOf('await writable.close()')>queue.indexOf('await writable.write(payloadStr)'));
 assert.ok(queue.indexOf('linkedFileSaveLastOk = true;')>queue.indexOf('await writable.close()'));
});

test('MAP-21 Native/Linked flush now has a bounded observation but still lacks current-attempt identity',()=>{
 const start=html.indexOf('async function flushPendingSaves(options = {}) {');
 const end=html.indexOf('window.__ZZZ54_FLUSH_SAVES = flushPendingSaves;',start);
 const flush=html.slice(start,end);
 assert.ok(flush.includes('return browserStorageLastOk && desktopDiskSaveLastOk && linkedFileSaveLastOk'));
 assert.ok(!flush.includes('attemptId'));
 assert.ok(flush.includes('Promise.race([writesSettled, deadline])'));
 assert.ok(flush.includes('timeoutMs : 8000'));
});
