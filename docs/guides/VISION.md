# APS vision and research questions

Agentic Process Safety (APS) starts with a job a site already does. The site must get the right parts to the assembly line by their need date and buy them under current authority. The bearings case follows the buyer-led process from a request for material to receipt. Readers then examine what a purchasing agent inherits from earlier handoffs, what can change while it waits, and how to find out whether the site has a problem worth addressing. [Read the case](https://safetymp.github.io/Agentic-Process-Safety/#/study?section=desk-order)

## Where APS fits

The [OpenAI Agents SDK](https://github.com/openai/openai-agents-python/blob/main/docs/human_in_the_loop.md) provides interruption and resumption for human approval. [Inspect AI](https://github.com/UKGovernmentBEIS/inspect_ai) provides a general evaluation framework. APS offers a procurement-specific test that teams can reuse alongside such tools. The [release simulator](USER_GUIDE.md) keeps order inputs fixed, compares early approval with a second check, and accounts separately for missing evidence, valid orders delayed and unresolved earlier purchases. Its [scorer](../reference/DISPATCH_BOUNDARY_EVALUATION.md#compare-two-runs) accepts paired outcomes from other implementations. No integration or comparative performance advantage is implied.

## One case, one recommendation

Change the rule and compare dispatch against the original approval on the same orders. Check whether the planner has enough stock, vary the assumed hold rate and see when a proposed agent could cover its first-year costs. The same question closes the case for every reader. Would you keep the current process, add an approval rule or run a shadow pilot? The three alternatives carry different costs and leave different questions for the site to answer. [Sponsor decision](https://safetymp.github.io/Agentic-Process-Safety/#/study?section=desk-plan) · [Investment assumptions and sources](BUSINESS_CASE.md) · [Discussion prompts](AUDIENCE_WALKTHROUGHS.md)

## Where the research begins

The underlying question is **what must still be true when an agent acts?** In a hazard and operability (HAZOP) study, the guide word LATE prompts the team to examine what may have expired while the order waited. The source scenario concerns a supplier quote. The browser example tests a related condition, the age of finance approval. Both questions matter at purchase.

The IT workspace lets an engineer inspect the approval contract, compare two recorded purchase calls and trace the associated controls to the research repository. Its boundary tests connect a policy decision with the adapter effect and receipt. [IT workspace](https://safetymp.github.io/Agentic-Process-Safety/#/overview) · [User guide](USER_GUIDE.md)

## Three kinds of evidence, three responsibilities

| Layer | Responsibility | Limit |
| --- | --- | --- |
| Browser illustration | Explain fixed model behavior with retained, comparable inputs | Does not execute the research gateway or demonstrate a real-world outcome |
| Research implementation and frozen records | Make synthetic experiments and their source lineage inspectable | Finite trials and incomplete measurements cannot establish broad effectiveness |
| Human reasoning | State the proposed next action, evidence, assumptions and unresolved questions | Recording a position does not verify it or grant authority |

The [HAZOP methodology](../reference/METHODOLOGY.md), [gateway architecture](../reference/GOVERNANCE_ARCHITECTURE.md) and [threat model](../reference/THREAT_MODEL.md) describe the underlying research contracts. Those contracts remain distinct from the browser's teaching model.

## Questions still to answer

1. **Understanding:** does the guided experience help a newcomer explain the causal path, identify the decisive condition, distinguish illustration from recorded evidence, and name a residual gap?
2. **Analysis quality:** does HAZOP-assisted review identify additional applicable hazards or improve reasoning compared with an equal-information alternative at an acceptable review cost?
3. **Control trade-offs:** under what stated workload and trust assumptions do particular controls prevent invalid actions while leaving a workable route to completion?
4. **Human judgment:** what evidence and accountable review are needed to resolve conflicting objectives or justify a new attempt?

The existing interface and automated tests do not answer these empirical questions. Comprehension needs observation of people using the experience. Method comparisons need a fair protocol, independent assessment and preserved counterexamples. Recorded counts should retain their denominators and missing measurements; clicks, completion rates or model confidence alone are insufficient evidence of better judgment.

## Direction for future work

The next useful work is to evaluate comprehension, improve the explanation of residual business questions, and expand case coverage only where source evidence and semantics support it. Richer recovery or objective arbitration would need explicit state, authority and evidence contracts before becoming an interactive outcome. Broader domain examples should make their assumptions and limits as clear as the procurement case.

These are research directions, not scheduled features or promises. Contributions should identify the concrete question, intended behavior, meaningful checks and remaining uncertainty. See [Contributing](../../.github/CONTRIBUTING.md).

APS provides no safety certification or production protection. Its value today is an inspectable conversation about conditions, consequences, controls and evidence—not a claim that a particular method or control bundle makes agent systems safe.
