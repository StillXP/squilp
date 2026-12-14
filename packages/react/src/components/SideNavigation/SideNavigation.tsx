'use client';

import { sideNavigationWords, type NavigationItem, type SideNavigationProps as SharedSideNavigationProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import type { MouseEvent } from 'react';
import { cx } from '../../internal/cx.js';
import { Icon } from '../Icon/Icon.js';
import styles from './SideNavigation.module.css';

export type SideNavigationProps = SharedSideNavigationProps;

// The app's main places in a column (0122): a named navigation landmark with a
// list of links, or buttons without href. The current place has aria-current
// and a filled icon. It fills the width the page gives it.
export function SideNavigation({ items, value, label = sideNavigationWords.label }: SideNavigationProps) {
  return (
    <nav aria-label={label}>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.key}>
            <Place item={item} current={item.key === value} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Place({ item, current }: { item: NavigationItem; current: boolean }) {
  const { label, icon, href, onPress } = item;
  const className = cx(styles.place, textStyles['label-md'], current && styles.current);
  const body = (
    <>
      {icon && <Icon name={icon} size="md" filled={current} />}
      <span className={styles.label}>{label}</span>
    </>
  );
  if (href !== undefined) {
    return (
      <a
        href={href}
        className={className}
        aria-current={current ? 'page' : undefined}
        onClick={(event: MouseEvent) => {
          if (!onPress || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onPress();
        }}
      >
        {body}
      </a>
    );
  }
  return (
    <button type="button" className={className} aria-current={current ? 'page' : undefined} onClick={onPress}>
      {body}
    </button>
  );
}
