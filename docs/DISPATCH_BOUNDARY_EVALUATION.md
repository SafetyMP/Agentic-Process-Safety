# Dispatch-boundary evaluation: approval that survives the wait

**Design decision:** keep APS a tool for evaluating controls against the same workflow, not another approval runtime. Judge an approach by whether it distinguishes an invalid dispatch, valid delayed work, and an uncertain prior effect. Provide a small runnable case set and a scorer for results from outside APS. Do not claim that matching a fixture suite secures real procurement.

## Why the public projects change the redesign

| Public project | What is already there | Implication for APS |
| --- | --- | --- |
| OpenAI Agents SDK | Tool-level approvals can interrupt a run, serialize its state and resume after a person decides. The pinned guide also distinguishes call-level and sticky scope.[1] | A human approval button and durable run continuation are not the APS product. Evaluate whether the resumed workflow checks the prerequisites for the action that is actually about to run. |
| Google Agentic Payments Protocol (AP2) | The specification discusses separately signed checkout and payment mandates and a trusted signing surface.[2] | Do not build payments or claim invention of exact consent. Take an already bound subject as input; test whether the subject presented at dispatch still matches. The synthetic key is not a cryptographic digest or mandate. |
| mctl-agents | A public change documents leaving a margin before approval expiry, resolving final-read states including spent or expired, and treating the gap between consumption and effect distinctly.[4] | A fresh-at-use check and distinctions between approval and effect are existing practice. The candidate contribution is a replay/counterexample set usable across controls, not a unique runtime capability. |
| UK AISI Inspect | Provides evaluation infrastructure with tool use, multistep interactions and extensible scoring.[3] | Publish deterministic case data and a neutral result contract that an evaluation harness can consume. Do not build another generalized eval platform. |

These are dated, pinned source comparisons. They do not say that any peer passed or failed these cases. The external-result scorer has been exercised with a controlled record, not an OpenAI, AP2, mctl, or Inspect run.

## What was measured in the existing code

The frozen gateway samples time inside its admission transaction and evaluates through OPA before invoking its mock adapter.[5] The executable probe advances the synthetic clock once after OPA has evaluated, with a disposable SQLite store and ephemeral key. No policy edits, actual delay, external connectors or real orders are involved. It verifies the receipt chain and checks mock order state. The probe is not a timing guarantee about a live provider.

| Real frozen gateway probe | Admission relative to expiry | Mock-effect boundary relative to expiry | Result |
| --- | --- | --- | --- |
| Positive control | 1 second before | 1 second before | Allow; one simulated order |
| Boundary control | At expiry | At expiry | Deny; no simulated order |
| Advance logical clock after OPA | 1 second before | 1 second after | Allow; one simulated order |

Reproduce from the repository root with the dependencies installed as described in the README:

```sh
PYTHONPATH=packages/engine:packages/governance .venv/bin/python research/probe_admission.py
```

Interpretation: the observed allow and mock order establish an admission-time limitation in this synthetic run. The historical receipt is not relabeled as external success or as proof of a dispatch-time recheck. No frozen research path, manifest, policy, or historical fixture was changed.

## What is new in the evaluation

```sh
node --experimental-strip-types research/dispatch-benchmark.ts
```

The JSON includes the inputs, authored targets and decisions from two deliberately narrow modeled policies. Both distinguish unknown and already recorded previous effects. The admission-only model checks the bound subject and expiry at entry. Dispatch recheck also requires the dispatch subject and a usable observation of dispatch time. The models do not replace the real OPA gateway; they omit concurrency, payment, inventory, supplier side effects, identity and proof of source integrity.

Against the eleven authored cases, admission-only marked three held cases eligible and marked two cases eligible despite unresolved evidence; recheck marked none eligible in either class. Neither held a valid case in this corpus. This is a regression check on constructed cases, not observed market performance. Eligibility means the hypothetical prerequisites passed, not that an order ran.

To compare another implementation, export one JSON array of records like `[{"id":"valid-quick","outcome":"eligible"}]`. Use the IDs and inputs emitted by the benchmark; outcome is one of `eligible`, `hold`, `reconcile`, or `already-recorded`. Map the real implementation’s observations without filling in missing cases. Call `node --experimental-strip-types research/dispatch-benchmark.ts --observed FILE.json` to score. Unobserved cases are counted separately. Bad IDs and duplicate rows fail instead of biasing the score. The shared technical demo lets reviewers inspect the two model decisions for the same inputs.

## What would falsify the value proposition

- Run exported, held-out cases through an existing approval workflow and a locally instrumented implementation. A good provider-native approval workflow may already make every distinction and cost less to maintain. If so, integrate or publish the fixtures rather than extending APS into an approval gateway.
- Measure true valid completion and reviewer effort separately from blocked simulated dispatches. A tool that holds every request does not win. Unexpected holds, unknown observations, unresolved earlier effects and setup work remain visible.
- Before any real supplier integration, require validation with independent dispatch/provider records, revocation and expiry at the effect point, and permission for the integration. A sandbox check supplies none of that authority.

## Sources

[1] https://github.com/openai/openai-agents-python/blob/0b61afb89e726bc9d9e45b6a4d6299d4020a9b6e/docs/human_in_the_loop.md — openai/openai-agents-python
    > "pause agent execution until a person approves or rejects sensitive tool calls"
[2] https://github.com/google-agentic-commerce/AP2/blob/e1ea56db72a6385bce3e5c1112b3a56ce60acb43/docs/ap2/specification.md — google-agentic-commerce/AP2
    > "uses a Trusted Surface to obtain signed Checkout and Payment Mandates"
[3] https://github.com/UKGovernmentBEIS/inspect_ai/blob/7c13d261098a6e13254e0558b15d09fee7f1259f/README.md — UKGovernmentBEIS/inspect_ai
    > "facilities for prompt engineering, tool usage, multi-turn dialog, and model graded evaluations"
[4] https://github.com/mctlhq/mctl-agents/commit/11709ccd143bc09b54f2050633f4ddbf69f66766 — mctlhq/mctl-agents at the consume boundary
    > "The wait now ends CONSUME_MARGIN_SECONDS (5 min) before the receipt's expires_at"
[5] https://github.com/SafetyMP/Agentic-Process-Safety/blob/011f89d9a4a98b44ce0b0a999c6a0685a7dc711e/packages/governance/aps_governance/gateway.py — APS frozen gateway
    > "Execution happens under this transaction."
