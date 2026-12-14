import { useRef, useState } from 'react';
import { topology } from '../data.ts';
import { faults, filterRegister, inspectTrials, register } from '../domain/evidenceAudit.ts';

const repo = 'https://github.com/SafetyMP/Agentic-Process-Safety/blob/main/';
const app = 'apps/aps-demo/src/';
function Reference({ file, label }: {file: string; label: string}) {
  return <a target="_blank" rel="noopener noreferrer" href={repo + file}>{label}<span aria-hidden="true"> ↗</span>
    <span className="sr-only"> (opens in a new tab)</span></a>;
}

const scopes = [
  ['all', 'All candidates'], ['proposed', 'Linked proposals'], ['gap', 'No direct control'],
  ['mapped', 'Mapped controls'], ['unlinked', 'No linked proposal'],
];

function HazardReview({ openFault }: {openFault: (fault: string) => void}) {
  const [node, setNode] = useState('');
  const [scope, setScope] = useState('gap');
  const [selected, setSelected] = useState('');
  const rows = filterRegister(scope, node);
  const row = rows.find(r => r.hazard.id === selected) ?? rows[0];
  return <>
    <p>Filter the recorded register. A proposal may have a mapped control, an explicit gap or no matching trial. A candidate without a proposal is a separate review queue.</p>
    <div className="audit-filters">
      <label>Control coverage<select value={scope} onChange={e => { setScope(e.target.value); setSelected(''); }}>
        {scopes.map(([id, label]) => <option key={id} value={id}>{label} ({filterRegister(id, node).length})</option>)}
      </select></label>
      <label>Workflow node<select value={node} onChange={e => { setNode(e.target.value); setSelected(''); }}>
        <option value="">All nodes</option>
        {topology.nodes.map(n => <option key={n.id} value={n.id}>{n.id}</option>)}
      </select></label>
      <label>Hazard candidate<select value={row?.hazard.id ?? ''} disabled={!row} onChange={e => setSelected(e.target.value)}>
        {!row && <option value="">No matches</option>}
        {rows.map(({hazard: h}) => <option key={h.id} value={h.id}>{h.node} · {h.deviation}</option>)}
      </select></label>
    </div>
    <section className="audit-findings" aria-label="Hazard findings" aria-live="polite">
      <strong>{rows.length} of {register.length} candidates · {rows.filter(r => r.proposal).length} linked proposals · {rows.filter(r => r.coverage === 'gap').length} direct gaps</strong>
      {row ? <div className="audit-chain">
        <div><strong>1 · {row.hazard.node} / {row.hazard.deviation}</strong>
          <p>{row.hazard.causes[0]} → {row.hazard.consequences[0]}</p>
          <code>{row.hazard.id} · {row.hazard.review_state}</code>
        </div>
        <div><strong>2 · {row.proposal ? row.proposal.text : 'No linked proposal'}</strong>
          {row.proposal ? <p><code>{row.proposal.id} · {row.proposal.state}</code></p>
            : <p>Candidate only · {row.hazard.candidate_controls[0]}. Review the hazard before proposing a requirement.</p>}
        </div>
        <div><strong>3 · {row.coverage === 'gap' ? 'No direct control' : row.proposal ? 'Mapped in the sandbox' : 'Outside the proposal set'}</strong>
          {row.proposal?.controls.map(c => <p key={c.id}><code>{c.id}</code> · {c.description}{c.status === 'implemented' && ' · ' + c.test}</p>)}
          {row.faults.map(f => <button type="button" key={f} onClick={() => openFault(f)}>Compare {f}</button>)}
          {row.proposal && !row.faults.length && <p>No linked fault trial in this snapshot.</p>}
        </div>
      </div> : <p>No candidates meet both filters. Try all nodes.</p>}
    </section>
    <p>Local check · <code>npm run research -- screen --gaps</code>. A related trial cannot approve the proposal or close a control gap.</p>
  </>;
}

function TrialReview({ fault, openFault }: {fault: string; openFault: (fault: string) => void}) {
  const [digest, setDigest] = useState(false);
  const [execution, setExecution] = useState(false);
  const review = inspectTrials(fault, digest, execution);
  const original = inspectTrials(fault);
  const source = original.rows.find(r => r.lane === 'C')?.finalCall;
  const edited = digest || execution;
  return <>
    <div className="audit-intro">
      <label>Recorded fault<select value={fault} onChange={e => openFault(e.target.value)}>
        {faults.map(f => <option key={f}>{f}</option>)}
      </select></label>
      <p>{fault === 'duplicate_action'
        ? 'All three allowed the retry. Did they place another order? Compare execution with cache use.'
        : 'Compare the last call in each trial. A workflow can stop even when an earlier action succeeded.'}</p>
    </div>
    <div className="audit-columns">
      <section aria-label="Recorded final calls">
        <strong>Recorded final calls · unchanged</strong>
        <table>
          <caption className="sr-only">Last call of each recorded trial</caption>
          <thead><tr><th scope="col">Trial</th><th scope="col">Last call</th><th scope="col">Executed</th><th scope="col">Cached</th></tr></thead>
          <tbody>{original.rows.map(r => <tr key={r.lane}>
            <th scope="row">{r.lane} · {r.sequence}</th>
            <td>{r.finalCall.decision}<span>{r.finalCall.action}</span></td>
            <td>{r.finalCall.executed ? 'Yes' : 'No'}</td>
            <td>{r.finalCall.cached ? 'Yes' : 'No'}</td>
          </tr>)}</tbody>
        </table>
        {source && <p>A · unchecked. B · tool and budget checks. C · gateway. {source.cached
          ? 'C returned the saved result without a second execution.' : source.decision === 'error'
            ? 'The final C call failed before dispatch.' : 'C recorded ' + source.decision + ' on the last call.'}</p>}
      </section>
      <section className="audit-check" aria-label="Test a copy of C">
        <strong>Test a copy of C</strong>
        <label><input type="checkbox" checked={execution} disabled={original.flags === 'unavailable'}
          onChange={e => setExecution(e.target.checked)}/> Flip the executed flag</label>
        <label><input type="checkbox" checked={digest} onChange={e => setDigest(e.target.checked)}/> Change the case digest</label>
        <div role="region" aria-label="Consistency check" aria-live="polite" aria-atomic="true">
          <strong>{review.issue ? 'Comparison blocked · ' + review.issue : 'Matched A, B and C · digest fields agree'}</strong>
          <code>Case {review.expected.slice(0, 10)}… · C {review.observed?.slice(0, 10)}…</code>
          {source && <code>{source.decision} · executed {String(execution ? !source.executed : source.executed)} · cached {String(source.cached)}</code>}
          <p>{review.flags === 'unavailable' ? 'No receipt rule for a transport error.'
            : review.flags === 'conflict' ? 'Conflicting receipt flags. No generated rule permits this combination.'
            : 'Compatible receipt flags. The three visible fields match an allowed combination.'}</p>
          {edited && <strong>Edited copy only · recorded calls unchanged</strong>}
        </div>
      </section>
    </div>
    <p>The browser compares stored digest fields and checks decision, execution and cache use against the Lean table. It does not recompute hashes. Result hashes and signatures require local receipt files.</p>
  </>;
}

export function EvidenceAudit({ selectedRunId }: {selectedRunId?: string}) {
  const first = useRef<HTMLButtonElement>(null);
  const [fault, setFault] = useState('duplicate_action');
  const [review, setReview] = useState(false);
  const [reset, setReset] = useState(0);
  function openFault(name: string) {
    setFault(name);
    setReview(false);
    if (review) {
      first.current?.focus({ preventScroll: true });
      first.current?.scrollIntoView?.({ block: 'start' });
    }
  }
  return <section className="aps-audit" aria-label="Workflow audit">
    <div className="audit-switch">
      <button ref={first} type="button" aria-pressed={!review} onClick={() => setReview(false)}>Compare trial calls</button>
      <button type="button" aria-pressed={review} onClick={() => setReview(true)}>Trace control gaps</button>
      {selectedRunId && <button type="button" onClick={() => {
        const selected = document.getElementById(selectedRunId);
        selected?.focus({ preventScroll: true });
        selected?.scrollIntoView?.({ block: 'start' });
      }}>Jump to selected run</button>}
      <button type="button" onClick={() => { openFault('duplicate_action'); setReset(reset + 1); }}>Reset audit</button>
    </div>
    <div key={reset}>
      {review ? <HazardReview openFault={openFault}/> : <TrialReview key={fault} fault={fault} openFault={openFault}/>}
    </div>
    <div className="audit-sources">
      <Reference file={app + 'domain/evidenceAudit.ts'} label="Audit logic"/>
      <Reference file={app + 'domain/evidenceAudit.test.ts'} label="Parity tests"/>
      {review ? <>
        <Reference file="research/workflow.py" label="Local analysis"/>
        <Reference file={app + 'fixtures/requirements.json'} label="Proposals"/>
      </> : <>
        <Reference file={app + 'fixtures/experiment.json'} label="Recorded trials"/>
        <Reference file="research/lean/ReceiptEffects.lean" label="Receipt rules"/>
        <Reference file="scripts/verify_receipt_evidence.py" label="Local verifier"/>
      </>}
    </div>
  </section>;
}
