import { headingSizeForLevel, type HeadingProps as SharedHeadingProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import type { ReactNode } from 'react';
import styles from './Heading.module.css';
import { cx } from '../../internal/cx.js';

export type HeadingProps = SharedHeadingProps<ReactNode>;

// A real h1 to h6, with its look chosen apart from its level (decision record 0068).
// The text style class comes from the shared module, imported so it lands once (0071).
export function Heading({ children, level, size = headingSizeForLevel[level] }: HeadingProps) {
  const Element = `h${level}` as const;
  return <Element className={cx(styles.heading, textStyles[size === 'display' ? 'display' : `heading-${size}`])}>{children}</Element>;
}
