// One tab and its panel (decision record 0117). Node is each platform's React node type.
export interface TabItem<Node> {
  /** Names the tab in value and onValueChange. */
  value: string;
  /** The tab's text. Keep it to a word or two. */
  label: string;
  /** What the panel shows when the tab is selected. */
  content: Node;
  /** Keeps the tab from being selected. */
  disabled?: boolean;
}

// The props Tabs has on every platform (decision record 0117).
export interface TabsProps<Node> {
  /** The tabs, in order. */
  items: TabItem<Node>[];
  /** The selected tab, when the parent controls it. */
  value?: string;
  /** The tab selected when it first shows, when the component keeps its own. The first tab that is not disabled when left out. */
  defaultValue?: string;
  /** Called with the tab's value after one is selected. */
  onValueChange?: (value: string) => void;
  /** Names the row of tabs for screen readers, such as "Days". */
  label?: string;
  /**
   * Shares the width equally between the tabs, for two to four tabs on a phone.
   * @default false
   */
  fitted?: boolean;
}
