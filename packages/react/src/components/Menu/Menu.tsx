'use client';

import type { MenuProps as SharedMenuProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useEffect, useId, useRef, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { cx } from '../../internal/cx.js';
import { PopoverTriggerContext } from '../../internal/popover-trigger.js';
import { Icon } from '../Icon/Icon.js';
import popover from '../Popover/Popover.module.css';
import styles from './Menu.module.css';

export type MenuProps = SharedMenuProps<ReactNode>;

// A list of actions that opens from a Button or Icon button (0118), as the
// WAI-ARIA menu button pattern. It is a native popover placed like Popover's:
// the browser closes it on Escape or a press outside and returns focus to the
// trigger. Opening moves focus to the first item; the arrows, Home and End
// move between items; choosing one, or Tab, closes it. An item with href and
// onPress routes as Link does, and the current page has a check (0143).
export function Menu({ trigger, label, items, open, defaultOpen = false, onOpenChange }: MenuProps) {
  const id = `squilp-menu-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  const anchor = `--${id}`;
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const panel = useRef<HTMLDivElement>(null);
  const entries = () => [...(panel.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? [])];

  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const shown = element.matches(':popover-open');
    if (isOpen && !shown) element.showPopover();
    if (!isOpen && shown) element.hidePopover();
  });

  const move = (event: KeyboardEvent) => {
    const list = entries();
    const at = list.indexOf(document.activeElement as HTMLElement);
    const next = {
      ArrowDown: list[(at + 1) % list.length],
      ArrowUp: list[(at - 1 + list.length) % list.length],
      Home: list[0],
      End: list[list.length - 1],
    }[event.key];
    if (next) {
      event.preventDefault();
      next.focus();
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <>
      <PopoverTriggerContext.Provider value={{ id, expanded: isOpen, anchor: { anchorName: anchor } as CSSProperties, toggle: () => setOpen(!isOpen), popup: 'menu' }}>
        {trigger}
      </PopoverTriggerContext.Provider>
      <div
        ref={panel}
        id={id}
        popover="auto"
        role="menu"
        aria-label={label}
        className={cx(popover.popover, styles.menu)}
        style={{ positionAnchor: anchor } as CSSProperties}
        onKeyDown={move}
        onToggle={(event) => {
          const nowOpen = event.newState === 'open';
          if (nowOpen) entries()[0]?.focus();
          setOpen(nowOpen);
        }}
      >
        {items.map((item) => {
          const body = (
            <>
              {item.icon && <Icon name={item.icon} size="sm" />}
              <span className={styles.label}>{item.label}</span>
              {item.current && <Icon name="confirm" size="sm" />}
            </>
          );
          const className = cx(styles.item, item.danger && styles.danger, textStyles['label-md']);
          const current = item.current ? 'page' : undefined;
          const choose = () => {
            item.onPress?.();
            setOpen(false);
          };
          // A click with a modifier key still opens href the browser's way.
          const follow = (event: MouseEvent) => {
            const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
            if (!item.onPress || !plain) return setOpen(false);
            event.preventDefault();
            choose();
          };
          return item.href !== undefined && !item.disabled ? (
            <a key={item.key} role="menuitem" tabIndex={-1} href={item.href} aria-current={current} className={className} onClick={follow}>
              {body}
            </a>
          ) : (
            <button key={item.key} type="button" role="menuitem" tabIndex={-1} aria-current={current} aria-disabled={item.disabled || undefined} className={className} onClick={item.disabled ? undefined : choose}>
              {body}
            </button>
          );
        })}
      </div>
    </>
  );
}
