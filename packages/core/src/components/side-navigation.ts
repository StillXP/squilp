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

// A place at the third level of Side navigation (decision record 0144).
export interface SideNavigationLevel3Item {
  /** Tells places apart, at every level, and is what value names. It is not shown. */
  key: string;
  /** The place's name, such as "Pools". */
  label: string;
  /** Makes the place a link to this address. Not used when it has items. */
  href?: string;
  /** Called when the place is chosen. With href on the web, a plain click calls it instead of following the link. Not used when it has items. */
  onPress?: () => void;
}

// A place at the second level of Side navigation (decision record 0144).
export interface SideNavigationLevel2Item extends SideNavigationLevel3Item {
  /** The places under this one. With them, pressing it only opens or closes them. */
  items?: SideNavigationLevel3Item[];
}

// One of Side navigation's main places (decision records 0122 and 0144).
export interface SideNavigationItem extends NavigationItem {
  /** The places under this one. With them, pressing it only opens or closes them, and href and onPress are not used. */
  items?: SideNavigationLevel2Item[];
}

// What the places belong to, such as the selected tournament (decision record 0144).
export interface SideNavigationHeader {
  /** The name of what is selected, such as "Summer Sand Classic". */
  title: string;
  /** A line under the title, such as the organizer. */
  description?: string;
  /** The address of a wide image across the top. It is decorative, so choose one that says nothing the title does not. */
  image?: string;
  /** The address of a square picture beside the title, such as a logo. Without it, or when it fails to load, the title's initials show. */
  avatar?: string;
}

// The props Side navigation has on every platform (decision records 0122 and
// 0144): the app's main places in a column, up to three levels deep, with the
// current one marked. The router owns which place is current; the component
// only keeps which levels are open.
export interface SideNavigationProps {
  /** The places, in order. */
  items: SideNavigationItem[];
  /** The key of the current place, at any level. The levels above it open to show it. */
  value?: string;
  /** What the places belong to, such as the selected tournament or event, above them. */
  header?: SideNavigationHeader;
  /**
   * Names the navigation for screen readers.
   * @default Main
   */
  label?: string;
}

/** The keys of the places above the one with this key, outermost first: none for a main place, or when no place has it (0144). */
export function sideNavigationPath(items: SideNavigationItem[], value: string | undefined): string[] {
  if (value === undefined) return [];
  for (const item of items) {
    for (const child of item.items ?? []) {
      if (child.key === value) return [item.key];
      if (child.items?.some((place) => place.key === value)) return [item.key, child.key];
    }
  }
  return [];
}
