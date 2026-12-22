import type { IconName } from '../icons.js';

// One action in a Menu (decision records 0118 and 0143).
export interface MenuItem {
  /** Tells items apart; it is not shown. */
  key: string;
  /** The action's name, such as "Edit match". */
  label: string;
  /** An icon before the label. Give all items one, or none. */
  icon?: IconName;
  /** Called when the item is chosen; the menu then closes. With href, it is called in place of following it, for an app's own routing, as on Link. */
  onPress?: () => void;
  /** Makes the item a link to this address. */
  href?: string;
  /**
   * Marks the item as the page people are on, with a check after its label.
   * @default false
   */
  current?: boolean;
  /**
   * Draws an action that cannot be undone, such as "Delete match", in danger red.
   * @default false
   */
  danger?: boolean;
  /** Keeps the item from being chosen. */
  disabled?: boolean;
}

// The props Menu has on every platform (decision record 0118). Node is each
// platform's React node type.
export interface MenuProps<Node> {
  /** The Button or Icon button that opens and closes it. Menu tells it how. */
  trigger: Node;
  /** The menu's name for screen readers, such as "Match actions". */
  label: string;
  /** The actions, in order. */
  items: MenuItem[];
  /** Whether it is open, when the parent controls it. Pair it with onOpenChange. */
  open?: boolean;
  /**
   * Whether it starts open, when Menu keeps its own state.
   * @default false
   */
  defaultOpen?: boolean;
  /** Called when it opens or closes: from the trigger, choosing an item, Escape, the back button or a press outside it. */
  onOpenChange?: (open: boolean) => void;
}
