import Layout from '../../../components/layout';
import Head from 'next/head';
import { GetStaticPaths } from 'next';
import { pageTitle } from '../../../lib/utils';
import Details from '../../../components/details';
import { getManager } from '../../../lib/manager';
import { Package, packageFileMap, PackageInterface, RegistryPackages, RegistryType } from '@open-audio-stack/core';

type AppProps = {
  pkg: PackageInterface;
};

const AppPage = ({ pkg }: AppProps) => {
  const pkgVersion = pkg.versions[pkg.version];
  return (
    <Layout>
      <Head>
        <title>{pageTitle(['Apps', pkgVersion.name])}</title>
        <meta name="description" content={pkgVersion.description || ''} />
        <meta name="og:image" content={pkgVersion.image} />
        <meta name="og:title" content={pkgVersion.name || ''} />
      </Head>
      <Details downloads={packageFileMap(pkgVersion)} pkg={pkg} pkgVersion={pkgVersion} type={RegistryType.Apps} />
    </Layout>
  );
};

export default AppPage;

export const getStaticPaths: GetStaticPaths = async () => {
  const manager = await getManager(RegistryType.Apps);
  const packages: RegistryPackages = manager.toJSON();
  const paths = [];
  for (const slug in packages) {
    const [userId, pluginId] = slug.split('/');
    paths.push({
      params: {
        pluginId,
        userId,
      },
    });
  }
  return {
    paths,
    fallback: false,
  };
};

type Params = {
  params: {
    pluginId: string;
    userId: string;
  };
};

export async function getStaticProps({ params }: Params) {
  const manager = await getManager(RegistryType.Apps);
  const pkg: Package | undefined = manager.getPackage(`${params.userId}/${params.pluginId}`);
  return {
    props: {
      pkg: pkg?.toJSON(),
    },
  };
}
