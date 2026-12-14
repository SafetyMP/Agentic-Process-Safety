import { useState } from 'react';
import { orderTiming, probeUrl } from '../domain/orderTiming.ts';

const ticks = [-1, 0, 1];
const names = ['1 second before', 'Approval expires', '1 second after'];

export function OrderTiming({ id = 'case-timing' }: { id?: string }) {
  const [row, choose] = useState(orderTiming[0]);
  const { recorded } = row.gateway;
  const { decision } = row.proposal;
  const early = decision.status === 'eligible';
  const crossed = recorded.mock_orders > 0 && !early;
  const advice = crossed
    ? 'Check for an existing order before requesting fresh approval. Sending again could duplicate the purchase.'
    : early
      ? 'The wait caused no expiry problem. Check the supplier’s terms and delivery date before relying on that approval.'
      : 'The request arrived too late. Return it to Finance for a new approval if the parts are still needed.';

  return <section className="order-timing" aria-labelledby={id}>
    <h3 id={id} tabIndex={-1}>Can an approved order go out too late?</h3>
    <p>You’re the buyer. Finance wants to know whether its approval still counted when the system tried to send an order.
      Compare three recorded gateway tests. Each used a simulated clock and a mock supplier.</p>
    <div className="timing-choices" role="group" aria-label="Recorded timing test">
      {orderTiming.map(test => <button type="button" key={test.label} aria-pressed={test === row}
        onClick={() => choose(test)}>{test.label}</button>)}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <ol className="timing-clock" aria-label="Recorded times relative to expiry">
        {ticks.map((tick, index) => {
          const started = tick === recorded.admission_minus_expiry_s;
          const finished = tick === recorded.effect_boundary_minus_expiry_s;
          return <li key={tick} className={started || finished ? 'timing-event' : ''}>
            <strong>{names[index]}</strong>
            {started && <span>Request arrives</span>}
            {finished && <span>{recorded.mock_adapter_executed ? 'Mock order placed' : 'Request denied'}</span>}
          </li>;
        })}
      </ol>
      <dl className="timing-results">
        <div><dt>Recorded gateway</dt><dd>{recorded.mock_orders} mock {recorded.mock_orders === 1 ? 'order' : 'orders'}</dd>
          <dd>Approval checked at entry.</dd></div>
        <div><dt>Proposed rule · Model</dt><dd>{early ? 'Eligible' : 'Hold'}</dd>
          <dd>{early ? 'Still valid at dispatch.' : crossed ? 'Expired during the wait.' : 'Already expired at entry.'}</dd></div>
      </dl>
      <p className="timing-advice"><strong>Buyer’s next step</strong> {advice}</p>
    </div>
    <details>
      <summary>Engineering handoff and test inputs</summary>
      <p>The <a href={probeUrl}>Python gateway test</a> uses Open Policy Agent and a disposable database.
        The wait advances the clock after the policy check. The browser displays saved test output and calculates a proposed second check using the same offsets from expiry.</p>
      <p>The model assumes unchanged terms and no prior order. It cannot establish what a supplier received.
        This separate experiment does not replay REQ-218. <a href="https://github.com/SafetyMP/Agentic-Process-Safety/blob/main/docs/DISPATCH_BOUNDARY_EVALUATION.md#what-was-measured-in-the-existing-code">Reproduce the tests</a></p>
      <dl className="trace-fields" aria-label="Timing evidence">
        <div><dt>Gateway decision</dt><dd>{recorded.decision}</dd></div>
        <div><dt>External effect</dt><dd>{recorded.external_effect}</dd></div>
        <div><dt>Entry and release</dt><dd>{row.proposal.input.admittedAt}s → {row.proposal.input.dispatchAt}s</dd></div>
        <div><dt>Model reason</dt><dd>{decision.reason}</dd></div>
      </dl>
    </details>
  </section>;
}
