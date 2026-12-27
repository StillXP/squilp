import type { IconName } from '../icons.js';

export const textFieldTypes = ['text', 'email', 'password', 'number', 'tel', 'url'] as const;
export type TextFieldType = (typeof textFieldTypes)[number];

export const textFieldSizes = ['sm', 'md', 'lg'] as const;
export type TextFieldSize = (typeof textFieldSizes)[number];

// The autofill hints both platforms understand (WCAG 1.3.5). React Native's
// autoComplete takes these same names on iOS and Android.
export const textFieldAutoCompletes = [
  'off',
  'name',
  'given-name',
  'family-name',
  'email',
  'username',
  'current-password',
  'new-password',
  'one-time-code',
  'tel',
  'postal-code',
  'street-address',
] as const;
export type TextFieldAutoComplete = (typeof textFieldAutoCompletes)[number];

// The words a Text field says, in one place for translation (0053).
export const textFieldWords = {
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  required: 'Required',
} as const;

// The props Text field has on every platform (decision records 0093 and 0159).
export interface TextFieldProps {
  /** The label, which is also the field's name. A placeholder is never a label. */
  label: string;
  /**
   * Hides the label from sight, for a field whose place already names it, such as a column of seeds in a table. Screen readers still say it.
   * @default false
   */
  hideLabel?: boolean;
  /** The text, when the parent controls it. */
  value?: string;
  /**
   * The first text, when the field keeps its own.
   * @default ""
   */
  defaultValue?: string;
  /** Called with the new text on each change. */
  onValueChange?: (value: string) => void;
  /** Called when the field loses focus: a good moment to check what was typed. */
  onBlur?: () => void;
  /** Help under the label, such as the format to use. Screen readers read it after the name. */
  description?: string;
  /** What is wrong and how to fix it. It turns the field red, sits under it and is announced. */
  error?: string;
  /**
   * The kind of text. It sets the keyboard on phones, and password hides the text with a button to show it.
   * @default text
   */
  type?: TextFieldType;
  /**
   * The field's height, from size.control.
   * @default md
   */
  size?: TextFieldSize;
  /** A decorative icon at the start of the field. */
  iconStart?: IconName;
  /** Short text before the value, such as "$". */
  prefix?: string;
  /** Short text after the value, such as a unit: "pts" or "kg". */
  suffix?: string;
  /** An example of what to type, shown while the field is empty. It disappears as people type, so it never replaces the label or description. */
  placeholder?: string;
  /**
   * The field must be filled. It adds an asterisk after the label and tells screen readers.
   * @default false
   */
  required?: boolean;
  /**
   * The field cannot be changed or focused.
   * @default false
   */
  disabled?: boolean;
  /** What the browser or phone can fill in, such as email or new-password. Set it for anything about the person (WCAG 1.3.5). */
  autoComplete?: TextFieldAutoComplete;
  /**
   * The field's name in a form, sent with its value.
   * @platform web
   */
  name?: string;
}
