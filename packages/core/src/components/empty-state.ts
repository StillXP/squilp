import type { IconName } from '../icons.js';
import type { HeadingLevel } from './heading.js';

// The props EmptyState has on every platform (decision record 0114). Node is
// each platform's React node type.
export interface EmptyStateProps<Node> {
  /** What is empty, as a heading: "No matches yet". */
  title: string;
  /** Why, or what comes next, in a sentence: "The schedule is published on Friday." */
  description?: string;
  /** A picture of what is missing, drawn large and muted. It is decorative. */
  icon?: IconName;
  /** One way forward, such as a Button: "Add a team". */
  action?: Node;
  /**
   * The title's level in the page's outline.
   * @default 2
   */
  headingLevel?: HeadingLevel;
}
