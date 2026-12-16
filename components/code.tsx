import { PackageInterface, PackageVersion, RegistryType } from '@open-audio-stack/core';
import styles from '../styles/components/code.module.css';

type CodeProps = {
  pkg: PackageInterface;
  pkgVersion: PackageVersion;
  type: RegistryType;
};

const Code = ({ pkg, pkgVersion, type }: CodeProps) => {
  // Presets and projects may need an instrument plugin installed first.
  const helper = pkgVersion.tags.includes('sfz')
    ? 'sfztools/sfizz'
    : pkgVersion.tags.includes('sf2')
      ? 'birch-san/juicysfplugin'
      : undefined;
  return (
    <div className={`${styles.code}`}>
      <p>
        Install via{' '}
        <a href="https://www.npmjs.com/package/@studiorack/cli" target="_blank">
          StudioRack CLI
        </a>
      </p>
      {helper && <pre className={styles.codeLine}>studiorack plugins install {helper}</pre>}
      <pre className={styles.codeLine}>
        studiorack {type} install {pkg.slug}
      </pre>
    </div>
  );
};

export default Code;
