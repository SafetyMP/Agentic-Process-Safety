# Agentic Process Safety

APS evaluates controls on agent workflows. A Python hazard engine screens a workflow for possible failures. A TypeScript benchmark compares decisions on identical purchase attempts. A separate Python gateway evaluates Open Policy Agent (OPA) rules, executes mock actions and signs receipts. Both let you investigate a specific failure. **An approval can be valid when a request enters a queue and expire before dispatch.**

**[Run the business demo · Should an AI buyer place this order?](https://safetymp.github.io/Agentic-Process-Safety/#/study)**

The static React simulation uses fictional orders and saved experiment results. It never calls the gateway or a supplier. [Case background](https://github.com/SafetyMP/SafetyMP/blob/main/docs/lessons/aps.md) · [Preview](docs/assets/order-desk.jpg)

[Run a comparison](#reproduce-the-comparison) · [Browser](#browser-and-portable-models) · [Gateway](#local-research-runtime) · [Experiments](#experiments-and-evidence) · [Verification](#verification)

## Explore the local tools

Run `npm run research` to list commands by runtime and maturity. The [command entry point](research/aps.mjs) keeps administrative actions in their original CLI. Use `npm run research -- fault` to list recorded faults, then `npm run research -- fault duplicate_action` to see the same attempt across the three configurations. In C, the final call returns a cached result without executing a second order. This reads the bundled evidence and needs only Node.js 22.18+.

After [research setup](#local-research-runtime), try the [workflow analysis](research/workflow.py) directly.

| Command | What happens |
| --- | --- |
| `npm run research -- screen --gaps` | Generates the register in memory and shows the five proposals without a direct control. Omit `--gaps` to inspect all 16 linked proposals. |
| `npm run research -- policy` | Evaluates all 14 bundled cases with local OPA and exits unsuccessfully on a mismatch. No policy is activated. |
| `npm run research -- simulate` | Executes the local mock workflow. Use `npm run research -- receipts artifacts/phase2` after `npm run governance:demo` to verify its signed audit export. |
| `npm run research -- probe` | Runs the experimental admission clock comparison. It tests a mock adapter. External order acceptance remains untested. |

Run [npm run research:test](research/aps.test.mjs) to check command routing, matched evidence, generated proposals and real policy evaluation. The command suite needs the Python environment and OPA. Set `APS_PYTHON` to use a different prepared interpreter.

## Reproduce the comparison

From the repository root with Node.js 22.18+, run the benchmark without installing dependencies.

```sh
node --experimental-strip-types research/dispatch-benchmark.ts
```

Find `expired-at-dispatch` in the JSON. The request enters at 58 seconds and reaches dispatch at the 60-second expiry. The admission check returns `eligible`. The recheck returns `hold` with reason `approval-expired-at-dispatch`. The 11 authored cases also cover revised quotes and missing evidence. [Compare two implementations](docs/reference/DISPATCH_BOUNDARY_EVALUATION.md#compare-two-runs)

To exercise the external scorer, use the included example. The candidate fixes expiry but misses a quote change. Append `--gate` to the last command to exit with status 2 on mismatch or incomplete coverage.

```sh
mkdir -p artifacts
node --experimental-strip-types research/compare-dispatch.ts --example > artifacts/pair.json
node --experimental-strip-types research/compare-dispatch.ts artifacts/pair.json
```

## Browser and portable models

Run `npm ci`, then `npm run demo:dev`. The React/Vite client combines model evaluations with selected [recorded fixtures](apps/aps-demo/src/fixtures/README.md). In **Technical workspace → Explore APS beyond dispatch**, switch from the live browser models to hazard records, policy inputs or matched trials. Local service results stay separate from the selected order.

| Function | Implementation | Tests |
| --- | --- | --- |
| Compare an order, delivery exposure and pilot assumptions | [Buyer desk](apps/aps-demo/src/routes/OrderDesk.tsx) · [Rules](apps/aps-demo/src/domain/orderDesk.ts) · [Timing](apps/aps-demo/src/domain/orderTiming.ts) · [Investment](apps/aps-demo/src/domain/orderInvestment.ts) | [Buyer journey](apps/aps-demo/src/routes/OrderDesk.test.tsx) · [Timing](apps/aps-demo/src/components/OrderTiming.test.tsx) |
| Evaluate a dispatch or score paired observations | [Workbench](apps/aps-demo/src/components/DispatchWorkbench.tsx) · [Evaluator](apps/aps-demo/src/domain/dispatchBoundary.ts) · [Benchmark CLI](research/dispatch-benchmark.ts) · [Comparison CLI](research/compare-dispatch.ts) | [Boundary](apps/aps-demo/src/domain/dispatchBoundary.test.ts) · [Scorer](apps/aps-demo/src/domain/dispatchReview.test.ts) |
| Reopen the separate REQ-218 study, inspect trials and follow source evidence | [Routing](apps/aps-demo/src/App.tsx) · [Overview](apps/aps-demo/src/routes/Overview.tsx) · [Research explorer](apps/aps-demo/src/components/ResearchExplorer.tsx) · [Data selection](apps/aps-demo/src/domain/researchCatalogue.ts) | [Workspace](apps/aps-demo/src/routes/Overview.test.tsx) · [Explorer](apps/aps-demo/src/components/ResearchExplorer.test.tsx) |
| Reproduce earlier comparison, discussion, recovery and export behavior in code | [Case library](apps/aps-demo/src/domain/README.md) · [Immutable runs](apps/aps-demo/src/domain/comparison.ts) · [Sessions](apps/aps-demo/src/domain/session.ts) · [Teaching materials](apps/aps-demo/src/domain/replication.ts) | [Session invariants](apps/aps-demo/src/domain/comparison.test.ts) · [Legacy reducer](apps/aps-demo/src/domain/simulation.test.ts) |

The explorer replays the earlier presets. Its session editor, timer and export utilities remain library features outside the purchasing flow. The timing exhibit uses a [recorded clock probe](apps/aps-demo/src/domain/admissionProbe.json). The proposed dispatch recheck is implemented in the TypeScript model only.

## Local research runtime

### Screen hazards and trace requirements

Run these commands from the repository root in a POSIX shell with Python 3.11+. Screening and tracing read local files and need no running service. The [engine](packages/engine/aps/core.py) and [governance contracts](packages/governance/aps_governance/contracts.py) locate [schemas](schemas/) relative to the source checkout.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install --require-hashes -r requirements.lock
export PYTHONPATH=packages/engine:packages/governance
mkdir -p artifacts
.venv/bin/python -m aps.cli analyze examples/procurement.json examples/scenarios.json --out artifacts/report.json
.venv/bin/python -m aps_governance.cli trace artifacts/report.json --out artifacts/trace.json
```

For the optional [console commands](pyproject.toml), install in editable mode after the locked dependencies. Keep the checkout in place. A standalone wheel omits the repository’s schemas and [policy bundle](policies/v1/).

```sh
.venv/bin/python -m pip install --no-deps -e .
.venv/bin/aps validate topology examples/procurement.json
.venv/bin/aps-governance trace artifacts/report.json --out artifacts/editable-trace.json
```

### Evaluate policy and run mock purchases

Add Node.js 22.18+ and Open Policy Agent (OPA) 1.x on `PATH`. Continue in the same shell. The [policy simulation](packages/governance/aps_governance/cli.py) and [admission probe](research/probe_admission.py) invoke local OPA. The demo also needs permission to bind a loopback socket.

```sh
npm ci
npm run governance:simulate
.venv/bin/python research/probe_admission.py
npm run governance:demo
npm run research -- receipts artifacts/phase2
```

`npm run governance:demo` starts a disposable gateway, runs five mock workers, writes evidence under `artifacts/phase2/` and stops the server. Use `npm run demo` for the [TypeScript client](packages/simulator/src/simulate.ts) without that export. Both use a temporary SQLite store.

For a persistent sandbox, follow [gateway initialization and service setup](docs/reference/PHASE2_OPERATIONS.md#persistent-local-service). The separate `aps-governance serve` command uses an initialized runtime and exposes `POST /v1/call` on loopback, port 8765 by default. The browser app runs independently. See [research commands](docs/guides/DEVELOPMENT_REFERENCE.md#research-commands) and [human review and policy promotion](docs/reference/PHASE2_OPERATIONS.md#human-findings-and-policy-promotion) before changing approval state.

| Stage | Implementation | Tests |
| --- | --- | --- |
| Validate a [topology and scenarios](examples/), generate candidate hazards, deduplicate, review and export CSV | [Engine](packages/engine/aps/core.py) · [CLI](packages/engine/aps/cli.py) · [Schemas](schemas/) | [Hazard review](tests/test_engine.py) |
| Trace requirements, invalidate stale approvals and activate reviewed policies | [Admin CLI](packages/governance/aps_governance/cli.py) · [Requirements](packages/governance/aps_governance/traceability.py) · [Administration](packages/governance/aps_governance/admin.py) | [Promotion](tests/test_governance_promotion.py) |
| Validate facts and apply tool, delegation, budget and approval rules | [Contracts](packages/governance/aps_governance/contracts.py) · [Policy engine](packages/governance/aps_governance/policy.py) · [Rego](policies/v1/procurement.rego) | [Policy cases](policies/v1/cases.json) · [Properties](tests/test_governance_properties.py) |
| Run mock demand, inventory, supplier, finance and purchase stages | [Simulator](packages/simulator/src/simulate.ts) · [Demo](packages/governance/aps_governance/demo.py) · [HTTP service](packages/governance/aps_governance/service.py) | [Workflow](packages/simulator/src/simulate.test.ts) · [HTTP](tests/test_governance_http.py) |
| Check identity and task state, handle retries and record effects | [Gateway](packages/governance/aps_governance/gateway.py) · [Store](packages/governance/aps_governance/store.py) · [Delayed policy probe](research/probe_admission.py) | [Governance](tests/test_governance.py) · [Expiry](tests/test_purchase_expiry.py) · [Lost response](tests/test_purchase_lost_response.py) · [Completion](tests/test_purchase_completion.py) |
| Sign receipts and check execution, cache flags, versions and exported effects | [Signing](packages/governance/aps_governance/signing.py) · [Verifier](scripts/verify_receipt_evidence.py) · [Lean models](research/lean/) | [Receipt evidence](scripts/test_receipt_evidence.py) · [Generated rules](scripts/check-lean.sh) |

A proposed control is not a reviewed requirement. Sandbox bootstrap gives no hazard approval. Signed receipts describe local actions only. A cached allow can return an earlier result without executing the adapter again.

## Experiments and evidence

The [phase 3 guide](docs/reference/PHASE3_OPERATIONS.md) covers [offline OpenTelemetry preparation](research/otel-wheels/README.md) and runtime requirements. Run `bash scripts/verify-phase3.sh` for a fresh local study. Inspect the printed run directory for stage logs, a dashboard, a technical report and acceptance checks. The published snapshots describe an earlier run.

| Question | Implementation | Checks |
| --- | --- | --- |
| What changes between unchecked, limited and gateway-controlled workers on the same ten cases? | [Seeded workloads](packages/governance/aps_governance/workloads.py) · [Experiment](packages/governance/aps_governance/experiment.py) | [Inputs](tests/test_phase3_workloads.py) · [Faults, races and outages](tests/test_phase3_experiment.py) |
| Which violations changed state or authority? Which requests were denied or left unresolved? | [Observations](packages/governance/aps_governance/observations.py) · [Metrics](packages/governance/aps_governance/metrics.py) | [Boundaries](tests/test_phase3_observations.py) · [Denominators](tests/test_phase3_metrics.py) |
| What did the exporter capture and which costs were measured? | [Telemetry](packages/governance/aps_governance/telemetry.py) · [Gateway latency](packages/governance/aps_governance/benchmark.py) · [Paired policy cost](packages/governance/aps_governance/overhead.py) | [Tracing](tests/test_phase3_telemetry.py) · [Matched samples](tests/test_phase3_overhead.py) |
| Can the ledger, artifacts and report be reconciled? | [Evidence chain](packages/governance/aps_governance/evidence.py) · [Dashboard](packages/governance/aps_governance/dashboard.py) · [Report](packages/governance/aps_governance/report.py) · [Acceptance](packages/governance/aps_governance/acceptance.py) | [Evidence](tests/test_phase3_evidence.py) · [Dashboard](tests/test_phase3_dashboard.py) · [Report](tests/test_phase3_report.py) · [Acceptance](tests/test_phase3_acceptance.py) |
| Which tests ran against which source snapshot? | [Attestation](packages/governance/aps_governance/attestation.py) · [On-demand regression](packages/governance/aps_governance/regression.py) | [Log integrity](tests/test_phase3_attestation.py) · [Reuse boundaries](tests/test_phase3_regression.py) |

The workload is finite. Recorded attempts are not independent field incidents. Local latency excludes production networking, and a filesystem owner can replace evidence. The [threat model](docs/reference/THREAT_MODEL.md) describes the trust assumptions.

## Verification

- **Frontend** — Run `npm run demo:lint`, `npm run demo:typecheck`, `npm run demo:test`, `npm run demo:build` and `npm run demo:static:check`. Use `npm run demo:e2e` with the pinned Playwright browser for [user journeys](apps/aps-demo/scripts/audience-e2e.mjs).
- **Research** — Run `npm test` for the gateway-backed simulator and [bash scripts/verify.sh](scripts/verify.sh) for the broader regression suite. Run `bash scripts/check-lean.sh` with the pinned Lean toolchain to compare generated rules against checked-in outputs.
- **Publication** — Run `npm run demo:fixtures:check` for selected snapshots and `npm run demo:production:check` for protected code. See [boundary tests](apps/aps-demo/scripts/production.test.mjs), [predeployment checks](scripts/verify-linux-predeploy-evidence.test.mjs), [CI evidence](scripts/verify-linux-ci-evidence.test.mjs) and [workflows](.github/workflows/).

[Documentation](docs/README.md) · [Architecture](docs/reference/ARCHITECTURE.md) · [Research limits](docs/guides/VISION.md) · [Contributing](.github/CONTRIBUTING.md) · [Security](.github/SECURITY.md) · [Apache 2.0](LICENSE)
