// The props Tooltip has on every platform (decision record 0107). Node is each
// platform's React node type.
export interface TooltipProps<Node> {
  /** The Button or Icon button it explains. Tooltip tells it how. */
  children: Node;
  /** A few words, such as "Edit match". Never the only place something is said: screen readers hear it as a description, and touch screens show it on a long press. */
  content: string;
}
