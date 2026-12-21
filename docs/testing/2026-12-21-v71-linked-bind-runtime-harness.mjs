#!/usr/bin/env node
/** Execute the actual linked-bind click callback and actual save guards in Node VM.
 * Synthetic JSON/player data and mocked File System Access APIs only.
 * Not a real browser or OS permission test.
 */
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const handlerMarker="document.getElementById('btn-bind-local-save')?.addEventListener('click', async () => {";
const saveMarker='function saveStorage() {';
const syncMarker='function syncDesktopDiskSave() {';
function sliceBetween(source,startMarker,endMarker,replaceFrom,replaceTo){
  const start=source.indexOf(startMarker);
  const end=source.indexOf(endMarker,start);
  if(start<0||end<0)throw new Error('Missing source boundary: '+startMarker);
  let out=source.slice(start,end).trimEnd();
  if(replaceFrom)out=out.replace(replaceFrom,replaceTo);
  return out;
}
const bindStart=html.indexOf(handlerMarker);
const callbackStart=html.indexOf('async () => {',bindStart);
const callbackEnd=html.indexOf('\n    });\n\n    function buildCleanOfflineHtmlString',callbackStart);
if(bindStart<0||callbackStart<0||callbackEnd<0)throw new Error('Linked bind callback boundaries not found');
const handlerSource=html.slice(callbackStart,callbackEnd+6).trimEnd().replace('async () => {','async function bindHandler() {');
const saveSource=sliceBetween(html,saveMarker,'\n\n\n    // Dual-build variants');
const syncSource=sliceBetween(html,syncMarker,'\n    function queueLinkedFileWrite');
const queueSource=sliceBetween(html,'function queueLinkedFileWrite(', 'async function flushPendingSaves()');
async function runCase(blockedFlag, failKeys=[]){
  const events=[], localWrites=[], successfulWrites=[], timers=[], linkedCalls=[];
  const handle={
    getFile:async()=>({text:async()=>JSON.stringify({sunbringer:{owned:true,pct:82,m:2,w:1}})}),
    createWritable:async()=>{linkedCalls.push('createWritable');return {write:async()=>{linkedCalls.push('write');},close:async()=>{linkedCalls.push('close');},abort:async()=>{linkedCalls.push('abort');}};}
  };
  const context={
    window:{showSaveFilePicker:async()=>handle},
    STORAGE_KEY:'synthetic-box',PREFS_KEY:'synthetic-prefs',NOTES_KEY:'synthetic-notes',PORTRAITS_KEY:'synthetic-portraits',
    confirm:()=>true,
    AGENTS:{sunbringer:{}},
    currentLang:'zh-TW',
    userBox:{old:{owned:true}},userNotes:{old:'preserve'},userPortraits:{},
    state:{view:'rater',agent:'sunbringer',variantIdx:0},
    boxStorageReadBlocked:false,notesStorageReadBlocked:false,portraitsStorageReadBlocked:false,prefsStorageReadBlocked:false,
    boxStorageRecoveryWarned:false,storageBlockedWarned:false,
    uiFontScale:1,miniFontScale:1.15,
    linkedFileHandle:null,fileSaveTimer:null,linkedFileSaveWarned:false,linkedFileSaveLastOk:true,
    showShareToast:m=>events.push({type:'toast',message:String(m)}),
    localizeText:x=>x,
    isValidNotesData:()=>true,isValidPortraitsData:()=>true,isValidPrefsData:()=>true,
    isValidDesktopPayload:()=>true,isValidBoxData:()=>true,
    sanitizeBoxData:x=>x,sanitizeNotesData:x=>x,sanitizePortraitsData:x=>x,
    applyPrefsSnapshot:()=>true,applyLanguage:()=>{},renderBoxView:()=>{},renderTeamView:()=>{},
    selectAgent:()=>{},switchView:()=>{},applyUiFontScale:()=>{},
    openDesktopModal:()=>events.push({type:'open-modal'}),
    localStorage:{setItem:(k,v)=>{localWrites.push({k,v});if(failKeys.includes(k))throw new Error('Synthetic SecurityError');successfulWrites.push(k);}},
    warnStorageWriteFailure:()=>events.push({type:'browser-warning'}),
    savePrefs:()=>{events.push({type:'save-prefs'});try{context.localStorage.setItem('synthetic-prefs','{}');}catch(e){context.warnStorageWriteFailure();}context.syncDesktopDiskSave();},
    setTimeout:(fn,ms)=>{const id=timers.length+1;timers.push({id,fn,ms,cancelled:false});return id;},
    clearTimeout:id=>{const timer=timers.find(t=>t.id===id);if(timer)timer.cancelled=true;},
    document:{getElementById:()=>({value:'localappdata'})},
    buildFullDesktopPayload:()=>({version:'v70',box:{},notes:{},portraits:{},prefs:{}}),
    linkedFileSaveChain:Promise.resolve(),
    isViewingSharedSnapshot:false
  };
  if(blockedFlag) context[blockedFlag]=true;
  const source=saveSource+'\n'+syncSource+'\n'+queueSource+'\n'+handlerSource+'\nbindHandler()';
  await vm.runInNewContext(source,context,{timeout:1500});
  const linkedActive=!!context.linkedFileHandle;
  const successToast=events.some(e=>e.type==='toast'&&e.message.includes('已讀取並綁定本機自動存檔'));
  // Exercise the real sync guard, then execute only non-cancelled debounce timers.
  context.syncDesktopDiskSave();
  for(const timer of timers){if(!timer.cancelled)timer.fn();}
  await context.linkedFileSaveChain;
  return {blockedFlag,failKeys,linkedActive,successToast,attemptedWrites:localWrites.map(x=>x.k),successfulWrites,failedWrites:localWrites.map(x=>x.k).filter(k=>!successfulWrites.includes(k)),queuedTimers:timers.filter(t=>!t.cancelled).length,linkedCalls,linkedSuccess:context.linkedFileSaveLastOk,events};
}
const flags=['notesStorageReadBlocked','portraitsStorageReadBlocked','prefsStorageReadBlocked'];
const results=[];
for(const flag of flags)results.push(await runCase(flag));
results.push(await runCase(null,['synthetic-box']));
for(const r of results)console.log('LINKED_BIND_BLOCKED_SECTION_CASE='+JSON.stringify(r));
const failures=results.slice(0,3).filter(r=>r.linkedActive&&r.successToast&&r.queuedTimers===0&&r.attemptedWrites.length===0);
const partial=results[3];
console.log((failures.length===results.length?'EXPECTED_FAILURE':'PASS')+
  ': linked handle is activated and success is shown despite another section remaining blocked; save guards then prevent Browser write and linked queue scheduling.');
const partialDefect=partial.linkedActive&&partial.successToast&&partial.failedWrites.includes('synthetic-box')&&partial.successfulWrites.includes('synthetic-prefs')&&partial.linkedSuccess===true&&partial.linkedCalls.join(',')==='createWritable,write,close';
console.log((partialDefect?'EXPECTED_FAILURE':'PASS')+': linked bind reports success despite Browser Box recovery write failure; prefs sibling and actual mocked Linked write succeed.');
console.log('SUMMARY: '+results.length+' isolated runtime cases; '+(failures.length+(partialDefect?1:0))+' expected failures; '+(results.length-failures.length-(partialDefect?1:0))+' passes.');
