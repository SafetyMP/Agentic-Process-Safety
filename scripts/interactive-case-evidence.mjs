// Reviewed contract for the public interactive purchasing case.
import assert from 'node:assert/strict';

export const interactiveRunnerPins = Object.freeze({
  'apps/aps-demo/scripts/audience-e2e.mjs': '882f57cd15931329863215e28613eb378703e4de48c97581ec9dc274017a7d4c',
  'package.json': 'c5a51cf36459d4401bf9c8d49cdb7b7a902aeb8bacfcc3dc0176f1f14fdb49c4',
});

export const interactiveChecks = Object.freeze([
  'purchasing rule comparison', 'changed-quote buyer handoff',
  'opening-and-scope', 'approval-boundary', 'investment-sensitivity', 'universal-decision',
  'implementation-workspace', 'chapter-return', 'legacy-bookmarks', 'responsive-themes',
  'static-guide', 'static-network',
]);
export const interactiveCaptures = Object.freeze([
  'case-opening', 'case-mobile-dark', 'approval-boundary', 'investment-sensitivity', 'case-decision',
  'implementation', 'implementation-mobile-light',
].map(name => `docs/screenshots/${name}.jpg`));

export function verifyInteractiveResult(result, reviewedChecks) {
  assert.deepEqual(reviewedChecks, interactiveChecks, 'Review all interactive case scenarios');
  assert.match(result.version, /^\d+\.\d+\.\d+\.\d+$/, 'Actual Chromium version');
  assert.deepEqual(result, {
    schema: 'aps-interactive-case-browser-1',
    status: 'passed', platform: 'linux', engine: 'chromium', version: result.version,
    prefix: '/agentic-process-safety/', experience: 'APS interactive purchasing case',
    checks: interactiveChecks, screenshots: interactiveCaptures, errors: [], violations: [],
  }, 'Complete interactive case browser result');
}
