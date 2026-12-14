import { spinnerWords, type SpinnerProps as SharedSpinnerProps } from '@squilp/core';
import { cx } from '../../internal/cx.js';
import styles from './Spinner.module.css';

export type SpinnerProps = SharedSpinnerProps;

// Something is loading and how long is unknown (0102). An indeterminate
// progress bar named by its label, drawn as Button's loading ring: a thick
// border open at the top, turning. When people reduce motion it stops, and
// the open ring still reads as loading.
export function Spinner({ label = spinnerWords.label, size = 'md', color = 'accent' }: SpinnerProps) {
  return <span role="progressbar" aria-label={label} className={cx(styles.spinner, styles[`size-${size}`], styles[`color-${color}`])} />;
}
