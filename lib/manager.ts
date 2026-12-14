import { Manager, RegistryType } from '@open-audio-stack/core';

const managers = new Map<RegistryType, Promise<Manager>>();

// Static generation runs getStaticProps once per page (500+ pages), each of which
// would otherwise call manager.sync() and re-fetch the full registry over the
// network. Caching by RegistryType keeps that to one fetch per type per worker,
// avoiding the connection resets seen when hundreds of pages fetch concurrently.
export function getManager(type: RegistryType): Promise<Manager> {
  let manager = managers.get(type);
  if (!manager) {
    manager = (async () => {
      const instance = new Manager(type);
      await instance.sync();
      // sync() swallows network errors into syncErrors and never rejects. If the registry is
      // briefly unreachable during a build, an empty catalogue would otherwise be published
      // (no plugin/preset/project pages) - fail the build instead.
      // getSyncErrors() only exists in newer core releases - use it when available.
      const syncErrors: string[] = (instance as any).getSyncErrors?.() ?? [];
      if (syncErrors.length > 0 || instance.listPackages().length === 0) {
        throw new Error(`Registry sync failed for ${type}: ${syncErrors.join('; ') || 'no packages'}`);
      }
      return instance;
    })();
    managers.set(type, manager);
  }
  return manager;
}
