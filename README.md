# Agentic Process Safety

APS evaluates controls on agent workflows. A TypeScript benchmark compares decisions on identical purchase attempts. A separate Python gateway evaluates Open Policy Agent (OPA) rules, executes mock actions and signs receipts. Both let you investigate a specific failure. **An approval can be valid when a request enters a queue and expire before dispatch.**

**[Run the business demo · Should an AI buyer place this order?](https://safetymp.github.io/Agentic-Process-Safety/#/study)**

The static React simulation uses fictional orders and saved experiment results. It never calls the gateway or a supplier. [Case background](https://github.com/SafetyMP/SafetyMP/blob/main/docs/lessons/aps.md) · [Preview](docs/assets/order-desk.jpg)

## Reproduce the comparison

From the repository root with Node.js 22.18+, run the benchmark without installing dependencies.

```sh
node --experimental-strip-types research/dispatch-benchmark.ts
```

Find `expired-at-dispatch` in the JSON. The request enters at 58 seconds and reaches dispatch at the 60-second expiry. The admission check returns `eligible`. The recheck returns `hold` with reason `approval-expired-at-dispatch`. The 11 authored cases also cover revised quotes and missing evidence. [Compare two implementations](docs/reference/DISPATCH_BOUNDARY_EVALUATION.md#compare-two-runs)

## Follow the code

| Path | Entry points | What to inspect |
| --- | --- | --- |
| Workflow analysis | [Hazard engine](packages/engine/aps/core.py) · [Schemas](schemas/) | Generate candidate deviations and trace their paths for human review. |
| Mock execution | [Simulator](packages/simulator/src/simulate.ts) → [Gateway](packages/governance/aps_governance/gateway.py) → [Policy](policies/v1/procurement.rego) | The simulator launches Python. The gateway checks authority at admission and records whether the adapter ran. |
| Timing experiment | [Clock probe](research/probe_admission.py) · [Expiry tests](tests/test_purchase_expiry.py) | Advance the clock after OPA evaluates the request. Check the signed receipt against the mock order state. |
| Dispatch model | [Evaluator](apps/aps-demo/src/domain/dispatchBoundary.ts) · [Regression tests](apps/aps-demo/src/domain/dispatchBoundary.test.ts) · [Workbench](apps/aps-demo/src/components/DispatchWorkbench.tsx) | Change one input and compare admission with the proposed dispatch recheck. |

## Develop and test

```sh
npm ci
npm run demo:test
npm run demo:dev
```

For the gateway, first install [Python 3.11+, locked dependencies and OPA 1.x](docs/guides/DEVELOPMENT_REFERENCE.md#research-commands). Run `npm test` for the gateway-backed simulator and `npm run demo` for a mock procurement run. Use the [gateway verification guide](docs/reference/PHASE2_OPERATIONS.md) for policy and receipt checks.

[Documentation](docs/README.md) · [Architecture](docs/reference/ARCHITECTURE.md) · [Research limits](docs/guides/VISION.md) · [Contributing](.github/CONTRIBUTING.md) · [Security](.github/SECURITY.md) · [Apache 2.0](LICENSE)
