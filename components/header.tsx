import { ReactNode } from 'react';
import styles from '../styles/components/header.module.css';

type HeaderProps = {
  children?: ReactNode;
  count?: number;
  // Smaller heading for sections within a page, so they don't compete with the page title.
  compact?: boolean;
  title: string;
};

const Header = ({ title, count, compact, children }: HeaderProps) => (
  <div className={styles.header}>
    <h3 className={`${styles.headerTitle} ${compact ? styles.headerCompact : ''}`}>
      {title} {count ? <span className={styles.headerCount}>({count})</span> : ''}
    </h3>
    {children}
  </div>
);

export default Header;
