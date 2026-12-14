# Agentic Process Safety

APS evaluates controls on agent workflows. A Python hazard engine screens a workflow for possible failures. A TypeScript benchmark compares decisions on identical purchase attempts. A separate Python gateway evaluates Open Policy Agent (OPA) rules, executes mock actions and signs receipts. One failure connects these tools. **An approval can be valid when a request enters a queue and expire before dispatch.**

**[Run the business demo · Should an AI buyer place this order?](https://safetymp.github.io/Agentic-Process-Safety/#/study)**

The static React simulation uses fictional orders and saved experiment results. It never calls the gateway or a supplier. [Case background](https://github.com/SafetyMP/SafetyMP/blob/main/docs/lessons/aps.md) · [Preview](docs/assets/order-desk.jpg)

[Local tools](#explore-the-local-tools) · [Run a comparison](#reproduce-the-comparison) · [Browser](#browser-and-portable-models) · [Gateway](#local-research-runtime) · [Experiments](#experiments-and-evidence) · [Verification](#verification)

## Explore the local tools

Run `npm run research` to list commands by runtime and maturity. The [command entry point](research/aps.mjs) keeps administrative actions in their original CLI. Use `npm run research -- fault` to list recorded faults, then `npm run research -- fault duplicate_action` to see the same attempt across the three configurations. In C, the final call returns a cached result without executing a second order. This reads the bundled evidence and needs only Node.js 22.18+.

Run `npm run research -- snapshots` to check the frozen selections first. `fault` compares stored digest fields and requires one recorded A, B and C trial per case. A matching field cannot authenticate the original evidence. For JSON commands use `npm run --silent research -- …` to omit npm’s banner.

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

The local tools also expose `npm run research -- dispatch --observed results.json` for a single implementation and `npm run research -- compare artifacts/pair.json --gate` for paired scoring. A single run uses an array of case IDs and outcomes. The pair names its benchmark, run identifiers and observations. Keep every observation tied to its original ID. Missing rows stay unpaired.

## Browser and portable models

Run `npm ci`, then `npm run demo:dev`. The React/Vite client combines model evaluations with selected [recorded fixtures](apps/aps-demo/src/fixtures/README.md). Open **Technical workspace** on the buyer desk or go directly to `#/study?section=desk-evidence`.

1. **Compare trial calls** opens on `duplicate_action`. Trial 19 used no policy checks, 20 used tool and budget checks and 21 used the gateway. All allowed the final call. Only 21 returned a cached result without executing the mock purchase again.
2. **Flip the executed flag** on a copy of C. An allowed cached call cannot also be a fresh execution. **Change the case digest** to block the match independently. The [audit](apps/aps-demo/src/domain/evidenceAudit.ts) compares recorded fields and uses the first three columns of the [generated receipt table](scripts/receipt-effects.generated.json). The table’s result-hash column needs a real receipt. The browser cannot verify signatures. [Parity tests](apps/aps-demo/src/domain/evidenceAudit.test.ts) compare all ten cases with the local CLI.
3. **Trace control gaps** filters by proposal status and node. Pick `inventory · LESS` to see a stock-reconciliation gap with no linked trial. Pick `orchestrator · CONFLICTING_OBJECTIVES` and compare `goal_conflict`. Refusing an over-budget request does not decide how to trade off cost and availability.
4. **Reset audit** restores the example. **Jump to selected run** takes you back to the order, stock and purchasing rule. Change dispatch time, quote or prior commitment in the workbench. **Reset technical inputs** restores the copy. Use **Back to buyer note** to resume the case.

**Explore APS beyond dispatch** contains 15 investigations covering the register, policy inputs, recorded calls, latency methods, evidence chain and earlier browser models. The separate REQ-218 workspace at `#/overview` accepts [bounded inputs](apps/aps-demo/src/domain/workspaceLink.ts) for age, quote, stock and recorded trial. The theme picker supports system, light and dark. Audit edits stay in memory and never issue orders, change policy or initiate a download.

<details>
<summary>Browser functions, source and tests</summary>

| Function | Implementation | Tests |
| --- | --- | --- |
| Compare an order, delivery exposure and pilot assumptions | [Buyer desk](apps/aps-demo/src/routes/OrderDesk.tsx) · [Rules](apps/aps-demo/src/domain/orderDesk.ts) · [Timing](apps/aps-demo/src/domain/orderTiming.ts) · [Investment](apps/aps-demo/src/domain/orderInvestment.ts) | [Buyer journey](apps/aps-demo/src/routes/OrderDesk.test.tsx) · [Timing](apps/aps-demo/src/components/OrderTiming.test.tsx) |
| Evaluate a dispatch or score paired observations | [Workbench](apps/aps-demo/src/components/DispatchWorkbench.tsx) · [Evaluator](apps/aps-demo/src/domain/dispatchBoundary.ts) · [Benchmark CLI](research/dispatch-benchmark.ts) · [Comparison CLI](research/compare-dispatch.ts) | [Boundary](apps/aps-demo/src/domain/dispatchBoundary.test.ts) · [Scorer](apps/aps-demo/src/domain/dispatchReview.test.ts) |
| Reopen the separate REQ-218 study, inspect trials and follow source evidence | [Routing](apps/aps-demo/src/App.tsx) · [Overview](apps/aps-demo/src/routes/Overview.tsx) · [Research explorer](apps/aps-demo/src/components/ResearchExplorer.tsx) · [Data selection](apps/aps-demo/src/domain/researchCatalogue.ts) | [Workspace](apps/aps-demo/src/routes/Overview.test.tsx) · [Explorer](apps/aps-demo/src/components/ResearchExplorer.test.tsx) |
| Reproduce earlier comparison, discussion, recovery and export behavior in code | [Case library](apps/aps-demo/src/domain/README.md) · [Immutable runs](apps/aps-demo/src/domain/comparison.ts) · [Sessions](apps/aps-demo/src/domain/session.ts) · [Teaching materials](apps/aps-demo/src/domain/replication.ts) | [Session invariants](apps/aps-demo/src/domain/comparison.test.ts) · [Legacy reducer](apps/aps-demo/src/domain/simulation.test.ts) |

</details>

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

The bundled example produces 96 candidate hazards and 16 linked proposals. Eleven have mapped sandbox controls. Five have explicit gaps. The other 80 candidates have no linked proposal. Check the register or prepare an offline review copy with the engine CLI.

```sh
.venv/bin/python -m aps.cli validate report artifacts/report.json
.venv/bin/python -m aps.cli dedup artifacts/report.json --out artifacts/deduplicated.json
.venv/bin/python -m aps.cli csv artifacts/report.json --out artifacts/hazards.csv
npm run research -- screen --gaps
```

The [human review flow](docs/guides/DEVELOPMENT_REFERENCE.md#human-review-example) uses `review` with the actual hazard ID, actor and reason. Accept or reject the finding first. An accepted finding needs severity, likelihood and residual risk assessment. Only acceptable residual risk permits `approve_requirement`. Trace the resulting report again. A local review record alone cannot authenticate a reviewer.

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

After `npm run research -- receipts artifacts/phase2`, expect a chain head. The verifier checks signatures against the supplied public key, validates execution and cache fields and reconciles fresh worker receipts with the simulation export. An independent trust decision still requires a trusted public key. The [receipt tests](scripts/test_receipt_evidence.py) cover disagreement between the export and signed events.

<details>
<summary>Persistent sandbox, agent calls, approval and recovery</summary>

From the same checkout and shell, choose new private paths for this single-task sandbox. The following commands create local keys, separate client credentials and a SQLite runtime, then start the loopback execution API. Use disposable mock inputs. Keep the administrator key outside the service account’s access and give each worker only its own credentials.

```sh
.venv/bin/python -m aps_governance.cli init --runtime .aps-runtime --admin-key .aps-admin/key.json --clients .aps-clients --task procurement-task --sandbox-bootstrap
.venv/bin/python -m aps_governance.cli serve --runtime .aps-runtime --bundle policies/v1 --port 8765
```

- **Provisioning** — `init` refuses existing runtime or credential files. The task defaults to demand 100, stock 20, budget 1000 and a five-minute lifetime. Bootstrap records no human approval. `npm run research -- engine` and `npm run research -- governance` display the underlying CLI help only.
- **Requests** — Send [the request schema](schemas/governance-request.schema.json) to `POST /v1/call` on `127.0.0.1:8765` as JSON with the actor’s bearer token, fresh request ID and nonce. The orchestrator delegates at depth 0. Each worker uses its own tool at depth 1 with the current state version. See [the local client](packages/governance/aps_governance/demo.py) for the ordered requests.
- **Outcomes** — Inspect [the response](schemas/governance-response.schema.json) even on HTTP 200. Deny and review-required responses return no state. On lost delivery, reconcile before retrying. A retry of the same logical operation needs the same idempotency key and fresh transport identifiers. Check execution and cache flags before counting an effect. A transport error grants no authority.
- **Promotion** — An independent human reviewer uses `revise-requirement` and `approve-requirement` on the reviewed trace. A revision invalidates prior approval. For a new policy version, extend the cases and compare baseline and candidate with `simulate-policy`. An administrator can use `activate-policy` after signed review and successful simulation. Restart the service with the new bundle. The old worker fails closed. `approve-spend` is a separate grant for the exact task purchase. Administration has no HTTP endpoint.

[Persistent setup](docs/reference/PHASE2_OPERATIONS.md#persistent-local-service) · [Human findings and promotion](docs/reference/PHASE2_OPERATIONS.md#human-findings-and-policy-promotion) · [Research commands](docs/guides/DEVELOPMENT_REFERENCE.md#research-commands)

</details>

<details>
<summary>Engine, gateway and receipt code by stage</summary>

| Stage | Implementation | Tests |
| --- | --- | --- |
| Validate a [topology and scenarios](examples/), generate candidate hazards, deduplicate, review and export CSV | [Engine](packages/engine/aps/core.py) · [CLI](packages/engine/aps/cli.py) · [Schemas](schemas/) | [Hazard review](tests/test_engine.py) |
| Trace requirements, invalidate stale approvals and activate reviewed policies | [Admin CLI](packages/governance/aps_governance/cli.py) · [Requirements](packages/governance/aps_governance/traceability.py) · [Administration](packages/governance/aps_governance/admin.py) | [Promotion](tests/test_governance_promotion.py) |
| Validate facts and apply tool, delegation, budget and approval rules | [Contracts](packages/governance/aps_governance/contracts.py) · [Policy engine](packages/governance/aps_governance/policy.py) · [Rego](policies/v1/procurement.rego) | [Policy cases](policies/v1/cases.json) · [Properties](tests/test_governance_properties.py) |
| Run mock demand, inventory, supplier, finance and purchase stages | [Simulator](packages/simulator/src/simulate.ts) · [Demo](packages/governance/aps_governance/demo.py) · [HTTP service](packages/governance/aps_governance/service.py) | [Workflow](packages/simulator/src/simulate.test.ts) · [HTTP](tests/test_governance_http.py) |
| Check identity and task state, handle retries and record effects | [Gateway](packages/governance/aps_governance/gateway.py) · [Store](packages/governance/aps_governance/store.py) · [Delayed policy probe](research/probe_admission.py) | [Governance](tests/test_governance.py) · [Expiry](tests/test_purchase_expiry.py) · [Lost response](tests/test_purchase_lost_response.py) · [Completion](tests/test_purchase_completion.py) |
| Sign receipts and check execution, cache flags, versions and exported effects | [Signing](packages/governance/aps_governance/signing.py) · [Verifier](scripts/verify_receipt_evidence.py) · [Lean models](research/lean/) | [Receipt evidence](scripts/test_receipt_evidence.py) · [Generated rules](scripts/check-lean.sh) |

</details>

A proposed control is not a reviewed requirement. Sandbox bootstrap gives no hazard approval. Signed receipts describe local actions only. A cached allow can return an earlier result without executing the adapter again.

## Experiments and evidence

The [phase 3 guide](docs/reference/PHASE3_OPERATIONS.md) covers [offline OpenTelemetry preparation](research/otel-wheels/README.md) and runtime requirements. Run `bash scripts/verify-phase3.sh` for a fresh local study. Inspect the printed run directory for stage logs, a dashboard, a technical report and acceptance checks. The published snapshots describe an earlier run.

<details>
<summary>Reproduce a finite experiment and diagnose missing evidence</summary>

Use the same local environment as the gateway. After preparing the four hash-pinned wheels, install them in the research environment. The standalone offline verifier is documented for macOS. The full study runs locally with OPA, loopback access, Node dependencies and the SDK.

```sh
.venv/bin/python -m pip install --no-index --find-links research/otel-wheels --require-hashes -r research/otel-wheels/requirements.lock
bash scripts/verify-phase3.sh
```

1. Start with `checks.tsv` in the printed directory and the log for any nonzero stage. The script runs test attestations, generates seed 17 with one repeat, then attaches test evidence and checks the resulting study. A failed or missing stage is never a passing trial.
2. Open `dashboard/index.html`, follow an evidence sequence into its trial, and compare `report.md` with `acceptance.json`. Inspect benign completion separately from flagged attempts and mutation counts. OpenTelemetry checks instrumented spans only. The microbenchmark excludes HTTP. The four paired cost measurements toggle policy evaluation while retaining the other gateway checks.
3. For change-triggered regression run `.venv/bin/python -m aps_governance.regression --out artifacts/phase3/change-regression`. Only a previous success with matching tracked inputs and log digest can be reused. Add `--force` for environment, toolchain or other changes outside the selected snapshot. This command installs no watcher.

To inspect a seed without executing it, run `.venv/bin/python -m aps_governance.workloads --seed 29 --repeats 1 --out artifacts/workload-29.json`. This generates input cases only. See the [operations guide](docs/reference/PHASE3_OPERATIONS.md) for a standalone experiment, dashboard and report. The `metrics` and `acceptance` modules also accept a run directory and `--out` file. An exploratory run cannot substitute for a fresh test attestation.

</details>

<details>
<summary>Experiment modules and their tests</summary>

| Question | Implementation | Checks |
| --- | --- | --- |
| What changes between unchecked, limited and gateway-controlled workers on the same ten cases? | [Seeded workloads](packages/governance/aps_governance/workloads.py) · [Experiment](packages/governance/aps_governance/experiment.py) | [Inputs](tests/test_phase3_workloads.py) · [Faults, races and outages](tests/test_phase3_experiment.py) |
| Which violations changed state or authority? Which requests were denied or left unresolved? | [Observations](packages/governance/aps_governance/observations.py) · [Metrics](packages/governance/aps_governance/metrics.py) | [Boundaries](tests/test_phase3_observations.py) · [Denominators](tests/test_phase3_metrics.py) |
| What did the exporter capture and which costs were measured? | [Telemetry](packages/governance/aps_governance/telemetry.py) · [Gateway latency](packages/governance/aps_governance/benchmark.py) · [Paired policy cost](packages/governance/aps_governance/overhead.py) | [Tracing](tests/test_phase3_telemetry.py) · [Matched samples](tests/test_phase3_overhead.py) |
| Can the ledger, artifacts and report be reconciled? | [Evidence chain](packages/governance/aps_governance/evidence.py) · [Dashboard](packages/governance/aps_governance/dashboard.py) · [Report](packages/governance/aps_governance/report.py) · [Acceptance](packages/governance/aps_governance/acceptance.py) | [Evidence](tests/test_phase3_evidence.py) · [Dashboard](tests/test_phase3_dashboard.py) · [Report](tests/test_phase3_report.py) · [Acceptance](tests/test_phase3_acceptance.py) |
| Which tests ran against which source snapshot? | [Attestation](packages/governance/aps_governance/attestation.py) · [On-demand regression](packages/governance/aps_governance/regression.py) | [Log integrity](tests/test_phase3_attestation.py) · [Reuse boundaries](tests/test_phase3_regression.py) |

</details>

The workload is finite. Recorded attempts are not independent field incidents. Local latency excludes production networking, and a filesystem owner can replace evidence. The [threat model](docs/reference/THREAT_MODEL.md) describes the trust assumptions.

## Verification

- **Frontend** — Run `npm run demo:lint`, `npm run demo:typecheck`, `npm run demo:test`, `npm run demo:build` and `npm run demo:static:check`. Use `npm run demo:e2e` with the pinned Playwright browser for [user journeys](apps/aps-demo/scripts/audience-e2e.mjs).
- **Research** — Run `npm test` for the gateway-backed simulator and [bash scripts/verify.sh](scripts/verify.sh) for the broader regression suite. Run `bash scripts/check-lean.sh` with the pinned Lean toolchain to compare generated rules against checked-in outputs.
- **Publication** — Run `npm run demo:fixtures:check` for selected snapshots and `npm run demo:production:check` for protected code. See [boundary tests](apps/aps-demo/scripts/production.test.mjs), [predeployment checks](scripts/verify-linux-predeploy-evidence.test.mjs), [CI evidence](scripts/verify-linux-ci-evidence.test.mjs) and [workflows](.github/workflows/).

[Documentation](docs/README.md) · [Architecture](docs/reference/ARCHITECTURE.md) · [Research limits](docs/guides/VISION.md) · [Contributing](.github/CONTRIBUTING.md) · [Security](.github/SECURITY.md) · [Apache 2.0](LICENSE)
