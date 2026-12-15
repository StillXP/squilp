import { badgeIcons, type BadgeProps as SharedBadgeProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { cx } from '../../internal/cx.js';
import { Icon } from '../Icon/Icon.js';
import styles from './Badge.module.css';

export type BadgeProps = SharedBadgeProps;

// A short status label, such as "Final" or "Live" (0104, from Lock In's Tag
// without its remove button, which stays with Tag). Plain text to screen
// readers; status tones add an icon so the meaning is never color alone.
export function Badge({ children, tone = 'neutral', variant = 'subtle', size = 'md', icon, showIcon = true }: BadgeProps) {
  const name = showIcon ? (icon ?? badgeIcons[tone]) : undefined;
  return (
    <span className={cx(styles.badge, styles[size], styles[`${variant}-${tone}`], textStyles[size === 'sm' ? 'label-sm' : 'label-md'])}>
      {name && <Icon name={name} size="sm" />}
      {children}
    </span>
  );
}
