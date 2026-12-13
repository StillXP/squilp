'use client';

import { linkExternalText, type LinkProps as SharedLinkProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { cx } from '../../internal/cx.js';
import { Icon } from '../Icon/Icon.js';
import styles from './Link.module.css';

export type LinkProps = SharedLinkProps;

// A link (0080): an anchor that goes somewhere, never an action, which is
// Button's. onPress lets an app route on its own, while a click with a modifier
// key or the middle button still opens href the browser's way.
export function Link({ children, href, variant = 'inline', external = false, onPress }: LinkProps) {
  return (
    <a
      href={href}
      className={cx(styles.link, styles[variant], variant === 'standalone' && textStyles['label-md'])}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      onClick={(event) => {
        if (!onPress || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onPress();
      }}
    >
      {children}
      {external ? (
        <>
          <span className={styles.icon}>
            <Icon name="external" size="sm" />
          </span>
          <span className={styles.hidden}> ({linkExternalText})</span>
        </>
      ) : (
        variant === 'standalone' && (
          <span className={styles.icon}>
            <Icon name="next" size="sm" />
          </span>
        )
      )}
    </a>
  );
}
