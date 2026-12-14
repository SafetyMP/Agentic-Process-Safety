import { runDispatchBenchmark, type Outcome } from './dispatchBoundary.ts';
import { compareDispatch } from './dispatchReview.ts';

export const controls = [
  ['entry', 'Check at entry', 'Trust the quote and approval seen when the agent starts.'],
  ['dispatch', 'Recheck before sending', 'Verify the same quote and approval again at release.'],
  ['stop', 'Hold every order', 'Stop automation and queue every request for review.'],
] as const;
export type Control = typeof controls[number][0];

export function runDesk(control: Control) {
  const { benchmark, cases } = runDispatchBenchmark();
  function simulate(run: string, policy: Control) {
    const observed = cases.map(({ id, admissionResult, recheckResult }) => {
      const outcome: Outcome = policy === 'stop' ? 'hold'
        : policy === 'entry' ? admissionResult.status : recheckResult.status;
      return { id, outcome };
    });
    return { benchmark, run, observed };
  }
  const pair = { baseline: simulate('entry-baseline', 'entry'), candidate: simulate('model-' + control, control) };
  const result = compareDispatch(pair);
  return { ...result, pair, matches: result.rows.filter(row => row.expected === row.after).length };
}
