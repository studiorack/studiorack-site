import { Component } from 'react';
import Layout from '../../../components/layout';
import Head from 'next/head.js';
import { GetStaticPaths } from 'next';
import { withRouter, Router } from 'next/router.js';
import { pageTitle } from '../../../lib/utils';
import Details from '../../../components/details';
import Related from '../../../components/related';
import { presetsForPlugin } from '../../../lib/preset';
import { projectsForPlugin } from '../../../lib/project';
import { getManager } from '../../../lib/manager';
import {
  Package,
  PackageFileMap,
  packageFileMap,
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
  pkg: PackageInterface;
  pkgVersion: PackageVersion;
  presets: PackageInterface[];
  projects: PackageInterface[];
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
          <title>{pageTitle(['Plugins', this.state.pkgVersion.name])}</title>
          <meta name="description" content={this.state.pkgVersion.description || ''} />
          <meta name="og:image" content={this.state.pkgVersion.image} />
          <meta name="og:title" content={this.state.pkgVersion.name || ''} />
        </Head>
        <Details
          downloads={this.state.downloads}
          pkg={this.state.pkg}
          pkgVersion={this.state.pkgVersion}
          type={RegistryType.Plugins}
        />
        <Related title="Compatible presets" items={this.props.presets} type={RegistryType.Presets} />
        <Related title="Used in projects" items={this.props.projects} type={RegistryType.Projects} />
      </Layout>
    );
  }
}
export default withRouter(PluginPage);

export const getStaticPaths: GetStaticPaths = async () => {
  const manager = await getManager(RegistryType.Plugins);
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
  const manager = await getManager(RegistryType.Plugins);
  const pkg: Package | undefined = manager.getPackage(`${params.userId}/${params.pluginId}`);
  const presetManager = await getManager(RegistryType.Presets);
  const projectManager = await getManager(RegistryType.Projects);
  return {
    props: {
      pkg: pkg?.toJSON(),
      projects: projectsForPlugin(projectManager.toJSON(), `${params.userId}/${params.pluginId}`),
      presets: presetsForPlugin(presetManager.toJSON(), `${params.userId}/${params.pluginId}`),
    },
  };
}
