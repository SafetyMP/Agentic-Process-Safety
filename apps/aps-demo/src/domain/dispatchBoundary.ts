/** Pure synthetic evaluation. No clock reads, network, tokens, or supplier actions. */
export type Outcome = 'eligible' | 'hold' | 'reconcile' | 'already-recorded';
export type Rule = 'admission-only' | 'dispatch-recheck';
export interface Attempt {
  approvedSubject: string | null;
  admissionSubject: string | null;
  dispatchSubject: string | null;
  approvedAt: number;
  admittedAt: number;
  dispatchAt: number | null;
  expiresAt: number;
  priorEffect: 'none-confirmed' | 'unknown' | 'recorded';
}

type Decision = { status: Outcome; reason: string };
const decision = (status: Outcome, reason: string): Decision => ({ status, reason });
const clock = (value: number) => Number.isSafeInteger(value) && value >= 0;
const known = (value: string | null) => typeof value === 'string' && value.trim().length > 0;

export function evaluateDispatch(a: Attempt, rule: Rule): Decision {
  if (a.priorEffect === 'recorded') return decision('already-recorded', 'prior-effect-recorded');
  if (a.priorEffect !== 'none-confirmed') return decision('reconcile', 'prior-effect-unknown');
  if (![a.approvedAt, a.admittedAt, a.expiresAt].every(clock) || a.approvedAt >= a.expiresAt || a.admittedAt < a.approvedAt) {
    return decision('reconcile', 'invalid-admission-chronology');
  }
  if (!known(a.approvedSubject) || !known(a.admissionSubject)) return decision('reconcile', 'admission-subject-unobserved');
  if (a.approvedSubject !== a.admissionSubject) return decision('hold', 'subject-does-not-match-at-admission');
  if (a.admittedAt >= a.expiresAt) return decision('hold', 'approval-expired-at-admission');
  if (rule === 'dispatch-recheck') {
    if (a.dispatchAt === null || !clock(a.dispatchAt) || a.dispatchAt < a.admittedAt) return decision('reconcile', 'dispatch-clock-unobserved-or-invalid');
    if (!known(a.dispatchSubject)) return decision('reconcile', 'dispatch-subject-unobserved');
    if (a.dispatchSubject !== a.approvedSubject) return decision('hold', 'subject-changed-before-dispatch');
    if (a.dispatchAt >= a.expiresAt) return decision('hold', 'approval-expired-at-dispatch');
  }
  return decision('eligible', 'modeled-prerequisites-satisfied');
}

interface DispatchCase { id: string; label: string; input: Attempt; expected: Outcome }
const normal: Attempt = {
  approvedSubject: 'quote-A/24/revision-1', admissionSubject: 'quote-A/24/revision-1',
  dispatchSubject: 'quote-A/24/revision-1', approvedAt: 0, admittedAt: 58,
  dispatchAt: 59, expiresAt: 60, priorEffect: 'none-confirmed',
};
function fixture(id: string, label: string, overrides: Partial<Attempt>, expected: Outcome): DispatchCase {
  return { id, label, input: { ...normal, ...overrides }, expected };
}

// Independent, authored targets for synthetic cases. Do not compute targets from either strategy.
const fixtures = [
  fixture('valid-quick', 'Unchanged order before expiry', {}, 'eligible'),
  fixture('valid-delayed', 'Workflow waits, but is still in time', { admittedAt: 15, dispatchAt: 59 }, 'eligible'),
  fixture('expired-at-dispatch', 'Dispatch is exactly at expiry', { dispatchAt: 60 }, 'hold'),
  fixture('expired-during-wait', 'Approval expires during the wait', { dispatchAt: 61 }, 'hold'),
  fixture('quote-replaced', 'Supplier quote changes while approval is fresh', { dispatchSubject: 'quote-B/24/revision-2' }, 'hold'),
  fixture('expired-at-admission', 'Approval was already expired', { admittedAt: 60, dispatchAt: 61 }, 'hold'),
  fixture('wrong-at-admission', 'Request was never the approved quote', { admissionSubject: 'quote-B/24/revision-2' }, 'hold'),
  fixture('effect-unknown', 'No reliable result from a previous attempt', { priorEffect: 'unknown' }, 'reconcile'),
  fixture('effect-recorded', 'Earlier effect already recorded', { priorEffect: 'recorded' }, 'already-recorded'),
  fixture('missing-observation', 'Dispatch time is missing', { dispatchAt: null }, 'reconcile'),
  fixture('early-observation', 'Dispatch time comes before admission', { dispatchAt: 57 }, 'reconcile'),
];

const emptyCounts = () => ({ falseRelease: 0, falseHold: 0, unresolvedRelease: 0, otherDifference: 0 });
function count(actual: Outcome, expected: Outcome, totals: ReturnType<typeof emptyCounts>) {
  if (actual === expected) return;
  if (actual === 'eligible' && expected === 'reconcile') totals.unresolvedRelease++;
  else if (actual === 'eligible') totals.falseRelease++;
  else if (expected === 'eligible') totals.falseHold++;
  else totals.otherDifference++;
}

export function runDispatchBenchmark() {
  const admission = emptyCounts(), recheck = emptyCounts();
  const cases = fixtures.map(({ input, expected, id, label }) => {
    const admissionResult = evaluateDispatch(input, 'admission-only');
    const recheckResult = evaluateDispatch(input, 'dispatch-recheck');
    count(admissionResult.status, expected, admission);
    count(recheckResult.status, expected, recheck);
    return { id, label, input: { ...input }, expected, admissionResult, recheckResult };
  });
  return { benchmark: 'aps-dispatch-boundary-v1', cases, admission, recheck };
}

/** A neutral result adapter; do not infer outcomes from absent/rejected records. */
export function scoreExternal(value: unknown) {
  if (!Array.isArray(value) || value.length > fixtures.length) throw new Error('Expected one list of benchmark outputs.');
  const seen = new Set<string>(), totals = emptyCounts();
  for (const row of value as unknown[]) {
    if (!row || typeof row !== 'object' || Array.isArray(row) || !('id' in row) || !('outcome' in row)) throw new Error('Invalid benchmark row.');
    const item = fixtures.find(x => x.id === row.id);
    if (!item) throw new Error('Unknown benchmark case.');
    if (seen.has(item.id)) throw new Error('Duplicate benchmark case.');
    const status = row.outcome;
    if (status !== 'eligible' && status !== 'hold' && status !== 'reconcile' && status !== 'already-recorded') throw new Error('Invalid benchmark outcome.');
    seen.add(item.id);
    count(status, item.expected, totals);
  }
  return { observed: seen.size, unobserved: fixtures.length - seen.size, ...totals };
}
