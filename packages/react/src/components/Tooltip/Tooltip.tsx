'use client';

import type { TooltipProps as SharedTooltipProps } from '@squilp/core';
import textStyles from '@squilp/tokens/text-styles.module.css';
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { TooltipTriggerContext } from '../../internal/tooltip-trigger.js';
import styles from './Tooltip.module.css';

export type TooltipProps = SharedTooltipProps<ReactNode>;

// A motion duration token in milliseconds: 0 when people reduce motion.
const duration = (name: 'fast' | 'slow') =>
  (parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--squilp-motion-duration-${name}`)) || 0) * 1000;

// A few words about the Button or Icon button it wraps (0107). It shows when
// the pointer rests on the button for motion.duration.slow, or at once when the
// button takes focus. It stays while the pointer is on it, and Escape hides
// it, as WCAG 1.4.13 asks. A manual popover in the top layer, placed above the
// button by anchor positioning, or below when there is no room. The button is
// described by it unless the words are the button's own name.
export function Tooltip({ children, content }: TooltipProps) {
  const id = `squilp-tooltip-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  const anchor = `--${id}`;
  const [open, setOpen] = useState(false);
  const tip = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const cancel = () => window.clearTimeout(timer.current);
  const after = (wait: number, next: boolean) => {
    cancel();
    timer.current = window.setTimeout(() => setOpen(next), wait);
  };

  useEffect(() => cancel, []);

  // Keeps the browser's popover in step with the state.
  useEffect(() => {
    const element = tip.current;
    if (!element?.showPopover) return;
    const shown = element.matches(':popover-open');
    if (open && !shown) element.showPopover();
    if (!open && shown) element.hidePopover();
  });

  // Escape hides it wherever focus is.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <span
      className={styles.anchor}
      style={{ anchorName: anchor } as CSSProperties}
      onPointerEnter={() => after(duration('slow'), true)}
      onPointerLeave={() => after(duration('fast'), false)}
      onFocus={() => {
        cancel();
        setOpen(true);
      }}
      onBlur={() => {
        cancel();
        setOpen(false);
      }}
    >
      <TooltipTriggerContext.Provider value={{ id, content }}>{children}</TooltipTriggerContext.Provider>
      <span ref={tip} id={id} popover="manual" role="tooltip" className={cx(styles.tooltip, textStyles['body-sm'])} style={{ positionAnchor: anchor } as CSSProperties}>
        {content}
      </span>
    </span>
  );
}
