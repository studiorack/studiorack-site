import { useRouter } from 'next/router';
import { filterApps } from '../../lib/app';
import Layout from '../../components/layout';
import Head from 'next/head';
import { GetStaticProps } from 'next';
import { pageTitle } from '../../lib/utils';
import List from '../../components/list';
import { getManager } from '../../lib/manager';
import { PackageInterface, RegistryPackages, RegistryType } from '@open-audio-stack/core';

type AppsProps = {
  packages: RegistryPackages;
};

const Apps = ({ packages }: AppsProps) => {
  const router = useRouter();
  const packagesFiltered: PackageInterface[] = filterApps(router, packages);
  return (
    <Layout>
      <Head>
        <title>{pageTitle(['Apps'])}</title>
      </Head>
      <List items={packagesFiltered} type={RegistryType.Apps} title="Apps" />
    </Layout>
  );
};

export default Apps;

export const getStaticProps: GetStaticProps = async () => {
  const manager = await getManager(RegistryType.Apps);
  return {
    props: {
      packages: manager.toJSON(),
    },
  };
};
