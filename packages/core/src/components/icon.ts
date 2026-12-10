import type { IconName } from '../icons.js';
import { textColors } from './color.js';

export const iconSizes = ['sm', 'md', 'lg', 'xl'] as const;
export type IconSize = (typeof iconSizes)[number];

// current takes the color of the text around the icon (decision record 0068).
export const iconColors = ['current', ...textColors] as const;
export type IconColor = (typeof iconColors)[number];

// The props Icon has on every platform (decision records 0067 and 0068).
export interface IconProps {
  /** The icon, by meaning, from the icon map. */
  name: IconName;
  /**
   * The size, from the size.icon tokens.
   * @default md
   */
  size?: IconSize;
  /**
   * The color role. current takes the color of the text around the icon.
   * @default current
   */
  color?: IconColor;
  /**
   * Draws the filled version, for selected states such as the current tab.
   * @default false
   */
  filled?: boolean;
  /** Names an icon that means something on its own. Without it, the icon is decorative and hidden from assistive tech. */
  label?: string;
}
