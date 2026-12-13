import { createContext, useContext, type CSSProperties } from 'react';

// What Popover gives the Button or Icon button it wraps (0083): the native
// popover's target, its open state and the anchor it is placed against.
export interface PopoverTrigger {
  popoverTarget: string;
  'aria-expanded': boolean;
  'aria-haspopup': 'dialog';
  style: CSSProperties;
}

export const PopoverTriggerContext = createContext<PopoverTrigger | null>(null);

export function usePopoverTrigger(): Partial<PopoverTrigger> {
  return useContext(PopoverTriggerContext) ?? {};
}
