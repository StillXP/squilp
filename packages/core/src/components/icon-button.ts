import type { IconName } from '../icons.js';
import type { ButtonSize, ButtonType, ButtonVariant } from './button.js';

// The props Icon button has on every platform (decision record 0078). It takes
// Button's variants and sizes, so the two sit side by side.
export interface IconButtonProps {
  /** The icon, by meaning, from the icon map. */
  icon: IconName;
  /** Names the button for screen readers, as no text is shown. Start with a verb: "Delete team", not "Trash". */
  label: string;
  /**
   * The emphasis. Icon buttons are usually low-emphasis actions in toolbars, cards and tables.
   * @default tertiary
   */
  variant?: ButtonVariant;
  /**
   * The width and height, from the size.control tokens. Touch targets reach size.target.min whatever the size.
   * @default md
   */
  size?: ButtonSize;
  /**
   * Shows a spinner in place of the icon and ignores presses. The button stays focusable and tells screen readers it is loading.
   * @default false
   */
  loading?: boolean;
  /**
   * Turns the button off. Prefer saying why an action is not available.
   * @default false
   */
  disabled?: boolean;
  /** Called when the button is pressed, by pointer, touch, keyboard or assistive tech. */
  onPress?: () => void;
  /**
   * What the button does in a form.
   * @default button
   * @platform web
   */
  type?: ButtonType;
}
