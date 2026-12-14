import { expect, it } from 'vitest';
import { runDesk } from './orderDesk.ts';
import { compareDispatch } from './dispatchReview.ts';

it('accounts for every decision, including suppressed investigations and duplicate-order handling', () => {
  for (const [policy, expected] of [
    ['entry', [6, 3, 2, 0, 0]],
    ['dispatch', [11, 0, 0, 0, 0]],
    ['stop', [5, 0, 0, 2, 4]],
  ] as const) {
    const { matches, candidate, pair, rows } = runDesk(policy);
    const totals = [matches, candidate.falseRelease, candidate.unresolvedRelease, candidate.falseHold, candidate.otherDifference];
    expect(totals).toEqual(expected);
    expect(totals.reduce((sum, count) => sum + count, 0)).toEqual(rows.length);
    expect(compareDispatch(JSON.parse(JSON.stringify(pair))).rows).toEqual(rows);
    expect(pair.baseline).toEqual(runDesk('entry').pair.baseline);
  }
});
