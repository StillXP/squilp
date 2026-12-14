'use client';

import type { ListItem, ListProps as SharedListProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import type { MouseEvent, ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import styles from './List.module.css';

export type ListProps = SharedListProps<ReactNode>;

// Rows of one kind of thing, between lines (0116). A row with href is one link
// and a row with onPress alone one button, so it never holds a target inside a
// target, as on Card.
export function List({ items, label }: ListProps) {
  return (
    <ul className={styles.list} aria-label={label}>
      {items.map((item) => (
        <li key={item.key} className={styles.item}>
          <Row item={item} />
        </li>
      ))}
    </ul>
  );
}

function Row({ item }: { item: ListItem<ReactNode> }) {
  const { title, description, leading, trailing, href, onPress, disabled } = item;
  const body = (
    <>
      {leading !== undefined && <span className={styles.leading}>{leading}</span>}
      <span className={styles.words}>
        <span className={cx(styles.title, textStyles['label-md'])}>{title}</span>
        {description !== undefined && <span className={cx(styles.description, textStyles['body-sm'])}>{description}</span>}
      </span>
      {trailing !== undefined && <span className={styles.trailing}>{trailing}</span>}
    </>
  );
  if (href !== undefined && !disabled) {
    return (
      <a
        href={href}
        className={cx(styles.row, styles.pressable)}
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
  if (onPress || href !== undefined) {
    return (
      <button type="button" className={cx(styles.row, styles.pressable)} onClick={onPress} disabled={disabled}>
        {body}
      </button>
    );
  }
  return <div className={styles.row}>{body}</div>;
}
