import type { DividerProps as SharedDividerProps } from '@squilp/core';
import { cx } from '../../internal/cx.js';
import styles from './Divider.module.css';

export type DividerProps = SharedDividerProps;

// A thin line between groups of content (0111). Horizontal, it is an hr;
// vertical, a separator with its orientation. Decorative, it only draws.
export function Divider({ orientation = 'horizontal', decorative = false }: DividerProps) {
  const className = cx(styles.divider, styles[orientation]);
  if (decorative) return <div aria-hidden className={className} />;
  if (orientation === 'horizontal') return <hr className={className} />;
  return <div role="separator" aria-orientation="vertical" className={className} />;
}
