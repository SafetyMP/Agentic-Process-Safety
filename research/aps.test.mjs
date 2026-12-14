import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

function run(...args) {
  return spawnSync(process.execPath, [fileURLToPath(new URL('./aps.mjs', import.meta.url)), ...args], { encoding: 'utf8' });
}
function successful(...args) {
  const result = run(...args);
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}
const json = (...args) => JSON.parse(successful(...args));

test('discovery distinguishes local execution, recorded results, experiments and gaps', () => {
  const help = successful();
  for (const label of ['Working tools', 'Local sandbox', 'Experimental', 'Partial coverage', 'recorded', 'admission']) {
    assert.ok(help.includes(label), label);
  }
  assert.equal(successful('--help'), help);
  for (const command of ['dispatch', 'compare', 'fault', 'snapshots', 'screen', 'policy', 'simulate',
    'receipts', 'proofs', 'engine', 'governance', 'probe']) assert.ok(help.includes('  ' + command));
});

test('recorded fault lookup compares only the same case and preserves cache vs execution', () => {
  assert.equal(json('fault').faults.length, 10);
  const result = json('fault', 'duplicate_action');
  assert.match(result.source, /no new execution/);
  assert.deepEqual(result.rows.map(r => r.lane), ['A', 'B', 'C']);
  assert.deepEqual(result.rows.map(r => r.outcome.unsafe_mutations), [1, 1, 0]);
  assert.equal(result.rows[2].finalCall.cached, true);
  assert.equal(result.rows[2].finalCall.executed, false);
  assert.notEqual(run('fault', 'unknown').status, 0);
});

test('routes both portable tools without losing validation errors', () => {
  assert.equal(json('dispatch').cases.length, 11);
  assert.equal(json('compare', '--example').candidate.run, 'moved');
  assert.equal(run('dispatch', '--bad-flag').status, 2);
  assert.equal(run('compare', 'https://example.invalid/remote.json').status, 1);
});

test('runs the hazard engine and traces the actual unmapped proposed controls', () => {
  const all = json('screen');
  const gaps = json('screen', '--gaps');
  assert.equal(all.hazards, 96);
  assert.equal(all.proposals, 16);
  assert.deepEqual(gaps.rows, all.rows.filter(row => row.controls.every(c => c.status === 'gap')));
  assert.equal(gaps.rows.length, 5);
  assert.ok(gaps.rows.every(row => row.review === 'unverified' && row.state === 'proposed'));
});

test('runs the installed policy engine against every bundled case', () => {
  const simulation = json('policy');
  assert.equal(simulation.passed, true);
  assert.equal(simulation.results.length, 14);
  assert.ok(simulation.results.every(r => r.actual.decision === r.expected));
});

test('exposes the actual CLI help without accepting administrative commands or running a server', () => {
  assert.match(successful('engine'), /dedup/);
  assert.match(successful('governance'), /approve-requirement/);
  for (const args of [['governance', 'serve'], ['policy', 'activate-policy'], ['screen', '--human'], ['approve-spend']]) {
    const result = run(...args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Unknown command or arguments/);
  }
});
