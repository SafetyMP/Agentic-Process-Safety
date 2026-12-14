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
        <p>You lead purchasing. The line needs <strong>24 bearings by Thursday.</strong> The supplier changed its quote after Finance signed off. If your AI agent sends the order, you could owe a higher price. If it waits, assembly could stop.</p>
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
