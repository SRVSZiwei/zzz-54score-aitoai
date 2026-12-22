import test from 'node:test';
import assert from 'node:assert/strict';

export const ERROR_CODES = new Set([
  'storage_unavailable','quota_exceeded','permission_denied','read_failed',
  'parse_failed','validation_failed','apply_failed','create_writable_failed',
  'write_failed','close_failed','abort_failed','timeout','cancelled','unknown_error'
]);
const DEST_TRANSITIONS = {
  not_attempted:['queued','pending','succeeded','failed','blocked_preserved','not_applicable','unknown'],
  queued:['pending','succeeded','failed','blocked_preserved','unknown'],
  pending:['succeeded','failed','unknown']
};
const STAGE_TRANSITIONS = {
  not_started:['queued','pending','succeeded','failed','blocked','unknown'],
  queued:['pending','succeeded','failed','blocked','unknown'],
  pending:['succeeded','failed','blocked','unknown']
};
const DEST_FLAGS = {
  queued:{attempted:false,completed:false},
  pending:{attempted:true,completed:false},
  succeeded:{attempted:true,completed:true},
  failed:{attempted:true,completed:true},
  blocked_preserved:{attempted:false,completed:true},
  not_applicable:{attempted:false,completed:true},
  unknown:{attempted:true,completed:false}
};

export function createAttemptId({operation,sequence,token}) {
  if(!operation?.trim() || !Number.isSafeInteger(sequence) || sequence<1 || !token?.trim())
    throw new TypeError('attempt identity must be supplied by the caller');
  return `${operation}:${sequence}:${token}`;
}
export function createAttempt({attemptId,operation,destinations,now=()=>new Date().toISOString()}) {
  if(!attemptId?.trim() || !operation?.trim() || !Array.isArray(destinations) || typeof now!=='function')
    throw new TypeError('invalid attempt seed');
  const startedAt=now();
  if(!Number.isFinite(Date.parse(startedAt))) throw new TypeError('invalid startedAt');
  const map=new Map();
  for(const d of destinations) {
    if(!d?.id || map.has(d.id)) throw new TypeError('destination id missing or duplicated');
    map.set(d.id,{id:d.id,kind:d.kind??'unknown',status:'not_attempted',attempted:false,completed:false,errorCode:null});
  }
  return {attemptId,operation,startedAt,finishedAt:null,finalized:false,stages:new Map(),destinations:map};
}
function assertMutable(a) {
  if(a.finalized) throw new Error('attempt already finalized');
}
function validateErrorCode(code) {
  if(code!==null && !ERROR_CODES.has(code)) throw new TypeError('errorCode not allowlisted');
}
export function recordStage(a,id,status,{errorCode=null,at=null}={}) {
  assertMutable(a);
  if(!id?.trim() || !STAGE_TRANSITIONS[status] && !['succeeded','failed','blocked','unknown','queued','pending'].includes(status))
    throw new TypeError('invalid stage');
  validateErrorCode(errorCode);
  const prior=a.stages.get(id);
  const from=prior?.status??'not_started';
  if(!STAGE_TRANSITIONS[from]?.includes(status)) throw new Error(`invalid stage transition ${from} -> ${status}`);
  const item={id,status,attempted:['pending','succeeded','failed','unknown'].includes(status),completed:['succeeded','failed','blocked'].includes(status),errorCode,at};
  a.stages.set(id,item);
  return item;
}
export function transitionDestination(a,id,status,{errorCode=null}={}) {
  assertMutable(a);
  const d=a.destinations.get(id);
  if(!d) throw new Error(`unknown destination: ${id}`);
  if(!DEST_TRANSITIONS[d.status]?.includes(status)) throw new Error(`invalid destination transition ${d.status} -> ${status}`);
  validateErrorCode(errorCode);
  Object.assign(d,{status,...DEST_FLAGS[status],errorCode});
  return d;
}
export function finalizeAttempt(a,now=()=>new Date().toISOString()) {
  assertMutable(a);
  const terminal=new Set(['succeeded','failed','blocked_preserved','not_applicable']);
  if([...a.destinations.values()].some(d=>!terminal.has(d.status)))
    throw new Error('cannot finalize with nonterminal destinations');
  const finishedAt=now();
  if(!Number.isFinite(Date.parse(finishedAt)) || Date.parse(finishedAt)<Date.parse(a.startedAt))
    throw new TypeError('invalid finishedAt');
  a.finishedAt=finishedAt;
  a.finalized=true;
  return a;
}
export function summarize(a,{readonlyNoWriteRequired=false}={}) {
  const ds=[...a.destinations.values()].filter(d=>d.status!=='not_applicable');
  if(readonlyNoWriteRequired && ds.length===0) return 'readonly_no_write_required';
  if(ds.length===0) return 'no_destination';
  if(ds.some(d=>d.status==='queued'||d.status==='pending')) return 'pending';
  if(ds.some(d=>d.status==='not_attempted')) return 'incomplete';
  if(ds.some(d=>d.status==='unknown')) return ds.some(d=>['succeeded','failed','blocked_preserved'].includes(d.status))?'partial_failure':'unknown';
  if(ds.every(d=>d.status==='blocked_preserved')) return 'blocked_preserved';
  const ok=ds.filter(d=>d.status==='succeeded').length;
  const bad=ds.filter(d=>['failed','blocked_preserved'].includes(d.status)).length;
  if(ok&&bad) return 'partial_failure';
  if(ok===ds.length) return 'all_applicable_succeeded';
  return bad?'failed':'incomplete';
}

const seed=(id='browser:box')=>[{id,kind:id.split(':')[0]}];
const done=(a,id='browser:box',status='succeeded',detail={})=>transitionDestination(a,id,status,detail);
const stamp=(...xs)=>{let i=0;return ()=>xs[i++];};

test('V3-01 caller-owned identity boundary is deterministic',()=>{
 assert.equal(createAttemptId({operation:'flush',sequence:4,token:'pagehide'}),'flush:4:pagehide');
 assert.throws(()=>createAttemptId({operation:'flush',sequence:0,token:'x'}),/identity/);
});
test('V3-02 attempt captures injected real timestamps',()=>{
 const a=createAttempt({attemptId:'a1',operation:'flush',destinations:[],now:()=> '2026-12-22T08:00:00.000Z'});
 assert.equal(a.startedAt,'2026-12-22T08:00:00.000Z'); assert.equal(a.finishedAt,null);
});
test('V3-03 duplicate destination IDs are rejected',()=>{
 assert.throws(()=>createAttempt({attemptId:'a',operation:'x',destinations:[{id:'x'},{id:'x'}]}),/duplicated/);
});
test('V3-04 queue is not an API attempt',()=>{
 const a=createAttempt({attemptId:'a',operation:'flush',destinations:seed()});
 done(a,'browser:box','queued'); assert.equal(a.destinations.get('browser:box').attempted,false);
});
test('V3-05 pending means invoked but not completed',()=>{
 const a=createAttempt({attemptId:'a',operation:'flush',destinations:seed()});
 done(a,'browser:box','pending'); assert.deepEqual([a.destinations.get('browser:box').attempted,a.destinations.get('browser:box').completed],[true,false]);
});
test('V3-06 terminal destination cannot transition again',()=>{
 const a=createAttempt({attemptId:'a',operation:'flush',destinations:seed()}); done(a);
 assert.throws(()=>done(a,'browser:box','failed'),/invalid destination transition/);
});
test('V3-07 error codes are allowlisted',()=>{
 const a=createAttempt({attemptId:'a',operation:'flush',destinations:seed()});
 assert.throws(()=>done(a,'browser:box','failed',{errorCode:'free-form-secret'}),/allowlisted/);
});
test('V3-08 valid failure code is retained',()=>{
 const a=createAttempt({attemptId:'a',operation:'flush',destinations:seed()});
 done(a,'browser:box','failed',{errorCode:'quota_exceeded'});
 assert.equal(a.destinations.get('browser:box').errorCode,'quota_exceeded');
});
test('V3-09 stage queue to pending to succeeded is legal',()=>{
 const a=createAttempt({attemptId:'a',operation:'bind',destinations:[]});
 recordStage(a,'linked.write','queued'); recordStage(a,'linked.write','pending'); recordStage(a,'linked.write','succeeded');
 assert.equal(a.stages.get('linked.write').status,'succeeded');
});
test('V3-10 stage terminal transition is rejected',()=>{
 const a=createAttempt({attemptId:'a',operation:'bind',destinations:[]});
 recordStage(a,'native.read','succeeded');
 assert.throws(()=>recordStage(a,'native.read','failed'),/invalid stage transition/);
});
test('V3-11 unrelated stages have independent lifecycles',()=>{
 const a=createAttempt({attemptId:'a',operation:'bind',destinations:[]});
 recordStage(a,'native.read','succeeded'); recordStage(a,'native.parse','failed',{errorCode:'parse_failed'});
 assert.equal(a.stages.get('native.read').status,'succeeded');
 assert.equal(a.stages.get('native.parse').status,'failed');
});
test('V3-12 read/apply stages do not count as durable destination writes',()=>{
 const a=createAttempt({attemptId:'a',operation:'hydrate',destinations:seed('native:write')});
 for(const s of ['native.read','native.parse','native.validate','native.apply']) recordStage(a,s,'succeeded');
 assert.equal(summarize(a),'incomplete');
});
test('V3-13 finalize requires every applicable destination terminal',()=>{
 const a=createAttempt({attemptId:'a',operation:'flush',destinations:seed()});
 assert.throws(()=>finalizeAttempt(a),/nonterminal/);
});
test('V3-14 finalize sets finishedAt and freezes attempt',()=>{
 const a=createAttempt({attemptId:'a',operation:'flush',destinations:seed(),now:()=> '2026-12-22T08:00:00Z'});
 done(a); finalizeAttempt(a,()=> '2026-12-22T08:00:01Z');
 assert.equal(a.finishedAt,'2026-12-22T08:00:01Z'); assert.equal(a.finalized,true);
 assert.throws(()=>done(a,'browser:box','failed'),/finalized/);
});
test('V3-15 finish time cannot precede start time',()=>{
 const a=createAttempt({attemptId:'a',operation:'flush',destinations:seed(),now:()=> '2026-12-22T08:00:01Z'});
 done(a); assert.throws(()=>finalizeAttempt(a,()=> '2026-12-22T08:00:00Z'),/finishedAt/);
});
test('V3-16 empty destinations are no_destination unless caller declares readonly',()=>{
 const a=createAttempt({attemptId:'a',operation:'flush',destinations:[]});
 assert.equal(summarize(a),'no_destination'); assert.equal(summarize(a,{readonlyNoWriteRequired:true}),'readonly_no_write_required');
});
test('V3-17 blocked is terminal observation but not success',()=>{
 const a=createAttempt({attemptId:'a',operation:'flush',destinations:seed()});
 done(a,'browser:box','blocked_preserved'); assert.equal(summarize(a),'blocked_preserved');
});
test('V3-18 not_applicable is excluded and is not success',()=>{
 const a=createAttempt({attemptId:'a',operation:'flush',destinations:seed()});
 done(a,'browser:box','not_applicable'); assert.equal(summarize(a),'no_destination');
});
test('V3-19 mixed success and failure remains partial failure',()=>{
 const a=createAttempt({attemptId:'a',operation:'flush',destinations:[...seed(),{id:'native:write',kind:'native'}]});
 done(a,'browser:box','succeeded'); done(a,'native:write','failed',{errorCode:'write_failed'});
 assert.equal(summarize(a),'partial_failure');
});
test('V3-20 attempt finalization does not rewrite destination results',()=>{
 const a=createAttempt({attemptId:'a',operation:'flush',destinations:seed()}); done(a);
 const before=JSON.stringify([...a.destinations.values()]); finalizeAttempt(a);
 assert.equal(JSON.stringify([...a.destinations.values()]),before);
});
