#!/usr/bin/env node
/**
 * Isolated Node VM regression harness for destructive empty-Box imports.
 * Uses synthetic player data and mocks browser APIs; not a browser test.
 */
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';

const html = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');
const marker = "document.getElementById('btn-io-confirm')?.addEventListener('click', () => {";
const start = html.indexOf(marker);
if (start < 0) throw new Error('Cannot find production JSON import handler');
const arrowStart = html.indexOf('() => {', start);
if (arrowStart < 0) throw new Error('Cannot find production import callback');
const braceStart = html.indexOf('{', arrowStart);
let depth = 0, quote = null, escaped = false, lineComment = false, blockComment = false, end = -1;
for (let i = braceStart; i < html.length; i++) {
  const ch = html[i], next = html[i + 1];
  if (lineComment) { if (ch === '\n') lineComment = false; continue; }
  if (blockComment) { if (ch === '*' && next === '/') { blockComment = false; i++; } continue; }
  if (quote) {
    if (escaped) { escaped = false; continue; }
    if (ch === '\\') { escaped = true; continue; }
    if (ch === quote) quote = null;
    continue;
  }
  if (ch === '/' && next === '/') { lineComment = true; i++; continue; }
  if (ch === '/' && next === '*') { blockComment = true; i++; continue; }
  if (ch === "'" || ch === '"' || ch === '`') { quote = ch; continue; }
  if (ch === '{') depth++;
  if (ch === '}' && --depth === 0) { end = i + 1; break; }
}
if (end < 0) throw new Error('Could not balance production import callback');
const callbackSource = html.slice(arrowStart, end);

const STORAGE_KEY = 'synthetic-box-key';
const NOTES_KEY = 'synthetic-notes-key';
const PORTRAITS_KEY = 'synthetic-portraits-key';
const PREFS_KEY = 'synthetic-prefs-key';
const LANG_KEY = 'synthetic-lang-key';

function hash(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}
function makeElement(value = '') {
  return {
    value, textContent: '', classList: { add() {}, remove() {} },
  };
}
function runImport(raw) {
  const initialRaw = JSON.stringify({ sunbringer: { owned: true, pct: 80, m: 2, w: 1 } });
  const store = new Map([[STORAGE_KEY, initialRaw]]);
  const elements = new Map([
    ['io-modal-text', makeElement(raw)],
    ['io-modal-error', makeElement()],
    ['io-modal', makeElement()],
  ]);
  const context = {
    STORAGE_KEY, NOTES_KEY, PORTRAITS_KEY, PREFS_KEY, LANG_KEY,
    AGENTS: { sunbringer: {} },
    currentLang: 'zh-TW',
    userBox: { sunbringer: { owned: true, pct: 80, m: 2, w: 1 } },
    userNotes: {}, userPortraits: {},
    state: { view: 'rater', agent: 'sunbringer', variantIdx: 0 },
    boxStorageReadBlocked: false, notesStorageReadBlocked: false,
    portraitsStorageReadBlocked: false, prefsStorageReadBlocked: false,
    boxStorageRecoveryWarned: false, uiFontScale: 1, miniFontScale: 1.15,
    storageBlockedWarned: false, isBootstrapping: false,
    isViewingSharedSnapshot: false,
    document: { getElementById: id => elements.get(id) || null },
    localStorage: {
      getItem: key => store.has(key) ? store.get(key) : null,
      setItem: (key, value) => store.set(key, String(value)),
    },
    confirm: () => false,
    isValidDesktopPayload: value => !!value && typeof value === 'object' &&
      !Array.isArray(value) && !!value.box && typeof value.box === 'object' &&
      !Array.isArray(value.box),
    isValidNotesData: value => !!value && typeof value === 'object' && !Array.isArray(value),
    isValidPortraitsData: value => !!value && typeof value === 'object' && !Array.isArray(value),
    isValidPrefsData: value => !!value && typeof value === 'object' && !Array.isArray(value),
    isValidBoxData: value => !!value && typeof value === 'object' && !Array.isArray(value) &&
      Object.keys(value).every(key => key === 'sunbringer'),
    sanitizeBoxData: value => Object.fromEntries(Object.entries(value || {})
      .filter(([key, record]) => key === 'sunbringer' && record && typeof record === 'object')
      .map(([key, record]) => [key, { owned: !!record.owned, pct: Number(record.pct) || 0,
        m: Number(record.m) || 0, w: record.w === undefined ? 1 : Number(record.w) || 0 }])),
    sanitizeNotesData: value => value,
    sanitizePortraitsData: value => value,
    applyPrefsSnapshot: () => true,
    applyLanguage() {}, renderBoxView() {}, renderTeamView() {},
    applyUiFontScale() {}, selectAgent() {}, switchView() {},
    warnStorageWriteFailure() {}, syncDesktopDiskSave() {},
    buildFullDesktopPayload: () => ({ prefs: {} }),
    showShareToast() {}, localizeText: value => value,
  };
  vm.runInNewContext('(' + callbackSource + ')()', context, { timeout: 1000 });
  const afterRaw = store.get(STORAGE_KEY);
  return { beforeHash: hash(initialRaw), afterHash: hash(afterRaw), afterRaw,
    userBox: context.userBox, error: elements.get('io-modal-error').textContent };
}

const cases = [
  ['Box-only empty object', '{}'],
  ['Full payload with empty Box', '{"box":{}}'],
];
let expectedFailures = 0, passes = 0;
for (const [label, raw] of cases) {
  const result = runImport(raw);
  if (result.beforeHash !== result.afterHash) {
    expectedFailures++;
    console.log('EXPECTED_FAILURE: ' + label + ' changed STORAGE_KEY SHA-256 ' +
      result.beforeHash + ' -> ' + result.afterHash + '; resulting bytes=' + result.afterRaw);
  } else {
    passes++;
    console.log('PASS: ' + label + ' preserved original STORAGE_KEY SHA-256 ' + result.beforeHash);
  }
}
console.log('SUMMARY: ' + cases.length + ' runtime cases; ' + expectedFailures +
  ' expected failures; ' + passes + ' passes.');
