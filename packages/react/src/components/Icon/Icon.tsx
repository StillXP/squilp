import { icons, iconViewBox, type IconProps as SharedIconProps } from '@squilp/core';
import { cx } from '../../internal/cx.js';
import styles from './Icon.module.css';

export type IconProps = SharedIconProps;

// An icon from the icon map (0052, 0068). Decorative unless it has a label,
// as Lock In's Icon was. It is never focusable: wrap it in a control instead.
export function Icon({ name, size = 'md', color = 'current', filled = false, label }: IconProps) {
  const icon = icons[name];
  return (
    <svg
      viewBox={iconViewBox}
      className={cx(styles.icon, styles[`size-${size}`], styles[`color-${color}`])}
      focusable="false"
      role={label === undefined ? undefined : 'img'}
      aria-label={label}
      aria-hidden={label === undefined ? true : undefined}
    >
      <path d={filled ? icon.filled : icon.path} />
    </svg>
  );
}
