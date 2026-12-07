// The three size classes components design for (decision record 0048).
export const sizeClasses = ['compact', 'medium', 'expanded'] as const;
export type SizeClass = (typeof sizeClasses)[number];

// Where medium and expanded start, in px. They match the size-class tokens, which
// point at Tailwind's sm and lg breakpoints; a test keeps the two in step.
export const sizeClassStarts = { medium: 640, expanded: 1024 } as const;

// The size class for a window or container width in px. Web and React Native
// hooks wrap this, so both platforms switch at the same widths.
export function sizeClassFor(width: number): SizeClass {
  if (!Number.isFinite(width) || width < 0) {
    throw new RangeError(`A width must be a number of px of 0 or more, not ${width}`);
  }
  if (width >= sizeClassStarts.expanded) return 'expanded';
  if (width >= sizeClassStarts.medium) return 'medium';
  return 'compact';
}
