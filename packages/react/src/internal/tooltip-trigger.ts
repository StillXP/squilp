'use client';

import { createContext, useContext } from 'react';

// What Tooltip gives the Button or Icon button it wraps (0107): the tooltip's
// id and words. The button is described by the tooltip unless the words are
// its own name, so screen readers never hear them twice.
export interface TooltipTrigger {
  id: string;
  content: string;
}

export const TooltipTriggerContext = createContext<TooltipTrigger | null>(null);

/** aria-describedby for a button named name inside a Tooltip. */
export function useTooltipDescription(name: string): string | undefined {
  const tooltip = useContext(TooltipTriggerContext);
  return tooltip && tooltip.content !== name ? tooltip.id : undefined;
}
