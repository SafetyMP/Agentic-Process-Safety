// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { downloadText } from '../download.ts';
import { orderTiming } from '../domain/orderTiming.ts';
import { OrderTiming } from './OrderTiming.tsx';

vi.mock('../download.ts', () => ({ downloadText: vi.fn() }));
afterEach(cleanup);

it('uses the recorded clock offsets without recasting an observed mock order as a hold', () => {
  expect(orderTiming.map(({ gateway, proposal }) => [
    gateway.recorded.admission_minus_expiry_s, gateway.recorded.effect_boundary_minus_expiry_s,
    gateway.recorded.decision, gateway.recorded.mock_adapter_executed, gateway.recorded.mock_orders,
    proposal.input.admittedAt, proposal.input.dispatchAt, proposal.decision.reason,
  ])).toEqual([
    [-1, 1, 'allow', true, 1, 59, 61, 'approval-expired-at-dispatch'],
    [-1, -1, 'allow', true, 1, 59, 59, 'modeled-prerequisites-satisfied'],
    [0, 0, 'deny', false, 0, 60, 60, 'approval-expired-at-admission'],
  ]);
});

it('hands the selected test and distinct hypothetical rule to the engineer', () => {
  render(<OrderTiming/>);
  expect(screen.getByText(/duplicate the purchase/)).toBeTruthy();
  fireEvent.click(screen.getByText('Engineering handoff and test inputs'));
  for (const row of orderTiming) {
    fireEvent.click(screen.getByRole('button', { name: row.label }));
    fireEvent.click(screen.getByRole('button', { name: 'Download timing comparison' }));
    const [text, name] = vi.mocked(downloadText).mock.lastCall!;
    expect(name).toBe('order-timing.json');
    expect(JSON.parse(text)).toEqual(row);
    expect(row.gateway.recorded.external_effect).toBe('not tested');
    expect(row.gateway.source).toContain(row.gateway.revision + '/research/probe_admission.py');
  }
  expect(screen.queryByText(/duplicate the purchase/)).toBeNull();
  expect(screen.getByText(/Return it to Finance/)).toBeTruthy();
  expect(screen.getByText('0 mock orders')).toBeTruthy();
});
