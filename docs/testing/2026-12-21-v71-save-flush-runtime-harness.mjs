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
  slice('function queueLinkedFileWrite(', 'async function flushPendingSaves(options = {})'),
  slice('async function flushPendingSaves(options = {}) {', 'window.__ZZZ54_FLUSH_SAVES = flushPendingSaves;'),
  slice('function savePortraits() {', 'function buildFullDesktopPayload()'),
  slice('function savePrefs(preserveBrowserStatus = false) {', 'function saveStorage() {'),
  slice('function saveStorage() {', '// Dual-build variants for key flexible agents')
].join('\n\n');

async function scenario(name, {
  blocked=false, throwWrites=false, priorOk=true,
  nativeMode='absent', linkedMode='absent', pendingLinked=false,
  failKey=null, followupSaves=[], timeoutMs=35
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
    setTimeout:(fn,ms)=>ms===250?1:setTimeout(fn,ms),clearTimeout:id=>{if(id!==1)clearTimeout(id)},
    document:{getElementById:()=>({value:'localappdata'})},
    STORAGE_KEY:'synthetic-box',PREFS_KEY:'synthetic-prefs',NOTES_KEY:'synthetic-notes',PORTRAITS_KEY:'synthetic-portraits',LANG_KEY:'synthetic-lang',
    localStorage:{setItem:(key,value)=>{
      writes.push({key,value:String(value)});
      if (throwWrites || key===failKey) { const e=new Error('Synthetic SecurityError'); e.name='SecurityError'; throw e; }
    }},
    isViewingSharedSnapshot:false,isBootstrapping:false,
    boxStorageReadBlocked:blocked,notesStorageReadBlocked:false,
    portraitsStorageReadBlocked:false,prefsStorageReadBlocked:false,
    browserStorageKeyStatus:{box:true,prefs:true,notes:true,portraits:true},
    boxStorageRecoveryWarned:false,storageBlockedWarned:false,
    desktopDiskSaveChain:Promise.resolve(),linkedFileSaveChain:Promise.resolve(),
    browserStorageLastOk:priorOk,desktopDiskSaveLastOk:priorOk,linkedFileSaveLastOk:priorOk,
    desktopDiskSaveWarned:false,linkedFileSaveWarned:false,
    linkedFileHandle:linkedHandle,fileSaveTimer:pendingLinked?99:null,
    userBox:{synthetic:{owned:true,pct:80,m:2,w:1}},userNotes:{synthetic:'note'},userPortraits:{synthetic:'data:image/png;base64,AA'},
    state:{view:'rater',agent:'synthetic',variantIdx:0,raterM:2,raterW:1,raterStage:'extreme',teamSlots:[],raterW0ByVariant:{}},
    currentLang:'zh-TW',uiFontScale:1,miniFontScale:1.15,
    showShareToast:m=>toasts.push(String(m)),localizeText:s=>s,
    warnStorageWriteFailure:()=>warnings.push('browser-write-failed'),
    buildFullDesktopPayload:()=>({version:'v70',box:{synthetic:{owned:true,pct:80,m:2,w:1}},prefs:{}})
  };
  context.setBrowserStorageKeyStatus = (key, ok) => {
    context.browserStorageKeyStatus[key] = Boolean(ok);
    context.browserStorageLastOk = Object.values(context.browserStorageKeyStatus).every(Boolean);
  };
  if(nativeMode!=='absent') context.window.pywebview={api:{write_save:()=>{order.push('native-write');return nativePromise;}}};
  vm.runInNewContext(production + '\n; globalThis.__saveStorage = saveStorage; globalThis.__saveNotes = saveNotes; globalThis.__savePortraits = savePortraits; globalThis.__flush = flushPendingSaves; globalThis.__getDesktopChain = () => desktopDiskSaveChain;',context,{timeout:1500});
  if (!blocked) {
    context.__saveStorage();
    for (const key of followupSaves) {
      if (key==='notes') context.__saveNotes();
      if (key==='portraits') context.__savePortraits();
    }
  }
  if(nativeMode==='pending') {
    const pendingFlush=context.__flush({timeoutMs});
    const timed=await pendingFlush.then(value=>({settled:true,value}));
    const chainStayedPending=await Promise.race([
      context.__getDesktopChain().then(()=>false),
      new Promise(resolve=>setTimeout(()=>resolve(true),10))
    ]);
    releaseNative(true);
    await context.__getDesktopChain();
    const eventual=await pendingFlush;
    return {name,writes:writes.map(x=>x.key),warningCount:warnings.length,timeoutObservation:timed,
      chainStayedPending,eventualFlushResult:eventual,lateNativeWriteSettled:context.desktopDiskSaveLastOk,
      browserStorageLastOk:context.browserStorageLastOk,desktopDiskSaveLastOk:context.desktopDiskSaveLastOk,linkedFileSaveLastOk:context.linkedFileSaveLastOk,order,toasts};
  }
  const flushResult = await context.__flush();
  return {name,writes:writes.map(x=>x.key),warningCount:warnings.length,flushResult,
    browserStorageLastOk:context.browserStorageLastOk,
    desktopDiskSaveLastOk:context.desktopDiskSaveLastOk,
    linkedFileSaveLastOk:context.linkedFileSaveLastOk,order,toasts};
}
const results = [
  await scenario('browser-only-success',{blocked:false,throwWrites:false,priorOk:true}),
  await scenario('notes-fail-then-portraits-succeed',{failKey:'synthetic-notes',followupSaves:['notes','portraits']}),
  await scenario('portraits-fail-then-notes-succeed',{failKey:'synthetic-portraits',followupSaves:['portraits','notes']}),
  await scenario('browser-only-write-failure',{blocked:false,throwWrites:true,priorOk:true}),
  await scenario('blocked-after-previous-success',{blocked:true,throwWrites:false,priorOk:true}),
  await scenario('no-usable-destination',{throwWrites:true,nativeMode:'absent',linkedMode:'absent',priorOk:false}),
  await scenario('native-write-false',{nativeMode:'false'}),
  await scenario('native-write-reject',{nativeMode:'reject'}),
  await scenario('native-write-pending',{nativeMode:'pending',timeoutMs:35}),
  await scenario('native-write-pending-zero-deadline',{nativeMode:'pending',timeoutMs:0}),
  await scenario('linked-debounce-flushed-before-close',{linkedMode:'success',pendingLinked:true}),
  await scenario('linked-close-reject',{linkedMode:'close-reject',pendingLinked:true})
];
for (const r of results) console.log('SAVE_FLUSH_CASE='+JSON.stringify(r));
const byName=Object.fromEntries(results.map(r=>[r.name,r]));
const defects=[];
if(byName['browser-only-write-failure'].flushResult!==false || byName['browser-only-write-failure'].browserStorageLastOk!==false)
  defects.push('localStorage setItem failure must make the current flush return false');
if(byName['blocked-after-previous-success'].flushResult!==false || byName['blocked-after-previous-success'].browserStorageLastOk!==false)
  defects.push('blocked current attempt must not inherit prior successful Browser write status');
if(byName['browser-only-success'].flushResult!==true || byName['browser-only-success'].browserStorageLastOk!==true)
  defects.push('successful Browser-only storage must remain a successful persistence destination');
if(byName['notes-fail-then-portraits-succeed'].flushResult!==false || byName['notes-fail-then-portraits-succeed'].browserStorageLastOk!==false)
  defects.push('later successful portrait write must not erase an earlier notes write failure');
if(byName['portraits-fail-then-notes-succeed'].flushResult!==false || byName['portraits-fail-then-notes-succeed'].browserStorageLastOk!==false)
  defects.push('later successful notes write must not erase an earlier portrait write failure');
if(byName['no-usable-destination'].flushResult!==false || byName['no-usable-destination'].browserStorageLastOk!==false)
  defects.push('failed Browser storage with no other destination must report failure');
if(byName['native-write-pending'].timeoutObservation.settled!==true ||
   byName['native-write-pending'].timeoutObservation.value!==false ||
   byName['native-write-pending'].chainStayedPending!==true ||
   byName['native-write-pending'].eventualFlushResult!==false ||
   byName['native-write-pending'].lateNativeWriteSettled!==true)
  throw new Error('Native flush deadline must return false while preserving the serialized write chain and late completion');
if(byName['native-write-pending-zero-deadline'].timeoutObservation.settled!==true ||
   byName['native-write-pending-zero-deadline'].timeoutObservation.value!==false ||
   byName['native-write-pending-zero-deadline'].chainStayedPending!==true ||
   byName['native-write-pending-zero-deadline'].eventualFlushResult!==false ||
   byName['native-write-pending-zero-deadline'].lateNativeWriteSettled!==true)
  throw new Error('Zero-deadline observation must return false without releasing the serialized Native write chain');
if(byName['linked-debounce-flushed-before-close'].flushResult!==true ||
   byName['linked-debounce-flushed-before-close'].order.join(',')!=='createWritable,write,close')
  throw new Error('Linked debounce flush control did not complete as expected');
if(byName['linked-close-reject'].flushResult!==false ||
   byName['linked-close-reject'].order.join(',')!=='createWritable,write,close,abort')
  throw new Error('Linked close failure control did not report failure and abort');
if(byName['native-write-false'].flushResult!==false || byName['native-write-reject'].flushResult!==false)
  throw new Error('Native false/reject controls did not report failure');
console.log((defects.length?'EXPECTED_FAILURE':'PASS')+': '+defects.join('; '));
console.log('SUMMARY: '+results.length+' isolated runtime cases; '+defects.length+' expected failure observations.');
