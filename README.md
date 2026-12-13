# Agentic Process Safety (APS)

You buy parts for an assembly line that needs 24 bearings by Thursday. Finance approved the supplier’s first quote. A revised quote arrives while a software agent waits to send the order. **Can the agent still commit the plant to the purchase?** A delay could stop the line. Sending too soon could lock in terms nobody approved.

**[Try the bearings case](https://safetymp.github.io/Agentic-Process-Safety/#/study)** · [Run locally](#run-locally) · [Research questions](docs/VISION.md) · [Documentation](docs/README.md)

## Try the bearings case

APS is a research sandbox for testing what must still be true when an agent acts. Start as the buyer on **REQ-218**. Choose a next step, then switch the evidence to the original quote and see whether the same choice holds. The browser uses fictional records and places no orders. No account or installation is required.

Next, compare the same request at 59 and 60 seconds after approval. The basic rule releases it both times. The rule that also checks approval age holds it at 60 seconds. Quote identity and approval age are separate checks.

[![Opening of the REQ-218 case showing the bearings order for Thursday’s assembly.](docs/assets/req-218-case.jpg)](https://safetymp.github.io/Agentic-Process-Safety/#/study)

- **Trace a decision.** Compare a [release at 59 seconds](https://safetymp.github.io/Agentic-Process-Safety/#/overview?age=59&quote=14%3A05&stock=0&trial=14) with a [hold at 61 seconds](https://safetymp.github.io/Agentic-Process-Safety/#/overview?age=61&quote=13%3A55&stock=24&trial=15). The technical workspace places each illustration beside a separate recorded trial. [User guide](docs/USER_GUIDE.md)
- **Decide what to change.** Would the site keep buyer-led purchasing, add an approval rule or fund a shadow pilot? Estimate the time savings needed to cover first-year costs in the [business-case worksheet](docs/BUSINESS_CASE.md). [Discussion prompts](docs/AUDIENCE_WALKTHROUGHS.md)

## What if approval expires while the system is checking the order?

[Compare three recorded tests](https://safetymp.github.io/Agentic-Process-Safety/#/study?section=case-timing). The buyer needs to know whether to ask Finance for a new approval or investigate a possible commitment first. In the two-second wait, the gateway recorded one mock order. A proposed second check would hold the request. Download the selected comparison for engineering or [reproduce the gateway tests](docs/DISPATCH_BOUNDARY_EVALUATION.md#what-was-measured-in-the-existing-code).

## Compare two versions of an order check

[Try the paired review](https://safetymp.github.io/Agentic-Process-Safety/#/study?section=case-runs). Both versions incorrectly release one order. Which failure did the change fix, and which order now needs attention? Download the two synthetic runs or [score your own results locally](docs/DISPATCH_BOUNDARY_EVALUATION.md#compare-two-runs). The comparison highlights regressions, missing observations and valid orders held unnecessarily.

## Run locally

Use **Node.js 22.18+** and npm. Run all commands from the repository root after cloning.

```sh
git clone https://github.com/SafetyMP/Agentic-Process-Safety.git
cd Agentic-Process-Safety
npm ci
npm run demo:dev
```

Open the URL printed by Vite. For a production preview, run `npm run demo:build`, then `npm run demo:preview`.

### Run the procurement simulator

For the separate gateway experiment, install **Python 3.11+** and put **OPA 1.x** on `PATH`. After `npm ci`, run these commands in the same checkout.

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.lock
npm run demo
```

The simulator uses a Python gateway and Open Policy Agent (OPA). See [gateway operations](docs/PHASE2_OPERATIONS.md) for policy workflows.

## How APS investigates a workflow

1. **Find a hazard.** Apply hazard and operability study (HAZOP) guide words such as *LATE* to the [example workflow](examples/procurement.json). A reviewer decides which hazards apply and what controls they require. [Screening method](docs/METHODOLOGY.md)
2. **Test a control.** Compare checking approval at admission with checking it at dispatch on the same synthetic cases. The [dispatch study](docs/DISPATCH_BOUNDARY_EVALUATION.md) includes a reproducible probe and a scorer for another implementation. [Gateway architecture](docs/GOVERNANCE_ARCHITECTURE.md)
3. **Inspect the result.** Match a policy decision to its recorded effect. Did the rule block an invalid action? Could the workflow finish? These trials cover finite synthetic workloads. Effectiveness at an operating site remains an open question. [Experiments](docs/PHASE3_OPERATIONS.md) · [Recorded data](apps/aps-demo/src/fixtures/README.md)

### Which purchasing controls decide a case

The conventional bundle checks tool authority and spending limits. The enhanced bundle also checks approval age. A fresh approval can still accompany an expired quote. See [decision models and receipts](docs/DECISION_MODELS.md) for the Lean rules, verification commands and the limits of a recorded effect.

## Repository map

| Location | Responsibility |
| --- | --- |
| [`apps/aps-demo/`](apps/aps-demo/) | React/TypeScript case and IT guide, [browser model](apps/aps-demo/src/domain/README.md) and [fixture provenance](apps/aps-demo/src/fixtures/README.md) |
| [`packages/engine/`](packages/engine/) · [`schemas/`](schemas/) · [`examples/`](examples/) | Deterministic HAZOP screening, review contracts and authored examples |
| [`packages/simulator/`](packages/simulator/) | Procurement orchestrator and simulated workers |
| [`packages/governance/`](packages/governance/) · [`policies/v1/`](policies/v1/) | Research gateway, OPA/Rego controls, experiments and assurance tooling |
| [`tests/`](tests/) · [`scripts/`](scripts/) | Regression tests, integrity checks and evidence verification |
| [`docs/`](docs/README.md) | Current guides, technical references and clearly classified historical records |

## Verify a change

[![Repository checks](https://github.com/SafetyMP/Agentic-Process-Safety/actions/workflows/repository-checks.yml/badge.svg?branch=main)](https://github.com/SafetyMP/Agentic-Process-Safety/actions/workflows/repository-checks.yml)
[![Pages deployment](https://github.com/SafetyMP/Agentic-Process-Safety/actions/workflows/deploy-pages.yml/badge.svg?branch=main)](https://github.com/SafetyMP/Agentic-Process-Safety/actions/workflows/deploy-pages.yml)
[![License: Apache-2.0](https://img.shields.io/github/license/SafetyMP/Agentic-Process-Safety)](LICENSE)

For documentation and recorded data, run the following checks with Node.js.

```sh
node scripts/verify-repository-readiness.mjs
node --test scripts/verify-repository-readiness.test.mjs
npm run demo:fixtures:check
```

For app changes, run `npm run demo:test` after `npm ci`. Root `npm test` needs the Python/OPA simulator setup. [Contributing](CONTRIBUTING.md) lists the build, integrity and Playwright checks for each type of change. [Development reference](docs/DEVELOPMENT_REFERENCE.md)

## Contribute and discuss

[Support](SUPPORT.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security reporting](SECURITY.md) · [Agent guide](AGENTS.md)

Use the [citation metadata](CITATION.cff) and identify the revision you evaluated. Historical receipts apply to their original source. APS provides no production protection or safety certification.

Part of [SafetyMP](https://github.com/SafetyMP). Project-owned material is available under [Apache-2.0](LICENSE). Third-party terms remain in effect. [Open-source readiness](docs/open-source-readiness.md)
