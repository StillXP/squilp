// The words a Checkbox says, in one place for translation (0053).
export const checkboxWords = {
  required: 'Required',
} as const;

// The props Checkbox has on every platform (decision records 0097 and 0159).
export interface CheckboxProps {
  /** The visible label beside the box, which is also its name. */
  label: string;
  /**
   * Hides the label from sight, for a checkbox whose row and column name it in a table. Screen readers still say it.
   * @default false
   */
  hideLabel?: boolean;
  /** Whether it is checked, when the parent controls it. */
  checked?: boolean;
  /**
   * Whether it starts checked, when it keeps its own state.
   * @default false
   */
  defaultChecked?: boolean;
  /** Called with the new state when it is pressed. */
  onCheckedChange?: (checked: boolean) => void;
  /**
   * Shows a dash for "some", as a parent of checkboxes that are partly checked. Pressing it calls onCheckedChange(true).
   * @default false
   */
  indeterminate?: boolean;
  /** Help under the label. Screen readers read it after the name. */
  description?: string;
  /** What is wrong and how to fix it. It turns the box red, sits under the label and is announced. */
  error?: string;
  /**
   * Whether it must be checked, such as agreeing to terms. It shows an asterisk, and screen readers say "required".
   * @default false
   */
  required?: boolean;
  /**
   * Whether it is turned off.
   * @default false
   */
  disabled?: boolean;
  /**
   * The field's name in a form.
   * @platform web
   */
  name?: string;
  /**
   * What a form sends when it is checked.
   * @default on
   * @platform web
   */
  value?: string;
}
