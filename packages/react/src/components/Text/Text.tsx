import type { TextProps as SharedTextProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import type { ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import styles from './Text.module.css';

export type TextProps = SharedTextProps<ReactNode>;

// Body, label, caption, overline and code text (decision record 0068). The text
// style class comes from the shared module, imported so it lands once (0071).
export function Text({ children, variant = 'body-md', color = 'default', as: Element = 'p' }: TextProps) {
  return <Element className={cx(styles.text, textStyles[variant], styles[`color-${color}`])}>{children}</Element>;
}
