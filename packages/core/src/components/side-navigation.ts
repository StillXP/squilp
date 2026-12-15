import type { IconName } from '../icons.js';

// The words Side navigation and Bottom navigation say, in English for now (0053, 0122).
export const sideNavigationWords = {
  /** The navigation's name when label is left out. */
  label: 'Main',
};

// One of the app's main places, in Side navigation or Bottom navigation
// (decision records 0122 and 0123).
export interface NavigationItem {
  /** Tells places apart, and is what value names. It is not shown. */
  key: string;
  /** The place's name, such as "Events". */
  label: string;
  /** An icon before the label. Side navigation: give all places one, or none. */
  icon?: IconName;
  /** Makes the place a link to this address. */
  href?: string;
  /** Called when the place is chosen. With href on the web, a plain click calls it instead of following the link. */
  onPress?: () => void;
}

// The props Side navigation has on every platform (decision record 0122): the
// app's main places in a column, with the current one marked. The router owns
// which place is current, so there is no state of its own.
export interface SideNavigationProps {
  /** The places, in order. */
  items: NavigationItem[];
  /** The key of the current place. */
  value?: string;
  /**
   * Names the navigation for screen readers.
   * @default Main
   */
  label?: string;
}
