import { expect, test } from 'vitest';
import { pluginCategoryGroups } from '../lib/category';

const headings = (types?: string[], categories?: string[]) =>
  pluginCategoryGroups(types, categories).map(group => group.heading);

test('shows all category groups when no type is selected', () => {
  expect(headings()).toEqual(['Effects', 'Instruments']);
});

test('filters category groups by selected type', () => {
  expect(headings(['effect'])).toEqual(['Effects']);
  expect(headings(['tool'])).toEqual(['Effects']);
  expect(headings(['sampler'])).toEqual(['Instruments']);
  expect(headings(['effect', 'instrument'])).toEqual(['Effects', 'Instruments']);
});

test('keeps the group of a selected category visible', () => {
  expect(headings(['instrument'], ['reverb'])).toEqual(['Effects', 'Instruments']);
});
