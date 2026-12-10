export const headingLevels = [1, 2, 3, 4, 5, 6] as const;
export type HeadingLevel = (typeof headingLevels)[number];

export const headingSizes = ['display', 'xl', 'lg', 'md', 'sm', 'xs'] as const;
export type HeadingSize = (typeof headingSizes)[number];

// The size each level has when no size is given.
export const headingSizeForLevel = {
  1: 'xl',
  2: 'lg',
  3: 'md',
  4: 'sm',
  5: 'xs',
  6: 'xs',
} as const satisfies Record<HeadingLevel, HeadingSize>;

// The props Heading has on every platform (decision records 0067 and 0068).
// Node is each platform's React node type.
export interface HeadingProps<Node> {
  /** The heading text. */
  children: Node;
  /** Where the heading sits in the page's outline: h1 to h6 on the web, a header on iOS and Android. */
  level: HeadingLevel;
  /** The text style, chosen apart from the level. Without it, level 1 is xl, 2 lg, 3 md, 4 sm, and 5 and 6 xs. */
  size?: HeadingSize;
}
