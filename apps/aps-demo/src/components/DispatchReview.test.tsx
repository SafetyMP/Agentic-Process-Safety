// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { DispatchReview } from './DispatchReview.tsx';

afterEach(cleanup);

it('describes both changed cases, then inspects all pairs in place', () => {
  render(<DispatchReview/>);
  const select = screen.getByRole('combobox', { name: 'Candidate run' });
  expect(screen.getByRole('status').textContent).toContain('Incorrect releases 1 → 1');
  expect(screen.getByText('Fixed')).toBeTruthy();
  expect(screen.getByText('New error')).toBeTruthy();
  fireEvent.change(select, { target: { value: 'incomplete' } });
  expect(screen.getByRole('status').textContent).toContain('10 of 11 paired');
  fireEvent.click(screen.getByText('Inspect all 11 pairs'));
  const pairs = screen.getByRole('list', { name: 'Original and candidate results' });
  expect(pairs.children).toHaveLength(11);
  expect(pairs.textContent).toContain('Candidate unobserved');
  fireEvent.change(select, { target: { value: 'correct' } });
  expect(pairs.textContent).not.toContain('Candidate unobserved');
});
