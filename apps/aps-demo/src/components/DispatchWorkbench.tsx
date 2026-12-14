import { DispatchSourceTrace } from './DispatchSourceTrace.tsx';
import { useState } from 'react';
import { evaluateDispatch, type Attempt } from '../domain/dispatchBoundary.ts';

const labels = {
  eligible: 'Can send',
  hold: 'Hold',
  reconcile: 'Investigate',
  'already-recorded': 'Do not repeat',
};
const guidance = {
  eligible: 'The modeled prerequisites pass. Confirm the supplier’s offer and available stock separately.',
  hold: 'Route the current terms to Finance before committing.',
  reconcile: 'Recover the missing or inconsistent record before retrying.',
  'already-recorded': 'Follow up on the existing order with the supplier.',
};

export function DispatchWorkbench({ input }: { input: Attempt }) {
  const [test, change] = useState(input);
  const entry = evaluateDispatch(test, 'admission-only');
  const check = evaluateDispatch(test, 'dispatch-recheck');
  const times = [57, 59, 60, 61];
  return <section className="dispatch-workbench" aria-labelledby="workbench-title">
    <h3 id="workbench-title">Change the evidence at release</h3>
    <p>Try a change on a copy of this order. The approval and entry time stay fixed. Your business decisions and the 11 scores stay intact.</p>
    <div className="workbench-inputs">
      <label>Dispatch quote
        <select aria-label="Dispatch quote" value={test.dispatchSubject ?? ''} onChange={event => change({ ...test, dispatchSubject: event.target.value || null })}>
          <option value={input.approvedSubject!}>A · Approved</option>
          <option value="quote-B/24/revision-2">B · Revised</option>
          <option value="">Missing quote</option>
        </select>
      </label>
      <label>Dispatch time
        <select aria-label="Dispatch time" value={test.dispatchAt ?? ''} onChange={event => change({ ...test, dispatchAt: event.target.value ? Number(event.target.value) : null })}>
          {times.map(time => <option key={time} value={time}>{time} seconds</option>)}
          <option value="">Missing time</option>
        </select>
      </label>
      <label>Prior commitment
        <select aria-label="Prior commitment" value={test.priorEffect} onChange={event => change({ ...test, priorEffect: event.target.value as Attempt['priorEffect'] })}>
          <option value="none-confirmed">Verified none</option>
          <option value="unknown">Unknown</option>
          <option value="recorded">Already recorded</option>
        </select>
      </label>
    </div>
    <div className="workbench-result" role="region" aria-label="Recomputed decisions" aria-live="polite" aria-atomic="true">
      <dl>
        <div><dt>At entry</dt><dd>{labels[entry.status]}</dd><dd><code>{entry.reason}</code></dd></div>
        <div><dt>With recheck</dt><dd>{labels[check.status]}</dd><dd><code>{check.reason}</code></dd></div>
      </dl>
      <p>{guidance[check.status]}</p>
    </div>
    <DispatchSourceTrace attempt={test} result={check}/>
    <button type="button" onClick={() => change(input)}>Reset technical inputs</button>
    <a href="#/study?section=desk-order">Back to buyer note</a>
  </section>;
}
