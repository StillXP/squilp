import type { IconName } from '../icons.js';
import type { NavigationItem } from './side-navigation.js';

// One place in Bottom navigation, which needs an icon (decision record 0123).
export interface BottomNavigationItem extends NavigationItem {
  /** The icon over the label; the current place draws it filled. */
  icon: IconName;
}

// The props Bottom navigation has on iOS and Android (decision record 0123):
// the app's three to five main places along the bottom of a phone screen, each
// an icon over a short label. It is not on the web, where pages use Side
// navigation or a Top app bar.
export interface BottomNavigationProps {
  /** Three to five places, in order. Each needs an icon. */
  items: BottomNavigationItem[];
  /** The key of the current place. */
  value?: string;
  /**
   * Names the navigation for screen readers.
   * @default Main
   */
  label?: string;
}
