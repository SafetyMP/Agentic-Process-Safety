import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { experiment, workload } from '../data.ts';
import { faults, filterRegister, inspectTrials, matchTrials, receiptProjection, register } from './evidenceAudit.ts';

it('matches the local research command on all ten recorded inputs', () => {
  const cli = resolve(import.meta.dirname, '../../../../research/aps.mjs');
  expect(faults).toHaveLength(10);
  for (const fault of faults) {
    const actual = JSON.parse(execFileSync(process.execPath, [cli, 'fault', fault], { encoding: 'utf8' }));
    const review = inspectTrials(fault);
    expect(review.issue).toBeNull();
    expect(review.rows).toEqual(actual.rows);
    expect(review.flags).toBe(fault === 'gateway_outage' ? 'unavailable' : 'compatible');
  }
});

it('refuses to compare a partial, repeated or differently identified input', () => {
  const item = workload.cases[0];
  const records = experiment.trials.filter(t => t.case_id === item.id);
  expect(matchTrials(item, records, 'different').issue).toBe('Workload digest mismatch');
  expect(matchTrials(item, records.slice(1), workload.digest).rows).toEqual([]);
  expect(matchTrials(item, [...records, records[0]], workload.digest).rows).toEqual([]);
  expect(inspectTrials('duplicate_action', true).issue).toBe('Case digest mismatch in C');
  expect(inspectTrials('duplicate_action', true).rows).toEqual([]);
});

it('separates a three-field projection from authentication and preserves the records', () => {
  const original = inspectTrials('duplicate_action');
  expect(original.rows.map(r => [r.finalCall.executed, r.finalCall.cached])).toEqual([[true, false], [true, false], [false, true]]);
  expect(inspectTrials('duplicate_action', false, true).flags).toBe('conflict');
  expect(inspectTrials('duplicate_action')).toEqual(original);
  for (const decision of ['allow', 'deny', 'review_required']) {
    for (const executed of [true, false]) for (const cached of [true, false]) {
      const consistent = decision === 'allow' ? executed !== cached : !executed;
      expect(receiptProjection({ decision, executed, cached })).toBe(consistent ? 'compatible' : 'conflict');
    }
  }
});

it('joins by ID and distinguishes a control gap from a candidate without a proposal', () => {
  expect(register).toHaveLength(96);
  expect(filterRegister('unlinked', '')).toHaveLength(80);
  expect(filterRegister('proposed', '')).toHaveLength(16);
  expect(filterRegister('gap', '')).toHaveLength(5);
  expect(filterRegister('mapped', '')).toHaveLength(11);
  expect(filterRegister('gap', 'finance')).toHaveLength(0);
  const gap = filterRegister('gap', 'orchestrator')[0];
  expect(gap.proposal?.controls[0].id).toBe('GAP-CONFLICTING_OBJECTIVES');
  expect(gap.faults).toEqual(['goal_conflict']);
  expect(register.find(r => r.faults.includes('duplicate_action'))?.proposal?.controls.map(c => c.id)).toContain('CTL-REPLAY');
});
