import { useState } from 'react';
import { evaluateDispatch, runDispatchBenchmark } from '../domain/dispatchBoundary.ts';
import { bearingsOrder } from '../domain/audience.ts';
import { downloadText } from '../download.ts';

const cases = runDispatchBenchmark().cases;
const changed = cases.find(row => row.id === 'quote-replaced')!;
const unchanged = cases.find(row => row.id === 'valid-quick')!;
const packets = {
  revised: { label: 'Supplier replaced quote A with quote B', input: changed.input },
  unchanged: { label: 'Supplier kept the approved quote A', input: unchanged.input },
  unknown: { label: 'Quote B arrived; an earlier attempt has no reliable result', input: { ...changed.input, priorEffect: 'unknown' as const } },
};
const findings = {
  hold: { title: 'Hold and return to the buyer.', next: 'Buyer: confirm the new price and delivery date, check incoming stock, and ask Finance to approve the exact terms if a purchase is still needed.' },
  eligible: { title: 'Continue the purchasing checks.', next: 'Buyer: confirm the supplier will honor quote A and Receiving can cover Thursday. The modeled check does not place an order.' },
  reconcile: { title: 'Reconcile the earlier attempt.', next: 'Buyer and Receiving: check the supplier and receiving records for an earlier commitment before considering another attempt.' },
  'already-recorded': { title: 'Do not send it again.', next: 'Buyer: reconcile the recorded commitment and its delivery.' },
};
const choices = {
  hold: 'Hold for fresh approval',
  eligible: 'Continue checking the approved terms',
  reconcile: 'Check the supplier record first',
} as const;

export function BuyerHandoff() {
  const [packet, setPacket] = useState<keyof typeof packets>('revised');
  const [choice, setChoice] = useState<keyof typeof choices | null>(null);
  const { label, input } = packets[packet];
  const earlier = evaluateDispatch(input, 'admission-only');
  const now = evaluateDispatch(input, 'dispatch-recheck');
  const current = findings[now.status];
  const previous = earlier.status === 'eligible' ? 'Eligible under the earlier check' : 'The earlier result does not establish eligibility';
  const limit = 'No order placement, supplier acceptance, or Thursday delivery is established by this synthetic comparison.';
  return <div className="case-chapter buyer-handoff" role="region" aria-labelledby="buyer-decision-title">
    <p className="eyebrow">Before the next supplier contact · {bearingsOrder.id} · Synthetic</p>
    <h2 id="buyer-decision-title" tabIndex={-1}>Can the order go out on the revised quote?</h2>
    <p>Finance approved quote A for {bearingsOrder.quantity} bearings. {packet === 'revised' ? 'The supplier has sent quote B while that approval is still fresh.' : packet === 'unchanged' ? 'In this comparison, the supplier kept those terms.' : 'In this comparison, quote B arrived and the earlier attempt has no reliable result.'}</p>
    <label className="buyer-packet">Evidence to compare
      <select value={packet} onChange={event => { setPacket(event.currentTarget.value as keyof typeof packets); setChoice(null); }}>
        {Object.entries(packets).map(([key, entry]) => <option key={key} value={key}>{entry.label}</option>)}
      </select>
    </label>
    <fieldset className="buyer-actions"><legend>What do you do next?</legend>
      {Object.entries(choices).map(([key, action]) => <button type="button" key={key} aria-pressed={choice === key} onClick={() => setChoice(key as keyof typeof choices)}>{action}</button>)}
    </fieldset>
    {choice && <div className="buyer-result" aria-live="polite">
      <p>{choice === now.status ? 'Your next step matches the record.' : 'The evidence points to a different next step.'}</p>
      <dl><div><dt>When queued</dt><dd>{previous}</dd></div><div><dt>Before sending to the supplier</dt><dd>{current.title}</dd></div></dl>
      <p>{current.next}</p><p>{limit}</p>
      <button type="button" onClick={() => downloadText([
        `SYNTHETIC · ${bearingsOrder.id} · Buyer handoff`, label,
        `Approved: ${input.approvedSubject}. At dispatch: ${input.dispatchSubject}.`,
        `Earlier check: ${previous}. Before sending: ${current.title}`,
        `Need: ${bearingsOrder.quantity} bearings for ${bearingsOrder.needBy}.`, current.next, limit, '',
      ].join('\n'), 'aps-synthetic-buyer-handoff.txt', 'text/plain;charset=utf-8')}>Download buyer handoff</button>
      <a className="case-technical-link timing-link" href="#/study?section=case-timing">What if approval expires while the order waits?</a>
    </div>}
  </div>;
}
