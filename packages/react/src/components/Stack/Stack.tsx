import type { StackProps as SharedStackProps } from '@squilp/core';
import type { ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import styles from './Stack.module.css';

export type StackProps = SharedStackProps<ReactNode>;

// Lays children out in a row or a column, with a gap from the space tokens (0068).
export function Stack({ children, direction = 'vertical', gap, align = 'stretch', justify = 'start', wrap = false }: StackProps) {
  return (
    <div
      className={cx(
        styles.stack,
        styles[direction],
        gap && styles[`${direction}-gap-${gap}`],
        styles[`align-${align}`],
        styles[`justify-${justify}`],
        wrap && styles.wrap,
      )}
    >
      {children}
    </div>
  );
}
