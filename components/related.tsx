import { PackageInterface, RegistryType } from '@open-audio-stack/core';
import styles from '../styles/components/list.module.css';
import Card from './card';
import Header from './header';

type RelatedProps = {
  title: string;
  items: PackageInterface[];
  type: RegistryType;
};

// Packages linked to the one being viewed. Renders nothing when there are none.
const Related = ({ title, items, type }: RelatedProps) =>
  items.length > 0 ? (
    <section className={styles.list}>
      <Header title={title} count={items.length} compact />
      <div className={styles.listGrid}>
        {items.map((item, index) => (
          <Card section={type} item={item} index={index} key={item.slug} />
        ))}
      </div>
    </section>
  ) : null;

export default Related;
