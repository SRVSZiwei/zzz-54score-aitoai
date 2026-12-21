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
  const brace = source.indexOf('{', start);
  let depth=0, quote=null, escaped=false, line=false, block=false, end=-1;
  for(let i=brace;i<source.length;i++){
    const ch=source[i], next=source[i+1];
    if(line){if(ch==='\\n')line=false;continue;}
    if(block){if(ch==='*'&&next==='/'){block=false;i++;}continue;}
    if(quote){if(escaped){escaped=false;continue;}if(ch==='\\\\'){escaped=true;continue;}if(ch===quote)quote=null;continue;}
    if(ch==='/'&&next==='/'){line=true;i++;continue;}
    if(ch==='/'&&next==='*'){block=true;i++;continue;}
    if(ch==="'"||ch==='"'||ch==='`'){quote=ch;continue;}
    if(ch==='{')depth++;
    if(ch==='}'&&--depth===0){end=i+1;break;}
  }
  if(end<0)throw new Error('Could not balance production callback');
  return source.slice(start,end);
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
    localStorage:{setItem:(key,value)=>{writes.push({key,value:String(value)});throw new Error('Synthetic SecurityError: quota/write denied');}},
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
  await vm.runInNewContext('(' + callbackSource + ')()',context,{timeout:1000});
  const done=events.find(x=>x.stage==='HYDRATE_DONE');
  const syncCount=events.filter(x=>x.stage==='SYNC_DESKTOP_DISK_SAVE').length;
  const structuredDestinationResult=events.some(x=>x.stage==='DESTINATION_RESULT');
  return {events,writes,done,syncCount,structuredDestinationResult};
}
const result=await runCase();
console.log('NATIVE_HYDRATE_BROWSER_WRITE_FAILURE_RESULT=' + JSON.stringify(result));
const defect = result.writes.length>0 && result.done?.detail?.includes('ok=true') &&
  result.syncCount>0 && !result.structuredDestinationResult;
console.log((defect?'EXPECTED_FAILURE':'PASS') +
  ': Browser localStorage setItem throws, but Native hydrate reports read ok and proceeds to sync without a per-destination result.');
console.log('SUMMARY: 1 isolated runtime case; ' + (defect?'1 expected failure':'0 expected failures') +
  '; ' + (defect?'0 passes':'1 pass') + '.');
