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
      else if(c==='\\') escaped=true;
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

function setup({failure='none',pendingClose=true,blocked={},raw=null,confirmAnswer=true,pickerError=null,existingLinkedHandle=null,prefsApplyResult=true,applyLanguageError=false,getFileError=null,linkedFailure=null}={}){
  const events=[]; let clickHandler, releaseClose, timerId=0, lastToast=null, storageWarned=false; const linkedMode=linkedFailure || failure; const timers=new Map();
  const handle={
    getFile:async()=>({text:async()=>{if(getFileError)throw getFileError;return raw ?? JSON.stringify({
      version:'v70',lang:'zh-TW',
      box:{'fixture-agent':{owned:true,pct:80,m:0,w:1}},
      notes:{'fixture-agent':'synthetic-note'},
      portraits:{'fixture-agent':'synthetic-portrait'},
      prefs:{fixture:true}
    })}}),
    createWritable:async()=>{events.push('createWritable');if(linkedMode==='create')throw Error('synthetic create failure');return {
      write:async()=>{events.push('write');if(linkedMode==='write')throw Error('synthetic write failure');},
      close:async()=>{events.push('close-start');if(pendingClose)await new Promise(resolve=>{releaseClose=resolve;});if(linkedMode==='close')throw Error('synthetic close failure');events.push('close-done');},
      abort:async()=>{events.push('abort');}
    };}
  };
  const ctx={
    console,JSON,Object,Array,Set,Error,String,Number,Math,Promise,
    document:{getElementById:id=>id==='btn-bind-local-save'?{addEventListener:(name,fn)=>{if(name==='click')clickHandler=fn;}}:{value:'localappdata'}},
    window:{showSaveFilePicker:async()=>{events.push('picker');if(pickerError)throw pickerError;return handle;},addEventListener:()=>{}},
    localizeText:x=>x,confirm:message=>{events.push('confirm:'+String(message));return confirmAnswer;},
    localStorage:{setItem:key=>{events.push('browser:'+key);if(failure==='browser')throw Error('synthetic storage failure');}},
    STORAGE_KEY:'BOX',NOTES_KEY:'NOTES',PORTRAITS_KEY:'PORTRAITS',PREFS_KEY:'PREFS',LANG_KEY:'LANG',
    currentLang:'zh-TW',AGENTS:{'fixture-agent':{}},
    userBox:{old:{owned:true}},userNotes:{},userPortraits:{},
    state:{agent:'fixture-agent',variantIdx:0,view:'box',raterW0ByVariant:{}},
    linkedFileHandle:existingLinkedHandle,fileSaveTimer:null,
    desktopDiskSaveChain:Promise.resolve(),linkedFileSaveChain:Promise.resolve(),
    desktopDiskSaveLastOk:true,linkedFileSaveLastOk:true,
    desktopDiskSaveWarned:false,linkedFileSaveWarned:false,
    boxStorageReadBlocked:!!blocked.box,notesStorageReadBlocked:!!blocked.notes,portraitsStorageReadBlocked:!!blocked.portraits,prefsStorageReadBlocked:!!blocked.prefs,
    boxStorageRecoveryWarned:false,storageBlockedWarned:false,isBootstrapping:false,isViewingSharedSnapshot:false,
    uiFontScale:1,miniFontScale:1.15,
    isValidDesktopPayload:x=>!!x&&typeof x==='object'&&!Array.isArray(x),
    isValidNotesData:x=>!!x&&typeof x==='object'&&!Array.isArray(x),
    isValidPortraitsData:x=>!!x&&typeof x==='object'&&!Array.isArray(x),
    isValidPrefsData:x=>!!x&&typeof x==='object'&&!Array.isArray(x),
    isValidBoxData:x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>k==='fixture-agent'),
    sanitizeBoxData:x=>x,sanitizeNotesData:x=>x,sanitizePortraitsData:x=>x,
    applyPrefsSnapshot:()=>prefsApplyResult,buildFullDesktopPayload:()=>({version:'v70',box:{'fixture-agent':{owned:true,pct:80,m:0,w:1}},notes:{},portraits:{},prefs:{fixture:true}}),
    applyLanguage:()=>{events.push('language');if(applyLanguageError)throw Error('synthetic language apply failure');},renderBoxView:()=>events.push('render-box'),renderTeamView:()=>events.push('render-team'),
    applyUiFontScale:()=>{},selectAgent:()=>{},switchView:()=>{},
    warnStorageWriteFailure:()=>{if(!storageWarned){storageWarned=true;lastToast='Browser storage is full or blocked. Export JSON to back up your data.';events.push('toast:'+lastToast);}},
    showShareToast:m=>{lastToast=String(m);events.push('toast:'+lastToast)},openDesktopModal:()=>events.push('open-modal'),
    setTimeout:fn=>{const id=++timerId;timers.set(id,fn);return id;},
    clearTimeout:id=>{timers.delete(id);}
  };
  vm.createContext(ctx);
  vm.runInContext([savePrefs,saveStorage,syncSave,queueWrite,flush].join(';\n'),ctx);
  vm.runInContext("document.getElementById('btn-bind-local-save')?.addEventListener('click', "+callback+");",ctx);
  return {ctx,events,handle,timers,lastToast:()=>lastToast,click:()=>clickHandler(),release:()=>releaseClose?.()};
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
});

test('harness extracts exact production functions and records the audited product identity',()=>{
  assert.equal(productSha,'d9d9f0b2b5c823fb6245699c5b11b8407ae82dee');
  assert.ok(syncSave.includes('queueLinkedFileWrite'));
  assert.ok(queueWrite.includes('await writable.close()'));
  assert.ok(flush.includes('await linkedFileSaveChain'));
});


test('CB05-03 product bind callback itself reports binding before its own debounced first save completes',async()=>{
  const h=setup({pendingClose:false});
  await h.click();
  const boundAt=h.events.findIndex(x=>x==='toast:已讀取並綁定本機自動存檔！');
  assert.ok(boundAt>=0,'binding toast is emitted');
  assert.equal(h.events.includes('createWritable'),false,'no writer starts before the product debounce fires');
  assert.equal(h.timers.size,1,'product callback leaves one debounced save timer');
  for(const fn of [...h.timers.values()])fn();
  await h.ctx.linkedFileSaveChain;
  assert.ok(h.events.includes('createWritable'));
  assert.ok(h.events.includes('write'));
  assert.ok(h.events.includes('close-done'));
  assert.equal(h.ctx.linkedFileSaveLastOk,true);
  assert.ok(h.events.indexOf('close-done')>boundAt,'first durable close happens after the bind toast');
});

test('CB05-04 read-blocked guard prevents first save but bind callback still emits bound-success toast',async()=>{
  const h=setup({blocked:{prefs:true},pendingClose:false,raw:JSON.stringify({box:{'fixture-agent':{owned:true,pct:80,m:0,w:1}}})});
  await h.click();
  assert.equal(h.ctx.linkedFileHandle,h.handle,'selected handle is retained as linked target');
  assert.ok(h.events.some(x=>x.includes('暫停自動寫入')),'guard warning is shown');
  assert.ok(h.events.includes('toast:已讀取並綁定本機自動存檔！'),'callback still emits bound-success toast');
  assert.equal(h.timers.size,0,'saveStorage returns before Linked debounce is scheduled');
  assert.equal(h.events.includes('createWritable'),false,'no first Linked write occurred');
});

test('CB06-03 real production Linked createWritable failure is followed by bound toast and failed-save warning',async()=>{
  const h=setup({failure:'create',pendingClose:false});
  await h.click();
  const boundAt=h.events.indexOf('toast:已讀取並綁定本機自動存檔！');
  assert.ok(boundAt>=0);
  for(const fn of [...h.timers.values()])fn();
  await h.ctx.linkedFileSaveChain;
  assert.equal(h.ctx.linkedFileSaveLastOk,false);
  assert.ok(h.events.some(x=>x.includes('綁定的 JSON 檔案無法更新')));
  assert.ok(h.events.findIndex(x=>x.includes('綁定的 JSON 檔案無法更新'))>boundAt);
});

test('CB06-04 real production Linked write failure aborts and leaves bound toast already visible',async()=>{
  const h=setup({failure:'write',pendingClose:false});
  await h.click();
  const boundAt=h.events.indexOf('toast:已讀取並綁定本機自動存檔！');
  for(const fn of [...h.timers.values()])fn();
  await h.ctx.linkedFileSaveChain;
  assert.ok(h.events.includes('abort'));
  assert.equal(h.ctx.linkedFileSaveLastOk,false);
  assert.ok(h.events.findIndex(x=>x.includes('綁定的 JSON 檔案無法更新'))>boundAt);
});

test('CB06-05 real production Linked close failure aborts and is not counted as saved',async()=>{
  const h=setup({failure:'close',pendingClose:false});
  await h.click();
  const boundAt=h.events.indexOf('toast:已讀取並綁定本機自動存檔！');
  for(const fn of [...h.timers.values()])fn();
  await h.ctx.linkedFileSaveChain;
  assert.ok(h.events.includes('close-start'));
  assert.ok(h.events.includes('abort'));
  assert.equal(h.ctx.linkedFileSaveLastOk,false);
  assert.ok(h.events.findIndex(x=>x.includes('綁定的 JSON 檔案無法更新'))>boundAt);
});


test('CB05-06 blank JSON initialization reports bound before its first Linked writer close',async()=>{
  const h=setup({raw:'',pendingClose:false});
  await h.click();
  const boundAt=h.events.indexOf('toast:已綁定本機自動存檔，往後修改即時寫入！');
  assert.ok(boundAt>=0,'blank-file initialization bind toast is emitted');
  assert.equal(h.events.includes('createWritable'),false,'first writer is still debounced');
  assert.equal(h.timers.size,1,'blank-file initialization schedules one Linked write');
  for(const fn of [...h.timers.values()])fn();
  await h.ctx.linkedFileSaveChain;
  assert.ok(h.events.includes('write'));
  assert.ok(h.events.includes('close-done'));
  assert.equal(h.ctx.linkedFileSaveLastOk,true);
  assert.ok(h.events.indexOf('close-done')>boundAt,'first close follows the blank-file bind toast');
});


test('CB05-07 blank JSON initialization still reports bound when its first Linked write fails',async()=>{
  const h=setup({raw:'',failure:'write',pendingClose:false});
  await h.click();
  const boundAt=h.events.indexOf('toast:已綁定本機自動存檔，往後修改即時寫入！');
  assert.ok(boundAt>=0,'blank-file bind toast is emitted before first save');
  assert.equal(h.events.includes('createWritable'),false,'first writer is debounced');
  for(const fn of [...h.timers.values()])fn();
  await h.ctx.linkedFileSaveChain;
  assert.equal(h.ctx.linkedFileSaveLastOk,false,'failed first write is not marked saved');
  assert.ok(h.events.includes('abort'),'failed write aborts writer');
  assert.ok(h.events.findIndex(x=>x.includes('綁定的 JSON 檔案無法更新'))>boundAt,'save failure warning follows bound toast');
});


test('CB05-08 blank JSON initialization first createWritable failure is not reported as a completed save',async()=>{
  const h=setup({raw:'',failure:'create',pendingClose:false});
  await h.click();
  const boundAt=h.events.indexOf('toast:已綁定本機自動存檔，往後修改即時寫入！');
  assert.ok(boundAt>=0);
  for(const fn of [...h.timers.values()])fn();
  await h.ctx.linkedFileSaveChain;
  assert.equal(h.ctx.linkedFileSaveLastOk,false);
  assert.ok(h.events.findIndex(x=>x.includes('綁定的 JSON 檔案無法更新'))>boundAt);
  assert.equal(h.events.includes('close-done'),false);
});

test('CB05-09 blank JSON initialization first close failure is not counted as saved',async()=>{
  const h=setup({raw:'',failure:'close',pendingClose:false});
  await h.click();
  const boundAt=h.events.indexOf('toast:已綁定本機自動存檔，往後修改即時寫入！');
  assert.ok(boundAt>=0);
  for(const fn of [...h.timers.values()])fn();
  await h.ctx.linkedFileSaveChain;
  assert.equal(h.ctx.linkedFileSaveLastOk,false);
  assert.ok(h.events.includes('close-start'));
  assert.ok(h.events.includes('abort'));
  assert.ok(h.events.findIndex(x=>x.includes('綁定的 JSON 檔案無法更新'))>boundAt);
});


test('CB05-10 blank JSON initialization declined by user never becomes a linked write target',async()=>{
  const h=setup({raw:'',confirmAnswer:false,pendingClose:false});
  await h.click();
  assert.ok(h.events.some(x=>x.startsWith('confirm:')),'explicit initialization confirmation was requested');
  assert.equal(h.ctx.linkedFileHandle,null,'declined empty file is not retained as linked target');
  assert.equal(h.ctx.userBox.old.owned,true,'current player Box remains untouched');
  assert.equal(h.timers.size,0,'no first-save timer is scheduled');
  assert.equal(h.events.includes('createWritable'),false,'no writer is created');
  assert.equal(h.events.some(x=>x.startsWith('browser:')),false,'no browser storage writes occur');
  assert.equal(h.events.some(x=>x.startsWith('toast:')),false,'no bound-success toast is emitted');
});

test('CB05-11 malformed existing JSON is rejected before linking or writing',async()=>{
  const h=setup({raw:'{not-json',pendingClose:false});
  await h.click();
  assert.equal(h.ctx.linkedFileHandle,null,'malformed source is not retained as linked target');
  assert.equal(h.ctx.userBox.old.owned,true,'malformed JSON does not replace current player Box');
  assert.equal(h.timers.size,0,'no Linked save is scheduled');
  assert.equal(h.events.includes('createWritable'),false,'malformed source is never overwritten');
  assert.equal(h.events.some(x=>x.startsWith('browser:')),false,'no Browser recovery copy is written');
  assert.ok(h.events.some(x=>x.includes('JSON 綁定失敗，原有存檔未更動')),'failure is reported');
});

test('CB05-12 picker cancellation leaves no linked target and performs no write',async()=>{
  const h=setup({pickerError:Object.assign(new Error('user cancelled'),{name:'AbortError'}),pendingClose:false});
  await h.click();
  assert.ok(h.events.includes('picker'));
  assert.equal(h.ctx.linkedFileHandle,null,'cancelled picker does not set linked target');
  assert.equal(h.timers.size,0,'no save is scheduled');
  assert.equal(h.events.includes('createWritable'),false,'no file writer is created');
  assert.equal(h.events.some(x=>x.startsWith('browser:')),false,'no Browser storage writes occur');
});


test('CB05-13 malformed replacement JSON preserves the previously linked save target',async()=>{
  const previous={name:'previous-valid-target'};
  const h=setup({raw:'{broken',existingLinkedHandle:previous,pendingClose:false});
  await h.click();
  assert.equal(h.ctx.linkedFileHandle,previous,'failed replacement does not detach the previous target');
  assert.equal(h.ctx.userBox.old.owned,true,'failed replacement does not overwrite current player Box');
  assert.equal(h.timers.size,0,'no replacement save is scheduled');
  assert.equal(h.events.includes('createWritable'),false,'neither old nor new target is written');
  assert.ok(h.events.some(x=>x.includes('JSON 綁定失敗，原有存檔未更動')));
});

test('CB05-14 picker cancellation preserves the previously linked save target',async()=>{
  const previous={name:'previous-valid-target'};
  const h=setup({existingLinkedHandle:previous,pickerError:Object.assign(new Error('user cancelled'),{name:'AbortError'}),pendingClose:false});
  await h.click();
  assert.equal(h.ctx.linkedFileHandle,previous,'picker cancellation leaves prior binding intact');
  assert.equal(h.timers.size,0,'no save is scheduled');
  assert.equal(h.events.includes('createWritable'),false,'no write starts after cancellation');
});


test('CB05-15 declining blank replacement preserves the previously linked save target',async()=>{
  const previous={name:'previous-valid-target'};
  const h=setup({raw:'',confirmAnswer:false,existingLinkedHandle:previous,pendingClose:false});
  await h.click();
  assert.equal(h.ctx.linkedFileHandle,previous,'declining blank initialization preserves prior target');
  assert.equal(h.ctx.userBox.old.owned,true,'current player Box remains untouched');
  assert.equal(h.timers.size,0,'no replacement save is scheduled');
  assert.equal(h.events.includes('createWritable'),false,'no writer is created');
});


test('CB05-16 failed preferences restore rolls back current player data and never links replacement',async()=>{
  const previous={name:'previous-valid-target'};
  const h=setup({existingLinkedHandle:previous,prefsApplyResult:false,pendingClose:false});
  await h.click();
  assert.equal(h.ctx.linkedFileHandle,previous,'failed restore keeps previous linked target');
  assert.equal(h.ctx.userBox.old.owned,true,'failed restore rolls current player Box back');
  assert.equal(h.ctx.userNotes && Object.keys(h.ctx.userNotes).length,0,'failed restore rolls notes back');
  assert.equal(h.ctx.userPortraits && Object.keys(h.ctx.userPortraits).length,0,'failed restore rolls portraits back');
  assert.equal(h.ctx.currentLang,'zh-TW','failed restore rolls language back');
  assert.equal(h.timers.size,0,'failed restore does not schedule save');
  assert.equal(h.events.includes('createWritable'),false,'failed restore does not write replacement file');
  assert.ok(h.events.some(x=>x.includes('JSON 綁定失敗，原有存檔未更動')),'restore failure is reported');
});


test('CB05-17 language apply failure rolls back staged player data and retains previous link',async()=>{
  const previous={name:'previous-valid-target'};
  const h=setup({existingLinkedHandle:previous,applyLanguageError:true,pendingClose:false});
  await h.click();
  assert.equal(h.ctx.linkedFileHandle,previous,'failed language apply never replaces previous target');
  assert.equal(h.ctx.userBox.old.owned,true,'Box is restored after apply failure');
  assert.equal(Object.keys(h.ctx.userNotes).length,0,'notes are restored after apply failure');
  assert.equal(Object.keys(h.ctx.userPortraits).length,0,'portraits are restored after apply failure');
  assert.equal(h.ctx.currentLang,'zh-TW','language is restored after apply failure');
  assert.equal(h.timers.size,0,'no save is scheduled');
  assert.equal(h.events.includes('createWritable'),false,'replacement file is never written');
  assert.ok(h.events.some(x=>x.includes('JSON 綁定失敗，原有存檔未更動')),'failure is reported');
});


test('CB05-18 selected replacement file read failure preserves prior linked target and player data',async()=>{
  const previous={name:'previous-valid-target'};
  const h=setup({existingLinkedHandle:previous,getFileError:new Error('synthetic file read failure'),pendingClose:false});
  await h.click();
  assert.equal(h.ctx.linkedFileHandle,previous,'read failure never replaces the previous linked target');
  assert.equal(h.ctx.userBox.old.owned,true,'read failure leaves current player Box untouched');
  assert.equal(h.timers.size,0,'read failure schedules no save');
  assert.equal(h.events.includes('createWritable'),false,'unreadable replacement is never overwritten');
  assert.ok(h.events.some(x=>x.includes('JSON 綁定失敗，原有存檔未更動')),'read failure is reported');
});


test('CB06-19 a successful subsequent Linked write clears the previous failure state',async()=>{
  const h=setup({failure:'write',pendingClose:false});
  h.ctx.linkedFileHandle=h.handle;
  vm.runInContext("queueLinkedFileWrite(linkedFileHandle, 'first-failing-payload')",h.ctx);
  await vm.runInContext('linkedFileSaveChain',h.ctx);
  assert.equal(h.ctx.linkedFileSaveLastOk,false,'first write failure is retained');
  assert.equal(h.ctx.linkedFileSaveWarned,true,'failure warning state is set');
  h.handle.createWritable=async()=>({
    write:async()=>{h.events.push('retry-write');},
    close:async()=>{h.events.push('retry-close');},
    abort:async()=>{h.events.push('retry-abort');}
  });
  vm.runInContext("queueLinkedFileWrite(linkedFileHandle, 'second-successful-payload')",h.ctx);
  await vm.runInContext('linkedFileSaveChain',h.ctx);
  assert.equal(h.ctx.linkedFileSaveLastOk,true,'subsequent successful close restores saved state');
  assert.equal(h.ctx.linkedFileSaveWarned,false,'successful retry clears warning deduplication state');
  assert.ok(h.events.includes('retry-write'));
  assert.ok(h.events.includes('retry-close'));
});


test('CB06-20 pending close is not represented by the Linked last-ok boolean',async()=>{
  const h=setup({failure:'close',pendingClose:true});
  await h.click();
  const flushPromise=vm.runInContext('flushPendingSaves()',h.ctx);
  await waitFor(()=>h.events.includes('close-start'));
  assert.equal(h.ctx.linkedFileSaveLastOk,true,'last-ok flag remains true while the new close is still pending');
  let settled=false;flushPromise.then(()=>{settled=true;});
  await new Promise(r=>setTimeout(r,0));
  assert.equal(settled,false,'flush promise correctly remains pending until close resolves');
  h.release();
  const result=await flushPromise;
  assert.equal(result,false,'flush reports failure after close rejects');
  assert.equal(h.ctx.linkedFileSaveLastOk,false,'failure flag changes only after close failure is observed');
});


test('CB06-21 bind toast replaces Browser storage warning while Linked file write may still succeed',async()=>{
  const h=setup({failure:'browser',pendingClose:false});
  await h.click();
  const warningAt=h.events.findIndex(x=>x.includes('Browser storage is full or blocked'));
  const boundAt=h.events.indexOf('toast:已讀取並綁定本機自動存檔！');
  assert.ok(warningAt>=0,'Browser localStorage failure warning is emitted');
  assert.ok(boundAt>warningAt,'bind toast is emitted after the Browser storage warning');
  assert.equal(h.lastToast(),'已讀取並綁定本機自動存檔！','later bind toast replaces the earlier Browser warning in the single-toast surface');
  for(const fn of [...h.timers.values()])fn();
  await h.ctx.linkedFileSaveChain;
  assert.equal(h.ctx.linkedFileSaveLastOk,true,'Linked JSON destination can still complete despite Browser storage failure');
});


test('CB06-22 Browser and Linked destination failures surface only the latest toast message',async()=>{
  const h=setup({failure:'browser',linkedFailure:'write',pendingClose:false});
  await h.click();
  assert.ok(h.events.some(x=>x.includes('Browser storage is full or blocked')));
  assert.equal(h.lastToast(),'已讀取並綁定本機自動存檔！','bind toast replaces Browser warning before Linked write starts');
  for(const fn of [...h.timers.values()])fn();
  await h.ctx.linkedFileSaveChain;
  assert.equal(h.ctx.linkedFileSaveLastOk,false,'Linked destination also fails');
  assert.ok(h.lastToast().includes('綁定的 JSON 檔案無法更新'),'later Linked failure replaces the bind toast');
  assert.ok(h.events.some(x=>x.includes('Browser storage is full or blocked')),'Browser failure remains only in prior event history');
});
