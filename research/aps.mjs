import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { delimiter, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const python = process.env.APS_PYTHON || resolve(root, '.venv/bin/python');
const fixtures = name => JSON.parse(readFileSync(resolve(root, 'apps/aps-demo/src/fixtures', name + '.json'), 'utf8'));

const help = `APS · local workflow research
npm run research -- COMMAND [arguments]
Use npm run --silent research -- COMMAND for machine-readable output.

Working tools · Node 22.18+
  dispatch [--observed FILE]    Score the synthetic dispatch benchmark
  compare --example             Print two sample implementation runs
  compare FILE [--gate]         Score a pair, optionally fail on missing or wrong results
  fault [NAME]                  List recorded faults or compare one across A/B/C
  snapshots                     Check the public fixture hashes and relationships

Local sandbox · Python 3.11+ in .venv or APS_PYTHON, OPA for policy and mock execution
  screen [--gaps]               Analyze example hazards and trace proposed controls
  policy                        Evaluate policy cases with OPA without activation
  simulate                      Run five mock workers via the local gateway
  receipts DIRECTORY            Verify a local demo's receipts and exported effects
  engine                        List hazard CLI commands and review operations
  governance                    List admin and loopback service commands only

Formal model checks · requires elan and the pinned Lean toolchain
  proofs                        Check generated rules against the Lean model

Experimental · no external purchasing
  probe                         Move the mock clock between admission and execution
  The TypeScript recheck is a proposal. The Python gateway checks at admission.
  For a fresh study, SDK setup, measurements, dashboard and evidence checks,
  read docs/reference/PHASE3_OPERATIONS.md before bash scripts/verify-phase3.sh.

Partial coverage · use screen --gaps to see unmapped controls
  Proposed requirements need a reviewer. Administrative and spend approvals
  stay in the separate CLI. See docs/reference/PHASE2_OPERATIONS.md.
  Browser: npm run demo:dev → Technical workspace → Explore APS beyond dispatch.`;

function run(executable, args) {
  const child = spawnSync(executable, args, {
    cwd: root, stdio: 'inherit',
    env: { ...process.env, PYTHONPATH: ['packages/engine', 'packages/governance'].map(p => resolve(root, p)).join(delimiter) },
  });
  if (child.error?.code === 'ENOENT' && executable === python) {
    throw new Error('Install the local research environment or set APS_PYTHON. See docs/guides/DEVELOPMENT_REFERENCE.md.');
  }
  if (child.error) throw child.error;
  process.exitCode = child.status ?? 1;
}

function recordedFault(name) {
  const workload = fixtures('workload');
  if (!name) return { source: 'Recorded fault names', faults: workload.cases.map(c => c.fault) };
  const selected = workload.cases.find(c => c.fault === name);
  if (!selected) throw new Error('Unknown recorded fault. Run npm run research -- fault to list names.');
  const experiment = fixtures('experiment');
  if (workload.digest !== experiment.workload_digest) throw new Error('Workload digest differs from recorded run.');
  const rows = workload.configurations.map(lane => {
    const matches = experiment.trials.filter(t => t.case_id === selected.id && t.configuration === lane);
    if (matches.length !== 1 || matches[0].case_digest !== selected.digest || matches[0].status !== 'recorded') {
      throw new Error('Missing, duplicated or mismatched trial for ' + lane);
    }
    const { sequence, completed, outcome, calls } = matches[0];
    return { lane, sequence, completed, outcome, finalCall: calls.at(-1) };
  });
  return { source: 'Recorded synthetic trials, no new execution', case: selected, rows };
}

function main(command, args) {
  if (command === 'dispatch' || command === 'compare') {
    const script = command === 'dispatch' ? 'dispatch-benchmark.ts' : 'compare-dispatch.ts';
    return run(process.execPath, ['--experimental-strip-types', 'research/' + script, ...args]);
  }
  if (command === 'fault' && args.length <= 1) {
    return console.log(JSON.stringify(recordedFault(args[0]), null, 2));
  }
  if (command === 'receipts' && args.length === 1 && !args[0].startsWith('-')) {
    const file = name => resolve(root, args[0], name);
    return run(python, ['scripts/verify_receipt_evidence.py', file('authorization-receipts.json'),
      '--public-key', file('receipt-public-key.txt'), '--simulation', file('governed-simulation.json')]);
  }
  if (command === 'screen' && args.length === 1 && args[0] === '--gaps') {
    return run(python, ['research/workflow.py', 'gaps']);
  }
  if (args.length === 0) {
    switch (command) {
      case undefined: case '--help': case '-h': return console.log(help);
      case 'screen': case 'policy': return run(python, ['research/workflow.py', command]);
      case 'engine': return run(python, ['-m', 'aps.cli', '--help']);
      case 'governance': return run(python, ['-m', 'aps_governance.cli', '--help']);
      case 'probe': return run(python, ['research/probe_admission.py']);
      case 'simulate': return run(process.execPath, ['--experimental-strip-types', 'packages/simulator/src/simulate.ts']);
      case 'proofs': return run('bash', ['scripts/check-lean.sh']);
      case 'snapshots': return run(process.execPath, ['apps/aps-demo/scripts/fixtures.mjs']);
    }
  }
  throw new Error('Unknown command or arguments. Use npm run research to see supported commands.');
}
try {
  main(process.argv[2], process.argv.slice(3));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
