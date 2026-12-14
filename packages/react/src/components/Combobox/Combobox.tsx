'use client';

import { comboboxMatches, comboboxWords, type ComboboxProps as SharedComboboxProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import { Field, fieldIds } from '../../internal/Field.js';
import { Icon } from '../Icon/Icon.js';
import styles from './Combobox.module.css';

export type ComboboxProps = SharedComboboxProps;

// One choice from a long list, found by typing (0096): the ARIA combobox with
// list autocomplete. Typing narrows the list to the labels that contain the
// words; arrow keys move through it and Enter chooses. Only an option can be
// chosen: leaving the field puts back the last choice, unless the text is
// emptied, which clears it, or matches an option's label exactly. The list is
// a manual popover anchored to the box, so it sits above everything else.
export function Combobox({
  label,
  options,
  value,
  defaultValue = '',
  onValueChange,
  description,
  error,
  placeholder = comboboxWords.placeholder,
  size = 'md',
  required = false,
  disabled = false,
  name,
}: ComboboxProps) {
  const id = useId();
  const ids = fieldIds(id);
  const plain = `squilp-combobox-${id.replace(/[^a-zA-Z0-9-]/g, '')}`;
  const listId = `${plain}-list`;
  const anchor = `--${plain}`;
  const [chosen, setChosen] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const choice = options.find((option) => option.value === chosen);
  // While editing, the box shows what was typed; otherwise the choice's label.
  const [query, setQuery] = useState<string>();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [announcement, setAnnouncement] = useState('');
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const shown = query === undefined ? options : options.filter((option) => comboboxMatches(option, query));
  const describedBy = [description && ids.description, error && ids.error].filter(Boolean).join(' ') || undefined;
  const optionId = (index: number) => `${listId}-${index}`;

  // Keeps the browser's popover in step with the state, after every render.
  useEffect(() => {
    const element = panel.current;
    if (!element?.showPopover) return;
    const isShown = element.matches(':popover-open');
    if (open && !isShown) element.showPopover();
    if (!open && isShown) element.hidePopover();
  });

  // Keeps the highlighted option in view.
  useEffect(() => {
    if (active < 0) return;
    list.current?.querySelector(`#${CSS.escape(optionId(active))}`)?.scrollIntoView?.({ block: 'nearest' });
  });

  const close = () => {
    setOpen(false);
    setActive(-1);
  };
  const choose = (index: number) => {
    const option = shown[index];
    if (!option || option.disabled) return;
    setChosen(option.value);
    setQuery(undefined);
    close();
  };
  // The next option that can be chosen, from index, in the direction given.
  const step = (from: number, direction: 1 | -1) => {
    for (let index = from + direction; index >= 0 && index < shown.length; index += direction) {
      if (!shown[index].disabled) return index;
    }
    return from;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        if (event.altKey) return;
      }
      if (event.altKey) return;
      setActive(event.key === 'ArrowDown' ? step(active, 1) : step(active < 0 ? shown.length : active, -1));
    } else if (event.key === 'Enter') {
      if (open && active >= 0) {
        event.preventDefault();
        choose(active);
      }
    } else if (event.key === 'Escape') {
      if (open) {
        event.preventDefault();
        close();
      } else if ((query ?? choice?.label ?? '') !== '') {
        event.preventDefault();
        setQuery('');
      }
    }
  };

  const onBlur = () => {
    close();
    if (query === undefined) return;
    const words = query.trim().toLocaleLowerCase();
    if (words === '') setChosen('');
    else {
      const exact = options.find((option) => !option.disabled && option.label.toLocaleLowerCase() === words);
      if (exact) setChosen(exact.value);
    }
    setQuery(undefined);
  };

  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      <div
        className={cx(styles.control, styles[size], error && styles.invalid, disabled && styles.disabled)}
        style={{ anchorName: anchor } as CSSProperties}
      >
        <input
          id={ids.input}
          className={cx(textStyles['body-md'], styles.input)}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          placeholder={placeholder}
          disabled={disabled}
          value={query ?? choice?.label ?? ''}
          onChange={(event) => {
            const next = event.target.value;
            setQuery(next);
            setOpen(true);
            setActive(-1);
            setAnnouncement(comboboxWords.results(options.filter((option) => comboboxMatches(option, next)).length));
          }}
          onClick={() => setOpen(!open)}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
        />
        <span className={styles.chevron} aria-hidden="true">
          <Icon name="expand" />
        </span>
        {name && <input type="hidden" name={name} value={chosen} />}
      </div>
      <div ref={panel} popover="manual" className={styles.panel} style={{ positionAnchor: anchor } as CSSProperties}>
        <ul ref={list} id={listId} role="listbox" aria-label={label} className={styles.list}>
          {shown.map((option, index) => {
            const selected = option.value === chosen;
            return (
              <li
                key={option.value}
                id={optionId(index)}
                role="option"
                aria-selected={selected}
                aria-disabled={option.disabled || undefined}
                className={cx(textStyles['body-md'], styles.option, index === active && styles.active, selected && styles.selected)}
                // Keeps focus in the box, so choosing does not blur it first.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(index)}
              >
                <span className={styles.label}>{option.label}</span>
                {selected && <Icon name="confirm" />}
              </li>
            );
          })}
        </ul>
        {shown.length === 0 && <p className={cx(textStyles['body-md'], styles.none)}>{comboboxWords.none}</p>}
      </div>
      <span className={styles.announcer} aria-live="polite">
        {open ? announcement : ''}
      </span>
    </Field>
  );
}
