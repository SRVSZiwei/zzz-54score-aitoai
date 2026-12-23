/** Integration test: exact Linked bind callback + exact production save/queue/flush functions.
 * All storage, DOM, File System Access handles and timers are synthetic; no player files.
 * Run: node --test docs/testing/2026-12-24-v71-CB05-CB06-linked-bind-real-save-chain-integration.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';

const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const productSha=crypto.createHash('sha1').update(Buffer.concat([Buffer.from('blob '+Buffer.byteLength(html)+'\0'),Buffer.from(html)])).digest('hex');
function extractFunction(marker, expression=marker) {
  const start=html.indexOf(marker);
  if(start<0) throw new Error('Missing production marker: '+marker);
  const begin=html.indexOf(expression,start);
  if(begin<0) throw new Error('Missing function expression: '+expression);
  const open=html.indexOf('{',begin);
  let depth=0,quote=null,escaped=false;
  for(let i=open;i<html.length;i++){
    const c=html[i];
    if(quote){
      if(escaped) escaped=false;
      else if(c==='\\\\') escaped=true;
      else if(c===quote) quote=null;
      continue;
    }
    if(c==='"'||c==="'"||c==='`'){quote=c;continue;}
    if(c==='{') depth++;
    else if(c==='}' && --depth===0) return html.slice(begin,i+1);
  }
  throw new Error('Unbalanced function: '+marker);
}
const callback=extractFunction("document.getElementById('btn-bind-local-save')?.addEventListener('click', async () => {",'async () => {');
const savePrefs=extractFunction('function savePrefs() {');
const saveStorage=extractFunction('function saveStorage() {');
const syncSave=extractFunction('function syncDesktopDiskSave() {');
const queueWrite=extractFunction('function queueLinkedFileWrite(targetHandle, payloadStr) {');
const flush=extractFunction('async function flushPendingSaves() {');

function setup({failure='none',pendingClose=true}={}){
  const events=[]; let clickHandler, releaseClose, timerId=0; const timers=new Map();
  const handle={
    getFile:async()=>({text:async()=>JSON.stringify({
      version:'v70',lang:'zh-TW',
      box:{'fixture-agent':{owned:true,pct:80,m:0,w:1}},
      notes:{'fixture-agent':'synthetic-note'},
      portraits:{'fixture-agent':'synthetic-portrait'},
      prefs:{fixture:true}
    })}),
    createWritable:async()=>{events.push('createWritable');if(failure==='create')throw Error('synthetic create failure');return {
      write:async()=>{events.push('write');if(failure==='write')throw Error('synthetic write failure');},
      close:async()=>{events.push('close-start');if(pendingClose)await new Promise(resolve=>{releaseClose=resolve;});if(failure==='close')throw Error('synthetic close failure');events.push('close-done');},
      abort:async()=>{events.push('abort');}
    };}
  };
  const ctx={
    console,JSON,Object,Array,Set,Error,String,Number,Math,Promise,
    document:{getElementById:id=>id==='btn-bind-local-save'?{addEventListener:(name,fn)=>{if(name==='click')clickHandler=fn;}}:{value:'localappdata'}},
    window:{showSaveFilePicker:async()=>{events.push('picker');return handle;},addEventListener:()=>{}},
    localizeText:x=>x,confirm:()=>true,
    localStorage:{setItem:key=>{events.push('browser:'+key);if(failure==='browser')throw Error('synthetic storage failure');}},
    STORAGE_KEY:'BOX',NOTES_KEY:'NOTES',PORTRAITS_KEY:'PORTRAITS',PREFS_KEY:'PREFS',LANG_KEY:'LANG',
    currentLang:'zh-TW',AGENTS:{'fixture-agent':{}},
    userBox:{old:{owned:true}},userNotes:{},userPortraits:{},
    state:{agent:'fixture-agent',variantIdx:0,view:'box',raterW0ByVariant:{}},
    linkedFileHandle:null,fileSaveTimer:null,
    desktopDiskSaveChain:Promise.resolve(),linkedFileSaveChain:Promise.resolve(),
    desktopDiskSaveLastOk:true,linkedFileSaveLastOk:true,
    desktopDiskSaveWarned:false,linkedFileSaveWarned:false,
    boxStorageReadBlocked:false,notesStorageReadBlocked:false,portraitsStorageReadBlocked:false,prefsStorageReadBlocked:false,
    boxStorageRecoveryWarned:false,storageBlockedWarned:false,isBootstrapping:false,isViewingSharedSnapshot:false,
    uiFontScale:1,miniFontScale:1.15,
    isValidDesktopPayload:x=>!!x&&typeof x==='object'&&!Array.isArray(x),
    isValidNotesData:x=>!!x&&typeof x==='object'&&!Array.isArray(x),
    isValidPortraitsData:x=>!!x&&typeof x==='object'&&!Array.isArray(x),
    isValidPrefsData:x=>!!x&&typeof x==='object'&&!Array.isArray(x),
    isValidBoxData:x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>k==='fixture-agent'),
    sanitizeBoxData:x=>x,sanitizeNotesData:x=>x,sanitizePortraitsData:x=>x,
    applyPrefsSnapshot:()=>true,buildFullDesktopPayload:()=>({version:'v70',box:{'fixture-agent':{owned:true,pct:80,m:0,w:1}},notes:{},portraits:{},prefs:{fixture:true}}),
    applyLanguage:()=>events.push('language'),renderBoxView:()=>events.push('render-box'),renderTeamView:()=>events.push('render-team'),
    applyUiFontScale:()=>{},selectAgent:()=>{},switchView:()=>{},
    warnStorageWriteFailure:()=>events.push('browser-warning'),
    showShareToast:m=>events.push('toast:'+String(m)),openDesktopModal:()=>events.push('open-modal'),
    setTimeout:fn=>{const id=++timerId;timers.set(id,fn);return id;},
    clearTimeout:id=>{timers.delete(id);}
  };
  vm.createContext(ctx);
  vm.runInContext([savePrefs,saveStorage,syncSave,queueWrite,flush].join(';\\n'),ctx);
  vm.runInContext("document.getElementById('btn-bind-local-save')?.addEventListener('click', "+callback+");",ctx);
  return {ctx,events,handle,timers,click:()=>clickHandler(),release:()=>releaseClose?.()};
}
async function waitFor(predicate){
  for(let i=0;i<30;i++){if(predicate())return;await new Promise(r=>setTimeout(r,0));}
  throw new Error('Timed out waiting for synthetic writer event');
}

test('CB05/06 exact callback uses production save scheduler and queue; bind toast precedes durable close',async()=>{
  const h=setup(); await h.click();
  assert.equal(h.ctx.linkedFileHandle,h.handle);
  assert.ok(h.events.some(x=>x.includes('已讀取並綁定')));
  assert.ok(h.events.includes('toast:已讀取並綁定本機自動存檔！'));
  assert.equal(h.events.includes('createWritable'),false,'callback only schedules debounced write');
  const flushPromise=vm.runInContext('flushPendingSaves()',h.ctx);
  await waitFor(()=>h.events.includes('close-start'));
  assert.equal(h.events.includes('close-done'),false,'close remains pending');
  let settled=false;flushPromise.then(()=>{settled=true;});
  await new Promise(r=>setTimeout(r,0));
  assert.equal(settled,false,'flush must wait for actual production Linked chain');
  h.release();
  const result=await flushPromise;
  assert.equal(result,true);
  assert.ok(h.events.indexOf('close-done')>h.events.findIndex(x=>x.includes('已讀取並綁定')));
});

test('CB06 real production queue records write failure and aborts writable',async()=>{
  const h=setup({failure:'write',pendingClose:false});
  h.ctx.linkedFileHandle=h.handle;
  vm.runInContext("queueLinkedFileWrite(linkedFileHandle, 'synthetic-payload')",h.ctx);
  await vm.runInContext('linkedFileSaveChain',h.ctx);
  assert.ok(h.events.includes('createWritable'));
  assert.ok(h.events.includes('write'));
  assert.ok(h.events.includes('abort'));
  assert.equal(h.ctx.linkedFileSaveLastOk,false);
  assert.ok(h.events.some(x=>x.includes('無法更新')));
});

test('CB06 close failure is not counted as a successful Linked save',async()=>{
  const h=setup({failure:'close',pendingClose:false});
  h.ctx.linkedFileHandle=h.handle;
  vm.runInContext("queueLinkedFileWrite(linkedFileHandle, 'synthetic-payload')",h.ctx);
  await vm.runInContext('linkedFileSaveChain',h.ctx);
  assert.ok(h.events.includes('close-start'));
  assert.ok(h.events.includes('abort'));
  assert.equal(h.ctx.linkedFileSaveLastOk,false);
  assert.equal(h.ctx.linkedFileSaveLastOk,false);
});

test('harness extracts exact production functions and records the audited product identity',()=>{
  assert.equal(productSha,'d9d9f0b2b5c823fb6245699c5b11b8407ae82dee');
  assert.ok(syncSave.includes('queueLinkedFileWrite'));
  assert.ok(queueWrite.includes('await writable.close()'));
  assert.ok(flush.includes('await linkedFileSaveChain'));
});
