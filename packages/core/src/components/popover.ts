// The props Popover has on every platform (decision record 0083). Node is each
// platform's React node type.
export interface PopoverProps<Node> {
  /** What the popover shows, starting with a Heading when it has one. Buttons and links inside it are fine: focus moves into it when it opens. */
  children: Node;
  /** The Button or Icon button that opens and closes it. Popover tells it how. */
  trigger: Node;
  /** The popover's name for screen readers, such as "Match details". */
  label: string;
  /** Whether it is open, when the parent controls it. Pair it with onOpenChange. */
  open?: boolean;
  /**
   * Whether it starts open, when Popover keeps its own state.
   * @default false
   */
  defaultOpen?: boolean;
  /** Called when it opens or closes: from the trigger, Escape, the back button or a press outside it. */
  onOpenChange?: (open: boolean) => void;
}
