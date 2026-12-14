import { render, screen } from '@testing-library/react';
import { PackageFileMap, RegistryPackages } from '@open-audio-stack/core';
import { NextRouter } from 'next/router';
import { expect, test, vi } from 'vitest';
import Downloads from '../components/download';
import { filterApps } from '../lib/app';

vi.mock('next/router', () => ({ useRouter: () => ({ basePath: '' }) }));

const file = {
  architectures: ['arm64'],
  systems: [{ type: 'mac' }],
  type: 'installer',
  size: 1,
  url: 'https://example.com/app.dmg',
};

const packages = {
  'user/app': {
    slug: 'user/app',
    version: '1.0.0',
    versions: {
      '1.0.0': { name: 'App', description: '', type: 'tool', license: 'mit', tags: ['MIDI'], files: [file] },
    },
  },
} as unknown as RegistryPackages;

const search = (query: Record<string, string>) => filterApps({ query } as unknown as NextRouter, packages).length;

test('filters apps by system, type and keyword', () => {
  expect(search({ system: 'mac' })).toBe(1);
  expect(search({ system: 'win' })).toBe(0);
  expect(search({ type: 'instrument' })).toBe(0);
  expect(search({ search: 'midi' })).toBe(1);
});

test('shows the file type for downloads that do not list their contents', () => {
  render(<Downloads downloads={{ mac: [file] } as unknown as PackageFileMap} />);
  expect(screen.getByText('Installer')).toBeDefined();
});
