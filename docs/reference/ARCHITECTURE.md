# APS architecture and retained Phase 1 baseline

## Current project layers

The purchasing simulator compares three release rules against the same 11 orders. The optional technical workspace lets a developer edit a copy of one attempt and inspect the result without changing the original benchmark. The browser demonstration and the research runtime have separate state and authority. See the [vision](../guides/VISION.md), [user guide](../guides/USER_GUIDE.md) and [documentation map](../README.md).

| Layer | Entry point | Boundary |
| --- | --- | --- |
| Purchasing simulation | [App](../../apps/aps-demo/src/App.tsx) · [Order desk](../../apps/aps-demo/src/routes/OrderDesk.tsx) | A route selects the buyer or technical view. The component retains the rule, order, inventory and sponsor choices. |
| Browser comparison model | [Domain guide](../../apps/aps-demo/src/domain/README.md) | The same TypeScript evaluator feeds the CLI and browser. The recorded timing comparison uses saved gateway observations. |
| Frozen evidence | `apps/aps-demo/src/fixtures/` | Reviewed snapshots with hashes, source relationships and explicit gaps; browser choices cannot alter trials. |
| HAZOP screening | `packages/engine/` | Proposed findings and review contracts described below. |
| Gateway-backed research | [Governance architecture](GOVERNANCE_ARCHITECTURE.md) | Python/OPA authorization, simulated adapters and local evidence; not invoked by the public app. |
| Experiments and assurance | [Phase 3 operations](PHASE3_OPERATIONS.md) | Finite workload measurements and source-bound execution records, separate from user-learning validation. |

The [dispatch workbench](../../apps/aps-demo/src/components/DispatchWorkbench.tsx) compares admission with a proposed second check using the same input. The [timing experiment](DISPATCH_BOUNDARY_EVALUATION.md) compares saved gateway observations with a modeled decision. Neither grants execution authority. The [development reference](../guides/DEVELOPMENT_REFERENCE.md#current-development-workflow) provides setup and checks.

## Retained Phase 1 inspection

This document retains the Phase 1 baseline. Current execution uses the [Phase 2 gateway](GOVERNANCE_ARCHITECTURE.md); Phase 1 analysis contracts remain unchanged.

Initial inspection on 2026-10-20 found Git metadata and no source, manifests, tests, or application documentation. No existing application behavior was removed. The user-supplied AGENTS instructions govern this implementation.

## Phase 1 layout

| Location | Responsibility |
| --- | --- |
| `packages/engine/aps/core.py` | Pure deterministic hazard generation, graph traversal, validation, deduplication, risk review and CSV export |
| `packages/engine/aps/cli.py` | File-based command line interface; errors return nonzero |
| `packages/simulator/src/` | TypeScript orchestrator and five fixed mock workers, with Node tests |
| `schemas/` | Strict Draft 2020-12 schemas for topology, hazard, report, scenarios and simulation receipt |
| `examples/` | Machine-readable procurement topology and 16 hand-authored reference scenarios |
| `tests/` | Python engine, workflow and contract tests |
| `scripts/verify.sh` | Repeatable tests, type checking, demo, schema validation and deterministic-output check |
| `artifacts/` | Generated local reports, simulation receipt and verification log; ignored by Git |

The Python engine consumes topology plus scenarios, emits an unverified report, then accepts explicit review commands to produce a new report. The simulator is separate: it demonstrates the modeled workflow and generates a receipt, but does not claim that simulated safeguards validate the hazard analysis. Python validates that receipt with the shared schema.

```mermaid
flowchart LR
  O[Orchestrator] --> D[Demand]
  O --> I[Inventory]
  O --> S[Supplier]
  O --> F[Finance]
  O --> P[Purchase]
  D --> I --> S --> F --> P
  T[Topology + scenarios] --> H[HAZOP engine]
  H --> U[Unverified findings + cascade paths]
  U --> R[Human review CLI]
  R --> Q[Approved requirement references]
```

Workers communicate through sequential versioned shared state. Orchestrator delegation follows a fixed allowlist; a visited set and depth limit bound delegation. Tool names are checked against topology for the demo. Tools are in-process deterministic functions, not external adapters. Supplier content cannot become executable instructions. Finance produces an approval bound to supplier, quantity and quotation; purchase checks it before creating a `SIMULATED:` record. State updates use a version precondition; this is a single-process model of compare-and-swap, not a distributed consistency implementation. Idempotency is scoped to one simulation run.

Topology describes identities, objectives, permissions, tools, produced data, trust boundaries, constraints, communications, and state ownership. These declarations are analysis inputs. The simulator implements one fixed procurement model; it is not a general interpreter or enforcement runtime for arbitrary topology files. It does not dynamically execute tools named in JSON.

## Trust and extension boundaries

Schema validation is followed by semantic checks for graph references, node uniqueness, review history, assessment consistency, requirement derivation and cascade references. No network client, payment API, purchase API, credential store, LLM call, or autonomous scheduling is implemented. Installation needs a package registry; runtime does not.

The local review mechanism records a human's attestation, actor name, UTC timestamp, rationale and rating snapshot. It is not authenticated identity, signed evidence, or a tamper-proof ledger. Anyone able to edit local files or code is within the trusted operator boundary. A fabricated complete audit trail cannot be distinguished cryptographically from a genuine one. Production identity, signed events, persistent multi-user authorization, integrations and Phase 2 are out of scope.
