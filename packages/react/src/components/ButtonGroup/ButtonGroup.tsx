import type { ButtonGroupProps as SharedButtonGroupProps } from '@squilp/core';
import type { ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import styles from './ButtonGroup.module.css';

export type ButtonGroupProps = SharedButtonGroupProps<ReactNode>;

// Related Buttons and Icon buttons in a row that wraps when it runs out of
// room (0079). A group role, named when label is set.
export function ButtonGroup({ children, align = 'start', label }: ButtonGroupProps) {
  return (
    <div role="group" aria-label={label} className={cx(styles.group, styles[align])}>
      {children}
    </div>
  );
}
