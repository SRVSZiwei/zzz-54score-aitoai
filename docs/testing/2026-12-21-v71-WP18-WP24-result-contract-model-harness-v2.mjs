import test from 'node:test';
import assert from 'node:assert/strict';

const FAILURE = new Set(['failed','blocked_preserved','unknown']);
const TRANSITIONS = {
  not_attempted:['queued','pending','succeeded','failed','blocked_preserved','not_applicable','unknown'],
  queued:['pending','succeeded','failed','blocked_preserved','unknown'],
  pending:['succeeded','failed','unknown']
};

// Runtime-only observation model. This is not a product adapter or save policy.
export function createAttempt(attemptId, operation, destinationSeeds) {
  if (typeof attemptId !== 'string' || !attemptId.trim() ||
      typeof operation !== 'string' || !operation.trim() ||
      !Array.isArray(destinationSeeds)) throw new TypeError('invalid attempt seed');
  const destinations = new Map();
  for (const seed of destinationSeeds) {
    if (!seed?.id || destinations.has(seed.id)) throw new TypeError('destination id missing or duplicated');
    destinations.set(seed.id, {
      id:seed.id, kind:seed.kind ?? 'unknown', status:'not_attempted',
      attempted:false, completed:false, errorCode:null
    });
  }
  return {
    attemptId, operation, startedAt:new Date().toISOString(), finishedAt:null,
    memory:{status:'not_attempted',attempted:false,completed:false},
    stages:[], destinations
  };
}

// Stages are diagnostic steps (read/parse/validate/apply/queue/createWritable/write/close/abort).
// They do not count as durable destination successes.
export function recordStage(attempt, stageId, status, detail={}) {
  if (!stageId || !['not_attempted','queued','pending','succeeded','failed','blocked','unknown'].includes(status)) {
    throw new TypeError('invalid stage');
  }
  const item = {
    stageId, status,
    attempted:detail.attempted ?? ['pending','succeeded','failed','unknown'].includes(status),
    completed:detail.completed ?? ['succeeded','failed','blocked'].includes(status),
    errorCode:detail.errorCode ?? null
  };
  attempt.stages.push(item);
  return item;
}

export function transition(attempt, id, status, detail={}) {
  const dest=attempt.destinations.get(id);
  if(!dest) throw new Error(`unknown destination: ${id}`);
  if(!(TRANSITIONS[dest.status] ?? []).includes(status)) {
    throw new Error(`invalid transition ${dest.status} -> ${status}`);
  }
  dest.status=status;
  // "attempted" means the destination API was actually invoked, not merely queued.
  // "completed" means a terminal result is known; blocked/N/A are terminal observations,
  // but neither represents a successful persistence operation.
  const semantics = {
    queued:{attempted:false,completed:false},
    pending:{attempted:true,completed:false},
    succeeded:{attempted:true,completed:true},
    failed:{attempted:true,completed:true},
    blocked_preserved:{attempted:false,completed:true},
    not_applicable:{attempted:false,completed:true},
    unknown:{attempted:true,completed:false}
  };
  Object.assign(dest,semantics[status]);
  if(detail.errorCode) dest.errorCode=detail.errorCode;
  return dest;
}

export function summarize(attempt,{readonlyNoWriteRequired=false}={}) {
  const applicable=[...attempt.destinations.values()].filter(d=>d.status!=='not_applicable');
  if(readonlyNoWriteRequired && applicable.length===0) return 'readonly_no_write_required';
  if(applicable.length===0) return 'no_destination';
  if(applicable.some(d=>d.status==='queued'||d.status==='pending')) return 'pending';
  if(applicable.some(d=>d.status==='not_attempted')) return 'incomplete';
  if(applicable.some(d=>d.status==='unknown')) {
    return applicable.some(d=>d.status==='succeeded'||d.status==='failed'||d.status==='blocked_preserved')
      ? 'partial_failure' : 'unknown';
  }
  if(applicable.every(d=>d.status==='blocked_preserved')) return 'blocked_preserved';
  const successes=applicable.filter(d=>d.status==='succeeded').length;
  const failures=applicable.filter(d=>FAILURE.has(d.status)).length;
  if(successes&&failures) return 'partial_failure';
  if(successes===applicable.length) return 'all_applicable_succeeded';
  if(failures) return 'failed';
  return 'incomplete';
}

const keys=['box','notes','portraits','prefs','lang'];
const browser=()=>keys.map(key=>({id:`browser:${key}`,kind:'browser'}));
const mark=(a,id,status,detail)=>transition(a,id,status,detail);

test('R01 import: per-key Browser partial failure is visible',()=>{
  const a=createAttempt('R01','json_import',browser());
  for(const key of keys) mark(a,`browser:${key}`,key==='box'?'failed':'succeeded');
  assert.equal(a.destinations.get('browser:box').status,'failed');
  assert.equal(a.destinations.get('browser:prefs').status,'succeeded');
  assert.equal(summarize(a),'partial_failure');
});
test('R02 import: all Browser keys fail independently',()=>{
  const a=createAttempt('R02','json_import',browser());
  for(const key of keys) mark(a,`browser:${key}`,'failed');
  assert.ok([...a.destinations.values()].every(d=>d.status==='failed'));
  assert.equal(summarize(a),'failed');
});
test('R03 import: Browser success does not hide Native write rejection',()=>{
  const a=createAttempt('R03','json_import',[...browser(),{id:'native:write',kind:'native'}]);
  for(const key of keys) mark(a,`browser:${key}`,'succeeded');
  mark(a,'native:write','failed',{errorCode:'promise_rejected'});
  assert.equal(summarize(a),'partial_failure');
});
test('R04 bind: corruption guard is blocked without invoking storage API',()=>{
  const a=createAttempt('R04','linked_bind',[{id:'browser:box',kind:'browser'},{id:'linked:write',kind:'linked'}]);
  mark(a,'browser:box','blocked_preserved');
  mark(a,'linked:write','not_applicable');
  assert.equal(a.destinations.get('browser:box').attempted,false);
  assert.equal(a.destinations.get('browser:box').completed,true);
  assert.equal(summarize(a),'blocked_preserved');
});
test('R05 bind: stage trace and destination results remain separate',()=>{
  const a=createAttempt('R05','linked_bind',[{id:'browser:box',kind:'browser'},{id:'browser:prefs',kind:'browser'},{id:'linked:write',kind:'linked'}]);
  mark(a,'browser:box','failed');
  mark(a,'browser:prefs','succeeded');
  recordStage(a,'linked.handle_validation','succeeded');
  recordStage(a,'linked.queue','queued',{attempted:false,completed:true});
  recordStage(a,'linked.createWritable','succeeded');
  recordStage(a,'linked.write','succeeded');
  recordStage(a,'linked.close','succeeded');
  mark(a,'linked:write','succeeded');
  assert.deepEqual(a.stages.map(x=>x.stageId),['linked.handle_validation','linked.queue','linked.createWritable','linked.write','linked.close']);
  assert.equal(summarize(a),'partial_failure');
});
test('R06 bind: queued Linked write is not an API attempt or persistence success',()=>{
  const a=createAttempt('R06','linked_bind',[{id:'linked:write',kind:'linked'}]);
  mark(a,'linked:write','queued');
  assert.equal(a.destinations.get('linked:write').attempted,false);
  assert.equal(a.destinations.get('linked:write').completed,false);
  assert.equal(summarize(a),'pending');
});
test('R07 hydrate: Native read/parse/validate/apply are separate from Browser write',()=>{
  const a=createAttempt('R07','native_hydrate',[{id:'browser:box',kind:'browser'}]);
  for(const stage of ['native.read','native.parse','native.validate','native.apply']) recordStage(a,stage,'succeeded');
  mark(a,'browser:box','failed');
  assert.deepEqual(a.stages.map(x=>x.stageId),['native.read','native.parse','native.validate','native.apply']);
  assert.equal(summarize(a),'failed');
});
test('R08 hydrate: Native read/apply success does not imply Native seed write success',()=>{
  const a=createAttempt('R08','native_hydrate',[{id:'native:seed_write',kind:'native'}]);
  for(const stage of ['native.read','native.parse','native.validate','native.apply']) recordStage(a,stage,'succeeded');
  mark(a,'native:seed_write','failed');
  assert.equal(summarize(a),'failed');
});
test('R09 flush: prior attempt success cannot leak into new blocked attempt',()=>{
  const old=createAttempt('R09-old','save_flush',[{id:'native:write',kind:'native'}]);
  const now=createAttempt('R09-new','save_flush',[{id:'native:write',kind:'native'}]);
  mark(old,'native:write','succeeded'); mark(now,'native:write','blocked_preserved');
  assert.notEqual(old.attemptId,now.attemptId);
  assert.equal(summarize(now),'blocked_preserved');
});
test('R10 flush: Browser failure with no other destination is not saved',()=>{
  const a=createAttempt('R10','save_flush',[{id:'browser:box',kind:'browser'}]);
  mark(a,'browser:box','failed'); assert.equal(summarize(a),'failed');
});
test('R11 flush: pending Native operation remains pending',()=>{
  const a=createAttempt('R11','save_flush',[{id:'native:write',kind:'native'}]);
  mark(a,'native:write','pending');
  assert.equal(a.destinations.get('native:write').attempted,true);
  assert.equal(a.destinations.get('native:write').completed,false);
  assert.equal(summarize(a),'pending');
});
test('R12 flush: Linked close failure and abort cleanup have separate stage outcomes',()=>{
  const a=createAttempt('R12','save_flush',[{id:'linked:write',kind:'linked'}]);
  recordStage(a,'linked.createWritable','succeeded');
  recordStage(a,'linked.write','succeeded');
  recordStage(a,'linked.close','failed',{errorCode:'close_rejected'});
  recordStage(a,'linked.abort','succeeded');
  mark(a,'linked:write','failed',{errorCode:'close_rejected'});
  assert.equal(a.stages.find(x=>x.stageId==='linked.close').status,'failed');
  assert.equal(a.stages.find(x=>x.stageId==='linked.abort').status,'succeeded');
  assert.equal(summarize(a),'failed');
});
test('R13 flush: Native success cannot conceal Linked failure',()=>{
  const a=createAttempt('R13','save_flush',[{id:'native:write',kind:'native'},{id:'linked:write',kind:'linked'}]);
  mark(a,'native:write','succeeded'); mark(a,'linked:write','failed');
  assert.equal(summarize(a),'partial_failure');
});
test('R14 lifecycle: pagehide and desktop close have distinct attempts',()=>{
  const p=createAttempt('R14-pagehide','pagehide_flush',[{id:'browser:box',kind:'browser'}]);
  const d=createAttempt('R14-desktop','desktop_close_flush',[{id:'native:write',kind:'native'}]);
  mark(p,'browser:box','succeeded'); mark(d,'native:write','succeeded');
  assert.notEqual(p.attemptId,d.attemptId);
});
test('R15 repeated attempts: second failure is isolated from first success',()=>{
  const first=createAttempt('R15-1','save_flush',[{id:'native:write',kind:'native'}]);
  const second=createAttempt('R15-2','save_flush',[{id:'native:write',kind:'native'}]);
  mark(first,'native:write','succeeded'); mark(second,'native:write','failed');
  assert.equal(summarize(first),'all_applicable_succeeded'); assert.equal(summarize(second),'failed');
});
test('G01 not_applicable is not success and yields no_destination',()=>{
  const a=createAttempt('G01','save_flush',[{id:'linked:write',kind:'linked'}]);
  mark(a,'linked:write','not_applicable');
  assert.equal(a.destinations.get('linked:write').completed,true);
  assert.equal(summarize(a),'no_destination');
});
test('G02 readonly requires explicit caller declaration',()=>{
  const a=createAttempt('G02','save_flush',[]);
  assert.equal(summarize(a),'no_destination');
  assert.equal(summarize(a,{readonlyNoWriteRequired:true}),'readonly_no_write_required');
});
test('G03 applicable not_attempted destination yields incomplete',()=>{
  const a=createAttempt('G03','save_flush',[{id:'native:write',kind:'native'}]);
  assert.equal(summarize(a),'incomplete');
});
test('G04 terminal state cannot be changed to another terminal state',()=>{
  const a=createAttempt('G04','save_flush',[{id:'native:write',kind:'native'}]);
  mark(a,'native:write','succeeded');
  assert.throws(()=>mark(a,'native:write','failed'),/invalid transition/);
});
test('G05 queued means scheduled only: attempted remains false',()=>{
  const a=createAttempt('G05','save_flush',[{id:'linked:write',kind:'linked'}]);
  mark(a,'linked:write','queued');
  assert.equal(a.destinations.get('linked:write').attempted,false);
});
test('G06 blocked and not_applicable are terminal observations, not writes',()=>{
  const a=createAttempt('G06','save_flush',[{id:'native:write',kind:'native'}]);
  mark(a,'native:write','blocked_preserved');
  assert.equal(a.destinations.get('native:write').attempted,false);
  assert.equal(a.destinations.get('native:write').completed,true);
});
test('G07 Native read/apply stages cannot inflate durable destination success',()=>{
  const a=createAttempt('G07','native_hydrate',[{id:'native:write',kind:'native'}]);
  for(const stage of ['native.read','native.parse','native.validate','native.apply']) recordStage(a,stage,'succeeded');
  assert.equal(summarize(a),'incomplete');
});
test('G08 attempt timestamps are real and stage results never enter destination map',()=>{
  const a=createAttempt('G08','save_flush',[]);
  recordStage(a,'native.read','succeeded');
  assert.ok(Number.isFinite(Date.parse(a.startedAt)));
  assert.equal(a.destinations.size,0);
  assert.equal(a.stages.length,1);
});
