import styles from '../styles/components/card.module.css';
import Link from 'next/link';
import { getBasePath } from '../lib/path';
import { PackageInterface, RegistryType } from '@open-audio-stack/core';

type CardProps = {
  section: RegistryType;
  item: PackageInterface;
  index: number;
  view?: 'grid' | 'list';
};

const Card = ({ section, item, index, view = 'grid' }: CardProps) => (
  <Link href={`/${section}/[userId]/[pluginId]`} as={`/${section}/${item.slug}`} className={styles.cardLink}>
    <div className={`${styles.card} ${view === 'list' ? styles.cardList : ''}`}>
      <div className={styles.cardDetails}>
        <div className={styles.cardHead}>
          <h4 className={styles.cardTitle}>
            {item.versions[item.version].name} <span className={styles.cardVersion}>v{item.version}</span>
          </h4>
          <span className={styles.cardButton}>
            <img
              className={styles.cardButtonIcon}
              src={`${getBasePath()}/images/icon-download.svg`}
              alt="Download"
              loading="lazy"
            />
          </span>
        </div>
        <ul className={styles.cardTags}>
          <img className={styles.cardIcon} src={`${getBasePath()}/images/icon-tag.svg`} alt="Tags" loading="lazy" />
          {item.versions[item.version].tags.map((tag: string, tagIndex: number) => (
            <li className={styles.cardTag} key={`${tag}-${tagIndex}-${index}`}>
              {tag}
              {tagIndex !== item.versions[item.version].tags.length - 1 ? ',' : ''}
            </li>
          ))}
        </ul>
      </div>
      {item.versions[item.version].image ? (
        <img
          // React 18 sets attributes in prop order: loading must come before src, or the image loads eagerly.
          className={styles.cardImage}
          loading="lazy"
          src={item.versions[item.version].image}
          alt={item.versions[item.version].name}
        />
      ) : (
        ''
      )}
    </div>
  </Link>
);

export default Card;
