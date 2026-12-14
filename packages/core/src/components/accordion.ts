import type { HeadingLevel } from './heading.js';

// One section of an Accordion (decision record 0115). Node is each
// platform's React node type.
export interface AccordionItem<Node> {
  /** Names the section in value and onValueChange. */
  value: string;
  /** The section's title, on the button that opens it. */
  title: string;
  /** What the section holds when it is open. */
  content: Node;
  /** Keeps it as it is: closed or open. */
  disabled?: boolean;
}

// The props Accordion has on every platform (decision record 0115).
export interface AccordionProps<Node> {
  /** The sections, in order. */
  items: AccordionItem<Node>[];
  /** The values of the open sections, when the parent controls them. Any number can be open. */
  value?: string[];
  /**
   * The open sections when it first shows, when the component keeps its own.
   * @default []
   */
  defaultValue?: string[];
  /** Called with the values of the open sections after one opens or closes. */
  onValueChange?: (value: string[]) => void;
  /**
   * The titles' level in the page's outline, on the web.
   * @default 3
   */
  headingLevel?: HeadingLevel;
}
