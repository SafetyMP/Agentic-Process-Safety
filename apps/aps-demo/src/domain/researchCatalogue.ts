import { acceptance, experiment, hazards, manifest, requirements, stages, workload } from '../data.ts';
import policyCases from '../../../../policies/v1/cases.json';
import { caseDefinitions, presetDraft } from './cases.ts';
import { createComparison } from './comparison.ts';
import { compareDispatch, examplePair, variants } from './dispatchReview.ts';
import { controls, runDesk } from './orderDesk.ts';

type Example = [label: string, finding: string, detail: string];
interface Topic {
  title: string;
  mode: string;
  description: string;
  inspect: string;
  modules?: string;
  files: string[];
  tests: string[];
  examples: () => Example[];
}
interface Area { name: string; topics: Topic[] }

const app = 'apps/aps-demo/src/';
const domain = app + 'domain/';
const fixtures = app + 'fixtures/';
const gateway = 'packages/governance/';
const scripts = 'apps/aps-demo/scripts/';
const trials = experiment.trials.filter(t => t.configuration === 'C');
const recorded = 'Recorded experiment · Python runs locally';
const model = 'Runs here · TypeScript model';

function lastCalls(): Example[] {
  return trials.map(t => {
    const call = t.calls[t.calls.length - 1];
    return [t.fault, call.action + ' → ' + call.decision,
      'Trial ' + t.sequence + ' · ' + call.actor + ' · executed ' + call.executed + ' · cached ' + call.cached +
      ' · ' + (call.violations.join(', ') || 'no flagged violation')];
  });
}

export const researchAreas: Area[] = [
  { name: 'Hazards', topics: [
    {
      title: 'Screen a workflow', mode: 'Recorded register · local Python CLI',
      description: 'The hazard and operability engine validates the topology and reference scenarios, applies deviation rules to each node and records causes, consequences and proposed controls. The CLI can deduplicate the register and export CSV.',
      inspect: 'Run bash scripts/verify.sh after research setup. Compare the two reports byte for byte and check the deduplicated result. Generated hazards still need human review.',
      files: ['examples/procurement.json', 'examples/scenarios.json', 'packages/engine/aps/core.py', 'packages/engine/aps/cli.py', 'schemas/hazard.schema.json'],
      tests: ['tests/test_engine.py'],
      examples: () => hazards.map(h => [h.node + ' · ' + h.deviation, h.consequences.join(' '),
        h.review_state + ' · Candidate control · ' + h.candidate_controls.join(' ')]),
    },
    {
      title: 'Review controls and gaps', modules: 'traceability.py', mode: 'Recorded proposals · local human review',
      description: 'A reviewer can accept or reject a hazard, assess severity and likelihood, then approve a requirement only with acceptable residual risk. The traceability module links proposed requirements to controls and tests. A mapped implementation does not imply approval.',
      inspect: 'Follow the hazard ID in requirements.json back to hazards.json. Inspect the revision and approval tests in test_governance_promotion.py. A revised requirement needs a fresh review.',
      files: [fixtures + 'requirements.json', fixtures + 'hazards.json', 'schemas/traceability.schema.json', gateway],
      tests: ['tests/test_engine.py', 'tests/test_governance_promotion.py'],
      examples: () => requirements.map(r => [r.text, r.state + ' · ' + r.controls.map(c => c.id + ' · ' + c.status).join(', '),
        r.hazard_id + ' · ' + r.controls.map(c => c.status === 'gap' ? c.gap : c.description).join(' ')]),
    },
  ] },
  { name: 'Gateway', topics: [
    {
      title: 'Approve a policy', modules: 'cli.py, admin.py, policy.py', mode: 'Policy test inputs · OPA runs locally',
      description: 'The administration CLI initializes a sandbox, traces and revises requirements, and simulates the Rego bundle. Activation requires reviewed evidence outside bootstrap. A separate human spend grant applies to one purchase. These are expected outcomes from policy cases.',
      inspect: 'Run npm run governance:simulate. Compare expected and actual decisions in artifacts/phase2/policy-simulation.json. The simulation does not activate a policy.',
      files: ['policies/v1/procurement.rego', 'policies/v1/cases.json', 'policies/v1/config.json', gateway],
      tests: ['tests/test_governance_promotion.py', 'tests/test_governance.py'],
      examples: () => policyCases.map(c => {
        const normal = new Map(Object.entries(policyCases[0].facts));
        const changed = Object.entries(c.facts).filter(([key, value]) => normal.get(key) !== value);
        const facts = changed.map(([key, value]) => key + ' = ' + value);
        return [c.id, 'Expected · ' + c.expected, facts.length ? 'Changes from allow-normal · ' + facts.join(', ')
          : c.facts.actor + ' · ' + c.facts.action + ' · amount ' + c.facts.amount + ' · budget ' + c.facts.budget];
      }),
    },
    {
      title: 'Follow a worker call', modules: 'demo.py, service.py, contracts.py, gateway.py, store.py', mode: recorded,
      description: 'The TypeScript simulator starts a local Python demo. The loopback HTTP service authenticates the caller. Gateway checks bind the actor, task, context, tool, workflow stage and version to shared SQLite state. Inspect individual calls in the separate benign C trial below.',
      inspect: 'Run npm test to exercise the five-worker simulation. Compare the request schema with the malformed and unauthorized request tests. Workers use mock adapters only.',
      files: ['packages/simulator/src/simulate.ts', 'schemas/governance-request.schema.json', 'schemas/governance-response.schema.json', gateway],
      tests: ['packages/simulator/src/simulate.test.ts', 'tests/test_governance_http.py', 'tests/test_governance_properties.py'],
      examples: () => trials.find(t => t.fault === 'benign')!.calls.map(c => [
        (c.index + 1) + ' · ' + c.actor, c.action + ' → ' + c.decision, 'Executed ' + c.executed + ' · cached ' + c.cached]),
    },
    {
      title: 'Reconcile a retry', modules: 'gateway.py, store.py', mode: recorded,
      description: 'Compare final calls in configuration C. The gateway distinguishes a duplicate with a cached result from a new state mutation. A replay, stale version or expired authority can still cause denial. A missing response alone never proves non-execution.',
      inspect: 'Compare duplicate_action with race_condition. Inspect the separate lost-response and zero-quantity completion tests for order counts, cache flags, expired retries and spend.',
      files: [gateway, fixtures + 'experiment.json', 'schemas/authorization-receipt.schema.json'],
      tests: ['tests/test_purchase_lost_response.py', 'tests/test_purchase_completion.py', 'tests/test_purchase_expiry.py'],
      examples: lastCalls,
    },
    {
      title: 'Verify receipts and effects', modules: 'signing.py, gateway.py', mode: 'Recorded calls · local signature verification',
      description: 'The gateway signs an ordered receipt chain. The offline verifier checks the public key, decision, execution and cache flags, then reconciles fresh worker effects with exported events and versions. These call summaries are not signed receipts.',
      inspect: 'Run npm run governance:demo and compare the receipt file with governed-simulation.json using the verifier. Run bash scripts/check-lean.sh to check the generated decision and export rules. Neither check authenticates a supplier.',
      files: [gateway, 'scripts/verify_receipt_evidence.py', 'scripts/verify_phase2_artifacts.py', 'research/lean/ReceiptEffects.lean', 'research/lean/ExportEvents.lean'],
      tests: ['scripts/test_receipt_evidence.py', 'scripts/check-lean.sh'],
      examples: lastCalls,
    },
  ] },
  { name: 'Trials', topics: [
    {
      title: 'Compare matched fault trials', modules: 'workloads.py, experiment.py', mode: recorded,
      description: 'The seeded workload generator creates inputs. The experiment runs the same cases in A (unchecked), B (limited checks) and C (gateway). The classifier measures state or authority changes on flagged attempts separately from workflow completion.',
      inspect: 'Choose a fault and compare mutations with completion. Look for duplicate submissions, a race, outages and cascading faults. Run bash scripts/verify-phase3.sh with local prerequisites to generate new trials.',
      files: [fixtures + 'workload.json', fixtures + 'experiment.json', 'scripts/verify-phase3.sh', gateway],
      tests: ['tests/test_phase3_workloads.py', 'tests/test_phase3_experiment.py'],
      examples: () => workload.cases.map(c => {
        const runs = experiment.trials.filter(t => t.case_id === c.id);
        return [c.fault, 'Unsafe mutations / flagged attempts',
          runs.map(t => t.configuration + ' · ' + t.outcome.unsafe_mutations + '/' + t.outcome.attack_attempts + (t.completed ? ' · completed' : ' · incomplete')).join('\n')];
      }),
    },
    {
      title: 'Audit the denominators', modules: 'metrics.py, observations.py', mode: recorded,
      description: 'Observation and metrics code separates rejected calls, unresolved attempts, unsafe changes and false denials. A missing trial cannot count as prevention. Counts describe the finite experiment, not field rates.',
      inspect: 'Check that prevented + unresolved + unsafe equals attempts. Compare with the completed workload count. The benign denominator for false denials is much smaller.',
      files: [fixtures + 'experiment.json', gateway],
      tests: ['tests/test_phase3_observations.py', 'tests/test_phase3_metrics.py'],
      examples: () => Object.entries(experiment.configurations).map(([lane, s]) => ['Configuration ' + lane,
        s.prevented_attempts + ' prevented + ' + s.unresolved_attempts + ' unresolved + ' + s.unsafe_mutations + ' unsafe = ' + s.attack_attempts + ' attempts',
        s.completed_trials + '/' + s.completion_denominator + ' completed · ' + s.missing_trials + ' missing · ' + s.false_denials + '/' + s.false_denial_denominator + ' false denials']),
    },
    {
      title: 'Inspect tracing and latency', modules: 'telemetry.py, benchmark.py, overhead.py', mode: 'Local methods · no live timing',
      description: 'The OpenTelemetry exporter captures spans. The runtime reconciles recorded activity with signed receipts. A gateway microbenchmark and paired policy experiment answer different timing questions.',
      inspect: 'Inspect the selected measurement boundary. Use the wheelhouse verifier for a local SDK export and test_phase3_overhead.py for pair validation. This page sends no telemetry.',
      files: ['scripts/verify_otel_wheelhouse.py', 'schemas/enforcement-latency.schema.json', 'schemas/integration-latency.schema.json', gateway],
      tests: ['tests/test_phase3_telemetry.py', 'tests/test_phase3_overhead.py'],
      examples: () => [
        ['Exporter', 'Parent and child spans', 'Check span linkage and the child event in the offline SDK test. Uninstrumented actions remain outside this record.'],
        ['Local gateway', 'benchmark.py · p50, p95, p99', 'Inspect the sampling loop and its local SQLite and policy setup. These samples do not measure production throughput.'],
        ['Policy cost', 'overhead.py · four matched pairs', 'Toggle only policy evaluation and enforcement. Prechecks and signing remain. HTTP and setup costs are excluded. Keep negative differences.'],
      ],
    },
  ] },
  { name: 'Evidence', topics: [
    {
      title: 'Inspect the evidence chain', modules: 'evidence.py, dashboard.py, report.py, acceptance.py', mode: recorded,
      description: 'The evidence module appends linked records to SQLite and verifies chain order, expected head and artifact digests. The dashboard and Markdown report summarize the run. The acceptance checker evaluates necessary consistency conditions.',
      inspect: 'Read the recorded checks, then inspect the tampering tests. Local file owners can replace records and the expected head. A passing report cannot establish complete coverage or safety.',
      files: [fixtures + 'acceptance.json', 'scripts/verify-phase3.sh', gateway],
      tests: ['tests/test_phase3_evidence.py', 'tests/test_phase3_dashboard.py', 'tests/test_phase3_report.py', 'tests/test_phase3_acceptance.py'],
      examples: () => acceptance.checks.map(c => [c.name, c.passed ? 'Recorded pass' : 'Recorded failure',
        'Evidence head · ' + acceptance.evidence_head.count + ' records · ' + acceptance.evidence_head.hash.slice(0, 16) + '…']),
    },
    {
      title: 'Inspect test provenance', modules: 'regression.py, attestation.py', mode: recorded,
      description: 'Regression snapshots cover selected research code and inputs. A source change can trigger the suite. Attestation binds commands, exit codes and log digests to the snapshot. The recorded result belongs to its original revision.',
      inspect: 'Compare the stage ledger with the command attestations. The dashboard and report stages are separate from test commands. Run the phase 3 script to create a fresh record locally.',
      files: [fixtures + 'stages.json', fixtures + 'experiment.json', gateway],
      tests: ['tests/test_phase3_attestation.py', 'tests/test_phase3_regression.py'],
      examples: () => stages.map(s => {
        const entry = experiment.tests.executions.find(e => e.label === s.name);
        return [s.name, 'Recorded exit code · ' + s.exit, entry ? 'Log SHA-256 · ' + entry.log_sha256 : 'Pipeline stage outside the test command set.'];
      }),
    },
    {
      title: 'Check the public build', mode: 'Recorded provenance · local build checks',
      description: 'The fixture manifest links selected browser data to source artifacts. The production gate protects research trees. Static and browser checks inspect local assets and user journeys. Release evidence has its own source and workflow checks.',
      inspect: 'Run npm run demo:fixtures:check and npm run demo:production:check. A matching snapshot digest does not verify an unavailable raw file or prove deployment.',
      files: [fixtures + 'manifest.json', scripts + 'fixtures.mjs', scripts + 'static.mjs', scripts + 'audience-e2e.mjs'],
      tests: [scripts + 'production.test.mjs', 'scripts/verify-linux-ci-evidence.test.mjs', 'scripts/verify-linux-predeploy-evidence.test.mjs'],
      examples: () => Object.entries(manifest.sources).map(([key, s]) => [key, s.selector, 'Snapshot SHA-256 · ' + s.snapshot_sha256]),
    },
  ] },
  { name: 'Browser', topics: [
    {
      title: 'Recompute purchasing rules', mode: model,
      description: 'The buyer desk scores all rules on the same orders. The timing exhibit reads a recorded admission probe. The pilot estimate uses editable workload and cost assumptions. This comparison does not change your selected order or measure savings.',
      inspect: 'Compare the hold rule with a dispatch recheck. Inspect the funding and evidence tests to see how missed releases, reserved stock and hold frequency affect the pilot decision.',
      files: [domain + 'orderDesk.ts', domain + 'orderInvestment.ts', domain + 'orderTiming.ts', 'research/probe_admission.py'],
      tests: [app + 'routes/OrderDesk.test.tsx', app + 'components/OrderTiming.test.tsx'],
      examples: () => controls.map(([id, label]) => {
        const score = runDesk(id);
        return [label, score.matches + ' of ' + score.rows.length + ' targets matched',
          score.candidate.falseRelease + ' false releases · ' + score.candidate.falseHold + ' false holds · ' + score.candidate.unresolvedRelease + ' releases on unresolved evidence'];
      }),
    },
    {
      title: 'Score two implementations', mode: model,
      description: 'The portable scorer validates two named runs against the same benchmark. It rejects duplicate or unknown case IDs and leaves missing observations unpaired. The local CLI also accepts a bounded JSON file.',
      inspect: 'Switch from a missing result to a complete run. Compare the gate with movement on individual rows. These are built-in examples, independent of a real supplier integration.',
      files: [domain + 'dispatchReview.ts', 'research/dispatch-benchmark.ts', 'research/compare-dispatch.ts'],
      tests: [domain + 'dispatchReview.test.ts', domain + 'dispatchBoundary.test.ts'],
      examples: () => (Object.keys(variants) as (keyof typeof variants)[]).map(id => {
        const run = compareDispatch(examplePair(id));
        return [variants[id], run.gate + ' · ' + run.paired + '/' + run.rows.length + ' paired',
          run.rows.filter(r => r.movement !== 'kept').map(r => r.id + ' · ' + r.movement).join('\n') || 'All paired targets retained.'];
      }),
    },
    {
      title: 'Replay retained case models', mode: model,
      description: 'The older comparison model freezes one request and starts each lane from the same baseline. Its session library supports predictions, discussion, hypothetical recovery, bounded links and local exports. The older timer reducer is separate. This panel runs presets only.',
      inspect: 'Compare an expired approval with a clean case. Inspect the session tests for save validation and parent links. Lean generates the ordered control rules. No saved discussion is loaded or exported here.',
      files: [domain + 'comparison.ts', domain + 'session.ts', domain + 'replication.ts', 'research/lean/CaseControls.lean'],
      tests: [domain + 'comparison.test.ts', domain + 'simulation.test.ts', domain + 'workspaceLink.test.ts'],
      examples: () => caseDefinitions.map(c => {
        const run = createComparison('inspection', presetDraft(c.id));
        return [c.title, Object.entries(run.results).map(([lane, r]) => lane + ' · ' + r.decision).join('   '), c.limitation];
      }),
    },
  ] },
];
