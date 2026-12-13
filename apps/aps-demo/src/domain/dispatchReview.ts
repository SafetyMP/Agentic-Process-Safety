import { runDispatchBenchmark, scoreExternal, type Outcome } from './dispatchBoundary.ts';

const suite = runDispatchBenchmark();
type Observation = { id: string; outcome: Outcome };
type Run = { benchmark: string; run: string; observed: Observation[] };

function record(value: unknown, fields: string[]): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === fields.length
    && fields.every(field => Object.hasOwn(value, field));
}

function readRun(value: unknown) {
  if (!record(value, ['benchmark', 'run', 'observed']) || value.benchmark !== suite.benchmark)
    throw new Error('Both runs must name ' + suite.benchmark + ' and supply only run and observed alongside it.');
  if (typeof value.run !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/.test(value.run))
    throw new Error('Use a short, non-sensitive run ID.');
  if (!Array.isArray(value.observed) || !value.observed.every(row => record(row, ['id', 'outcome'])))
    throw new Error('Supply an observed list with only id and outcome on each row.');
  // Reuse the v1 scorer's validation, including case identity and uniqueness.
  const counts = scoreExternal(value.observed);
  const outcomes = new Map((value.observed as Observation[]).map(row => [row.id, row.outcome]));
  return { name: value.run, counts, outcomes };
}

function movement(expected: Outcome, before: Outcome | null, after: Outcome | null) {
  if (before === null || after === null) return 'unpaired';
  if (before === expected) return after === expected ? 'kept' : 'regression';
  if (after === expected) return 'repaired';
  return before === after ? 'persistent' : 'different-error';
}

/** Use only the fixed suite for inputs and targets. Never impute a missing run result. */
export function compareDispatch(value: unknown) {
  if (!record(value, ['baseline', 'candidate'])) throw new Error('Supply exactly baseline and candidate.');
  const baseline = readRun(value.baseline), candidate = readRun(value.candidate);
  if (baseline.name === candidate.name) throw new Error('Use distinct run IDs.');
  const rows = suite.cases.map(({ id, label, input, expected }) => {
    const before = baseline.outcomes.get(id) ?? null;
    const after = candidate.outcomes.get(id) ?? null;
    return { id, label, input, expected, before, after, movement: movement(expected, before, after) } as const;
  });
  const paired = rows.filter(row => row.movement !== 'unpaired').length;
  const complete = paired === rows.length;
  const gate = !complete ? 'incomplete' : rows.every(row => row.after === row.expected) ? 'pass' : 'mismatch';
  return {
    benchmark: suite.benchmark, baseline: { run: baseline.name, ...baseline.counts },
    candidate: { run: candidate.name, ...candidate.counts }, paired, gate, rows,
  } as const;
}

export const variants = {
  moved: 'Expiry fixed, quote missed',
  incomplete: 'Quote result missing',
  hold: 'Every order on hold',
  correct: 'All targets matched',
};

/** Authored teaching examples only. External comparisons never use these observations. */
export function examplePair(variant: keyof typeof variants) {
  function run(name: string, choose: (id: string, expected: Outcome) => Outcome | null): Run {
    const observed = suite.cases.flatMap(({ id, expected }) => {
      const outcome = choose(id, expected);
      return outcome === null ? [] : [{ id, outcome }];
    });
    return { benchmark: suite.benchmark, run: name, observed };
  }
  return {
    baseline: run('original', (id, expected) => id === 'expired-at-dispatch' ? 'eligible' : expected),
    candidate: run(variant, (id, expected) => {
      if (variant === 'hold') return 'hold';
      if (id === 'quote-replaced') {
        if (variant === 'moved') return 'eligible';
        if (variant === 'incomplete') return null;
      }
      return expected;
    }),
  };
}
