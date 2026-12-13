// The props Card has on every platform (decision record 0081). Node is each
// platform's React node type.
export interface CardProps<Node> {
  /** The content, padded by space.inset.lg. In a card you can press, keep it free of other buttons and links: the whole card is one target. */
  children: Node;
  /** An image or other media, shown edge to edge above the content. Give an image its own alternative text, or hide it when the content says the same. */
  media?: Node;
  /**
   * Makes the whole card a link to this address. Use it when pressing the card goes somewhere, such as a match's page.
   */
  href?: string;
  /**
   * Called when the card is pressed. With href, it replaces following href, as on Link; without href, the card is a button.
   */
  onPress?: () => void;
}
