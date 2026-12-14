'use client';

import { createContext, useContext, type CSSProperties } from 'react';

// What Popover gives the trigger it wraps (0083, 0084): the popover's id, its
// open state, the anchor it is placed against and the press that opens and
// closes it. Button and Icon button use the native popovertarget; any other
// trigger, such as a match in a bracket, presses through toggle.
export interface PopoverTrigger {
  id: string;
  expanded: boolean;
  anchor: CSSProperties;
  toggle: () => void;
  /** What it opens: a dialog (Popover) or a menu (Menu, 0118). */
  popup?: 'dialog' | 'menu';
}

export const PopoverTriggerContext = createContext<PopoverTrigger | null>(null);

/** The popover this element opens, when it is a Popover's trigger. */
export function usePopoverTrigger(): PopoverTrigger | null {
  return useContext(PopoverTriggerContext);
}

// The attributes a button element takes to open a popover natively.
export function popoverButtonProps(trigger: PopoverTrigger | null) {
  if (!trigger) return {};
  return { popoverTarget: trigger.id, 'aria-expanded': trigger.expanded, 'aria-haspopup': trigger.popup ?? ('dialog' as const), style: trigger.anchor };
}
