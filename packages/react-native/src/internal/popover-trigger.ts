import { createContext, useContext, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

// What Popover gives the Button or Icon button it wraps (0083): a ref to
// measure it by, its open state and the press that opens and closes it.
export interface PopoverTrigger {
  ref: RefObject<ComponentRef<typeof View> | null>;
  expanded: boolean;
  toggle: () => void;
}

export const PopoverTriggerContext = createContext<PopoverTrigger | null>(null);

export function usePopoverTrigger(): PopoverTrigger | null {
  return useContext(PopoverTriggerContext);
}
