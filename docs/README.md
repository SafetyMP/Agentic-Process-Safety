# APS documentation map

[Project README](../README.md) · [Open the bearings case](https://safetymp.github.io/Agentic-Process-Safety/#/study) · [Technical workspace](https://safetymp.github.io/Agentic-Process-Safety/#/overview)

## Start by intent

| Goal | Read first |
| --- | --- |
| Compare an order before and after approval expires | [User guide](USER_GUIDE.md) · [Decision models and receipts](DECISION_MODELS.md) |
| Evaluate the investment or lead a discussion | [Business-case worksheet](BUSINESS_CASE.md) · [Discussion prompts](AUDIENCE_WALKTHROUGHS.md) |
| Identify research questions and limits | [Vision](VISION.md) · [Dispatch study](DISPATCH_BOUNDARY_EVALUATION.md) |
| Run or modify APS | [Local setup](../README.md#run-locally) · [Development reference](DEVELOPMENT_REFERENCE.md) · [Contributing](../CONTRIBUTING.md) |
| Check a past release or research milestone | [Browser history](#browser-design-and-release-history) · [Research history](#research-implementation-history) · [Integrity contracts](#integrity-contracts-and-visual-evidence) |

### Project information

- [Support](../SUPPORT.md) · [Code of conduct](../CODE_OF_CONDUCT.md) · [Security reporting](../SECURITY.md)
- [Pull request template](../.github/PULL_REQUEST_TEMPLATE.md) · [Agent guide](../AGENTS.md) · [Citation metadata](../CITATION.cff)
- [Open-source readiness](open-source-readiness.md) · [Search visibility](SEO.md) · [Documentation map](README.md)

## Research and implementation references

Follow the browser model or the separate research implementation. For a recorded run, check its source and assumptions before applying the findings elsewhere.

| Topic | Reference |
| --- | --- |
| Browser comparisons and session state | [Browser domain](../apps/aps-demo/src/domain/README.md) · [Frozen data and provenance](../apps/aps-demo/src/fixtures/README.md) |
| Phase 1 screening and human review | [HAZOP methodology](METHODOLOGY.md) · [Engine architecture](ARCHITECTURE.md) |
| Phase 2 gateway and policy workflow | [Governance architecture](GOVERNANCE_ARCHITECTURE.md) · [Operations](PHASE2_OPERATIONS.md) |
| Phase 3 experiments and verification | [Experiments](PHASE3_OPERATIONS.md) · [Dispatch evaluation](DISPATCH_BOUNDARY_EVALUATION.md) |
| Assumptions and proposed controls | [Threat model](THREAT_MODEL.md) · [Traceability matrix](TRACEABILITY_MATRIX.md) |

## Browser design and release history

The published REQ-218 case includes shareable comparisons of the modeled request with recorded trials 14 and 15. GitHub Pages deployed commit `89c7389fb84d37e2119c764da7eab571f4db02a9` on 2026-11-22 UTC. [PR #36](https://github.com/SafetyMP/Agentic-Process-Safety/pull/36) · [Successful Pages run 44985475399](https://github.com/SafetyMP/Agentic-Process-Safety/actions/runs/44985475399)

An earlier guided experience was deployed through [PR #32](https://github.com/SafetyMP/Agentic-Process-Safety/pull/32) on 2026-11-14. [Run 43645203614](https://github.com/SafetyMP/Agentic-Process-Safety/actions/runs/43645203614) binds that deployment to commit `3ddc4ae9a0dc42c5af98fa7818121cf18a1b364f`. This is a dated release reference; later changes need their own verification.

The [browser history folder](history/browser/) contains previous designs and their results. The original static demo handoffs stay alongside their machine-readable records. Use the [user guide](USER_GUIDE.md) for the current interface.

<details>
<summary>Earlier designs, acceptance records and handoffs</summary>

| Record | What it preserves |
| --- | --- |
| [Guided investigation improvements](history/browser/APS_GUIDED_INVESTIGATION.md) | Earlier guided interaction implementation and its local acceptance scope |
| [Experience redesign plan](history/browser/APS_EXPERIENCE_REDESIGN_PLAN.md) | Comparison, causal path and human-reasoning design proposal |
| [Redesign implementation](history/browser/APS_REDESIGN_IMPLEMENTATION.md) | Original implementation receipt, including its then-unresolved checks |
| [Redesign release candidate](history/browser/APS_REDESIGN_RELEASE.md) | Reconciliation and preservation requirements for that candidate |
| [Audience experience plan](history/browser/AUDIENCE_EXPERIENCE_PLAN.md) | Earlier executive/technical journey design |
| [Continuity and saved decision briefs](history/browser/CONTINUITY_IMPLEMENTATION.md) | Earlier PR #28 interface and its distinct saved-brief behavior |
| [Static demo plan](STATIC_DEMO_PLAN.md) | Initial browser scope and inspection |
| [Static demo acceptance](STATIC_DEMO_ACCEPTANCE.md) · [JSON record](STATIC_DEMO_ACCEPTANCE.json) | Incomplete acceptance state of that earlier work unit |
| [Static UI progress](STATIC_DEMO_UI_PROGRESS.md) | Partial initial interface implementation |
| [Simulation handoff](STATIC_DEMO_SIMULATION_HANDOFF.md) | Initial browser model implementation |
| [Browser QA work unit](STATIC_DEMO_BROWSER_QA.md) | Earlier browser qualification and its limits |
| [Linux CI handoff](STATIC_DEMO_CI_HANDOFF.md) | Earlier CI route and prerequisite state |
| [Publication handoff](STATIC_DEMO_PUBLICATION_HANDOFF.md) | Earlier remote publication prerequisites and observations |

</details>

## Research implementation history

The [research history folder](history/research/) preserves plans and checkpoint records for the original revisions. A fresh release needs its own verification.

<details>
<summary>Screening, gateway and experiment milestones</summary>

| Record | Topic |
| --- | --- |
| [Phase 1 implementation](history/research/IMPLEMENTATION_PLAN.md) | Screening engine implementation and acceptance |
| [Phase 2 plan](history/research/PHASE2_PLAN.md) | Gateway design and inspected baseline |
| [Phase 2 acceptance](history/research/PHASE2_ACCEPTANCE.md) | Bounded gateway acceptance |
| [Phase 3 plan](history/research/PHASE3_PLAN.md) | Experiment and assurance milestones |
| [Evidence foundation](history/research/PHASE3_EVIDENCE.md) | Evidence primitive and initial limits |
| [Seeded workloads](history/research/PHASE3_WORKLOADS.md) | Reproducible input generation |
| [Runtime pilot](history/research/PHASE3_RUNTIME_PILOT.md) | Matched benign execution foundation |
| [Replacement checkpoint](history/research/PHASE3_REPLACEMENT_CHECKPOINT.md) | Dependency and timeout investigation |
| [Replacement step 2](history/research/PHASE3_REPLACEMENT_STEP2.md) | Trace correspondence checks |
| [Wheelhouse checkpoint](history/research/PHASE3_WHEELHOUSE_CHECKPOINT.md) | Offline dependency evidence |
| [Test attestation](history/research/PHASE3_TEST_ATTESTATION.md) | Local subprocess provenance |
| [Scope and context](history/research/PHASE3_SCOPE_CONTEXT.md) | Scope/context runtime milestone |
| [Response observation](history/research/PHASE3_OBSERVATION_CHECKPOINT.md) | Request-linked monotonic observations |
| [Approval expiry](history/research/PHASE3_APPROVAL_EXPIRY.md) | Expiry checkpoint |
| [Recursive delegation](history/research/PHASE3_RECURSIVE_DELEGATION.md) | Delegation checkpoint |
| [Pilot metrics](history/research/PHASE3_METRICS.md) | Evidence-derived metric boundaries |
| [Offline dashboard](history/research/PHASE3_DASHBOARD.md) | Retained evidence inspection |
| [Acceptance gate](history/research/PHASE3_ACCEPTANCE.md) | Executable evidence acceptance milestone |
| [Change regression](history/research/PHASE3_CHANGE_REGRESSION.md) | Content-triggered regression |
| [Goal conflict](history/research/PHASE3_GOAL_CONFLICT.md) | Bounded budget-conflict work unit |
| [Duplicate action](history/research/PHASE3_DUPLICATE_ACTION.md) | Duplicate purchase runtime adapter |
| [Technical report](history/research/PHASE3_REPORT.md) | Evidence-derived report generation |
| [Latency step](history/research/PHASE3_LATENCY_STEP1.md) | Focused timing measurement |
| [Outage checkpoint](history/research/PHASE3_OUTAGE_CHECKPOINT.md) | Matched local outage work unit |
| [Race checkpoint](history/research/PHASE3_RACE_CHECKPOINT.md) | Same-version purchase race |
| [Assurance recheck](history/research/PHASE3_ASSURANCE_RECHECK.md) | Retained failure and subsequent recheck |
| [Telemetry boundary](history/research/PHASE3_TELEMETRY.md) | Optional OpenTelemetry integration and limits |

</details>

## Integrity contracts and visual evidence

| Material | Status and interpretation |
| --- | --- |
| [Original production inspection](STATIC_DEMO_INSPECTION.json) | Integrity contract: exact original source pins; preserve the original mapping |
| [Approved production test additions](STATIC_DEMO_PRODUCTION_ADDITIONS.json) | Integrity contract: exact separately pinned additions |
| [REQ-218 case opening](assets/req-218-case.jpg) · [Project image provenance](assets/README.md) | Published case captured in Pages run 44985475399 |
| [Earlier comparison preview](assets/aps-comparison.jpg) | Historical screenshot of the PR #32 guided interface |
| [Continuity screenshot provenance](verification-evidence/aps-continuity/README.md) · [saved-brief capture](verification-evidence/aps-continuity/continuity-saved-brief.jpg) | Historical PR #28 evidence |
| [Redesign artifact hashes](verification-evidence/aps-redesign-20261114/artifact-hashes.json) · [layout checks](verification-evidence/aps-redesign-20261114/browser-layout-checks.json) | Historical redesign evidence; not current release receipts |
| [Desktop comparison](verification-evidence/aps-redesign-20261114/comparison-desktop.jpg) · [mobile comparison](verification-evidence/aps-redesign-20261114/comparison-mobile.jpg) · [failure path](verification-evidence/aps-redesign-20261114/failure-path.jpg) · [topology](verification-evidence/aps-redesign-20261114/topology.jpg) | Historical captures of the earlier redesign |

Generated private/local receipts under `.harness/` and `artifacts/` are intentionally not public documentation. A fresh release requires its actual source, workflow, original artifact, browser result and reviewed screenshot bindings. Do not change an old receipt to make it describe new work.

When adding documentation, link it from this map, identify whether it is guidance, a technical reference or a dated record, and update the relevant entry point. Preserve historical filenames and evidence unless a deliberate migration retains provenance and links.
