import test from 'node:test';
import assert from 'node:assert/strict';

const BAD = new Set(['failed', 'blocked_preserved', 'unknown']);
export function createAttempt(attemptId, operation, destinations) {
  if (!attemptId || !operation || !Array.isArray(destinations)) throw new TypeError('invalid attempt seed');
  const map = new Map();
  for (const item of destinations) {
    if (!item?.id || map.has(item.id)) throw new TypeError('destination id missing or duplicated');
    map.set(item.id, { id:item.id, kind:item.kind, status:item.status ?? 'not_attempted', attempted:false, completed:false, errorCode:null, events:[] });
  }
  return { attemptId, operation, startedAt:1, finishedAt:null, memory:'not_attempted', destinations:map };
}
export function transition(attempt,id,status,detail={}) {
  const dest=attempt.destinations.get(id);
  if(!dest) throw new Error(`unknown destination: ${id}`);
  const allowed={not_attempted:['queued','pending','succeeded','failed','blocked_preserved','not_applicable','unknown'],queued:['pending','succeeded','failed','blocked_preserved','unknown'],pending:['succeeded','failed','unknown']};
  if(!(allowed[dest.status]??[]).includes(status)) throw new Error(`invalid transition ${dest.status} -> ${status}`);
  dest.status=status;
  if(detail.attempted!==undefined) dest.attempted=detail.attempted;
  if(detail.completed!==undefined) dest.completed=detail.completed;
  if(status==='succeeded'||status==='failed'){dest.attempted=true;dest.completed=true;}
  if(status==='queued'||status==='pending') dest.attempted=true;
  if(detail.errorCode) dest.errorCode=detail.errorCode;
  if(detail.event) dest.events.push(detail.event);
  return dest;
}
export function setMemoryOutcome(attempt,status) {
  const allowed={not_attempted:['applied','rolled_back','failed'],applied:['rolled_back']};
  if(!(allowed[attempt.memory]??[]).includes(status)) throw new Error(`invalid memory transition ${attempt.memory} -> ${status}`);
  attempt.memory=status;
  return attempt.memory;
}
export function summarize(attempt,{readonlyNoWriteRequired=false}={}) {
  const all=[...attempt.destinations.values()];
  const applicable=all.filter(d=>d.status!=='not_applicable');
  if(readonlyNoWriteRequired&&applicable.length===0) return 'readonly_no_write_required';
  if(applicable.length===0) return 'no_destination';
  if(applicable.some(d=>d.status==='queued'||d.status==='pending')) return 'pending';
  if(applicable.some(d=>d.status==='not_attempted')) return 'incomplete';
  if(applicable.some(d=>d.status==='unknown')) return applicable.some(d=>d.status==='succeeded')?'partial_failure':'unknown';
  if(applicable.every(d=>d.status==='blocked_preserved')) return 'blocked_preserved';
  const successes=applicable.filter(d=>d.status==='succeeded').length;
  const failures=applicable.filter(d=>BAD.has(d.status)).length;
  if(successes&&failures) return 'partial_failure';
  if(successes===applicable.length) return 'all_applicable_succeeded';
  if(failures) return 'failed';
  return 'incomplete';
}
const ids=['browser:box','browser:notes','browser:portraits','browser:prefs','browser:lang'];
const browser=()=>ids.map(id=>({id,kind:'browser'}));
const mark=(a,id,status,detail)=>transition(a,id,status,detail);

test('R01 import: one Browser key fails while siblings succeed',()=>{const a=createAttempt('A01','json_import',browser());for(const id of ids)mark(a,id,id==='browser:box'?'failed':'succeeded');assert.equal(a.destinations.get('browser:box').status,'failed');assert.equal(a.destinations.get('browser:prefs').status,'succeeded');assert.equal(summarize(a),'partial_failure');});
test('R02 import: every applicable Browser key fails',()=>{const a=createAttempt('A02','json_import',browser());for(const id of ids)mark(a,id,'failed');assert.ok([...a.destinations.values()].every(d=>d.status==='failed'));assert.equal(summarize(a),'failed');});
test('R03 import: Browser succeeds and Native rejects',()=>{const a=createAttempt('A03','json_import',[...browser(),{id:'native:write',kind:'native'}]);for(const id of ids)mark(a,id,'succeeded');mark(a,'native:write','failed',{errorCode:'promise_rejected'});assert.equal(summarize(a),'partial_failure');});
test('R04 bind: corruption guard is explicitly blocked and preserved',()=>{const a=createAttempt('A04','linked_bind',[{id:'browser:box',kind:'browser'},{id:'linked:write',kind:'linked'}]);mark(a,'browser:box','blocked_preserved',{attempted:false,completed:true});mark(a,'linked:write','not_applicable');assert.equal(a.destinations.get('browser:box').attempted,false);assert.equal(summarize(a),'blocked_preserved');});
test('R05 bind: Browser Box fails, prefs succeeds, Linked close succeeds',()=>{const a=createAttempt('A05','linked_bind',[{id:'browser:box',kind:'browser'},{id:'browser:prefs',kind:'browser'},{id:'linked:write',kind:'linked'}]);mark(a,'browser:box','failed');mark(a,'browser:prefs','succeeded');mark(a,'linked:write','pending');mark(a,'linked:write','succeeded',{event:'close'});assert.equal(summarize(a),'partial_failure');});
test('R06 bind: queued Linked write is not persisted success',()=>{const a=createAttempt('A06','linked_bind',[{id:'linked:write',kind:'linked'}]);mark(a,'linked:write','queued');assert.equal(a.destinations.get('linked:write').completed,false);assert.equal(summarize(a),'pending');});
test('R07 hydrate: Native read/apply success does not hide Browser failure',()=>{const a=createAttempt('A07','native_hydrate',[{id:'native:read_apply',kind:'native'},{id:'browser:box',kind:'browser'}]);mark(a,'native:read_apply','succeeded');mark(a,'browser:box','failed');assert.equal(summarize(a),'partial_failure');});
test('R08 hydrate: Native read succeeds but seed write rejects',()=>{const a=createAttempt('A08','native_hydrate',[{id:'native:read_apply',kind:'native'},{id:'native:seed_write',kind:'native'}]);mark(a,'native:read_apply','succeeded');mark(a,'native:seed_write','failed');assert.equal(summarize(a),'partial_failure');});
test('R09 flush: previous success cannot leak into blocked new attempt',()=>{const old=createAttempt('A09-old','save_flush',[{id:'native:write',kind:'native'}]);mark(old,'native:write','succeeded');const now=createAttempt('A09-new','save_flush',[{id:'native:write',kind:'native'}]);mark(now,'native:write','blocked_preserved');assert.notEqual(old.attemptId,now.attemptId);assert.equal(summarize(now),'blocked_preserved');});
test('R10 flush: Browser failure with no other destination is not saved',()=>{const a=createAttempt('A10','save_flush',[{id:'browser:box',kind:'browser'}]);mark(a,'browser:box','failed');assert.equal(summarize(a),'failed');});
test('R11 flush: pending Native remains pending, not success',()=>{const a=createAttempt('A11','save_flush',[{id:'native:write',kind:'native'}]);mark(a,'native:write','pending');assert.equal(summarize(a),'pending');});
test('R12 flush: Linked close rejection is failed with abort trace',()=>{const a=createAttempt('A12','save_flush',[{id:'linked:write',kind:'linked'}]);mark(a,'linked:write','pending',{event:'createWritable'});a.destinations.get('linked:write').events.push('write','close-rejected','abort');mark(a,'linked:write','failed',{errorCode:'close_rejected'});assert.deepEqual(a.destinations.get('linked:write').events,['createWritable','write','close-rejected','abort']);assert.equal(summarize(a),'failed');});
test('R13 flush: Native success cannot conceal Linked failure',()=>{const a=createAttempt('A13','save_flush',[{id:'native:write',kind:'native'},{id:'linked:write',kind:'linked'}]);mark(a,'native:write','succeeded');mark(a,'linked:write','failed');assert.equal(summarize(a),'partial_failure');});
test('R14 lifecycle: pagehide and desktop close use distinct attempt identities',()=>{const p=createAttempt('A14-pagehide','pagehide_flush',[{id:'browser:box',kind:'browser'}]);const d=createAttempt('A14-desktop','desktop_close_flush',[{id:'native:write',kind:'native'}]);mark(p,'browser:box','succeeded');mark(d,'native:write','succeeded');assert.notEqual(p.attemptId,d.attemptId);assert.equal(summarize(p),'all_applicable_succeeded');assert.equal(summarize(d),'all_applicable_succeeded');});
test('R15 repeated attempts: second failure is isolated from first success',()=>{const a=createAttempt('A15-1','save_flush',[{id:'native:write',kind:'native'}]);const b=createAttempt('A15-2','save_flush',[{id:'native:write',kind:'native'}]);mark(a,'native:write','succeeded');mark(b,'native:write','failed');assert.equal(summarize(a),'all_applicable_succeeded');assert.equal(summarize(b),'failed');});
test('G01 not_applicable is not success; no applicable destination is no_destination',()=>{const a=createAttempt('G01','save_flush',[{id:'linked:write',kind:'linked'}]);mark(a,'linked:write','not_applicable');assert.equal(summarize(a),'no_destination');});
test('G02 readonly is explicit, not inferred from absent handles',()=>{const a=createAttempt('G02','save_flush',[]);assert.equal(summarize(a),'no_destination');assert.equal(summarize(a,{readonlyNoWriteRequired:true}),'readonly_no_write_required');});
test('G03 applicable not_attempted destination is incomplete',()=>{const a=createAttempt('G03','save_flush',[{id:'native:write',kind:'native'}]);assert.equal(summarize(a),'incomplete');});
test('G04 invalid terminal transition is rejected',()=>{const a=createAttempt('G04','save_flush',[{id:'native:write',kind:'native'}]);mark(a,'native:write','succeeded');assert.throws(()=>mark(a,'native:write','failed'),/invalid transition/);});

test('M01 memory applied remains distinct when one Browser destination fails',()=>{
  const a=createAttempt('M01','json_import',[{id:'browser:box',kind:'browser'},{id:'browser:prefs',kind:'browser'}]);
  setMemoryOutcome(a,'applied');
  mark(a,'browser:box','failed');mark(a,'browser:prefs','succeeded');
  assert.equal(a.memory,'applied');
  assert.equal(summarize(a),'partial_failure');
});
test('M02 memory rollback does not imply any destination was saved',()=>{
  const a=createAttempt('M02','json_import',[{id:'browser:box',kind:'browser'},{id:'linked:write',kind:'linked'}]);
  setMemoryOutcome(a,'rolled_back');
  assert.equal(a.memory,'rolled_back');
  assert.equal([...a.destinations.values()].every(d=>d.status==='not_attempted'),true);
  assert.equal(summarize(a),'incomplete');
});
test('M03 memory apply failure is separate from destination attempt results',()=>{
  const a=createAttempt('M03','json_import',[{id:'browser:box',kind:'browser'}]);
  setMemoryOutcome(a,'failed');
  assert.equal(a.memory,'failed');
  assert.equal(a.destinations.get('browser:box').status,'not_attempted');
  assert.equal(summarize(a),'incomplete');
});
test('M04 memory terminal outcome cannot be silently overwritten',()=>{
  const a=createAttempt('M04','json_import',[{id:'browser:box',kind:'browser'}]);
  setMemoryOutcome(a,'applied');
  assert.throws(()=>setMemoryOutcome(a,'failed'),/invalid memory transition/);
  setMemoryOutcome(a,'rolled_back');
  assert.throws(()=>setMemoryOutcome(a,'applied'),/invalid memory transition/);
});
