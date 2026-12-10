import type { TextColor } from './color.js';

// The text styles that Text sets. Headings and display text are Heading's.
export const textVariants = ['body-lg', 'body-md', 'body-sm', 'label-lg', 'label-md', 'label-sm', 'caption', 'overline', 'code'] as const;
export type TextVariant = (typeof textVariants)[number];

// The props Text has on every platform (decision records 0067 and 0068).
// Node is each platform's React node type.
export interface TextProps<Node> {
  /** The text. To change part of it, nest another Text, with `as="span"` on the web. */
  children: Node;
  /**
   * The text style.
   * @default body-md
   */
  variant?: TextVariant;
  /**
   * The color role. An Icon inside the text takes the same color.
   * @default default
   */
  color?: TextColor;
  /**
   * The element: a paragraph, or a span inside other text.
   * @default p
   * @platform web
   */
  as?: 'p' | 'span';
}
