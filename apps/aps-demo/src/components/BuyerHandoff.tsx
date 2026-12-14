import { useEffect, useRef, useState } from 'react';
import { evaluateDispatch, runDispatchBenchmark } from '../domain/dispatchBoundary.ts';
import { bearingsOrder, quoteAttempts, type QuoteAttempt } from '../domain/audience.ts';

const cases = runDispatchBenchmark().cases;
const changed = cases.find(row => row.id === 'quote-replaced')!;
const unchanged = cases.find(row => row.id === 'valid-quick')!;
const packets = {
  revised: { title: 'Quote B replaced A', label: 'Supplier replaced quote A with quote B', input: changed.input },
  unchanged: { title: 'Quote A unchanged', label: 'Supplier kept the approved quote A', input: unchanged.input },
  unknown: { title: 'B · Prior order unknown', label: 'Quote B arrived. An earlier attempt has no reliable result', input: { ...changed.input, priorEffect: 'unknown' as const } },
};
const findings = {
  hold: { title: 'Hold and return to the buyer.', next: 'The buyer should confirm the new price and delivery date, check incoming stock, and ask Finance to approve the exact terms if a purchase is still needed.' },
  eligible: { title: 'Continue the purchasing checks.', next: 'The buyer should confirm the supplier will honor quote A and Receiving can cover Thursday. The modeled check does not place an order.' },
  reconcile: { title: 'Reconcile the earlier attempt.', next: 'The buyer and Receiving should check the supplier and receiving records for an earlier commitment before considering another attempt.' },
  'already-recorded': { title: 'Do not send it again.', next: 'The buyer should reconcile the recorded commitment and its delivery.' },
};
const choices = {
  hold: 'Hold for fresh approval',
  eligible: 'Continue checking the approved terms',
  reconcile: 'Check the supplier record first',
} as const;

export function BuyerHandoff({ onDecision }: { onDecision?: (summary: string | null) => void }) {
  const [packet, setPacket] = useState<keyof typeof packets>('revised');
  const [age, setAge] = useState(59);
  const [quote, setQuote] = useState<QuoteAttempt>(quoteAttempts[0]);
  const [choice, setChoice] = useState<keyof typeof choices | null>(null);
  const primary = Boolean(onDecision);
  const finding = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (choice && primary) finding.current?.scrollIntoView?.({ block: 'nearest' });
  }, [choice, primary]);
  const { label, input } = packets[packet];
  const attempt = { ...input, dispatchAt: age };
  const earlier = evaluateDispatch(attempt, 'admission-only');
  const now = evaluateDispatch(attempt, 'dispatch-recheck');
  // The benchmark checks the approved subject and authority. A supplier deadline
  // is a separate commercial condition and never supersedes an uncertain effect.
  const status = now.status === 'eligible' && !quote.current ? 'hold' : now.status;
  const current = findings[status];
  const previous = earlier.status === 'eligible' ? 'Eligible under the earlier check' : 'The earlier result does not establish eligibility';
  const limit = 'No order placement, supplier acceptance, or Thursday delivery is established by this synthetic comparison.';
  const heading = onDecision ? 'purchase-decision' : 'buyer-decision-title';
  const reason = status === 'reconcile' ? 'A second attempt could buy the same parts twice. Identify the first commitment before acting.'
    : packet === 'revised' ? 'Finance authorized A. Sending B could commit the plant to a price nobody approved.'
      : age >= input.expiresAt ? 'Finance authority expires at 60 seconds. The agent can no longer rely on it.'
        : !quote.current ? 'The supplier’s offer has expired even though Finance approval is fresh. Request current terms.'
          : 'The offer matches and both clocks are within bounds. Check supply before spending.';
  const next = choice === status ? 'Your next step matches the record.'
    : choice === 'eligible' ? 'Continuing now risks an unsupported commitment.'
      : choice === 'hold' && status === 'reconcile' ? 'Fresh approval alone could lead to a duplicate.'
        : 'This adds a delay. The evidence points to a different next step.';
  function reset() { setChoice(null); onDecision?.(null); }
  return <div className={onDecision ? 'desk-intake' : 'case-chapter buyer-handoff'} role="region" aria-labelledby={heading}>
    <div className="buyer-inputs">
      <p className="desk-label">Buyer’s file / {bearingsOrder.id} · Synthetic</p>
      <h2 id={heading} tabIndex={-1}>{onDecision ? 'What did Finance authorize?' : 'Can the order go out on the revised quote?'}</h2>
      <p>Finance approved quote A for {bearingsOrder.quantity} bearings. At 58 seconds the AI queued quote A. Approval expires at 60 seconds. The supplier’s offer closes Tuesday at 14:00.</p>
      <label className="buyer-packet">Evidence to compare
        <select value={packet} onChange={event => { setPacket(event.currentTarget.value as keyof typeof packets); reset(); }}>
          {Object.entries(packets).map(([key, entry]) => <option key={key} value={key}>{entry.title}</option>)}
        </select>
      </label>
      {onDecision && <div className="buyer-clocks">
        <fieldset><legend>Plant time at release</legend>{quoteAttempts.map(time =>
          <button key={time.clock} type="button" aria-pressed={time === quote} onClick={() => { if (time !== quote) reset(); setQuote(time); }}>{time.clock}</button>)}</fieldset>
        <fieldset><legend>Approval age at release</legend>{[59, 60, 61].map(value =>
          <button key={value} type="button" aria-pressed={value === age} onClick={() => { if (value !== age) reset(); setAge(value); }}>{value}s</button>)}</fieldset>
      </div>}
    </div>
    <fieldset className="buyer-actions"><legend>What do you do next?</legend>
      {Object.entries(choices).map(([key, action]) => <button type="button" key={key} aria-label={action} aria-pressed={choice === key} onClick={() => {
        setChoice(key as keyof typeof choices);
        onDecision?.(action + ' · ' + label + ' · ' + quote.clock + ' · ' + age + 's. ' + current.title);
      }}>{action}</button>)}
    </fieldset>
    {choice && <div ref={finding} className="buyer-result" aria-live="polite">
      <p><strong>{next}</strong> {reason}</p>
      <dl><div><dt>When queued</dt><dd>{previous}</dd></div><div><dt>At the instant the plant would commit</dt><dd>{current.title}</dd></div></dl>
      <section aria-label="Buyer note">
        <h3>Buyer note for the next shift</h3>
        {onDecision ? <p>{label}.</p> : <p>{label}. Approved: {input.approvedSubject}. At dispatch: {input.dispatchSubject}.</p>}
        <p>Supplier offer {quote.current ? 'within its window' : 'expired'} at {quote.clock}. Finance approval {age >= input.expiresAt ? 'expired' : 'fresh'} at {age}s. {current.next}</p>
        <p>Planning must verify {bearingsOrder.quantity} bearings by {bearingsOrder.needBy}. {limit}</p>
      </section>
      {onDecision ? <a className="button primary" href="#/study?section=desk-controls">Test three rules on 11 orders</a>
        : <a className="case-technical-link timing-link" href="#/study?section=case-timing">What if approval expires while the order waits?</a>}
    </div>}
  </div>;
}
