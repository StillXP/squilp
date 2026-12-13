'use client';

import type { CardProps as SharedCardProps } from '@squilp/core';
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import styles from './Card.module.css';

export type CardProps = SharedCardProps<ReactNode>;

// A raised surface that groups content about one thing (0081). With href the
// whole card is one link, and with onPress alone one button, so it never holds
// a target inside a target. A button card is a div with the button role,
// because a button element cannot hold headings.
export function Card({ children, media, href, onPress }: CardProps) {
  const body = (
    <>
      {media !== undefined && <div className={styles.media}>{media}</div>}
      <div className={styles.content}>{children}</div>
    </>
  );
  if (href !== undefined) {
    return (
      <a
        href={href}
        className={cx(styles.card, styles.pressable)}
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
  if (onPress) {
    return (
      <div
        role="button"
        tabIndex={0}
        className={cx(styles.card, styles.pressable)}
        onClick={onPress}
        onKeyDown={(event: KeyboardEvent) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onPress();
          }
        }}
      >
        {body}
      </div>
    );
  }
  return <div className={styles.card}>{body}</div>;
}
