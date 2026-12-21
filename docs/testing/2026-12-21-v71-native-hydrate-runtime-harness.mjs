#!/usr/bin/env node
/** Isolated Node VM harness executing the production Native hydrate callback.
 * Synthetic player data only. Browser APIs are mocked; not a browser/Windows test.
 */
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html', 'utf8');
function extractCallback(source, marker) {
  const start = source.indexOf(marker);
  if (start < 0) throw new Error('Missing production callback: ' + marker);
  // The production declaration has a stable following declaration boundary.
  // Slice through its exact closing brace rather than lexing JS regex/template syntax.
  const nextDeclaration = "\n      let pywebviewBootStarted";
  const end = source.indexOf(nextDeclaration, start);
  if (end < 0) throw new Error('Could not locate hydrate callback terminator');
  return source.slice(start, end).trimEnd();
}
const callbackSource = extractCallback(html, "const hydrateFromPywebview = async () => {");
async function runCase() {
  const events=[], writes=[];
  const nativePayload=JSON.stringify({
    version:'v70', box:{sunbringer:{owned:true,pct:80,m:2,w:1}},
    notes:{sunbringer:'synthetic'}, portraits:{}
  });
  const context={
    window:{pywebview:{api:{
      load_save:async()=>nativePayload,
      log_client_stage:(stage,detail)=>events.push({stage,detail})
    }},__ZZZ_MARK_NATIVE_HYDRATED:()=>events.push({stage:'MARK_NATIVE_HYDRATED'})},
    localStorage:{setItem:(key,value)=>{writes.push({key,value:String(value)});if(failKeys.includes(key))throw new Error('Synthetic SecurityError: quota/write denied');successfulWrites.push(key);}},
    STORAGE_KEY:'synthetic-box', NOTES_KEY:'synthetic-notes',
    PORTRAITS_KEY:'synthetic-portraits', PREFS_KEY:'synthetic-prefs',
    refreshRuntimeModeBanner:async()=>{},
    isValidDesktopPayload:()=>true,
    sanitizeBoxData:value=>value, sanitizeNotesData:value=>value,
    sanitizePortraitsData:value=>value,
    userBox:{old:{owned:true}}, userNotes:{}, userPortraits:{},
    currentLang:'zh-TW', state:{view:'rater',agent:'sunbringer',variantIdx:0},
    boxStorageReadBlocked:false,notesStorageReadBlocked:false,
    portraitsStorageReadBlocked:false,prefsStorageReadBlocked:false,
    boxStorageRecoveryWarned:false,uiFontScale:1,miniFontScale:1.15,
    isBootstrapping:false,
    applyLanguage:()=>{},renderBoxView:()=>{},applyPrefsSnapshot:()=>true,
    warnStorageWriteFailure:()=>events.push({stage:'BROWSER_WRITE_WARNING'}),
    buildFullDesktopPayload:()=>({prefs:{}}),
    syncDesktopDiskSave:()=>events.push({stage:'SYNC_DESKTOP_DISK_SAVE'}),
    showShareToast:message=>events.push({stage:'TOAST',message}),
    localizeText:value=>value,applyUiFontScale:()=>{},
    selectAgent:()=>{},switchView:()=>{},
    setTimeout:()=>1,clearTimeout:()=>{}
  };
  await vm.runInNewContext(callbackSource + '; hydrateFromPywebview()',context,{timeout:1000});
  const done=events.find(x=>x.stage==='HYDRATE_DONE');
  const syncCount=events.filter(x=>x.stage==='SYNC_DESKTOP_DISK_SAVE').length;
  const structuredDestinationResult=events.some(x=>x.stage==='DESTINATION_RESULT');
  return {failKeys,events,writes,successfulWrites,failedWrites:writes.map(x=>x.key).filter(k=>!successfulWrites.includes(k)),done,syncCount,structuredDestinationResult};
}
const results=[
 await runCase(['synthetic-box','synthetic-notes','synthetic-portraits','synthetic-prefs']),
 await runCase(['synthetic-box'])
];
for(const result of results) console.log('NATIVE_HYDRATE_BROWSER_WRITE_FAILURE_RESULT='+JSON.stringify(result));
const allFail=results[0], selective=results[1];
const defect=allFail.failedWrites.length===4 && allFail.done?.detail?.includes('ok=true') && allFail.syncCount>0 &&
 selective.failedWrites.includes('synthetic-box') && selective.successfulWrites.includes('synthetic-notes') &&
 selective.done?.detail?.includes('ok=true') && selective.syncCount>0 && !selective.structuredDestinationResult;
console.log((defect?'EXPECTED_FAILURE':'PASS')+
 ': Browser recovery writes can fail or partially succeed, but Native hydrate still reports read ok and proceeds to Native sync without a per-destination result.');
console.log('SUMMARY: 2 isolated runtime cases; '+(defect?'2 expected failure observations':'0 expected failures')+'; '+(defect?'0 passes':'2 passes')+'.');
console.log('SUMMARY: 1 isolated runtime case; ' + (defect?'1 expected failure':'0 expected failures') +
  '; ' + (defect?'0 passes':'1 pass') + '.');
