# APS documentation map

[Project README](../README.md) · [Test a purchasing rule](https://safetymp.github.io/Agentic-Process-Safety/#/study) · [Technical workspace](https://safetymp.github.io/Agentic-Process-Safety/#/overview)

## Start by intent

| Goal | Read first |
| --- | --- |
| Choose a rule for the purchasing agent | [Release simulator](guides/USER_GUIDE.md) · [Replay a pair of runs](DISPATCH_BOUNDARY_EVALUATION.md#compare-two-runs) |
| Compare an order before and after approval expires | [User guide](guides/USER_GUIDE.md) · [Decision models and receipts](reference/DECISION_MODELS.md) |
| Evaluate the investment or lead a discussion | [Business-case worksheet](guides/BUSINESS_CASE.md) · [Discussion prompts](guides/AUDIENCE_WALKTHROUGHS.md) |
| Identify research questions and limits | [Vision](guides/VISION.md) · [Dispatch study](DISPATCH_BOUNDARY_EVALUATION.md) |
| Run or modify APS | [Local setup](../README.md#run-locally) · [Development reference](guides/DEVELOPMENT_REFERENCE.md) · [Contributing](../.github/CONTRIBUTING.md) |
| Check a past release or research milestone | [Historical milestones, screenshots and integrity contracts](history/README.md) |

### Project information

- [Support](../.github/SUPPORT.md) · [Code of conduct](../.github/CODE_OF_CONDUCT.md) · [Security reporting](../.github/SECURITY.md)
- [Pull request template](../.github/PULL_REQUEST_TEMPLATE.md) · [Agent guide](../AGENTS.md) · [Citation metadata](../CITATION.cff)
- [Open-source readiness](maintenance/open-source-readiness.md) · [Search visibility](maintenance/SEO.md) · [Project images](assets/README.md) · [Release simulator](assets/order-desk.jpg)

## Research and implementation references

Follow the browser model or the separate research implementation. For a recorded run, check its source and assumptions before applying the findings elsewhere.

| Topic | Reference |
| --- | --- |
| Browser comparisons and session state | [Browser domain](../apps/aps-demo/src/domain/README.md) · [Frozen data and provenance](../apps/aps-demo/src/fixtures/README.md) |
| Phase 1 screening and human review | [HAZOP methodology](reference/METHODOLOGY.md) · [Engine architecture](reference/ARCHITECTURE.md) |
| Phase 2 gateway and policy workflow | [Governance architecture](reference/GOVERNANCE_ARCHITECTURE.md) · [Operations](reference/PHASE2_OPERATIONS.md) |
| Phase 3 experiments and verification | [Experiments](PHASE3_OPERATIONS.md) · [Dispatch evaluation](DISPATCH_BOUNDARY_EVALUATION.md) |
| Assumptions and proposed controls | [Threat model](reference/THREAT_MODEL.md) · [Traceability matrix](reference/TRACEABILITY_MATRIX.md) |
