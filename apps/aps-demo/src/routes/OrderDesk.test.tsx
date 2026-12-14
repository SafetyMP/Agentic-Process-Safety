// @vitest-environment jsdom
import { useState } from 'react';
import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { OrderDesk } from './OrderDesk.tsx';

function Session({ technical = false }: { technical?: boolean }) {
  const [decision, decide] = useState<string | null>(null);
  return <OrderDesk technical={technical} openStudy={!!decision} decision={decision} onDecision={decide}/>;
}
afterEach(cleanup);
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const select = (name: string, value: string) => fireEvent.change(screen.getByRole('combobox', { name }), { target: { value } });
const text = (name: string) => screen.getByRole('region', { name }).textContent;

it('elicits a decision before advice and distinguishes the two deadlines from a duplicate risk', () => {
  render(<Session/>);
  expect(screen.queryByRole('status')).toBeNull();
  expect(screen.queryByRole('region', { name: 'Buyer note' })).toBeNull();
  click('Continue checking the approved terms');
  expect(text('What did Finance authorize?')).toContain('unsupported commitment');
  select('Evidence to compare', 'unchanged');
  expect(screen.queryByRole('status')).toBeNull();
  click('Continue checking the approved terms');
  expect(text('Buyer note')).toContain('within its window');
  click('14:05');
  expect(screen.queryByRole('region', { name: 'Buyer note' })).toBeNull();
  click('Hold for fresh approval');
  expect(text('Buyer note')).toContain('expired at 14:05. Finance approval fresh at 59s');
  click('13:55');
  click('60s');
  click('Hold for fresh approval');
  expect(text('Buyer note')).toContain('within its window at 13:55. Finance approval expired at 60s');
  select('Evidence to compare', 'unknown');
  click('Hold for fresh approval');
  expect(text('What did Finance authorize?')).toContain('Fresh approval alone could lead to a duplicate');
});

it('tests a copy without overwriting the original handoff, score, stock or sponsor decision', () => {
  render(<Session technical/>);
  click('Hold for fresh approval');
  click('Recheck before sending');
  click('24 reserved');
  click('Test AI in shadow mode');
  const note = text('Selected order handoff');
  const score = screen.getByRole('status').textContent;
  expect(note).toContain('Order 05 · 24 reserved');
  select('Dispatch quote', 'quote-A/24/revision-1');
  expect(text('Recomputed decisions')).toContain('modeled-prerequisites-satisfied');
  select('Dispatch time', '60');
  expect(text('Recomputed decisions')).toContain('approval-expired-at-dispatch');
  select('Prior commitment', 'unknown');
  expect(text('Recomputed decisions')).toContain('prior-effect-unknown');
  click('Reset technical inputs');
  expect(text('Recomputed decisions')).toContain('subject-changed-before-dispatch');
  expect(text('Selected order handoff')).toBe(note);
  expect(screen.getByRole('status').textContent).toBe(score);
  expect(text('Should the plant delegate purchasing to AI?')).toContain('verify allocation');
  click(/^Order 09,/);
  expect(text('Selected order handoff')).toContain('Stock unconfirmed');
  expect(text('Recomputed decisions')).toContain('prior-effect-recorded');
});

it('ties the sponsor decision to live purchasing outcomes and keeps the SafetyMP story optional', () => {
  render(<Session/>);
  click('Hold for fresh approval');
  click('Add an ERP rule');
  const plan = text('Should the plant delegate purchasing to AI?');
  expect(plan).toContain('protects price and delivery at lower cost');
  expect(plan).toContain('valid orders held past the need date');
  expect(plan).toContain('purchasing lead');
  const link = screen.getByRole('link', { name: /SafetyMP · The second between permission and purchase/ });
  expect(link.getAttribute('href')).toBe('https://github.com/SafetyMP/SafetyMP/blob/main/docs/lessons/aps.md');
  expect(link.getAttribute('target')).toBe('_blank');
  expect(link.getAttribute('rel')).toBe('noopener noreferrer');
});

it('traces the edited attempt into the model and links the separate research implementation', () => {
  render(<Session technical/>);
  click('Hold for fresh approval');
  const trace = screen.getByRole('region', { name: 'Dispatch source trace' });
  const repo = 'https://github.com/SafetyMP/Agentic-Process-Safety';
  const links = [...trace.querySelectorAll('a')];
  expect(links.map(a => a.getAttribute('href'))).toEqual([repo, ...[
    'apps/aps-demo/src/domain/dispatchBoundary.ts',
    'apps/aps-demo/src/domain/dispatchBoundary.test.ts',
    'research/probe_admission.py',
    'policies/v1/procurement.rego',
    'tests/test_purchase_expiry.py',
  ].map(path => repo + '/blob/main/' + path)]);
  for (const link of links) {
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener noreferrer');
  }
  select('Dispatch quote', 'quote-A/24/revision-1');
  select('Dispatch time', '60');
  expect(trace.textContent).toContain('dispatchAt = 60 · expiresAt = 60');
  expect(trace.textContent).toContain('hold → approval-expired-at-dispatch');
  select('Prior commitment', 'unknown');
  expect(trace.textContent).toContain('reconcile → prior-effect-unknown');
  click('Reset technical inputs');
  expect(trace.textContent).toContain('hold → subject-changed-before-dispatch');
});

it('keeps the full funding decision and timing comparison independent of the opt-in technical trace', () => {
  const view = render(<Session/>);
  click('Hold for fresh approval');
  click('Recheck before sending');
  click('24 reserved');
  click('Test AI in shadow mode');
  click('No wait');
  expect(text('Can an approved order go out too late?')).toContain('Eligible');
  expect(screen.queryByRole('region', { name: 'Dispatch source trace' })).toBeNull();
  expect(screen.queryByRole('region', { name: 'Selected run' })).toBeNull();
  expect(screen.queryByText('Engineering handoff and test inputs')).toBeNull();
  view.rerender(<Session technical/>);
  select('Prior commitment', 'unknown');
  expect(text('Dispatch source trace')).toContain('prior-effect-unknown');
  view.rerender(<Session/>);
  expect(screen.queryByRole('region', { name: 'Recomputed decisions' })).toBeNull();
  expect(text('Selected order handoff')).toContain('24 reserved');
  expect(text('Should the plant delegate purchasing to AI?')).toContain('Buyers alone release orders');
  view.rerender(<Session technical/>);
  expect(text('Dispatch source trace')).toContain('prior-effect-unknown');
});

it('keeps trial edits and hazard filters separate from the selected buyer case', () => {
  const view = render(<Session/>);
  click('Hold for fresh approval');
  const buyer = text('Selected order handoff');
  expect(screen.queryByRole('region', { name: 'Workflow audit' })).toBeNull();
  view.rerender(<Session technical/>);
  expect(text('Recorded final calls')).toContain('saved result');
  fireEvent.click(screen.getByLabelText('Flip the executed flag'));
  expect(text('Consistency check')).toContain('Conflicting receipt flags');
  fireEvent.click(screen.getByLabelText('Change the case digest'));
  expect(text('Consistency check')).toContain('Comparison blocked');
  click('Reset audit');
  expect(text('Consistency check')).toContain('Compatible receipt flags');
  click('Trace control gaps');
  select('Workflow node', 'finance');
  expect(text('Hazard findings')).toContain('No candidates meet both filters');
  select('Workflow node', 'orchestrator');
  expect(text('Hazard findings')).toContain('GAP-CONFLICTING_OBJECTIVES');
  click('Compare goal_conflict');
  expect(text('Consistency check')).toContain('deny');
  select('Recorded fault', 'gateway_outage');
  expect(text('Consistency check')).toContain('No receipt rule');
  view.rerender(<Session/>);
  expect(text('Selected order handoff')).toBe(buyer);
});
