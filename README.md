# Agentic Process Safety

**[Test a purchasing rule](https://safetymp.github.io/Agentic-Process-Safety/)** · [Read the case](https://safetymp.github.io/Agentic-Process-Safety/guide.html) · [Documentation](docs/README.md)

**What must still be true when an AI agent acts?** A plant needs 24 bearings by Thursday. A purchasing agent may commit the plant to a revised quote after Finance approved the original. Holding every order also has a cost. Which rule catches the change and lets valid orders through?

APS is a research sandbox for purchasing managers and agent evaluators. Run three rules on **the same 11 synthetic orders**. Select order 05 to see why a fresh approval can still be wrong. Export the modeled decisions and use the [local scorer](docs/DISPATCH_BOUNDARY_EVALUATION.md#compare-two-runs) to compare your own test outputs.

[![Purchasing rule simulator showing three invalid orders allowed by an entry check.](docs/assets/order-desk.jpg)](https://safetymp.github.io/Agentic-Process-Safety/)

## Choose the next question

| If you need to… | Start here |
| --- | --- |
| Resolve the supplier change | [Review the buyer’s evidence](https://safetymp.github.io/Agentic-Process-Safety/#/study?section=desk-order) |
| Decide whether a pilot could pay off | [Estimate break-even](https://safetymp.github.io/Agentic-Process-Safety/#/study?section=desk-pilot) · [Validate assumptions](docs/guides/BUSINESS_CASE.md) |
| Compare buyers, an ERP rule and an AI shadow pilot | [Make a sponsor decision](https://safetymp.github.io/Agentic-Process-Safety/#/study?section=desk-plan) · [Project vision](docs/guides/VISION.md) |
| Check a real implementation against the model | [Recorded gateway tests](https://safetymp.github.io/Agentic-Process-Safety/#/study?section=desk-evidence) · [Reproduce the experiment](docs/DISPATCH_BOUNDARY_EVALUATION.md) |
| Inspect request, approval and receipt details | [Technical workspace](https://safetymp.github.io/Agentic-Process-Safety/#/overview) |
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
