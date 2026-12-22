/** CB-05/CB-06 production Linked bind callback VM harness.
 * Run: node --test docs/testing/2026-12-23-v71-CB05-CB06-linked-bind-production-callback-vm.test.mjs
 * Executes the exact callback and exact saveStorage/savePrefs functions extracted from checkout HTML.
 * DOM, File System Access and storage are synthetic; this is not a real browser/disk test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
const source = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');
const productSha = crypto.createHash('sha1').update(source).digest('hex');
function extract(marker, expression) {
  const start = source.indexOf(marker); if (start < 0) throw Error('Missing marker: ' + marker);
  const begin = source.indexOf(expression, start); if (begin < 0) throw Error('Missing expression: ' + expression);
  const open = source.indexOf('{', begin); let depth = 0, quote = null, escaped = false;
  for (let i = open; i < source.length; i++) {
    const c = source[i];
    if (quote) { if (escaped) escaped = false; else if (c === String.fromCharCode(92)) escaped = true; else if (c === quote) quote = null; continue; }
    if (c === String.fromCharCode(34) || c === String.fromCharCode(39) || c === String.fromCharCode(96)) { quote = c; continue; }
    if (c === '{') depth++; else if (c === '}' && --depth === 0) return source.slice(begin, i + 1);
  } throw Error('Unbalanced callback: ' + marker);
}
const callback = extract("document.getElementById('btn-bind-local-save')?.addEventListener('click', async () => {", 'async () => {');
const saveStorage = extract('function saveStorage() {', 'function saveStorage()');
const savePrefs = extract('function savePrefs() {', 'function savePrefs()');
const full = JSON.stringify({box:{'fixture-agent':{owned:true,pct:80,m:0,w:1}},notes:{'fixture-agent':'note'},portraits:{'fixture-agent':'portrait'},prefs:{fixture:true},lang:'zh-TW'});
const boxOnly = JSON.stringify({'fixture-agent':{owned:true,pct:80,m:0,w:1}});
function setup({raw=full,failKeys=[],blocked={},pickerError=null,readError=null,pendingClose=true}={}) {
  const events=[]; let handler, finishClose; const handle={
    getFile:async()=>{events.push(['getFile']);if(readError==='getFile')throw Error('getFile failed');return {text:async()=>{events.push(['text']);if(readError==='text')throw Error('text failed');return raw;}};},
    createWritable:async()=>{events.push(['createWritable']);return {write:async()=>events.push(['write']),close:async()=>{events.push(['close-start']);if(pendingClose)await new Promise(resolve=>{finishClose=resolve;});events.push(['close-done']);},abort:async()=>events.push(['abort'])};}
  };
  const ctx={console,JSON,Object,Array,Set,Error,String,Number,Math,Promise,
    document:{getElementById(id){if(id==='btn-bind-local-save')return {addEventListener:(n,fn)=>{if(n==='click')handler=fn;}};return null;}},
    window:{showSaveFilePicker:async()=>{events.push(['picker']);if(pickerError)throw Error(pickerError);return handle;}},
    localizeText:x=>x,confirm:()=>true,
    localStorage:{setItem(k){events.push(['set',k]);if(failKeys.includes(k)){const e=Error('synthetic quota failure');e.name='QuotaExceededError';throw e;}}},
    STORAGE_KEY:'BOX',NOTES_KEY:'NOTES',PORTRAITS_KEY:'PORTRAITS',PREFS_KEY:'PREFS',LANG_KEY:'LANG',currentLang:'zh-TW',
    AGENTS:{'fixture-agent':{}},userBox:{old:{owned:true}},userNotes:{},userPortraits:{},state:{agent:'fixture-agent',variantIdx:0,view:'box'},linkedFileHandle:null,
    boxStorageReadBlocked:!!blocked.box,notesStorageReadBlocked:!!blocked.notes,portraitsStorageReadBlocked:!!blocked.portraits,prefsStorageReadBlocked:!!blocked.prefs,
    boxStorageRecoveryWarned:false,storageBlockedWarned:false,isBootstrapping:false,isViewingSharedSnapshot:false,uiFontScale:1,miniFontScale:1.15,
    isValidDesktopPayload:x=>!!x&&typeof x==='object'&&!Array.isArray(x),isValidNotesData:x=>!!x&&typeof x==='object'&&!Array.isArray(x),
    isValidPortraitsData:x=>!!x&&typeof x==='object'&&!Array.isArray(x),isValidPrefsData:x=>!!x&&typeof x==='object'&&!Array.isArray(x),
    isValidBoxData:x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>k==='fixture-agent'),
    sanitizeBoxData:x=>x,sanitizeNotesData:x=>x,sanitizePortraitsData:x=>x,applyPrefsSnapshot:()=>true,buildFullDesktopPayload:()=>({prefs:{fixture:true}}),
    applyLanguage:()=>events.push(['language']),renderBoxView:()=>events.push(['render-box']),renderTeamView:()=>events.push(['render-team']),
    applyUiFontScale:()=>{},selectAgent:()=>{},switchView:()=>{},warnStorageWriteFailure:()=>events.push(['warning']),
    showShareToast:m=>events.push(['toast',m]),openDesktopModal:()=>events.push(['open-modal']),
    syncDesktopDiskSave:()=>{events.push(['linked-enqueue']);return (async()=>{const writable=await handle.createWritable();await writable.write('synthetic serialized save');await writable.close();events.push(['close-done']);})();}
  };
  vm.createContext(ctx);
  vm.runInContext("document.getElementById('btn-bind-local-save')?.addEventListener('click', "+callback+");",ctx);
  vm.runInContext(savePrefs+';'+saveStorage,ctx);
  assert.equal(typeof handler,'function');
  return {ctx,events,handle,click:()=>handler(),finish:()=>finishClose?.()};
}
test('CB05-01 actual saveStorage guard returns but production bind callback still activates handle and reports bound',async()=>{
  const h=setup({raw:boxOnly,blocked:{prefs:true}});await h.click();
  assert.equal(h.ctx.linkedFileHandle,h.handle);
  assert.ok(h.events.some(e=>e[0]==='toast'&&String(e[1]).includes('已讀取並綁定')));
  assert.ok(h.events.some(e=>e[0]==='toast'&&String(e[1]).includes('暫停自動寫入')));
  assert.equal(h.events.filter(e=>e[0]==='set').length,0);assert.equal(h.events.some(e=>e[0]==='linked-enqueue'),false);
});
test('CB05-02 success toast occurs while synthetic Linked close is still pending',async()=>{
  const h=setup();await h.click();assert.equal(h.ctx.linkedFileHandle,h.handle);
  assert.ok(h.events.some(e=>e[0]==='linked-enqueue'));assert.ok(h.events.some(e=>e[0]==='createWritable'));assert.ok(h.events.some(e=>e[0]==='write'));assert.ok(h.events.some(e=>e[0]==='close-start'));
  const toastAt=h.events.findIndex(e=>e[0]==='toast'&&String(e[1]).includes('已讀取並綁定'));
  assert.ok(toastAt>=0);assert.equal(h.events.some(e=>e[0]==='close-done'),false);h.finish();await new Promise(resolve=>setTimeout(resolve,0));
  assert.ok(h.events.findIndex(e=>e[0]==='close-done')>toastAt);
});
test('CB06-01 notes Browser recovery write failure warns but later Linked enqueue and bound toast continue',async()=>{
  const h=setup({failKeys:['NOTES']});await h.click();
  const n=h.events.findIndex(e=>e[0]==='set'&&e[1]==='NOTES'),w=h.events.findIndex(e=>e[0]==='warning'),q=h.events.findIndex(e=>e[0]==='linked-enqueue'),t=h.events.findIndex(e=>e[0]==='toast'&&String(e[1]).includes('已讀取並綁定'));
  assert.ok(n>=0&&w>n&&q>w&&t>q);assert.equal(h.ctx.linkedFileHandle,h.handle);
  const closeStart=h.events.findIndex(e=>e[0]==='close-start');assert.ok(closeStart>t);assert.equal(h.events.some(e=>e[0]==='close-done'),false);
  h.finish();await new Promise(resolve=>setTimeout(resolve,0));assert.ok(h.events.findIndex(e=>e[0]==='close-done')>t);
});
test('CB06-02 portraits Browser recovery write failure does not suppress bind success',async()=>{
  const h=setup({failKeys:['PORTRAITS']});await h.click();assert.ok(h.events.some(e=>e[0]==='warning'));
  assert.ok(h.events.some(e=>e[0]==='linked-enqueue'));assert.ok(h.events.some(e=>e[0]==='toast'&&String(e[1]).includes('已讀取並綁定')));h.finish();
});
test('CB06-03 swallowed LANG Browser write exception does not suppress bind success',async()=>{
  const h=setup({failKeys:['LANG']});await h.click();assert.ok(h.events.some(e=>e[0]==='set'&&e[1]==='LANG'));
  assert.equal(h.events.some(e=>e[0]==='warning'),false);assert.ok(h.events.some(e=>e[0]==='linked-enqueue'));
  assert.ok(h.events.some(e=>e[0]==='toast'&&String(e[1]).includes('已讀取並綁定')));h.finish();
});
test('CB06-04 actual saveStorage catches Browser BOX write failure and still invokes savePrefs/Linked sync',async()=>{
  const h=setup({failKeys:['BOX']});await h.click();
  const b=h.events.findIndex(e=>e[0]==='set'&&e[1]==='BOX'),w=h.events.findIndex(e=>e[0]==='warning'),p=h.events.findIndex(e=>e[0]==='set'&&e[1]==='PREFS'),q=h.events.findIndex(e=>e[0]==='linked-enqueue');
  assert.ok(b>=0&&w>b&&p>w&&q>p);assert.ok(h.events.some(e=>e[0]==='toast'&&String(e[1]).includes('已讀取並綁定')));h.finish();
});
test('CB06-05 picker failure preserves previous handle and performs no Browser write',async()=>{
  const h=setup({pickerError:'permission denied'}),previous={old:true};h.ctx.linkedFileHandle=previous;await h.click();
  assert.equal(h.ctx.linkedFileHandle,previous);assert.equal(h.events.filter(e=>e[0]==='set').length,0);assert.equal(h.events.some(e=>e[0]==='linked-enqueue'),false);
});
test('CB06-06 getFile failure preserves previous handle and performs no Browser write',async()=>{
  const h=setup({readError:'getFile'}),previous={old:true};h.ctx.linkedFileHandle=previous;await h.click();
  assert.equal(h.ctx.linkedFileHandle,previous);assert.equal(h.events.filter(e=>e[0]==='set').length,0);assert.equal(h.events.some(e=>e[0]==='linked-enqueue'),false);
});
test('CB06-07 text failure preserves previous handle and performs no Browser write',async()=>{
  const h=setup({readError:'text'}),previous={old:true};h.ctx.linkedFileHandle=previous;await h.click();
  assert.equal(h.ctx.linkedFileHandle,previous);assert.equal(h.events.filter(e=>e[0]==='set').length,0);assert.equal(h.events.some(e=>e[0]==='linked-enqueue'),false);
});
test('CB06-08 invalid JSON preserves previous handle and performs no Browser write',async()=>{
  const h=setup({raw:'{bad json'}),previous={old:true};h.ctx.linkedFileHandle=previous;await h.click();
  assert.equal(h.ctx.linkedFileHandle,previous);assert.equal(h.events.filter(e=>e[0]==='set').length,0);assert.equal(h.events.some(e=>e[0]==='linked-enqueue'),false);
});
test('CB06-09 render failure rolls back before handle activation and destination writes',async()=>{
  const h=setup();h.ctx.renderBoxView=()=>{throw Error('synthetic render failure');};await h.click();
  assert.equal(h.ctx.linkedFileHandle,null);assert.equal(h.events.filter(e=>e[0]==='set').length,0);assert.equal(h.events.some(e=>e[0]==='linked-enqueue'),false);
  assert.ok(h.events.some(e=>e[0]==='toast'&&String(e[1]).includes('綁定失敗')));
});
test('CB06-10 harness binds observations to exact checkout HTML and extracts real production functions',()=>{
  assert.equal(productSha.length,40);assert.ok(callback.includes('showSaveFilePicker'));assert.ok(callback.includes('linkedFileHandle = handle'));
  assert.ok(saveStorage.includes('prefsStorageReadBlocked'));assert.ok(savePrefs.includes('syncDesktopDiskSave'));
});