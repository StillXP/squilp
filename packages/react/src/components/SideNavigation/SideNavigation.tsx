'use client';

import {
  sideNavigationPath,
  sideNavigationWords,
  type SideNavigationHeader,
  type SideNavigationItem,
  type SideNavigationProps as SharedSideNavigationProps,
} from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useId, useState, type MouseEvent } from 'react';
import { cx } from '../../internal/cx.js';
import { Avatar } from '../Avatar/Avatar.js';
import { Icon } from '../Icon/Icon.js';
import styles from './SideNavigation.module.css';

export type SideNavigationProps = SharedSideNavigationProps;

// The app's main places in a column (0122): a named navigation landmark with a
// list of links, or buttons without href. A place with items is a button that
// opens and closes the list under it, up to three levels (0144). The current
// place has aria-current and a filled icon; while a closed level hides it, the
// place that holds it is marked instead. It fills the width the page gives it.
export function SideNavigation({ items, value, header, label = sideNavigationWords.label }: SideNavigationProps) {
  const path = sideNavigationPath(items, value);
  const [open, setOpen] = useState(path);
  // Moving to a place under other parents opens them, and leaves the rest as they are.
  const pathKey = JSON.stringify(path);
  const [shownPath, setShownPath] = useState(pathKey);
  if (shownPath !== pathKey) {
    setShownPath(pathKey);
    setOpen([...new Set([...open, ...path])]);
  }
  const marked = path.find((key) => !open.includes(key)) ?? value;
  const toggle = (key: string) => setOpen(open.includes(key) ? open.filter((entry) => entry !== key) : [...open, key]);
  return (
    <nav aria-label={label}>
      {header && <Header {...header} />}
      <ul className={cx(styles.list, header && styles.inset, items.some((item) => item.icon) && styles.icons)}>
        {items.map((item) => (
          <Place key={item.key} item={item} level={1} marked={marked} open={open} onToggle={toggle} />
        ))}
      </ul>
    </nav>
  );
}

function Header({ title, description, image, avatar }: SideNavigationHeader) {
  return (
    <div className={styles.header}>
      {image && <img className={styles.image} src={image} alt="" />}
      <div className={styles.identity}>
        <Avatar name={title} src={avatar} shape="square" decorative />
        <div className={styles.words}>
          <span className={textStyles['label-lg']}>{title}</span>
          {description && <span className={cx(styles.description, textStyles.caption)}>{description}</span>}
        </div>
      </div>
    </div>
  );
}

interface PlaceProps {
  item: SideNavigationItem;
  level: 1 | 2 | 3;
  marked?: string;
  open: string[];
  onToggle: (key: string) => void;
}

function Place({ item, level, marked, open, onToggle }: PlaceProps) {
  const listId = useId();
  const { key, label, icon, href, onPress, items } = item;
  const current = key === marked;
  const className = cx(styles.place, textStyles['label-md'], level === 2 && styles.level2, level === 3 && styles.level3, current && styles.current);
  const body = (
    <>
      {icon && <Icon name={icon} size="md" filled={current} />}
      <span className={styles.label}>{label}</span>
    </>
  );
  if (items && items.length > 0) {
    const expanded = open.includes(key);
    return (
      <li>
        <button
          type="button"
          className={className}
          aria-current={current ? 'true' : undefined}
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => onToggle(key)}
        >
          {body}
          <span className={cx(styles.chevron, expanded && styles.expanded)}>
            <Icon name="expand" size="sm" />
          </span>
        </button>
        <ul id={listId} className={styles.sublist} hidden={!expanded}>
          {items.map((child) => (
            <Place key={child.key} item={child} level={level === 1 ? 2 : 3} marked={marked} open={open} onToggle={onToggle} />
          ))}
        </ul>
      </li>
    );
  }
  if (href !== undefined) {
    return (
      <li>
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
      </li>
    );
  }
  return (
    <li>
      <button type="button" className={className} aria-current={current ? 'page' : undefined} onClick={onPress}>
        {body}
      </button>
    </li>
  );
}
