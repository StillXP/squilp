// The props Sheet has on every platform (decision record 0110): Dialog's,
// without role and size. Node is each platform's React node type.
export interface SheetProps<Node> {
  /** Its heading and its name for screen readers, such as "Match details". */
  title: string;
  /** A sentence under the title, read with the name. */
  description?: string;
  /** What it holds, such as a form or a list. It scrolls when it is long. */
  children?: Node;
  /** Its Buttons, with the main one last. */
  actions?: Node;
  /** Whether it is open. The parent owns it. */
  open: boolean;
  /** Called with false on Close, Escape, the back button or a press on the scrim. */
  onOpenChange: (open: boolean) => void;
}
