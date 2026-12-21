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

async function scenario(name, {blocked=false, throwWrites=false, priorOk=true}) {
  const writes=[], warnings=[], toasts=[];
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
    linkedFileHandle:null,fileSaveTimer:null,
    userBox:{synthetic:{owned:true,pct:80,m:2,w:1}},userNotes:{},userPortraits:{},
    state:{view:'rater',agent:'synthetic',variantIdx:0,raterM:2,raterW:1,raterStage:'extreme',teamSlots:[],raterW0ByVariant:{}},
    currentLang:'zh-TW',uiFontScale:1,miniFontScale:1.15,
    showShareToast:m=>toasts.push(String(m)),localizeText:s=>s,
    warnStorageWriteFailure:()=>warnings.push('browser-write-failed'),
    buildFullDesktopPayload:()=>({version:'v70',box:{synthetic:{owned:true,pct:80,m:2,w:1}},prefs:{}})
  };
  vm.runInNewContext(production + '\n; globalThis.__saveStorage = saveStorage; globalThis.__flush = flushPendingSaves;',context,{timeout:1500});
  if (!blocked) context.__saveStorage();
  const flushResult = await context.__flush();
  return {name,writes:writes.map(x=>x.key),warningCount:warnings.length,flushResult,
    desktopDiskSaveLastOk:context.desktopDiskSaveLastOk,
    linkedFileSaveLastOk:context.linkedFileSaveLastOk,toasts};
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
console.log((defects.length?'EXPECTED_FAILURE':'PASS')+': '+defects.join('; '));
console.log('SUMMARY: '+results.length+' isolated runtime cases; '+defects.length+' expected failure observations.');
