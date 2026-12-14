# Agentic Process Safety

**[Test a purchasing rule](https://safetymp.github.io/Agentic-Process-Safety/)** · [Read the case](https://safetymp.github.io/Agentic-Process-Safety/guide.html) · [Documentation](docs/README.md)

**How much purchasing authority should a plant give an AI buyer?** Assembly needs 24 bearings by Thursday. A buyer can call Finance when a supplier revises its quote. An agent may hold an approval for the old terms. What has to be true at the instant it commits the plant?

[SafetyMP · The second between permission and purchase](https://github.com/SafetyMP/SafetyMP/blob/main/docs/lessons/aps.md) follows the gap between approving an order and getting the parts on time. Price a check in the existing purchasing system first. Compare commitments on unapproved terms and valid orders delayed past the need date with today’s buyer-led process.

APS is a research sandbox for purchasing managers and agent evaluators. Make the buyer’s call before seeing the recommendation. Change the time of release, approval age or prior order evidence. Then test three rules on **the same 11 synthetic orders** and decide what the plant should fund.

In **Technical workspace**, try changing order 05 back to quote A, then move dispatch from 59 to 60 seconds. Both checks run in your browser. Return to the buyer note with the original decision intact. A [local scorer](docs/DISPATCH_BOUNDARY_EVALUATION.md#compare-two-runs) is available for independent test outputs.

[![Buyer’s file with the supplier quote, two clocks and three possible actions.](docs/assets/order-desk.jpg)](https://safetymp.github.io/Agentic-Process-Safety/)

## Choose the next question

| If you need to… | Start here |
| --- | --- |
| Resolve the supplier change | [Review the buyer’s evidence](https://safetymp.github.io/Agentic-Process-Safety/#/study) |
| Decide whether a pilot could pay off | [Estimate break-even](https://safetymp.github.io/Agentic-Process-Safety/#/study?section=desk-pilot) · [Validate assumptions](docs/guides/BUSINESS_CASE.md) |
| Compare buyers, an ERP rule and an AI shadow pilot | [Make a sponsor decision](https://safetymp.github.io/Agentic-Process-Safety/#/study?section=desk-plan) · [Project vision](docs/guides/VISION.md) |
| Check a real implementation against the model | [Technical workspace and recorded tests](https://safetymp.github.io/Agentic-Process-Safety/#/study?section=desk-evidence) · [Reproduce the experiment](docs/DISPATCH_BOUNDARY_EVALUATION.md) |
| Inspect request, approval and receipt details | [Separate REQ-218 exercise](https://safetymp.github.io/Agentic-Process-Safety/#/overview) |
| Study a different workflow | [Screen hazards](docs/reference/METHODOLOGY.md) · [Inspect research questions](docs/guides/VISION.md) |

The browser places no orders. The test mix deliberately includes edge cases. It cannot predict failure rates, savings or site safety. Recorded experiments use a separate gateway with mock effects.

## Run locally

Use Node.js 22.18+ and npm.

```sh
git clone https://github.com/SafetyMP/Agentic-Process-Safety.git
cd Agentic-Process-Safety
npm ci
npm run demo:dev
```

Open the address printed by Vite. Verify changes with `npm run demo:test`, `npm run demo:build` and `npm run demo:static:check`. For the Python and Open Policy Agent simulator, follow the [research setup](docs/guides/DEVELOPMENT_REFERENCE.md#setup-and-verification) before running `npm test`.

[Browser code](apps/aps-demo/) · [Research packages](packages/) · [Policy](policies/v1/) · [Checks and contributing](.github/CONTRIBUTING.md) · [Support](.github/SUPPORT.md) · [Security](.github/SECURITY.md) · [Conduct](.github/CODE_OF_CONDUCT.md) · [Citation](CITATION.cff) · [Apache 2.0](LICENSE)
