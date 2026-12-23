import assert from 'node:assert/strict';

// Exploratory PoC only. The authoritative WP-18/WP-24 result model is
// docs/testing/2026-12-21-v71-WP18-WP24-result-contract-model-harness.mjs.
// This file is intentionally not wired into CI; it records a minimal model check.

const TERMINAL = new Set(['succeeded', 'failed', 'blocked_preserved', 'unknown', 'not_attempted', 'not_applicable']);
const ACTIVE = new Set(['queued', 'pending', 'writing']);

export function createAttempt({ attemptId, destinations }) {
  if (!attemptId || !Array.isArray(destinations) || destinations.length === 0) {
    throw new TypeError('attemptId and non-empty destinations are required');
  }
  const states = new Map();
  for (const name of destinations) {
    if (states.has(name)) throw new TypeError(`duplicate destination: ${name}`);
    states.set(name, { status: 'not_attempted', attempted: false, completed: false, reason: null });
  }
  return Object.freeze({
    attemptId,
    mark(name, status, reason = null) {
      const current = states.get(name);
      if (!current) throw new RangeError(`unknown destination: ${name}`);
      if (!['queued', 'pending', 'writing', ...TERMINAL].includes(status)) throw new TypeError(`invalid status: ${status}`);
      if (current.completed) throw new Error(`destination already completed: ${name}`);
      const attempted = current.attempted || ['queued', 'pending', 'writing', 'succeeded', 'failed'].includes(status);
      const completed = TERMINAL.has(status);
      states.set(name, { status, attempted, completed, reason });
    },
    snapshot() {
      const results = Object.fromEntries([...states].map(([k, v]) => [k, { ...v }]));
      const values = Object.values(results);
      const applicable = values.filter(v => v.status !== 'not_applicable');
      const active = applicable.some(v => ACTIVE.has(v.status));
      const success = applicable.some(v => v.status === 'succeeded');
      const bad = applicable.some(v => ['failed', 'blocked_preserved', 'unknown'].includes(v.status));
      const allDone = applicable.every(v => TERMINAL.has(v.status));
      let overall = 'pending';
      if (!applicable.length) overall = 'no_destination';
      else if (active || !allDone) overall = 'pending';
      else if (applicable.some(v => v.status === 'not_attempted')) {
        overall = applicable.every(v => v.status === 'not_attempted') ? 'not_attempted' : 'incomplete';
      }
      else if (success && bad) overall = 'partial_failure';
      else if (success && applicable.every(v => v.status === 'succeeded')) overall = 'all_applicable_succeeded';
      else if (bad) overall = 'failed';
      else if (applicable.every(v => v.status === 'not_attempted')) overall = 'not_attempted';
      return { attemptId, destinations: results, overall };
    }
  });
}

// R01: Browser keys are independent; one failure cannot be hidden by sibling successes.
{
  const a = createAttempt({ attemptId: 'a1', destinations: ['browser.box', 'browser.notes', 'browser.prefs'] });
  a.mark('browser.box', 'failed', 'synthetic setItem throw');
  a.mark('browser.notes', 'succeeded');
  a.mark('browser.prefs', 'succeeded');
  const r = a.snapshot();
  assert.equal(r.destinations['browser.box'].status, 'failed');
  assert.equal(r.destinations['browser.notes'].status, 'succeeded');
  assert.equal(r.overall, 'partial_failure');
}
// R03: Browser success and Native failure remain distinct.
{
  const a = createAttempt({ attemptId: 'a2', destinations: ['browser.box', 'native'] });
  a.mark('browser.box', 'succeeded'); a.mark('native', 'failed', 'synthetic reject');
  assert.equal(a.snapshot().overall, 'partial_failure');
}
// R05: blocked/preserved and destination success do not become overall success.
{
  const a = createAttempt({ attemptId: 'a3', destinations: ['browser.box', 'browser.prefs', 'linked'] });
  a.mark('browser.box', 'blocked_preserved', 'guard');
  a.mark('browser.prefs', 'succeeded'); a.mark('linked', 'succeeded');
  assert.equal(a.snapshot().overall, 'partial_failure');
}
// R09: A new attempt has no inherited last-success state.
{
  const previous = createAttempt({ attemptId: 'a4', destinations: ['native'] });
  previous.mark('native', 'succeeded');
  const current = createAttempt({ attemptId: 'a5', destinations: ['native'] });
  current.mark('native', 'blocked_preserved', 'new attempt blocked');
  assert.equal(current.snapshot().destinations.native.status, 'blocked_preserved');
  assert.equal(current.snapshot().overall, 'failed');
}
// R11: Pending work remains pending; it is never reported as saved.
{
  const a = createAttempt({ attemptId: 'a7', destinations: ['native'] });
  a.mark('native', 'queued'); a.mark('native', 'pending');
  assert.equal(a.snapshot().overall, 'pending');
}
// R13: Native success cannot overwrite Linked failure.
{
  const a = createAttempt({ attemptId: 'a6', destinations: ['native', 'linked'] });
  a.mark('native', 'succeeded'); a.mark('linked', 'failed', 'synthetic close reject');
  assert.equal(a.snapshot().overall, 'partial_failure');
}
// R15: Attempt IDs isolate repeated attempts.
{
  const first = createAttempt({ attemptId: 'first', destinations: ['native'] });
  first.mark('native', 'succeeded');
  const second = createAttempt({ attemptId: 'second', destinations: ['native'] });
  second.mark('native', 'failed', 'second attempt fails');
  assert.equal(first.snapshot().overall, 'all_applicable_succeeded');
  assert.equal(second.snapshot().overall, 'failed');
}
// A successful destination cannot hide another applicable destination that was never attempted.
{
  const a = createAttempt({ attemptId: 'a9', destinations: ['browser.box', 'linked'] });
  a.mark('browser.box', 'succeeded');
  assert.equal(a.snapshot().overall, 'incomplete');
}
// An unknown outcome is never treated as success.
{
  const a = createAttempt({ attemptId: 'a8', destinations: ['linked'] });
  a.mark('linked', 'unknown', 'synthetic outcome unavailable');
  assert.equal(a.snapshot().overall, 'failed');
}
console.log('PASS: 9 synthetic result-collector checks; mixed succeeded/not_attempted must remain incomplete');
