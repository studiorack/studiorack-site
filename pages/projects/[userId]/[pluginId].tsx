import { Component } from 'react';
import Layout from '../../../components/layout';
import Head from 'next/head.js';
import { GetStaticPaths } from 'next';
import { withRouter, Router } from 'next/router.js';
import { pageTitle } from '../../../lib/utils';
import Details from '../../../components/details';
import Related from '../../../components/related';
import { projectPluginPackages, projectPresetPackages } from '../../../lib/compatible-plugins';
import { getManager } from '../../../lib/manager';
import {
  Package,
  packageFileMap,
  PackageFileMap,
  PackageInterface,
  PackageVersion,
  RegistryPackages,
  RegistryType,
} from '@open-audio-stack/core';

declare global {
  interface Window {
    Sfz: any;
  }
}

type PluginProps = {
  downloads: PackageFileMap;
  pkg: PackageInterface;
  pkgVersion: PackageVersion;
  plugins: PackageInterface[];
  presets: PackageInterface[];
  router: Router;
};

class PluginPage extends Component<
  PluginProps,
  {
    downloads: PackageFileMap;
    pkg: PackageInterface;
    pkgVersion: PackageVersion;
    router: Router;
  }
> {
  constructor(props: PluginProps) {
    super(props);
    this.state = {
      downloads: packageFileMap(props.pkg.versions[props.pkg.version]),
      pkg: props.pkg,
      pkgVersion: props.pkg.versions[props.pkg.version],
      router: props.router,
    };
  }

  render() {
    return (
      <Layout>
        <Head>
          <title>{pageTitle(['Projects', this.state.pkgVersion.name])}</title>
          <meta name="description" content={this.state.pkgVersion.description || ''} />
          <meta name="og:image" content={this.state.pkgVersion.image} />
          <meta name="og:title" content={this.state.pkgVersion.name || ''} />
        </Head>
        <Details
          downloads={this.state.downloads}
          pkg={this.state.pkg}
          pkgVersion={this.state.pkgVersion}
          type={RegistryType.Projects}
        />
        <Related title="Plugins used" items={this.props.plugins} type={RegistryType.Plugins} />
        <Related title="Presets used" items={this.props.presets} type={RegistryType.Presets} />
      </Layout>
    );
  }
}
export default withRouter(PluginPage);

export const getStaticPaths: GetStaticPaths = async () => {
  const manager = await getManager(RegistryType.Projects);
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
  const manager = await getManager(RegistryType.Projects);
  const pkg: Package | undefined = manager.getPackage(`${params.userId}/${params.pluginId}`);
  return {
    props: {
      pkg: pkg?.toJSON(),
      plugins: pkg ? await projectPluginPackages(pkg.toJSON()) : [],
      presets: pkg ? await projectPresetPackages(pkg.toJSON()) : [],
    },
  };
}
