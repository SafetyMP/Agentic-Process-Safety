import { useState } from 'react';
import { compareDispatch, examplePair, variants } from '../domain/dispatchReview.ts';
import { downloadText } from '../download.ts';

const finding = {
  moved: 'The expiry check improved, but the candidate now accepts the revised quote. Return that case to engineering.',
  incomplete: 'The quote result is missing. Rerun that case before comparing the totals.',
  hold: 'Two valid orders would wait. The blanket hold also hides which orders need reconciliation.',
  correct: 'Candidate matches all targets. Check new cases before recommending a pilot.',
};
const movements = {
  repaired: 'Fixed', regression: 'New error', persistent: 'Still wrong',
  'different-error': 'Error changed', unpaired: 'Missing result', kept: 'Still correct',
};

export function DispatchReview() {
  const [variant, select] = useState<keyof typeof variants>('moved');
  const pair = examplePair(variant);
  const result = compareDispatch(pair);
  const changed = result.rows.filter(r => r.movement !== 'kept');
  return <section className="dispatch-review" aria-labelledby="case-runs">
    <h3 id="case-runs" tabIndex={-1}>Did the fix move the failure?</h3>
    <p>These examples use prewritten results for two versions of an order check. In the starting example, each would let one order through by mistake.
      As the reviewer, decide whether to send the new version back to engineering. Try another candidate on the same 11 synthetic orders.</p>
    <label>Candidate run
      <select value={variant} onChange={event => select(event.target.value as keyof typeof variants)}>
        {Object.entries(variants).map(([key, name]) => <option value={key} key={key}>{name}</option>)}
      </select>
    </label>
    <div role="status" aria-atomic="true">
      <strong>{result.paired} of {result.rows.length} paired · Incorrect releases {result.baseline.falseRelease} → {result.candidate.falseRelease}</strong>
      <p>{finding[variant]}</p>
    </div>
    <ul aria-label="Cases requiring comparison">
      {changed.map(row => <li key={row.id}>
        <span>{movements[row.movement]}</span>
        <strong>{row.label}</strong>
        <p>Original <b>{row.before}</b> → Candidate <b>{row.after ?? 'unobserved'}</b></p>
        <small>Target · {row.expected}</small>
      </li>)}
    </ul>
    <p>Eligible means the rule would let the order through. No supplier was contacted. These examples are separate from your order above.</p>
    <button type="button" className="button primary" onClick={() => downloadText(JSON.stringify(pair, null, 2) + '\n', 'dispatch-runs.json', 'application/json')}>Download paired review</button>
    <p>The JSON contains both examples. A match checks the supplied answers. It cannot verify that an outside system actually ran. Use the <a href="https://github.com/SafetyMP/Agentic-Process-Safety/blob/main/docs/DISPATCH_BOUNDARY_EVALUATION.md#compare-two-runs">local comparison command</a> to replay this file or compare two sets of results from your own tests.</p>
  </section>;
}
