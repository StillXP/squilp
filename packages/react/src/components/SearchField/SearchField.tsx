'use client';

import { searchFieldWords, type SearchFieldProps as SharedSearchFieldProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useId, useRef } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import { Field, fieldIds } from '../../internal/Field.js';
import { Icon } from '../Icon/Icon.js';
import { IconButton } from '../IconButton/IconButton.js';
import styles from './SearchField.module.css';

export type SearchFieldProps = SharedSearchFieldProps;

// Text to search for, in Field's label and description (0101). The browser's
// search input, its own clear button hidden for Squilp's, which shows while
// there is text and puts focus back in the field. Enter calls onSearch; Escape
// clears the text. The phone keyboard's Enter key says Search.
export function SearchField({
  label,
  hideLabel = false,
  value,
  defaultValue = '',
  onValueChange,
  onSearch,
  description,
  size = 'md',
  placeholder,
  disabled = false,
  name,
}: SearchFieldProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const ids = fieldIds(id);
  const clearable = text !== '' && !disabled;

  return (
    <Field id={id} label={label} description={description} hideLabel={hideLabel}>
      {/* A press anywhere in the box focuses the input, as on a phone. */}
      <div
        className={cx(styles.control, styles[size], clearable && styles.button, disabled && styles.disabled)}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
            input.current?.focus();
          }
        }}
      >
        <Icon name="search" color="muted" />
        <input
          ref={input}
          id={ids.input}
          className={cx(textStyles['body-md'], styles.input)}
          type="search"
          enterKeyHint="search"
          name={name}
          value={text}
          placeholder={placeholder}
          disabled={disabled}
          aria-describedby={description ? ids.description : undefined}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') onSearch?.(text);
            // Escape clears, and goes no further, so a dialog around it stays open.
            if (event.key === 'Escape' && text !== '') {
              event.preventDefault();
              event.stopPropagation();
              setText('');
            }
          }}
        />
        {clearable && (
          <IconButton
            icon="close"
            label={searchFieldWords.clear}
            size="sm"
            onPress={() => {
              setText('');
              input.current?.focus();
            }}
          />
        )}
      </div>
    </Field>
  );
}
