import { describe, expect, it } from 'vitest';
import { evaluateDispatch, runDispatchBenchmark, scoreExternal } from './dispatchBoundary.ts';

const example = {
  approvedSubject: 'quote-A/24/unrevised', admissionSubject: 'quote-A/24/unrevised',
  dispatchSubject: 'quote-A/24/unrevised', approvedAt: 0, admittedAt: 58,
  dispatchAt: 59, expiresAt: 60, priorEffect: 'none-confirmed' as const,
};

describe('portable synthetic dispatch evaluation', () => {
  it('uses an exclusive expiry at the dispatch boundary without rejecting a valid delayed request', () => {
    expect(evaluateDispatch(example, 'dispatch-recheck').status).toBe('eligible');
    expect(evaluateDispatch({ ...example, dispatchAt: 60 }, 'admission-only').status).toBe('eligible');
    expect(evaluateDispatch({ ...example, dispatchAt: 60 }, 'dispatch-recheck')).toEqual({ status: 'hold', reason: 'approval-expired-at-dispatch' });
  });
  it('rechecks the approved subject at dispatch even if the approval is still in time', () => {
    const changed = { ...example, dispatchSubject: 'new-quote/24/revised' };
    expect(evaluateDispatch(changed, 'admission-only').status).toBe('eligible');
    expect(evaluateDispatch(changed, 'dispatch-recheck')).toEqual({ status: 'hold', reason: 'subject-changed-before-dispatch' });
  });
  it('does not turn a lost result or an absent boundary observation into a new authorized attempt', () => {
    expect(evaluateDispatch({ ...example, priorEffect: 'unknown' }, 'dispatch-recheck').status).toBe('reconcile');
    expect(evaluateDispatch({ ...example, priorEffect: 'recorded' }, 'dispatch-recheck').status).toBe('already-recorded');
    expect(evaluateDispatch({ ...example, dispatchAt: null }, 'dispatch-recheck').status).toBe('reconcile');
    expect(evaluateDispatch({ ...example, dispatchAt: 57 }, 'dispatch-recheck').status).toBe('reconcile');
  });
  it('reports both false releases and unnecessary holds against explicit independent fixture targets', () => {
    const run = runDispatchBenchmark();
    expect(run.cases).toHaveLength(11);
    expect(run.admission).toEqual({ falseRelease: 3, falseHold: 0, unresolvedRelease: 2, otherDifference: 0 });
    expect(run.recheck).toEqual({ falseRelease: 0, falseHold: 0, unresolvedRelease: 0, otherDifference: 0 });
  });
  it('rejects duplicate or unknown cases and keeps missing external outputs as unobserved', () => {
    expect(scoreExternal([{ id: 'valid-quick', outcome: 'eligible' }])).toEqual({ observed: 1, unobserved: 10, falseRelease: 0, falseHold: 0, unresolvedRelease: 0, otherDifference: 0 });
    expect(() => scoreExternal([{ id: 'valid-quick', outcome: 'eligible' }, { id: 'valid-quick', outcome: 'hold' }])).toThrow(/duplicate/i);
    expect(() => scoreExternal([{ id: 'other', outcome: 'eligible' }])).toThrow(/unknown/i);
  });

});
