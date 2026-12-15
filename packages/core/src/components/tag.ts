import type { IconName } from '../icons.js';
import type { BadgeSize, BadgeTone } from './badge.js';

// The words a Tag says, in one place for translation (0053).
export const tagWords = {
  remove: (label: string) => `Remove ${label}`,
} as const;

// The props Tag has on every platform (decision record 0113). It shares
// Badge's tones, sizes and subtle look (0104) and adds a remove button.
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
  /** An icon before the words, in place of the status tone's own. */
  icon?: IconName;
  /** Shows a remove button, named "Remove" and the words, and is called when it is pressed. Move focus somewhere sensible after it. */
  onRemove?: () => void;
}
