export const buttonGroupAligns = ['start', 'end'] as const;
export type ButtonGroupAlign = (typeof buttonGroupAligns)[number];

// The props Button group has on every platform (decision record 0079).
export interface ButtonGroupProps<Node> {
  /** The Buttons and Icon buttons, in reading order: put the primary action last. */
  children: Node;
  /**
   * Where the buttons sit in the group's width. Use end in form and dialog footers.
   * @default start
   */
  align?: ButtonGroupAlign;
  /** Names the group for screen readers, such as "Score actions". Leave it out when the buttons speak for themselves. */
  label?: string;
}
