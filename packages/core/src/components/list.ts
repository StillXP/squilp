// One row of a List (decision record 0116). Node is each platform's React node type.
export interface ListItem<Node> {
  /** Tells rows apart; it is not shown. */
  key: string;
  /** The row's main text. */
  title: string;
  /** A second line, in muted text. */
  description?: string;
  /** Shown before the text, such as an Avatar or an Icon. */
  leading?: Node;
  /** Shown after the text, such as a Badge, a time or a score. In a row you can press, keep it free of buttons and links. */
  trailing?: Node;
  /** Makes the whole row a link to this address. */
  href?: string;
  /** Called when the row is pressed. With href, it replaces following href, as on Link; without href, the row is a button. */
  onPress?: () => void;
  /** Keeps a row you can press from being pressed. */
  disabled?: boolean;
}

// The props List has on every platform (decision record 0116).
export interface ListProps<Node> {
  /** The rows, in order. */
  items: ListItem<Node>[];
  /** Names the list for screen readers, such as "Saturday's matches". */
  label?: string;
}
