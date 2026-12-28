import type { IconName } from '../icons.js';

export const buttonVariants = ['primary', 'secondary', 'tertiary', 'danger', 'danger-secondary'] as const;
export type ButtonVariant = (typeof buttonVariants)[number];

export const buttonSizes = ['sm', 'md', 'lg'] as const;
export type ButtonSize = (typeof buttonSizes)[number];

export const buttonTypes = ['button', 'submit', 'reset'] as const;
export type ButtonType = (typeof buttonTypes)[number];

// What a loading button adds to its name for screen readers. English for now,
// with the other words Squilp says, so translation is one place (0053).
export const buttonLoadingText = 'Loading';

// The props Button has on every platform (decision records 0067 and 0076).
export interface ButtonProps {
  /** The visible text, which is also the button's name. Start with a verb: "Save score", not "OK". */
  children: string;
  /**
   * The emphasis. Use one primary per view. danger is for a destructive main action, and danger-secondary for one beside other actions.
   * @default primary
   */
  variant?: ButtonVariant;
  /**
   * The height, from the size.control tokens. Touch targets reach size.target.min whatever the size.
   * @default md
   */
  size?: ButtonSize;
  /** An icon before the text. */
  iconStart?: IconName;
  /** An icon after the text, such as next for a step forward. */
  iconEnd?: IconName;
  /**
   * Shows a spinner in place of iconStart and ignores presses. The button stays focusable and tells screen readers it is loading.
   * @default false
   */
  loading?: boolean;
  /**
   * Turns the button off. Prefer saying why an action is not available.
   * @default false
   */
  disabled?: boolean;
  /**
   * Fills the width of its container, as on phone forms.
   * @default false
   */
  fullWidth?: boolean;
  /** Called when the button is pressed, by pointer, touch, keyboard or assistive tech. */
  onPress?: () => void;
  /**
   * What the button does in a form.
   * @default button
   * @platform web
   */
  type?: ButtonType;
}
