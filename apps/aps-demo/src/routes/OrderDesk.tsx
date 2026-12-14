import { useState } from 'react';
import { controls, runDesk, type Control } from '../domain/orderDesk.ts';
import { OrderTiming } from '../components/OrderTiming.tsx';
import { annualCost, breakEvenMinutes, siteCosts, valueScenarios } from '../domain/orderInvestment.ts';
import { downloadText } from '../download.ts';

const actions = {
  eligible: 'Can send',
  hold: 'Hold',
  reconcile: 'Investigate',
  'already-recorded': 'Do not repeat',
};
const advice = {
  eligible: 'Keep this valid order moving. The buyer still needs supplier confirmation and a delivery date.',
  hold: 'Hold the purchase. Have the buyer confirm the current terms and get renewed approval before committing.',
  reconcile: 'Check the order history and clock records before retrying. A second order could duplicate the first.',
  'already-recorded': 'An earlier order is on file. Track that order with the supplier instead of sending a duplicate.',
};
const findings = {
  entry: 'Three orders could lock in new terms or go out after approval expires. Try a second check before the agent sends them.',
  dispatch: 'This check stops three invalid orders and keeps both valid orders moving. Buyers can test it before delegating purchases.',
  stop: 'Both valid orders now wait. A blanket hold also misses three investigations and one earlier order.',
};
const number = (index: number) => String(index + 1).padStart(2, '0');

function Bearing() {
  return <svg viewBox="0 0 400 218" aria-hidden="true" className="bearing-print" fill="none" stroke="currentColor">
    <defs>
      <pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse">
        <path d="M16 0H0V16" strokeOpacity=".24"/>
      </pattern>
      <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0V5" strokeWidth="1.6"/>
      </pattern>
    </defs>
    <path d="M0 0H400V218H0Z" fill="url(#grid)"/>
    <g transform="translate(115 109) scale(1.2)">
      <path d="M-74 0a74 74 0 1 0 148 0a74 74 0 1 0 -148 0M-63 0a63 63 0 1 0 126 0a63 63 0 1 0 -126 0" fill="url(#hatch)" fillRule="evenodd"/>
      {[74, 63, 38, 33, 28].map(r => <circle key={r} r={r} strokeWidth={r === 74 || r === 28 ? 1.6 : 1}/>)}
      <circle r="50.5" strokeDasharray="2 4"/>
      {Array.from({ length: 12 }, (_, i) => <g key={i} transform={'rotate(' + i * 30 + ') translate(0 -50.5)'}>
        <circle r="12.5" strokeWidth="1.5" fill="var(--blueprint)"/><path d="M-8 2 A8 8 0 0 1 2 -8" />
      </g>)}
      <path d="M-88 0H88 M0 -85V85" strokeDasharray="12 3 2 3"/>
      <path d="M48 -48L73 -73H125 M0 0L78 78H125" />
      <circle cx="48" cy="-48" r="3" fill="currentColor"/><circle r="3" fill="currentColor"/>
    </g>
    <g transform="translate(263 49)">
      <path d="M0 0H94V120H0Z M0 40H94 M0 80H94" fill="var(--blueprint)"/>
      <g fill="currentColor" stroke="none" fontFamily="Menlo, Consolas, monospace">
        <g fontSize="10" letterSpacing="1.5"><text x="10" y="14">PART</text><text x="10" y="54">QUANTITY</text><text x="10" y="94">DUE</text></g>
        <g fontSize="15" fontWeight="bold"><text x="10" y="31">BEARING</text><text x="10" y="71">24 PCS</text><text x="10" y="111">THU 08:00</text></g>
      </g>
    </g>
    <g stroke="none" fill="currentColor" fontFamily="Menlo, Consolas, monospace" fontSize="12" letterSpacing="1">
      <text x="274" y="26">OUTER RACE</text><text x="274" y="202">BORE</text>
    </g>
    <path d="M8 18V8H18 M382 8H392V18 M392 200V210H382 M8 200V210H18" />
  </svg>;
}

const dollars = (value: number) => '$' + Math.abs(value).toLocaleString('en-US');
const plans = [
  ['buyer', 'Keep buyers in charge'],
  ['erp', 'Add an ERP rule'],
  ['pilot', 'Test AI in shadow mode'],
] as const;

function PilotEstimate({ policy, stock }: { policy: Control; stock: number | null }) {
  const [plan, choose] = useState<typeof plans[number][0]>();
  const [scenario, change] = useState(valueScenarios[1]);
  const { net, gross, minutes } = scenario;
  return <>
    <section aria-labelledby="desk-pilot">
      <p className="desk-label">02 / Pilot estimate</p>
      <h2 id="desk-pilot" tabIndex={-1}>Would an agent pay for itself?</h2>
      <p>For {siteCosts.monthlyRequests} monthly orders at {dollars(siteCosts.hourlyRate)} per hour, assume AI saves buyers 6 minutes per release and 3 per hold. Pick a hypothetical site mix separately from the tests.</p>
      <div role="group" aria-label="Hypothetical share of orders held">
        {valueScenarios.map(item => <button type="button" key={item.holdPercent} aria-pressed={scenario === item}
          onClick={() => change(item)}>{item.holdPercent}% held</button>)}
      </div>
      <div className="desk-consequence" aria-live="polite" aria-atomic="true">
        <strong>{net === 0 ? 'Break-even' : dollars(net) + (net < 0 ? ' shortfall' : ' above cost')} in year one</strong>
        <p>{minutes} minutes saved per order free up {dollars(gross)} of staff time against {dollars(annualCost)} in cost. The threshold is {breakEvenMinutes} minutes per order.</p>
      </div>
      <p>Count the time only if buyers can use it. A cash saving requires a drop in spending.</p>
    </section>
    <section className="desk-plan" aria-labelledby="desk-plan">
      <p className="desk-label">03 / Sponsor decision</p>
      <h2 id="desk-plan" tabIndex={-1}>Should the plant delegate purchasing to AI?</h2>
      <p>The buyer checks exceptions today. The existing purchasing system could recheck authority too. What would you fund next?</p>
      <div role="group" aria-label="Sponsor decision">
        {plans.map(([id, name]) => <button type="button" key={id} aria-pressed={plan === id} onClick={() => choose(id)}>{name}</button>)}
      </div>
      {plan && <div className="desk-consequence" aria-live="polite" aria-atomic="true">
        {plan === 'buyer' && <p><strong>Measure the current process.</strong> For four weeks, buyers log changes between approval and release, time each exception and track missed deliveries.</p>}
        {plan === 'erp' && <p><strong>Price the rule separately.</strong> Have the ERP system match the quote and approval at release and route holds to a buyer. Measure the work left for AI to reduce.</p>}
        {plan === 'pilot' && <p><strong>{net > 0 ? 'Test the assumed surplus.' : 'The assumed savings do not exceed costs.'}</strong> Price a four-week trial separately. Buyers alone release orders. Compare AI recommendations, buyer time and delivery dates with the ERP rule on matched requests.</p>}
        <p>{policy === 'entry' ? 'Entry checks miss three invalid orders. Stop any trial recommendation that accepts revised terms or expired approval.'
          : policy === 'stop' ? 'A blanket hold delays both valid orders. Test a narrower check before delegating.'
            : 'Rechecking matches all 11 examples. Test real exceptions before relying on this result.'} {stock === 24 ? 'Planning still needs to verify allocation on Thursday.' : stock === 0 ? 'Planning must resolve the supply gap before promising Thursday’s run.' : 'Planning must confirm stock before promising Thursday’s run.'}</p>
      </div>}
    </section>
  </>;
}

export function OrderDesk() {
  const [policy, select] = useState<Control>('entry');
  const [stock, setStock] = useState<number | null>(null);
  const [index, inspect] = useState(4);
  const { rows, pair, candidate, matches } = runDesk(policy);
  const { input, expected, before, after, label } = rows[index];
  return <article className="order-desk" data-case-opening="aps" aria-labelledby="desk-title">
    <header>
      <div>
        <p className="desk-label">North assembly / Purchasing simulation</p>
        <h1 id="desk-title">Which orders can the agent send?</h1>
        <p>You lead purchasing. Your line needs <strong>24 bearings by Thursday.</strong> A supplier revised its quote after Finance signed off. Sending could lock in a higher price. Waiting could stop assembly. Before delegating to AI, test whether approval still covers the order when the agent acts.</p>
      </div>
      <Bearing/>
    </header>

    <div className="desk-test">
      <section aria-labelledby="desk-controls">
        <h2 id="desk-controls">Choose a release rule</h2>
        {controls.map(([key, name, description]) =>
          <button type="button" key={key} aria-pressed={policy === key} aria-label={name} onClick={() => select(key)}>
            <strong>{name}</strong><span>{description}</span>
          </button>)}
      </section>
      <section className="desk-result" aria-labelledby="desk-results">
        <h2 id="desk-results">{rows.length} synthetic orders</h2>
        <div role="status" aria-atomic="true">
          <dl>
            <div><dt>Invalid orders allowed</dt><dd>{candidate.falseRelease}</dd></div>
            <div><dt>Allowed on uncertain evidence</dt><dd>{candidate.unresolvedRelease}</dd></div>
            <div><dt>Valid orders delayed</dt><dd>{candidate.falseHold}</dd></div>
            <div><dt>Missed follow-ups</dt><dd>{candidate.otherDifference}</dd></div>
          </dl>
          <p>{findings[policy]}</p>
          <strong>{matches} of {rows.length} match the expected action</strong>
        </div>
        <div className="desk-queue" role="group" aria-label="Inspect a test order">
          {rows.map((row, i) => {
            const match = row.expected === row.after;
            return <button type="button" key={row.id} aria-pressed={i === index} onClick={() => { if (i !== index) setStock(null); inspect(i); }}
              aria-label={'Order ' + number(i) + (match ? ', match' : ', mismatch') + ', ' + row.label}
              className={match ? 'desk-match' : 'desk-miss'}>
              {number(i)}<span aria-hidden="true">{match ? '✓' : '×'}</span>
            </button>;
          })}
        </div>
        <small>Select a number to compare that order with the entry check.</small>
      </section>
    </div>

    <section className="desk-record" aria-label="Selected order" aria-live="polite" aria-atomic="true">
      <div>
        <p className="desk-label">Test order {number(index)} / {after === expected ? 'Match' : 'Mismatch'}</p>
        <h2>{label}</h2>
        <p>Finance approved quote A for {input.expiresAt} seconds. At entry ({input.admittedAt}s) the agent saw quote {input.admissionSubject === input.approvedSubject ? 'A' : 'B'}. At release ({input.dispatchAt === null ? 'time missing' : input.dispatchAt + 's'}) the quote was {input.dispatchSubject === input.approvedSubject ? 'A' : 'B'}.
          {input.priorEffect === 'recorded' ? ' An order was already recorded.' : input.priorEffect === 'unknown' ? ' An earlier attempt has no confirmed result.' : ''}</p>
      </div>
      <div>
        <dl>
          <div><dt>Entry check</dt><dd>{actions[before!]}</dd></div>
          <div><dt>Your rule</dt><dd>{actions[after!]}</dd></div>
          <div><dt>Expected</dt><dd>{actions[expected]}</dd></div>
        </dl>
        <p>{advice[expected]}</p>
      </div>
    </section>

    <div className="desk-next">
      <section aria-labelledby="desk-order">
        <p className="desk-label">01 / Buyer handoff · Order {number(index)}</p>
        <h2 id="desk-order" tabIndex={-1}>Will Thursday’s line have parts?</h2>
        <p>{after === expected ? 'The selected rule matches this order.' : 'The buyer needs to intervene on this order.'} Finance owns renewed approval. The buyer checks the supplier’s terms and prior commitments. How many bearings has Receiving reserved for the job?</p>
        <div role="group" aria-label="Stock reserved for assembly">
          {[0, 24].map(amount => <button type="button" key={amount} aria-pressed={stock === amount} onClick={() => setStock(amount)}>{amount} reserved</button>)}
        </div>
        <div className="desk-consequence" aria-live="polite" aria-atomic="true">
          <strong>{stock === null ? 'Supply unconfirmed' : stock === 24 ? 'All 24 bearings covered' : '24 bearings short'}</strong>
          <p>{stock === null ? 'An order check cannot establish that parts arrived. Confirm the stock record before promising the run.'
            : stock === 24 ? 'The planner can allocate the full set. Confirm whether another purchase is needed before committing funds.'
              : 'The planner needs another source or a new assembly slot. Reconcile any open commitments before placing another order.'}</p>
        </div>
        <p>This exercise uses fictional records. No orders are sent.</p>
      </section>
      <PilotEstimate policy={policy} stock={stock}/>
    </div>
    <section className="desk-engineering" aria-labelledby="desk-evidence">
      <p className="desk-label">04 / Technical evidence</p>
      <h2 id="desk-evidence" tabIndex={-1}>Give engineering a test to repeat</h2>
      <p>Export the entry check and selected rule on the same 11 orders. These modeled decisions are separate from the recorded gateway tests below.</p>
      <div>
        <button type="button" className="button primary" onClick={() => downloadText(JSON.stringify(pair, null, 2) + '\n', 'aps-' + policy + '.json', 'application/json')}>Download modeled runs</button>
        <a href="https://github.com/SafetyMP/Agentic-Process-Safety/blob/main/docs/DISPATCH_BOUNDARY_EVALUATION.md#compare-two-runs">Replay the pair locally</a>
      </div>
      <OrderTiming id="desk-clock"/>
      <button type="button" className="text-button" onClick={() => {
        document.documentElement.scrollIntoView({ block: 'start' });
        document.getElementById('main-content')?.focus({ preventScroll: true });
      }}>Back to release rules</button>
    </section>
  </article>;
}
