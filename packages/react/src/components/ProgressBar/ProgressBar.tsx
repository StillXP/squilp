import { progressText, type ProgressBarProps as SharedProgressBarProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useId, type CSSProperties } from 'react';
import { cx } from '../../internal/cx.js';
import styles from './ProgressBar.module.css';

export type ProgressBarProps = SharedProgressBarProps;

// How far along a wait with known progress is (0103). A progress bar named by
// its visible label, its value in aria-valuenow and, written out, in
// aria-valuetext. The label and the value share a row above the bar, which
// fills with the accent, as Slider's track does.
export function ProgressBar({ label, value, max = 100, formatValue, description }: ProgressBarProps) {
  const id = useId();
  const done = Math.min(max, Math.max(0, value));
  const shown = progressText(value, max, formatValue);
  const fill = max > 0 ? (done / max) * 100 : 0;

  return (
    <div className={styles.progress}>
      <div className={styles.top}>
        <span id={`${id}-label`} className={cx(textStyles['label-md'], styles.label)}>
          {label}
        </span>
        <span className={cx(textStyles['body-md'], styles.value)} aria-hidden="true">
          {shown}
        </span>
      </div>
      {description && (
        <p id={`${id}-description`} className={cx(textStyles['body-sm'], styles.description)}>
          {description}
        </p>
      )}
      <div
        role="progressbar"
        aria-labelledby={`${id}-label`}
        aria-describedby={description ? `${id}-description` : undefined}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={done}
        aria-valuetext={shown}
        className={styles.track}
        style={{ '--fill': `${fill}%` } as CSSProperties}
      >
        <div className={styles.bar} />
      </div>
    </div>
  );
}
