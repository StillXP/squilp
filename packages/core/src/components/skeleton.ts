import type { IconSize } from './icon.js';

export const skeletonShapes = ['text', 'block', 'circle'] as const;
export type SkeletonShape = (typeof skeletonShapes)[number];

// The props Skeleton has on every platform (decision record 0105).
export interface SkeletonProps {
  /**
   * text stands in for lines of body text, block for a picture or a card, circle for an avatar or icon.
   * @default text
   */
  shape?: SkeletonShape;
  /**
   * How many lines a text skeleton has. The last of several is shorter, as a paragraph's is.
   * @default 1
   */
  lines?: number;
  /**
   * A circle's size, from the size.icon tokens.
   * @default xl
   */
  size?: IconSize;
}
