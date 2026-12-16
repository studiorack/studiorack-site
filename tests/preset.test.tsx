import { render } from '@testing-library/react';
import { NextRouter } from 'next/router';
import { PackageInterface, RegistryPackages, RegistryType } from '@open-audio-stack/core';
import { expect, test, vi } from 'vitest';
import Related from '../components/related';
import { projectPlugins, projectPresets, projectsForPlugin } from '../lib/project';
import { filterPresets, pluginFilterOptions, pluginFilterValue, presetsForPlugin } from '../lib/preset';

vi.mock('next/router', () => ({ useRouter: () => ({ basePath: '' }) }));

const preset = (slug: string, name: string, plugin: string) =>
  ({
    slug,
    version: '1.0.0',
    versions: { '1.0.0': { name, tags: [], plugins: { [plugin]: '1.0.0' } } },
  }) as unknown as PackageInterface;

const packages: RegistryPackages = {
  'a/pad': preset('a/pad', 'Pad', 'surge-synthesizer/surge'),
  'a/lead': preset('a/lead', 'Lead', 'other/synth'),
};

test('lists the presets which need a plugin', () => {
  expect(presetsForPlugin(packages, 'surge-synthesizer/surge').map(pkg => pkg.slug)).toEqual(['a/pad']);
  expect(presetsForPlugin(packages, 'none/none')).toEqual([]);
});

test('filters presets by plugin', () => {
  const query = { plugin: pluginFilterValue('surge-synthesizer/surge') };
  const router = { query } as unknown as NextRouter;
  expect(filterPresets(router, packages).map(pkg => pkg.slug)).toEqual(['a/pad']);
});

test('builds filter options named after each plugin', () => {
  const options = pluginFilterOptions(Object.values(packages), { 'surge-synthesizer/surge': 'Surge XT' });
  expect(options).toEqual([
    { value: 'other-synth', name: 'other/synth' },
    { value: 'surge-synthesizer-surge', name: 'Surge XT' },
  ]);
});

test('shows a counted section of related packages, or nothing', () => {
  const props = { title: 'Compatible plugins', type: RegistryType.Plugins };
  expect(render(<Related {...props} items={[]} />).container.innerHTML).toEqual('');
  const { container } = render(<Related {...props} items={[preset('a/pad', 'Pad', 'x/y')]} />);
  expect(container.querySelector('h3')?.textContent).toEqual('Compatible plugins (1)');
});

test('lists the plugins a project uses', () => {
  const project = {
    versions: { '1.0.0': { plugins: { 'a/b': '1.0.0' } } },
    version: '1.0.0',
  } as unknown as PackageInterface;
  expect(Object.keys(projectPlugins(project.versions['1.0.0']))).toEqual(['a/b']);
  expect(projectPlugins({} as never)).toEqual({});
});

test('lists projects using a plugin, and the presets a project uses', () => {
  const project = (plugins: object, presets?: object) =>
    ({ slug: 'p/q', version: '1.0.0', versions: { '1.0.0': { plugins, presets } } }) as unknown as PackageInterface;
  expect(projectsForPlugin({ 'p/q': project({ 'a/b': '1.0.0' }) }, 'a/b')).toHaveLength(1);
  expect(projectsForPlugin({ 'p/q': project({}) }, 'a/b')).toHaveLength(0);
  expect(Object.keys(projectPresets(project({}, { 'c/d': '1.0.0' }).versions['1.0.0']))).toEqual(['c/d']);
  expect(projectPresets(project({}).versions['1.0.0'])).toEqual({});
});
