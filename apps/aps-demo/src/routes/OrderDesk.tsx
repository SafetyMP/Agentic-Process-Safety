import { useState } from 'react';
import { controls, runDesk, type Control } from '../domain/orderDesk.ts';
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
  entry: 'The agent could commit to a different quote or act too late. Try checking the order again before sending.',
  dispatch: 'This check stops three invalid orders and keeps both valid orders moving. Buyers can test it before delegating purchases.',
  stop: 'Both valid orders now wait. A blanket hold also misses three investigations and one earlier order.',
};
const number = (index: number) => String(index + 1).padStart(2, '0');

function Bearing() {
  return <svg viewBox="0 0 240 176" aria-hidden="true" className="bearing-print" fill="none" stroke="currentColor">
    <g transform="translate(105 88)">
      {[74, 69, 63, 38, 33, 28].map(r => <circle key={r} r={r} strokeWidth={r === 74 || r === 28 ? 2 : 1}/>)}
      <circle r="50.5" strokeDasharray="2 4"/>
      {Array.from({ length: 12 }, (_, i) => <g key={i} transform={'rotate(' + i * 30 + ') translate(0 -50.5)'}>
        <circle r="12.5" strokeWidth="1.5" fill="var(--bg)"/><path d="M-8 2 A8 8 0 0 1 2 -8" />
      </g>)}
      <path d="M-95 0H95 M0 -87V87" strokeDasharray="12 3 2 3"/>
      <path d="M36 -36L81 -72H127 M50 50L76 76H127" />
      <circle cx="36" cy="-36" r="3" fill="currentColor"/><circle cx="50" cy="50" r="3" fill="currentColor"/>
    </g>
    <text x="190" y="11" stroke="none" fill="currentColor" fontFamily="monospace" fontSize="12">24 PCS</text>
  </svg>;
}

export function OrderDesk() {
  const [policy, select] = useState<Control>('entry');
  const [index, inspect] = useState(4);
  const { rows, pair, candidate, matches } = runDesk(policy);
  const { input, expected, before, after, label } = rows[index];
  return <article className="order-desk" data-case-opening="aps" aria-labelledby="desk-title">
    <header>
      <div>
        <p className="desk-label">North assembly / Purchasing simulation</p>
        <h1 id="desk-title">Which orders can the agent send?</h1>
        <p>You lead purchasing. The line needs 24 bearings by Thursday. An AI agent could save time, but the supplier revised its quote after Finance signed off. Which rule protects the budget without delaying assembly?</p>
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
            return <button type="button" key={row.id} aria-pressed={i === index} onClick={() => inspect(i)}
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
      <div><h2>Would this rule work at your plant?</h2>
        <p>These deliberately difficult examples model eligibility only. No orders are sent. Use site records to measure buyer effort, missed deliveries and how often these exceptions occur.</p>
        <a href="#/study?section=case-opening">Follow the bearings order</a>
        <a href="#/study?section=case-decision">Estimate the break-even point</a>
      </div>
      <div><h2>Give engineering a test to repeat</h2>
        <p>Export the entry check and your selected rule on these same inputs. <a href="#/study?section=case-timing">See a separate recorded gateway test</a> or <a href="https://github.com/SafetyMP/Agentic-Process-Safety/blob/main/docs/DISPATCH_BOUNDARY_EVALUATION.md#compare-two-runs">replay the pair locally</a>.</p>
        <button type="button" className="button primary" onClick={() => downloadText(JSON.stringify(pair, null, 2) + '\n', 'aps-' + policy + '.json', 'application/json')}>Download modeled runs</button>
      </div>
    </div>
  </article>;
}
