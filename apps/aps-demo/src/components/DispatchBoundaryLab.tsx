import { DispatchSourceTrace } from './DispatchSourceTrace.tsx';
import { useState } from 'react';
import { runDispatchBenchmark } from '../domain/dispatchBoundary.ts';

const suite = runDispatchBenchmark();
const reason: Record<string, string> = {
  'prior-effect-recorded': 'Already recorded — do not repeat the action',
  'prior-effect-unknown': 'Reconcile — previous effect is unknown',
  'approval-expired-at-admission': 'Hold — approval expired at admission',
  'approval-expired-at-dispatch': 'Hold — approval expired at dispatch',
  'subject-changed-before-dispatch': 'Hold — approved order changed',
  'subject-does-not-match-at-admission': 'Hold — request did not match approval',
  'modeled-prerequisites-satisfied': 'Eligible under these modeled checks',
  'dispatch-clock-unobserved-or-invalid': 'Reconcile — dispatch time is not established',
  'dispatch-subject-unobserved': 'Reconcile — order at dispatch is not established',
};

export function DispatchBoundaryLab() {
  const [selected, setSelected] = useState('expired-at-dispatch');
  const row = suite.cases.find((item) => item.id === selected) ?? suite.cases[0]!;
  return <section aria-labelledby="dispatch-lab-title">
    <h2 id="dispatch-lab-title">Test the dispatch boundary</h2>
    <p>Approval was valid when the request entered the queue. Should the same check still count after a delay or a change to the order?</p>
    <label>Synthetic dispatch case{' '}
      <select value={row.id} onChange={(event) => setSelected(event.target.value)}>
        {suite.cases.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
    </label>
    <div aria-live="polite">
      <p>Admission: {row.input.admittedAt}s · Dispatch: {row.input.dispatchAt === null ? 'not observed' : `${row.input.dispatchAt}s`} · Approval expires: {row.input.expiresAt}s.</p>
      <dl><dt>Check at admission only</dt><dd>{reason[row.admissionResult.reason] ?? row.admissionResult.status}</dd>
        <dt>Check again at dispatch</dt><dd>{reason[row.recheckResult.reason] ?? row.recheckResult.status}</dd></dl>
    </div>
    <p>A modeled eligibility result does not place or confirm an order. Unknown outcomes belong with the person who can reconcile the supplier or receiving record, not an automatic retry.</p>
    <DispatchSourceTrace attempt={row.input} result={row.recheckResult}/>
    <p>In {suite.cases.length} authored cases, admission-only marked {suite.admission.falseRelease} held cases eligible; dispatch recheck marked {suite.recheck.falseRelease}. Cases marked eligible despite unresolved evidence: {suite.admission.unresolvedRelease} and {suite.recheck.unresolvedRelease}. Valid-case holds: {suite.admission.falseHold} and {suite.recheck.falseHold}. These are fixture checks, not a benchmark against another implementation.</p>
  </section>;
}
