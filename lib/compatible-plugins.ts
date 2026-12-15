import { PackageInterface, RegistryType } from '@open-audio-stack/core';
import { getManager } from './manager';
import { PluginNames, presetPlugins } from './preset';
import { projectPlugins, projectPresets } from './project';

// The registry's plugins which a preset lists, for use in getStaticProps.
export async function compatiblePlugins(preset: PackageInterface): Promise<PackageInterface[]> {
  const manager = await getManager(RegistryType.Plugins);
  return Object.keys(presetPlugins(preset.versions[preset.version])).flatMap(slug => {
    const plugin = manager.getPackage(slug);
    return plugin ? [plugin.toJSON()] : [];
  });
}

// Display names of every plugin these presets list, for the Plugin filter.
export async function getPluginNames(presets: PackageInterface[]): Promise<PluginNames> {
  const plugins = (await Promise.all(presets.map(compatiblePlugins))).flat();
  return Object.fromEntries(plugins.map(plugin => [plugin.slug, plugin.versions[plugin.version].name]));
}

// The registry's presets which a project lists. Presets not in the registry are skipped.
export async function projectPresetPackages(project: PackageInterface): Promise<PackageInterface[]> {
  const manager = await getManager(RegistryType.Presets);
  return Object.keys(projectPresets(project.versions[project.version])).flatMap(slug => {
    const preset = manager.getPackage(slug);
    return preset ? [preset.toJSON()] : [];
  });
}

// The registry's plugins which a project lists. Plugins not in the registry are skipped.
export async function projectPluginPackages(project: PackageInterface): Promise<PackageInterface[]> {
  const manager = await getManager(RegistryType.Plugins);
  return Object.keys(projectPlugins(project.versions[project.version])).flatMap(slug => {
    const plugin = manager.getPackage(slug);
    return plugin ? [plugin.toJSON()] : [];
  });
}
