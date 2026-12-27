'use client';

import { textFieldWords, type TextFieldProps as SharedTextFieldProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useId, useRef, useState } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import { Field, fieldIds } from '../../internal/Field.js';
import { Icon } from '../Icon/Icon.js';
import { IconButton } from '../IconButton/IconButton.js';
import styles from './TextField.module.css';

export type TextFieldProps = SharedTextFieldProps;

// The input's type and keyboard for each Squilp type. number is text with a
// decimal keyboard, as the browser's number input changes values on scroll and
// drops what it cannot read.
const inputTypes = {
  text: { type: 'text', inputMode: undefined },
  email: { type: 'email', inputMode: undefined },
  password: { type: 'password', inputMode: undefined },
  number: { type: 'text', inputMode: 'decimal' },
  tel: { type: 'tel', inputMode: undefined },
  url: { type: 'url', inputMode: undefined },
} as const;

// One line of text in Field's label, description and error (0093, 0094). The
// description, prefix, suffix and error describe the input.
export function TextField({
  label,
  hideLabel = false,
  value,
  defaultValue = '',
  onValueChange,
  onBlur,
  description,
  error,
  type = 'text',
  size = 'md',
  iconStart,
  prefix,
  suffix,
  placeholder,
  required = false,
  disabled = false,
  autoComplete,
  name,
}: TextFieldProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const [shown, setShown] = useState(false);
  const ids = { ...fieldIds(id), prefix: `${id}-prefix`, suffix: `${id}-suffix` };
  const describedBy = [description && ids.description, prefix && ids.prefix, suffix && ids.suffix, error && ids.error].filter(Boolean).join(' ') || undefined;
  const kind = type === 'password' && shown ? inputTypes.text : inputTypes[type];

  return (
    <Field id={id} label={label} description={description} error={error} required={required} hideLabel={hideLabel}>
      {/* A press anywhere in the box focuses the input, as on a phone. */}
      <div
        className={cx(styles.control, styles[size], type === 'password' && !disabled && styles.button, error && styles.invalid, disabled && styles.disabled)}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
            input.current?.focus();
          }
        }}
      >
        {iconStart && <Icon name={iconStart} color="muted" />}
        {prefix && (
          <span id={ids.prefix} className={cx(textStyles['body-md'], styles.affix)}>
            {prefix}
          </span>
        )}
        <input
          ref={input}
          id={ids.input}
          className={cx(textStyles['body-md'], styles.input)}
          type={kind.type}
          inputMode={kind.inputMode}
          name={name}
          value={text}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => setText(event.target.value)}
          onBlur={onBlur}
        />
        {suffix && (
          <span id={ids.suffix} className={cx(textStyles['body-md'], styles.affix)}>
            {suffix}
          </span>
        )}
        {type === 'password' && !disabled && (
          <IconButton
            icon={shown ? 'hide' : 'show'}
            label={shown ? textFieldWords.hidePassword : textFieldWords.showPassword}
            size="sm"
            onPress={() => setShown((now) => !now)}
          />
        )}
      </div>
    </Field>
  );
}
