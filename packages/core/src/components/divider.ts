export const dividerOrientations = ['horizontal', 'vertical'] as const;
export type DividerOrientation = (typeof dividerOrientations)[number];

// The props Divider has on every platform (decision record 0111).
export interface DividerProps {
  /**
   * horizontal separates stacked content; vertical separates content side by side, and takes the height of its row.
   * @default horizontal
   */
  orientation?: DividerOrientation;
  /**
   * Hides it from screen readers, for a line that only draws, such as between the items of a list that already says how many it has. Off, the web says "separator".
   * @default false
   */
  decorative?: boolean;
}
