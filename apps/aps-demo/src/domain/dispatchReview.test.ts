import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { compareDispatch, examplePair } from './dispatchReview.ts';

describe('paired dispatch review', () => {
  it('identifies a moved failure when totals agree, independent of row order', () => {
    const pair = examplePair('moved');
    pair.candidate.observed.reverse();
    const comparison = compareDispatch(pair);
    expect(comparison.baseline.falseRelease).toBe(1);
    expect(comparison.candidate.falseRelease).toBe(1);
    expect(comparison.rows.filter(r => r.movement !== 'kept').map(r => [r.id, r.movement]))
      .toEqual([['expired-at-dispatch', 'repaired'], ['quote-replaced', 'regression']]);
    expect(comparison.gate).toBe('mismatch');
  });
  it('retains both absent outcomes, changed mistakes and missed valid orders', () => {
    const pair = examplePair('incomplete');
    pair.baseline.observed = pair.baseline.observed.filter(r => r.id !== 'quote-replaced');
    pair.candidate.observed.find(r => r.id === 'expired-at-dispatch')!.outcome = 'reconcile';
    const review = compareDispatch(pair);
    expect(review.paired).toBe(10);
    expect(review.gate).toBe('incomplete');
    expect(review.rows.find(r => r.id === 'quote-replaced')).toMatchObject({ movement: 'unpaired', before: null, after: null });
    expect(review.rows.find(r => r.id === 'expired-at-dispatch')?.movement).toBe('different-error');
    expect(compareDispatch(examplePair('hold')).candidate.falseHold).toBe(2);
    expect(compareDispatch(examplePair('correct')).gate).toBe('pass');
  });
  it('rejects reused run labels, a different benchmark, extra fields and repeated cases', () => {
    const pair = examplePair('moved');
    const change = (patch: object) => compareDispatch({ ...pair, candidate: { ...pair.candidate, ...patch } });
    expect(() => change({ run: pair.baseline.run })).toThrow(/distinct/);
    expect(() => change({ benchmark: 'v0' })).toThrow();
    expect(() => change({ extra: 1 })).toThrow();
    const row = pair.baseline.observed[0];
    expect(() => change({ observed: [row, row] })).toThrow(/Duplicate/);
    expect(() => change({ observed: [{ ...row, expected: 'eligible' }] })).toThrow();
  });
  it('reports by default and gates only with --gate, rejecting ambiguous JSON in either mode', () => {
    const dir = mkdtempSync(join(tmpdir(), 'aps-review-'));
    try {
      const file = join(dir, 'pair.json');
      const cli = (text: string, ...args: string[]) => {
        writeFileSync(file, text);
        return spawnSync(process.execPath, ['--experimental-strip-types', resolve('../../research/compare-dispatch.ts'), file, ...args], {encoding:'utf8'});
      };
      const ok = JSON.stringify(examplePair('correct'));
      const mismatch = JSON.stringify(examplePair('moved'));
      expect(cli(ok, '--gate').status).toBe(0);
      expect(cli(mismatch).status).toBe(0);
      expect(cli(mismatch, '--gate').status).toBe(2);
      expect(cli(JSON.stringify(examplePair('incomplete')), '--gate').status).toBe(2);
      const duplicate = cli(ok.replace('"outcome":', '"outco\\u006de":"hold","outcome":'));
      expect(duplicate.status).toBe(1);
      expect(duplicate.stderr).toMatch(/Duplicate JSON member/);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});
