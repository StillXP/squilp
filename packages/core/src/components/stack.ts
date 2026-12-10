export const stackDirections = ['vertical', 'horizontal'] as const;
export type StackDirection = (typeof stackDirections)[number];

// Vertical gaps come from space.stack, horizontal ones from space.inline,
// which stops at lg (decision record 0068).
export const verticalGaps = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export type VerticalGap = (typeof verticalGaps)[number];
export const horizontalGaps = ['xs', 'sm', 'md', 'lg'] as const;
export type HorizontalGap = (typeof horizontalGaps)[number];

export const stackAligns = ['start', 'center', 'end', 'stretch'] as const;
export type StackAlign = (typeof stackAligns)[number];

export const stackJustifies = ['start', 'center', 'end', 'between'] as const;
export type StackJustify = (typeof stackJustifies)[number];

interface StackBaseProps<Node> {
  /** What the stack lays out, in reading order. */
  children: Node;
  /**
   * How children line up across the stack's direction.
   * @default stretch
   */
  align?: StackAlign;
  /**
   * How children spread along the stack's direction. between puts the space between them.
   * @default start
   */
  justify?: StackJustify;
  /**
   * Lets children run onto a new line when they do not fit.
   * @default false
   */
  wrap?: boolean;
}

interface VerticalStackProps {
  /**
   * The direction children run in.
   * @default vertical
   */
  direction?: 'vertical';
  /** The space between children: space.stack when vertical, space.inline (xs to lg) when horizontal. None without it. */
  gap?: VerticalGap;
}

interface HorizontalStackProps {
  direction: 'horizontal';
  gap?: HorizontalGap;
}

// The props Stack has on every platform (decision records 0067 and 0068).
// Node is each platform's React node type.
export type StackProps<Node> = StackBaseProps<Node> & (VerticalStackProps | HorizontalStackProps);
