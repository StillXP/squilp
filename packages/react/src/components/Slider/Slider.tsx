'use client';

import type { SliderProps as SharedSliderProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useId, type CSSProperties } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import styles from './Slider.module.css';

export type SliderProps = SharedSliderProps;

// A value picked by dragging along a track (0100). The browser's own range
// input, styled, so dragging, arrow keys, Page Up and Down, Home and End,
// forms and screen readers work as they do everywhere. The label sits above
// with the value at its end; formatValue writes both the shown value and what
// screen readers say.
export function Slider({
  label,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  formatValue,
  description,
  disabled = false,
  name,
}: SliderProps) {
  const id = useId();
  const [current, setCurrent] = useControllableState({ value, defaultValue: defaultValue ?? min, onChange: onValueChange });
  const shown = formatValue ? formatValue(current) : String(current);
  const fill = max > min ? ((current - min) / (max - min)) * 100 : 0;

  return (
    <div className={cx(styles.slider, disabled && styles.disabled)}>
      <div className={styles.top}>
        <label htmlFor={id} className={cx(textStyles['label-md'], styles.label)}>
          {label}
        </label>
        <output htmlFor={id} className={cx(textStyles['body-md'], styles.value)} aria-hidden="true">
          {shown}
        </output>
      </div>
      {description && (
        <p id={`${id}-description`} className={cx(textStyles['body-sm'], styles.description)}>
          {description}
        </p>
      )}
      <input
        id={id}
        type="range"
        className={styles.input}
        min={min}
        max={max}
        step={step}
        value={current}
        disabled={disabled}
        name={name}
        aria-valuetext={formatValue ? shown : undefined}
        aria-describedby={description ? `${id}-description` : undefined}
        style={{ '--fill': `${fill}%` } as CSSProperties}
        onChange={(event) => setCurrent(Number(event.target.value))}
      />
    </div>
  );
}
