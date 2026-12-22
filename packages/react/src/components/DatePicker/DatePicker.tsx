'use client';

import { datePickerWords, longDate, type DatePickerProps as SharedDatePickerProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useId, useRef, useState, useSyncExternalStore } from 'react';
import { useDateField } from '../../hooks/useDateField.js';
import { cx } from '../../internal/cx.js';
import { Field, fieldIds } from '../../internal/Field.js';
import { IconButton } from '../IconButton/IconButton.js';
import { Popover } from '../Popover/Popover.js';
import boxStyles from '../TextField/TextField.module.css';
import { Calendar } from './Calendar.js';

export type DatePickerProps = SharedDatePickerProps;

// The viewer's locale. The server cannot know it, so a page starts in US
// English and changes after it loads, without a mismatch.
const noChanges = () => () => {};
const useViewerLocale = () =>
  useSyncExternalStore(
    noChanges,
    () => navigator.language,
    () => 'en-US',
  );

// A date people type, with a calendar beside it for choosing one (0142). The
// whole job can be done in the text field. It is not the browser's date input,
// which voice control cannot use well; a hidden input sends the date with a form.
export function DatePicker({
  label,
  value,
  defaultValue,
  onValueChange,
  onBlur,
  description,
  error,
  min,
  max,
  size = 'md',
  required = false,
  disabled = false,
  autoComplete,
  locale,
  name,
}: DatePickerProps) {
  const id = useId();
  const ids = fieldIds(id);
  const viewerLocale = useViewerLocale();
  const place = locale ?? viewerLocale;
  const field = useDateField({ value, defaultValue, onValueChange, description, error, min, max, locale: place });
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // The calendar leaves the page as it closes, so focus inside it goes back to
  // the button first, whichever way it was closed.
  const openOrClose = (next: boolean) => {
    const button = box.current?.querySelector('button');
    if (!next && button?.parentElement?.querySelector('[role="dialog"]')?.contains(document.activeElement)) button.focus();
    setOpen(next);
  };

  return (
    <Field id={id} label={label} description={field.description} error={field.error} required={required}>
      {/* A press anywhere in the box focuses the input, as on a phone. */}
      <div
        ref={box}
        className={cx(boxStyles.control, boxStyles[size], !disabled && boxStyles.button, field.error && boxStyles.invalid, disabled && boxStyles.disabled)}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
            input.current?.focus();
          }
        }}
      >
        <input
          ref={input}
          id={ids.input}
          className={cx(textStyles['body-md'], boxStyles.input)}
          type="text"
          value={field.text}
          autoComplete={autoComplete ?? 'off'}
          disabled={disabled}
          aria-required={required || undefined}
          aria-invalid={field.error ? true : undefined}
          aria-describedby={[ids.description, field.error && ids.error].filter(Boolean).join(' ')}
          onChange={(event) => field.type(event.target.value)}
          onBlur={() => {
            field.leave();
            onBlur?.();
          }}
        />
        {name && <input type="hidden" name={name} value={field.date} disabled={disabled} />}
        {!disabled && (
          <Popover
            label={datePickerWords.calendar(label)}
            open={open}
            onOpenChange={openOrClose}
            trigger={<IconButton icon="date" size="sm" label={datePickerWords.choose(label, field.date && longDate(field.date, place))} />}
          >
            {open && (
              <Calendar
                value={field.date}
                min={field.min}
                max={field.max}
                locale={place}
                onChoose={(day) => {
                  field.choose(day);
                  openOrClose(false);
                }}
              />
            )}
          </Popover>
        )}
      </div>
    </Field>
  );
}
