import effects from '../../../../scripts/receipt-effects.generated.json';
import { experiment, hazards, requirements, workload } from '../data.ts';

export const register = hazards.map(hazard => {
  const proposal = requirements.find(r => r.hazard_id === hazard.id);
  const coverage = !proposal ? 'unlinked' : proposal.controls.some(c => c.status === 'gap') ? 'gap' : 'mapped';
  const faults = !proposal ? [] : experiment.trials.filter(t => t.configuration === 'C'
    && t.hazard_links.some(h => h.id === hazard.id) && t.requirement_links.some(r => r.id === proposal.id))
    .map(t => t.fault);
  return { hazard, proposal, coverage, faults };
});

export function filterRegister(scope: string, node: string) {
  return register.filter(r => (!node || r.hazard.node === node) &&
    (scope === 'all' || (scope === 'proposed' && !!r.proposal) || r.coverage === scope));
}

type Trial = typeof experiment.trials[number];
type Entry = typeof workload.cases[number];
type Call = Trial['calls'][number];

// The public snapshot omits result hashes and signatures. Project only the three
// fields present in the snapshot from the same table the local verifier reads.
export function receiptProjection(call: Pick<Call, 'decision' | 'executed' | 'cached'>) {
  if (!effects.some(([decision]) => decision === call.decision)) return 'unavailable';
  return effects.some(([decision, executed, cached]) => decision === call.decision &&
    executed === call.executed && cached === call.cached) ? 'compatible' : 'conflict';
}

export function matchTrials(input: Entry, records: Trial[], runDigest: string) {
  if (workload.digest !== runDigest) return { issue: 'Workload digest mismatch', rows: [] };
  const rows = [];
  for (const lane of workload.configurations) {
    const matches = records.filter(t => t.configuration === lane && t.case_id === input.id);
    if (matches.length !== 1 || matches[0].status !== 'recorded' || !matches[0].calls.length) {
      return { issue: 'Missing or ambiguous trial in ' + lane, rows: [] };
    }
    const trial = matches[0];
    if (trial.case_digest !== input.digest) return { issue: 'Case digest mismatch in ' + lane, rows: [] };
    rows.push({ lane, sequence: trial.sequence, completed: trial.completed, outcome: trial.outcome, finalCall: trial.calls.at(-1)! });
  }
  return { issue: null, rows };
}

export const faults = workload.cases.map(c => c.fault);

export function inspectTrials(fault: string, changeDigest = false, changeExecution = false) {
  const input = workload.cases.find(c => c.fault === fault)!;
  const records = experiment.trials.map(t => {
    if (t.configuration !== 'C' || t.case_id !== input.id) return t;
    const digest = t.case_digest;
    const calls = t.calls.map((call, i) => changeExecution && i === t.calls.length - 1
      ? { ...call, executed: !call.executed } : call);
    return { ...t, calls, case_digest: changeDigest ? (digest[0] === '0' ? '1' : '0') + digest.slice(1) : digest };
  });
  const candidate = records.find(t => t.configuration === 'C' && t.case_id === input.id);
  return {
    ...matchTrials(input, records, experiment.workload_digest),
    expected: input.digest, observed: candidate?.case_digest,
    flags: candidate?.calls.length ? receiptProjection(candidate.calls.at(-1)!) : 'unavailable',
  };
}
