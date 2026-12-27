'use client';

import type { CheckboxProps as SharedCheckboxProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useEffect, useId, useRef } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import { Icon } from '../Icon/Icon.js';
import styles from './Checkbox.module.css';

export type CheckboxProps = SharedCheckboxProps;

// A box people check (0097). The browser's own checkbox sits, invisible, over
// the drawn box, so clicks, Space, forms and screen readers work as they do
// everywhere; the label beside it is a real <label>. Indeterminate is the
// browser's own mixed state, set after every render because it has no
// attribute. The error sits in a polite live region, so it is announced.
export function Checkbox({
  label,
  hideLabel = false,
  checked,
  defaultChecked = false,
  onCheckedChange,
  indeterminate = false,
  description,
  error,
  required = false,
  disabled = false,
  name,
  value,
}: CheckboxProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [isChecked, setChecked] = useControllableState({ value: checked, defaultValue: defaultChecked, onChange: onCheckedChange });
  const describedBy = [description && `${id}-description`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  });

  return (
    <div className={cx(styles.checkbox, hideLabel && styles.bare, error && styles.invalid, disabled && styles.disabled)}>
      <span className={styles.control}>
        <input
          ref={input}
          id={id}
          type="checkbox"
          className={styles.input}
          checked={isChecked}
          disabled={disabled}
          required={required}
          name={name}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => setChecked(event.target.checked)}
        />
        <span className={styles.box} aria-hidden="true">
          {indeterminate ? <Icon name="mixed" size="sm" /> : isChecked && <Icon name="confirm" size="sm" />}
        </span>
      </span>
      <label htmlFor={id} className={cx(textStyles['body-md'], styles.label)}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            {' *'}
          </span>
        )}
      </label>
      {description && (
        <span id={`${id}-description`} className={cx(textStyles['body-sm'], styles.description)}>
          {description}
        </span>
      )}
      <span aria-live="polite" className={styles.message}>
        {error && (
          <span id={`${id}-error`} className={cx(textStyles['body-sm'], styles.error)}>
            <Icon name="error" size="sm" />
            {error}
          </span>
        )}
      </span>
    </div>
  );
}
