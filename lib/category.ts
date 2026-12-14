import {
  pluginCategoryEffects,
  pluginCategoryInstruments,
  PluginCategoryOption,
  PluginType,
} from '@open-audio-stack/core';

export type CategoryGroup = {
  heading: string;
  items: PluginCategoryOption[];
};

const categoryGroups = [
  { heading: 'Effects', items: pluginCategoryEffects, types: [PluginType.Effect, PluginType.Tool] },
  {
    heading: 'Instruments',
    items: pluginCategoryInstruments,
    types: [PluginType.Instrument, PluginType.Sampler, PluginType.Generator],
  },
];

// Groups matching the selected types, or all groups when no type is selected.
// A group with a selected category stays visible so that it can be unchecked.
export function pluginCategoryGroups(types: string[] = [], categories: string[] = []): CategoryGroup[] {
  return categoryGroups.filter(
    group =>
      types.length === 0 ||
      group.types.some(type => types.includes(type)) ||
      group.items.some(item => categories.includes(item.value)),
  );
}
