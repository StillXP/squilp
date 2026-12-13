import type { PopoverProps as SharedPopoverProps } from '@squilp/core';
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState.js';
import { PopoverTriggerContext } from '../../internal/popover-trigger.js';
import styles from './Popover.module.css';

export type PopoverProps = SharedPopoverProps<ReactNode>;

// Content anchored to the Button or Icon button that opens it (0083). It is a
// native popover: the browser puts it in the top layer, closes it on Escape or
// a press outside, keeps it next in the tab order after its trigger and returns
// focus there. CSS anchor positioning places it below the trigger, or above
// when there is no room below. Opening moves focus into it, so screen readers
// announce its name.
export function Popover({ children, trigger, label, open, defaultOpen = false, onOpenChange }: PopoverProps) {
  const id = `squilp-popover-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  const anchor = `--${id}`;
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const panel = useRef<HTMLDivElement>(null);

  // Keeps the browser's popover in step with the state, after every render.
  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const shown = element.matches(':popover-open');
    if (isOpen && !shown) element.showPopover();
    if (!isOpen && shown) element.hidePopover();
  });

  return (
    <>
      <PopoverTriggerContext.Provider value={{ popoverTarget: id, 'aria-expanded': isOpen, 'aria-haspopup': 'dialog', style: { anchorName: anchor } as CSSProperties }}>
        {trigger}
      </PopoverTriggerContext.Provider>
      <div
        ref={panel}
        id={id}
        popover="auto"
        role="dialog"
        aria-label={label}
        tabIndex={-1}
        className={styles.popover}
        style={{ positionAnchor: anchor } as CSSProperties}
        // The browser closes it on Escape too; this also covers browsers
        // without popover support and keys sent by scripts.
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false);
        }}
        onToggle={(event) => {
          const nowOpen = event.newState === 'open';
          if (nowOpen) event.currentTarget.focus();
          setOpen(nowOpen);
        }}
      >
        {children}
      </div>
    </>
  );
}
