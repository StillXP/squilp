export const selectSizes = ['sm', 'md', 'lg'] as const;
export type SelectSize = (typeof selectSizes)[number];

// One choice in a Select.
export interface SelectOption {
  /** What onValueChange returns, and a form sends. Unique in the list. */
  value: string;
  /** What people read. */
  label: string;
  /** Shown but not choosable. Prefer leaving an option out. */
  disabled?: boolean;
}

// The words a Select says, in one place for translation (0053).
export const selectWords = {
  placeholder: 'Choose one',
  required: 'Required',
} as const;

// The props Select has on every platform (decision record 0095).
export interface SelectProps {
  /** The visible label, which is also the field's name. */
  label: string;
  /** The choices, in the order shown. Use Radio group for five or fewer that should all be seen. */
  options: SelectOption[];
  /** The chosen value, when the parent controls it. "" is no choice. */
  value?: string;
  /**
   * The first chosen value, when the field keeps its own. "" is no choice.
   * @default ""
   */
  defaultValue?: string;
  /** Called with the chosen value. */
  onValueChange?: (value: string) => void;
  /** Help under the label. Screen readers read it after the name. */
  description?: string;
  /** What is wrong and how to fix it. It turns the field red, sits under it and is announced. */
  error?: string;
  /** What the field shows before a choice, such as "Choose a court". Defaults to "Choose one". */
  placeholder?: string;
  /**
   * The field's height, from size.control.
   * @default md
   */
  size?: SelectSize;
  /**
   * Whether a choice must be made. It shows an asterisk, and screen readers say "required".
   * @default false
   */
  required?: boolean;
  /**
   * Whether the field is turned off.
   * @default false
   */
  disabled?: boolean;
  /**
   * The field's name in a form.
   * @platform web
   */
  name?: string;
}
