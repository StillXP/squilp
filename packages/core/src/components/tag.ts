import type { IconName } from '../icons.js';
import type { BadgeSize, BadgeTone } from './badge.js';

// The words a Tag says, in one place for translation (0053).
export const tagWords = {
  remove: (label: string) => `Remove ${label}`,
} as const;

// The props Tag has on every platform (decision records 0113 and 0147). It
// shares Badge's tones, sizes and subtle look (0104) and adds a remove button,
// or makes the whole tag a link or a button with the forward arrow.
export interface TagProps {
  /** The words, such as a filter's value: "Division 1". */
  children: string;
  /**
   * The color role, as Badge's. Status tones show their icon.
   * @default neutral
   */
  tone?: BadgeTone;
  /**
   * The size.
   * @default md
   */
  size?: BadgeSize;
  /** An icon before the words, in place of the status tone's own, or of the forward arrow a link or button tag shows. */
  icon?: IconName;
  /** Shows a remove button, named "Remove" and the words, and is called when it is pressed. Move focus somewhere sensible after it. Ignored with href or onPress: a link cannot hold a button. */
  onRemove?: () => void;
  /** Makes the whole tag a link to the place it names, such as a team's next match: "Gold bracket". It shows the forward arrow. */
  href?: string;
  /** With href, called in place of following it, for an app's own routing. Alone, it makes the tag a button. */
  onPress?: () => void;
  /** Names a link or button tag for screen readers when its words need more around them, such as "Net Gains advances to Gold bracket". Keep the words in it, so people who speak to their device can say them. Without it, the name is the words. */
  label?: string;
}
