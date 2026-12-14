'use client';

import type { TabsProps as SharedTabsProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import styles from './Tabs.module.css';

export type TabsProps = SharedTabsProps<ReactNode>;

// Views of one place, one at a time (0117), as the WAI-ARIA tabs pattern:
// one tab stop, arrow keys, Home and End move between tabs and select them.
// Lock In's keyboard model, with Squilp's API.
export function Tabs({ items, value, defaultValue, onValueChange, label, fitted = false }: TabsProps) {
  const id = useId();
  const enabled = items.filter((item) => !item.disabled);
  const [selected, setSelected] = useControllableState({ value, defaultValue: defaultValue ?? enabled[0]?.value ?? '', onChange: onValueChange });
  const tabs = useRef(new Map<string, HTMLButtonElement>());
  const move = (event: KeyboardEvent, from: string) => {
    const at = enabled.findIndex((item) => item.value === from);
    const next = {
      ArrowRight: enabled[(at + 1) % enabled.length],
      ArrowLeft: enabled[(at - 1 + enabled.length) % enabled.length],
      Home: enabled[0],
      End: enabled[enabled.length - 1],
    }[event.key];
    if (!next) return;
    event.preventDefault();
    tabs.current.get(next.value)?.focus();
    setSelected(next.value);
  };
  return (
    <div className={styles.tabs}>
      <div role="tablist" aria-label={label} className={cx(styles.list, fitted && styles.fitted)}>
        {items.map((item) => {
          const isSelected = item.value === selected;
          return (
            <button
              key={item.value}
              ref={(node) => {
                if (node) tabs.current.set(item.value, node);
                else tabs.current.delete(item.value);
              }}
              type="button"
              role="tab"
              id={`${id}-${item.value}-tab`}
              aria-selected={isSelected}
              aria-controls={`${id}-${item.value}-panel`}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              className={cx(styles.tab, textStyles['label-md'])}
              onClick={() => setSelected(item.value)}
              onKeyDown={(event) => move(event, item.value)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) => (
        <div
          key={item.value}
          role="tabpanel"
          id={`${id}-${item.value}-panel`}
          aria-labelledby={`${id}-${item.value}-tab`}
          hidden={item.value !== selected}
          tabIndex={0}
          className={styles.panel}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
