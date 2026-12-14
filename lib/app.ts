import { NextRouter } from 'next/router';
import {
  Architecture,
  packageCompatibleFiles,
  PackageInterface,
  PackageVersion,
  RegistryPackages,
  SystemType,
} from '@open-audio-stack/core';
import { getParam } from './plugin';

export function filterApps(router: NextRouter, packages: RegistryPackages) {
  const type = getParam(router, 'type');
  const license = getParam(router, 'license');
  const system = getParam(router, 'system');
  const search = getParam(router, 'search')?.[0]?.toLowerCase();
  const packagesFiltered: PackageInterface[] = [];
  for (const slug in packages) {
    const pkg: PackageInterface = packages[slug];
    const pkgVersion: PackageVersion | undefined = pkg.versions[pkg.version];
    if (!pkgVersion) continue;
    if (type && !type.includes(pkgVersion.type)) continue;
    if (license && !license.includes(pkgVersion.license)) continue;
    // Some apps only ship Arm64 builds for a system, so match either architecture.
    if (
      system &&
      packageCompatibleFiles(pkgVersion, [Architecture.X64, Architecture.Arm64], system as SystemType[]).length === 0
    )
      continue;
    if (
      search &&
      ![pkg.slug, pkgVersion.name, pkgVersion.description, ...pkgVersion.tags].some(value =>
        value.toLowerCase().includes(search),
      )
    )
      continue;
    packagesFiltered.push(pkg);
  }
  return packagesFiltered;
}
