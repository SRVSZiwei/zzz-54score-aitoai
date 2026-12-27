#!/usr/bin/env node
/** Execute production JSON import callback with synthetic transactional storage.
 * Node VM only; covers snapshot failure, compensating rollback and rollback failure; not browser, Windows, or real localStorage validation.
 */
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const marker="document.getElementById('btn-io-confirm')?.addEventListener('click', () => {";
const start=html.indexOf(marker);
const end=html.indexOf("\n    });\n\n    function openDesktopModal",start);
if(start<0||end<0)throw new Error('Could not locate production JSON import callback');
const callback=html.slice(start+marker.length,end).trimEnd().replace(/^\s*\n/,'');
async function runCase({failKey=null,persistent=false,snapshotFailKey=null}) {
  const attempted=[],successful=[],restored=[],events=[],counts={};
  const storage=new Map([['box','old-box'],['notes','old-notes'],['portraits','old-portraits'],['prefs','old-prefs'],['lang','old-lang']]);
  const elements={
    'io-modal-text':{value:JSON.stringify({
      version:'v70',box:{sunbringer:{owned:true,pct:82,m:2,w:1}},
      notes:{sunbringer:'synthetic'},portraits:{},prefs:{view:'rater'},lang:'zh-TW'
    })},
    'io-modal-error':{textContent:'',classList:{add(){},remove(){}}},
    'io-modal':{classList:{add(){},remove(){}}}
  };
  const context={
    document:{getElementById:id=>elements[id]||null},
    currentLang:'zh-TW',userBox:{old:{owned:true}},userNotes:{old:'keep'},userPortraits:{old:'keep'},
    state:{view:'rater',agent:'sunbringer',variantIdx:0},uiFontScale:1,miniFontScale:1.15,
    boxStorageReadBlocked:false,notesStorageReadBlocked:false,portraitsStorageReadBlocked:false,prefsStorageReadBlocked:false,
    browserStorageKeyStatus:{box:true,prefs:true,notes:true,portraits:true},
    boxStorageRecoveryWarned:false,isBootstrapping:false,isViewingSharedSnapshot:false,browserStorageLastOk:true,
    STORAGE_KEY:'box',NOTES_KEY:'notes',PORTRAITS_KEY:'portraits',PREFS_KEY:'prefs',LANG_KEY:'lang',
    AGENTS:{sunbringer:{}},
    isValidDesktopPayload:()=>true,isValidNotesData:()=>true,isValidPortraitsData:()=>true,isValidPrefsData:()=>true,isValidBoxData:()=>true,
    sanitizeBoxData:x=>x,sanitizeNotesData:x=>x,sanitizePortraitsData:x=>x,
    applyPrefsSnapshot:()=>true,applyLanguage:()=>{},renderBoxView:()=>{},renderTeamView:()=>{},
    applyUiFontScale:()=>{},selectAgent:()=>{},switchView:()=>{},
    buildFullDesktopPayload:()=>({prefs:{view:'rater'}}),
    localStorage:{
      getItem:key=>{if(key===snapshotFailKey)throw new Error('Synthetic snapshot SecurityError');return storage.has(key)?storage.get(key):null;},
      setItem:(key,value)=>{
        attempted.push(key);counts[key]=(counts[key]||0)+1;
        if(key===failKey && (persistent || counts[key]===1))throw new Error('Synthetic SecurityError');
        storage.set(key,String(value));successful.push(key);
      },
      removeItem:key=>{storage.delete(key);restored.push(key);}
    },
    warnStorageWriteFailure:()=>events.push('browser-write-warning'),
    syncDesktopDiskSave:()=>events.push('native-sync-attempt'),
    showShareToast:m=>events.push('toast:'+String(m)),
    localizeText:x=>x
  };
  context.setBrowserStorageKeyStatus = (key, ok) => {
    context.browserStorageKeyStatus[key] = Boolean(ok);
    context.browserStorageLastOk = Object.values(context.browserStorageKeyStatus).every(Boolean);
  };
  const source='function importHandler(){'+callback+'}\nimportHandler();';
  vm.runInNewContext(source,context,{timeout:1500});
  return {failKey,persistent,snapshotFailKey,attempted,successful,restored,memoryBox:context.userBox,
    storage:Object.fromEntries(storage),nativeSyncAttempts:events.filter(x=>x==='native-sync-attempt').length,
    successToast:events.some(x=>x.includes('匯入成功')),
    cancelledWithRollback:elements['io-modal-error'].textContent.includes('已回復原有存檔並取消'),
    incompleteRollbackWarning:elements['io-modal-error'].textContent.includes('部分回復也失敗'),
    errorText:elements['io-modal-error'].textContent,events};
}
const healthy=await runCase({});
const transient=await runCase({failKey:'notes',persistent:false});
const persistentFailure=await runCase({failKey:'notes',persistent:true});
const snapshotFailure=await runCase({snapshotFailKey:'notes'});
for(const c of [healthy,transient,persistentFailure,snapshotFailure])console.log('JSON_IMPORT_TRANSACTION_CASE='+JSON.stringify(c));
if(healthy.successToast!==true||healthy.nativeSyncAttempts!==1)
 throw new Error('Healthy transaction did not complete and sync');
if(!transient.cancelledWithRollback||transient.successToast||transient.nativeSyncAttempts!==0||
   transient.storage.box!=='old-box'||transient.storage.notes!=='old-notes'||
   transient.storage.portraits!=='old-portraits'||transient.storage.prefs!=='old-prefs'||transient.storage.lang!=='old-lang')
 throw new Error('Transient Browser write failure did not restore all prior Browser values and cancel import');
if(!persistentFailure.incompleteRollbackWarning||persistentFailure.successToast||persistentFailure.nativeSyncAttempts!==0)
 throw new Error('Persistent rollback failure was not explicitly surfaced');
if(snapshotFailure.attempted.length!==0||snapshotFailure.successToast||snapshotFailure.nativeSyncAttempts!==0||!snapshotFailure.memoryBox.old)
 throw new Error('Browser snapshot failure did not fail closed before writes and restore in-memory state');
console.log('PASS: healthy import commits; transient write failure restores previous Browser values and cancels; persistent rollback failure is surfaced; snapshot failure aborts before any write.');
console.log('SUMMARY: 4 isolated runtime cases.');
