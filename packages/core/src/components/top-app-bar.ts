import type { IconName } from '../icons.js';
import type { HeadingLevel } from './heading.js';
import type { MenuItem } from './menu.js';

// The words Top app bar says, in English for now (0053, 0121).
export const topAppBarWords = {
  back: 'Back',
  more: 'More actions',
};

// One action in a Top app bar, shown as an Icon button (decision record 0121).
export interface TopAppBarAction {
  /** Tells actions apart; it is not shown. */
  key: string;
  /** The icon, by meaning, from the icon map. */
  icon: IconName;
  /** Names the action for screen readers and its tooltip, such as "Share match". */
  label: string;
  /** Called when the action is pressed. */
  onPress?: () => void;
  /** Turns the action off. */
  disabled?: boolean;
}

// The props Top app bar has on every platform (decision record 0121): the
// screen's title, with a back button before it and actions after it.
export interface TopAppBarProps {
  /** The screen's title, such as "Pool A". It is the screen's heading. */
  title: string;
  /** Shows a back button before the title, which calls this. Leave it out on the app's top-level screens. */
  onBack?: () => void;
  /** Up to two actions as Icon buttons after the title. Put the rest in menu. */
  actions?: TopAppBarAction[];
  /** Actions in a Menu, opened from a More actions button after the others. */
  menu?: MenuItem[];
  /**
   * The title's heading level on the web. iOS and Android have no heading levels.
   * @default 1
   */
  headingLevel?: HeadingLevel;
}
