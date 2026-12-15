import { useRouter } from 'next/router';
import { filterPresets, PluginNames } from '../../lib/preset';
import { getPluginNames } from '../../lib/compatible-plugins';
import Layout from '../../components/layout';
import Head from 'next/head';
import { GetStaticProps } from 'next';
import { pageTitle } from '../../lib/utils';
import List from '../../components/list';
import { getManager } from '../../lib/manager';
import { PackageInterface, RegistryPackages, RegistryType } from '@open-audio-stack/core';

type PresetsProps = {
  packages: RegistryPackages;
  pluginNames: PluginNames;
};

const Presets = ({ packages, pluginNames }: PresetsProps) => {
  const router = useRouter();
  const packagesFiltered: PackageInterface[] = filterPresets(router, packages);
  return (
    <Layout>
      <Head>
        <title>{pageTitle(['Presets'])}</title>
      </Head>
      <List
        items={packagesFiltered}
        allPresets={Object.values(packages)}
        pluginNames={pluginNames}
        type={RegistryType.Presets}
        title="Presets"
      />
    </Layout>
  );
};

export default Presets;

export const getStaticProps: GetStaticProps = async () => {
  const manager = await getManager(RegistryType.Presets);
  const packages: RegistryPackages = manager.toJSON();
  return {
    props: {
      packages,
      pluginNames: await getPluginNames(Object.values(packages)),
    },
  };
};
