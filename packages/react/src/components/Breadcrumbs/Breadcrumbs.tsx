'use client';

import { breadcrumbsWords, type BreadcrumbsProps as SharedBreadcrumbsProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { cx } from '../../internal/cx.js';
import { Icon } from '../Icon/Icon.js';
import { Link } from '../Link/Link.js';
import styles from './Breadcrumbs.module.css';

export type BreadcrumbsProps = SharedBreadcrumbsProps;

// Where a page sits in the site (0119): a named navigation landmark holding an
// ordered list of subtle Links, with the current page last, as text marked
// aria-current. The separators are decorative icons. Web only.
export function Breadcrumbs({ items, label = breadcrumbsWords.label }: BreadcrumbsProps) {
  return (
    <nav aria-label={label}>
      <ol className={cx(styles.list, textStyles['body-md'])}>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${index}-${item.label}`} className={styles.item}>
              {last || item.href === undefined ? (
                <span className={styles.current} aria-current={last ? 'page' : undefined}>
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} variant="subtle" onPress={item.onPress}>
                  {item.label}
                </Link>
              )}
              {!last && (
                <span className={styles.separator}>
                  <Icon name="next" size="sm" />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
