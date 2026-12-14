import type { Attempt, evaluateDispatch } from '../domain/dispatchBoundary.ts';

const repo = 'https://github.com/SafetyMP/Agentic-Process-Safety';
const domain = 'apps/aps-demo/src/domain/';

function Source({ file, children }: { file?: string; children: string }) {
  return <a href={file ? repo + '/blob/main/' + file : repo} target="_blank" rel="noopener noreferrer">
    {children}<span aria-hidden="true"> ↗</span><span className="sr-only"> (opens in a new tab)</span>
  </a>;
}

type Result = ReturnType<typeof evaluateDispatch>;

export function DispatchSourceTrace({ attempt, result }: { attempt: Attempt; result: Result }) {
  return <section className="dispatch-source" aria-label="Dispatch source trace">
    <div className="dispatch-source-title">
      <h3>Trace the dispatch recheck</h3>
      <Source>APS repository</Source>
    </div>
    <div className="dispatch-source-grid">
      <div>
        <strong>Browser · TypeScript</strong>
        <p><code>evaluateDispatch</code> checks the prior effect first. After admission passes, <code>dispatch-recheck</code> validates time and quote, then requires <code>dispatchAt &lt; expiresAt</code>.</p>
        <p className="dispatch-source-call" aria-live="polite" aria-atomic="true">
          <code>priorEffect = {attempt.priorEffect}<br/>
            dispatchSubject = {attempt.dispatchSubject ?? 'null'}<br/>
            dispatchAt = {attempt.dispatchAt ?? 'null'} · expiresAt = {attempt.expiresAt}<br/>
            {result.status} → {result.reason}</code>
        </p>
        <Source file={domain + 'dispatchBoundary.ts'}>dispatchBoundary.ts</Source>
        <Source file={domain + 'dispatchBoundary.test.ts'}>dispatchBoundary.test.ts</Source>
      </div>
      <div>
        <strong>Research gateway · Python + Rego</strong>
        <p>For a new <code>purchase_mock</code> call, <code>Gateway._call</code> checks expiry at admission. The policy denies a false <code>approval_ok</code> with <code>approval_invalid</code>.</p>
        <p>The browser never calls the gateway. In the Python probe, DelayedPolicy advances the mock clock after evaluation. Only the browser model rechecks at dispatch.</p>
        <Source file="research/probe_admission.py">probe_admission.py</Source>
        <Source file="policies/v1/procurement.rego">procurement.rego</Source>
        <Source file="tests/test_purchase_expiry.py">test_purchase_expiry.py</Source>
      </div>
    </div>
  </section>;
}
