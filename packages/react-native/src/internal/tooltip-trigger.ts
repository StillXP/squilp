import { createContext, useContext } from 'react';

// What Tooltip gives the Button or Icon button it wraps (0107): its words, as
// the button's hint unless they are its own name, and a long press that shows
// them.
export interface TooltipTrigger {
  content: string;
  show: () => void;
}

export const TooltipTriggerContext = createContext<TooltipTrigger | null>(null);

/** The hint and long press for a button named name inside a Tooltip. */
export function useTooltipTrigger(name: string): { accessibilityHint?: string; onLongPress?: () => void } {
  const tooltip = useContext(TooltipTriggerContext);
  if (!tooltip) return {};
  return { accessibilityHint: tooltip.content !== name ? tooltip.content : undefined, onLongPress: tooltip.show };
}
