import { iconColors, iconSizes, type IconColor, type IconSize } from './icon.js';

// Spinner takes Icon's sizes and colors (decision record 0102).
export const spinnerSizes = iconSizes;
export const spinnerColors = iconColors;

// The words a Spinner says, in one place for translation (0053).
export const spinnerWords = {
  label: 'Loading',
} as const;

// The props Spinner has on every platform (decision record 0102).
export interface SpinnerProps {
  /**
   * What is loading, for screen readers, such as "Loading standings".
   * @default Loading
   */
  label?: string;
  /**
   * The size, from the size.icon tokens.
   * @default md
   */
  size?: IconSize;
  /**
   * The color role. current takes the color of the text around it.
   * @default accent
   */
  color?: IconColor;
}
