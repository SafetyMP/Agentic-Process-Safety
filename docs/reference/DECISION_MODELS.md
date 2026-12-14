# Purchase decisions and receipts

[Documentation](../README.md) · [Try the case](../guides/USER_GUIDE.md) · [Gateway operations](PHASE2_OPERATIONS.md)

## Purchasing simulator

The opening [rule comparison](../../apps/aps-demo/src/domain/orderDesk.ts) runs the [dispatch benchmark](DISPATCH_BOUNDARY_EVALUATION.md) and passes the resulting pair into the same scorer as the local comparison command. The blanket hold always returns a hold, even when investigation or duplicate suppression is expected. The [regression test](../../apps/aps-demo/src/domain/orderDesk.test.ts) accounts for each of the eleven cases. The Lean approval results below apply separately to the timing exhibit.

## Browser decisions

The browser evaluator reads its ordered control bundles, failure outcomes and approval lifetime from [the Lean case model](../../research/lean/CaseControls.lean). For any list of controls, Lean proves that release requires every listed control to pass. Applied to the enhanced bundle, an approval aged 60 logical seconds or more cannot release an order. The conventional bundle depends only on tool authority and spend. The case editor tests every accepted age from 0 through 120 against the actual order projections.

For example, an order released at 14:05 with 59-second-old approval can pass the approval check after the supplier’s 14:00 quote deadline. The check establishes one fact about finance approval. The buyer still needs to verify terms and stock.

## Signed gateway receipts

The Phase 2 artifact verifier authenticates each signed receipt and compares its decision, execution flag and cache flag with the [Lean receipt model](../../research/lean/ReceiptEffects.lean). An executed action requires a fresh allow. An allowed cache hit records no new execution. A denial or review can report a cache match but must record no execution. An allow requires a non-null result hash. Denials and reviews require the hash of null. The verifier also compares the final signed result hash, actor and action with the exported simulation state and last event. The fixture check applies the same flag rules to published authorization decisions. The study’s injected pre-dispatch failures must record neither execution nor a cache hit. Establishing actual external effects requires independent evidence. [Evidence verifier](../../scripts/verify_receipt_evidence.py)

The [event model](../../research/lean/ExportEvents.lean) requires equal counts of exported events and eligible worker receipts. Each pair must agree on actor, action, version and task in sequence. A delegation receipt does not emit a worker event.

## Check the implementation

Run from the repository root with Elan and the [browser prerequisites](../guides/DEVELOPMENT_REFERENCE.md#current-development-workflow) installed.

```sh
./scripts/check-lean.sh
npm ci
npm run demo:test
```

The [Lean check](../../scripts/check-lean.sh) compares generated TypeScript and JSON rules with their committed versions. The browser tests exercise the adapter. Neither check establishes whether real inventory, supplier terms or request details are accurate.
