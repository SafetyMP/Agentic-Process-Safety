// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { DispatchBoundaryLab } from './DispatchBoundaryLab.tsx';

afterEach(cleanup);

it('lets the engineer hold timing fixed and switch from a fresh quote to a changed quote or a missing result', () => {
  render(<DispatchBoundaryLab />);
  const probe = screen.getByRole('region', { name: 'Test the dispatch boundary' });
  const check = within(probe);
  const scenarios = check.getByRole('combobox', { name: 'Synthetic dispatch case' });
  expect(check.getByText('Hold — approval expired at dispatch')).toBeTruthy();
  fireEvent.change(scenarios, { target: { value: 'quote-replaced' } });
  expect(check.getByText('Hold — approved order changed')).toBeTruthy();
  fireEvent.change(scenarios, { target: { value: 'effect-unknown' } });
  expect(check.getAllByText('Reconcile — previous effect is unknown')).toHaveLength(2);
  expect(check.getByText(/A modeled eligibility result does not place or confirm an order/)).toBeTruthy();
});

it('binds the overview source trace to the chosen benchmark case', () => {
  render(<DispatchBoundaryLab/>);
  const trace = screen.getByRole('region', { name: 'Dispatch source trace' });
  expect(trace.textContent).toContain('hold → approval-expired-at-dispatch');
  fireEvent.change(screen.getByRole('combobox', { name: 'Synthetic dispatch case' }), { target: { value: 'missing-observation' } });
  expect(trace.textContent).toContain('dispatchAt = null');
  expect(trace.textContent).toContain('reconcile → dispatch-clock-unobserved-or-invalid');
});
