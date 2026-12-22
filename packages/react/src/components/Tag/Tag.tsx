'use client';

import { badgeIcons, tagWords, type TagProps as SharedTagProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { cx } from '../../internal/cx.js';
import badgeStyles from '../Badge/Badge.module.css';
import { Icon } from '../Icon/Icon.js';
import styles from './Tag.module.css';

export type TagProps = SharedTagProps;

// A label people pick or remove, such as a filter (0113): Badge's subtle look
// and tones (0104), with a remove button named "Remove" and the words. With
// href the whole tag is a link, and with onPress alone a button, showing the
// forward arrow (0147). onPress lets an app route on its own, while a click
// with a modifier key or the middle button still opens href the browser's way.
export function Tag({ children, tone = 'neutral', size = 'md', icon, onRemove, href, onPress, label }: TagProps) {
  const pressable = href !== undefined || onPress !== undefined;
  const name = icon ?? (pressable ? 'forward' : badgeIcons[tone]);
  const look = cx(badgeStyles.badge, badgeStyles[size], badgeStyles[`subtle-${tone}`], textStyles[size === 'sm' ? 'label-sm' : 'label-md']);
  const inside = (
    <>
      {name && <Icon name={name} size="sm" />}
      {children}
    </>
  );
  if (href !== undefined) {
    return (
      <a
        href={href}
        aria-label={label}
        className={cx(look, styles.pressable)}
        onClick={(event) => {
          if (!onPress || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onPress();
        }}
      >
        {inside}
      </a>
    );
  }
  if (onPress) {
    return (
      <button type="button" aria-label={label} className={cx(look, styles.pressable)} onClick={onPress}>
        {inside}
      </button>
    );
  }
  return (
    <span className={cx(look, onRemove && styles.removable)}>
      {inside}
      {onRemove && (
        <button type="button" className={styles.remove} aria-label={tagWords.remove(children)} onClick={onRemove}>
          <Icon name="close" size="sm" />
        </button>
      )}
    </span>
  );
}
