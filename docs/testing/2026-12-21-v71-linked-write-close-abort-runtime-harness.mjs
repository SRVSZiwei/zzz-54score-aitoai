#!/usr/bin/env node
/** Execute the production queueLinkedFileWrite with controlled File System Access failures.
 * Synthetic payload only; mocked createWritable/write/close/abort promises.
 * Not a real browser or filesystem test.
 */
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const startMarker='function queueLinkedFileWrite(targetHandle, payloadStr) {';
const endMarker='\n    async function flushPendingSaves';
const start=html.indexOf(startMarker), end=html.indexOf(endMarker,start);
if(start<0||end<0)throw new Error('Missing production queue function boundaries');
const queueSource=html.slice(start,end).trimEnd();
async function runCase(failurePoint){
  const events=[], calls=[];
  const writable={
    write:async payload=>{calls.push('write');if(failurePoint==='write'||failurePoint==='write_abort')throw new Error('synthetic write failure');},
    close:async()=>{calls.push('close');if(failurePoint==='close'||failurePoint==='close_abort')throw new Error('synthetic close failure');},
    abort:async()=>{calls.push('abort');if(failurePoint.endsWith('_abort'))throw new Error('synthetic abort failure');}
  };
  const handle={
    createWritable:async()=>{calls.push('createWritable');if(failurePoint==='createWritable')throw new Error('synthetic createWritable failure');return writable;}
  };
  const context={
    linkedFileSaveChain:Promise.resolve(),linkedFileSaveWarned:false,linkedFileSaveLastOk:true,
    currentLang:'zh-TW',localizeText:x=>x,showShareToast:m=>events.push(String(m)),handle
  };
  await vm.runInNewContext(queueSource+'\nqueueLinkedFileWrite(handle, "synthetic-payload");',context,{timeout:1000});
  await context.linkedFileSaveChain;
  const expectedAbort=['write','close','write_abort','close_abort'].includes(failurePoint);
  const failure=failurePoint!=='none';
  const pass=failure
    ? context.linkedFileSaveLastOk===false && events.length===1 &&
      (expectedAbort?calls.includes('abort'):!calls.includes('abort'))
    : context.linkedFileSaveLastOk===true && events.length===0 && calls.join(',')==='createWritable,write,close';
  return {failurePoint,calls,linkedFileSaveLastOk:context.linkedFileSaveLastOk,warnings:events.length,pass};
}
const cases=['none','createWritable','write','close','write_abort','close_abort'];
const results=[];
for(const point of cases)results.push(await runCase(point));
for(const result of results)console.log('LINKED_WRITE_FAILURE_CASE='+JSON.stringify(result));
const failed=results.filter(x=>!x.pass);
console.log((failed.length?'FAIL':'PASS')+': production linked write chain correctly records success/failure and attempts abort when a writable exists.');
console.log('SUMMARY: '+results.length+' isolated runtime cases; '+(results.length-failed.length)+' passes; '+failed.length+' failures.');
if(failed.length)process.exitCode=1;
