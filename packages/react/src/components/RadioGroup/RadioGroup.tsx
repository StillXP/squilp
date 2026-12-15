'use client';

import type { RadioGroupProps as SharedRadioGroupProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useId } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import { Icon } from '../Icon/Icon.js';
import styles from './RadioGroup.module.css';

export type RadioGroupProps = SharedRadioGroupProps;

// One choice from a few options, all shown (0098). A fieldset with the
// radiogroup role, named by its legend, holding the browser's own radios, each
// invisible over a drawn circle, so arrow keys, forms and screen readers work
// as they do everywhere. The error sits in a polite live region.
export function RadioGroup({
  label,
  options,
  value,
  defaultValue = '',
  onValueChange,
  description,
  error,
  direction = 'vertical',
  required = false,
  disabled = false,
  name,
}: RadioGroupProps) {
  const id = useId();
  const [chosen, setChosen] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const describedBy = [description && `${id}-description`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

  return (
    <fieldset
      role="radiogroup"
      aria-labelledby={`${id}-label`}
      aria-describedby={describedBy}
      aria-required={required || undefined}
      aria-invalid={error ? true : undefined}
      disabled={disabled}
      className={cx(styles.group, error && styles.invalid)}
    >
      <legend id={`${id}-label`} className={cx(textStyles['label-md'], styles.label)}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            {' *'}
          </span>
        )}
      </legend>
      {description && (
        <p id={`${id}-description`} className={cx(textStyles['body-sm'], styles.description)}>
          {description}
        </p>
      )}
      <div className={cx(styles.options, styles[direction])}>
        {options.map((option, index) => {
          const optionId = `${id}-${index}`;
          return (
            <div key={option.value} className={styles.option}>
              <span className={styles.control}>
                <input
                  id={optionId}
                  type="radio"
                  className={styles.input}
                  name={name ?? id}
                  value={option.value}
                  checked={chosen === option.value}
                  disabled={option.disabled}
                  required={required}
                  aria-describedby={option.description ? `${optionId}-description` : undefined}
                  onChange={() => setChosen(option.value)}
                />
                <span className={styles.circle} aria-hidden="true" />
              </span>
              <label htmlFor={optionId} className={cx(textStyles['body-md'], styles.optionLabel)}>
                {option.label}
              </label>
              {option.description && (
                <span id={`${optionId}-description`} className={cx(textStyles['body-sm'], styles.optionDescription)}>
                  {option.description}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div aria-live="polite">
        {error && (
          <p id={`${id}-error`} className={cx(textStyles['body-sm'], styles.error)}>
            <Icon name="error" size="sm" />
            {error}
          </p>
        )}
      </div>
    </fieldset>
  );
}
