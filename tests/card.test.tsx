import { render } from '@testing-library/react';
import { PackageInterface, RegistryType } from '@open-audio-stack/core';
import { expect, test, vi } from 'vitest';
import Card from '../components/card';

vi.mock('next/router', () => ({ useRouter: () => ({ basePath: '' }) }));

test('sets loading="lazy" before src on the card image', () => {
  const item = {
    slug: 'user/plugin',
    version: '1.0.0',
    versions: { '1.0.0': { name: 'Plugin', tags: [], image: 'plugin.jpg' } },
  } as unknown as PackageInterface;

  const { getByAltText } = render(<Card section={RegistryType.Plugins} item={item} index={0} />);
  const attributes = getByAltText('Plugin').getAttributeNames();

  expect(attributes.indexOf('loading')).toBeLessThan(attributes.indexOf('src'));
});
