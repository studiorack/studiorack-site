import { NextRouter } from 'next/router';
import {
  Architecture,
  packageCompatibleFiles,
  PackageInterface,
  PackageVersion,
  pluginCategoryInstruments,
  PluginCategoryOption,
  PresetInterface,
  PresetPlugins,
  RegistryPackages,
  SystemType,
} from '@open-audio-stack/core';
import { getParam } from './plugin';
import { toSlug } from './utils';

export type PluginNames = { [slug: string]: string };

// The plugins a preset needs, as { slug: version }.
export function presetPlugins(pkgVersion: PackageVersion): PresetPlugins {
  return (pkgVersion as PresetInterface).plugins || {};
}

export function presetsForPlugin(packages: RegistryPackages, pluginSlug: string): PackageInterface[] {
  return Object.values(packages).filter(pkg => pluginSlug in presetPlugins(pkg.versions[pkg.version]));
}

// A form of the plugin slug which survives the filter's toSlug(), which would otherwise drop the slash.
export function pluginFilterValue(pluginSlug: string) {
  return toSlug(pluginSlug.replace('/', '-'));
}

// Options for the Plugin filter: every plugin which at least one preset needs.
export function pluginFilterOptions(packages: PackageInterface[], names: PluginNames) {
  const slugs = new Set(packages.flatMap(pkg => Object.keys(presetPlugins(pkg.versions[pkg.version]))));
  return [...slugs]
    .map(slug => ({ value: pluginFilterValue(slug), name: names[slug] || slug }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function filterPresets(router: NextRouter, packages: RegistryPackages) {
  const type = getParam(router, 'type');
  const category = getParam(router, 'category');
  let categoryTags: string[] = [];
  if (category) {
    category.forEach(cat => {
      let catOption: PluginCategoryOption | undefined;
      pluginCategoryInstruments.forEach(pluginCategoryInstrument => {
        if (pluginCategoryInstrument.value === cat) catOption = pluginCategoryInstrument;
      });
      if (catOption) categoryTags = categoryTags.concat(catOption.tags.map(tag => tag.toLowerCase()));
    });
  }
  const license = getParam(router, 'license');
  const system = getParam(router, 'system');
  const search = getParam(router, 'search');
  const plugin = getParam(router, 'plugin') as string[] | undefined;
  const packagesFiltered: PackageInterface[] = [];
  for (const slug in packages) {
    const pkg: PackageInterface = packages[slug];
    const pkgVersion: PackageVersion | undefined = pkg.versions[pkg.version];
    if (pkgVersion) {
      const tagsLower: string[] = pkgVersion.tags.map(tag => tag.toLowerCase());
      if (type && !type.includes(pkgVersion.type)) continue;
      if (category && categoryTags.filter(categoryTag => tagsLower.includes(categoryTag)).length === 0) continue;
      if (license && !license.includes(pkgVersion.license)) continue;
      if (plugin && !Object.keys(presetPlugins(pkgVersion)).some(slug => plugin.includes(pluginFilterValue(slug))))
        continue;
      if (system && packageCompatibleFiles(pkgVersion, [Architecture.X64], system as SystemType[]).length === 0)
        continue;
      if (
        search &&
        pkg.slug.toLowerCase().indexOf(search[0].toLowerCase()) === -1 &&
        pkgVersion.name.toLowerCase().indexOf(search[0].toLowerCase()) === -1 &&
        pkgVersion.description.toLowerCase().indexOf(search[0].toLowerCase()) === -1 &&
        !pkgVersion.tags.some(tag => tag.toLowerCase().includes(search[0].toLowerCase()))
      )
        continue;
      packagesFiltered.push(pkg);
    }
  }
  return packagesFiltered.sort((a: PackageInterface, b: PackageInterface) => {
    return a.versions[a.version].name.localeCompare(b.versions[b.version].name);
  });
}
