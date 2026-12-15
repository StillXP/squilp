'use client';

import { selectWords, type SelectProps as SharedSelectProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useId } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import { Field, fieldIds } from '../../internal/Field.js';
import { Icon } from '../Icon/Icon.js';
import styles from './Select.module.css';

export type SelectProps = SharedSelectProps;

// One choice from a list in Field's label, description and error (0095). It is
// the browser's own select, so phones show their picker and every screen
// reader knows it; the box around it matches Text field's. The placeholder is
// an empty first option, which a required field cannot choose again.
export function Select({
  label,
  options,
  value,
  defaultValue = '',
  onValueChange,
  description,
  error,
  placeholder = selectWords.placeholder,
  size = 'md',
  required = false,
  disabled = false,
  name,
}: SelectProps) {
  const id = useId();
  const ids = fieldIds(id);
  const [chosen, setChosen] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const describedBy = [description && ids.description, error && ids.error].filter(Boolean).join(' ') || undefined;

  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      <div className={cx(styles.control, styles[size], error && styles.invalid, disabled && styles.disabled)}>
        <select
          id={ids.input}
          className={cx(textStyles['body-md'], styles.select, chosen === '' && styles.empty)}
          name={name}
          value={chosen}
          disabled={disabled}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => setChosen(event.target.value)}
        >
          <option value="" disabled={required}>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <span className={styles.chevron} aria-hidden="true">
          <Icon name="expand" />
        </span>
      </div>
    </Field>
  );
}
