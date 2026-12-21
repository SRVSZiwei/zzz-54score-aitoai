#!/usr/bin/env node
/** Execute production save/flush functions in Node VM with synthetic storage only.
 * This is an isolated control-flow test, not Chromium/localStorage/Windows testing.
 */
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');
function slice(startMarker, endMarker) {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start);
  if (start < 0 || end < 0) throw new Error('Missing production boundary: ' + startMarker);
  return html.slice(start, end).trimEnd();
}
const production = [
  slice('function syncDesktopDiskSave() {', 'function queueLinkedFileWrite'),
  slice('function queueLinkedFileWrite(', 'async function flushPendingSaves()'),
  slice('async function flushPendingSaves() {', 'window.__ZZZ54_FLUSH_SAVES = flushPendingSaves;'),
  slice('function savePrefs() {', 'function saveStorage() {'),
  slice('function saveStorage() {', '// Dual-build variants for key flexible agents')
].join('\n\n');

async function scenario(name, {
  blocked=false, throwWrites=false, priorOk=true,
  nativeMode='absent', linkedMode='absent', pendingLinked=false
}) {
  const writes=[], warnings=[], toasts=[], order=[];
  let releaseNative;
  const nativePromise = nativeMode === 'pending'
    ? new Promise(resolve => { releaseNative=resolve; })
    : nativeMode === 'reject'
      ? Promise.reject(new Error('Synthetic native bridge rejection'))
      : Promise.resolve(nativeMode === 'false' ? false : true);
  const linkedHandle = linkedMode === 'absent' ? null : {
    createWritable: async () => {
      order.push('createWritable');
      return {
        write: async () => { order.push('write'); if(linkedMode==='write-reject') throw new Error('Synthetic write failure'); },
        close: async () => { order.push('close'); if(linkedMode==='close-reject') throw new Error('Synthetic close failure'); },
        abort: async () => { order.push('abort'); }
      };
    }
  };
  const context = {
    window:{addEventListener:()=>{}},
    setTimeout:()=>1,clearTimeout:()=>{},
    document:{getElementById:()=>({value:'localappdata'})},
    STORAGE_KEY:'synthetic-box',PREFS_KEY:'synthetic-prefs',NOTES_KEY:'synthetic-notes',PORTRAITS_KEY:'synthetic-portraits',LANG_KEY:'synthetic-lang',
    localStorage:{setItem:(key,value)=>{
      writes.push({key,value:String(value)});
      if (throwWrites) { const e=new Error('Synthetic SecurityError'); e.name='SecurityError'; throw e; }
    }},
    isViewingSharedSnapshot:false,isBootstrapping:false,
    boxStorageReadBlocked:blocked,notesStorageReadBlocked:false,
    portraitsStorageReadBlocked:false,prefsStorageReadBlocked:false,
    boxStorageRecoveryWarned:false,storageBlockedWarned:false,
    desktopDiskSaveChain:Promise.resolve(),linkedFileSaveChain:Promise.resolve(),
    desktopDiskSaveLastOk:priorOk,linkedFileSaveLastOk:priorOk,
    desktopDiskSaveWarned:false,linkedFileSaveWarned:false,
    linkedFileHandle:linkedHandle,fileSaveTimer:pendingLinked?99:null,
    userBox:{synthetic:{owned:true,pct:80,m:2,w:1}},userNotes:{},userPortraits:{},
    state:{view:'rater',agent:'synthetic',variantIdx:0,raterM:2,raterW:1,raterStage:'extreme',teamSlots:[],raterW0ByVariant:{}},
    currentLang:'zh-TW',uiFontScale:1,miniFontScale:1.15,
    showShareToast:m=>toasts.push(String(m)),localizeText:s=>s,
    warnStorageWriteFailure:()=>warnings.push('browser-write-failed'),
    buildFullDesktopPayload:()=>({version:'v70',box:{synthetic:{owned:true,pct:80,m:2,w:1}},prefs:{}})
  };
  if(nativeMode!=='absent') context.window.pywebview={api:{write_save:()=>{order.push('native-write');return nativePromise;}}};
  vm.runInNewContext(production + '\n; globalThis.__saveStorage = saveStorage; globalThis.__flush = flushPendingSaves;',context,{timeout:1500});
  if (!blocked) context.__saveStorage();
  if(nativeMode==='pending') {
    const pendingFlush=context.__flush();
    const timed=await Promise.race([pendingFlush.then(value=>({settled:true,value})),new Promise(resolve=>setTimeout(()=>resolve({settled:false}),35))]);
    releaseNative(true);
    const eventual=await pendingFlush;
    return {name,writes:writes.map(x=>x.key),warningCount:warnings.length,timeoutObservation:timed,eventualFlushResult:eventual,
      desktopDiskSaveLastOk:context.desktopDiskSaveLastOk,linkedFileSaveLastOk:context.linkedFileSaveLastOk,order,toasts};
  }
  const flushResult = await context.__flush();
  return {name,writes:writes.map(x=>x.key),warningCount:warnings.length,flushResult,
    desktopDiskSaveLastOk:context.desktopDiskSaveLastOk,
    linkedFileSaveLastOk:context.linkedFileSaveLastOk,order,toasts};
}
const results = [
  await scenario('browser-only-success',{blocked:false,throwWrites:false,priorOk:true}),
  await scenario('browser-only-write-failure',{blocked:false,throwWrites:true,priorOk:true}),
  await scenario('blocked-after-previous-success',{blocked:true,throwWrites:false,priorOk:true}),
  await scenario('no-destination',{blocked:false,nativeMode:'absent',linkedMode:'absent',priorOk:false}),
  await scenario('native-write-false',{nativeMode:'false'}),
  await scenario('native-write-reject',{nativeMode:'reject'}),
  await scenario('native-write-pending',{nativeMode:'pending'}),
  await scenario('linked-debounce-flushed-before-close',{linkedMode:'success',pendingLinked:true}),
  await scenario('linked-close-reject',{linkedMode:'close-reject',pendingLinked:true})
];/usr/bin/env node
/** Execute production save/flush functions in Node VM with synthetic storage only.
 * This is an isolated control-flow test, not Chromium/localStorage/Windows testing.
 */
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');
function slice(startMarker, endMarker) {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start);
  if (start < 0 || end < 0) throw new Error('Missing production boundary: ' + startMarker);
  return html.slice(start, end).trimEnd();
}
const production = [
  slice('function syncDesktopDiskSave() {', 'function queueLinkedFileWrite'),
  slice('function queueLinkedFileWrite(', 'async function flushPendingSaves()'),
  slice('async function flushPendingSaves() {', 'window.__ZZZ54_FLUSH_SAVES = flushPendingSaves;'),
  slice('function savePrefs() {', 'function saveStorage() {'),
  slice('function saveStorage() {', '// Dual-build variants for key flexible agents')
].join('\n\n');

async function scenario(name, {
  blocked=false, throwWrites=false, priorOk=true,
  nativeMode='absent', linkedMode='absent', pendingLinked=false
}) {
  const writes=[], warnings=[], toasts=[], order=[];
  let releaseNative;
  const nativePromise = nativeMode === 'pending'
    ? new Promise(resolve => { releaseNative=resolve; })
    : nativeMode === 'reject'
      ? Promise.reject(new Error('Synthetic native bridge rejection'))
      : Promise.resolve(nativeMode === 'false' ? false : true);
  const linkedHandle = linkedMode === 'absent' ? null : {
    createWritable: async () => {
      order.push('createWritable');
      return {
        write: async () => { order.push('write'); if(linkedMode==='write-reject') throw new Error('Synthetic write failure'); },
        close: async () => { order.push('close'); if(linkedMode==='close-reject') throw new Error('Synthetic close failure'); },
        abort: async () => { order.push('abort'); }
      };
    }
  };
  const context = {
    window:{addEventListener:()=>{}},
    setTimeout:()=>1,clearTimeout:()=>{},
    document:{getElementById:()=>({value:'localappdata'})},
    STORAGE_KEY:'synthetic-box',PREFS_KEY:'synthetic-prefs',NOTES_KEY:'synthetic-notes',PORTRAITS_KEY:'synthetic-portraits',LANG_KEY:'synthetic-lang',
    localStorage:{setItem:(key,value)=>{
      writes.push({key,value:String(value)});
      if (throwWrites) { const e=new Error('Synthetic SecurityError'); e.name='SecurityError'; throw e; }
    }},
    isViewingSharedSnapshot:false,isBootstrapping:false,
    boxStorageReadBlocked:blocked,notesStorageReadBlocked:false,
    portraitsStorageReadBlocked:false,prefsStorageReadBlocked:false,
    boxStorageRecoveryWarned:false,storageBlockedWarned:false,
    desktopDiskSaveChain:Promise.resolve(),linkedFileSaveChain:Promise.resolve(),
    desktopDiskSaveLastOk:priorOk,linkedFileSaveLastOk:priorOk,
    desktopDiskSaveWarned:false,linkedFileSaveWarned:false,
    linkedFileHandle:linkedHandle,fileSaveTimer:pendingLinked?99:null,
    userBox:{synthetic:{owned:true,pct:80,m:2,w:1}},userNotes:{},userPortraits:{},
    state:{view:'rater',agent:'synthetic',variantIdx:0,raterM:2,raterW:1,raterStage:'extreme',teamSlots:[],raterW0ByVariant:{}},
    currentLang:'zh-TW',uiFontScale:1,miniFontScale:1.15,
    showShareToast:m=>toasts.push(String(m)),localizeText:s=>s,
    warnStorageWriteFailure:()=>warnings.push('browser-write-failed'),
    buildFullDesktopPayload:()=>({version:'v70',box:{synthetic:{owned:true,pct:80,m:2,w:1}},prefs:{}})
  };
  if(nativeMode!=='absent') context.window.pywebview={api:{write_save:()=>{order.push('native-write');return nativePromise;}}};
  vm.runInNewContext(production + '\n; globalThis.__saveStorage = saveStorage; globalThis.__flush = flushPendingSaves;',context,{timeout:1500});
  if (!blocked) context.__saveStorage();
  if(nativeMode==='pending') {
    const pendingFlush=context.__flush();
    const timed=await Promise.race([pendingFlush.then(value=>({settled:true,value})),new Promise(resolve=>setTimeout(()=>resolve({settled:false}),35))]);
    releaseNative(true);
    const eventual=await pendingFlush;
    return {name,writes:writes.map(x=>x.key),warningCount:warnings.length,timeoutObservation:timed,eventualFlushResult:eventual,
      desktopDiskSaveLastOk:context.desktopDiskSaveLastOk,linkedFileSaveLastOk:context.linkedFileSaveLastOk,order,toasts};
  }
  const flushResult = await context.__flush();
  return {name,writes:writes.map(x=>x.key),warningCount:warnings.length,flushResult,
    desktopDiskSaveLastOk:context.desktopDiskSaveLastOk,
    linkedFileSaveLastOk:context.linkedFileSaveLastOk,order,toasts};
}
const results = [
  await scenario('browser-only-success',{blocked:false,throwWrites:false,priorOk:true}),
  await scenario('browser-only-write-failure',{blocked:false,throwWrites:true,priorOk:true}),
  await scenario('blocked-after-previous-success',{blocked:true,throwWrites:false,priorOk:true})
];
for (const r of results) console.log('SAVE_FLUSH_CASE='+JSON.stringify(r));
const byName=Object.fromEntries(results.map(r=>[r.name,r]));
const defects=[];
if(byName['browser-only-write-failure'].flushResult===true && byName['browser-only-write-failure'].warningCount>0)
  defects.push('localStorage setItem failure is warned but flush still returns true');
if(byName['blocked-after-previous-success'].flushResult===true && byName['blocked-after-previous-success'].writes.length===0)
  defects.push('blocked current attempt inherits prior successful destination flags');
if(byName['browser-only-success'].flushResult===true && byName['browser-only-success'].writes.length>0)
  defects.push('flush true is indistinguishable from native/linked destination success when only Browser storage exists');
if(byName['no-destination'].flushResult===true && byName['no-destination'].order.length===0)
  defects.push('flush reports success when no persistence destination exists');
if(byName['native-write-pending'].timeoutObservation.settled===false)
  defects.push('flush has no deadline and remains pending while native write promise never settles');
if(byName['linked-debounce-flushed-before-close'].flushResult!==true ||
   byName['linked-debounce-flushed-before-close'].order.join(',')!=='createWritable,write,close')
  throw new Error('Linked debounce flush control did not complete as expected');
if(byName['linked-close-reject'].flushResult!==false ||
   byName['linked-close-reject'].order.join(',')!=='createWritable,write,close,abort')
  throw new Error('Linked close failure control did not report failure and abort');
if(byName['native-write-false'].flushResult!==false || byName['native-write-reject'].flushResult!==false)
  throw new Error('Native false/reject controls did not report failure');
const defects=[];
if(byName['browser-only-write-failure'].flushResult===true && byName['browser-only-write-failure'].warningCount>0)
  defects.push('localStorage setItem failure is warned but flush still returns true');
if(byName['blocked-after-previous-success'].flushResult===true && byName['blocked-after-previous-success'].writes.length===0)
  defects.push('blocked current attempt inherits prior successful destination flags');
if(byName['browser-only-success'].flushResult===true && byName['browser-only-success'].writes.length>0)
  defects.push('flush true is indistinguishable from native/linked destination success when only Browser storage exists');
console.log((defects.length?'EXPECTED_FAILURE':'PASS')+': '+defects.join('; '));
console.log('SUMMARY: '+results.length+' isolated runtime cases; '+defects.length+' expected failure observations.');
