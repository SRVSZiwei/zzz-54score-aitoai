/**
 * CB-01 production callback VM harness.
 *
 * Run from repository root:
 *   node --test docs/testing/2026-12-23-v71-CB01-production-callback-vm.test.mjs
 *
 * The test extracts the actual btn-io-confirm callback from the checked-out product
 * HTML and executes that callback in Node's vm with synthetic DOM/storage dependencies.
 * It does not execute the complete application bootstrap or real browser/native APIs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const productPath = 'shared/app/ZZZ54Score_v70_Source.html';
const source = fs.readFileSync(productPath, 'utf8');
const marker = "document.getElementById('btn-io-confirm')?.addEventListener('click', () => {";
const start = source.indexOf(marker);
if (start < 0) throw new Error('Production import callback marker not found');

function findBalancedEnd(text, openIndex) {
  let depth = 0, quote = null, escaped = false;
  for (let i = openIndex; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (c === '\\') escaped = true;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return i + 1;
  }
  throw new Error('Unbalanced production callback');
}
const arrow = source.indexOf('() => {', start);
if (arrow < 0) throw new Error('Production callback arrow not found');
const bodyStart = source.indexOf('{', arrow);
const bodyEnd = findBalancedEnd(source, bodyStart);
const callbackExpression = source.slice(arrow, bodyEnd);

function makeHarness({ failBoxWrite = false, failKeys = [], failPrefsApply = false, pendingSync = false, raw = '{"fixture-agent":{"owned":true}}' } = {}) {
  const events = [];
  const nodes = {
    'io-modal-text': { value: raw },
    'io-modal-error': { textContent: '', classList: { add: x => events.push(['error-add', x]), remove: x => events.push(['error-remove', x]) } },
    'io-modal': { classList: { add: x => events.push(['modal-add', x]) } }
  };
  let clickHandler;
  const context = {
    console,
    JSON, Object, Array, Set, Error, String, Math,
    document: {
      getElementById(id) { return nodes[id] || null; }
    },
    localStorage: {
      setItem(key, value) {
        events.push(['setItem', key, value]);
        if ((key === 'BOX' && failBoxWrite) || failKeys.includes(key)) {
          const e = new Error('synthetic quota exceeded');
          e.name = 'QuotaExceededError';
          throw e;
        }
      }
    },
    STORAGE_KEY: 'BOX', NOTES_KEY: 'NOTES', PORTRAITS_KEY: 'PORTRAITS',
    PREFS_KEY: 'PREFS', LANG_KEY: 'LANG',
    currentLang: 'zh-TW',
    localizeText: x => x,
    AGENTS: { 'fixture-agent': {} },
    userBox: { 'old-agent': { owned: true } },
    userNotes: {}, userPortraits: {},
    state: { agent: 'fixture-agent', variantIdx: 0, view: 'box' },
    boxStorageReadBlocked: false,
    notesStorageReadBlocked: false,
    portraitsStorageReadBlocked: false,
    prefsStorageReadBlocked: false,
    boxStorageRecoveryWarned: false,
    uiFontScale: 1, miniFontScale: 1.15,
    isBootstrapping: false,
    isValidDesktopPayload: () => true,
    isValidNotesData: x => !!x && typeof x === 'object' && !Array.isArray(x),
    isValidPortraitsData: x => !!x && typeof x === 'object' && !Array.isArray(x),
    isValidPrefsData: x => !!x && typeof x === 'object' && !Array.isArray(x),
    isValidBoxData: x => !!x && typeof x === 'object' && !Array.isArray(x) &&
      Object.keys(x).every(k => k === 'fixture-agent'),
    sanitizeBoxData: x => x,
    sanitizeNotesData: x => x,
    sanitizePortraitsData: x => x,
    applyPrefsSnapshot: () => !failPrefsApply,
    buildFullDesktopPayload: () => ({ prefs: { fixture: true } }),
    applyLanguage: () => events.push(['applyLanguage']),
    renderBoxView: () => events.push(['renderBoxView']),
    renderTeamView: () => events.push(['renderTeamView']),
    applyUiFontScale: () => {},
    selectAgent: () => {},
    switchView: () => {},
    warnStorageWriteFailure: () => events.push(['warning']),
    syncDesktopDiskSave: () => {
      events.push(['sync']);
      if (pendingSync) return new Promise(() => {});
      return Promise.resolve();
    },
    showShareToast: message => events.push(['toast', message])
  };
  context.document.getElementById = id => {
    if (id === 'btn-io-confirm') return { addEventListener: (name, fn) => { if (name === 'click') clickHandler = fn; } };
    return nodes[id] || null;
  };
  vm.createContext(context);
  vm.runInContext("document.getElementById('btn-io-confirm')?.addEventListener('click', " + callbackExpression + ");", context);
  assert.equal(typeof clickHandler, 'function', 'production callback registration must capture handler');
  return { context, events, nodes, click: () => clickHandler() };
}

test('CB01-P01 executes the actual production callback and records successful Browser Box write', () => {
  const h = makeHarness();
  h.click();
  assert.ok(h.events.some(e => e[0] === 'setItem' && e[1] === 'BOX'));
  assert.ok(h.events.some(e => e[0] === 'sync'));
  assert.ok(h.events.some(e => e[0] === 'modal-add' && e[1] === 'hidden'));
  assert.ok(h.events.some(e => e[0] === 'toast' && String(e[1]).includes('匯入成功')));
});

test('CB01-P02 Browser Box QuotaExceededError is caught; callback still syncs and reports import success', () => {
  const h = makeHarness({ failBoxWrite: true });
  h.click();
  const warningAt = h.events.findIndex(e => e[0] === 'warning');
  const syncAt = h.events.findIndex(e => e[0] === 'sync');
  const successAt = h.events.findIndex(e => e[0] === 'toast' && String(e[1]).includes('匯入成功'));
  assert.ok(warningAt >= 0, 'write failure warning should be emitted');
  assert.ok(syncAt > warningAt, 'desktop sync is still invoked after Browser Box failure');
  assert.ok(successAt > syncAt, 'import success toast still follows Browser Box failure');
  assert.equal(h.context.userBox['fixture-agent'].owned, true, 'memory apply remains in effect');
});

test('CB01-P03 production callback does not await a pending Native/Linked sync promise', () => {
  const h = makeHarness({ pendingSync: true });
  h.click();
  assert.ok(h.events.some(e => e[0] === 'sync'));
  assert.ok(h.events.some(e => e[0] === 'toast' && String(e[1]).includes('匯入成功')),
    'success toast is emitted while the synthetic sync promise remains pending');
});

test('CB01-P04 invalid JSON exits before any destination write or desktop sync', () => {
  const h = makeHarness({ raw: '{not-json' });
  h.click();
  assert.equal(h.events.filter(e => e[0] === 'setItem').length, 0);
  assert.equal(h.events.filter(e => e[0] === 'sync').length, 0);
  assert.ok(h.events.some(e => e[0] === 'error-remove'));
});

test('CB01-P05 apply/render failure rolls memory back and performs no Browser writes', () => {
  const h = makeHarness();
  h.context.renderBoxView = () => { throw new Error('synthetic render failure'); };
  h.click();
  assert.equal(h.events.filter(e => e[0] === 'setItem').length, 0);
  assert.equal(h.context.userBox['old-agent']?.owned, true);
  assert.equal(h.context.userBox['fixture-agent'], undefined);
  assert.equal(h.events.filter(e => e[0] === 'sync').length, 0);
});


const fullPayload = JSON.stringify({
  box: { 'fixture-agent': { owned: true } },
  notes: { 'fixture-agent': 'fixture note' },
  portraits: { 'fixture-agent': 'fixture portrait' },
  prefs: { fixture: true },
  lang: 'zh-TW'
});
const browserKeys = ['BOX', 'NOTES', 'PORTRAITS', 'PREFS', 'LANG'];

test('CB01-P06 full player payload attempts every supplied Browser section write', () => {
  const h = makeHarness({ raw: fullPayload });
  h.click();
  const attempted = h.events.filter(e => e[0] === 'setItem').map(e => e[1]);
  assert.deepEqual(attempted, browserKeys);
  assert.ok(h.events.some(e => e[0] === 'sync'));
  assert.ok(h.events.some(e => e[0] === 'toast' && String(e[1]).includes('匯入成功')));
});

test('CB01-P07 each Browser destination failure is warned but does not suppress later writes or success toast', async (t) => {
  for (const failedKey of browserKeys) {
    await t.test(failedKey, () => {
      const h = makeHarness({ raw: fullPayload, failKeys: [failedKey] });
      h.click();
      const attempted = h.events.filter(e => e[0] === 'setItem').map(e => e[1]);
      assert.deepEqual(attempted, browserKeys);
      assert.ok(h.events.some(e => e[0] === 'warning'), failedKey + ' failure should warn');
      assert.ok(h.events.some(e => e[0] === 'sync'), failedKey + ' failure does not suppress sync');
      assert.ok(h.events.some(e => e[0] === 'toast' && String(e[1]).includes('匯入成功')),
        failedKey + ' failure is still followed by import success');
    });
  }
});

test('CB01-P08 preference apply failure rolls memory back before any destination write', () => {
  const h = makeHarness({ raw: fullPayload, failPrefsApply: true });
  h.click();
  assert.equal(h.events.filter(e => e[0] === 'setItem').length, 0);
  assert.equal(h.context.userBox['old-agent']?.owned, true);
  assert.equal(h.context.userBox['fixture-agent'], undefined);
  assert.equal(h.events.filter(e => e[0] === 'sync').length, 0);
  assert.ok(h.events.some(e => e[0] === 'error-remove'));
});
