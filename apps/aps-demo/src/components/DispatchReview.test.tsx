// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { downloadText } from '../download.ts';
import { compareDispatch } from '../domain/dispatchReview.ts';
import { DispatchReview } from './DispatchReview.tsx';

vi.mock('../download.ts', () => ({ downloadText: vi.fn() }));
afterEach(cleanup);

it('describes both changed cases, then exports the currently selected inputs for replay', () => {
  render(<DispatchReview/>);
  const select = screen.getByRole('combobox', { name: 'Candidate run' });
  expect(screen.getByRole('status').textContent).toContain('Incorrect releases 1 → 1');
  expect(screen.getByText('Fixed')).toBeTruthy();
  expect(screen.getByText('New error')).toBeTruthy();
  fireEvent.change(select, { target: { value: 'incomplete' } });
  expect(screen.getByRole('status').textContent).toContain('10 of 11 paired');
  fireEvent.click(screen.getByRole('button', { name: 'Download paired review' }));
  const [text, filename] = vi.mocked(downloadText).mock.calls[0];
  expect(filename).toBe('dispatch-runs.json');
  expect(compareDispatch(JSON.parse(text)).gate).toBe('incomplete');
});
