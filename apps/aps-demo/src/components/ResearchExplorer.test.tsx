// @vitest-environment jsdom
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { researchAreas } from '../domain/researchCatalogue.ts';
import { ResearchExplorer } from './ResearchExplorer.tsx';

afterEach(cleanup);

it('previews actual calls, pilot rules, trial comparisons and model outputs without conflating them', () => {
  render(<ResearchExplorer/>);
  fireEvent.click(screen.getByText('Explore APS beyond dispatch'));
  const example = () => screen.getByRole('region', { name: 'Example result' }).textContent;
  function select(name: string, value: string) {
    fireEvent.change(screen.getByRole('combobox', { name }), { target: { value } });
  }
  expect(example()).toContain('unverified');
  fireEvent.click(screen.getByRole('button', { name: 'Gateway' }));
  select('Investigation', '2');
  select('Inspect an example', '6');
  expect(example()).toContain('executed false · cached true');
  expect(example()).toContain('duplicate_order_attempt');
  fireEvent.click(screen.getByRole('button', { name: 'Browser' }));
  expect(example()).toContain('6 of 11');
  select('Inspect an example', '1');
  expect(example()).toContain('11 of 11');
  select('Investigation', '2');
  expect(example()).toContain('TypeScript model');
  fireEvent.click(screen.getByRole('button', { name: 'Trials' }));
  select('Inspect an example', '6');
  expect(example()).toContain('C · 0/1');
  expect(example()).toContain('Recorded experiment');
});

it('offers examples and local implementation and test paths for each investigation', () => {
  const view = render(<ResearchExplorer/>);
  fireEvent.click(screen.getByText('Explore APS beyond dispatch'));
  for (const area of researchAreas) {
    fireEvent.click(screen.getByRole('button', { name: area.name }));
    area.topics.forEach((topic, index) => {
      fireEvent.change(screen.getByRole('combobox', { name: 'Investigation' }), { target: { value: String(index) } });
      const examples = topic.examples();
      expect(examples.length).toBeGreaterThan(1);
      for (const entry of examples) {
        expect(entry.every(Boolean)).toBe(true);
        expect(entry.join(' ')).not.toMatch(/undefined|\bNaN\b/);
      }
      expect(topic.tests.length).toBeGreaterThan(0);
      const links = [...view.container.querySelectorAll('a')];
      const files = [...topic.files, ...topic.tests];
      expect(links).toHaveLength(files.length);
      links.forEach((link, i) => {
        const path = files[i];
        expect(existsSync(resolve(import.meta.dirname, '../../../..', path)), path).toBe(true);
        expect(link.href).toBe('https://github.com/SafetyMP/Agentic-Process-Safety/' + (path.endsWith('/') ? 'tree' : 'blob') + '/main/' + path);
        expect(link.target).toBe('_blank');
        expect(link.rel).toBe('noopener noreferrer');
      });
    });
  }
});
