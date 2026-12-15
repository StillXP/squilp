// The words a Dialog says, in one place for translation (0053).
export const dialogWords = {
  close: 'Close',
} as const;

// How wide a Dialog is: size.overlay.sm or size.overlay.md, and never wider
// than the screen less its margins.
export const dialogSizes = ['sm', 'md'] as const;
export type DialogSize = (typeof dialogSizes)[number];

// The props Dialog has on every platform (decision record 0109). Node is each
// platform's React node type.
export interface DialogProps<Node> {
  /** Its heading and its name for screen readers, such as "Remove this match?". */
  title: string;
  /** A sentence under the title, read with the name. */
  description?: string;
  /** What it holds, such as a form. It scrolls when it is long. */
  children?: Node;
  /** Its Buttons, with the main one last. */
  actions?: Node;
  /** Whether it is open. The parent owns it. */
  open: boolean;
  /** Called with false on Close, Escape, the back button, or a press on the scrim unless it is an alertdialog. */
  onOpenChange: (open: boolean) => void;
  /**
   * alertdialog for a decision that interrupts, such as removing a match. A press on the scrim does not close it.
   * @default dialog
   */
  role?: 'dialog' | 'alertdialog';
  /**
   * How wide it is.
   * @default md
   */
  size?: DialogSize;
}
