import { EvidenceAudit } from '../components/EvidenceAudit.tsx';
import { ResearchExplorer } from '../components/ResearchExplorer.tsx';
import { useState } from 'react';
import { controls, runDesk, type Control } from '../domain/orderDesk.ts';
import { DispatchWorkbench } from '../components/DispatchWorkbench.tsx';
import { OrderTiming } from '../components/OrderTiming.tsx';
import { annualCost, breakEvenMinutes, siteCosts, valueScenarios } from '../domain/orderInvestment.ts';
import { BuyerHandoff } from '../components/BuyerHandoff.tsx';
import { evaluateDispatch } from '../domain/dispatchBoundary.ts';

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
        <div className="value-bars" aria-hidden="true">
          <span>Time freed</span><span><i style={{ width: gross / valueScenarios[2].gross * 100 + '%' }}/></span><b>{dollars(gross)}</b>
          <span>Year one cost</span><span><i style={{ width: annualCost / valueScenarios[2].gross * 100 + '%' }}/></span><b>{dollars(annualCost)}</b>
        </div>
        <p>{minutes} minutes saved per order free up {dollars(gross)} of staff time against {dollars(annualCost)} in cost. The threshold is {breakEvenMinutes} minutes per order.</p>
      </div>
      <p>Count the time only if buyers can use it. A cash saving requires a drop in spending.</p>
    </section>
    <section className="desk-plan" aria-labelledby="desk-plan">
      <p className="desk-label">03 / Sponsor decision</p>
      <h2 id="desk-plan" tabIndex={-1}>Should the plant delegate purchasing to AI?</h2>
      <p>First price a rule in your existing purchasing system (ERP). If it catches the same changes at lower cost, what would AI add? In shadow mode, AI recommends an action while a buyer decides.</p>
      <div role="group" aria-label="Sponsor decision">
        {plans.map(([id, name]) => <button type="button" key={id} aria-pressed={plan === id} onClick={() => choose(id)}>{name}</button>)}
      </div>
      {plan && <div className="desk-consequence" aria-live="polite" aria-atomic="true">
        {plan === 'buyer' && <p><strong>Measure the current process.</strong> If buyers already catch changes in time, the cost of another check may outweigh the work it saves. Time each exception.</p>}
        {plan === 'erp' && <p><strong>Price the rule separately.</strong> Have the ERP system match the quote and approval at release. Route holds to a buyer. Choose this rule if it protects price and delivery at lower cost.</p>}
        {plan === 'pilot' && <p><strong>{net > 0 ? 'Test the assumed surplus.' : 'The assumed savings do not exceed costs.'}</strong> Buyers alone release orders. Compare AI recommendations with the ERP rule on the same requests. Measure the extra review time before counting savings.</p>}
        <p>{policy === 'entry' ? 'Entry checks miss three invalid orders. Stop any trial recommendation that accepts revised terms or expired approval.'
          : policy === 'stop' ? 'A blanket hold delays both valid orders. Test a narrower check before delegating.'
            : 'Rechecking matches all 11 examples. Test real exceptions before relying on this result.'} {stock === 24 ? 'Planning still needs to verify allocation on Thursday.' : stock === 0 ? 'Planning must resolve the supply gap before promising Thursday’s run.' : 'Planning must confirm stock before promising Thursday’s run.'}</p>
        <p>For four weeks, have the purchasing lead count supplier commitments on unapproved terms and valid orders held past the need date. Compare both counts against all eligible requests in today’s process. Have Planning verify which delays actually left assembly short.</p>
      </div>}
      <p className="case-source"><a href="https://github.com/SafetyMP/SafetyMP/blob/main/docs/lessons/aps.md" target="_blank" rel="noopener noreferrer">SafetyMP · The second between permission and purchase<span aria-hidden="true"> ↗</span><span className="sr-only"> (opens in a new tab)</span></a></p>
    </section>
  </>;
}

export function OrderDesk({ openStudy, decision, onDecision, technical }: {
  technical: boolean; openStudy: boolean; decision: string | null; onDecision: (summary: string | null) => void;
}) {
  return <article className="order-desk" data-case-opening="aps" aria-labelledby="desk-title">
    <header>
      <div>
        <p className="desk-label">North assembly / Purchasing simulation</p>
        <h1 id="desk-title">Which orders can the agent send?</h1>
        <p>Your plant needs <strong>24 bearings by Thursday.</strong> Today a buyer calls Finance when the price changes. Would you let AI place the order? Acting too fast could lock in the wrong price. Waiting could idle the line.</p>
      </div>
      <Bearing/>
    </header>
    <BuyerHandoff onDecision={onDecision}/>
    {openStudy && <RuleStudy decision={decision} technical={technical}/>}
  </article>;
}

function RuleStudy({ decision, technical }: { decision: string | null; technical: boolean }) {
  const [policy, select] = useState<Control>('entry');
  const [stock, setStock] = useState<number | null>(null);
  const [index, inspect] = useState(4);
  const { rows, candidate, matches } = runDesk(policy);
  const { input, expected, before, after, label } = rows[index];
  const rule = controls.find(item => item[0] === policy)![1];
  const reserved = stock === null ? 'Stock unconfirmed' : stock + ' reserved';
  const checked = evaluateDispatch(input, 'dispatch-recheck');
  const outcome = after === expected ? 'Rule matched' : 'Buyer intervention needed';
  function chooseOrder(i: number) {
    if (i !== index) setStock(null);
    inspect(i);
  }
  return <>
    <div className="desk-bridge">
      <p className="desk-label">From one purchase to a site policy</p>
      <h2>Does the original approval still cover the order when the agent acts?</h2>
      <p>One good call cannot justify delegation. Test the same 11 fictional orders under three rules. Look for invalid commitments, unnecessary waits and missed follow-ups. These fixed cases are separate from the buyer’s file above.</p>
    </div>
    <div className="desk-test">
      <section aria-labelledby="desk-controls">
        <h2 id="desk-controls" tabIndex={-1}>Choose a release rule</h2>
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
            return <button type="button" key={row.id} aria-pressed={i === index} onClick={() => chooseOrder(i)}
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
        <h2 id="desk-detail" tabIndex={-1}>{label}</h2>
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
        <div className="desk-jumps">
          <a href="#/study?section=desk-order">Check parts for Thursday</a>
          <a href="#/study?section=desk-pilot">Estimate pilot value</a>
          <a href="#/study?section=desk-plan">Decide what to fund</a>
        </div>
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
          <div className="stock-strip" aria-hidden="true" data-stock={stock ?? 'unknown'}>
            {Array.from({ length: 24 }, (_, i) => <i key={i}/>)}
          </div>
          <p>{stock === null ? 'An order check cannot establish that parts arrived. Confirm the stock record before promising the run.'
            : stock === 24 ? 'The planner can allocate the full set. Confirm whether another purchase is needed before committing funds.'
              : 'The planner needs another source or a new assembly slot. Reconcile any open commitments before placing another order.'}</p>
        </div>
        <div className="desk-note" role="region" aria-label="Selected order handoff">
          <strong>Buyer note · Order {number(index)} · {reserved}</strong>
          <p>{rule} → {actions[after!]}. {outcome}. {advice[expected]}</p>
          <a href="#/study?section=desk-evidence">Inspect this order with engineering</a>
        </div>
      </section>
      <PilotEstimate policy={policy} stock={stock}/>
    </div>
    <section className="desk-engineering" hidden={!technical} aria-labelledby="desk-evidence">
      <p className="desk-label">04 / Technical evidence</p>
      <h2 id="desk-evidence" tabIndex={-1}>Technical workspace · Inspect the selected run</h2>
      <EvidenceAudit selectedRunId="desk-technical-run"/>
      <ResearchExplorer/>
      <div className="trace-inspection" role="region" aria-label="Selected run" aria-live="polite">
        <h3 id="desk-technical-run" tabIndex={-1}>Order {number(index)} · {rule} · {reserved}</h3>
        <p>{label}. {outcome}. Model only. No order was sent.</p>
        <dl>
          <div><dt>At entry · {input.admittedAt}s</dt><dd>{input.admissionSubject}</dd><dd>{actions[before!]}</dd></div>
          <div><dt>At dispatch · {input.dispatchAt === null ? 'No timestamp' : input.dispatchAt + 's'}</dt><dd>{input.dispatchSubject}</dd><dd>{actions[after!]}</dd></div>
          <div><dt>Expected action</dt><dd>{actions[expected]}</dd><dd>{advice[expected]}</dd></div>
        </dl>
        <p>Finance approved {input.approvedSubject} at {input.approvedAt}s. Expires at {input.expiresAt}s. Earlier order {input.priorEffect === 'recorded' ? 'already recorded' : input.priorEffect === 'unknown' ? 'unconfirmed' : 'ruled out'}.</p>
        <p>Dispatch recheck · {actions[checked.status]} · <code>{checked.reason}</code></p>
        <p>{decision ? 'Separate buyer file · ' + decision : 'No initial buyer decision recorded on this direct link.'}</p>
      </div>
      <DispatchWorkbench key={index} input={input}/>
    </section>
    <section className="desk-comparisons" aria-labelledby="desk-comparisons">
      <h2 id="desk-comparisons">Compare the original 11 decisions</h2>
      <p>Choose an order to review it. Changing orders clears the reserved stock estimate{technical ? ' and technical inputs' : ''}.</p>
      <div className="run-inspector" role="group" aria-label="Compare all 11 decisions">
        {rows.map((row, i) => <button key={row.id} type="button" aria-pressed={i === index} onClick={() => {
          chooseOrder(i);
          const heading = document.getElementById(technical ? 'desk-evidence' : 'desk-detail');
          heading?.focus({ preventScroll: true });
          heading?.scrollIntoView?.({ block: 'start' });
        }}>
          <strong>{number(i)} · {row.after === row.expected ? 'Match' : 'Mismatch'}</strong><span>{row.label}</span>
          <span>Rule · {actions[row.after!]}</span><span>Expected · {actions[row.expected]}</span>
        </button>)}
      </div>
    </section>
    <div className="desk-timing">
      <OrderTiming id="desk-clock" engineering={technical}/>
      <a href="#/study?section=desk-controls">Back to release rules</a>
    </div>
  </>;
}
