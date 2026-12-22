/**
 * WP-24 adapter prototype — isolated test-only code.
 * No product imports, browser storage, native bridge, or filesystem access.
 * Every destination write is supplied by the caller as an injected function.
 */
const ERROR_CODES = new Set(['write_failed','timeout','cancelled','unknown_error']);

export function createSaveAttempt({attemptId,operation,destinations,startedAt=new Date().toISOString()}) {
  if(typeof attemptId!=='string'||!attemptId.trim()) throw new TypeError('caller must supply attemptId');
  if(typeof operation!=='string'||!operation.trim()) throw new TypeError('operation required');
  if(!Number.isFinite(Date.parse(startedAt))) throw new TypeError('invalid startedAt');
  if(!Array.isArray(destinations)) throw new TypeError('destinations must be an array');
  const map=new Map();
  for(const item of destinations) {
    if(!item||typeof item.id!=='string'||!item.id.trim()||map.has(item.id)) throw new TypeError('destination id missing or duplicated');
    if(!['browser','native','linked'].includes(item.kind)) throw new TypeError('destination kind not allowlisted');
    const disposition=item.disposition??'write';
    if(!['write','blocked_preserved','not_applicable'].includes(disposition)) throw new TypeError('invalid disposition');
    if(disposition==='write'&&typeof item.write!=='function') throw new TypeError('write callback required');
    map.set(item.id,{id:item.id,kind:item.kind,status:'not_attempted',attempted:false,completed:false,errorCode:null,disposition,write:item.write??null});
  }
  return {attemptId,operation,startedAt,finishedAt:null,settledAt:null,finalized:false,running:false,executionSettled:false,destinations:map,summary:null};
}

function move(d,status,errorCode=null) {
  const allowed={
    not_attempted:['queued','blocked_preserved','not_applicable'],
    queued:['pending','failed'],
    pending:['succeeded','failed','unknown']
  };
  if(!allowed[d.status]?.includes(status)) throw new Error(`invalid transition ${d.status} -> ${status}`);
  if(errorCode!==null&&!ERROR_CODES.has(errorCode)) throw new TypeError('error code not allowlisted');
  d.status=status;
  d.attempted=['pending','succeeded','failed','unknown'].includes(status);
  d.completed=['succeeded','failed','blocked_preserved','not_applicable'].includes(status);
  d.errorCode=errorCode;
}

export function summarizeAttempt(attempt,{noWriteRequired=false}={}) {
  const ds=[...attempt.destinations.values()];
  if(ds.length===0) return noWriteRequired?'readonly_no_write_required':'no_destination';
  if(ds.some(d=>d.status==='queued'||d.status==='pending')) return 'pending';
  if(ds.some(d=>d.status==='unknown')) return ds.some(d=>['succeeded','failed','blocked_preserved'].includes(d.status))?'partial_failure':'unknown';
  if(ds.some(d=>d.status==='not_attempted')) return 'incomplete';
  const applicable=ds.filter(d=>d.status!=='not_applicable');
  if(applicable.length===0) return noWriteRequired?'readonly_no_write_required':'no_destination';
  const ok=applicable.filter(d=>d.status==='succeeded').length;
  const bad=applicable.filter(d=>d.status==='failed'||d.status==='blocked_preserved').length;
  if(applicable.every(d=>d.status==='blocked_preserved')) return 'blocked_preserved';
  if(ok&&bad) return 'partial_failure';
  if(ok===applicable.length) return 'all_applicable_succeeded';
  if(bad===applicable.length) return 'failed';
  return 'incomplete';
}

export async function executeSaveAttempt(attempt,{timeoutMs=5000,now=()=>new Date().toISOString()}={}) {
  if(attempt.finalized) throw new Error('attempt already finalized');
  if(attempt.executionSettled) throw new Error('attempt already settled; no automatic retry');
  if(attempt.running) throw new Error('attempt already running');
  if(!Number.isFinite(timeoutMs)||timeoutMs<=0) throw new TypeError('timeoutMs must be positive');
  attempt.running=true;
  const work=[...attempt.destinations.values()].map(async d=>{
    if(d.disposition==='blocked_preserved') { move(d,'blocked_preserved'); return; }
    if(d.disposition==='not_applicable') { move(d,'not_applicable'); return; }
    move(d,'queued');
    move(d,'pending');
    let timer;
    try {
      const result=await Promise.race([
        Promise.resolve().then(()=>d.write()),
        new Promise((_,reject)=>{timer=setTimeout(()=>reject(Object.assign(new Error('deadline exceeded'),{code:'timeout'})),timeoutMs);})
      ]);
      if(result===false) move(d,'failed','write_failed');
      else move(d,'succeeded');
    } catch(error) {
      move(d,error?.code==='timeout'?'unknown':'failed',error?.code==='timeout'?'timeout':'write_failed');
    } finally {
      if(timer) clearTimeout(timer);
    }
  });
  try { await Promise.all(work); }
  finally { attempt.running=false; }
  attempt.executionSettled=true;
  attempt.settledAt=now();
  if(!Number.isFinite(Date.parse(attempt.settledAt))||Date.parse(attempt.settledAt)<Date.parse(attempt.startedAt))
    throw new TypeError('invalid settledAt');
  attempt.summary=summarizeAttempt(attempt);
  const hasUnknown=[...attempt.destinations.values()].some(d=>d.status==='unknown');
  if(!hasUnknown) {
    attempt.finishedAt=attempt.settledAt;
    attempt.finalized=true;
  }
  for(const d of attempt.destinations.values()) delete d.write;
  return attempt;
}

export function mayCloseAfterSave(attempt,{noWriteRequired=false}={}) {
  if(!attempt.finalized) return false;
  const summary=summarizeAttempt(attempt,{noWriteRequired});
  return summary==='all_applicable_succeeded'||summary==='readonly_no_write_required';
}
