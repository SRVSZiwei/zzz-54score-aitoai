import test from 'node:test';
import assert from 'node:assert/strict';
import {createSaveAttempt,executeSaveAttempt,summarizeAttempt,mayCloseAfterSave} from './2026-12-22-v71-WP24-adapter-prototype.mjs';

const seed=(destinations)=>createSaveAttempt({attemptId:'test:1:fixed',operation:'flush',startedAt:'2026-12-22T00:00:00.000Z',destinations});
const finish=attempt=>executeSaveAttempt(attempt,{timeoutMs:100,now:()=> '2026-12-22T00:00:01.000Z'});

test('P-01 caller supplies attempt identity and duplicate IDs are rejected',()=>{
 assert.throws(()=>createSaveAttempt({attemptId:'',operation:'flush',destinations:[]}),/attemptId/);
 assert.throws(()=>seed([{id:'browser:box',kind:'browser',write:async()=>true},{id:'browser:box',kind:'browser',write:async()=>true}]),/duplicated/);
});

test('P-02 each configured destination gets an independent result',async()=>{
 const a=seed([{id:'browser:box',kind:'browser',write:async()=>true},{id:'native:write',kind:'native',write:async()=>true}]);
 await finish(a);
 assert.deepEqual([...a.destinations.values()].map(d=>d.status),['succeeded','succeeded']);
 assert.equal(a.summary,'all_applicable_succeeded');
});

test('P-03 a queued destination is not yet counted as an API attempt',()=>{
 const a=seed([{id:'browser:box',kind:'browser',write:async()=>true}]);
 const d=a.destinations.get('browser:box');
 assert.equal(d.attempted,false); assert.equal(d.completed,false);
});

test('P-04 one failure plus one success is partial failure',async()=>{
 const a=seed([{id:'browser:box',kind:'browser',write:async()=>true},{id:'native:write',kind:'native',write:async()=>{throw Error('disk')}}]);
 await finish(a);
 assert.equal(a.summary,'partial_failure'); assert.equal(mayCloseAfterSave(a),false);
});

test('P-05 blocked_preserved means no API call and does not count as success',async()=>{
 let calls=0;
 const a=seed([{id:'browser:box',kind:'browser',disposition:'blocked_preserved'},{id:'native:write',kind:'native',write:async()=>{calls++;return true}}]);
 await finish(a);
 assert.equal(calls,1); assert.equal(a.destinations.get('browser:box').attempted,false);
 assert.equal(a.summary,'partial_failure'); assert.equal(mayCloseAfterSave(a),false);
});

test('P-06 not_applicable must be explicit and is not success by itself',async()=>{
 const a=seed([{id:'linked:file',kind:'linked',disposition:'not_applicable'}]);
 await finish(a);
 assert.equal(a.summary,'no_destination'); assert.equal(mayCloseAfterSave(a),false);
});

test('P-07 zero destinations is not success unless caller explicitly declares readonly no-write',async()=>{
 const a=seed([]); await finish(a);
 assert.equal(a.summary,'no_destination'); assert.equal(mayCloseAfterSave(a),false);
 assert.equal(summarizeAttempt(a,{noWriteRequired:true}),'readonly_no_write_required');
 assert.equal(mayCloseAfterSave(a,{noWriteRequired:true}),true);
});

test('P-08 false return is a failed write, not a success',async()=>{
 const a=seed([{id:'native:write',kind:'native',write:async()=>false}]); await finish(a);
 assert.equal(a.destinations.get('native:write').status,'failed');
});

test('P-09 deadline becomes unknown and blocks close',async()=>{
 const a=seed([{id:'linked:file',kind:'linked',write:()=>new Promise(resolve=>setTimeout(()=>resolve(true),40))}]);
 await executeSaveAttempt(a,{timeoutMs:5,now:()=> '2026-12-22T00:00:01.000Z'});
 assert.equal(a.destinations.get('linked:file').status,'unknown');
 assert.equal(a.destinations.get('linked:file').errorCode,'timeout');
 assert.equal(a.summary,'unknown');
 assert.equal(a.finalized,false);
 assert.equal(a.finishedAt,null);
 assert.equal(a.executionSettled,true);
 assert.equal(typeof a.settledAt,'string');
 assert.ok(Number.isFinite(Date.parse(a.settledAt)));
 assert.equal(mayCloseAfterSave(a),false);
});

test('P-10 timeout does not automatically retry a write',async()=>{
 let calls=0;
 const a=seed([{id:'native:write',kind:'native',write:()=>{calls++;return new Promise(resolve=>setTimeout(()=>resolve(true),30));}}]);
 await executeSaveAttempt(a,{timeoutMs:2,now:()=> '2026-12-22T00:00:01.000Z'});
 await new Promise(resolve=>setTimeout(resolve,40));
 assert.equal(calls,1); assert.equal(a.destinations.get('native:write').status,'unknown');
 await assert.rejects(()=>executeSaveAttempt(a),/settled/);
});

test('P-11 success is terminal and close gate opens only for all-success',async()=>{
 const a=seed([{id:'browser:box',kind:'browser',write:async()=>true},{id:'linked:file',kind:'linked',write:async()=>true}]);
 await finish(a);
 assert.equal(a.finalized,true); assert.equal(mayCloseAfterSave(a),true);
});

test('P-12 finalized attempt cannot be executed again',async()=>{
 const a=seed([{id:'native:write',kind:'native',write:async()=>true}]); await finish(a);
 await assert.rejects(()=>executeSaveAttempt(a),/finalized/);
});

test('P-13 callback exceptions are isolated to their destination',async()=>{
 const a=seed([{id:'browser:box',kind:'browser',write:async()=>{throw Error('quota')}},{id:'linked:file',kind:'linked',write:async()=>true}]);
 await finish(a);
 assert.equal(a.destinations.get('browser:box').status,'failed');
 assert.equal(a.destinations.get('linked:file').status,'succeeded');
 assert.equal(a.summary,'partial_failure');
});

test('P-14 invalid destination kind and implicit write callback are rejected',()=>{
 assert.throws(()=>seed([{id:'x',kind:'unknown',write:async()=>true}]),/allowlisted/);
 assert.throws(()=>seed([{id:'native:write',kind:'native'}]),/callback required/);
});

test('P-15 concurrent execution of the same attempt is rejected',async()=>{
 let release;
 const gate=new Promise(resolve=>{release=resolve;});
 const a=seed([{id:'native:write',kind:'native',write:()=>gate}]);
 const first=executeSaveAttempt(a,{timeoutMs:100,now:()=> '2026-12-22T00:00:01.000Z'});
 await new Promise(resolve=>setImmediate(resolve));
 await assert.rejects(()=>executeSaveAttempt(a),/running/);
 release(true);
 await first;
 assert.equal(a.summary,'all_applicable_succeeded');
});

test('P-16 all blocked destinations retain the blocked-preserved summary',async()=>{
 const a=seed([{id:'browser:box',kind:'browser',disposition:'blocked_preserved'}]);
 await finish(a);
 assert.equal(a.summary,'blocked_preserved');
 assert.equal(mayCloseAfterSave(a),false);
});
test('P-17 unknown plus a successful destination is partial failure but remains unfinalized',async()=>{
 const a=seed([
  {id:'native:write',kind:'native',write:()=>new Promise(resolve=>setTimeout(()=>resolve(true),40))},
  {id:'browser:box',kind:'browser',write:async()=>true}
 ]);
 await executeSaveAttempt(a,{timeoutMs:5,now:()=> '2026-12-22T00:00:01.000Z'});
 assert.equal(a.summary,'partial_failure');
 assert.equal(a.finalized,false);
 assert.equal(mayCloseAfterSave(a),false);
});
