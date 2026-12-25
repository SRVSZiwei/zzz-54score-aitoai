#!/usr/bin/env node
/** Execute the production JSON import click callback with synthetic storage.
 * Node VM only; not browser, Windows, or real localStorage validation.
 */
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const marker="document.getElementById('btn-io-confirm')?.addEventListener('click', () => {";
const start=html.indexOf(marker);
const end=html.indexOf("\n    });\n\n    function openDesktopModal",start);
if(start<0||end<0)throw new Error('Could not locate production JSON import callback');
const callback=html.slice(start+marker.length,end).trimEnd().replace(/^\s*\n/,'');
async function runCase(failKeys) {
  const attempted=[],successful=[],events=[];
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
    boxStorageRecoveryWarned:false,isBootstrapping:false,isViewingSharedSnapshot:false,
    STORAGE_KEY:'box',NOTES_KEY:'notes',PORTRAITS_KEY:'portraits',PREFS_KEY:'prefs',LANG_KEY:'lang',
    AGENTS:{sunbringer:{}},
    isValidDesktopPayload:()=>true,isValidNotesData:()=>true,isValidPortraitsData:()=>true,isValidPrefsData:()=>true,isValidBoxData:()=>true,
    sanitizeBoxData:x=>x,sanitizeNotesData:x=>x,sanitizePortraitsData:x=>x,
    applyPrefsSnapshot:()=>true,applyLanguage:()=>{},renderBoxView:()=>{},renderTeamView:()=>{},
    applyUiFontScale:()=>{},selectAgent:()=>{},switchView:()=>{},
    buildFullDesktopPayload:()=>({prefs:{view:'rater'}}),
    localStorage:{setItem:(key,value)=>{attempted.push(key);if(failKeys.includes(key))throw new Error('Synthetic SecurityError');successful.push(key);}},
    warnStorageWriteFailure:()=>events.push('browser-write-warning'),
    syncDesktopDiskSave:()=>events.push('native-sync-attempt'),
    showShareToast:m=>events.push('toast:'+String(m)),
    localizeText:x=>x
  };
  const source='function importHandler(){'+callback+'}\nimportHandler();';
  vm.runInNewContext(source,context,{timeout:1500});
  return {failKeys,attempted,successful,failed:attempted.filter(k=>!successful.includes(k)),
    nativeSyncAttempts:events.filter(x=>x==='native-sync-attempt').length,
    successToast:events.some(x=>x.includes('匯入成功')),
    partialWarning:elements['io-modal-error'].textContent.includes('部分瀏覽器存檔失敗'),
    errorText:elements['io-modal-error'].textContent,events};
}
const cases=[
 await runCase([]),
 await runCase(['box']),
 await runCase(['box','notes','portraits','prefs','lang'])
];
for(const c of cases)console.log('JSON_IMPORT_DESTINATION_CASE='+JSON.stringify(c));
const partial=cases[1];
if(!partial.failed.includes('box')||!partial.successful.includes('notes')||
   partial.successToast||!partial.partialWarning||partial.nativeSyncAttempts!==1)
 throw new Error('Expected JSON import partial-write behavior was not observed');
const allFail=cases[2];
if(allFail.failed.length!==5||allFail.successToast||!allFail.partialWarning||allFail.nativeSyncAttempts!==1)
 throw new Error('Expected all Browser recovery writes to fail while import still reports success and attempts Native sync');
console.log('PASS: JSON import no longer reports full success when Browser recovery-copy writes fail; warning is shown and Native sync is still attempted.');
console.log('SUMMARY: 3 isolated runtime cases; 2 expected failure observations; 1 healthy control.');
